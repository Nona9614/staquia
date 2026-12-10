// The database of the dev tools (the theme lab): `.lab/lab.db`, a local SQLite file read again by the build.
//
//   settings   key → JSON value (e.g. "selected": the name of the theme the build uses)
//   themes     name (unique, case-insensitive) → the theme as JSON
//
// The folder is git-ignored: the published site only carries what a build wrote from it. Node's own SQLite
// (`node:sqlite`), no dependency.
import fs from "node:fs";
import path from "node:path";
import url from "node:url";
import { DatabaseSync } from "node:sqlite";

const root = path.dirname(path.dirname(path.dirname(url.fileURLToPath(import.meta.url))));
export const LAB_FILE = path.join(root, ".lab", "lab.db");

const schema = `
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS themes (
  name TEXT PRIMARY KEY COLLATE NOCASE,
  value TEXT NOT NULL,
  -- 1: a theme of the code (the presets); "Original" also can't be changed or deleted
  builtin INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);`;

/** Runs `work` with the database open (created the first time), then closes it. */
export function withLab(work) {
  fs.mkdirSync(path.dirname(LAB_FILE), { recursive: true });
  const db = new DatabaseSync(LAB_FILE);
  try {
    db.exec(schema);
    return work(db);
  } finally {
    db.close();
  }
}

/** Like `withLab`, read-only, for the build: `undefined` when the file does not exist. */
export function readLab(work) {
  if (!fs.existsSync(LAB_FILE)) return undefined;
  const db = new DatabaseSync(LAB_FILE, { readOnly: true });
  try {
    return work(db);
  } catch (error) {
    // A file without the tables yet: nothing saved
    if (String(error).includes("no such table")) return undefined;
    throw error;
  } finally {
    db.close();
  }
}

/** The value of a setting, parsed, or `undefined`. */
export function getSetting(db, key) {
  const row = db.prepare("SELECT value FROM settings WHERE key = ?").get(key);
  return row ? JSON.parse(String(row.value)) : undefined;
}

export function setSetting(db, key, value) {
  db.prepare(
    `INSERT INTO settings (key, value) VALUES (?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')`,
  ).run(key, JSON.stringify(value));
}

/** Writes a file of the build (in the output folder), e.g. the logo in the theme's colors. */
export function writeBuildFile(outDir, name, text) {
  const file = path.join(outDir, name);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
}
