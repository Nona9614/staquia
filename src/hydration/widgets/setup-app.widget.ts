import setupStore from "../../stores/setup.store.ts";
import type { SetupValues } from "../../data/setup.ts";
import { setupChanged } from "../../events/app.events.ts";
import { applyPreset, bindings, changeField } from "../../services/setup.service.ts";
import { Navigation, SetupApp } from "../../contract.ts";
import Widget from "./widget.ts";

/** The inputs that depend on others (`base` ↔ `last`/`first`). */
const DEPENDENTS = ["base", "last"] as const;
/** Every input, a preset changes all of them. */
const INPUTS = ["zero", "first", "last", "base", "ln", "lz", "fϰ", "noise"] as const;
/** How long the values must stay the same before the moves are measured again (it runs the library). */
const MEASURE_DELAY = 200;

/** Clears the error of every input of the form. */
function clearErrors(form: HTMLFormElement): void {
  for (const input of form.querySelectorAll("input")) {
    input.setCustomValidity("");
    input.removeAttribute("aria-invalid");
    input.title = "";
  }
}

/**
 * The Setup App form (Setup page): every input change goes through the `changeField` service, valid values are
 * stored, and `setupChanged` updates every `SetupApp.bind` element of the page and the inputs that depend on the
 * changed one.
 *
 * @remarks
 * The values live in the `setupStore` and the inputs keep theirs in the DOM, so leaving the page and coming back
 * shows the same setup. Destroying it cancels the pending frame and measurement and stops listening to `setupChanged`.
 */
export default class SetupAppWidget extends Widget<HTMLFormElement> {
  #pending: Readonly<SetupValues> | undefined;

  protected setup(): void {
    const form = this.element;
    const page = form.closest<HTMLElement>(Navigation.section.selector) ?? document.body;
    const binds = page.querySelectorAll<HTMLElement>(SetupApp.bind.selector);
    const modes = page.querySelectorAll<HTMLElement>(SetupApp.mode.selector);
    const buttons = form.querySelectorAll<HTMLButtonElement>(SetupApp.preset.selector);
    const field = (name: string) => form.elements.namedItem(name);

    // The preset buttons ("Default" is the form reset, handled below)
    for (const button of buttons) {
      if (button.type === "reset") continue;
      this.listen(button, "click", () => {
        const change = applyPreset(setupStore.values, button.dataset[SetupApp.preset.key]!);
        if (!change?.ok) return;
        clearErrors(form);
        setupStore.set(change.values);
        for (const name of INPUTS) {
          const input = field(name);
          // The noise is a group of radio buttons: setting its value checks the matching one
          if (input instanceof HTMLInputElement || input instanceof RadioNodeList) input.value = String(change.values[name]);
        }
        setupChanged.trigger(setupStore.values);
      });
    }

    this.listen(form, "input", (event) => {
      const target = event.target as HTMLInputElement;
      const change = changeField(setupStore.values, target.name, target.value);
      if (!change) return;
      target.setCustomValidity(change.ok ? "" : change.reason);
      target.title = change.ok ? "" : change.reason;
      if (!change.ok) {
        target.setAttribute("aria-invalid", "true");
        return;
      }
      target.removeAttribute("aria-invalid");
      setupStore.set(change.values);
      setupChanged.trigger(setupStore.values);
    });

    // The native reset puts every input back to its `value` attribute (the defaults) right after this event
    this.listen(form, "reset", () => {
      clearErrors(form);
      setupStore.reset();
      setupChanged.trigger(setupStore.values);
    });

    const update = (values: Readonly<SetupValues>, measure: boolean) => {
      // Inputs that depend on others, without fighting the one being edited
      for (const name of DEPENDENTS) {
        const input = field(name);
        if (input instanceof HTMLInputElement && input !== document.activeElement) input.value = String(values[name]);
      }
      // The pressed preset and the code that matches it
      for (const button of buttons) button.setAttribute("aria-pressed", String(button.dataset[SetupApp.preset.key] === values.preset));
      for (const mode of modes) mode.hidden = (mode.getAttribute(SetupApp.mode.name) === "preset") !== (values.preset !== "");
      const bound = bindings(values, measure);
      for (const element of binds) {
        const value = bound[element.dataset[SetupApp.bind.key]!];
        if (value !== undefined) element.textContent = String(value);
      }
    };

    // A slider fires many inputs while it is dragged: the page is updated once per frame, with the latest values.
    // Measuring the moves with noise runs the library, so it waits until the values stop changing
    let frame: number | undefined;
    let measuring: ReturnType<typeof setTimeout> | undefined;
    this.cleanup(
      setupChanged.subscribe((values) => {
        const scheduled = this.#pending !== undefined;
        this.#pending = values;
        if (!scheduled) {
          frame = requestAnimationFrame(() => {
            const latest = this.#pending!;
            this.#pending = undefined;
            update(latest, false);
          });
        }
        clearTimeout(measuring);
        measuring = setTimeout(() => update(setupStore.values, true), MEASURE_DELAY);
      }),
    );
    this.cleanup(() => {
      if (frame !== undefined) cancelAnimationFrame(frame);
      clearTimeout(measuring);
      this.#pending = undefined;
    });
  }
}
