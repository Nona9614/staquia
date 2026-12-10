import Staquia, { CollisionRiskError, OverflowError, ThresholdReachedError, type IPosition } from "staquia";

/**
 * The gap race: every usual approach moves an item into the same gap again and again, with real code, so the
 * page shows when (and how) each one runs out.
 */

/** The approaches of the race, in the order of the "usual approaches" table. */
export const lanes = ["integer", "gaps", "floats", "linked", "fractional", "staquia"] as const;
export type Lane = (typeof lanes)[number];

/** The names of the approaches, as the table writes them. */
export const laneNames: Readonly<Record<Lane, string>> = {
  integer: "Integer index",
  gaps: "Gaps",
  floats: "Floats",
  linked: "Linked rows",
  fractional: "Other fractional keys",
  staquia: "Staquia",
};

/** The rows of the list, for the approaches that rewrite or renumber them. */
export const LIST_SIZE = 100;

/** The moves of a full race: past the overflow of Staquia's default system (about 200 moves into one gap). */
export const RACE_LENGTH = 220;

/** `running` still works, `warned` works but asked for a repair, `failed` stopped with an error, `broken` stopped silently. */
export type LaneStatus = "running" | "warned" | "failed" | "broken";

/** One approach after the last move. */
export interface LaneState {
  lane: Lane;
  /** The moves that worked. */
  moves: number;
  /** The rows written by every move so far. */
  rows: number;
  status: LaneStatus;
  /** The move that got the threshold warning (Staquia). */
  warnedAt?: number;
  /** The length of the newest key (Other fractional keys and Staquia). */
  keyLength?: number;
  /** What happened, in a few words. */
  note: string;
}

/** The step of one approach: makes one more move into the gap, or tells why it can't. */
interface Runner {
  step(state: LaneState): void;
}

// Integer index: moving a random item of the list into the gap after the first one renumbers every row in between
const integer = (): Runner => ({
  step(state) {
    const from = 2 + Math.floor(Math.random() * (LIST_SIZE - 2));
    state.moves++;
    state.rows += from; // the item and every row between its old and its new place
    state.note = `${state.rows.toLocaleString("en")} rows rewritten so far`;
  },
});

// Gaps: the middle integer between 1000 and the last moved item, until there is none
const gaps = (): Runner => {
  const previous = 1000;
  let next = 2000;
  return {
    step(state) {
      const middle = Math.floor((previous + next) / 2);
      if (middle === previous) {
        state.status = "failed";
        state.note = `No integer left between ${previous} and ${next}: renumber all ${LIST_SIZE} rows`;
        return;
      }
      next = middle;
      state.moves++;
      state.rows++;
      state.note = `Between ${previous} and ${next}`;
    },
  };
};

// Floats: the middle double between 1 and the last moved item, until it equals a neighbor
const floats = (): Runner => {
  const previous = 1;
  let next = 2;
  return {
    step(state) {
      const middle = (previous + next) / 2;
      if (middle === previous || middle === next) {
        state.status = "broken";
        state.rows++; // the write is saved: nothing fails, two items now share a position
        state.note = `The middle of ${previous} and ${next} is ${middle}: two items share a position, and nothing failed`;
        return;
      }
      next = middle;
      state.moves++;
      state.rows++;
      state.note = `Position ${next}`;
    },
  };
};

// Linked rows: the moved item, its old neighbors and its new neighbors point to each other again
const linked = (): Runner => ({
  step(state) {
    const last = Math.random() < 1 / LIST_SIZE; // an item at the end has no old next neighbor
    state.moves++;
    state.rows += last ? 4 : 5;
    state.note = `${state.rows.toLocaleString("en")} rows written, a recursive query to read them in order`;
  },
});

const DIGITS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";

/** The usual midpoint of fractional indexing: a base 62 string between `a` and `b` (`null`: no upper bound). */
export function midpoint(a: string, b: string | null): string {
  if (b !== null) {
    let common = 0;
    while ((a[common] ?? "0") === b[common]) common++;
    if (common > 0) return b.slice(0, common) + midpoint(a.slice(common), b.slice(common));
  }
  const low = a ? DIGITS.indexOf(a[0]) : 0;
  const high = b !== null ? DIGITS.indexOf(b[0]) : DIGITS.length;
  if (high - low > 1) return DIGITS[Math.round((low + high) / 2)];
  if (b !== null && b.length > 1) return b.slice(0, 1);
  return DIGITS[low] + midpoint(a.slice(1), null);
}

// Other fractional keys: a key between the first item and the last moved one, as long as it needs to be
const fractional = (): Runner => {
  const previous = "V";
  let next = "W";
  return {
    step(state) {
      next = midpoint(previous, next);
      state.moves++;
      state.rows++;
      state.keyLength = next.length + 1; // and the integer part most libraries put before it
      state.note = `Keys of ${state.keyLength} characters, and growing: no limit, no warning`;
    },
  };
};

// Staquia: the default system without noise, the same gap as the others
const staquia = (): Runner => {
  const system = Staquia.default({ noise: "off" }).expect("the default system without noise is valid");
  let previous: IPosition = system.start().unwrap();
  const next: IPosition = system.next(previous).unwrap();
  return {
    step(state) {
      const result = system.core(previous, next);
      let position: IPosition;
      if (result.ok) position = result.value;
      else if (result.error instanceof ThresholdReachedError || result.error instanceof CollisionRiskError) {
        // A warning: the position is valid, the error tells to space the positions again soon
        position = result.error.position;
        if (state.status === "running") {
          state.status = "warned";
          state.warnedAt = state.moves + 1;
        }
      } else {
        state.status = "failed";
        const name = result.error instanceof OverflowError ? "OverflowError" : result.error.name;
        const warned = state.warnedAt === undefined ? "" : `, ${state.moves + 1 - state.warnedAt} moves after the warning`;
        state.note = `Stopped with an ${name} at move ${state.moves + 1}${warned}: a repair rewrites only the rows around the gap`;
        return;
      }
      previous = position;
      state.moves++;
      state.rows++;
      state.keyLength = String(position).length;
      state.note =
        state.status === "warned"
          ? `Threshold warning since move ${state.warnedAt}: still valid, repair the gap soon`
          : `Positions of ${state.keyLength} characters, at most 25`;
    },
  };
};

const runners: Readonly<Record<Lane, () => Runner>> = { integer, gaps, floats, linked, fractional, staquia };

/** The first state of an approach, before any move. */
export const initialState = (lane: Lane): LaneState => ({ lane, moves: 0, rows: 0, status: "running", note: "Ready" });

/** A race: every approach moves into the same gap until it stops or the race ends. */
export class GapRace {
  #moves = 0;
  #runners = new Map<Lane, Runner>();
  readonly states: LaneState[] = [];

  constructor() {
    this.reset();
  }

  /** The moves into the gap so far. */
  get moves(): number {
    return this.#moves;
  }

  /** Whether every approach stopped or the race reached its length. */
  get done(): boolean {
    return this.#moves >= RACE_LENGTH || this.states.every((state) => state.status === "failed" || state.status === "broken");
  }

  /** One more move into the gap for every approach still running. */
  step(): void {
    if (this.done) return;
    this.#moves++;
    for (const state of this.states) {
      if (state.status === "failed" || state.status === "broken") continue;
      this.#runners.get(state.lane)!.step(state);
    }
  }

  reset(): void {
    this.#moves = 0;
    this.states.length = 0;
    for (const lane of lanes) {
      this.#runners.set(lane, runners[lane]());
      this.states.push(initialState(lane));
    }
  }
}
