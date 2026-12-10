import { hydrateNavigation } from "./navigation.ts";
import { hydrateCopyButtons } from "./copy-buttons.ts";
import { hydrateLanguage } from "./language.ts";
import { hydrateWidgets } from "./widgets/index.ts";
import { mountThemeLab } from "../lab/theme-lab.ts";

/**
 * Attaches the behavior to the HTML rendered at build time.
 *
 * @remarks
 * Hydration only reads the DOM, listens to it and writes to it. The decisions live in `services/`,
 * the data in `stores/` and the communication in `events/`.
 */
export function hydrate(): void {
  // Before the navigation: it shows the first page, which mounts that page's widgets
  hydrateWidgets();
  hydrateNavigation();
  hydrateCopyButtons();
  hydrateLanguage();
  // The theme lab: only the dev server, it saves through its endpoint (the `lab` plugin of vite.config.ts)
  if (import.meta.env.DEV) void mountThemeLab();
}
