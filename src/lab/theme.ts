/**
 * The theme of the theme lab: four seed colors and a background tint (see styles/seeds.css).
 *
 * @remarks
 * Every brand color of the site is computed from a seed's hue and saturation, so a theme is only the `--seed-*`
 * properties. The lab (dev server) applies it live and keeps the themes in `.lab/lab.db`; a build writes the selected
 * one as seeds.css (`seedsStylesheet`). Pure functions: the build imports this module in Node too.
 */

/** A seed: its hue (0–359) and saturation (0–100). Its lightness is fixed by each color computed from it. */
export interface Seed {
  h: number;
  s: number;
}

export interface Theme {
  /** Staquia: its name in the demos, the notes, the API button. */
  brand: Seed;
  /** What you click: links, the navigator, the buttons. */
  action: Seed;
  /** The logo's frame: the code blocks' bar and border. */
  logo: Seed;
  /** Inline code: by default the complement of the brand. */
  contrast: Seed;
  /** The contrast follows the brand: its hue is the brand's plus 180°. */
  complement: boolean;
  /** The page background: how much of which seed is mixed into the neutral grey (0–30%). */
  tint: { amount: number; seed: Exclude<SeedName, "contrast"> };
}

export const seedNames = ["brand", "action", "logo", "contrast"] as const;
export type SeedName = (typeof seedNames)[number];

/** The lightness of each seed in palette.css: only for the exported CSS, the computed colors fix their own. */
const lightness: Record<SeedName, number> = { brand: 38, action: 30, logo: 33.3, contrast: 35.9 };

/** "Original": the site's own colors, the defaults of seeds.css. Reset and the Original preset go back to it. */
export const originalTheme: Theme = {
  brand: { h: 197, s: 45 },
  action: { h: 170, s: 80 },
  logo: { h: 182, s: 89.4 },
  contrast: { h: 20, s: 80.3 },
  complement: false,
  tint: { amount: 5, seed: "brand" },
};

/** Single-hue themes: every seed takes the hue, the contrast its complement. `[name, hue, saturation]`. */
export const presets: [string, number, number][] = [
  ["Teal", 180, 100], ["Cyan", 190, 100], ["Sky", 200, 95], ["Blue", 211, 100], ["Cobalt", 225, 76],
  ["Indigo", 244, 57], ["Violet", 256, 90], ["Grape", 272, 81], ["Orchid", 290, 70], ["Magenta", 329, 71],
  ["Rose", 350, 89], ["Ruby", 346, 86], ["Crimson", 0, 75], ["Coral", 4, 100], ["Tangerine", 22, 100],
  ["Amber", 38, 92], ["Sunflower", 45, 100], ["Lime", 82, 100], ["Emerald", 158, 100], ["Mint", 166, 85],
  ["Graphite", 240, 5], ["Slate", 215, 25], ["Plum", 310, 45],
];

/** A theme with every seed on one hue and the contrast on its complement. */
export function singleHue(h: number, s: number, tint: Theme["tint"]): Theme {
  return { brand: { h, s }, action: { h, s }, logo: { h, s }, contrast: { h: (h + 180) % 360, s }, complement: true, tint };
}

/** The contrast seed actually used: the complement of the brand when the theme says so. */
export function contrastOf(theme: Theme): Seed {
  return theme.complement ? { h: (theme.brand.h + 180) % 360, s: theme.contrast.s } : theme.contrast;
}

/** The CSS color of a seed, as palette.css writes it. */
export function seedColor(theme: Theme, name: SeedName): string {
  const { h, s } = name === "contrast" ? contrastOf(theme) : theme[name];
  return `hsl(${round(h)} ${round(s)}% ${lightness[name]}%)`;
}

/** The seed declarations of a theme. */
export function seedCss(theme: Theme): string {
  return [
    ...seedNames.map((name) => `  --seed-${name}: ${seedColor(theme, name)};`),
    `  --seed-tint: var(--seed-${theme.tint.seed});`,
    `  --tint-amount: ${theme.tint.amount}%;`,
  ].join("\n");
}

/** The whole seeds.css of a build made with a saved theme. */
export function seedsStylesheet(theme: Theme, name: string): string {
  return `/* The seeds of the brand colors: the theme "${name}" selected in the theme lab (.lab/lab.db) */\n:root {\n${seedCss(theme)}\n}\n`;
}

