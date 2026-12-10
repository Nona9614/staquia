import { columns } from "./grid-keys.ts";

/** The theme lab's own neutral colors: the lab stays readable whatever the theme. */
export const css = `
.lab { position: fixed; right: 1rem; bottom: 1rem; z-index: 1000; font: 13px/1.4 system-ui, sans-serif; color: #e8e8e8; }
.lab button, .lab input[type="text"], .lab select { font: inherit; color: inherit; background: #2a2a2a; border: 1px solid #555; border-radius: 4px; padding: 3px 8px; }
.lab button { cursor: pointer; }
.lab button:hover { background: #3a3a3a; }
.lab__toggle { display: block; margin-left: auto; box-shadow: 0 2px 8px rgb(0 0 0 / 40%); }
.lab__panel:not([open]) { display: none; }
.lab__panel { position: static; display: block; width: 21rem; color: inherit; max-height: calc(100vh - 5rem); overflow: auto; margin: 0 0 0.5rem; padding: 0.75rem; background: #1b1b1b; border: 1px solid #444; border-radius: 8px; box-shadow: 0 4px 16px rgb(0 0 0 / 50%); }
.lab__title { margin: 0 0 0.5rem; font-weight: bold; }
.lab small { color: #9a9a9a; font-weight: normal; }
/* Nine swatches a row, up to nine rows before it scrolls */
.lab__grid { display: grid; grid-template-columns: repeat(${columns}, 1fr); gap: 4px; max-height: calc(9 * 2rem + 8 * 4px); overflow: auto; margin-bottom: 0.5rem; }
.lab__grid button { aspect-ratio: 1; padding: 0; border: 2px solid transparent; border-radius: 5px; }
.lab__grid button:hover { border-color: #888; }
.lab__grid button:focus-visible { outline: 2px solid #4da3ff; outline-offset: 1px; }
.lab__grid button[aria-selected="true"] { border-color: #fff; box-shadow: 0 0 0 1px #000 inset; }
.lab__name { display: flex; gap: 4px; }
.lab__name input { flex: 1; min-width: 0; }
.lab i { display: inline-block; width: 12px; height: 12px; border-radius: 50%; margin-right: 6px; vertical-align: -1px; }
.lab__seed { margin: 0.5rem 0 0; padding: 0.4rem 0.6rem 0.5rem; border: 1px solid #3a3a3a; border-radius: 6px; }
.lab__seed legend { padding: 0 4px; }
.lab__seed label { display: grid; grid-template-columns: 5.5rem 1fr; align-items: center; color: #bdbdbd; }
.lab__seed .lab__check { display: flex; gap: 6px; }
.lab__actions { display: flex; gap: 6px; margin-top: 0.75rem; }
/* Always two lines tall: the messages have different lengths, the panel must not jump */
.lab__status { margin: 0.5rem 0 0; min-height: 2lh; color: #9a9a9a; font-size: 12px; }
`;
