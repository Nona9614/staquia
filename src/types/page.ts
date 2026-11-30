/** Every documentation page, in reading order. Also used as the URL hash and the page section id. */
export const pages = [
  "get-started",
  "introduction",
  "why-staquia",
  "comparison",
  "strings",
  "number-system",
  "positions",
  "reinsertions",
  "segments",
  "noise",
  "maths",
  "error-handling",
  "example",
  "drag-and-drop",
  "concurrent-edits",
  "database",
  "orm-recipes",
  "setup",
] as const;

/** A documentation page name. */
export type Page = (typeof pages)[number];
