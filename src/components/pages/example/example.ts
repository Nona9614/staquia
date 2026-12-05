import Component from "../../component.ts";
import Link from "../../shared/link.ts";
import Note from "../../shared/note.ts";
import { lang } from "../../shared/lang.ts";
import * as samples from "./example.samples.ts";

export default class Example extends Component {
  render(): string {
    return `
<article id="page-example">
  <h2>Example</h2>
  <section class="text-block">
    <p>
      You now know how the algorithm works. This chapter shows how to use it in an application, building the market list of the
      ${new Link("introduction")} chapter.
    </p>
    <p>
      You could call <code>next</code>, <code>previous</code> and <code>core</code> yourself, but Staquia includes a
      <code>LexicalList</code>: a list that keeps the order of your objects and their positions in sync, and tells you exactly
      which items must be saved.
    </p>
    <h3>Creating the list</h3>
    <p>
      First, the ${new Link("number-system")} and the list. ${lang("Any object with an <code>id</code> and a <code>position</code> field works:", { rust:
      "Any type that implements the <code>Item</code> trait works: its id, its stored position, and how it receives a new one:",
      python: "Any object with an <code>id</code> and a <code>position</code> attribute works, like a dataclass or a Django model:",
      csharp: "Any class that implements <code>IPositioned</code> works (or pass the functions that read its id and position, for an EF Core entity):",
      java: "Any class that implements <code>Positioned</code> works, like a JPA entity (or pass the functions that read its id and position, for a record):",
      swift: "Any type that conforms to <code>Positioned</code> works (<code>Identifiable</code> with a <code>var position: String</code>), like a GRDB record or a SwiftData model:",
      go: "Any struct works: the list reads its id and its position through two functions you pass, so it needs no interface or tags:" })}
    </p>
  </section>
  ${samples.exampleCreate()}
  <section class="text-block">
    <h3>Loading the items</h3>
    <p>
      <code>set</code> loads the items stored in your database, <b>already sorted by position</b>. Their order is verified with one
      comparison per item, and it fails with a ${lang(`<code>"not-ordered"</code>`, { rust: "<code>LexicalError::NotOrdered</code>", python: `<code>"not-ordered"</code>`, csharp: "<code>LexicalErrorKind.NotOrdered</code>", java: "<code>LexicalError.Kind.NOT_ORDERED</code>", swift: "<code>LexicalError.notOrdered</code>", go: "<code>NotOrdered</code>" })} error if they are not sorted.
    </p>
  </section>
  ${samples.exampleLoad()}
  <section class="text-block">
    <p>
      If the items can't be trusted (repeated, empty or invalid positions), ${lang("the <code>untrusted</code> option", { rust: "<code>set_untrusted</code>", python: "<code>untrusted=True</code>", csharp: "<code>untrusted: true</code>", java: "<code>load(rows, true)</code>", swift: "<code>setUntrusted</code>", go: "<code>SetUntrusted</code>" })} sorts and repairs
      them. It returns the items whose position changed, the only ones that need to be saved:
    </p>
  </section>
  ${samples.exampleLoadUntrusted()}
  <section class="text-block">
    <h3>Adding items</h3>
    <p>
      ${lang("<code>push</code> stacks an item at the end and <code>unshift</code> at the start", { python: "<code>append</code> stacks an item at the end and <code>appendleft</code> at the start", csharp: "<code>AddLast</code> stacks an item at the end and <code>AddFirst</code> at the start", java: "<code>addLast</code> stacks an item at the end and <code>addFirst</code> at the start", swift: "<code>append</code> stacks an item at the end and <code>prepend</code> at the start", go: "<code>Append</code> stacks an item at the end and <code>Prepend</code> at the start" })}, using the segment
      <span class="n">N</span>. ${lang("The <code>position</code> field of your object is updated, so the object itself can be saved:", { rust:
      "Your value receives its position through <code>set_position</code>, so the value itself can be saved:",
      python: "The <code>position</code> attribute of your object is updated, so the object itself can be saved:",
      csharp: "The <code>Position</code> property of your object is updated, so the object itself can be saved:",
      java: "<code>setPosition</code> of your object is called, so the object itself can be saved:",
      swift: "The list keeps a copy of your value with its <code>position</code> set, and returns it in the item, so that value can be saved:",
      go: "The list keeps a copy of your value with its <code>Position</code> set, and returns it in the item, so that value can be saved:" })}
    </p>
  </section>
  ${samples.exampleAdd()}
  <section class="text-block">
    <h3>Moving items</h3>
    <p>
      When a drag and drop ends, your drag and drop library tells you where the item was dropped. Pass the ids of its new
      neighbors to ${lang("<code>move</code>", { rust: "<code>move_to</code>", python: "<code>move</code>", csharp: "<code>Move</code>", java: "<code>move</code>", swift: "<code>move</code>", go: "<code>Move</code>" })}${lang(`: <code>undefined</code> as the previous one moves it to the start, and as the next one to the
      end.`, { rust: `: <code>None</code> as the previous one moves it to the start, and as the next one to the
      end.`, python: ` as <code>after</code> (the item before it) and <code>before</code> (the item after it): leave out
      <code>after</code> to move it to the start, and <code>before</code> to move it to the end.`, csharp: `: <code>Move(id, after, before)</code> between two
      items, <code>MoveBefore(id, first)</code> to the start and <code>MoveAfter(id, last)</code> to the end, or
      <code>MoveTo(id, after, before)</code> with either one <code>null</code> when they come from a drop.`, java: `: <code>null</code> as the item before it moves it to the start, and as the item after it to the
      end.`, swift: `: <code>nil</code> (or leaving it out) as the item before it moves it to the start, and as the item after it to
      the end.`, go: `: <code>Move(id, previous, next)</code> between two items, <code>MoveBefore(id, first)</code> to the start and
      <code>MoveAfter(id, last)</code> to the end, or <code>MoveTo(id, previous, next)</code> with either pointer
      <code>nil</code> when they come from a drop.` })} Only the moved item gets a new position.
    </p>
  </section>
  ${samples.exampleMove()}
  <section class="text-block">
    <p>
      ${lang("<code>move</code>", { rust: "<code>move_to</code>", python: "<code>move</code>", csharp: "<code>Move</code>", java: "<code>move</code>", swift: "<code>move</code>", go: "<code>Move</code>" })} checks that both neighbors are next to each other, so a stale or wrong drop fails with a
      ${lang(`<code>"not-adjacent"</code> or <code>"not-found"</code>`, { rust: "<code>LexicalError::NotAdjacent</code> or <code>LexicalError::NotFound</code>", python: `<code>"not-adjacent"</code> or <code>"not-found"</code>`, csharp: "<code>NotAdjacent</code> or <code>NotFound</code>", java: "<code>NOT_ADJACENT</code> or <code>NOT_FOUND</code>", swift: "<code>.notAdjacent</code> or <code>.notFound</code>", go: "<code>NotAdjacent</code> or <code>NotFound</code>" })} error instead of breaking the order.
    </p>
    <h3>Spacing the positions again</h3>
    <p>
      After many moves into the same gap the ${new Link("maths", "threshold")} is reached, and the move fails with a
      ${lang(`<code>"position"</code>`, { rust: "<code>LexicalError::Position</code>", python: `<code>"position"</code>`, csharp: "<code>LexicalErrorKind.Position</code>", java: "<code>LexicalError.Kind.POSITION</code>", swift: "<code>LexicalError.position</code>", go: "<code>LexicalPosition</code>" })} error. <code>repair</code> spaces the positions around that gap again keeping the order, and returns the
      affected items:
    </p>
  </section>
  ${samples.exampleRebalance()}
  <section class="text-block">
    <p>
      A repair rewrites a few positions (usually 17 or fewer), and it happens rarely: only when one gap received dozens of moves.
      Every other operation writes a single item. <code>rebalance</code> spaces every position of the list again, see
      ${new Link("error-handling")}.
    </p>
    <h3>Storing the positions</h3>
    <p>
      The positions go to a text column with a binary collation, and every operation above saves one row. The
      ${new Link("database")} chapter shows the table, the queries, concurrent users and how to restore deleted items.
    </p>
  </section>
  ${new Note(`
    You never need to sort your array or rewrite the list. Your database (or any <code>sort</code> by the
    <span class="teal">position</span> field) gives the order back, and every move writes one row.`)}
</article>`;
  }
}
