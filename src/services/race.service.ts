import Staquia, { LexicalList, type Noise } from "staquia";

/** A row of the race: a product, its position, and the client that wrote it last. */
export interface RaceRow {
  id: number;
  text: string;
  position: string;
}

/** The rows both clients load before moving, in the alphabet system of the documentation. */
export const raceRows: readonly RaceRow[] = [
  { id: 1, text: "Apples", position: "mmmmm!" },
  { id: 2, text: "Bread", position: "mmmmn!" },
  { id: 3, text: "Cheese", position: "mmmmo!" },
  { id: 4, text: "Dates", position: "mmmmp!" },
];

/** The ids moved by each client: both drop their item right after "Apples", before "Bread". */
export const raceMoves = { a: 3, b: 4, after: 1, before: 2 } as const;

/** What happened when both clients moved an item into the same gap at the same time. */
export interface RaceResult {
  /** The position client A wrote for its item. */
  a: string;
  /** The position client B tried to write for its item. */
  b: string;
  /** Whether the unique constraint rejected the write of client B (the same position as A). */
  rejected: boolean;
  /** The position client B wrote after reloading the rows and moving again, when it was rejected. */
  retry?: string;
  /** The rows of the database at the end, `ORDER BY position`. */
  rows: RaceRow[];
}

const byPosition = (x: RaceRow, y: RaceRow) => (x.position < y.position ? -1 : x.position > y.position ? 1 : 0);

const copy = () => raceRows.map((row) => ({ ...row }));

/** Unwraps a result of the library, the race always has room so a failure is a bug. */
function ok<T>(result: { ok: true; value: T } | { ok: false; error: unknown }): T {
  if (!result.ok) throw result.error;
  return result.value;
}

/**
 * Two clients load the same rows and move an item into the same gap at the same time. Client A's write
 * arrives first; client B's write is rejected by the unique constraint when its position is already taken,
 * then B reloads the rows and moves its item again.
 *
 * @param noise - The noise of both clients.
 * @param random - The random source of the noise.
 */
export function race(noise: Noise, random: () => number = Math.random): RaceResult {
  const system = Staquia.alphabet({ noise, random });
  const { a: movedA, b: movedB, after, before } = raceMoves;

  const rowsA = copy();
  const clientA = new LexicalList<number, RaceRow>(system);
  ok(clientA.set(rowsA));
  ok(clientA.move(movedA, after, before));

  const rowsB = copy();
  const clientB = new LexicalList<number, RaceRow>(system);
  ok(clientB.set(rowsB));
  ok(clientB.move(movedB, after, before));

  const a = rowsA.find((row) => row.id === movedA)!.position;
  const b = rowsB.find((row) => row.id === movedB)!.position;

  // The database: A's write first, then B's, which the unique constraint rejects if the position is taken
  const database = copy();
  database.find((row) => row.id === movedA)!.position = a;
  const rejected = database.some((row) => row.id !== movedB && row.position === b);
  let retry: string | undefined;
  if (rejected) {
    // B reloads the rows (with A's write) and drops its item right after "Apples" again
    const reloaded = database.map((row) => ({ ...row })).sort(byPosition);
    const list = new LexicalList<number, RaceRow>(Staquia.alphabet({ noise, random }));
    ok(list.set(reloaded));
    ok(list.move(movedB, after, list.find(after)!.next));
    retry = reloaded.find((row) => row.id === movedB)!.position;
  }
  database.find((row) => row.id === movedB)!.position = retry ?? b;
  return { a, b, rejected, retry, rows: database.sort(byPosition) };
}

/**
 * The odds that two of `clients` positions created at the same time in the same gap are equal, as the `N` of
 * "1 in N": the random digits give `base^(digits-1) * (base-1)` combinations (the last one is never the zero),
 * and `clients` give `clients * (clients - 1) / 2` pairs.
 */
export function collisionOdds(base: number, digits: number, clients = 2): number {
  const combinations = base ** (digits - 1) * (base - 1);
  return combinations / ((clients * (clients - 1)) / 2);
}
