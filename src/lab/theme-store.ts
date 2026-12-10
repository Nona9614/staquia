import { toTheme, type Theme } from "./theme.ts";

/**
 * The lab's themes in `.lab/lab.db`, through the endpoints of the dev server (scripts/lab/middleware.mjs).
 *
 * @remarks
 * The colors of a theme autosave once the controls settle (a slider sends many inputs): one write per change.
 */
export interface StoredTheme {
  name: string;
  theme: Theme;
  builtin: boolean;
}

export interface LabState {
  /** The theme the build uses. */
  selected: string;
  themes: StoredTheme[];
}

/** A change that the server refused, with its message (e.g. a name already taken). */
export class LabRefusal extends Error {}

const BASE = "/__lab/";

async function call(path: string, method: string, body?: unknown): Promise<LabState | undefined> {
  const response = await fetch(BASE + path, {
    method,
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!response.ok) throw new LabRefusal(((await response.json().catch(() => ({}))) as { error?: string }).error ?? `Error ${response.status}`);
  const state = (await response.json()) as LabState;
  if (!state.themes) return undefined;
  return { selected: state.selected, themes: state.themes.map((stored) => ({ ...stored, theme: toTheme(stored.theme) })) };
}

const path = (name: string) => `themes/${encodeURIComponent(name)}`;

export const loadState = async () => (await call("themes", "GET"))!;
export const createTheme = async (name: string, theme: Theme) => (await call("themes", "POST", { name, theme }))!;
export const renameTheme = async (name: string, next: string) => (await call(path(name), "PATCH", { name: next }))!;
export const deleteTheme = async (name: string) => (await call(path(name), "DELETE"))!;
export const selectTheme = async (name: string) => (await call("selected", "PUT", { name }))!;

let pending: { timer: ReturnType<typeof setTimeout>; run: () => Promise<void> } | undefined;

/** Saves the colors of a theme once the controls stop moving. */
export function saveColors(name: string, theme: Theme, onSaved: () => void, onRefused: (message: string) => void): void {
  if (pending) clearTimeout(pending.timer);
  const run = () => {
    pending = undefined;
    return call(path(name), "PUT", { theme }).then(onSaved, (error: Error) => onRefused(error.message));
  };
  pending = { timer: setTimeout(run, 400), run };
}

/** Sends a save still waiting now (before switching to another theme): a change is never lost. */
export async function flushSave(): Promise<void> {
  if (!pending) return;
  clearTimeout(pending.timer);
  await pending.run();
}
