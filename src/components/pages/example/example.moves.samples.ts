// The samples of the example that change the list: adding, moving and repairing.
import CodeBlock from "../../shared/code-block.ts";

/** The code sample "example-add", in every code language. */
export const exampleAdd = () =>
  new CodeBlock("example-add", "javascript", `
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
  `, swift: `
    let bread = MarketItem(id: 14, text: "Bread", emoji: "🍞")
    let added = try list.append(bread)
    save(added.value) // A copy of bread with its position set
  `, go: `
    bread := MarketItem{ID: 14, Text: "Bread", Emoji: "🍞"}
    if added, err := list.Append(bread); err == nil {
    	save(added.Value) // A copy of bread with its position set
    }
  ` });

/** The code sample "example-move", in every code language. */
export const exampleMove = () =>
  new CodeBlock("example-move", "javascript", `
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
  `, swift: `
    func onDrop(_ id: Int, after previous: Int?, before next: Int?) {
        do {
            let moved = try list.move(id, after: previous, before: next)
            save(moved.value) // The only item that changed
        } catch {
            print(error)
        }
    }
  `, go: `
    // move picks Move, MoveAfter or MoveBefore by the neighbors of the drop
    func move(id int, previous, next *int) (staquia.LexicalItem[int, MarketItem], error) {
    	switch {
    	case previous != nil && next != nil:
    		return list.Move(id, *previous, *next)
    	case previous != nil:
    		return list.MoveAfter(id, *previous) // After the last item: to the end
    	case next != nil:
    		return list.MoveBefore(id, *next) // Before the first item: to the start
    	}
    	return staquia.LexicalItem[int, MarketItem]{}, errors.New("a drop always has a neighbor")
    }

    func onDrop(id int, previous, next *int) error {
    	moved, err := move(id, previous, next)
    	if err != nil {
    		return err
    	}
    	save(moved.Value) // The only item that changed
    	return nil
    }
  ` });

/** The code sample "example-rebalance", in every code language. */
export const exampleRebalance = () =>
  new CodeBlock("example-rebalance", "javascript", `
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
  `, swift: `
    func onDrop(_ id: Int, after previous: Int?, before next: Int?) throws {
        do throws(LexicalError<Int>) {
            save(try list.move(id, after: previous, before: next).value) // The only item that changed
        } catch .position(_) {
            // Keep the order and space the positions around the gap again
            saveAll(try list.repair(previous ?? next!).map(\\.value))
            save(try list.move(id, after: previous, before: next).value)
        } catch {
            show(error.description) // For example an item another user deleted
        }
    }
  `, go: `
    func onDrop(id int, previous, next *int) error {
    	moved, err := move(id, previous, next) // Move, MoveAfter or MoveBefore, as above
    	var full *staquia.PositionError
    	if errors.As(err, &full) {
    		// Keep the order and space the positions around the gap again
    		anchor := next
    		if previous != nil {
    			anchor = previous
    		}
    		if repaired, err := list.Repair(*anchor); err == nil {
    			saveAll(repaired)
    		}
    		moved, err = move(id, previous, next)
    	}
    	if err != nil {
    		return err // For example an item another user deleted
    	}
    	save(moved.Value) // The only item that changed
    	return nil
    }
  ` });
