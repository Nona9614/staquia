/** The runnable examples of the JavaScript library, opened in StackBlitz from the `examples/` folder of its repository. */
const base = "https://stackblitz.com/github/Nona9614/staquia-js/tree/master/examples";

/** The StackBlitz address of each example, with its main file open. */
export const stackblitz = {
  basics: `${base}/basics?file=src%2Fmain.ts`,
  dragAndDrop: `${base}/drag-and-drop?file=src%2Fmain.ts`,
  fullGap: `${base}/full-gap?file=src%2Fmain.ts`,
} as const;

/** A link that opens an example in a new tab. */
export const example = (url: string, text: string) => `<a href="${url}" target="_blank" rel="noopener">${text}</a>`;
