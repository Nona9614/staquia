import Component from "../../component.ts";
import CodeBlock from "../../shared/code-block.ts";
import Link from "../../shared/link.ts";
import Note from "../../shared/note.ts";
import { lang } from "../../shared/lang.ts";
import GapRaceDemo from "./gap-race.ts";

type Verdict = "good" | "bad" | "neutral";

/** The columns of the "usual approaches" table, also the labels of its cells when the table turns into cards. */
const columns = ["Rows per move", "Moves into one gap", "When it runs out", "Sorted by the DB"] as const;

/** One cell: a short verdict to scan, and an optional note with the details below it. */
const cell = (column: number, verdict: Verdict, text: string, note = "") =>
  `<td data-label="${columns[column]}"><span class="verdict verdict--${verdict}">${text}</span>${note ? `<small class="verdict__note">${note}</small>` : ""}</td>`;

/** One approach: its name, an example of its keys, and its four cells. */
const approach = (name: string, example: string, cells: [Verdict, string, string?][], className = "") => `
        <tr${className ? ` class="${className}"` : ""}>
          <th scope="row">${name}${example ? `<small class="verdict__note">${example}</small>` : ""}</th>
          ${cells.map(([verdict, text, note], column) => cell(column, verdict, text, note)).join("\n          ")}
        </tr>`;

