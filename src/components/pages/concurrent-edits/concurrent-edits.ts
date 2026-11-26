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
            <td>${lang(`<code>${name}()</code>`, { rust: `<code>${name === "urlSafe" ? "url_safe" : name}()</code>` })}</td>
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
      both writes succeed. Try it: run the race without noise, then with noise.
    </p>
  </section>
  ${new RaceDemo()}
  <section class="text-block">
    <h3>Turning the noise on</h3>
    <p>
      The noise is an option of the system, in ${lang("<code>Staquia.create</code>", { rust: "<code>Options</code>" })} and
      every preset. It is off by default, so nothing changes without it:
    </p>
  </section>
  ${new CodeBlock("concurrent-noise", "javascript", `
    import Staquia, { Noise } from "staquia";

    const system = Staquia.default({ noise: Noise.High }); // or { noise: "high" }

    const start = system.start();
    if (start.ok) console.log(start.value.toString()); // "ʰʰʰʰʰ" and two random digits
  `, { rust: `
    use staquia::{Noise, Options, Staquia};

    let system = Staquia::create_with_options(Options { noise: Noise::High, ..Options::default() })?;

    let start = system.start()?;
    println!("{start}"); // "ʰʰʰʰʰ" and two random digits
  ` })}
  <section class="text-block">
    <div class="table__container">
      <table class="table">
        <thead>
          <tr><th>Noise</th><th>Random digits</th><th>Two clients collide (default system)</th><th>Moves into one gap (default system)</th></tr>
        </thead>
        <tbody>
          <tr><td>${lang(`<code>"off"</code> (default)`, { rust: "<code>Noise::Off</code> (default)" })}</td><td>0</td><td>Always the same position</td><td>110 to 121</td></tr>
          <tr><td>${lang(`<code>"low"</code>`, { rust: "<code>Noise::Low</code>" })}</td><td>1</td><td>1 in ${format(collisionOdds(1027, 1))}</td><td>82 to 97</td></tr>
          <tr><td>${lang(`<code>"high"</code>`, { rust: "<code>Noise::High</code>" })}</td><td>2</td><td>1 in ${format(collisionOdds(1027, 2))}</td><td>75 to 88</td></tr>
        </tbody>
      </table>
    </div>
    <p>
      The random digits are taken from <span class="z">lz</span>, so fewer moves fit into the same gap before the
      ${new Link("maths", "threshold")} (the ranges depend on the direction of the moves).
      ${only("rust", "<code>create_with_options</code> checks that <code>lz</code> leaves at least 2 digits for the order.", "span")}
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
      language can read them without the library. Two rules make sure of it:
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
      ${lang("<code>CollisionRiskError</code>", { rust: "<code>PositionError::CollisionRisk</code>" })} (like the threshold, a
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
  ` })}
  <section class="text-block">
    <h3>What stays deterministic</h3>
    <p>
      Only the new positions of ${lang("<code>start</code>, <code>next</code>, <code>previous</code> and <code>core</code> (so <code>push</code>, <code>unshift</code> and <code>move</code>)", { rust: "<code>start</code>, <code>next</code>, <code>previous</code> and <code>core</code> (so <code>push</code>, <code>unshift</code> and <code>move_to</code>)" })}
      are noisy. Spacing the positions again (<code>rebalance</code>, ${lang("<code>sort</code>, <code>set</code>", { rust: "<code>sort_by</code>, <code>set_untrusted</code>" })}
      and <code>repair</code>) gives the same positions every time, so two clients repairing the same list agree.
    </p>
  </section>
  ${new Note(`
    For reproducible positions in tests, pass a seeded generator as ${lang("<code>random</code> (it replaces <code>Math.random</code>)", { rust: "<code>Options::random</code> (a <code>fn() -&gt; f64</code>, <code>staquia::default_random</code> by default)" })}.`)}
</article>`;
  }
}
