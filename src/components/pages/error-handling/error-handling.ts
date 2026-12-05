import Component from "../../component.ts";
import CodeBlock from "../../shared/code-block.ts";
import Link from "../../shared/link.ts";
import Note from "../../shared/note.ts";
import { lang, only } from "../../shared/lang.ts";
import ListErrors from "./list-errors.ts";

export default class ErrorHandling extends Component {
  render(): string {
    return `
<article id="page-error-handling">
  <h2>Error Handling</h2>
  <section class="text-block">
    <p>
      The ${new Link("maths")} chapter showed that a position can reach the <span class="warn">threshold</span>, be a
      <span class="warn">collision risk</span> (with ${new Link("noise")}) or cause an <span class="ichor">overflow</span>. Other
      things can fail too, like reading a position with characters that are not digits
      of the system.
    </p>
    <p>
      <span class="azure">Staquia</span> <b>never throws</b>. Every function that can fail returns a <code>Result</code>, so you
      decide what to do, in the same place where it happened, without stopping the application${lang(
        " (only <code>expect</code> and <code>unwrap</code> throw, when you call them on an error)",
        { rust: "", python: " (creating a system is the exception: an invalid configuration raises a <code>CreateError</code>, like any invalid argument in Python)", csharp: " (only <code>Expect</code> and <code>Unwrap</code> throw, when you call them on an error, and creating a system with an invalid configuration throws a <code>CreateException</code>, like any invalid argument in .NET)", java: " (only <code>expect</code> and <code>unwrap</code> throw, when you call them on an error, and creating a system with an invalid configuration throws a <code>CreateException</code>, like any invalid argument in Java)" },
      )}:
    </p>
  </section>
  ${new CodeBlock("result-type", "typescript", `
    // A Result is either an Ok with its value, or an Err with its error: result.ok tells which one
    type Result<T, E> = Ok<T> | Err<E>;

    class Ok<T> { readonly ok: true; readonly value: T }
    class Err<E> { readonly ok: false; readonly error: E }
  `, { rust: `
    // The Result of the standard library: a success with its value, or a failure with its error
    enum Result<T, E> {
        Ok(T),
        Err(E),
    }
  `, python: `
    # Every operation that can fail returns an Ok with its value, or an Err with its error
    @dataclass(frozen=True)
    class Ok(Generic[T]):
        value: T

    @dataclass(frozen=True)
    class Err(Generic[E]):
        error: E

    Result = Ok[T] | Err[E]
  `, csharp: `
    // A struct: an Ok with its Value, or an Err with its Error (a default one was never set)
    public readonly struct Result<T, TError>
    {
        public bool IsOk { get; }
        public T Value { get; } // Throws when it is not Ok: check IsOk first
        public TError Error { get; }
        public bool TryGetValue(out T value, out TError error); // Both in one check
    }
  `, java: `
    // A sealed interface: an Ok record with its value, or an Err record with its error
    public sealed interface Result<T, E> permits Result.Ok, Result.Err {
        record Ok<T, E>(T value) implements Result<T, E> {}
        record Err<T, E>(E error) implements Result<T, E> {}

        boolean isOk(); // value() throws when it is not Ok: check isOk() first
        Optional<T> toOptional(); // The value of an Ok, empty for an Err
    }
  ` })}
  ${new CodeBlock("result-check", "javascript", `
    const result = system.next(system.forge("zzzzz"));
    if (result.ok) {
      result.value; // The position
    } else {
      result.error; // Why it failed
    }
  `, { rust: `
    match system.next(&system.forge("zzzzz")?) {
        Ok(position) => println!("{position}"), // The position
        Err(error) => println!("{error}"), // Why it failed
    }
  `, python: `
    from staquia import Err, Ok

    # position: a Position read with system.forge, or created before
    match system.next(position):
        case Ok(position):
            print(position)  # The position
        case Err(error):
            print(error)  # Why it failed
  `, csharp: `
    // position: a Position read with system.Forge, or created before
    if (system.Next(position).TryGetValue(out var next, out var error))
        Console.WriteLine(next); // The position
    else
        Console.WriteLine(error.Message); // Why it failed
  `, java: `
    // position: a Position read with system.forge, or created before
    var next = system.next(position);
    if (next instanceof Result.Ok<Position, PositionError> ok)
        System.out.println(ok.value()); // The position
    else
        System.out.println(next.error().message()); // Why it failed
  ` })}
  <section class="text-block">
    ${lang(`<p>
      <code>next</code>, <code>previous</code> and <code>core</code> also accept a result, so calls can be chained without
      unwrapping each one. Once a result fails, its error is passed along and no new positions are created:
    </p>`, { rust: `<p>
      The <code>?</code> operator chains the calls without unwrapping each one. Once a call fails, its error is returned and no
      new positions are created:
    </p>`, python: `<p>
      Check <code>ok</code> before each call: once a call fails, its error is kept and no new positions are created after it.
    </p>`, csharp: `<p>
      Chain the calls with <code>&amp;&amp;</code>: once a call fails, its error is kept and no new positions are created after it.
    </p>`, java: `<p>
      Check <code>isOk()</code> before each call: once a call fails, its error is kept and no new positions are created after it.
    </p>` }, "div")}
  </section>
  ${new CodeBlock("result-chain", "javascript", `
    const result = system.next(system.next(system.start()));
    if (result.ok) console.log(result.value.toString()); // "mmmmo" and a random letter, with Staquia.alphabet()
  `, { rust: `
    let position = system.next(&system.next(&system.start()?)?)?;
    println!("{position}"); // "mmmmo" and a random letter, with Staquia::alphabet()
  `, python: `
    result = system.start()
    if result.ok:
        result = system.next(result.value)
    if result.ok:
        result = system.next(result.value)

    if result.ok:
        print(result.value)  # "mmmmo" and a random letter, with Staquia.alphabet()
    else:
        print(result.error)  # The first error: no new positions were created after it
  `, csharp: `
    if (system.Start().TryGetValue(out var start, out var error)
        && system.Next(start).TryGetValue(out var second, out error)
        && system.Next(second).TryGetValue(out var third, out error))
        Console.WriteLine(third); // "mmmmo" and a random letter, with Staquia.Alphabet()
    else
        Console.WriteLine(error.Message); // The first error: no new positions were created after it
  `, java: `
    var result = system.start();
    if (result.isOk()) result = system.next(result.value());
    if (result.isOk()) result = system.next(result.value());

    if (result.isOk())
        System.out.println(result.value()); // "mmmmo" and a random letter, with Staquia.alphabet()
    else
        System.out.println(result.error().message()); // The first error: no new positions were created after it
  ` })}
  <section class="text-block">
    <h3>The quick path: <code>expect</code></h3>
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
  ` })}
  <section class="text-block">
    <h3>Errors</h3>
    ${only("javascript", `<p>Each kind of failure has its own error class:</p>
    <div class="table__container">
      <table class="table">
        <thead>
          <tr><th>Error</th><th>Returned by</th><th>Meaning</th></tr>
        </thead>
        <tbody>
          <tr>
            <td><code class="warn">ThresholdReachedError</code></td>
            <td>Position functions</td>
            <td>The position is valid but long, <code>error.position</code> contains it. Space the positions again soon.</td>
          </tr>
          <tr>
            <td><code class="warn">CollisionRiskError</code></td>
            <td>Position functions</td>
            <td>
              The position is valid but the random digits of the ${new Link("noise")} didn't fit whole: <code>error.position</code>
              contains it and <code>error.random</code> how many fit. It is more likely to collide, space the positions again soon.
            </td>
          </tr>
          <tr>
            <td><code class="ichor">OverflowError</code></td>
            <td>Position functions</td>
            <td>There is no valid position, <code>error.position</code> contains the one that failed.</td>
          </tr>
          <tr>
            <td><code class="ichor">SystemMismatchError</code></td>
            <td><code>next</code>, <code>previous</code>, <code>core</code></td>
            <td>The position was created by a system with a different configuration.</td>
          </tr>
          <tr>
            <td><code class="ichor">InvalidCharacterError</code></td>
            <td><code>forge</code></td>
            <td>The string has a character that is not a digit of the system, <code>error.index</code> tells which one.</td>
          </tr>
          <tr>
            <td><code class="ichor">CreateError</code></td>
            <td><code>Staquia.create</code>, <code>Staquia.fromCharacters</code>, presets with options</td>
            <td>The configuration of the system is not valid, <code>error.type</code> tells which rule it breaks.</td>
          </tr>
          <tr>
            <td><code class="ichor">LexicalError</code></td>
            <td><code>LexicalList</code></td>
            <td>An operation over a list failed, <code>error.type</code> tells the reason.</td>
          </tr>
        </tbody>
      </table>
    </div>
    <p>Check them with <code>instanceof</code>:</p>`)}
    ${only("rust", `<p>Each kind of failure is a variant of an error enum:</p>
    <div class="table__container">
      <table class="table">
        <thead>
          <tr><th>Error</th><th>Returned by</th><th>Meaning</th></tr>
        </thead>
        <tbody>
          <tr>
            <td><code>PositionError::</code><br /><code class="warn">ThresholdReached</code></td>
            <td>Position functions</td>
            <td>The position is valid but long, its <code>position</code> field contains it. Space the positions again soon.</td>
          </tr>
          <tr>
            <td><code>PositionError::</code><br /><code class="warn">CollisionRisk</code></td>
            <td>Position functions</td>
            <td>The position is valid but the random digits of the ${new Link("noise")} didn't fit whole: its <code>position</code> field contains it and <code>random</code> how many fit. It is more likely to collide, space the positions again soon.</td>
          </tr>
          <tr>
            <td><code>PositionError::</code><br /><code class="ichor">Overflow</code></td>
            <td>Position functions</td>
            <td>There is no valid position, its <code>position</code> field contains the one that failed (<code>length</code> digits long, above the <code>limit</code> of the system).</td>
          </tr>
          <tr>
            <td><code>PositionError::</code><br /><code class="ichor">EdgeReached</code></td>
            <td><code>next</code>, <code>previous</code></td>
            <td><span class="n">N</span> is already its last (or first) value, <code>direction</code> tells which.</td>
          </tr>
          <tr>
            <td><code>PositionError::</code><br /><code class="ichor">SystemMismatch</code></td>
            <td><code>next</code>, <code>previous</code>, <code>core</code></td>
            <td>The position was created by a system with a different configuration.</td>
          </tr>
          <tr>
            <td><code>PositionError::</code><br /><code class="ichor">InvalidCharacter</code></td>
            <td><code>forge</code></td>
            <td>The string has a character that is not a digit of the system, <code>index</code> tells which one.</td>
          </tr>
          <tr>
            <td><code class="ichor">CreateError</code></td>
            <td><code>Staquia::create</code></td>
            <td>The configuration of the system is not valid, for example <code>CreateError::Noise</code> when the noise doesn't leave 2 digits of <code>lz</code>.</td>
          </tr>
          <tr>
            <td><code class="ichor">LexicalError</code></td>
            <td><code>LexicalList</code></td>
            <td>An operation over a list failed, the variant tells the reason.</td>
          </tr>
        </tbody>
      </table>
    </div>
    <p>
      <code>staquia::Error</code> combines all of them with <code>From</code> implementations, so <code>?</code> works with every
      operation in the same function. Match the ones you handle:
    </p>`)}
    ${only("python", `<p>Each kind of failure has its own exception class, returned inside the <code>Err</code>:</p>
    <div class="table__container">
      <table class="table">
        <thead>
          <tr><th>Error</th><th>Returned by</th><th>Meaning</th></tr>
        </thead>
        <tbody>
          <tr>
            <td><code class="warn">ThresholdReachedError</code></td>
            <td>Position functions</td>
            <td>The position is valid but long, <code>error.position</code> contains it. Space the positions again soon.</td>
          </tr>
          <tr>
            <td><code class="warn">CollisionRiskError</code></td>
            <td>Position functions</td>
            <td>
              The position is valid but the random digits of the ${new Link("noise")} didn't fit whole: <code>error.position</code>
              contains it and <code>error.random</code> how many fit. It is more likely to collide, space the positions again soon.
            </td>
          </tr>
          <tr>
            <td><code class="ichor">SystemOverflowError</code></td>
            <td>Position functions</td>
            <td>
              There is no valid position, <code>error.position</code> contains the one that failed (<code>error.length</code> digits
              long, above <code>error.limit</code>), or <span class="n">N</span> is already its last or first value
              (<code>error.direction</code>).
            </td>
          </tr>
          <tr>
            <td><code class="ichor">SystemMismatchError</code></td>
            <td><code>next</code>, <code>previous</code>, <code>core</code></td>
            <td>The position was created by a system with a different configuration.</td>
          </tr>
          <tr>
            <td><code class="ichor">InvalidCharacterError</code></td>
            <td><code>forge</code></td>
            <td>The string has a character that is not a digit of the system, <code>error.index</code> tells which one.</td>
          </tr>
          <tr>
            <td><code class="ichor">CreateError</code></td>
            <td><code>Staquia.create</code></td>
            <td>Raised (a <code>ValueError</code>) when the configuration of the system is not valid. The presets without arguments never raise it.</td>
          </tr>
          <tr>
            <td><code class="ichor">LexicalError</code></td>
            <td><code>LexicalList</code></td>
            <td>An operation over a list failed, <code>error.kind</code> tells the reason.</td>
          </tr>
        </tbody>
      </table>
    </div>
    <p>
      They all extend <code>StaquiaError</code> (the position errors also <code>PositionError</code>), so one
      <code>case Err(StaquiaError())</code> or <code>except StaquiaError</code> covers them all. Match the ones you handle:
    </p>`)}
    ${only("csharp", `<p>Each kind of failure is its own record, returned inside the <code>Err</code>:</p>
    <div class="table__container">
      <table class="table">
        <thead>
          <tr><th>Error</th><th>Returned by</th><th>Meaning</th></tr>
        </thead>
        <tbody>
          <tr>
            <td><code class="warn">ThresholdReachedError</code></td>
            <td>Position functions</td>
            <td>The position is valid but long, <code>error.Position</code> contains it. Space the positions again soon.</td>
          </tr>
          <tr>
            <td><code class="warn">CollisionRiskError</code></td>
            <td>Position functions</td>
            <td>
              The position is valid but the random digits of the ${new Link("noise")} didn't fit whole: <code>error.Position</code>
              contains it and <code>error.Random</code> how many fit. It is more likely to collide, space the positions again soon.
            </td>
          </tr>
          <tr>
            <td><code class="ichor">SystemOverflowError</code></td>
            <td>Position functions</td>
            <td>
              There is no valid position, <code>error.Position</code> contains the one that failed (<code>error.Length</code> digits
              long, above <code>error.Limit</code>), or <span class="n">N</span> is already its last or first value
              (<code>error.Direction</code>).
            </td>
          </tr>
          <tr>
            <td><code class="ichor">SystemMismatchError</code></td>
            <td><code>Next</code>, <code>Previous</code>, <code>Core</code></td>
            <td>The position was created by a system with a different configuration.</td>
          </tr>
          <tr>
            <td><code class="ichor">InvalidCharacterError</code></td>
            <td><code>Forge</code></td>
            <td>The string has a character that is not a digit of the system, <code>error.Index</code> tells which one.</td>
          </tr>
          <tr>
            <td><code class="ichor">CreateError</code></td>
            <td><code>Staquia.Create</code></td>
            <td>Inside the <code>CreateException</code> that <code>Create</code> throws (an <code>ArgumentException</code>), or from <code>TryCreate</code>: the configuration of the system is not valid, <code>error.Kind</code> tells which rule it breaks.</td>
          </tr>
          <tr>
            <td><code class="ichor">LexicalError</code></td>
            <td><code>LexicalList</code></td>
            <td>An operation over a list failed, <code>error.Kind</code> tells the reason.</td>
          </tr>
        </tbody>
      </table>
    </div>
    <p>
      They all derive from the record <code>StaquiaError</code> (the position errors also from <code>PositionError</code>, whose
      <code>IsWarning</code> tells the two that still carry a valid position), so a <code>switch</code> matches the ones you handle:
    </p>`)}
    ${only("java", `<p>Each kind of failure is its own record, returned inside the <code>Err</code>:</p>
    <div class="table__container">
      <table class="table">
        <thead>
          <tr><th>Error</th><th>Returned by</th><th>Meaning</th></tr>
        </thead>
        <tbody>
          <tr>
            <td><code class="warn">ThresholdReachedError</code></td>
            <td>Position functions</td>
            <td>The position is valid but long, <code>error.position()</code> contains it. Space the positions again soon.</td>
          </tr>
          <tr>
            <td><code class="warn">CollisionRiskError</code></td>
            <td>Position functions</td>
            <td>
              The position is valid but the random digits of the ${new Link("noise")} didn't fit whole: <code>error.position()</code>
              contains it and <code>error.random()</code> how many fit. It is more likely to collide, space the positions again soon.
            </td>
          </tr>
          <tr>
            <td><code class="ichor">SystemOverflowError</code></td>
            <td>Position functions</td>
            <td>
              There is no valid position, <code>error.position()</code> contains the one that failed (<code>error.length()</code>
              digits long, above <code>error.limit()</code>), or <span class="n">N</span> is already its last or first value
              (<code>error.direction()</code>).
            </td>
          </tr>
          <tr>
            <td><code class="ichor">SystemMismatchError</code></td>
            <td><code>next</code>, <code>previous</code>, <code>core</code></td>
            <td>The position was created by a system with a different configuration.</td>
          </tr>
          <tr>
            <td><code class="ichor">InvalidCharacterError</code></td>
            <td><code>forge</code></td>
            <td>The string has a character that is not a digit of the system, <code>error.index()</code> tells which one.</td>
          </tr>
          <tr>
            <td><code class="ichor">CreateError</code></td>
            <td><code>Staquia.create</code></td>
            <td>Inside the <code>CreateException</code> that <code>create</code> throws (an <code>IllegalArgumentException</code>), or from <code>tryCreate</code>: the configuration of the system is not valid, <code>error.kind()</code> tells which rule it breaks.</td>
          </tr>
          <tr>
            <td><code class="ichor">LexicalError</code></td>
            <td><code>LexicalList</code></td>
            <td>An operation over a list failed, <code>error.kind()</code> tells the reason.</td>
          </tr>
        </tbody>
      </table>
    </div>
    <p>
      They all implement the sealed <code>StaquiaError</code> (the position errors also <code>PositionError</code>, whose
      <code>isWarning()</code> tells the two that still carry a valid position), so <code>instanceof</code> patterns (or a
      <code>switch</code> on Java 21) match the ones you handle:
    </p>`)}
  </section>
  ${new CodeBlock("error-instanceof", "javascript", `
    import Staquia, { CollisionRiskError, OverflowError, ThresholdReachedError } from "staquia";

    const system = Staquia.alphabet();
    const result = system.core(previous, next);

    if (result.ok) {
      save(result.value.toString());
    } else if (result.error instanceof ThresholdReachedError) {
      // Still a valid position, use it and space the positions again soon
      save(result.error.position.toString());
    } else if (result.error instanceof CollisionRiskError) {
      // Still a valid position with fewer random digits: use it and space the positions again soon
      save(result.error.position.toString());
    } else if (result.error instanceof OverflowError) {
      // There is no room left, space the positions again before inserting
    }
  `, { rust: `
    use staquia::{PositionError, Staquia};

    let system = Staquia::alphabet();

    match system.core(&previous, &next) {
        Ok(position) => save(&position.to_string()),
        Err(PositionError::ThresholdReached { position, .. }) => {
            // Still a valid position, use it and space the positions again soon
            save(&position.to_string());
        }
        Err(PositionError::CollisionRisk { position, .. }) => {
            // Still a valid position with fewer random digits: use it and space the positions again soon
            save(&position.to_string());
        }
        Err(error) if error.is_overflow() => {
            // There is no room left, space the positions again before inserting
        }
        Err(error) => return Err(error.into()),
    }
  `, python: `
    from staquia import CollisionRiskError, Err, Ok, Staquia, SystemOverflowError, ThresholdReachedError

    system = Staquia.alphabet()

    match system.core(previous, following):
        case Ok(position):
            save(str(position))
        case Err(ThresholdReachedError(position) | CollisionRiskError(position)):
            # Still a valid position (with fewer random digits for a collision risk): use it and space the positions again soon
            save(str(position))
        case Err(SystemOverflowError()):
            # There is no room left, space the positions again before inserting
            ...
  `, csharp: `
    using Nona.Staquia;

    var system = Staquia.Alphabet();

    switch (system.Core(previous, next))
    {
        case { IsOk: true } result:
            Save(result.Value.ToString());
            break;
        case { Error: ThresholdReachedError or CollisionRiskError } result:
            // Still a valid position (with fewer random digits for a collision risk): use it and space the positions again soon
            Save(result.Error.Position!.ToString());
            break;
        case { Error: SystemOverflowError }:
            // There is no room left, space the positions again before inserting
            break;
    }
  `, java: `
    import nona.staquia.*;

    var system = Staquia.alphabet();
    var result = system.core(previous, next);

    if (result.isOk()) {
        save(result.value().toString());
    } else if (result.error().isWarning()) {
        // A threshold or a collision risk: still a valid position, use it and space the positions again soon
        save(result.error().position().toString());
    } else if (result.error() instanceof SystemOverflowError overflow) {
        // There is no room left, space the positions again before inserting
    }
  ` })}
  <section class="text-block">
    <p>To check a position you already have, the system exposes the same conditions as the errors:</p>
  </section>
  ${new CodeBlock("error-checks", "javascript", `
    system.isThresholdReached(position); // Its length reached lϰ
    system.isCollisionRisk(position); // Its length is bigger than ln + lu: the random digits don't fit after it
    system.hasOverflow(position); // Its length is bigger than ln + lz
  `, { rust: `
    system.is_threshold_reached(&position); // Its length reached lϰ
    system.is_collision_risk(&position); // Its length is bigger than ln + lu: the random digits don't fit after it
    system.has_overflow(&position); // Its length is bigger than ln + lz
  `, python: `
    system.is_threshold_reached(position)  # Its length reached lϰ
    system.is_collision_risk(position)  # Its length is bigger than ln + lu: the random digits don't fit after it
    system.has_overflow(position)  # Its length is bigger than ln + lz
  `, csharp: `
    system.IsThresholdReached(position); // Its length reached lϰ
    system.IsCollisionRisk(position); // Its length is bigger than ln + lu: the random digits don't fit after it
    system.HasOverflow(position); // Its length is bigger than ln + lz
  `, java: `
    system.isThresholdReached(position); // Its length reached lϰ
    system.isCollisionRisk(position); // Its length is bigger than ln + lu: the random digits don't fit after it
    system.hasOverflow(position); // Its length is bigger than ln + lz
  ` })}
  ${new ListErrors()}
  ${only("javascript", `${new Note(`
    There are no event handlers for the threshold or the overflow anymore (<code>onThresholdReached</code> and
    <code>onOverflow</code> were removed in <code>0.5.0</code>). Every failure is returned and checked synchronously.`)}`)}
</article>`;
  }
}
