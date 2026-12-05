import Component from "../../component.ts";
import CodeBlock from "../../shared/code-block.ts";
import Link from "../../shared/link.ts";
import Note from "../../shared/note.ts";
import { lang, only } from "../../shared/lang.ts";
import RaceDemo from "./race.ts";
import { collisionOdds } from "../../../services/race.service.ts";

/** The presets of the odds table, with their base. */
const presets = [
  ["default", 1027],
  ["ascii", 90],
  ["urlSafe", 64],
  ["base36", 36],
  ["alphabet", 27],
] as const;

const format = (value: number) => Math.round(value).toLocaleString("en-US");

export default class ConcurrentEdits extends Component {
  #odds(): string {
    return presets
      .map(
        ([name, base]) => `
          <tr>
            <td>${lang(`<code>${name}()</code>`, { rust: `<code>${name === "urlSafe" ? "url_safe" : name}()</code>`, python: `<code>${name === "urlSafe" ? "url_safe" : name}()</code>`, csharp: `<code>${name[0]!.toUpperCase() + name.slice(1)}()</code>`, java: `<code>${name === "default" ? "defaults" : name}()</code>`, swift: `<code>${name === "default" ? "Staquia()" : `.${name}`}</code>`, go: `<code>${({ default: "Default", ascii: "ASCII", urlSafe: "URLSafe", base36: "Base36", alphabet: "Alphabet" } as Record<string, string>)[name] ?? name}()</code>` })}</td>
            <td>${base}</td>
            <td>1 in ${format(collisionOdds(base, 1))}</td>
            <td>1 in ${format(collisionOdds(base, 2))}</td>
            <td>1 in ${format(collisionOdds(base, 2, 3))}</td>
          </tr>`,
      )
      .join("");
  }

  render(): string {
    return `
<article id="page-concurrent-edits">
  <h2>Concurrent Edits</h2>
  <section class="text-block">
    <p>
      When two people move an item into the <b>same gap</b> at the <b>same moment</b>, both clients see the same neighbors and
      create the <b>same position</b>. The unique constraint of the database (see ${new Link("database")}) rejects one of the
      writes, and that client has to reload the rows and move its item again.
    </p>
    <p>
      With <b>noise</b>, every new position ends with one or two random digits, so the two clients get different strings and
      both writes succeed. Try it: run the race without noise, then with noise. The ${new Link("noise")} chapter builds these
      positions by hand and shows why the order never breaks.
    </p>
  </section>
  ${new RaceDemo()}
  <section class="text-block">
    <h3>Turning the noise on</h3>
    <p>
      The noise is an option of the system, in ${lang("<code>Staquia.create</code>", { rust: "<code>Options</code>", python: "<code>Staquia.create</code>", csharp: "<code>Staquia.Create</code>", java: "<code>Staquia.create</code>", swift: "<code>Staquia.Options</code>", go: "<code>staquia.Options</code>" })} and
      every preset. The presets have <b>low</b> noise by default;
      ${lang("<code>Staquia.create</code> and <code>Staquia.fromCharacters</code>", { rust: "<code>Staquia::create</code> and <code>Staquia::from_characters</code>", python: "<code>Staquia.create</code> and <code>Staquia.from_characters</code>", csharp: "<code>Staquia.Create</code> and <code>Staquia.FromCharacters</code>", java: "<code>Staquia.create</code> and <code>Staquia.fromCharacters</code>", swift: "the initializers <code>Staquia(zero:first:last:…)</code> and <code>Staquia(characters:…)</code>", go: "<code>staquia.Create</code> and <code>staquia.FromCharacters</code> (with <code>NoiseOff</code>)" })}
      have none unless you pass it:
    </p>
  </section>
  ${new CodeBlock("concurrent-noise", "javascript", `
    import Staquia from "staquia";

    const system = Staquia.default({ noise: "high" }).expect("a valid system");

    const start = system.start();
    if (start.ok) console.log(start.value.toString()); // "ʰʰʰʰʰ" and two random digits
  `, { rust: `
    use staquia::{Noise, Options, Staquia};

    let system = Staquia::create_with_options(Options { noise: Noise::High, ..Options::default() })?;

    let start = system.start()?;
    println!("{start}"); // "ʰʰʰʰʰ" and two random digits
  `, python: `
    from staquia import Noise, Ok, Staquia

    system = Staquia.default(noise=Noise.HIGH)  # or noise="high"

    start = system.start()
    if isinstance(start, Ok):
        print(start.value)  # "ʰʰʰʰʰ" and two random digits
  `, csharp: `
    using Nona.Staquia;

    var system = Staquia.Default(noise: Noise.High);

    if (system.Start().TryGetValue(out var start, out var error))
        Console.WriteLine(start); // "ʰʰʰʰʰ" and two random digits
  `, java: `
    import nona.staquia.*;

    var system = Preset.DEFAULT.create(Noise.HIGH);

    var start = system.start();
    if (start.isOk()) System.out.println(start.value()); // "ʰʰʰʰʰ" and two random digits
  `, swift: `
    import Staquia

    var options = Staquia.Options.default
    options.noise = .high
    let system = try Staquia(options)

    print(try system.start()) // "ʰʰʰʰʰ" and two random digits
  `, go: `
    import "github.com/Nona9614/staquia-go"

    options := staquia.PresetDefault.Options()
    options.Noise = staquia.NoiseHigh
    system := staquia.Must(staquia.New(options))

    start, _ := system.Start()
    fmt.Println(start) // "ʰʰʰʰʰ" and two random digits
  ` })}
  <section class="text-block">
    <div class="table__container">
      <table class="table">
        <thead>
          <tr><th>Noise</th><th>Random digits</th><th>Two clients collide (default system)</th><th>Moves into one gap (default system)</th></tr>
        </thead>
        <tbody>
          <tr><td>${lang(`<code>"off"</code> (<code>create</code>)`, { rust: "<code>Noise::Off</code> (<code>create</code>)", python: "<code>Noise.OFF</code> (<code>create</code>)", csharp: "<code>Noise.Off</code> (<code>Create</code>)", java: "<code>Noise.OFF</code> (<code>create</code>)", swift: "<code>.off</code> (initializers)", go: "<code>NoiseOff</code>" })}</td><td>0</td><td>Always the same position</td><td>160 to 176</td></tr>
          <tr><td>${lang(`<code>"low"</code> (presets)`, { rust: "<code>Noise::Low</code> (presets)", python: "<code>Noise.LOW</code> (presets)", csharp: "<code>Noise.Low</code> (presets)", java: "<code>Noise.LOW</code> (presets)", swift: "<code>.low</code> (presets)", go: "<code>NoiseLow</code> (presets)" })}</td><td>1</td><td>1 in ${format(collisionOdds(1027, 1))}</td><td>About 100 to 158</td></tr>
          <tr><td>${lang(`<code>"high"</code>`, { rust: "<code>Noise::High</code>", python: "<code>Noise.HIGH</code>", csharp: "<code>Noise.High</code>", java: "<code>Noise.HIGH</code>", swift: "<code>.high</code>", go: "<code>NoiseHigh</code>" })}</td><td>2</td><td>1 in ${format(collisionOdds(1027, 2))}</td><td>About 98 to 150</td></tr>
        </tbody>
      </table>
    </div>
    <p>
      The random digits are taken from <span class="z">lz</span>, so fewer moves fit into the same gap before the
      ${new Link("maths", "threshold")} (the ranges depend on the direction of the moves).
      ${only("javascript", "<code>create</code> returns a <code>CreateError</code> when <code>lz</code> doesn't leave at least 2 digits for the order.", "span")}
      ${only("rust", "<code>create_with_options</code> checks that <code>lz</code> leaves at least 2 digits for the order.", "span")}
      ${only("python", "<code>create</code> raises a <code>CreateError</code> when <code>lz</code> doesn't leave at least 2 digits for the order.", "span")}
      ${only("csharp", "<code>Create</code> throws a <code>CreateException</code> when <code>lz</code> doesn't leave at least 2 digits for the order.", "span")}
      ${only("java", "<code>create</code> throws a <code>CreateException</code> when <code>lz</code> doesn't leave at least 2 digits for the order.", "span")}
      ${only("swift", "The initializers throw a <code>CreateError</code> when <code>lz</code> doesn't leave at least 2 digits for the order.", "span")}
      ${only("go", "<code>New</code> returns a <code>*CreateError</code> when <code>lz</code> doesn't leave at least 2 digits for the order.", "span")}
    </p>
    <h3>Who goes first?</h3>
    <p>
      Two items dropped into the same slot at the same instant have no right order: each person asked for "between Apples and
      Bread". The random digits decide it, like a coin flip, and the decision is <b>stable</b>: the strings never change, so
      every client and every <code>ORDER BY</code> sees the same order from then on.
    </p>
    <h3>Still a plain string order</h3>
    <p>
      The database keeps sorting the positions as plain strings with a binary collation (<code>COLLATE "C"</code>), and any
      language can read them without the library. Two rules make sure of it (step by step in ${new Link("noise")}):
    </p>
    <ul>
      <li>
        The random digits go after a part that is <b>never the start of the next position</b>. Otherwise
        <code>"mmmmna"</code> plus random digits could pass <code>"mmmmnab"</code>. Any digits after it stay between both
        neighbors.
      </li>
      <li>
        A position <b>never ends with the zero</b>. <code>"mmmmnq"</code> and <code>"mmmmnq!"</code> would be different strings
        (the unique constraint accepts both) but the same position for the library.
      </li>
    </ul>
    <h3>The odds</h3>
    <p>
      A collision needs the same gap, the same moment (before the clients see each other's writes) and the same random digits.
      Once a client has the other positions, its new position is strictly between real neighbors and can't be equal to any of
      them. With <code>k</code> clients writing into the same gap and <code>r</code> random digits, the odds are about
      <code>k(k-1)/2 / (base<sup>r-1</sup> × (base - 1))</code>:
    </p>
    <div class="table__container">
      <table class="table">
        <thead>
          <tr><th>Preset</th><th>Base</th><th>Low, 2 clients</th><th>High, 2 clients</th><th>High, 3 clients</th></tr>
        </thead>
        <tbody>${this.#odds()}</tbody>
      </table>
    </div>
    <p>
      If it happens anyway, nothing breaks: the unique constraint rejects one write and that client retries, like without noise.
      For truly collaborative apps prefer a preset with a big base (the default or <code>ascii()</code>).
    </p>
    <h3>When the random digits don't fit</h3>
    <p>
      In a crowded gap the random digits may not fit whole in <code>ln + lz</code>. The position is still created and keeps the
      order, but with fewer random digits, so it is returned inside a
      ${lang("<code>CollisionRiskError</code>", { rust: "<code>PositionError::CollisionRisk</code>", python: "<code>CollisionRiskError</code>", csharp: "<code>CollisionRiskError</code>", java: "<code>CollisionRiskError</code>", swift: "<code>PositionError.collisionRisk</code>", go: "<code>ErrCollisionRisk</code>, returned with the position" })} (like the threshold, a
      warning with a valid position). It comes after the threshold and before the overflow, and the answer is the same: repair the
      positions around that gap (see ${new Link("error-handling")}).
    </p>
  </section>
  ${new CodeBlock("concurrent-collision", "javascript", `
    import { CollisionRiskError } from "staquia";

    const result = system.core(previous, next);
    if (!result.ok && result.error instanceof CollisionRiskError) {
      console.log(result.error.position.toString()); // Valid, with result.error.random random digits
    }
  `, { rust: `
    use staquia::PositionError;

    match system.core(&previous, &next) {
        Ok(position) => save(&position.to_string()),
        Err(PositionError::CollisionRisk { position, .. }) => {
            // Valid, with fewer random digits: save it and repair the gap soon
            save(&position.to_string());
        }
        Err(error) => return Err(error.into()),
    }
  `, python: `
    from staquia import CollisionRiskError, Err, Ok

    match system.core(previous, following):
        case Ok(position) | Err(CollisionRiskError(position)):
            # A collision risk is valid, with fewer random digits: save it and repair the gap soon
            save(str(position))
        case Err(error):
            raise error
  `, csharp: `
    var result = system.Core(previous, next);
    if (result.TryGetValue(out var position, out var error))
        Save(position);
    else if (error is CollisionRiskError risk)
        Save(risk.Position); // Valid, with fewer random digits (risk.Random): save it and repair the gap soon
  `, java: `
    var result = system.core(previous, next);
    if (result.isOk())
        save(result.value());
    else if (result.error() instanceof CollisionRiskError risk)
        save(risk.position()); // Valid, with fewer random digits (risk.random()): save it and repair the gap soon
  `, swift: `
    do throws(PositionError) {
        save(try system.core(previous, next))
    } catch .collisionRisk(let position, _) {
        save(position) // Valid, with fewer random digits: save it and repair the gap soon
    } catch {
        throw error
    }
  `, go: `
    position, err := system.Core(previous, next)
    if err == nil || errors.Is(err, staquia.ErrCollisionRisk) {
    	save(position) // A collision risk is valid, with fewer random digits: save it and repair the gap soon
    }
  ` })}
  <section class="text-block">
    <h3>What stays deterministic</h3>
    <p>
      Only the new positions of ${lang("<code>start</code>, <code>next</code>, <code>previous</code> and <code>core</code> (so <code>push</code>, <code>unshift</code> and <code>move</code>)", { rust: "<code>start</code>, <code>next</code>, <code>previous</code> and <code>core</code> (so <code>push</code>, <code>unshift</code> and <code>move_to</code>)", python: "<code>start</code>, <code>next</code>, <code>previous</code> and <code>core</code> (so <code>append</code>, <code>appendleft</code> and <code>move</code>)", csharp: "<code>Start</code>, <code>Next</code>, <code>Previous</code> and <code>Core</code> (so <code>AddLast</code>, <code>AddFirst</code> and <code>Move</code>)", java: "<code>start</code>, <code>next</code>, <code>previous</code> and <code>core</code> (so <code>addLast</code>, <code>addFirst</code> and <code>move</code>)", swift: "<code>start</code>, <code>next</code>, <code>previous</code> and <code>core</code> (so <code>append</code>, <code>prepend</code> and <code>move</code>)", go: "<code>Start</code>, <code>Next</code>, <code>Previous</code> and <code>Core</code> (so <code>Append</code>, <code>Prepend</code> and <code>Move</code>)" })}
      are noisy. Spacing the positions again (<code>rebalance</code>, ${lang("<code>sort</code>, <code>set</code>", { rust: "<code>sort_by</code>, <code>set_untrusted</code>", python: "<code>sort</code>, <code>set</code>", csharp: "<code>Sort</code>, <code>Load</code>", java: "<code>sort</code>, <code>load</code>", swift: "<code>sort</code>, <code>set</code>, <code>setUntrusted</code>", go: "<code>Sort</code>, <code>Set</code>, <code>SetUntrusted</code>" })}
      and <code>repair</code>) gives the same positions every time, so two clients repairing the same list agree.
    </p>
  </section>
  ${new Note(`
    The random digits come from <b>SplitMix64</b>, the same generator in every version of the library, seeded once per
    ${lang("page, worker or process from <code>crypto.getRandomValues</code> (it also works on plain HTTP)", { rust: "thread from the operating system", python: "thread from the operating system (and again in every forked worker)", csharp: "thread from the operating system (<code>RandomNumberGenerator</code>)", java: "thread from the operating system (<code>SecureRandom</code>)", swift: "process from the system's random source", go: "process from the operating system (<code>crypto/rand</code>)" })},
    so you never need to seed it. For the same digits on every run, in tests, call
    ${lang("<code>noiseSeed(42)</code>", { rust: "<code>staquia::noise_seed(42)</code>", python: "<code>noise_seed(42)</code>", csharp: "<code>Staquia.NoiseSeed(42)</code>", java: "<code>Staquia.noiseSeed(42)</code>", swift: "<code>Staquia.withNoiseSeed(42) { … }</code> (only for its closure, so parallel tests stay independent)", go: "<code>system.WithRandomizer(staquia.NewSplitMix64(42))</code> (only for that system, so parallel tests stay independent)" })}: the same seed gives the same positions in every
    language. ${lang("<code>noiseSeed()</code> takes a new seed from the platform.", { rust: "In a browser (WebAssembly), call it once with a seed from <code>crypto.getRandomValues</code>.", python: "<code>noise_seed()</code> takes a new seed from the operating system.", csharp: "<code>Staquia.NoiseSeed()</code> takes a new seed from the operating system.", java: "<code>Staquia.noiseSeed()</code> takes a new seed from the operating system.", swift: "<code>Staquia.noiseSeed(42)</code> seeds the shared generator instead.", go: "<code>staquia.NoiseSeed(42)</code> seeds the shared generator instead." })}
    Never give every client the same seed (a constant or the clock), or they all draw the same digits.`)}
</article>`;
  }
}
