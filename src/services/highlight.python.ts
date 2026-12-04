import { escapeHtml, span } from "./highlight.tokens.ts";

/** Python keywords that change the flow of the code (purple in VS Code). */
const pythonControl = new Set([
  "import", "from", "return", "if", "elif", "else", "for", "while", "break", "continue", "try", "except", "finally",
  "raise", "with", "await", "async", "yield", "pass", "match", "case",
]);
/** Python declaration and value keywords (blue in VS Code). */
const pythonKeywords = new Set([
  "def", "class", "lambda", "None", "True", "False", "and", "or", "not", "is", "in", "as", "global", "nonlocal", "del",
  "assert",
]);
/** Python built-in classes, colored like any other type. */
const pythonTypes = new Set(["int", "float", "str", "bool", "bytes", "list", "dict", "set", "tuple", "object", "type"]);

/**
 * Python, with the token kinds of VS Code (Pylance semantic highlighting) mapped to the classes of `script`:
 * `type` (classes and built-in types), `function` (calls, definitions and decorators), `constant` (`CONSTANTS`),
 * `property` (attributes), `variable` (names and parameters, `self` and `cls` too), `control` and `keyword`.
 *
 * @remarks
 * Like `script`, it is not a parser: the classes are the capitalized names and the ones after `class`, everything
 * else is decided by the neighbor tokens. `match` and `case` are keywords only at the start of a line.
 */
export function python(code: string): string {
  const token =
    /(#[^\n]*)|((?:[rbfRBF]{1,2})?(?:"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'))|(\b\d[\d_]*(?:\.\d[\d_]*)?(?:e[+-]?\d+)?\b)|(@?[A-Za-z_][\w]*)|([()[\]{}])|([^])/gu;
  let depth = 0;
  let previous = "";
  let html = "";

  for (const match of code.matchAll(token)) {
    const [text, comment, string, number, word, bracket] = match;
    const rest = code.slice(match.index + text.length);
    const lineStart = /(^|\n)[ \t]*$/.test(code.slice(0, match.index));
    if (comment) html += span("comment", text);
    else if (string) html += span("string", text);
    else if (number) html += span("number", text);
    else if (bracket) {
      if ("([{".includes(text)) html += span(`bracket-${depth++ % 3}`, text);
      else html += span(`bracket-${(depth = Math.max(0, depth - 1)) % 3}`, text);
    } else if (word) {
      let kind: string;
      if (word.startsWith("@")) kind = "function";
      // The dotted path of a module (`from django.db.models import ...`, `import os.path`), namespaces in the type color
      else if (/(^|\n)[ \t]*(?:from|import)[ \t]+[\w.]*$/.test(code.slice(0, match.index))) kind = "type";
      else if (previous === ".") kind = /^\s*\(/.test(rest) ? "function" : "property";
      // `match` and `case` are soft keywords: only at the start of a statement
      else if ((word === "match" || word === "case") && !lineStart) kind = "variable";
      else if (pythonControl.has(word)) kind = "control";
      else if (pythonKeywords.has(word)) kind = "keyword";
      else if (previous === "def") kind = "function";
      else if (previous === "class" || pythonTypes.has(word)) kind = "type";
      else if (/^[A-Z][A-Z\d_]+$/.test(word)) kind = "constant";
      else if (/^[A-Z]/.test(word)) kind = "type";
      else if (/^\s*\(/.test(rest)) kind = "function";
      else kind = "variable";
      html += span(kind, word);
    } else {
      html += escapeHtml(text);
    }
    if (!/^\s$/.test(text)) previous = text;
  }
  return html;
}
