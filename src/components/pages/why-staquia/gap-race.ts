import Component, { escape } from "../../component.ts";
import { initialState, laneNames, lanes, type LaneState } from "../../../services/gap-race.service.ts";
import { GapRace as Contract } from "../../../contract.ts";

const { action, actions, field, fields } = Contract;

/**
 * The markup of the `<staquia-gap-race>` widget: the buttons and one lane per usual approach.
 *
 * @remarks
 * The lanes are rendered at build time in their first state; the widget (in `hydration/widgets/`) runs the
 * race with the `gap-race` service and rewrites them after every move.
 */
export default class GapRaceDemo extends Component {
  static lane(state: LaneState): string {
    const staquia = state.lane === "staquia";
    return `
    <li class="gap-race__lane${staquia ? " gap-race__lane--staquia" : ""}" ${Contract.lane.attr(state.lane)} ${Contract.status.attr(state.status)}>
      <span class="gap-race__name">${staquia ? `<span class="azure">${laneNames[state.lane]}</span>` : escape(laneNames[state.lane])}</span>
      <span class="gap-race__track">
        <span class="${Contract.bar.name}" style="--progress: 0"></span>
        <span class="${Contract.warning.name}" hidden></span>
      </span>
      <span class="gap-race__count">
        <span><b ${field.attr(fields.moves)}>${state.moves}</b> moves</span>
        <small><span ${field.attr(fields.rows)}>${state.rows}</span> rows written</small>
      </span>
      <small class="gap-race__note" ${field.attr(fields.note)}>${escape(state.note)}</small>
    </li>`;
  }

  render(): string {
    const button = (value: string, label: string, primary = false) =>
      `<button type="button" class="demo-button${primary ? " demo-button--primary" : ""}" ${action.attr(value)}>${label}</button>`;
    return `
<${Contract.tag} class="gap-race demo">
  <div class="gap-race__controls">
    ${button(actions.play, "Play the race", true)}
    ${button(actions.step, "One move")}
    ${button(actions.ten, "10 moves")}
    ${button(actions.reset, "Reset")}
    <p class="gap-race__total" aria-live="polite">Moves into the same gap: <b ${field.attr(fields.total)}>0</b></p>
  </div>
  <ol class="gap-race__lanes">${lanes.map((lane) => GapRaceDemo.lane(initialState(lane))).join("")}
  </ol>
</${Contract.tag}>`;
  }
}
