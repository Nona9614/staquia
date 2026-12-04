import { escapeHtml, span } from "./highlight.tokens.ts";

/** C# keywords that change the flow of the code (purple in VS Code). */
const csharpControl = new Set([
  "if", "else", "switch", "case", "return", "for", "foreach", "while", "do", "break", "continue", "throw", "try",
  "catch", "finally", "await", "yield", "when",
]);
/** C# declaration, modifier, value and built-in type keywords (blue in VS Code). */
const csharpKeywords = new Set([
  "using", "namespace", "class", "record", "struct", "interface", "enum", "new", "var", "const", "public", "private",
  "protected", "internal", "static", "sealed", "readonly", "abstract", "override", "virtual", "partial", "async",
  "void", "int", "uint", "long", "ulong", "double", "float", "decimal", "bool", "char", "string", "object", "byte",
  "true", "false", "null", "this", "base", "out", "ref", "in", "is", "as", "not", "and", "or", "with", "get", "set",
  "init", "default", "typeof", "nameof", "params", "where", "global",
]);

/**
 * C#, with the token kinds of VS Code (semantic highlighting): types (capitalized names), interfaces (`I` followed
 * by a capital, in the C# interface color), methods (a name followed by `(` or a generic `<...>(`), properties after
 * a dot, locals and parameters, strings (also verbatim `@"..."` and interpolated `$"..."`), characters and numbers.
 */
export function csharp(code: string): string {
  const token =
    /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(\$?@"(?:[^"]|"")*"|\$?"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)')|(\b\d[\d_]*(?:\.\d+)?[fFdDmMuUlL]*\b)|(@?[A-Za-z_][\w]*)|([()[\]{}])|(=>)|([^])/gu;
  let depth = 0;
  let previous = "";
  let html = "";
  /** Inside the dotted path of `using` or `namespace`, until its `;`: namespaces in the type color. */
  let path = false;

  for (const match of code.matchAll(token)) {
    const [text, comment, string, number, word, bracket] = match;
    const rest = code.slice(match.index + text.length);
    if (comment) html += span("comment", text);
    else if (string) html += span("string", text);
    else if (number) html += span("number", text);
    else if (bracket) {
      if ("([{".includes(text)) html += span(`bracket-${depth++ % 3}`, text);
      else html += span(`bracket-${(depth = Math.max(0, depth - 1)) % 3}`, text);
    } else if (word) {
      const name = word.replace(/^@/, "");
      if ((name === "using" && /^\s+[\w.]+\s*;/.test(rest)) || name === "namespace") {
        html += span("keyword", word);
        path = true;
        previous = word;
        continue;
      }
      if (path) {
        html += span("type", word);
        previous = word;
        continue;
      }
      // A method call, also a generic one: Find(...), Result<int, string>.Ok(...), Cast<T>()
      const call = /^\s*\(/.test(rest) || /^<[\w\s,.<>?]*>\s*\(/.test(rest);
      let kind: string;
      if (csharpControl.has(name)) kind = "control";
      else if (csharpKeywords.has(name)) kind = "keyword";
      else if (/^I[A-Z]/.test(name) && !call) kind = "interface";
      // A constructor is the class, not a method
      else if (previous === "new") kind = "type";
      // A property declaration: Position { get; set; }
      else if (/^\s*\{\s*(?:get|set|init)\b/.test(rest)) kind = "property";
      else if (call) kind = "function";
      else if (/^[A-Z]/.test(name)) kind = previous === "." ? "property" : "type";
      else if (previous === ".") kind = "property";
      else kind = "variable";
      html += span(kind, word);
    } else {
      if (text === ";") path = false;
      html += escapeHtml(text);
    }
    if (!/^\s$/.test(text)) previous = text;
  }
  return html;
}
