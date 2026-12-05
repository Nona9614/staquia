import Component from "../../component.ts";
import { only } from "../../shared/lang.ts";
import { javascriptErrors } from "./error-tables/javascript.ts";
import { rustErrors } from "./error-tables/rust.ts";
import { pythonErrors } from "./error-tables/python.ts";
import { csharpErrors } from "./error-tables/csharp.ts";
import { javaErrors } from "./error-tables/java.ts";
import { swiftErrors } from "./error-tables/swift.ts";
import { goErrors } from "./error-tables/go.ts";

/** The table of the errors of each code language (one file each in \`error-tables/\`): what returns them and what they mean. */
export default class PositionErrors extends Component {
  render(): string {
    return `
  <section class="text-block">
    <h3>Errors</h3>
    ${only("javascript", javascriptErrors())}
    ${only("rust", rustErrors())}
    ${only("python", pythonErrors())}
    ${only("csharp", csharpErrors())}
    ${only("java", javaErrors())}
    ${only("swift", swiftErrors())}
    ${only("go", goErrors())}
  </section>`;
  }
}
