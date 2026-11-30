import type { NoiseLevel } from "staquia";
import { race, raceMoves, raceRows, type RaceResult } from "../services/race.service.ts";
import { Race } from "../contract.ts";

const { noise: noiseName, run, field, fields, database, outcome } = Race;

const text = (id: number) => raceRows.find((row) => row.id === id)!.text;

/** The explanation of a race result. */
function message(result: RaceResult): string {
  const [a, b] = [text(raceMoves.a), text(raceMoves.b)];
  if (result.rejected) {
    return `Both clients got "${result.a}". The unique constraint rejected client B's write, so client B reloaded the rows and moved ${b} again ("${result.retry}"): one failed write and one retry.`;
  }
  const first = result.rows.findIndex((row) => row.id === raceMoves.a) < result.rows.findIndex((row) => row.id === raceMoves.b) ? a : b;
  return `Different positions, both writes saved. ${first} goes first this time: the random digits decided it, and the order never changes afterwards. Run it again to see the other order.`;
}

/**
 * `<staquia-race>`: two clients move an item into the same gap at the same time, with the chosen noise.
 *
 * @remarks
 * It upgrades the light DOM rendered at build time: the button runs the `race` service and the element
 * writes the positions, the rows of the database and the explanation.
 */
export default class RaceElement extends HTMLElement {
  connectedCallback(): void {
    const button = this.querySelector<HTMLButtonElement>(run.selector);
    if (!button || button.dataset.hydrated) return;
    button.dataset.hydrated = "true";
    button.addEventListener("click", () => this.#run());
  }

  #run(): void {
    const checked = this.querySelector<HTMLInputElement>(`input[name="${noiseName}"]:checked`);
    const result = race((checked?.value ?? "off") as NoiseLevel);
    this.#write(fields.a, result.a);
    this.#write(fields.b, result.rejected ? `${result.b} (rejected), then ${result.retry}` : result.b);
    this.#write(fields.message, message(result));
    this.dataset[outcome.key] = result.rejected ? "rejected" : "saved";

    const list = this.querySelector<HTMLOListElement>(database.selector);
    if (!list) return;
    list.replaceChildren(
      ...result.rows.map((row) => {
        const item = document.createElement("li");
        const name = document.createElement("span");
        name.textContent = row.text;
        const position = document.createElement("code");
        position.textContent = row.position;
        if (row.id === raceMoves.a || row.id === raceMoves.b) item.classList.add("race__moved");
        item.append(name, position);
        return item;
      }),
    );
  }

  #write(key: string, value: string): void {
    const element = this.querySelector<HTMLElement>(field.is(key));
    if (element) element.textContent = value;
  }
}
