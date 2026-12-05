import { escapeHtml, span } from "./highlight.tokens.ts";

/** Swift keywords that change the flow of the code (purple in VS Code). */
const swiftControl = new Set([
  "if", "else", "guard", "switch", "case", "default", "return", "for", "in", "while", "repeat", "break", "continue",
  "throw", "throws", "rethrows", "try", "catch", "do", "defer", "await", "where", "fallthrough",
]);
/** Swift declaration, modifier and value keywords (blue in VS Code). */
const swiftKeywords = new Set([
  "import", "let", "var", "func", "struct", "class", "enum", "protocol", "extension", "init", "deinit", "subscript",
  "typealias", "associatedtype", "some", "any", "inout", "mutating", "nonmutating", "static", "final", "public",
  "private", "fileprivate", "internal", "open", "override", "lazy", "weak", "unowned", "async", "true", "false", "nil",
  "self", "Self", "super", "is", "as", "operator", "consuming", "borrowing", "nonisolated", "actor",
]);
/** The protocols the samples use, colored as interfaces: the ones of Staquia and of the standard library. */
const swiftInterfaces = new Set([
  "Positioned", "Forger", "Spacer", "OverflowVerifier", "ConfigurableNoise", "Identifiable", "Sendable", "Hashable",
  "Equatable", "Comparable", "Sequence", "Collection", "Error", "Codable", "CustomStringConvertible",
]);

/**
 * Swift, with the token kinds of VS Code (semantic highlighting): types (capitalized names), protocols (the known
 * ones, in the C# interface color like the other languages), attributes and macros (`@MainActor`, `#expect`),
 * functions (a name followed by `(`), enum cases (`.position`), properties after a dot, locals, strings (also
 * multi-line `"""` and raw `#"..."#`) and numbers.
 */
export function swift(code: string): string {
  const token =
    /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(#?"""[\s\S]*?"""#?|#"(?:[^"\n]|"(?!#))*"#|"(?:[^"\\\n]|\\.)*")|(\b\d[\d_]*(?:\.\d+)?\b)|([@#][A-Za-z_]\w*)|([A-Za-z_]\w*)|([()[\]{}])|(->|\.\.\.|\.\.<)|([^])/gu;
  let depth = 0;
  let previous = "";
  let html = "";

  for (const match of code.matchAll(token)) {
    const [text, comment, string, number, attribute, word, bracket, arrow] = match;
    const rest = code.slice(match.index + text.length);
    if (comment) html += span("comment", text);
    else if (string) html += span("string", text);
    else if (number) html += span("number", text);
    else if (attribute) html += span(text.startsWith("#") ? "function" : "type", text);
    else if (arrow) html += span("keyword", text);
    else if (bracket) {
      if ("([{".includes(text)) html += span(`bracket-${depth++ % 3}`, text);
      else html += span(`bracket-${(depth = Math.max(0, depth - 1)) % 3}`, text);
    } else if (word) {
      const call = /^\s*\(/.test(rest);
      let kind: string;
      if (previous === "import") kind = "type";
      else if (swiftControl.has(word) && previous !== ".") kind = "control";
      else if (swiftKeywords.has(word) && previous !== ".") kind = "keyword";
      else if (swiftInterfaces.has(word)) kind = "interface";
      else if (/^[A-Z]/.test(word)) kind = "type";
      else if (call) kind = "function";
      // An enum case: `.position`, `catch .notFound(let id)`
      else if (previous === ".") kind = /^[\s,)\]:]|^$/.test(rest) || call ? "constant" : "property";
      else kind = "variable";
      html += span(kind, word);
    } else html += escapeHtml(text);
    if (!/^\s$/.test(text)) previous = text;
  }
  return html;
}
