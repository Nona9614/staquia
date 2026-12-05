import Staquia, { LexicalList, noiseSeed, type CreateError, type NoiseLevel, type Result } from "staquia";
import { presets, type PresetName, type SetupValues } from "../data/setup.ts";
import { collisionOdds } from "./race.service.ts";

/** The values derived from a setup that tell how resilient the system is. */
export interface Resilience {
  /** Max position length: `lmax = ln + lz`. */
  lmax: number;
  /** Length that triggers the threshold: `lϰ = ceil((1 - fϰ) * lmax)`. */
  lϰ: number;
  /** Max halvings of one digit: `hmax = ceil(log2(base))`. */
  hmax: number;
  /**
   * How many times an item can be moved into the same gap before the threshold is reached.
   * The worst case is `floor(log2(base))` halvings per digit and the best `ceil(log2(base))`,
   * multiplied by the `lϰ - ln - 1` digits of `Z` that fit before the threshold. With noise they are measured with the
   * library, `undefined` until they are.
   */
  gap: { min: number; max: number } | undefined;
  /** The random digits at the end of every new position: `lr`, taken from `lz`. */
  lr: number;
  /** The digits of `Z` left for the exact part: `lu = lz - lr`. */
  lu: number;
}

/** The result of applying a change: the new values, or why the change was rejected. */
export type SetupChange = { ok: true; values: SetupValues } | { ok: false; reason: string };

/** The highest unicode value allowed for a digit (the Basic Multilingual Plane). */
const MAX_CODE = 0xffff;

/** Checks the values with the library: the reason is the message of its `CreateError`, the same in every language. */
function verify(values: SetupValues): SetupChange {
  const system = systemOf(values);
  return system.ok ? { ok: true, values } : { ok: false, reason: system.error.message };
}

/**
 * Changes one of the characters (`zero`, `first` or `last`), keeping the base in sync.
 *
 * @param values - The current values.
 * @param key - The changed character.
 * @param text - The text of the input, only its first character is used.
 */
export function changeCharacter(values: Readonly<SetupValues>, key: "zero" | "first" | "last", text: string): SetupChange {
  const code = text.codePointAt(0);
  if (code === undefined) return { ok: false, reason: `${key} can't be empty` };
  if (code > MAX_CODE) return { ok: false, reason: "Use characters up to U+FFFF" };
  // Editing a character leaves the preset: the system is a custom range
  const next: SetupValues = { ...values, preset: "", [key]: String.fromCodePoint(code) };
  next.base = next.last.codePointAt(0)! - next.first.codePointAt(0)! + 2;
  return verify(next);
}

/**
 * Changes the base, moving the `last` character to match it: `last = first + base - 2`.
 *
 * @param values - The current values.
 * @param base - The new base.
 */
export function changeBase(values: Readonly<SetupValues>, base: number): SetupChange {
  if (!Number.isInteger(base) || base < 3) return { ok: false, reason: "The base must be 3 or bigger" };
  const last = values.first.codePointAt(0)! + base - 2;
  if (last > MAX_CODE) return { ok: false, reason: "Use characters up to U+FFFF" };
  return verify({ ...values, preset: "", base, last: String.fromCodePoint(last) });
}

/**
 * Changes one of the numeric settings.
 *
 * @param values - The current values.
 * @param key - The changed setting.
 * @param value - The new value.
 */
export function changeNumber(values: Readonly<SetupValues>, key: "ln" | "lz" | "fϰ", value: number): SetupChange {
  if (!Number.isFinite(value)) return { ok: false, reason: `${key} must be a number` };
  return verify({ ...values, [key]: value });
}

/**
 * Changes the noise.
 *
 * @param values - The current values.
 * @param noise - The value of the selected noise radio button.
 */
export function changeNoise(values: Readonly<SetupValues>, noise: string): SetupChange {
  switch (noise) {
    case "off":
    case "low":
    case "high":
      return verify({ ...values, noise });
    default:
      return { ok: false, reason: "The noise is off, low or high" };
  }
}

/**
 * Selects a preset: its characters and base, with the default lengths (`ln = 5`, `lz = 20`, `fϰ = 0.15`) and its
 * default noise (`"low"`).
 *
 * @param values - The current values.
 * @param name - The preset name.
 * @returns The change, or `undefined` if there is no such preset.
 */
