import CodeBlock from "../../shared/code-block.ts";

/** The code sample "example-create", in every code language. */
export const exampleCreate = () =>
  new CodeBlock("example-create", "typescript", `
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
  `, swift: `
    import Staquia

    struct MarketItem: Positioned {
        let id: Int
        var text: String
        var emoji: String
        var position = ""
    }

    // The list keeps your values: list[id: id]?.value gives them back after each operation
    var list = LexicalList<MarketItem>(system: .alphabet)
  `, go: `
    import "github.com/Nona9614/staquia-go"

    type MarketItem struct {
    	ID       int
    	Text     string
    	Emoji    string
    	Position string
    }

    // The list keeps your values: list.Get(id) gives them back after each operation
    list := staquia.NewList(staquia.Alphabet(),
    	func(m *MarketItem) int { return m.ID },
    	func(m *MarketItem) *string { return &m.Position })
  ` });

/** The code sample "example-load", in every code language. */
export const exampleLoad = () =>
  new CodeBlock("example-load", "javascript", `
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
    if isinstance(loaded, Err):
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
  `, swift: `
    // rows: SELECT * FROM market ORDER BY position (any Sequence, like a GRDB request)
    do {
        try list.set(rows)
    } catch {
        print(error) // For example .notOrdered
    }
  `, go: `
    // rows: SELECT * FROM market ORDER BY position (a slice read with database/sql)
    if _, err := list.Set(rows); err != nil {
    	fmt.Println(err) // For example a NotOrdered *LexicalError
    }
  ` });

/** The code sample "example-load-untrusted", in every code language. */
export const exampleLoadUntrusted = () =>
  new CodeBlock("example-load-untrusted", "javascript", `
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
    if isinstance(repaired, Ok):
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
  `, swift: `
    let affected = try list.setUntrusted(rows)
    saveAll(affected.map(\\.value)) // Save only the affected items
  `, go: `
    affected, err := list.SetUntrusted(rows)
    if err != nil {
    	return err
    }
    saveAll(affected) // Save only the affected items
  ` });

export * from "./example.moves.samples.ts";
