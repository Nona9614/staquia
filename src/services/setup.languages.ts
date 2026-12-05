import type { NoiseLevel } from "staquia";
import { presets, type PresetName, type SetupValues } from "../data/setup.ts";

/** The preset with this name, none for a custom range. */
export const presetOf = (name: PresetName | "") => presets.find((preset) => preset.name === name);

/**
 * The values of the generated code that are written differently in each code language: the characters as literals, the
 * threshold, the noise and the preset, as the `<language>_<value>` keys of the `[data-bind]` elements.
 *
 * @param values - The setup values.
 */
export function languageBindings(values: Readonly<SetupValues>): Record<string, string> {
  return {
    rust_noise: rustNoise(values.noise),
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
    // The Swift sample: string literals for the Unicode.Scalar characters, a Double and the Noise cases
    swift_zero: pythonString(values.zero),
    swift_first: pythonString(values.first),
    swift_last: pythonString(values.last),
    swift_threshold: String(values.fϰ),
    swift_noise: values.noise,
    swift_preset: presetOf(values.preset)?.swift ?? "default",
    // The Go sample: rune literals, a float64 and the Noise and Preset constants
    go_zero: rustChar(values.zero),
    go_first: rustChar(values.first),
    go_last: rustChar(values.last),
    go_threshold: String(values.fϰ),
    go_noise: rustNoise(values.noise),
    go_preset: presetOf(values.preset)?.go ?? "Default",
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

/** The inside of a Rust char literal: `'` and `\` are escaped. */
const rustChar = (character: string) => character.replace(/['\\]/g, "\\$&");

/** The inside of a Python string literal in double quotes: `"` and `\` are escaped. */
const pythonString = (character: string) => character.replace(/["\\]/g, "\\$&");
