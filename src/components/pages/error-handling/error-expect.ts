import Component from "../../component.ts";
import CodeBlock from "../../shared/code-block.ts";
import { lang } from "../../shared/lang.ts";

/** The quick path: unwrapping what can only fail by a bug, in each code language. */
export default class ErrorExpect extends Component {
  render(): string {
    return `
  <section class="text-block">
    <h3>The quick path: ${lang("<code>expect</code>", { swift: "<code>try!</code>", go: "<code>Must</code>" })}</h3>
    ${lang(`<p>
      When a failure can only be a bug in your code, like a configuration written by hand, <code>expect</code> returns the value
      or throws an <code>Error</code> with your message, followed by the message of the error, and the error as its
      <code>cause</code>. <code>unwrap()</code> throws the error itself without saying why it was not expected: keep it as a last
      resort, for scripts and tests.
    </p>`, { rust: `<p>
      When a failure can only be a bug in your code, like a configuration written by hand, <code>expect</code> returns the value
      or panics with your message and the error. <code>unwrap()</code> panics without saying why it was not expected: keep it as
      a last resort, for scripts and tests.
    </p>`, python: `<p>
      Creating a system raises a <code>CreateError</code> when the configuration is not valid, like any invalid argument in Python.
      Every other result is checked with <code>ok</code> or <code>match</code>. <code>unwrap()</code> raises the error itself
      without saying why it was not expected: keep it as a last resort, for scripts and tests.
    </p>`, csharp: `<p>
      Creating a system throws a <code>CreateException</code> when the configuration is not valid, like any invalid argument in
      .NET (<code>TryCreate</code> returns it instead, for a configuration from your settings or your users). For any other result,
      when a failure can only be a bug in your code, <code>Expect</code> returns the value or throws a
      <code>StaquiaException</code> with your message and the error. <code>Unwrap()</code> throws without saying why it was not
      expected: keep it as a last resort, for scripts and tests.
    </p>`, java: `<p>
      Creating a system throws a <code>CreateException</code> when the configuration is not valid, like any invalid argument in
      Java (<code>tryCreate</code> returns it instead, for a configuration from your settings or your users). For any other result,
      when a failure can only be a bug in your code, <code>expect</code> returns the value or throws a
      <code>StaquiaException</code> with your message and the error. <code>unwrap()</code> throws without saying why it was not
      expected: keep it as a last resort, for scripts and tests.
    </p>`, swift: `<p>
      When a failure can only be a bug in your code, like a configuration written by hand, <code>try!</code> returns the value or
      stops the program with the error. Keep it for those cases, scripts and tests.
    </p>`, go: `<p>
      When the configuration of a system is written by hand it can only fail by a bug: <code>staquia.Must</code> returns the
      system or panics with the error, like <code>regexp.MustCompile</code>. Every other error is checked with
      <code>if err != nil</code>.
    </p>` }, "div")}
    <p>
      In an app, handle the errors: they tell what failed and how to fix it, which is lost when every result is unwrapped.
    </p>
  </section>
  ${new CodeBlock("result-expect", "javascript", `
    import Staquia from "staquia";

    // Written by hand: it can only fail by a bug
    const system = Staquia.create("!", "a", "z", 5, 20, 0.15).expect("a valid system");

    // A position can run out of room: handle it
    const next = system.next(position);
    if (!next.ok) repair();
  `, { rust: `
    use staquia::Staquia;

    // Written by hand: it can only fail by a bug
    let system = Staquia::create('!', 'a', 'z', 5, 20, 0.15).expect("a valid system");

    // A position can run out of room: handle it
    if system.next(&position).is_err() {
        repair();
    }
  `, python: `
    from staquia import Staquia

    # Written by hand: it can only fail by a bug, an invalid one raises a CreateError
    system = Staquia.create("!", "a", "z", 5, 20, 0.15)

    # A position can run out of room: handle it
    if not system.next(position).ok:
        repair()
  `, csharp: `
    using Nona.Staquia;

    // Written by hand: it can only fail by a bug, an invalid one throws a CreateException
    var system = Staquia.Create('!', 'a', 'z', 5, 20, 0.15);

    // A position can run out of room: handle it
    if (!system.Next(position).IsOk)
        Repair();
  `, java: `
    import nona.staquia.*;

    // Written by hand: it can only fail by a bug, an invalid one throws a CreateException
    var system = Staquia.create('!', 'a', 'z', 5, 20, 0.15);

    // A position can run out of room: handle it
    if (system.next(position).isErr())
        repair();
  `, swift: `
    import Staquia

    // Written by hand: it can only fail by a bug
    let system = try! Staquia(zero: "!", first: "a", last: "z", ln: 5, lz: 20, threshold: 0.15)

    // A position can run out of room: handle it
    do {
        _ = try system.next(position)
    } catch {
        repair()
    }
  `, go: `
    import "github.com/Nona9614/staquia-go"

    // Written by hand: it can only fail by a bug, Must panics on an invalid one
    system := staquia.Must(staquia.Create('!', 'a', 'z', 5, 20, 0.15, staquia.NoiseOff))

    // A position can run out of room: handle it
    if _, err := system.Next(position); err != nil {
    	repair()
    }
  ` })}`;
  }
}
