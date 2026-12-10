import { pageChanged } from "../../events/app.events.ts";
import { GapRace, Navigation, Race, SetupApp, StaquiaList } from "../../contract.ts";
import type { Destroy, Mount } from "./widget.ts";
import StaquiaListWidget from "./staquia-list.widget.ts";
import RaceWidget from "./race.widget.ts";
import GapRaceWidget from "./gap-race.widget.ts";
import SetupAppWidget from "./setup-app.widget.ts";

/** Every widget of the site, by the selector of its prerendered markup (a tag or a class). */
const widgets: ReadonlyArray<readonly [selector: string, create: () => Mount]> = [
  [StaquiaList.tag, () => new StaquiaListWidget()],
  [Race.tag, () => new RaceWidget()],
  [GapRace.tag, () => new GapRaceWidget()],
  [SetupApp.form.selector, () => new SetupAppWidget()],
];

/**
 * Mounts the widgets of the page that opens and destroys the ones of the page that closes.
 *
 * @remarks
 * Every page stays in the HTML (hidden), so the DOM never tells a widget that its page closed: this registry does,
 * listening to `pageChanged`. Call it before the navigation shows the first page.
 */
export function hydrateWidgets(): void {
  const { section, page: name } = Navigation;
  let mounted: Destroy[] = [];

  pageChanged.subscribe((page) => {
    for (const widget of mounted) widget.destroy();
    mounted = [];
    const current = document.querySelector<HTMLElement>(section.selector + name.is(page));
    if (!current) return;
    for (const [selector, create] of widgets) {
      for (const element of current.querySelectorAll<HTMLElement>(selector)) mounted.push(create().mount(element));
    }
  });
}
