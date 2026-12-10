import CodeBlock from "../../shared/code-block.ts";

/**
 * The recipes of the Drag and Drop page: the neighbors from the indexes a library reports, in every code language,
 * and the reorder events of native lists (SwiftUI, Android).
 */

/** "drag-and-drop-indexes": the new neighbors from the old and new index of the moved item. */
export const indexes = () =>
  new CodeBlock("drag-and-drop-indexes", "javascript", `
    // ids: the ids in the order before the drop. from, to: the indexes the library reports
    // (SortableJS oldIndex and newIndex, Angular CDK previousIndex and currentIndex...)
    function neighbors(ids, from, to) {
      const rest = ids.toSpliced(from, 1); // the order without the moved item
      return { previous: rest[to - 1], next: rest[to] }; // undefined at the top or the bottom
    }

    const { previous, next } = neighbors(ids, from, to);
    const moved = list.move(ids[from], previous, next);
  `, { rust: `
    // ids: the ids in the order before the drop. from, to: the indexes the toolkit reports
    fn neighbors<Id: Clone>(ids: &[Id], from: usize, to: usize) -> (Option<Id>, Option<Id>) {
        let mut rest = ids.to_vec();
        rest.remove(from); // the order without the moved item
        let previous = to.checked_sub(1).and_then(|i| rest.get(i).cloned());
        (previous, rest.get(to).cloned()) // None at the top or the bottom
    }

    let (previous, next) = neighbors(&ids, from, to);
    let moved = list.move_to(&ids[from], previous.as_ref(), next.as_ref());
  `, python: `
    # ids: the ids in the order before the drop. start, end: the indexes the toolkit reports
    def neighbors(ids: list[int], start: int, end: int) -> tuple[int | None, int | None]:
        rest = ids[:start] + ids[start + 1 :]  # the order without the moved item
        previous = rest[end - 1] if end > 0 else None  # None at the top
        next_id = rest[end] if end < len(rest) else None  # None at the bottom
        return previous, next_id


    previous, next_id = neighbors(ids, start, end)
    moved = items.move(ids[start], after=previous, before=next_id)
  `, csharp: `
    // ids: the ids in the order before the drop. from, to: the indexes the control reports
    // (ObservableCollection.Move raises CollectionChanged with OldStartingIndex and NewStartingIndex)
    static (int? Previous, int? Next) Neighbors(IReadOnlyList<int> ids, int from, int to)
    {
        var rest = ids.Where((_, index) => index != from).ToList(); // the order without the moved item
        int? previous = to > 0 ? rest[to - 1] : null; // null at the top
        int? next = to < rest.Count ? rest[to] : null; // null at the bottom
        return (previous, next);
    }

    var (previous, next) = Neighbors(ids, from, to);
    var moved = list.MoveTo(ids[from], previous, next);
  `, java: `
    // ids: the ids in the order before the drop. from, to: the indexes the toolkit reports
    record Neighbors(Integer previous, Integer next) {}

    static Neighbors neighbors(List<Integer> ids, int from, int to) {
        var rest = new ArrayList<>(ids);
        rest.remove(from); // the order without the moved item (remove by index)
        Integer previous = to > 0 ? rest.get(to - 1) : null; // null at the top
        Integer next = to < rest.size() ? rest.get(to) : null; // null at the bottom
        return new Neighbors(previous, next);
    }

    var drop = neighbors(ids, from, to);
    var moved = list.move(ids.get(from), drop.previous(), drop.next());
  `, swift: `
    // ids: the ids in the order before the drop. from, to: the indexes the toolkit reports
    // (SwiftUI's onMove counts differently: see below)
    func neighbors<ID>(_ ids: [ID], from: Int, to: Int) -> (previous: ID?, next: ID?) {
        var rest = ids
        rest.remove(at: from) // the order without the moved item
        return (to > 0 ? rest[to - 1] : nil, to < rest.count ? rest[to] : nil) // nil at the top or the bottom
    }

    let (previous, next) = neighbors(ids, from: from, to: to)
    let moved = try list.move(ids[from], after: previous, before: next)
  `, go: `
    // ids: the ids in the order before the drop. from, to: the indexes the toolkit reports
    func neighbors(ids []int, from, to int) (previous, next *int) {
    	rest := slices.Delete(slices.Clone(ids), from, from+1) // the order without the moved item
    	if to > 0 {
    		previous = &rest[to-1] // nil at the top
    	}
    	if to < len(rest) {
    		next = &rest[to] // nil at the bottom
    	}
    	return previous, next
    }

    previous, next := neighbors(ids, from, to)
    moved, err := list.MoveTo(ids[from], previous, next)
  ` });

/** "drag-and-drop-swiftui": a SwiftUI list that saves one row per move. */
export const swiftui = () =>
  new CodeBlock("drag-and-drop-swiftui", "swift", `
    // SwiftUI: \`destination\` is where the item goes in the order *before* the move,
    // so moving down counts the item itself: one less in the order without it
    List {
        ForEach(tasks) { task in
            Text(task.title)
        }
        .onMove { source, destination in
            guard let from = source.first else { return }
            let to = destination > from ? destination - 1 : destination
            if from == to { return } // Dropped where it was: nothing to save
            let (previous, next) = neighbors(tasks.map(\\.id), from: from, to: to)
            do {
                let moved = try list.move(tasks[from].id, after: previous, before: next)
                tasks.move(fromOffsets: source, toOffset: destination)
                save(moved.value) // One row: UPDATE tasks SET position = ? WHERE id = ?
            } catch {
                print(error) // Not moved: the list on screen keeps its order
            }
        }
    }
  `);

/** "drag-and-drop-android": a RecyclerView whose drag ends with one row to save. */
export const android = () =>
  new CodeBlock("drag-and-drop-android", "java", `
    // Android: ItemTouchHelper swaps rows while the finger moves, and clearView runs when it lets go.
    // The rows on screen are then in the new order: read the neighbors of the moved row there.
    var helper = new ItemTouchHelper(new ItemTouchHelper.SimpleCallback(ItemTouchHelper.UP | ItemTouchHelper.DOWN, 0) {
        private boolean dragged;

        @Override
        public boolean onMove(RecyclerView view, RecyclerView.ViewHolder from, RecyclerView.ViewHolder to) {
            int start = from.getBindingAdapterPosition();
            int end = to.getBindingAdapterPosition();
            Collections.swap(rows, start, end);
            adapter.notifyItemMoved(start, end);
            dragged = true;
            return true;
        }

        @Override
        public void onSwiped(RecyclerView.ViewHolder holder, int direction) {}

        @Override
        public void clearView(RecyclerView view, RecyclerView.ViewHolder holder) {
            super.clearView(view, holder);
            if (!dragged) return; // Dropped where it was: nothing to save
            dragged = false;
            int at = holder.getBindingAdapterPosition();
            Integer previous = at > 0 ? rows.get(at - 1).id() : null; // null at the top
            Integer next = at < rows.size() - 1 ? rows.get(at + 1).id() : null; // null at the bottom
            var moved = list.move(rows.get(at).id(), previous, next);
            if (moved.isOk()) save(moved.value().value()); // One row: UPDATE tasks SET position = ? WHERE id = ?
            else reload(); // Not saved: show the order of the list again
        }
    });
    helper.attachToRecyclerView(recyclerView);
  `);