export default class WhyStaquia extends Component {
  render(): string {
    return `
<article id="page-why-staquia">
  <h2>Why Staquia?</h2>
  <section class="text-block">
    <p>
      Every list that users can reorder has to <b>store its order</b> somewhere. There are several common ways to do it, and they all
      look fine with five items on a developer's machine. The differences appear with long lists, a real database, offline users
      and items moved many times into the same place.
    </p>
    <h3>The usual approaches</h3>
    <p>
      Watch them run out: every approach below moves an item into <b>the same gap</b>, again and again, with real code (Staquia
      is the library itself, the default system without noise).
    </p>
  </section>
  ${new GapRaceDemo()}
  <div class="table__container approaches__container">
    <table class="table approaches">
      <thead>
        <tr>
          <th scope="col">Approach</th>
          ${columns.map((column) => `<th scope="col">${column}</th>`).join("")}
        </tr>
      </thead>
      <tbody>${[
        approach("Integer index", "<code>0, 1, 2…</code>", [
          ["bad", "Every row between", "the old and the new place: about a third of the list, 35 rows in a list of 100"],
          ["neutral", "Unlimited", "nothing to run out of"],
          ["neutral", "Never", "every move keeps rewriting rows instead"],
          ["good", "Yes", "a plain <code>ORDER BY</code>"],
        ]),
        approach("Gaps", "<code>1000, 2000…</code>", [
          ["good", "1 row", "until a gap is full"],
          ["bad", "9 moves", "with gaps of <code>1000</code>"],
          ["bad", "Renumber everything", "every row of the list is written again"],
          ["good", "Yes", "a plain <code>ORDER BY</code>"],
        ]),
        approach("Floats", "<code>1.5, 1.25…</code>", [
          ["good", "1 row", "only the moved item"],
          ["bad", "52 moves", "the bits of a double"],
          ["bad", "Silently", "the middle value equals a neighbor and two items share a position"],
          ["good", "Yes", "a plain <code>ORDER BY</code>"],
        ]),
        approach("Linked rows", "<code>previous</code> / <code>next</code> columns", [
          ["bad", "3 to 5 rows", "the item and its old and new neighbors"],
          ["neutral", "Unlimited", "only the links change"],
          ["neutral", "Never", "but one broken link breaks the whole order"],
          ["bad", "No", "the chain must be followed (a recursive query)"],
        ]),
        approach("Other fractional keys", "strings between strings", [
          ["good", "1 row", "only the moved item"],
          ["neutral", "Depends on the library", "and on how fast its keys grow"],
          ["bad", "Keys keep growing", "usually without a limit or a warning"],
          ["good", "Yes", "with the right collation"],
        ]),
        approach('<span class="azure">Staquia</span>', "", [
          ["good", "1 row", "and only rarely a repair of the rows around a gap"],
          ["good", "160 to 176 moves", "known in advance (default system), configurable"],
          ["good", "Warns first", "a threshold, then an error, never silently"],
          ["good", "Yes", "with a binary collation"],
        ], "approaches__staquia"),
      ].join("")}
      </tbody>
    </table>
  </div>
  <section class="text-block">
    <p>
      The numbers are not estimates: they were measured. Splitting the same gap of two floats works <code>52</code> times, a gap of
      <code>1000</code> works <code>9</code> times, and moving a random item in a list of <code>100</code> with an integer index rewrites
      <code>35</code> rows on average.
    </p>
    <h3>What makes Staquia different</h3>
    <h4>1. One write per change</h4>
    <p>
      Moving, inserting or restoring an item writes <b>one row</b>. And you don't have to guess which one: the
      <code>LexicalList</code> returns the affected items of every operation, the only ones that need to be saved.
    </p>
    <h4>2. Stacking is free</h4>
    <p>
      Most changes are not moves but items added at the start or the end. The segment <span class="n">N</span> handles them like a
      counter, so <b>stacked positions never get longer</b>. The alphabet system stacks <code>7 174 453</code> items in each direction
      before <span class="n">N</span> runs out, the default system about <code>5.7 × 10<sup>14</sup></code>. See ${new Link("segments")}.
    </p>
    <h4>3. Predictable limits, with a warning</h4>
    <p>
      Positions only grow when items are moved again and again into the <b>same gap</b>, and you can calculate how many moves fit
      before it happens. A <span class="warn">threshold</span> warns you before the limit, so you can space the positions again
      while there is still room. Nothing is ever lost silently. See ${new Link("maths")}, where you can also watch it happen.
    </p>
    <h4>4. Errors ${lang("are values", { swift: "are typed" })}</h4>
    <p>
      ${lang("Nothing is thrown. Every operation returns a <code>Result</code> that you check in the same place", { swift: `Every
      operation <code>throws</code> a typed error, an enum you match case by case with <code>catch .case</code>`, go: `Nothing panics.
      Every operation returns an <code>error</code> that you check in the same place, matched with <code>errors.Is</code>` })}, and a
      failed list operation leaves the list and your objects exactly as they were. See ${new Link("error-handling")}.
    </p>
  </section>
  ${new CodeBlock("why-result", "javascript", `
    const moved = list.move(id, previousId, nextId);
    if (moved.ok) save(item); // One row
    else if (moved.error.type === "position") repair(previousId); // Rare, a few rows around the gap
  `, { rust: `
    match list.move_to(&id, previous, next) {
        Ok(moved) => save(moved.value()), // One row
        Err(LexicalError::Position(_)) => repair(list, previous)?, // Rare, a few rows around the gap
        Err(error) => return Err(error.into()),
    }
  `, python: `
    match items.move(item_id, after=previous, before=next_id):
        case Ok(moved):
            save(moved.value)  # One row
        case Err(error) if error.kind == "position":
            repair(previous)  # Rare, a few rows around the gap
  `, csharp: `
    var moved = list.Move(id, after: previous, before: next);
    if (moved.IsOk) Save(moved.Value); // One row
    else if (moved.Error.Kind == LexicalErrorKind.Position) Repair(previous); // Rare, a few rows around the gap
  `, java: `
    var moved = list.move(id, previous, next);
    if (moved.isOk()) save(moved.value()); // One row
    else if (moved.error().kind() == LexicalError.Kind.POSITION) repair(previous); // Rare, a few rows around the gap
  `, swift: `
    do throws(LexicalError<Int>) {
        save(try list.move(id, after: previous, before: next)) // One row
    } catch .position(_) {
        try repair(previous) // Rare, a few rows around the gap
    }
  `, go: `
    var full *staquia.PositionError
    moved, err := list.Move(id, previous, next)
    if err == nil {
    	save(moved) // One row
    } else if errors.As(err, &full) {
    	repair(previous) // Rare, a few rows around the gap
    }
  ` })}
  <section class="text-block">
    <h4>5. Your own alphabet</h4>
    <p>
      You choose the digits. Plain ASCII letters for positions that travel in URLs, or a large range of unicode characters for
      shorter positions. Different systems can live in the same application, and positions can be migrated from one configuration to
      another keeping their order. Try it in the ${new Link("setup", "Setup App")}.
    </p>
    <h4>6. Made for databases</h4>
    <p>
      Positions are plain strings with a <b>known maximum length</b>. The database sorts them with a normal index, every move is a
      single <code>UPDATE</code>, and moves in different places never touch the same rows. See the ${new Link("database")} chapter.
    </p>
    <h4>7. Light</h4>
    <p>
      ${lang(`Zero dependencies, a single ES module, and positions are plain data objects: they keep no reference to the system or the list,
      so nothing stays alive longer than you need it.`, { rust: `Zero dependencies and no <code>unsafe</code> code. Positions are small <code>Copy</code> values on the stack: they
      keep no reference to the system or the list, and creating one never allocates.`, python: `Zero dependencies, pure Python and fully typed. Positions are immutable values: they keep no reference to the
      system or the list, and they compare, hash and pickle like their strings.`, csharp: `Zero dependencies, for <code>netstandard2.0</code> and
      <code>net10.0</code>. Positions and systems are immutable: they keep no reference to the list, compare and hash like their
      strings, and are safe to share between threads.`, java: `Zero dependencies, for Java 17 or later, as the
      <code>nona.staquia</code> module. Positions and systems are immutable: they keep no reference to the list, compare and
      hash like their strings, and are safe to share between threads.`, swift: `Zero dependencies, for Swift 6 on Linux and every
      Apple platform. Positions, systems and lists are <code>Sendable</code> values: they keep no reference to each other, and
      positions compare and hash like their strings.`, go: `Zero dependencies, only the standard library. Positions and systems
      are immutable values: they keep no reference to the list, and are safe to share between goroutines.` })}
    </p>
    <h3>When Staquia is not the right tool</h3>
    <ul>
      <li>The list is <b>never reordered</b> by hand: an auto increment id or a timestamp is enough.</li>
      <li>
        The order comes from the data (a date, a name, a price): sort by that field instead.
      </li>
      <li>
        The whole list is always saved at once (a small array inside one document or a local file): just store the array in order.
      </li>
    </ul>
  </section>
  ${new Note(`
    Staquia keeps the <b>order</b>, not the meaning of the items. Two users moving two items into the same gap at the same time
    can get the same position, the ${new Link("database")} chapter shows how to detect it and how the list repairs it.`)}
</article>`;
  }
}
