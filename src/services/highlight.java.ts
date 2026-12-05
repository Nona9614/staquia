import { escapeHtml, span } from "./highlight.tokens.ts";

/** Java keywords that change the flow of the code (purple in VS Code). */
const javaControl = new Set([
  "if", "else", "switch", "case", "return", "for", "while", "do", "break", "continue", "throw", "try", "catch",
  "finally", "yield", "default",
]);
/** Java declaration, modifier, value and primitive type keywords (blue in VS Code). */
const javaKeywords = new Set([
  "import", "package", "module", "exports", "class", "record", "interface", "enum", "extends", "implements", "new",
  "var", "final", "public", "private", "protected", "static", "sealed", "permits", "abstract", "void", "int", "long",
  "double", "float", "boolean", "char", "byte", "short", "true", "false", "null", "this", "super", "instanceof",
  "throws", "transient", "volatile", "synchronized",
]);
/**
 * The interfaces the samples use, colored as interfaces (Java has no `I` prefix to tell them): the ones of Staquia
 * and of the JDK.
 */
const javaInterfaces = new Set([
  "Positioned", "Forger", "Spacer", "OverflowVerifier", "ConfigurableNoise", "ListReader", "ListEditor", "ListSpacer",
  "Result", "StaquiaError", "PositionError", "List", "Map", "Set", "Iterable", "Collection", "Comparator", "Function",
  "BiConsumer", "Supplier", "Consumer", "Stream", "Repository", "JpaRepository", "CrudRepository",
]);

/**
 * Java, with the token kinds of VS Code (semantic highlighting): types (capitalized names), interfaces (the known
 * ones, in the C# interface color like the other languages), annotations, methods (a name followed by `(` or a
 * generic `<...>(`), constants (`UPPER_CASE`), properties after a dot, locals and parameters, strings (also text
 * blocks `"""`), characters and numbers.
 */
export function java(code: string): string {
  const token =
    /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("""[\s\S]*?"""|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)')|(\b\d[\d_]*(?:\.\d+)?[fFdDlL]?\b)|(@[A-Za-z_][\w.]*)|([A-Za-z_$][\w$]*)|([()[\]{}])|(->|::)|([^])/gu;
  let depth = 0;
  let previous = "";
  let html = "";
  /** Inside the dotted path of `import` or `package`, until its `;`: packages in the type color. */
  let path = false;

  for (const match of code.matchAll(token)) {
    const [text, comment, string, number, annotation, word, bracket, arrow] = match;
    const rest = code.slice(match.index + text.length);
    if (comment) html += span("comment", text);
    else if (string) html += span("string", text);
    else if (number) html += span("number", text);
    else if (annotation) html += span("type", text);
    else if (arrow) html += span("keyword", text);
    else if (bracket) {
      if ("([{".includes(text)) html += span(`bracket-${depth++ % 3}`, text);
      else html += span(`bracket-${(depth = Math.max(0, depth - 1)) % 3}`, text);
    } else if (word) {
      if (word === "import" || word === "package") {
        html += span("keyword", word);
        path = true;
        previous = word;
        continue;
      }
      if (path) {
        html += span(word === "static" ? "keyword" : "type", word);
        previous = word;
        continue;
      }
      // A method call, also a generic one: find(...), LexicalList.<Long, Task>of(...)
      const call = /^\s*\(/.test(rest);
      let kind: string;
      if (javaControl.has(word) && !(word === "default" && previous === ".")) kind = "control";
      else if (javaKeywords.has(word)) kind = "keyword";
      // A method reference: Positioned::getId
      else if (previous === "::") kind = "function";
      else if (javaInterfaces.has(word) && !call) kind = "interface";
      // A constructor is the class, not a method
      else if (previous === "new") kind = "type";
      else if (call) kind = "function";
      else if (/^[A-Z][A-Z\d_]+$/.test(word)) kind = "constant";
      else if (/^[A-Z]/.test(word)) kind = previous === "." && !/^[A-Z][a-z]/.test(word) ? "property" : "type";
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
