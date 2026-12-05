import Component from "../../component.ts";
import CodeBlock from "../../shared/code-block.ts";
import Link from "../../shared/link.ts";
import DocsButton from "../../shared/docs-button.ts";
import ApiButton from "../../shared/api-button.ts";
import StaquiaList from "../../shared/staquia-list.ts";
import { version } from "../../../data/app.ts";
import { languages } from "../../../data/languages.ts";
import { lang, only } from "../../shared/lang.ts";
import { example, stackblitz } from "../../../data/stackblitz.ts";

export default class GetStarted extends Component {
  render(): string {
    return `
<article id="page-get-started">
  <h1>Reorder anything. <span class="azure">Save one row.</span></h1>
  <section class="text-block" style="text-align: center;">
    <p>
      <span class="azure">Staquia</span> gives every item of a list a short <span class="teal">position</span> string. Sort by it and
      you get the order back. Move an item and <b>only that item</b> changes, its neighbors are never touched.
    </p>
    <p>Try it: drag the items, add new ones, and compare the rows each approach would write.</p>
  </section>
  ${new StaquiaList()}
  <section class="text-block">
    <p>
      The text at the bottom of each item is its <b>position</b>. Sort the positions as plain strings and you get exactly the order you
      see. With an <i>integer index</i> column (<code>0, 1, 2…</code>) every item between the old and the new place must be rewritten,
      Staquia only rewrites the moved one.
    </p>
    <p>
      Why not floats, gaps like <code>1000, 2000…</code> or another library? See ${new Link("why-staquia")}. Storing it? See the
      ${new Link("database")} chapter.
    </p>
  </section>
  <section class="text-block">
    <h3>Install</h3>
  </section>
  ${new CodeBlock("install-npm", "bash", `
    # Install it with npm (or pnpm, yarn...)
    npm install staquia@${version}
  `, { rust: { language: "bash", code: `
    # Add the crate to Cargo.toml
    cargo add staquia@${languages.rust.version}
  ` }, python: { language: "bash", code: `
    # Install it with pip (or uv add, poetry add...)
    pip install staquia==${languages.python.version}
  ` }, csharp: { language: "bash", code: `
    # Add the package to your project (or Install-Package in Visual Studio)
    dotnet add package Staquia --version ${languages.csharp.version}
  ` }, java: { language: "xml", code: `
    <!-- pom.xml (Gradle: implementation("io.github.nona9614:staquia:${languages.java.version}")) -->
    <dependency>
      <groupId>io.github.nona9614</groupId>
      <artifactId>staquia</artifactId>
      <version>${languages.java.version}</version>
    </dependency>
  ` } })}
  ${only("javascript", `
  <section class="text-block">
    <p>The library has <b>zero dependencies</b> and is shipped as an <b>ES module</b>. In the browser you can also import it directly from a CDN:</p>
  </section>
  ${new CodeBlock("install-cdn", "html", `
    <script type="module">
      import Staquia, { LexicalList } from "https://cdn.jsdelivr.net/npm/staquia@${version}/+esm";
    </script>
  `)}`)}
  ${only("rust", `
  <section class="text-block">
    <p>
      The crate has <b>zero dependencies</b> and no <code>unsafe</code> code. It creates <b>the same positions</b> as the
      JavaScript library, so a Rust server and a JavaScript app can share the same rows.
    </p>
  </section>`)}
  ${only("csharp", `
  <section class="text-block">
    <p>
      The package has <b>zero dependencies</b>, for <code>netstandard2.0</code> (also .NET Framework 4.6.1 or later) and
      <code>net10.0</code>, with nullable annotations and SourceLink. It creates <b>the same positions</b> as the JavaScript
      library, so an ASP.NET server and a JavaScript app can share the same rows.
    </p>
  </section>`)}
  ${only("java", `
  <section class="text-block">
    <p>
      The library has <b>zero dependencies</b>, for <b>Java 17</b> or later (Spring Boot 3, Jakarta EE 10, Android), as the
      <code>nona.staquia</code> module with javadoc and sources. It creates <b>the same positions</b> as the JavaScript library,
      so a Spring server and a JavaScript app can share the same rows.
    </p>
  </section>`)}
  ${only("python", `
  <section class="text-block">
    <p>
      The package is <b>pure Python</b> with <b>zero dependencies</b>, fully typed, for Python 3.10 or later. It creates
      <b>the same positions</b> as the JavaScript library, so a Django or FastAPI server and a JavaScript app can share the same rows.
    </p>
  </section>`)}
  <section class="text-block">
    <h3>Quick start</h3>
    <p>
      Give each item a <span class="teal">position</span> and let a <code>LexicalList</code> keep them in sync${lang("", { rust: ` (your type
      implements the <code>Item</code> trait)`, csharp: ` (your class implements <code>IPositioned</code>)`, java: ` (your class
      implements <code>Positioned</code>)` })}:
    </p>
  </section>
  ${new CodeBlock("quick-start", "javascript", `
    import Staquia, { LexicalList } from "staquia";

    // Plain ASCII positions, ready for production (other presets in the Setup chapter)
    const system = Staquia.ascii();
    const list = new LexicalList(system);

    // Any object with an "id" and a "position" field
    const milk = { id: 1, text: "Milk", position: "" };
    const meat = { id: 2, text: "Meat", position: "" };
    const bread = { id: 3, text: "Bread", position: "" };

    // Every operation returns a Result: expect() what can only fail by a bug...
    list.push(milk).expect("a new id");
    list.push(meat).expect("a new id");
    list.push(bread).expect("a new id");

    // ...and handle what can fail, like a gap with no room left
    const moved = list.move(3, 1, 2);
    if (moved.ok) {
      // Only bread.position changed, save only that item
    } else {
      console.error(moved.error.message);
    }
  `, { rust: `
    use staquia::{Item, LexicalList, Position, Staquia};

    // Any type with an id and a position field
    struct Product {
        id: u32,
        text: String,
        position: String,
    }

    impl Item for Product {
        type Id = u32;
        fn id(&self) -> &u32 { &self.id }
        fn position(&self) -> &str { &self.position }
        fn set_position(&mut self, position: &Position) { self.position = position.to_string(); }
    }

    fn main() -> Result<(), staquia::Error<u32>> {
        // Plain ASCII positions, ready for production (other presets in the Setup chapter)
        let system = Staquia::ascii();
        let mut list = LexicalList::new(system);

        list.push(Product { id: 1, text: "Milk".into(), position: String::new() })?;
        list.push(Product { id: 2, text: "Meat".into(), position: String::new() })?;
        list.push(Product { id: 3, text: "Bread".into(), position: String::new() })?;

        // Move the bread between the milk and the meat
        let moved = list.move_to(&3, Some(&1), Some(&2))?;
        // Only the bread's position changed, save only that item
        println!("{}", moved.value().position);
        Ok(())
    }
  `, python: `
    from dataclasses import dataclass

    from staquia import Err, LexicalList, Ok, Staquia

    # Any object with an "id" and a "position" attribute: a dataclass, a Django or SQLAlchemy model...
    @dataclass
    class Product:
        id: int
        text: str
        position: str = ""

    # Plain ASCII positions, ready for production (other presets in the Setup chapter)
    system = Staquia.ascii()
    items = LexicalList(system)

    # Every operation returns a Result: an Ok with the value, or an Err with what failed
    for product in (Product(1, "Milk"), Product(2, "Meat"), Product(3, "Bread")):
        added = items.append(product)
        if not added.ok:
            print(added.error)  # For example a repeated id

    # Move the bread between the milk and the meat
    match items.move(3, after=1, before=2):
        case Ok(moved):
            # Only the bread's position changed, save only that item
            print(moved.value.position)
        case Err(error):
            print(error)  # For example a gap with no room left
  `, csharp: `
    using Nona.Staquia;

    // Plain ASCII positions, ready for production (other presets in the Setup chapter)
    var system = Staquia.Ascii();
    var items = new LexicalList<int, Product>(system);

    // Every operation returns a Result: TryGetValue gives the value, or what failed
    foreach (var (id, text) in new[] { (1, "Milk"), (2, "Meat"), (3, "Bread") })
    {
        if (!items.AddLast(new Product { Id = id, Text = text }).TryGetValue(out _, out var error))
            Console.WriteLine(error.Message); // For example a repeated id
    }

    // Move the bread between the milk and the meat
    if (items.Move(3, after: 1, before: 2).TryGetValue(out var moved, out var moveError))
        Console.WriteLine(moved.Value.Position); // Only the bread's position changed, save only that item
    else
        Console.WriteLine(moveError.Message); // For example a gap with no room left

    // Any class with an Id and a Position: implement IPositioned, or pass the functions that read them
    public sealed class Product : IPositioned<int>
    {
        public int Id { get; init; }
        public string Text { get; init; } = "";
        public string Position { get; set; } = "";
    }
  `, java: `
    import java.util.List;
    import nona.staquia.*;

    // Any class with an id and a position: implement Positioned (a JPA entity fits as it is), or pass functions
    public class Product implements Positioned<Integer> {
        private final int id;
        private final String text;
        private String position = "";

        public Product(int id, String text) { this.id = id; this.text = text; }

        public Integer getId() { return id; }
        public String getText() { return text; }
        public String getPosition() { return position; }
        public void setPosition(String position) { this.position = position; }
    }

    // Plain ASCII positions, ready for production (other presets in the Setup chapter)
    var system = Staquia.ascii();
    LexicalList<Integer, Product> items = LexicalList.of(system);

    // Every operation returns a Result: an Ok with the value, or an Err with what failed
    for (var product : List.of(new Product(1, "Milk"), new Product(2, "Meat"), new Product(3, "Bread"))) {
        var added = items.addLast(product);
        if (added.isErr()) System.out.println(added.error().message()); // For example a repeated id
    }

    // Move the bread between the milk and the meat
    var moved = items.move(3, 1, 2);
    if (moved.isOk()) System.out.println(moved.value().position()); // Only the bread's position changed, save only that item
    else System.out.println(moved.error().message()); // For example a gap with no room left
  ` })}
  ${only("javascript", `
  <section class="text-block">
    <p>
      <b>Try it in your browser</b>, nothing to install (StackBlitz):
      ${example(stackblitz.basics, "positions in five minutes")},
      ${example(stackblitz.dragAndDrop, "drag and drop saving one row per move")} and
      ${example(stackblitz.fullGap, "a full gap and its repair")}.
    </p>
  </section>`)}
  <section class="text-block">
    <p>
      To understand how it works, continue with the ${new Link("introduction")} chapter or open the ${new DocsButton()} from here.
      Tune the number system for your app with the ${new Link("setup", "Setup App")}, and for every class and function check the
      ${new ApiButton()} reference.
    </p>
  </section>
</article>`;
  }
}
