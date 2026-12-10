import Component, { escape } from "../../component.ts";
import { raceMoves, raceRows, type RaceRow } from "../../../services/race.service.ts";
import { Race as Contract } from "../../../contract.ts";

/**
 * The markup of the `<staquia-race>` widget: the rows both clients load, the noise, the button that
 * makes both clients move an item into the same gap, and the rows of the database afterwards.
 *
 * @remarks
 * The rows are rendered at build time; the widget (in `hydration/widgets/`) runs the race with the
 * `race` service and rewrites the results.
 */
export default class RaceDemo extends Component {
  static row(row: RaceRow): string {
    return `<li><span>${escape(row.text)}</span><code>${escape(row.position)}</code></li>`;
  }

  #client(name: string, moved: number): string {
    const text = raceRows.find((row) => row.id === moved)!.text;
    const field = name === "A" ? Contract.fields.a : Contract.fields.b;
    return `
<div class="race__client demo__surface">
  <h4>Client ${name}</h4>
  <p>Moves <b>${escape(text)}</b> between Apples and Bread</p>
  <p class="race__position">New position: <code ${Contract.field.attr(field)}>?</code></p>
</div>`;
  }

  render(): string {
    const noises = [
      ["off", "Off"],
      ["low", "Low (1 digit)"],
      ["high", "High (2 digits)"],
    ];
    return `
<${Contract.tag} class="race demo">
  <div class="race__loaded demo__surface">
    <h4>Rows loaded by both clients</h4>
    <ol>${raceRows.map((row) => RaceDemo.row(row)).join("")}</ol>
  </div>
  <fieldset class="race__noise">
    <legend>Noise</legend>
    <div class="segmented">${noises
      .map(
        ([value, label], index) =>
          `<label><input type="radio" name="${Contract.noise}" value="${value}"${index === 0 ? " checked" : ""} /><span>${label}</span></label>`,
      )
      .join("")}</div>
  </fieldset>
  <button type="button" class="race__run demo-button demo-button--primary" ${Contract.run.attr("run")}>Both clients move at the same time</button>
  <div class="race__clients">
    ${this.#client("A", raceMoves.a)}
    ${this.#client("B", raceMoves.b)}
  </div>
  <div class="race__result demo__surface">
    <h4>Database, <code>ORDER BY position</code></h4>
    <ol class="${Contract.database.name}">${raceRows.map((row) => RaceDemo.row(row)).join("")}</ol>
    <p class="race__message" ${Contract.field.attr(Contract.fields.message)} aria-live="polite">Choose a noise and run the race.</p>
  </div>
</${Contract.tag}>`;
  }
}
