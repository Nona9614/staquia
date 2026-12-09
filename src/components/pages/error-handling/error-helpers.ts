import Component from "../../component.ts";
import CodeBlock from "../../shared/code-block.ts";
import { lang } from "../../shared/lang.ts";

/** The helpers of the results (Rust's map, and_then, unwrap_or...), in each code language. */
export default class ErrorHelpers extends Component {
  render(): string {
    return `
  <section class="text-block">
    <h3>Chaining results</h3>
    ${lang(`<p>
      <code>Ok</code> and <code>Err</code> have the helpers of Rust's <code>Result</code>, so a chain needs no check at each
      step: <code>map</code> and <code>mapErr</code> change the value or the error, <code>andThen</code> calls the next operation
      that can fail and <code>orElse</code> recovers from an error, <code>unwrapOr</code> and <code>unwrapOrElse</code> give a
      fallback instead of throwing, <code>isOkAnd</code> and <code>isErrAnd</code> test a condition, <code>inspect</code> and
      <code>inspectErr</code> read the value or the error. Each runs on its own side and passes the other one along, and
      TypeScript keeps both types through the chain.
    </p>
    <p>
      If your app has its own <code>Result</code>, staquia's results work with it without converting them.
      <code>andThen</code> and <code>orElse</code> accept any result with an <code>ok</code> property, like your own
      <code>Ok</code> and <code>Err</code>. In the other direction, <code>Result</code> is a shape, the interfaces
      <code>IOk</code> and <code>IErr</code>, so a staquia result fits your <code>Result</code> type when that type is
      interfaces too, implemented by your classes. Check results with <code>ok</code>, not <code>instanceof</code>:
      <code>instanceof Ok</code> only matches the results made by that same class.
    </p>`, { rust: `<p>
      The results are Rust's own <code>Result</code>, with all its helpers: <code>map</code>, <code>map_err</code>,
      <code>and_then</code>, <code>or_else</code>, <code>unwrap_or</code>, <code>is_ok_and</code>, <code>inspect</code> and the
      rest, besides the <code>?</code> operator.
    </p>`, python: `<p>
      <code>match</code> stays the clearest check. For what it says at length, <code>Ok</code> and <code>Err</code> have the
      helpers of Rust's <code>Result</code>: <code>map</code>, <code>map_err</code>, <code>and_then</code>, <code>or_else</code>,
      <code>unwrap_or</code>, <code>unwrap_or_else</code>, <code>is_ok_and</code>, <code>is_err_and</code>, <code>inspect</code>
      and <code>inspect_err</code>. Each runs on its own side and returns the other one as it is, and mypy and pyright keep both
      types through the chain. The function of <code>and_then</code> and <code>or_else</code> may return any result with an
      <code>ok</code> flag, like the <code>Ok</code> and <code>Err</code> of your app.
    </p>`, csharp: `<p>
      Besides <code>TryGetValue</code> and <code>Match</code>, the result has the helpers of Rust's <code>Result</code>:
      <code>Map</code>, <code>MapErr</code>, <code>AndThen</code>, <code>OrElse</code>, <code>UnwrapOr</code>,
      <code>UnwrapOrElse</code>, <code>IsOkAnd</code>, <code>IsErrAnd</code>, <code>Inspect</code> and <code>InspectErr</code>.
      Each runs on its own case and passes the other one along.
    </p>`, java: `<p>
      Besides <code>match</code> and <code>toOptional</code>, the result has helpers named like <code>Optional</code>:
      <code>map</code>, <code>mapErr</code>, <code>flatMap</code> (Rust's <code>and_then</code>), <code>or</code>
      (<code>or_else</code>), <code>orElse(other)</code> and <code>orElseGet</code> (<code>unwrap_or</code>),
      <code>isOkAnd</code>, <code>isErrAnd</code>, <code>peek</code> and <code>peekErr</code> (<code>inspect</code>). Each runs on
      its own case and passes the other one along.
    </p>`, swift: `<p>
      The functions throw a typed error, so the language does the chaining: <code>try</code> stops at the first error,
      <code>try?</code> turns it into <code>nil</code> for a fallback with <code>??</code>. For a value to keep,
      <code>Result { try system.next(position) }</code> gives Swift's own <code>Result</code>, with <code>map</code>,
      <code>mapError</code> and <code>flatMap</code>.
    </p>`, go: `<p>
      Go returns the error next to the value, and the chain is the usual <code>if err != nil</code> after each step: there
      are no helpers to learn.
    </p>` }, "div")}
  </section>
  ${new CodeBlock("result-helpers", "javascript", `
    // The second position as a string, or "" when either step fails
    const second = system.start()
      .andThen((first) => system.next(first))
      .map((position) => position.toString())
      .unwrapOr("");
  `, { rust: `
    // The second position as a string, or "" when either step fails
    let second = system.start()
        .and_then(|first| system.next(&first))
        .map(|position| position.to_string())
        .unwrap_or_default();
  `, python: `
    # The second position as a string, or "" when either step fails
    second = system.start().and_then(system.next).map(str).unwrap_or("")
  `, csharp: `
    // The second position as a string, or "" when either step fails
    var second = system.Start()
        .AndThen(system.Next)
        .Map(position => position.ToString())
        .UnwrapOr("");
  `, java: `
    // The second position as a string, or "" when either step fails
    var second = system.start()
        .flatMap(system::next)
        .map(Position::toString)
        .orElse("");
  `, swift: `
    // The second position as a string, or "" when either step fails
    let second = (try? system.next(system.start())).map { "\\($0)" } ?? ""
  `, go: `
    // The second position as a string, or "" when either step fails
    second := ""
    if first, err := system.Start(); err == nil {
    	if next, err := system.Next(first); err == nil {
    		second = next.String()
    	}
    }
  ` })}`;
  }
}
