import Component from "../../component.ts";
import CodeBlock from "../../shared/code-block.ts";
import Link from "../../shared/link.ts";
import { lang, only } from "../../shared/lang.ts";
import { example, stackblitz } from "../../../data/stackblitz.ts";

/** The errors of a list, and how to recover from a full gap with a repair. */
export default class ListErrors extends Component {
  render(): string {
    return `
  <section class="text-block">
    <h3>List errors</h3>
    <p>
      A <code>LexicalList</code> (see ${new Link("example")}) returns a <code>LexicalError</code>
      ${lang("with a <code>type</code> field", { rust: "whose variant tells the reason", python: "with a <code>kind</code> field", csharp: "with a <code>Kind</code> property", java: "with a <code>kind()</code>", swift: "whose case tells the reason", go: "with a <code>Kind</code> field" })}. When any error is returned, neither the list nor
      your ${lang("objects", { rust: "values", python: "objects", csharp: "objects", java: "objects", swift: "values", go: "values" })} are changed.
    </p>
    ${only("javascript", `<div class="table__container">
      <table class="table">
        <thead>
          <tr><th>Type</th><th>Reason</th></tr>
        </thead>
        <tbody>
          <tr><td><code>"not-found"</code></td><td>The item, or a neighbor passed to <code>move</code>, is not in the list.</td></tr>
          <tr><td><code>"not-adjacent"</code></td><td>The neighbors passed to <code>move</code> are not next to each other.</td></tr>
          <tr><td><code>"position"</code></td><td>A position could not be generated (threshold or overflow), or is empty or invalid.</td></tr>
          <tr><td><code>"invalid-id"</code></td><td>An item with a <code>null</code> or <code>undefined</code> id.</td></tr>
          <tr><td><code>"duplicate-id"</code></td><td>An item with an id that is already in the list.</td></tr>
          <tr><td><code>"not-ordered"</code></td><td><code>set</code> received items that are not sorted by position. The message names both positions: rows read with <code>ORDER BY position</code> come out of order when the column has no binary collation.</td></tr>
          <tr><td><code>"map-overflow"</code></td><td>The list structure is corrupted.</td></tr>
        </tbody>
      </table>
    </div>`)}
    ${only("rust", `<div class="table__container">
      <table class="table">
        <thead>
          <tr><th>Variant</th><th>Reason</th></tr>
        </thead>
        <tbody>
          <tr><td><code>LexicalError::</code><br /><code>NotFound(id)</code></td><td>The item, or a neighbor passed to <code>move_to</code>, is not in the list.</td></tr>
          <tr><td><code>LexicalError::</code><br /><code>NotAdjacent { previous, next }</code></td><td>The neighbors passed to <code>move_to</code> are not next to each other.</td></tr>
          <tr><td><code>LexicalError::</code><br /><code>MissingNeighbors(id)</code></td><td><code>move_to</code> received no neighbor.</td></tr>
          <tr><td><code>LexicalError::</code><br /><code>SelfNeighbor(id)</code></td><td><code>move_to</code> received the item itself as a neighbor.</td></tr>
          <tr><td><code>LexicalError::</code><br /><code>Position(error)</code></td><td>A position could not be generated (threshold, collision risk or overflow), the <code>PositionError</code> is inside.</td></tr>
          <tr><td><code>LexicalError::</code><br /><code>DuplicateId(id)</code></td><td>An item with an id that is already in the list.</td></tr>
          <tr><td><code>LexicalError::</code><br /><code>InvalidPosition { id, reason }</code></td><td><code>set</code> received an item with an empty or invalid position.</td></tr>
          <tr><td><code>LexicalError::</code><br /><code>NotOrdered { index, previous, previous_position, id, position }</code></td><td><code>set</code> received items that are not sorted by position. The message names both positions: rows read with <code>ORDER BY position</code> come out of order when the column has no binary collation.</td></tr>
        </tbody>
      </table>
    </div>
    <p>
      <code>push</code>, <code>unshift</code>, <code>set</code> and <code>set_untrusted</code> take your values, so when they fail
      they return a <code>Rejected</code>: the error and your values given back (<code>into_value()</code>), for example to retry
      after a <code>repair</code> or a <code>rebalance()</code>.
    </p>`)}
    ${only("python", `<div class="table__container">
      <table class="table">
        <thead>
          <tr><th>Kind</th><th>Reason</th></tr>
        </thead>
        <tbody>
          <tr><td><code>"not-found"</code></td><td>The item, or a neighbor passed to <code>move</code>, is not in the list.</td></tr>
          <tr><td><code>"not-adjacent"</code></td><td>The neighbors passed to <code>move</code> are not next to each other, or one is the item itself.</td></tr>
          <tr><td><code>"position"</code></td><td>A position could not be generated (threshold, collision risk or overflow; the <code>PositionError</code> is its <code>__cause__</code>), is empty or invalid, or <code>move</code> got no neighbor.</td></tr>
          <tr><td><code>"invalid-id"</code></td><td>An item whose id is <code>None</code>.</td></tr>
          <tr><td><code>"duplicate-id"</code></td><td>An item with an id that is already in the list.</td></tr>
          <tr><td><code>"not-ordered"</code></td><td><code>set</code> received items that are not sorted by position. The message names both positions: rows read with <code>ORDER BY position</code> come out of order when the column has no binary collation.</td></tr>
        </tbody>
      </table>
    </div>
    <p>
      <code>kind</code> is a <code>LexicalErrorKind</code>, a string enum: <code>error.kind == "position"</code> and
      <code>error.kind is LexicalErrorKind.POSITION</code> both work. <code>error.id</code> is the item that caused it.
    </p>`)}
    ${only("csharp", `<div class="table__container">
      <table class="table">
        <thead>
          <tr><th>Kind</th><th>Reason</th></tr>
        </thead>
        <tbody>
          <tr><td><code>NotFound</code></td><td>The item, or a neighbor passed to <code>Move</code>, is not in the list.</td></tr>
          <tr><td><code>NotAdjacent</code></td><td>The neighbors passed to <code>Move</code> are not next to each other, or one is the item itself.</td></tr>
          <tr><td><code>Position</code></td><td>A position could not be generated (threshold, collision risk or overflow; the <code>PositionError</code> is its <code>Cause</code>), or is empty or invalid.</td></tr>
          <tr><td><code>InvalidId</code></td><td>An item whose id is <code>null</code>.</td></tr>
          <tr><td><code>DuplicateId</code></td><td>An item with an id that is already in the list.</td></tr>
          <tr><td><code>NotOrdered</code></td><td><code>Load</code> received items that are not sorted by position. The message names both positions: rows read with <code>ORDER BY position</code> come out of order when the column has no binary collation.</td></tr>
        </tbody>
      </table>
    </div>
    <p>
      <code>Kind</code> is a <code>LexicalErrorKind</code>, <code>Id</code> is the item that caused it, and <code>Cause</code> the
      position error behind a <code>Position</code> error.
    </p>`)}
    ${only("java", `<div class="table__container">
      <table class="table">
        <thead>
          <tr><th>Kind</th><th>Reason</th></tr>
        </thead>
        <tbody>
          <tr><td><code>NOT_FOUND</code></td><td>The item, or a neighbor passed to <code>move</code>, is not in the list.</td></tr>
          <tr><td><code>NOT_ADJACENT</code></td><td>The neighbors passed to <code>move</code> are not next to each other, or one is the item itself.</td></tr>
          <tr><td><code>POSITION</code></td><td>A position could not be generated (threshold, collision risk or overflow; the <code>PositionError</code> is its <code>cause()</code>), is empty or invalid, or <code>move</code> got no neighbor.</td></tr>
          <tr><td><code>INVALID_ID</code></td><td>An item whose id is <code>null</code>.</td></tr>
          <tr><td><code>DUPLICATE_ID</code></td><td>An item with an id that is already in the list.</td></tr>
          <tr><td><code>NOT_ORDERED</code></td><td><code>load</code> received items that are not sorted by position. The message names both positions: rows read with <code>ORDER BY position</code> come out of order when the column has no binary collation.</td></tr>
        </tbody>
      </table>
    </div>
    <p>
      <code>kind()</code> is a <code>LexicalError.Kind</code>, <code>id()</code> is the item that caused it, and <code>cause()</code>
      the position error behind a <code>POSITION</code> error.
    </p>`)}
    ${only("swift", `<div class="table__container">
      <table class="table">
        <thead>
          <tr><th>Case</th><th>Reason</th></tr>
        </thead>
        <tbody>
          <tr><td><code>.notFound</code></td><td>The item, or a neighbor passed to <code>move</code>, is not in the list.</td></tr>
          <tr><td><code>.notAdjacent</code></td><td>The neighbors passed to <code>move</code> are not next to each other.</td></tr>
          <tr><td><code>.selfNeighbor</code></td><td>A neighbor passed to <code>move</code> is the item itself.</td></tr>
          <tr><td><code>.missingNeighbors</code></td><td><code>move</code> got no neighbor.</td></tr>
          <tr><td><code>.position</code></td><td>A position could not be generated (threshold, collision risk or overflow): it wraps the position error.</td></tr>
          <tr><td><code>.invalidPosition</code></td><td><code>set</code> received an empty or invalid position.</td></tr>
          <tr><td><code>.duplicateID</code></td><td>An item with an id that is already in the list.</td></tr>
          <tr><td><code>.notOrdered(index:previous:</code><br /><code>previousPosition:id:position:)</code></td><td><code>set</code> received items that are not sorted by position. The message names both positions: rows read with <code>ORDER BY position</code> come out of order when the column has no binary collation.</td></tr>
        </tbody>
      </table>
    </div>
    <p>Each case carries the ids involved, and <code>.position</code> the <code>PositionError</code> behind it.</p>`)}
    ${only("go", `<div class="table__container">
      <table class="table">
        <thead>
          <tr><th>Kind</th><th>Reason</th></tr>
        </thead>
        <tbody>
          <tr><td><code>NotFound</code></td><td>The item, or a neighbor passed to <code>Move</code>, is not in the list.</td></tr>
          <tr><td><code>NotAdjacent</code></td><td>The neighbors passed to <code>Move</code> are not next to each other.</td></tr>
          <tr><td><code>SelfNeighbor</code></td><td>A neighbor passed to <code>Move</code> is the item itself.</td></tr>
          <tr><td><code>MissingNeighbors</code></td><td><code>Move</code> got no neighbor.</td></tr>
          <tr><td><code>LexicalPosition</code></td><td>A position could not be generated (threshold, collision risk or overflow): it wraps the position error.</td></tr>
          <tr><td><code>InvalidPosition</code></td><td><code>Set</code> received an empty or invalid position.</td></tr>
          <tr><td><code>DuplicateID</code></td><td>An item with an id that is already in the list.</td></tr>
          <tr><td><code>NotOrdered</code></td><td><code>Set</code> (<code>Index</code>, <code>Previous</code>, <code>ID</code>, <code>PreviousPosition</code>, <code>Position</code>) received items that are not sorted by position. The message names both positions: rows read with <code>ORDER BY position</code> come out of order when the column has no binary collation.</td></tr>
        </tbody>
      </table>
    </div>
    <p>
      <code>ID</code> is the item that caused it and <code>Cause</code> the <code>*PositionError</code> it wraps, so
      <code>errors.Is(err, staquia.ErrThresholdReached)</code> works on a list error too.
    </p>`)}
  </section>
  <section class="text-block">
    <h3>Recovering from a full gap</h3>
    <p>
      When many moves land in the same gap, a move fails with a
      ${lang(`<code>"position"</code>`, { rust: "<code>LexicalError::Position</code>", python: `<code>"position"</code>`, csharp: "<code>LexicalErrorKind.Position</code>", java: "<code>LexicalError.Kind.POSITION</code>", swift: "<code>LexicalError.position</code>", go: "<code>LexicalPosition</code>" })} error (the threshold, the collision risk or the
      overflow was reached). Two operations space the positions again keeping the order, and return the affected items, the only rows to save:
    </p>
    ${only("javascript", `<p>See it happen in StackBlitz: ${example(stackblitz.fullGap, "fill a gap until it's full, then repair it")}.</p>`)}
    <ul>
      <li>
        <code>repair</code> spaces only the positions <b>around one item</b>: the item and 8 items on each side (the <i>reach</i>)
        get positions spread evenly between the two items around them, which don't change. When they don't fit in a short length
        the reach is doubled. It usually writes 17 rows or fewer, so use it to retry the failed move.
      </li>
      <li>
        <code>rebalance</code> spaces <b>every</b> position of the list again from the start, for example as a maintenance task.
      </li>
    </ul>
  </section>
  ${new CodeBlock("error-repair", "javascript", `
    let moved = list.move(id, previousId, nextId);
    if (!moved.ok && moved.error.type === "position") {
      // Space the positions around the gap again, then retry
      const repaired = list.repair(previousId ?? nextId);
      if (repaired.ok) saveAll(repaired.value); // Usually 17 rows or fewer
      moved = list.move(id, previousId, nextId);
    }
    if (moved.ok) save(moved.value);

    // Around any item, starting with 32 items on each side instead of 8
    list.repair(id, 32);
  `, { rust: `
    match list.move_to(&id, previous, next) {
        Ok(moved) => save(moved.value()),
        Err(LexicalError::Position(_)) => {
            // Space the positions around the gap again, then retry
            for item in list.repair(previous.or(next).unwrap_or(&id))? {
                save(item.value()); // Usually 17 rows or fewer
            }
            save(list.move_to(&id, previous, next)?.value());
        }
        Err(error) => return Err(error.into()),
    }

    // Around any item, starting with 32 items on each side instead of 8
    list.repair_with(&id, 32)?;
  `, python: `
    match items.move(item_id, after=previous, before=next_id):
        case Ok(moved):
            save(moved.value)
        case Err(error) if error.kind == "position":
            # Space the positions around the gap again, then retry
            repaired = items.repair(previous if previous is not None else next_id)
            if isinstance(repaired, Ok):
                for item in repaired.value:
                    save(item.value)  # Usually 17 rows or fewer
            moved = items.move(item_id, after=previous, before=next_id)
            if isinstance(moved, Ok):
                save(moved.value.value)
        case Err(error):
            print(error)  # For example an id that is not in the list

    # Around any item, starting with 32 items on each side instead of 8
    wider = items.repair(item_id, 32)
  `, csharp: `
    var moved = list.Move(id, after: previous, before: next);
    if (moved.IsErr && moved.Error.Kind == LexicalErrorKind.Position)
    {
        // Space the positions around the gap again, then retry
        if (list.Repair(previous).TryGetValue(out var repaired, out _))
            SaveAll(repaired.Select(item => item.Value)); // Usually 17 rows or fewer
        moved = list.Move(id, after: previous, before: next);
    }
    if (moved.TryGetValue(out var item, out var error)) Save(item.Value);
    else Console.WriteLine(error.Message); // For example an id that is not in the list

    // Around any item, starting with 32 items on each side instead of 8
    var wider = list.Repair(id, reach: 32);
  `, java: `
    var moved = list.move(id, previous, next);
    if (moved.isErr() && moved.error().kind() == LexicalError.Kind.POSITION) {
        // Space the positions around the gap again, then retry
        var repaired = list.repair(previous != null ? previous : next);
        if (repaired.isOk()) saveAll(repaired.value()); // Usually 17 rows or fewer
        moved = list.move(id, previous, next);
    }
    if (moved.isOk()) save(moved.value().value());
    else System.out.println(moved.error().message()); // For example an id that is not in the list

    // Around any item, starting with 32 items on each side instead of 8
    var wider = list.repair(id, 32);
  `, swift: `
    do throws(LexicalError<Int>) {
        save(try list.move(id, after: previous, before: next).value)
    } catch .position(_) {
        // Space the positions around the gap again, then retry
        saveAll(try list.repair(previous ?? next!)) // Usually 17 rows or fewer
        save(try list.move(id, after: previous, before: next).value)
    } catch {
        print(error) // For example an id that is not in the list
    }

    // Around any item, starting with 32 items on each side instead of 8
    let wider = try list.repair(id, reach: 32)
  `, go: `
    moved, err := list.Move(id, previous, next)
    var full *staquia.PositionError
    if errors.As(err, &full) {
    	// Space the positions around the gap again, then retry
    	if repaired, err := list.Repair(previous); err == nil {
    		saveAll(repaired) // Usually 17 rows or fewer
    	}
    	moved, err = list.Move(id, previous, next)
    }
    if err != nil {
    	return err // For example an id that is not in the list
    }
    save(moved.Value)

    // Around any item, starting with 32 items on each side instead of 8
    wider, err := list.RepairReach(id, 32)
  ` })}
  <section class="text-block">
    <p>
      Both are all or nothing: the positions are computed before anything changes. When
      <code>repair</code> reaches an end of the list it stacks the positions from the
      other side, and when its window covers the whole list it is a <code>rebalance</code>. If even that fails, the system has no
      room for that many items: use one with a longer <span class="n">N</span> (see ${new Link("setup")}).
    </p>
  </section>`;
  }
}
