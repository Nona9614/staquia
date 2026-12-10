import { GapRace, RACE_LENGTH, type LaneState } from "../../services/gap-race.service.ts";
import { GapRace as Contract } from "../../contract.ts";
import Widget from "./widget.ts";

const { action, actions, lane, status, field, fields, bar, warning } = Contract;

/** The time between two moves while the race plays, in milliseconds. */
const TICK = 25;

const PLAY = "Play the race";
const PAUSE = "Pause";
const AGAIN = "Play again";

/**
 * `<staquia-gap-race>` (Why Staquia page): every usual approach moves an item into the same gap, one move at a time
 * or played to the end. The buttons drive the `gap-race` service and the widget writes the moves, the rows, the
 * notes and the bars of each lane. Leaving the page stops the race; coming back starts a new one.
 */
export default class GapRaceWidget extends Widget {
  #race = new GapRace();
  #stop: (() => void) | undefined;

  protected setup(): void {
    for (const button of this.element.querySelectorAll<HTMLButtonElement>(action.selector)) {
      this.listen(button, "click", () => this.#act(button.dataset[action.key]!));
    }
    this.cleanup(() => this.#pause());
    this.#render();
  }

  #act(value: string): void {
    if (value === actions.play) return this.#stop ? this.#pause() : this.#play();
    this.#pause();
    if (value === actions.reset) this.#race.reset();
    else for (let move = 0; move < (value === actions.ten ? 10 : 1); move++) this.#race.step();
    this.#render();
  }

  #play(): void {
    if (this.#race.done) this.#race.reset();
    this.#label(PAUSE);
    this.#stop = this.every(TICK, () => {
      this.#race.step();
      this.#render();
      if (this.#race.done) this.#pause();
    });
  }

  #pause(): void {
    this.#stop?.();
    this.#stop = undefined;
    if (this.element.isConnected) this.#label(this.#race.done ? AGAIN : PLAY);
  }

  #label(text: string): void {
    this.write(action.is(actions.play), text);
  }

  #render(): void {
    this.write(field.is(fields.total), this.#race.moves);
    for (const state of this.#race.states) {
      const element = this.find(lane.is(state.lane));
      if (element) this.#renderLane(element, state);
    }
  }

  #renderLane(element: HTMLElement, state: LaneState): void {
    element.dataset[status.key] = state.status;
    this.find(bar.selector, element)?.style.setProperty("--progress", String(state.moves / RACE_LENGTH));
    const mark = this.find(warning.selector, element);
    if (mark) {
      mark.hidden = state.warnedAt === undefined;
      if (state.warnedAt !== undefined) mark.style.setProperty("--at", String(state.warnedAt / RACE_LENGTH));
    }
    this.write(field.is(fields.moves), state.moves, element);
    this.write(field.is(fields.rows), state.rows.toLocaleString("en"), element);
    this.write(field.is(fields.note), state.note, element);
  }
}
