import CodeBlock from "../../shared/code-block.ts";

/** The code samples of the Drag and Drop page, in every code language. */

/** "drag-and-drop-sortable": SortableJS in the page, the server side of a drop from any client in the other languages. */
export const sortable = () =>
  new CodeBlock("drag-and-drop-sortable", "javascript", `
    import Sortable from "sortablejs";
    import Staquia, { LexicalList } from "staquia";

    // rows: SELECT * FROM tasks ORDER BY position
    const list = new LexicalList(Staquia.ascii());
    list.set(rows).expect("rows sorted by position");

    const element = document.querySelector("#tasks");

    // Puts the elements back in the order of the list, to undo a drop that can't be saved
    const restore = () => {
      const items = list.toArray();
      if (!items.ok) return;
      // append moves each element to the end, so they end in the list order (unknown elements stay first)
      for (const item of items.value) {
        const child = element.querySelector(\`[data-id="\${item.id}"]\`);
        if (child) element.append(child);
      }
    };

    Sortable.create(element, {
      onEnd({ item, oldIndex, newIndex }) {
        // Dropped where it was: nothing moved, nothing to save
        if (oldIndex === newIndex) return;

        const before = item.previousElementSibling;
        const after = item.nextElementSibling;

        const id = Number.parseInt(item.dataset.id);
        const previous = before ? Number.parseInt(before.dataset.id) : undefined; // undefined at the top
        const next = after ? Number.parseInt(after.dataset.id) : undefined; // undefined at the bottom

        // An element without a valid data-id cancels the move
        if (Number.isNaN(id) || Number.isNaN(previous) || Number.isNaN(next)) return restore();

        let moved = list.move(id, previous, next);
        if (!moved.ok && moved.error.type === "position") {
          // The gap is full (rare): space the positions around it again, save them, and retry
          const repaired = list.repair(previous ?? next);
          if (repaired.ok) saveAll(repaired.value);
          moved = list.move(id, previous, next);
        }
        if (moved.ok) save(moved.value); // One row: UPDATE tasks SET position = ... WHERE id = ...
        else restore(); // SortableJS already moved it on screen: put it back
      },
    });
  `, { rust: `
    // The client (a web page or an app) sends { id, previous, next } after a drop,
    // and the server keeps the list and saves the position
    use staquia::{LexicalError, LexicalList};

    fn on_drop(
        list: &mut LexicalList<Task>,
        id: u32,
        previous: Option<u32>,
        next: Option<u32>,
    ) -> Result<(), staquia::Error<u32>> {
        match list.move_to(&id, previous.as_ref(), next.as_ref()) {
            Ok(moved) => save(moved.value()), // One row: UPDATE tasks SET position = $1 WHERE id = $2
            Err(LexicalError::Position(_)) => {
                // The gap is full (rare): space the positions around it again, save them, and retry
                for item in list.repair(&previous.or(next).unwrap_or(id))? {
                    save(item.value());
                }
                save(list.move_to(&id, previous.as_ref(), next.as_ref())?.value());
            }
            Err(error) => return Err(error.into()),
        }
        Ok(())
    }
  `, python: `
    # The client (a web page or an app) sends { id, previous, next } after a drop,
    # and the server keeps the list and saves the position
    from staquia import Err, LexicalList, Ok


    def on_drop(items: LexicalList[Task], item_id: int, previous: int | None, next_id: int | None) -> None:
        match items.move(item_id, after=previous, before=next_id):
            case Ok(moved):
                save(moved.value)  # One row: UPDATE tasks SET position = %s WHERE id = %s
            case Err(error) if error.kind == "position":
                # The gap is full (rare): space the positions around it again, save them, and retry
                repaired = items.repair(previous if previous is not None else next_id)
                if isinstance(repaired, Ok):
                    for item in repaired.value:
                        save(item.value)
                moved = items.move(item_id, after=previous, before=next_id)
                if isinstance(moved, Ok):
                    save(moved.value.value)
            case Err(error):
                reject_drop(error)  # The client puts the item back, for example when another user deleted it
  `, csharp: `
    // The client (a web page or an app) sends { id, previous, next } after a drop,
    // and the server keeps the list and saves the position (an ASP.NET Core minimal API)
    app.MapPost("/tasks/{id}/move", (int id, Drop drop) =>
    {
        var moved = list.MoveTo(id, drop.Previous, drop.Next); // Move, MoveAfter or MoveBefore, by the neighbors
        if (moved.IsErr && moved.Error.Kind == LexicalErrorKind.Position)
        {
            // The gap is full (rare): space the positions around it again, save them, and retry
            if (list.Repair(drop.Previous ?? drop.Next!.Value).TryGetValue(out var repaired, out _))
                SaveAll(repaired.Select(item => item.Value));
            moved = list.MoveTo(id, drop.Previous, drop.Next);
        }
        // One row: UPDATE tasks SET position = @position WHERE id = @id
        return moved.TryGetValue(out var item, out var error)
            ? Results.Ok(Save(item.Value))
            : Results.Conflict(error.Message); // The client puts the item back, for example when another user deleted it
    });

    public sealed record Drop(int? Previous, int? Next);
  `, java: `
    // The client (a web page or an app) sends { id, previous, next } after a drop,
    // and the server keeps the list and saves the position (a Spring MVC controller)
    record Drop(Integer previous, Integer next) {}

    @PostMapping("/tasks/{id}/move")
    ResponseEntity<?> move(@PathVariable int id, @RequestBody Drop drop) {
        var moved = list.move(id, drop.previous(), drop.next());
        if (moved.isErr() && moved.error().kind() == LexicalError.Kind.POSITION) {
            // The gap is full (rare): space the positions around it again, save them, and retry
            var repaired = list.repair(drop.previous() != null ? drop.previous() : drop.next());
            if (repaired.isOk()) repaired.value().forEach(item -> save(item.value()));
            moved = list.move(id, drop.previous(), drop.next());
        }
        // One row: UPDATE tasks SET position = ? WHERE id = ?
        return moved.isOk()
            ? ResponseEntity.ok(save(moved.value().value()))
            : ResponseEntity.status(409).body(moved.error().message()); // The client puts the item back
    }
  `, swift: `
    // The client (a web page or an app) sends { id, previous, next } after a drop,
    // and the server keeps the list and saves the position (a Vapor route)
    struct Drop: Content {
        let previous: Int?
        let next: Int?
    }

    app.post("tasks", ":id", "move") { request async throws -> HTTPStatus in
        let id = try request.parameters.require("id", as: Int.self)
        let drop = try request.content.decode(Drop.self)
        do throws(LexicalError<Int>) {
            let moved = try list.move(id, after: drop.previous, before: drop.next)
            save(moved.value) // One row: UPDATE tasks SET position = $1 WHERE id = $2
        } catch .position(_) {
            // The gap is full (rare): space the positions around it again, save them, and retry
            saveAll(try list.repair(drop.previous ?? drop.next!).map(\\.value))
            save(try list.move(id, after: drop.previous, before: drop.next).value)
        } catch {
            throw Abort(.conflict, reason: error.description) // The client puts the item back
        }
        return .ok
    }
  `, go: `
    // The client (a web page or an app) sends { id, previous, next } after a drop,
    // and the server keeps the list and saves the position (a net/http handler)
    type Drop struct {
    	Previous *int \`json:"previous"\`
    	Next     *int \`json:"next"\`
    }

    http.HandleFunc("POST /tasks/{id}/move", func(w http.ResponseWriter, r *http.Request) {
    	id, _ := strconv.Atoi(r.PathValue("id"))
    	var drop Drop
    	if err := json.NewDecoder(r.Body).Decode(&drop); err != nil {
    		http.Error(w, err.Error(), http.StatusBadRequest)
    		return
    	}
    	moved, err := list.MoveTo(id, drop.Previous, drop.Next) // Move, MoveAfter or MoveBefore, by the neighbors
    	var full *staquia.PositionError
    	if errors.As(err, &full) {
    		// The gap is full (rare): space the positions around it again, save them, and retry
    		anchor := drop.Next
    		if drop.Previous != nil {
    			anchor = drop.Previous
    		}
    		if repaired, err := list.Repair(*anchor); err == nil {
    			saveAll(repaired)
    		}
    		moved, err = list.MoveTo(id, drop.Previous, drop.Next)
    	}
    	if err != nil {
    		http.Error(w, err.Error(), http.StatusConflict) // The client puts the item back
    		return
    	}
    	save(moved.Value) // One row: UPDATE tasks SET position = $1 WHERE id = $2
    })
  ` });
