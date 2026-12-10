/** Swatches in a row of the lab's grid (the CSS uses it too). */
export const columns = 9;

/**
 * Where a key moves in a grid of `count` cells, `columns` a row: arrows one cell, Home and End to the ends.
 * `undefined` for any other key. It stops at the edges: no wrapping, and down on the last full row stays put
 * when the row below is shorter.
 */
export function gridMove(key: string, index: number, count: number): number | undefined {
  switch (key) {
    case "ArrowLeft":
      return Math.max(0, index - 1);
    case "ArrowRight":
      return Math.min(count - 1, index + 1);
    case "ArrowUp":
      return index - columns >= 0 ? index - columns : index;
    case "ArrowDown":
      return index + columns < count ? index + columns : index;
    case "Home":
      return 0;
    case "End":
      return count - 1;
    default:
      return undefined;
  }
}
