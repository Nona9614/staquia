import { escapeHtml, span } from "./highlight.tokens.ts";

/** Go keywords that change the flow of the code (purple in VS Code). */
const goControl = new Set([
  "if", "else", "switch", "case", "default", "return", "for", "range", "break", "continue", "goto", "fallthrough",
  "go", "defer", "select",
]);
/** Go declaration and value keywords (blue in VS Code). */
const goKeywords = new Set([
  "package", "import", "func", "var", "const", "type", "struct", "interface", "map", "chan", "true", "false", "nil",
  "iota",
]);
/** The built-in types (green, like any other type). */
const goTypes = new Set([
  "int", "int8", "int16", "int32", "int64", "uint", "uint8", "uint16", "uint32", "uint64", "uintptr", "float32",
  "float64", "string", "bool", "byte", "rune", "any", "comparable", "complex64", "complex128",
]);
/** The interfaces the samples use, colored as interfaces: the ones of Staquia and of the standard library. */
const goInterfaces = new Set([
  "Forger", "Spacer", "OverflowVerifier", "ConfigurableNoise", "Randomizer", "error", "Stringer", "Reader", "Writer",
  "Seq",
]);

/**
 * Go, with the token kinds of VS Code (semantic highlighting): types (capitalized names after a package, struct
 * names and the built-in ones), interfaces (the known ones, in the C# interface color like the other languages),
 * packages (`staquia.`, `errors.`), functions (a name followed by `(` or a generic `[...](`), properties after a dot,
 * locals, strings (also raw strings in backquotes), runes and numbers.
 */
export function go(code: string): string {
  const token =
    /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:[^"\\\n]|\\.)*"|`[^`]*`|'(?:[^'\\\n]|\\.)+')|(\b\d[\d_]*(?:\.\d+)?\b)|([A-Za-z_]\w*)|([()[\]{}])|(:=|<-)|([^])/gu;
  /** The packages imported or used by the sample (`staquia`, `errors`): the name before a dot that is not a value. */
  const packages = new Set([
    "staquia", "errors", "fmt", "log", "slices", "strings", "sort", "sync", "context", "sql", "time", "http", "json", "strconv",
    "rand", "os", "io", "gorm", "sqlx", "pgx",
  ]);
  let depth = 0;
  let previous = "";
  let html = "";
  /** The bracket depth inside a `struct {` (or an `interface {`), where the first name of a line is a field. */
  let fields = -1;

  for (const match of code.matchAll(token)) {
    const [text, comment, string, number, word, bracket, operator] = match;
    const rest = code.slice(match.index + text.length);
    if (comment) html += span("comment", text);
    else if (string) html += span("string", text);
    else if (number) html += span("number", text);
    else if (operator) html += escapeHtml(text);
    else if (bracket) {
      if (text === "{" && (previous === "struct" || previous === "interface")) fields = depth + 1;
      if ("([{".includes(text)) html += span(`bracket-${depth++ % 3}`, text);
      else {
        html += span(`bracket-${(depth = Math.max(0, depth - 1)) % 3}`, text);
        if (depth < fields) fields = -1;
      }
    } else if (word) {
      const call = /^\s*(?:\[[^\]\n]*\])?\(/.test(rest);
      let kind: string;
      const lineStart = /(?:^|\n)[ \t]*$/.test(code.slice(0, match.index));
      if (goControl.has(word)) kind = "control";
      // A field of a struct (`ID int`), or a method of an interface (`Start() (Position, error)`)
      else if (depth === fields && lineStart && !goKeywords.has(word)) kind = call ? "function" : "property";
      else if (goKeywords.has(word)) kind = "keyword";
      else if (goTypes.has(word)) kind = "type";
      else if (goInterfaces.has(word) && !call) kind = "interface";
      else if (packages.has(word) && /^\./.test(rest)) kind = "type";
      else if (call) kind = "function";
      // A type of a package (`staquia.Position`) or declared by the sample (`type Todo struct`)
      else if (/^[A-Z]/.test(word) && (previous !== "." || /^[A-Z][a-z]/.test(word)) && !/^[\s]*:/.test(rest)) {
        kind = previous === "." && /^\s*[,)}=.:]/.test(rest) && !/^\s*[{)]/.test(rest) ? "property" : "type";
      } else if (previous === ".") kind = "property";
      else kind = "variable";
      html += span(kind, word);
    } else html += escapeHtml(text);
    if (!/^\s$/.test(text)) previous = text;
  }
  return html;
}
