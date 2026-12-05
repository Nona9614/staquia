import Component from "../../component.ts";
import CodeBlock from "../../shared/code-block.ts";
import Link from "../../shared/link.ts";
import Note from "../../shared/note.ts";
import { lang } from "../../shared/lang.ts";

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
      java: "Any class that implements <code>Positioned</code> works, like a JPA entity (or pass the functions that read its id and position, for a record):" })}
    </p>
  </section>
  ${new CodeBlock("example-create", "typescript", `
    import Staquia, { LexicalList } from "staquia";

    interface MarketItem {
      id: number;
      text: string;
      emoji: string;
      position: string;
    }

    const system = Staquia.alphabet();
    const list = new LexicalList<number, MarketItem>(system);

    // Your own objects by id, to save them after each operation
    const items = new Map<number, MarketItem>();
  `, { rust: `
    use staquia::{Item, LexicalList, Position, Staquia};

    struct MarketItem {
        id: u32,
        text: String,
        emoji: String,
        position: String,
    }

    impl Item for MarketItem {
        type Id = u32;
        fn id(&self) -> &u32 { &self.id }
        fn position(&self) -> &str { &self.position }
        fn set_position(&mut self, position: &Position) { self.position = position.to_string(); }
    }

    let system = Staquia::alphabet();

    // The list owns your values: find(&id) gives them back after each operation
    let mut list: LexicalList<MarketItem> = LexicalList::new(system);
  `, python: `
    from dataclasses import dataclass

    from staquia import LexicalList, Staquia


    @dataclass
    class MarketItem:
        id: int
        text: str
        emoji: str
        position: str = ""


    system = Staquia.alphabet()

    # The list keeps your objects: items.get(item_id).value gives them back after each operation
    items: LexicalList[MarketItem] = LexicalList(system)
  `, csharp: `
    using Nona.Staquia;

    var system = Staquia.Alphabet();

    // The list keeps your objects: list.Find(id).Value gives them back after each operation
    var list = new LexicalList<int, MarketItem>(system);

    public sealed class MarketItem : IPositioned<int>
    {
        public int Id { get; init; }
        public string Text { get; init; } = "";
        public string Emoji { get; init; } = "";
        public string Position { get; set; } = "";
    }
  `, java: `
    import nona.staquia.*;

    public class MarketItem implements Positioned<Integer> {
        private final int id;
        private final String text;
        private final String emoji;
        private String position = "";

        public MarketItem(int id, String text, String emoji) { this.id = id; this.text = text; this.emoji = emoji; }

        public Integer getId() { return id; }
        public String getPosition() { return position; }
        public void setPosition(String position) { this.position = position; }
    }

    var system = Staquia.alphabet();

    // The list keeps your objects: list.find(id) gives them back after each operation
    LexicalList<Integer, MarketItem> list = LexicalList.of(system);
  ` })}
  <section class="text-block">
    <h3>Loading the items</h3>
    <p>
      <code>set</code> loads the items stored in your database, <b>already sorted by position</b>. Their order is verified with one
      comparison per item, and it fails with a ${lang(`<code>"not-ordered"</code>`, { rust: "<code>LexicalError::NotOrdered</code>", python: `<code>"not-ordered"</code>`, csharp: "<code>LexicalErrorKind.NotOrdered</code>", java: "<code>LexicalError.Kind.NOT_ORDERED</code>" })} error if they are not sorted.
    </p>
  </section>
  ${new CodeBlock("example-load", "javascript", `
    // SELECT * FROM market ORDER BY position
    const loaded = list.set(rows);
    if (loaded.ok) {
      for (const row of rows) items.set(row.id, row);
    } else {
      console.error(loaded.error.type);
    }
  `, { rust: `
    // SELECT * FROM market ORDER BY position
    if let Err(rejected) = list.set(rows) {
        eprintln!("{}", rejected.error);
    }
  `, python: `
    # rows: SELECT * FROM market ORDER BY position (any iterable, like a Django QuerySet)
    loaded = items.set(rows)
    if not loaded.ok:
        print(loaded.error.kind)
  `, csharp: `
    // rows: SELECT * FROM market ORDER BY position (any IEnumerable, like an EF Core query)
    var loaded = list.Load(rows);
    if (!loaded.IsOk)
        Console.WriteLine(loaded.Error.Kind);
  `, java: `
    // rows: SELECT * FROM market ORDER BY position (any Iterable, like a Spring Data query)
    var loaded = list.load(rows);
    if (loaded.isErr())
        System.out.println(loaded.error().kind());
  ` })}
  <section class="text-block">
    <p>
      If the items can't be trusted (repeated, empty or invalid positions), ${lang("the <code>untrusted</code> option", { rust: "<code>set_untrusted</code>", python: "<code>untrusted=True</code>", csharp: "<code>untrusted: true</code>", java: "<code>load(rows, true)</code>" })} sorts and repairs
      them. It returns the items whose position changed, the only ones that need to be saved:
    </p>
  </section>
  ${new CodeBlock("example-load-untrusted", "javascript", `
    const repaired = list.set(rows, { untrusted: true });
    if (repaired.ok) {
      const [affected] = repaired.value;
      // Save only the affected items
    }
  `, { rust: `
    for item in list.set_untrusted(rows)? {
        save(item.value()); // Save only the affected items
    }
  `, python: `
    repaired = items.set(rows, untrusted=True)
    if repaired.ok:
        affected, _ = repaired.value
        # Save only the affected items
  `, csharp: `
    if (list.Load(rows, untrusted: true).TryGetValue(out var affected, out var error))
        SaveAll(affected.Select(item => item.Value)); // Save only the affected items
    else
        Console.WriteLine(error.Message);
  `, java: `
    var repaired = list.load(rows, true);
    if (repaired.isOk())
        repaired.value().forEach(item -> save(item.value())); // Save only the affected items
    else
        System.out.println(repaired.error().message());
  ` })}
  <section class="text-block">
    <h3>Adding items</h3>
    <p>
      ${lang("<code>push</code> stacks an item at the end and <code>unshift</code> at the start", { python: "<code>append</code> stacks an item at the end and <code>appendleft</code> at the start", csharp: "<code>AddLast</code> stacks an item at the end and <code>AddFirst</code> at the start", java: "<code>addLast</code> stacks an item at the end and <code>addFirst</code> at the start" })}, using the segment
      <span class="n">N</span>. ${lang("The <code>position</code> field of your object is updated, so the object itself can be saved:", { rust:
      "Your value receives its position through <code>set_position</code>, so the value itself can be saved:",
      python: "The <code>position</code> attribute of your object is updated, so the object itself can be saved:",
      csharp: "The <code>Position</code> property of your object is updated, so the object itself can be saved:",
      java: "<code>setPosition</code> of your object is called, so the object itself can be saved:" })}
    </p>
  </section>
  ${new CodeBlock("example-add", "javascript", `
    const bread = { id: 14, text: "Bread", emoji: "🍞", position: "" };
    const added = list.push(bread);
    if (added.ok) {
      items.set(bread.id, bread);
      save(bread); // bread.position is now set
    }
  `, { rust: `
    let bread = MarketItem { id: 14, text: "Bread".into(), emoji: "🍞".into(), position: String::new() };
    let added = list.push(bread)?;
    save(added.value()); // Its position is now set
  `, python: `
    bread = MarketItem(14, "Bread", "🍞")
    added = items.append(bread)
    if added.ok:
        save(bread)  # bread.position is now set
  `, csharp: `
    var bread = new MarketItem { Id = 14, Text = "Bread", Emoji = "🍞" };
    if (list.AddLast(bread).IsOk)
        Save(bread); // bread.Position is now set
  `, java: `
    var bread = new MarketItem(14, "Bread", "🍞");
    if (list.addLast(bread).isOk())
        save(bread); // bread.getPosition() is now set
  ` })}
  <section class="text-block">
    <h3>Moving items</h3>
    <p>
      When a drag and drop ends, your drag and drop library tells you where the item was dropped. Pass the ids of its new
      neighbors to ${lang("<code>move</code>", { rust: "<code>move_to</code>", python: "<code>move</code>", csharp: "<code>Move</code>", java: "<code>move</code>" })}${lang(`: <code>undefined</code> as the previous one moves it to the start, and as the next one to the
      end.`, { rust: `: <code>None</code> as the previous one moves it to the start, and as the next one to the
      end.`, python: ` as <code>after</code> (the item before it) and <code>before</code> (the item after it): leave out
      <code>after</code> to move it to the start, and <code>before</code> to move it to the end.`, csharp: `: <code>Move(id, after, before)</code> between two
      items, <code>MoveBefore(id, first)</code> to the start and <code>MoveAfter(id, last)</code> to the end.`, java: `: <code>null</code> as the item before it moves it to the start, and as the item after it to the
      end.` })} Only the moved item gets a new position.
    </p>
  </section>
  ${new CodeBlock("example-move", "javascript", `
    function onDrop(id, previousId, nextId) {
      const moved = list.move(id, previousId, nextId);
      if (moved.ok) save(items.get(id)); // The only item that changed
    }
  `, { rust: `
    fn on_drop(
        list: &mut LexicalList<MarketItem>,
        id: u32,
        previous: Option<&u32>,
        next: Option<&u32>,
    ) -> Result<(), staquia::Error<u32>> {
        let moved = list.move_to(&id, previous, next)?;
        save(moved.value()); // The only item that changed
        Ok(())
    }
  `, python: `
    def on_drop(item_id: int, previous: int | None, next_id: int | None) -> None:
        moved = items.move(item_id, after=previous, before=next_id)
        if moved.ok:
            save(moved.value.value)  # The only item that changed
  `, csharp: `
    void OnDrop(int id, int? previous, int? next)
    {
        var moved = (previous, next) switch
        {
            ({ } after, { } before) => list.Move(id, after, before),
            ({ } after, null) => list.MoveAfter(id, after), // To the end
            (null, { } before) => list.MoveBefore(id, before), // To the start
            _ => throw new ArgumentException("A drop always has a neighbor."),
        };
        if (moved.TryGetValue(out var item, out var error))
            Save(item.Value); // The only item that changed
        else
            Console.WriteLine(error.Message);
    }
  `, java: `
    void onDrop(int id, Integer previous, Integer next) {
        var moved = list.move(id, previous, next);
        if (moved.isOk()) save(moved.value().value()); // The only item that changed
        else System.out.println(moved.error().message());
    }
  ` })}
  <section class="text-block">
    <p>
      ${lang("<code>move</code>", { rust: "<code>move_to</code>", python: "<code>move</code>", csharp: "<code>Move</code>", java: "<code>move</code>" })} checks that both neighbors are next to each other, so a stale or wrong drop fails with a
      ${lang(`<code>"not-adjacent"</code> or <code>"not-found"</code>`, { rust: "<code>LexicalError::NotAdjacent</code> or <code>LexicalError::NotFound</code>", python: `<code>"not-adjacent"</code> or <code>"not-found"</code>`, csharp: "<code>NotAdjacent</code> or <code>NotFound</code>", java: "<code>NOT_ADJACENT</code> or <code>NOT_FOUND</code>" })} error instead of breaking the order.
    </p>
    <h3>Spacing the positions again</h3>
    <p>
      After many moves into the same gap the ${new Link("maths", "threshold")} is reached, and the move fails with a
      ${lang(`<code>"position"</code>`, { rust: "<code>LexicalError::Position</code>", python: `<code>"position"</code>`, csharp: "<code>LexicalErrorKind.Position</code>", java: "<code>LexicalError.Kind.POSITION</code>" })} error. <code>repair</code> spaces the positions around that gap again keeping the order, and returns the
      affected items:
    </p>
  </section>
  ${new CodeBlock("example-rebalance", "javascript", `
    function onDrop(id, previousId, nextId) {
      let moved = list.move(id, previousId, nextId);
      if (!moved.ok && moved.error.type === "position") {
        // Keep the order and space the positions around the gap again
        const repaired = list.repair(previousId ?? nextId);
        if (repaired.ok) saveAll(repaired.value.map((item) => items.get(item.id)));
        moved = list.move(id, previousId, nextId);
      }
      if (moved.ok) save(items.get(id));
    }
  `, { rust: `
    use staquia::LexicalError;

    fn on_drop(
        list: &mut LexicalList<MarketItem>,
        id: u32,
        previous: Option<&u32>,
        next: Option<&u32>,
    ) -> Result<(), staquia::Error<u32>> {
        match list.move_to(&id, previous, next) {
            Ok(moved) => save(moved.value()), // The only item that changed
            Err(LexicalError::Position(_)) => {
                // Keep the order and space the positions around the gap again
                for item in list.repair(previous.or(next).unwrap_or(&id))? {
                    save(item.value());
                }
                save(list.move_to(&id, previous, next)?.value());
            }
            Err(error) => return Err(error.into()),
        }
        Ok(())
    }
  `, python: `
    from staquia import Err, Ok


    def on_drop(item_id: int, previous: int | None, next_id: int | None) -> None:
        match items.move(item_id, after=previous, before=next_id):
            case Ok(moved):
                save(moved.value)  # The only item that changed
            case Err(error) if error.kind == "position":
                # Keep the order and space the positions around the gap again
                repaired = items.repair(previous if previous is not None else next_id)
                if repaired.ok:
                    for item in repaired.value:
                        save(item.value)
                moved = items.move(item_id, after=previous, before=next_id)
                if moved.ok:
                    save(moved.value.value)
            case Err(error):
                show(error)  # For example an item another user deleted
  `, csharp: `
    void OnDrop(int id, int? previous, int? next)
    {
        var moved = Move(id, previous, next); // The switch of the previous sample
        if (moved.IsErr && moved.Error.Kind == LexicalErrorKind.Position)
        {
            // Keep the order and space the positions around the gap again
            if (list.Repair(previous ?? next!.Value).TryGetValue(out var repaired, out _))
                SaveAll(repaired.Select(item => item.Value));
            moved = Move(id, previous, next);
        }
        if (moved.TryGetValue(out var item, out var error))
            Save(item.Value); // The only item that changed
        else
            Show(error.Message); // For example an item another user deleted
    }
  `, java: `
    void onDrop(int id, Integer previous, Integer next) {
        var moved = list.move(id, previous, next);
        if (moved.isErr() && moved.error().kind() == LexicalError.Kind.POSITION) {
            // Keep the order and space the positions around the gap again
            var repaired = list.repair(previous != null ? previous : next);
            if (repaired.isOk()) repaired.value().forEach(item -> save(item.value()));
            moved = list.move(id, previous, next);
        }
        if (moved.isOk()) save(moved.value().value()); // The only item that changed
        else show(moved.error().message()); // For example an item another user deleted
    }
  ` })}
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
