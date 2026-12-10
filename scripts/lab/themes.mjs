// The themes table of the lab database (see db.mjs).
import { getSetting, readLab, setSetting, withLab } from "./db.mjs";

export const ORIGINAL = "Original";

const row = (r) => ({ name: String(r.name), theme: JSON.parse(String(r.value)), builtin: Number(r.builtin) === 1 });

/** Every theme, the ones of the code first (in their order), then the user's by creation. */
export function listThemes(db) {
  return db.prepare("SELECT name, value, builtin FROM themes ORDER BY builtin DESC, rowid").all().map(row);
}

export function findTheme(db, name) {
  const r = db.prepare("SELECT name, value, builtin FROM themes WHERE name = ?").get(name);
  return r ? row(r) : undefined;
}

/** The selected theme's name: "Original" when none is selected or it no longer exists. */
export function selectedName(db) {
  const name = getSetting(db, "selected");
  return typeof name === "string" && findTheme(db, name) ? findTheme(db, name).name : ORIGINAL;
}

/**
 * Adds the themes of the code (`[{ name, theme }]`, Original first). A preset already in the table keeps the
 * user's changes; Original is always rewritten from the code, it is the way back.
 */
export function seedThemes(presets) {
  withLab((db) => {
    const insert = db.prepare("INSERT OR IGNORE INTO themes (name, value, builtin) VALUES (?, ?, 1)");
    for (const { name, theme } of presets) insert.run(name, JSON.stringify(theme));
    const original = presets.find((preset) => preset.name === ORIGINAL);
    if (original) db.prepare("UPDATE themes SET value = ? WHERE name = ?").run(JSON.stringify(original.theme), ORIGINAL);
  });
}

/** The theme the build uses: the selected one, or `undefined` (no file, or Original). */
export function buildTheme() {
  return readLab((db) => {
    const name = selectedName(db);
    return name === ORIGINAL ? undefined : findTheme(db, name);
  });
}

/** The lab's state: every theme and the selected one. */
export function labState() {
  return withLab((db) => ({ selected: selectedName(db), themes: listThemes(db) }));
}

export class LabError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const checkName = (name) => {
  const clean = typeof name === "string" ? name.trim() : "";
  if (!clean || clean.length > 40) throw new LabError(400, "A name needs 1 to 40 characters.");
  return clean;
};

/** Creates a theme and selects it. */
export function createTheme(name, theme) {
  const clean = checkName(name);
  return withLab((db) => {
    if (findTheme(db, clean)) throw new LabError(409, `There is already a theme named "${findTheme(db, clean).name}".`);
    db.prepare("INSERT INTO themes (name, value) VALUES (?, ?)").run(clean, JSON.stringify(theme));
    setSetting(db, "selected", clean);
    return clean;
  });
}

/** Saves the colors of a theme (the autosave). Original can't change. */
export function updateTheme(name, theme) {
  withLab((db) => {
    const found = findTheme(db, name);
    if (!found) throw new LabError(404, `No theme named "${name}".`);
    if (found.name === ORIGINAL) throw new LabError(403, "Original can't change: create a new theme from it.");
    db.prepare("UPDATE themes SET value = ?, updated_at = datetime('now') WHERE name = ?").run(JSON.stringify(theme), name);
  });
}

/** Renames a theme (Original keeps its name). */
export function renameTheme(name, next) {
  const clean = checkName(next);
  return withLab((db) => {
    const found = findTheme(db, name);
    if (!found) throw new LabError(404, `No theme named "${name}".`);
    if (found.name === ORIGINAL) throw new LabError(403, "Original keeps its name.");
    const other = findTheme(db, clean);
    if (other && other.name !== found.name) throw new LabError(409, `There is already a theme named "${other.name}".`);
    db.prepare("UPDATE themes SET name = ?, updated_at = datetime('now') WHERE name = ?").run(clean, found.name);
    if (getSetting(db, "selected") === found.name) setSetting(db, "selected", clean);
    return clean;
  });
}

/** Deletes a theme; when it was selected, Original is. */
export function deleteTheme(name) {
  withLab((db) => {
    const found = findTheme(db, name);
    if (!found) return;
    if (found.name === ORIGINAL) throw new LabError(403, "Original can't be deleted.");
    db.prepare("DELETE FROM themes WHERE name = ?").run(found.name);
    if (selectedName(db) === ORIGINAL) setSetting(db, "selected", ORIGINAL);
  });
}

export function selectTheme(name) {
  withLab((db) => {
    const found = findTheme(db, name);
    if (!found) throw new LabError(404, `No theme named "${name}".`);
    setSetting(db, "selected", found.name);
  });
}