export function applyPreset(values: Readonly<SetupValues>, name: string): SetupChange | undefined {
  const preset = presets.find((preset) => preset.name === name);
  if (!preset) return undefined;
  const { zero, first, last, base } = preset;
  return { ok: true, values: { ...values, preset: preset.name, zero, first, last, base, ln: 5, lz: 20, fϰ: 0.15, noise: "low" } };
}

/** The preset of the values, if any. */
const presetOf = (name: PresetName | "") => presets.find((preset) => preset.name === name);

/** The names of the Setup App inputs, the same as the `SetupValues` keys. */
export type SetupField = keyof SetupValues;

/**
 * Applies the raw value of a Setup App input, choosing the right change for the field.
 *
 * @param values - The current values.
 * @param field - The input name.
 * @param raw - The input value, as text.
 * @returns The change, or `undefined` if the name is not a setup field.
 */
export function changeField(values: Readonly<SetupValues>, field: string, raw: string): SetupChange | undefined {
  switch (field) {
    case "zero":
    case "first":
    case "last":
      return changeCharacter(values, field, raw);
    case "base":
      return changeBase(values, Number(raw));
    case "ln":
    case "lz":
    case "fϰ":
      return changeNumber(values, field, Number(raw));
    case "noise":
      return changeNoise(values, raw);
    default:
      return undefined;
  }
}

/**
 * Gets every value shown by a `[data-bind="<key>"]` element: the setup values and their resilience.
 *
 * @param values - The setup values.
 */
export function bindings(values: Readonly<SetupValues>, measure = true): Record<string, string | number> {
  const { lmax, lϰ, hmax, gap, lr, lu } = resilience(values, measure);
  return {
    ...values,
    lmax,
    lϰ,
    hmax,
    lr,
    lu,
    random: lr === 0 ? "no random digits" : lr === 1 ? "1 random digit" : `${lr} random digits`,
    // Two clients moving into the same gap at the same moment
    odds: lr === 0 ? "always the same position" : `1 in ${Math.round(collisionOdds(values.base, lr)).toLocaleString("en-US")}`,
    rust_noise: rustNoise(values.noise),
    "gap-min": gap?.min ?? "",
    "gap-max": gap?.max ?? "",
    // "55 to 66", or one number when both are equal (a base that is a power of 2)
    // "about" when the moves are measured with noise, "measuring…" until they are
    gap: !gap ? "measuring…" : (lr === 0 ? "" : "about ") + (gap.min === gap.max ? String(gap.min) : `${gap.min} to ${gap.max}`),
    // The Rust sample: char literals and an f64 literal
    rust_zero: rustChar(values.zero),
    rust_first: rustChar(values.first),
    rust_last: rustChar(values.last),
    rust_threshold: Number.isInteger(values.fϰ) ? values.fϰ.toFixed(1) : String(values.fϰ),
    // The preset: its methods for the code, and what it is for
    js_preset: presetOf(values.preset)?.js ?? "default",
    rust_preset: presetOf(values.preset)?.rust ?? "default",
    // The Python sample: string literals, a float and the noise as a string
    python_zero: pythonString(values.zero),
    python_first: pythonString(values.first),
    python_last: pythonString(values.last),
    python_threshold: Number.isInteger(values.fϰ) ? values.fϰ.toFixed(1) : String(values.fϰ),
    python_noise: values.noise,
    python_preset: presetOf(values.preset)?.python ?? "default",
    // The C# sample: char literals, a double literal and the Noise enum
    csharp_zero: rustChar(values.zero),
    csharp_first: rustChar(values.first),
    csharp_last: rustChar(values.last),
    csharp_threshold: String(values.fϰ),
    csharp_noise: rustNoise(values.noise),
    csharp_preset: presetOf(values.preset)?.csharp ?? "Default",
    // The Java sample: char literals, a double literal and the Noise and Preset enums
    java_zero: rustChar(values.zero),
    java_first: rustChar(values.first),
    java_last: rustChar(values.last),
    java_threshold: String(values.fϰ),
    java_noise: rustNoise(values.noise).toUpperCase(),
    java_preset: presetOf(values.preset)?.java ?? "DEFAULT",
    "preset-label": presetOf(values.preset)?.label ?? "Custom range",
    "preset-description":
      presetOf(values.preset)?.description ??
      `Every character from '${values.first}' to '${values.last}', and '${values.zero}' as the zero.`,
  };
}

