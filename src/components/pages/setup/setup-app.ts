import Component, { escape } from "../../component.ts";
import { presets, setupDefaults, type SetupValues } from "../../../data/setup.ts";
import { SetupApp as Contract } from "../../../contract.ts";

/**
 * The Setup App form.
 *
 * @remarks
 * Every input has a `name` equal to its `SetupValues` key so the script can read, sync and reset them.
 * Live values are shown in `SetupApp.bind` elements (see `contract.ts`).
 */
export default class SetupApp extends Component {
  readonly values: Readonly<SetupValues>;

  /** @param values - The values the form renders with, the defaults by default. */
  constructor(values: Readonly<SetupValues> = setupDefaults) {
    super();
    this.values = values;
  }

  #character(name: "zero" | "first" | "last"): string {
    return `
    <label for="setup-${name}">
      <span>${name}</span>
      <input id="setup-${name}" name="${name}" type="text" value="${escape(this.values[name])}" />
    </label>`;
  }

  #slider(name: "base" | "ln" | "lz" | "fϰ", min: number, max: number, step?: number): string {
    return `
    <label for="setup-${name}"> ${name} = <span ${Contract.bind.attr(name)}>${this.values[name]}</span> </label>
    <input id="setup-${name}" name="${name}" type="range" min="${min}" max="${max}"${step ? ` step="${step}"` : ""} value="${this.values[name]}" />`;
  }

  /** The noise: radio buttons named `noise`, so the form reads, syncs and resets them like the other inputs. */
  #noise(): string {
    const levels = [
      ["off", "Off"],
      ["low", "Low"],
      ["high", "High"],
    ] as const;
    return `
  <fieldset class="setup-calculator__noise">
    <legend>noise = <span ${Contract.bind.attr("noise")}>${this.values.noise}</span></legend>
    <div class="segmented">${levels
      .map(
        ([value, label]) =>
          `<label><input type="radio" name="noise" value="${value}"${this.values.noise === value ? " checked" : ""} /><span>${label}</span></label>`,
      )
      .join("")}</div>
  </fieldset>`;
  }

  /** The preset buttons: "Default" resets the form, the others apply their preset. */
  #presets(): string {
    return presets
      .map((preset) => {
        const type = preset.name === "default" ? "reset" : "button";
        const pressed = this.values.preset === preset.name;
        return `<button type="${type}" class="setup-calculator__preset" ${Contract.preset.attr(preset.name)} aria-pressed="${pressed}">${escape(preset.label)}</button>`;
      })
      .join("");
  }

  render(): string {
    return `
<form id="${Contract.form.name}" class="setup-calculator">
  <menu class="setup-calculator__menu" aria-label="Presets">${this.#presets()}
  </menu>
  <p class="setup-calculator__preset-description"><b ${Contract.bind.attr("preset-label")}>Default</b>: <span ${Contract.bind.attr("preset-description")}>${escape(presets[0]!.description)}</span></p>
  <div class="setup-calculator__characters">${this.#character("zero")}${this.#character("first")}${this.#character("last")}
  </div>
  <div class="setup-calculator__sliders">${this.#slider("base", 4, 1537)}${this.#slider("ln", 4, 18)}${this.#slider("lz", 8, 38)}${this.#slider("fϰ", 0.1, 0.85, 0.05)}
  </div>${this.#noise()}
</form>`;
  }
}
