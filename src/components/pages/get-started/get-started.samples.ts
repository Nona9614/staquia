import CodeBlock from "../../shared/code-block.ts";
import { version } from "../../../data/app.ts";
import { languages } from "../../../data/languages.ts";

/** The code sample "install-npm", in every code language. */
export const installNpm = () =>
  new CodeBlock("install-npm", "bash", `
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
  ` }, swift: `
    // Package.swift: not released yet, so from the main branch (later: from: "${languages.swift.version}")
    dependencies: [
        .package(url: "https://github.com/Nona9614/staquia-swift.git", branch: "main"),
    ],
    targets: [
        .target(name: "App", dependencies: [.product(name: "Staquia", package: "staquia-swift")]),
    ]
  `, go: { language: "bash", code: `
    # Not released yet, so from the main branch (later: @v${languages.go.version})
    go get github.com/Nona9614/staquia-go@main
  ` } });

/** The code sample "quick-start", in every code language. */
export const quickStart = () =>
  new CodeBlock("quick-start", "javascript", `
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
        if isinstance(added, Err):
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
  `, swift: `
    import Staquia

    // Any type with an id and a position: conform it to Positioned (Identifiable with a var position)
    struct Product: Positioned {
        let id: Int
        var text: String
        var position = ""
    }

    // Plain ASCII positions, ready for production (other presets in the Setup chapter)
    var items = LexicalList<Product>(system: .ascii)

    // Every operation throws a typed error: catch what can fail, like a repeated id or a gap with no room left
    do {
        try items.append(Product(id: 1, text: "Milk"))
        try items.append(Product(id: 2, text: "Meat"))
        try items.append(Product(id: 3, text: "Bread"))

        // Move the bread between the milk and the meat
        let moved = try items.move(3, after: 1, before: 2)
        print(moved.value.position) // Only the bread's position changed, save only that item
    } catch {
        print(error)
    }
  `, go: `
    package main

    import (
    	"fmt"

    	"github.com/Nona9614/staquia-go"
    )

    // Any struct with an id and a position: the list reads them through two functions
    type Product struct {
    	ID       int
    	Text     string
    	Position string
    }

    func main() {
    	// Plain ASCII positions, ready for production (other presets in the Setup chapter)
    	items := staquia.NewList(staquia.ASCII(),
    		func(p *Product) int { return p.ID },
    		func(p *Product) *string { return &p.Position })

    	// Every operation returns an error: check what can fail, like a repeated id
    	for _, product := range []Product{{1, "Milk", ""}, {2, "Meat", ""}, {3, "Bread", ""}} {
    		if _, err := items.Append(product); err != nil {
    			fmt.Println(err)
    		}
    	}

    	// Move the bread between the milk and the meat
    	moved, err := items.Move(3, 1, 2)
    	if err != nil {
    		fmt.Println(err) // For example a gap with no room left
    		return
    	}
    	fmt.Println(moved.Value.Position) // Only the bread's position changed, save only that item
    }
  ` });