/** The Rust `Noise` variant of a noise level. */
function rustNoise(noise: NoiseLevel): string {
  switch (noise) {
    case "high":
      return "High";
    case "low":
      return "Low";
    default:
      return "Off";
  }
}

/** The random digits of a noise level. */
function noiseDigits(noise: NoiseLevel): number {
  switch (noise) {
    case "high":
      return 2;
    case "low":
      return 1;
    default:
      return 0;
  }
}

/** The inside of a Rust char literal: `'` and `\` are escaped. */
const rustChar = (character: string) => character.replace(/['\\]/g, "\\$&");

/** The inside of a Python string literal in double quotes: `"` and `\` are escaped. */
const pythonString = (character: string) => character.replace(/["\\]/g, "\\$&");

/**
 * Calculates the resilience values of a setup.
 *
 * @param values - The setup values.
 */
export function resilience(values: Readonly<SetupValues>, measure = true): Resilience {
  const lmax = values.ln + values.lz;
  const lϰ = Math.ceil((1 - values.fϰ) * lmax);
  const log = Math.log2(values.base);
  const digits = Math.max(0, lϰ - values.ln - 1);
  const lr = noiseDigits(values.noise);
  return {
    lmax,
    lϰ,
    hmax: Math.ceil(log),
    // The formula is exact without noise; with noise the moves are counted with the library
    gap: lr === 0 ? { min: Math.floor(log) * digits, max: Math.ceil(log) * digits } : measure ? measureGap(values) : measured.get(keyOf(values)),
    lr,
    lu: values.lz - lr,
  };
}

/** The system of the setup values, or why they are not valid. */
function systemOf(values: Readonly<SetupValues>): Result<Staquia, CreateError> {
  const options = { noise: values.noise };
  const set = presetOf(values.preset)?.set;
  return set !== undefined
    ? Staquia.fromCharacters(set, values.ln, values.lz, values.fϰ, options)
    : Staquia.create(values.zero, values.first, values.last, values.ln, values.lz, values.fϰ, options);
}

/** The key of a setup in the measured moves. */
const keyOf = (values: Readonly<SetupValues>) =>
  [values.preset, values.zero, values.first, values.last, values.ln, values.lz, values.fϰ, values.noise].join("|");

/** How many seeded runs are averaged for each direction of the moves. */
const RUNS = 4;

/** The measured moves of every setup already measured: the same setup always gives the same moves (seeded runs). */
const measured = new Map<string, { min: number; max: number }>();

/**
 * Counts the moves that fit into the same gap before the threshold: moving each new item right after the last moved one,
 * right before it, and alternating. The average of a few seeded runs for each direction; the fewest and the most of the
 * three directions.
 */
function measureGap(values: Readonly<SetupValues>): { min: number; max: number } {
  const key = keyOf(values);
  const known = measured.get(key);
  if (known) return known;
  const counts = [0, 1, 2].map((direction) => {
    let total = 0;
    for (let run = 0; run < RUNS; run++) total += countMoves(values, direction, 7 + direction * RUNS + run);
    return Math.round(total / RUNS);
  });
  // The runs are seeded so the moves are the same on every render; the page gets a new seed from the platform after them
  noiseSeed();
  const gap = { min: Math.min(...counts), max: Math.max(...counts) };
  measured.set(key, gap);
  return gap;
}

/** The moves into the same gap in one direction (`0` after, `1` before, `2` alternating) with one seed. */
function countMoves(values: Readonly<SetupValues>, direction: number, seed: number): number {
  noiseSeed(seed);
  const list = new LexicalList<number, { id: number; position: string }>(systemOf(values).expect("the stored setup values are verified"));
  list.push({ id: 1, position: "" });
  list.push({ id: 2, position: "" });
  let [previous, next] = [1, 2];
  let moves = 0;
  for (let id = 3; moves < 5000; id++) {
    if (!list.push({ id, position: "" }).ok || !list.move(id, previous, next).ok) break;
    moves++;
    if (direction === 0 || (direction === 2 && moves % 2 === 0)) previous = id;
    else next = id;
  }
  return moves;
}
