import { applyTheme, contrastOf, liveLogo, paintIcon, seedNames, type SeedName, type Theme } from "./theme.ts";
import { createTheme, deleteTheme, flushSave, loadState, renameTheme, saveColors, selectTheme, type LabState } from "./theme-store.ts";
import { css } from "./theme-lab.css.ts";
import { gridMove } from "./grid-keys.ts";

/**
 * The theme lab: a floating panel to try colors on the real site, with every theme in `.lab/lab.db`.
 *
 * @remarks
 * Only in the dev server (`hydrate()` calls this when `import.meta.env.DEV`): nothing here runs on import, so every
 * build drops the whole module. Picking a theme in the grid selects it: the next build uses it. Changes autosave into
 * the selected theme; Original is locked, so changing it starts a new theme ("Custom 1", …) to rename.
 *
 * The panel is a non-modal dialog: while it is open, the arrows (and Home, End) travel the grid and Escape closes it.
 * Its keydown listener exists only while it is open.
 */
export async function mountThemeLab(): Promise<void> {
  let state: LabState = await loadState();
  let theme = structuredClone(current().theme);
  liveLogo();
  applyTheme(theme);
  paintIcon(theme);

  const style = document.createElement("style");
  style.textContent = css;
  document.head.append(style);

  const lab = document.createElement("aside");
  lab.className = "lab";
  lab.innerHTML = `
<button type="button" class="lab__toggle" aria-expanded="false">Theme lab</button>
<dialog class="lab__panel" aria-label="Theme lab">
  <p class="lab__title"></p>
  <div class="lab__grid" role="listbox" aria-label="Themes"></div>
  <div class="lab__name">
    <input type="text" maxlength="40" aria-label="Theme name" data-name>
    <button type="button" data-action="create">New</button>
    <button type="button" data-action="rename">Rename</button>
  </div>
  ${seedNames.map(seedControls).join("")}
  <fieldset class="lab__seed">
    <legend>Background tint <small data-value="tint"></small></legend>
    <label>Amount <input type="range" min="0" max="30" step="1" data-input="tint-amount"></label>
    <label>From <select data-input="tint-seed"><option value="brand">Brand</option><option value="action">Action</option><option value="logo">Logo</option></select></label>
  </fieldset>
  <div class="lab__actions">
    <button type="button" data-action="original">Back to Original</button>
    <button type="button" data-action="delete">Delete theme</button>
  </div>
  <p class="lab__status" role="status"></p>
</dialog>`;
  document.body.append(lab);

  const $ = <T extends Element>(selector: string) => lab.querySelector<T>(selector)!;
  const toggle = $<HTMLButtonElement>(".lab__toggle");
  const panel = $<HTMLDialogElement>(".lab__panel");
  const grid = $<HTMLDivElement>(".lab__grid");
  const nameInput = $<HTMLInputElement>("[data-name]");
  const status = $<HTMLParagraphElement>(".lab__status");
  const input = (name: string) => $<HTMLInputElement>(`[data-input="${name}"]`);
  const say = (text: string) => (status.textContent = text);

  function current() {
    return state.themes.find((stored) => stored.name === state.selected) ?? state.themes[0];
  }

  /** The grid: one swatch per theme (logo color and brand color), the selected one outlined. */
  function showGrid(): void {
    grid.innerHTML = state.themes
      .map(({ name, theme: t, builtin }) => {
        const swatch = `linear-gradient(135deg, hsl(${t.logo.h} ${t.logo.s}% 40%) 50%, hsl(${t.brand.h} ${t.brand.s}% 45%) 50%)`;
        return `<button type="button" role="option" aria-selected="${name === state.selected}" tabindex="${name === state.selected ? 0 : -1}" title="${escape(name)}${builtin ? " (built-in)" : ""}" data-theme="${escape(name)}" style="background:${swatch}"></button>`;
      })
      .join("");
  }

  /** The controls: the selected theme's name and values. */
  function show(): void {
    const { name, builtin } = current();
    nameInput.value = name;
    for (const seedName of seedNames) {
      const seed = seedName === "contrast" ? contrastOf(theme) : theme[seedName];
      input(`${seedName}-h`).value = String(seed.h);
      input(`${seedName}-s`).value = String(seed.s);
      $<HTMLElement>(`[data-chip="${seedName}"]`).style.background = `hsl(${seed.h} ${seed.s}% 40%)`;
      $<HTMLElement>(`[data-value="${seedName}"]`).textContent = `${Math.round(seed.h)}° · ${Math.round(seed.s)}%`;
    }
    input("complement").checked = theme.complement;
    input("contrast-h").disabled = theme.complement;
    input("tint-amount").value = String(theme.tint.amount);
    $<HTMLSelectElement>('[data-input="tint-seed"]').value = theme.tint.seed;
    $<HTMLElement>('[data-value="tint"]').textContent = `${theme.tint.amount}%`;
    const kind = name === "Original" ? "locked" : builtin ? "built-in" : "yours";
    $<HTMLElement>(".lab__title").innerHTML = `Theme lab · <b>${escape(name)}</b> <small>${kind}</small>`;
    $<HTMLButtonElement>('[data-action="delete"]').hidden = name === "Original";
    $<HTMLButtonElement>('[data-action="rename"]').hidden = name === "Original";
  }

  function load(next: LabState, message?: string): void {
    const keepFocus = grid.contains(document.activeElement);
    state = next;
    theme = structuredClone(current().theme);
    applyTheme(theme);
    paintIcon(theme);
    showGrid();
    show();
    if (keepFocus) grid.querySelector<HTMLButtonElement>('[tabindex="0"]')?.focus();
    if (message) say(message);
  }

  /** A change of colors: applied now, saved into the selected theme (Original starts a new one). */
  async function change(next: Theme): Promise<void> {
    theme = next;
    applyTheme(theme);
    if (state.selected === "Original") {
      const name = freeName("Custom");
      load(await createTheme(name, theme), `Original is locked: the change started "${name}". Rename it above.`);
      return;
    }
    const { name } = current();
    current().theme = structuredClone(theme);
    showGrid();
    show();
    say("Saving…");
    const saved = structuredClone(theme);
    saveColors(name, theme, () => {
      paintIcon(saved);
      say(`Saved in "${name}". The next build uses it.`);
    }, say);
  }

  function freeName(base: string): string {
    const taken = new Set(state.themes.map(({ name }) => name.toLowerCase()));
    let n = 1;
    while (taken.has(`${base} ${n}`.toLowerCase())) n++;
    return `${base} ${n}`;
  }

  /** Runs a change of the table, showing a refusal (a name taken…) in the status. */
  async function act(work: () => Promise<LabState>, message: (state: LabState) => string): Promise<void> {
    try {
      await flushSave();
      load(await work(), undefined);
      say(message(state));
    } catch (error) {
      say((error as Error).message);
    }
  }

  const swatches = () => [...grid.querySelectorAll<HTMLButtonElement>("button")];
  const focusSelected = () => swatches().find((swatch) => swatch.tabIndex === 0)?.focus();

  let selecting: ReturnType<typeof setTimeout> | undefined;

  /** Selects a theme of the grid: shown at once, stored once the arrows stop (one write, not one per key). */
  async function pick(name: string): Promise<void> {
    await flushSave();
    const keepFocus = grid.contains(document.activeElement);
    state = { ...state, selected: name };
    theme = structuredClone(current().theme);
    applyTheme(theme);
    paintIcon(theme);
    showGrid();
    show();
    if (keepFocus) focusSelected();
    clearTimeout(selecting);
    selecting = setTimeout(() => void act(() => selectTheme(name), (next) => `"${next.selected}" selected: the next build uses it.`), 300);
  }

  /** The dialog's keys: the arrows travel the grid unless a control of the form has the focus (sliders use them). */
  function onKey(event: KeyboardEvent): void {
    if (event.key === "Escape") return panel.close();
    const target = event.target as HTMLElement;
    if (target.closest("input, select, textarea") || (panel.contains(target) && !grid.contains(target) && target !== panel)) return;
    const all = swatches();
    const index = Math.max(0, all.findIndex((swatch) => swatch.tabIndex === 0));
    const next = gridMove(event.key, index, all.length);
    if (next === undefined) return;
    event.preventDefault();
    if (next !== index) void pick(all[next].dataset.theme!);
    else focusSelected();
  }

  toggle.addEventListener("click", () => {
    if (panel.open) return panel.close();
    panel.show();
    toggle.setAttribute("aria-expanded", "true");
    document.addEventListener("keydown", onKey);
    focusSelected();
  });

  panel.addEventListener("close", () => {
    document.removeEventListener("keydown", onKey);
    toggle.setAttribute("aria-expanded", "false");
    toggle.focus();
  });

  lab.addEventListener("input", (event) => {
    const target = event.target as HTMLInputElement;
    const key = target.dataset.input;
    if (!key) return;
    const next = structuredClone(theme);
    if (key === "complement") next.complement = target.checked;
    else if (key === "tint-amount") next.tint.amount = Number(target.value);
    else if (key === "tint-seed") next.tint.seed = target.value as Theme["tint"]["seed"];
    else {
      const [name, channel] = key.split("-") as [SeedName, "h" | "s"];
      next[name][channel] = Number(target.value);
    }
    void change(next);
  });

  lab.addEventListener("click", (event) => {
    const button = (event.target as HTMLElement).closest("button");
    if (!button) return;
    const picked = button.dataset.theme;
    if (picked) void pick(picked);
    const typed = nameInput.value.trim();
    switch (button.dataset.action) {
      case "create":
        void act(() => createTheme(typed.toLowerCase() === state.selected.toLowerCase() ? freeName(typed) : typed, theme), (next) => `"${next.selected}" created from these colors and selected.`);
        break;
      case "rename":
        void act(() => renameTheme(state.selected, typed), (next) => `Renamed to "${next.selected}".`);
        break;
      case "delete": {
        const name = state.selected;
        if (confirm(`Delete the theme "${name}"? This can't be undone.`)) void act(() => deleteTheme(name), () => `"${name}" deleted: back to Original.`);
        break;
      }
      case "original":
        void act(() => selectTheme("Original"), () => "Original selected: the next build uses the colors and the logo of the code.");
        break;
    }
  });

  load(state, state.selected === "Original" ? "Original selected." : `"${state.selected}" selected: the next build uses it.`);
}

const labels: Record<SeedName, string> = {
  brand: "Brand · Staquia, notes, API",
  action: "Action · links, nav, buttons",
  logo: "Logo · frame, code blocks",
  contrast: "Contrast · inline code",
};

function seedControls(name: SeedName): string {
  const complement = name === "contrast" ? `<label class="lab__check"><input type="checkbox" data-input="complement"> Complement of the brand</label>` : "";
  return `
  <fieldset class="lab__seed">
    <legend><i data-chip="${name}"></i>${labels[name]} <small data-value="${name}"></small></legend>
    <label>Hue <input type="range" min="0" max="359" step="1" data-input="${name}-h"></label>
    <label>Saturation <input type="range" min="0" max="100" step="1" data-input="${name}-s"></label>
    ${complement}
  </fieldset>`;
}

const escape = (text: string) => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
