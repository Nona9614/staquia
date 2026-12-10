import Component from "../component.ts";
import { CopyButton as Contract } from "../../contract.ts";

/** Two sheets, the back one behind the front one: drawn with the button's text color, so it follows the theme. */
const icon = `<svg class="copy-button__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M15 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h3"/></svg>`;

/**
 * A button that copies the text of another element.
 *
 * @remarks The script finds it by `CopyButton.target` and copies the element with that id.
 */
export default class CopyButton extends Component {
  readonly target: string;

  /** @param target - The id of the element to copy. */
  constructor(target: string) {
    super();
    this.target = target;
  }

  render(): string {
    return `
<button type="button" class="copy-button" ${Contract.target.attr(this.target)}>
  <span class="${Contract.note.name}">${Contract.text.idle}</span>
  ${icon}
</button>`;
  }
}
