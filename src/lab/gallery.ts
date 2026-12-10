import { originalTheme, presets, singleHue, type Seed, type Theme } from "./theme.ts";

/**
 * Every theme explored for the site (2026-12-09/10), kept as the built-in themes of the lab's table.
 *
 * @remarks
 * Most come from logo previews: a frame color and an arrows color (workspace `brand/logo-themes.md`). On the site
 * the frame gives the logo and action seeds, the arrows the brand seed, and the contrast is the brand's complement.
 * When two sets share a name, the logo gallery keeps it (those are the favorites).
 */
const logoGallery: [name: string, frame: string, arrows: string][] = [
  // The first vivid gallery
  ["Vivid teal", "#00A3A3", "#00708F"],
  ["Vivid blue", "#0054AD", "#0A84FF"],
  ["Ruby", "#D0103A", "#8E0A2A"],
  ["Sunflower", "#E0A800", "#B85C00"],
  ["Tangerine", "#FF6A13", "#C2410C"],
  ["Violet", "#6E3DF5", "#4A1FC2"],
  ["Magenta", "#D6247F", "#8F1257"],
  ["Emerald", "#00A86B", "#00704A"],
  // More single hues (the favorite set)
  ["Cyan", "#00B4D8", "#0077B6"],
  ["Cobalt", "#1F4FE0", "#0B2A99"],
  ["Indigo", "#4338CA", "#2E1F9E"],
  ["Lime", "#7CC400", "#3F7A00"],
  ["Coral", "#FF5A4E", "#B3261E"],
  ["Amber", "#F59E0B", "#A85A00"],
  ["Grape", "#9333EA", "#5B1A9E"],
  ["Rose", "#F43F5E", "#A3122E"],
  ["Mint", "#10C9A0", "#00785E"],
  ["Graphite", "#3F3F46", "#18181B"],
  // Two-hue pairs: the frame in one hue, the arrows (the brand) in another
  ["Teal · coral", "#00A3A3", "#FF5A4E"],
  ["Blue · amber", "#0054AD", "#F59E0B"],
  ["Violet · mint", "#6E3DF5", "#10C9A0"],
  ["Navy · tangerine", "#1E3A8A", "#FF6A13"],
  ["Magenta · cyan", "#D6247F", "#00B4D8"],
  ["Emerald · gold", "#00A86B", "#E0A800"],
  ["Ruby · navy", "#D0103A", "#1E3A8A"],
  ["Graphite · lime", "#3F3F46", "#7CC400"],
  // The code block blues tried on the site
  ["Code blue", "#0054AD", "#0054AD"],
  ["Midway blue", "#19699E", "#19699E"],
];

/** The hue (0–359) and saturation (0–100) of a `#rrggbb` color. */
export function hexSeed(hex: string): Seed {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return { h: 0, s: 0 };
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  const round = (value: number) => Math.round(value * 10) / 10;
  return { h: round((h * 60 + 360) % 360), s: round(Math.min(100, s * 100)) };
}

/** A site theme from a logo preview. */
function fromLogo(frame: string, arrows: string): Theme {
  const main = hexSeed(frame);
  const brand = hexSeed(arrows);
  return {
    brand,
    action: main,
    logo: main,
    contrast: { h: (brand.h + 180) % 360, s: brand.s },
    complement: true,
    tint: { ...originalTheme.tint },
  };
}

/** The themes of the code, as the lab's table starts: Original, the logo gallery, then the other playground presets. */
export function builtinThemes(): { name: string; theme: Theme }[] {
  const gallery = logoGallery.map(([name, frame, arrows]) => ({ name, theme: fromLogo(frame, arrows) }));
  const taken = new Set(gallery.map(({ name }) => name.toLowerCase()));
  const playground = presets
    .filter(([name]) => !taken.has(name.toLowerCase()))
    .map(([name, h, s]) => ({ name, theme: singleHue(h, s, originalTheme.tint) }));
  return [{ name: "Original", theme: originalTheme }, ...gallery, ...playground];
}
