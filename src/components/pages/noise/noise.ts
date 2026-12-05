import Component from "../../component.ts";
import CodeBlock from "../../shared/code-block.ts";
import Link from "../../shared/link.ts";
import Note from "../../shared/note.ts";
import Boxes, { type BoxItem } from "../../shared/boxes.ts";
import { lang } from "../../shared/lang.ts";

/** A position as one box per character: the `random` last characters are highlighted as noise. */
const position = (text: string, random = 0, modifier: "reinserted" | "invalid" = "reinserted"): BoxItem[] =>
  [...text].map((character, index) => (index >= text.length - random ? ([character, modifier] as const) : character));

export default class Noise extends Component {
  render(): string {
    return `
<article id="page-noise">
  <h2>Noise</h2>
  <section class="text-block">
    <p>
      The ${new Link("segments")} chapter built every position from its neighbors, so the same neighbors always give the
      <b>same position</b>. That is a problem when two people move an item into the same gap at the same moment: both get the
      same string, and the database can only keep one of them.
    </p>
    <p>
      The <span class="teal">noise</span> fixes it with a few <b>random digits</b> at the end of <span class="z">Z</span>. Two
      people now get different strings, and the order is still right. This chapter builds those positions by hand.
    </p>
  </section>
  <section class="text-block">
    <h3>Two parts in <span class="z">Z</span></h3>
    <p>
      With noise, <span class="z">Z</span> has two parts: the <b>exact</b> digits <code>U</code>, found from the neighbors like
      before, and then the <b>random</b> digits <code>R</code>. Its length <code>l<sub>z</sub></code> is shared between both:
      <br />
      <code>l<sub>z</sub> = l<sub>u</sub> + l<sub>r</sub></code>
    </p>
    <p>
      <code>l<sub>r</sub></code> is the noise: <code>0</code> (off), <code>1</code> (low) or <code>2</code> (high). The presets
      have low noise, ${lang("<code>Staquia.create</code>", { rust: "<code>Staquia::create</code>", python: "<code>Staquia.create</code>", csharp: "<code>Staquia.Create</code>", java: "<code>Staquia.create</code>" })} has none unless it is
      asked for (see ${new Link("concurrent-edits")}).
    </p>
  </section>
  <section class="text-block">
    <h3>Stacking with noise</h3>
    <p>
      <code>next</code> adds <code>1</code> to <span class="n">N</span> like before. A stacked position ended with a zero
      (<span class="teal">mmmmn!</span>); with noise, that zero becomes a random letter:
    </p>
    ${new Boxes("sequence", position("mmmmnq", 1))}
    <p>Done by hand, a stacked position is <span class="n">N</span> followed by the random letters:</p>
  </section>
  ${new CodeBlock("noise-stack", "javascript", `
    // N + 1, the same as without noise: "mmmmm" → "mmmmn"
    const n = "mmmmn";

    // The noise: a random letter, never the zero ("!")
    const letters = "abcdefghijklmnopqrstuvwxyz";
    const noise = letters[Math.floor(Math.random() * letters.length)];

    console.log(n + noise); // like "mmmmnq"
  `, { rust: `
    // N + 1, the same as without noise: "mmmmm" → "mmmmn"
    let n = "mmmmn";

    // The noise: a random letter, never the zero ('!')
    let letters = "abcdefghijklmnopqrstuvwxyz";
    let index = 16; // a random number from 0 to 25, from the generator of your choice
    let noise = letters.chars().nth(index).unwrap_or('a');

    println!("{n}{noise}"); // "mmmmnq"
  `, python: `
    import random

    # N + 1, the same as without noise: "mmmmm" → "mmmmn"
    n = "mmmmn"

    # The noise: a random letter, never the zero ("!")
    noise = random.choice("abcdefghijklmnopqrstuvwxyz")

    print(n + noise)  # like "mmmmnq"
  `, csharp: `
    // N + 1, the same as without noise: "mmmmm" → "mmmmn"
    var n = "mmmmn";
    // The noise: a random letter, never the zero ('!')
    var letters = "abcdefghijklmnopqrstuvwxyz";
    var noise = letters[Random.Shared.Next(letters.Length)];
    Console.WriteLine(n + noise); // like "mmmmnq"
  `, java: `
    // N + 1, the same as without noise: "mmmmm" → "mmmmn"
    var n = "mmmmn";
    // The noise: a random letter, never the zero ('!')
    var letters = "abcdefghijklmnopqrstuvwxyz";
    var noise = letters.charAt(java.util.concurrent.ThreadLocalRandom.current().nextInt(letters.length()));
    System.out.println(n + noise); // like "mmmmnq"
  ` })}
  <section class="text-block">
    <h3>Between two positions with noise</h3>
    <p>
      The exact part <code>U</code> must leave room for <b>any</b> random letters after it, so it is searched digit by digit,
      starting with the <code>l<sub>n</sub></code> digits of <span class="n">N</span>:
    </p>
    <ol>
      <li>Round the previous position <b>up</b> to that many digits, and the next one <b>down</b>.</li>
      <li>If the next one is still bigger, <code>U</code> is the middle of both, rounded down. If not, try one digit more.</li>
      <li>Add the random letters after <code>U</code>.</li>
    </ol>
    <p>
      For instance, between <span class="teal">mmmmmq</span> and <span class="teal">mmmmn!</span>. With <code>5</code> digits,
      <span class="teal">mmmmmq</span> rounds up to <span class="teal">mmmmn</span> (the dropped <span class="teal">q</span> is
      not a zero) and <span class="teal">mmmmn!</span> rounds down to <span class="teal">mmmmn</span>: no room. With
      <code>6</code> digits they are <span class="teal">mmmmmq</span> and <span class="teal">mmmmn!</span>, ten steps apart, so
      <code>U</code> is five steps after <span class="teal">q</span>: <span class="teal">mmmmmv</span>. Then the random letter:
    </p>
    ${new Boxes("sequence", position("mmmmmvn", 1))}
  </section>
  ${new CodeBlock("noise-between", "javascript", `
    import Staquia from "staquia";

    // The alphabet with low noise (the presets have it by default)
    const system = Staquia.alphabet();
    const previous = system.forge("mmmmmq");
    const next = system.forge("mmmmn!");

    const between = system.core(previous, next);
    if (between.ok) console.log(between.value.toString()); // "mmmmmv" and a random letter, like "mmmmmvn"
  `, { rust: `
    use staquia::{Noise, Options, Staquia};

    // The alphabet with low noise
    let system = Staquia::create_with_options(Options { noise: Noise::Low, ..Options::alphabet() })?;
    let previous = system.forge("mmmmmq")?;
    let next = system.forge("mmmmn!")?;

    let between = system.core(&previous, &next)?;
    println!("{between}"); // "mmmmmv" and a random letter, like "mmmmmvn"
  `, python: `
    from staquia import Ok, Staquia

    # The alphabet with low noise (the presets have it by default)
    system = Staquia.alphabet()

    match system.forge("mmmmmq"), system.forge("mmmmn!"):
        case Ok(previous), Ok(following):
            between = system.core(previous, following)
            if between.ok:
                print(between.value)  # "mmmmmv" and a random letter, like "mmmmmvn"
        case _:
            print("Not positions of the system")
  `, csharp: `
    using Nona.Staquia;

    // The alphabet with low noise (the presets have it by default)
    var system = Staquia.Alphabet();
    if (system.Forge("mmmmmq").TryGetValue(out var previous, out var error)
        && system.Forge("mmmmn!").TryGetValue(out var next, out error)
        && system.Core(previous, next).TryGetValue(out var between, out error))
        Console.WriteLine(between); // "mmmmmv" and a random letter, like "mmmmmvn"
    else
        Console.WriteLine(error.Message);
  `, java: `
    import nona.staquia.*;

    // The alphabet with low noise (the presets have it by default)
    var system = Staquia.alphabet();
    var previous = system.forge("mmmmmq");
    var next = system.forge("mmmmn!");
    if (previous.isOk() && next.isOk()) {
        var between = system.core(previous.value(), next.value());
        if (between.isOk()) System.out.println(between.value()); // "mmmmmv" and a random letter, like "mmmmmvn"
    } else {
        System.out.println("Not positions of the system");
    }
  ` })}
  <section class="text-block">
    <h3>Why the order never breaks</h3>
    <p>
      The database sorts the positions as plain strings, and any letters added after a string make it bigger. Two rules keep the
      random letters from breaking that order.
    </p>
    <p>
      <b>1. <code>U</code> is never the start of the next position.</b> Between <span class="teal">mmmmn!</span> and
      <span class="teal">mmmmnab</span>, <span class="teal">mmmmna</span> looks like a good <code>U</code>, but with a random
      <span class="teal">z</span> after it the position passes its neighbor:
    </p>
    ${new Boxes("sequence", position("mmmmnaz", 1, "invalid"))}
    <p>
      Rounding the next position <b>down</b> to <span class="teal">mmmmna</span> and keeping <code>U</code> below it gives
      <span class="teal">mmmmn!</span>, and any letter after it stays between both neighbors:
    </p>
    ${new Boxes("sequence", position("mmmmn!n", 1))}
    <p>
      <b>2. The last random letter is never the zero.</b> <span class="teal">mmmmnq</span> and <span class="teal">mmmmnq!</span>
      are different strings, so the database accepts both, but they are the same number (zeroes on the right don't change it, see
      ${new Link("reinsertions")}), so the library could not tell their order.
    </p>
  </section>
  <section class="text-block">
    <h3>Two people at the same moment</h3>
    <p>
      Both see the same neighbors, so both find the same <code>U</code>; only the random letters differ. The two items end up in
      an arbitrary order, decided by those letters, and the order never changes afterwards because the strings never change.
    </p>
    <p>
      They only collide if they also pick the same random letters. With a base <code>b</code> and <code>l<sub>r</sub></code>
      random digits (the last one never the zero) that happens once in
      <code>b<sup>l<sub>r</sub>-1</sup> (b - 1)</code> times: <code>1</code> in <code>26</code> for the alphabet with low noise,
      <code>1</code> in <code>1,026</code> for the default system. Once a client has seen the other position, its next position
      is always between real neighbors, so it can't collide with it.
    </p>
  </section>
  <section class="text-block">
    <h3>Build your own</h3>
    <p>
      A position made by hand is as good as one made by the library, as long as it follows the rules. Pick your own random letter
      and check that it lands between both neighbors:
    </p>
  </section>
  ${new CodeBlock("noise-own", "javascript", `
    import Staquia from "staquia";

    const system = Staquia.alphabet();
    const previous = system.forge("mmmmmq");
    const next = system.forge("mmmmn!");

    // U = "mmmmmv" (see above), and your own random letter
    const mine = system.forge("mmmmmv" + "k");

    if (previous.ok && mine.ok && next.ok) {
      console.log(previous.value.less(mine.value) && mine.value.less(next.value)); // true
    }
  `, { rust: `
    use staquia::Staquia;

    let system = Staquia::alphabet();
    let previous = system.forge("mmmmmq")?;
    let next = system.forge("mmmmn!")?;

    // U = "mmmmmv" (see above), and your own random letter
    let mine = system.forge(&format!("mmmmmv{}", 'k'))?;

    assert!(previous < mine && mine < next);
  `, python: `
    from staquia import Ok, Staquia

    system = Staquia.alphabet()

    # U = "mmmmmv" (see above), and your own random letter
    match system.forge("mmmmmq"), system.forge("mmmmmv" + "k"), system.forge("mmmmn!"):
        case Ok(previous), Ok(mine), Ok(following):
            print(previous < mine < following)  # True
        case _:
            print("Not positions of the system")
  `, csharp: `
    using Nona.Staquia;

    var system = Staquia.Alphabet();
    // U = "mmmmmv" (see above), and your own random letter
    if (system.Forge("mmmmmq").TryGetValue(out var previous, out _)
        && system.Forge("mmmmmv" + 'k').TryGetValue(out var mine, out _)
        && system.Forge("mmmmn!").TryGetValue(out var next, out _))
        Console.WriteLine(previous < mine && mine < next); // True
  `, java: `
    import nona.staquia.*;

    var system = Staquia.alphabet();
    // U = "mmmmmv" (see above), and your own random letter
    var previous = system.forge("mmmmmq").expect("a valid position");
    var mine = system.forge("mmmmmv" + 'k').expect("a valid position");
    var next = system.forge("mmmmn!").expect("a valid position");
    System.out.println(previous.isBefore(mine) && mine.isBefore(next)); // true
  ` })}
  <section class="text-block">
    <h3>Where the random letters come from</h3>
    <p>
      The library draws them with <b>SplitMix64</b>, a small random generator built into every version of the library: there is nothing to
      install or configure, and nothing to replace.
    </p>
    <ul>
      <li>
        <b>Enough for the noise, not for secrets.</b> It is not a cryptographic generator, and it doesn't need to be: positions are
        not secrets, the noise only has to make two people draw different letters. It has 64 bits of state, passes the BigCrush
        statistical tests and costs a few integer operations per letter.
      </li>
      <li>
        <b>Seeded once,</b> ${lang("per page, worker or process from <code>crypto.getRandomValues</code>, which also works on plain HTTP (or <code>Math.random</code> where there is no crypto API)", { rust: "per thread from the operating system (the keys of the standard library's <code>RandomState</code>)", python: "per thread from the operating system (<code>secrets</code>), and again in every forked worker (gunicorn, Celery, multiprocessing)", csharp: "per thread from the operating system (<code>RandomNumberGenerator</code>)", java: "per thread from the operating system (<code>SecureRandom</code>)" })},
        so every client draws its own letters and you never need to seed it.
      </li>
      <li>
        <b>The same in every language.</b> With the same seed, JavaScript, Rust, Python, C# and Java draw the same letters and create the
        same positions, which is how the tests of the libraries are compared.
      </li>
    </ul>
    <p>For tests, seed it to get the same positions on every run:</p>
  </section>
  ${new CodeBlock("noise-seed", "javascript", `
    import Staquia, { noiseSeed } from "staquia";

    noiseSeed(0);
    const start = Staquia.alphabet().start();
    if (start.ok) console.log(start.value.toString()); // "mmmmmw" on every run, in every language

    noiseSeed(); // A new seed from the platform
  `, { rust: `
    use staquia::{Staquia, noise_seed};

    noise_seed(0); // Seeds the current thread
    let start = Staquia::alphabet().start()?;
    assert_eq!(start.to_string(), "mmmmmw"); // On every run, in every language
    // On WebAssembly in a browser, seed it once with crypto.getRandomValues
  `, python: `
    from staquia import Staquia, noise_seed

    noise_seed(0)  # Seeds the current thread
    start = Staquia.alphabet().start()
    if start.ok:
        print(start.value)  # "mmmmmw" on every run, in every language

    noise_seed()  # A new seed from the operating system
  `, csharp: `
    using Nona.Staquia;

    Staquia.NoiseSeed(0); // Seeds the current thread
    var start = Staquia.Alphabet().Start();
    if (start.TryGetValue(out var position, out _))
        Console.WriteLine(position); // "mmmmmw" on every run, in every language

    Staquia.NoiseSeed(); // A new seed from the operating system
  `, java: `
    import nona.staquia.*;

    Staquia.noiseSeed(0); // Seeds the current thread
    var start = Staquia.alphabet().start();
    if (start.isOk())
        System.out.println(start.value()); // "mmmmmw" on every run, in every language

    Staquia.noiseSeed(); // A new seed from the operating system
  ` })}
  <section class="text-block">
    <p>
      Never give every client the same seed (a constant or the clock): they would all draw the same letters and collide again.
    </p>
    <p>
      The random letters are taken from <span class="z">Z</span>, so fewer moves fit into the same gap. The next chapter,
      ${new Link("maths")}, measures that, and what happens when the random letters no longer fit.
    </p>
  </section>
  ${new Note(`
    Spacing the positions again (<code>rebalance</code>, ${lang("<code>sort</code>, <code>set</code>", { rust: "<code>sort_by</code>, <code>set</code>, <code>set_untrusted</code>", python: "<code>sort</code>, <code>set</code>", csharp: "<code>Sort</code>, <code>Load</code>", java: "<code>sort</code>, <code>load</code>" })}
    and <code>repair</code>) never adds noise: ${lang("the list turns it off with <code>deterministic()</code> and back on with <code>noisy()</code>", { csharp: "the list always spaces them like the system <code>Deterministic()</code> returns", java: "the list always spaces them like the system <code>deterministic()</code> returns" })},
    so two clients repairing the same list get the same positions.`)}
</article>`;
  }
}