/** A saved value as a theme: what is missing or broken takes the default, so an old save still loads. */
export function toTheme(value: unknown): Theme {
  const theme = structuredClone(originalTheme);
  if (!value || typeof value !== "object") return theme;
  const saved = value as Partial<Record<keyof Theme, unknown>>;
  const isSeed = (seed: unknown): seed is Seed =>
    !!seed && typeof (seed as Seed).h === "number" && typeof (seed as Seed).s === "number";
  for (const name of seedNames) {
    const seed = saved[name];
    if (isSeed(seed)) theme[name] = { h: seed.h, s: seed.s };
  }
  if (typeof saved.complement === "boolean") theme.complement = saved.complement;
  const tint = saved.tint as Theme["tint"] | undefined;
  if (tint && typeof tint.amount === "number" && ["brand", "action", "logo"].includes(tint.seed)) theme.tint = { ...tint };
  return theme;
}

/** Whether a theme is the Original one: a build with it keeps seeds.css and the logo as they are. */
export function isOriginal(theme: Theme): boolean {
  return seedCss(theme) === seedCss(originalTheme);
}

/** The logo (public/brand/staquia.svg) in the theme's colors: frame and row from the logo seed, arrows from the brand. */
export function logoSvg(theme: Theme): string {
  const { h, s } = theme.logo;
  return drawLogo(
    `hsl(${h} ${s}% 33.3%)`,
    `hsl(${h} ${s * 0.342}% 75.7%)`,
    `hsl(${theme.brand.h + 3} ${Math.min(100, theme.brand.s * 1.78)}% 38%)`,
  );
}

/**
 * The logo for the lab, drawn in the page: the same colors as `logoSvg`, written as CSS of the seeds, so a change of
 * theme repaints it with the seeds (no image to load again).
 */
export function liveLogoSvg(): string {
  return drawLogo(
    "hsl(from var(--seed-logo) h s 33.3%)",
    "hsl(from var(--seed-logo) h calc(s * 0.342) 75.7%)",
    "hsl(from var(--seed-brand) calc(h + 3) min(100, calc(s * 1.78)) 38%)",
  ).replace('xmlns="http://www.w3.org/2000/svg"', 'xmlns="http://www.w3.org/2000/svg" class="logo"');
}

/** The logo's drawing (public/brand/staquia.svg) in three colors: frame, highlighted row and arrows. */
function drawLogo(frame: string, row: string, arrows: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 42 42" width="42" height="42" role="img" aria-label="Staquia">
  <rect x="1" y="1" width="40" height="40" rx="4" fill="#fff" stroke="${frame}" stroke-width="2"/>
  <rect x="2" y="15" width="38" height="12" fill="${row}"/>
  <path d="M2 14H40M2 28H40" stroke="${frame}" stroke-width="2" stroke-dasharray="3 2"/>
  <path d="M20 6 25 11H22V17H18V11H15Z" fill="${arrows}"/>
  <path d="M20 36 25 31H22V25H18V31H15Z" fill="${arrows}"/>
</svg>`;
}

const round = (value: number) => Math.round(value * 10) / 10;

/**
 * Writes the seeds on the page (they override seeds.css). The logo in the page follows them by itself (see
 * `liveLogo`); the browser tab's icon is an image, drawn by `paintIcon` once a change settles.
 */
export function applyTheme(theme: Theme): void {
  const root = document.documentElement.style;
  for (const name of seedNames) root.setProperty(`--seed-${name}`, seedColor(theme, name));
  root.setProperty("--seed-tint", `var(--seed-${theme.tint.seed})`);
  root.setProperty("--tint-amount", `${theme.tint.amount}%`);
}

/**
 * Draws the browser tab's icon in the theme's colors, when they changed. A new icon is a new image (DevTools lists it
 * as a request), so the lab calls this when a theme is picked or saved, not on every step of a slider.
 */
export function paintIcon(theme: Theme): void {
  const svg = logoSvg(theme);
  if (svg === lastIcon) return;
  lastIcon = svg;
  const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"][type="image/svg+xml"]');
  if (icon) icon.href = `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

let lastIcon: string | undefined;

/** Swaps the page's logo images for the logo drawn in the page, which follows the seeds as they change. */
export function liveLogo(): void {
  for (const image of document.querySelectorAll<HTMLImageElement>("img.logo")) image.outerHTML = liveLogoSvg();
}
