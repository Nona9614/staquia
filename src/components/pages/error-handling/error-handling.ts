import Component from "../../component.ts";
import CodeBlock from "../../shared/code-block.ts";
import Link from "../../shared/link.ts";
import Note from "../../shared/note.ts";
import { lang, only } from "../../shared/lang.ts";
import ListErrors from "./list-errors.ts";
import PositionErrors from "./position-errors.ts";
import ErrorExpect from "./error-expect.ts";
import ErrorHelpers from "./error-helpers.ts";
import ErrorMatching from "./error-matching.ts";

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
      <span class="azure">Staquia</span> ${lang("<b>never throws</b>. Every function that can fail returns a <code>Result</code>", {
        swift: "<b>throws typed errors</b>. Every function that can fail is marked <code>throws(PositionError)</code>, <code>throws(LexicalError&lt;ID&gt;)</code> or <code>throws(CreateError)</code>",
        go: "<b>never panics</b>. Every function that can fail returns an <code>error</code> as its last value",
      })}, so you
      decide what to do, in the same place where it happened, without stopping the application${lang(
        " (only <code>expect</code> and <code>unwrap</code> throw, when you call them on an error)",
        { rust: "", python: " (creating a system is the exception: an invalid configuration raises a <code>CreateError</code>, like any invalid argument in Python)", csharp: " (only <code>Expect</code> and <code>Unwrap</code> throw, when you call them on an error, and creating a system with an invalid configuration throws a <code>CreateException</code>, like any invalid argument in .NET)", java: " (only <code>expect</code> and <code>unwrap</code> throw, when you call them on an error, and creating a system with an invalid configuration throws a <code>CreateException</code>, like any invalid argument in Java)", swift: " (only <code>try!</code> stops the program, when you write it)", go: " (only <code>Must</code> panics, for a configuration written by hand, like <code>regexp.MustCompile</code>)" },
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
  `, swift: `
    // Typed throws: the compiler knows the error type, and catch .case matches its cases
    public func next(_ reference: Position) throws(PositionError) -> Position

    public enum PositionError: Error {
        case invalidCharacter(Unicode.Scalar, index: Int)
        case overflow(Position, length: Int, limit: Int)
        case edgeReached(Position, direction: Direction)
        case thresholdReached(Position, length: Int, threshold: Int) // A warning: the position is valid
        case systemMismatch(Position)
        case collisionRisk(Position, random: Int) // A warning: the position is valid
    }
  `, go: `
    // The usual Go error: the value, and a non-nil error when it failed
    func (s Staquia) Next(reference Position) (Position, error)

    // The error is a *PositionError: errors.As gives its Kind and details, errors.Is matches a sentinel
    type PositionError struct {
    	Kind     PositionErrorKind // InvalidCharacter, Overflow, EdgeReached, ThresholdReached...
    	Position Position          // The position involved, also returned with the two warnings
    	// Index, Length, Limit, Direction, Random...: the details of each kind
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
  `, swift: `
    // position: a Position read with system.forge, or created before
    do {
        let next = try system.next(position)
        print(next) // The position
    } catch {
        print(error) // Why it failed, a PositionError
    }
  `, go: `
    // position: a Position read with system.Forge, or created before
    next, err := system.Next(position)
    if err != nil {
    	fmt.Println(err) // Why it failed
    	return
    }
    fmt.Println(next) // The position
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
    </p>`, swift: `<p>
      <code>try</code> chains the calls without unwrapping each one. Once a call throws, the next ones don't run and no new
      positions are created:
    </p>`, go: `<p>
      Check <code>err</code> after each call and return it: once a call fails, no new positions are created after it.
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
    if isinstance(result, Ok):
        result = system.next(result.value)
    if isinstance(result, Ok):
        result = system.next(result.value)

    if isinstance(result, Ok):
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
  `, swift: `
    let position = try system.next(system.next(system.start()))
    print(position) // "mmmmo" and a random letter, with Staquia.alphabet
  `, go: `
    start, err := system.Start()
    if err != nil {
    	return err
    }
    second, err := system.Next(start)
    if err != nil {
    	return err
    }
    third, err := system.Next(second)
    if err != nil {
    	return err // The first error: no new positions were created after it
    }
    fmt.Println(third) // "mmmmo" and a random letter, with staquia.Alphabet()
  ` })}
  ${new ErrorExpect()}
  ${new ErrorHelpers()}
  ${new PositionErrors()}
  ${new ErrorMatching()}
  ${new ListErrors()}
  ${only("javascript", `${new Note(`
    There are no event handlers for the threshold or the overflow anymore (<code>onThresholdReached</code> and
    <code>onOverflow</code> were removed in <code>0.5.0</code>). Every failure is returned and checked synchronously.`)}`)}
</article>`;
  }
}
