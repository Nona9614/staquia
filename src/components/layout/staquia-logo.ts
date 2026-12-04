import Component from "../component.ts";

/** The Staquia logo (`public/brand/staquia.svg`). It is decorative: the title next to it already says "Staquia". */
export default class StaquiaLogo extends Component {
  render(): string {
    return `
<img class="logo" alt="" src="./brand/staquia.svg" />`;
  }
}
