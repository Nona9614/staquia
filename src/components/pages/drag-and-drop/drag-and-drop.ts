import Component from "../../component.ts";
import CodeBlock from "../../shared/code-block.ts";
import Link from "../../shared/link.ts";
import Note from "../../shared/note.ts";
import { lang, only } from "../../shared/lang.ts";
import { example, stackblitz } from "../../../data/stackblitz.ts";
import StaquiaList from "../../shared/staquia-list.ts";
import * as samples from "./drag-and-drop.samples.ts";
import * as recipes from "./drag-and-drop.recipes.ts";

/** The opening of the drop for the server languages: any client sends the neighbors, the server moves and saves. */
const onServer = (move: string) => `<h3>On the server</h3>
    <p>
      Whatever shows the list, a web page or a mobile app, a drop ends with the same three ids: the moved item and its new
      previous and next items (none at the top or the bottom). The client sends <code>{ id, previous, next }</code>, and the
      server passes them to ${move} and saves the one row it returns:
    </p>`;

/** Keyboard sorting works the same in every toolkit, so every language lists it. */
const keyboard = `<li>
        <b>Keyboard sorting</b> (move up or down): moving up puts the item between the item two places up and the item one place
        up; moving down, between the item one place down and the item two places down.
      </li>`;

/** "Other libraries" outside JavaScript: the desktop toolkits of the language, web front ends, keyboard sorting. */
const otherToolkits = (toolkits: string) => `<p>
      A desktop toolkit (${toolkits}) or a web front end reports a drop like the list controls above: two indexes (use the
      recipe from indexes), or the item dropped onto and the side, which give the neighbors. The JavaScript view of this page
      lists the web libraries.
    </p>
    <ul>
      ${keyboard}
    </ul>`;

export default class DragAndDrop extends Component {
  render(): string {
    return `
<article id="page-drag-and-drop">
  <h2>Drag and Drop</h2>
  <section class="text-block">
    <p>
      A sortable list needs one thing from Staquia after a drop: the item's <b>new neighbors</b>. The library gives the
      moved item its new position, and that item is the <b>only row to save</b>. Try it, every drop writes one row:
    </p>
  </section>
  ${new StaquiaList({ caption: "Rows written by your drops" })}
  <section class="text-block">
    ${lang(`<h3>With SortableJS</h3>
    <p>
      <a href="https://sortablejs.github.io/Sortable/">SortableJS</a> moves the element in the page and calls <code>onEnd</code>.
      The neighbors of the moved element are its new previous and next items: pass their ids to <code>list.move</code>.
      Each item carries its id in a <code>data-id</code> attribute:
    </p>`, {
      rust: onServer("<code>list.move_to</code>"),
      python: onServer("<code>items.move</code>"),
      csharp: onServer("<code>list.MoveTo</code>"),
      java: onServer("<code>list.move</code>"),
      swift: onServer("<code>list.move</code>"),
      go: onServer("<code>list.MoveTo</code>"),
    }, "div")}
    ${only("javascript", `<p>The whole example runs in StackBlitz: ${example(stackblitz.dragAndDrop, "open the drag and drop example")}.</p>`)}
  </section>
  ${only("javascript", `${new CodeBlock("drag-and-drop-html", "html", `
    <ul id="tasks">
      <li data-id="1">Milk</li>
      <li data-id="2">Meat</li>
      <li data-id="3">Bread</li>
    </ul>
  `)}`)}
  ${samples.sortable()}
  <section class="text-block">
    <h3>From indexes</h3>
    <p>
      Most libraries report a drop as two indexes: where the item was, and where it is now. Take the item out of the order and
      the neighbors are the items around the new index:
    </p>
  </section>
  ${recipes.indexes()}
  <section class="text-block">
    <h3>In apps</h3>
    ${lang(`<p>
      In a desktop or mobile app the list control reorders the rows itself: read the new neighbors when the move ends, like with
      SortableJS. The apps for iOS (Swift), Android (Java) and .NET (C#) have their own samples in those languages.
    </p>`, {
      rust: `<p>The list lives in the app's interface: when a drop ends, send <code>{ id, previous, next }</code> to the code above, or read the indexes and use the recipe from indexes.</p>`,
      python: `<p>The list lives in the app's interface: when a drop ends, send <code>{ id, previous, next }</code> to the code above, or read the indexes and use the recipe from indexes.</p>`,
      go: `<p>The list lives in the app's interface: when a drop ends, send <code>{ id, previous, next }</code> to the code above, or read the indexes and use the recipe from indexes.</p>`,
      swift: `<p>
        A SwiftUI <code>List</code> reorders rows with <a href="https://developer.apple.com/documentation/swiftui/dynamicviewcontent/onmove(perform:)"><code>onMove</code></a>.
        Its destination counts the moved row too, so convert it before using the recipe above (UIKit's
        <code>tableView(_:moveRowAt:to:)</code> already gives the final index):
      </p>`,
      java: `<p>
        On Android, a <code>RecyclerView</code> reorders rows with
        <a href="https://developer.android.com/reference/androidx/recyclerview/widget/ItemTouchHelper"><code>ItemTouchHelper</code></a>.
        Save once, when the finger lets go:
      </p>`,
      csharp: `<p>
        In .NET MAUI and WPF the list shows an <code>ObservableCollection</code>. When the control (or your drop handler) calls
        <a href="https://learn.microsoft.com/en-us/dotnet/api/system.collections.objectmodel.observablecollection-1.move"><code>Move</code></a>,
        <code>CollectionChanged</code> reports <code>OldStartingIndex</code> and <code>NewStartingIndex</code>: the two indexes of the
        recipe above. A control that removes and adds the item instead gives the same two indexes in two events.
      </p>`,
    }, "div")}
  </section>
  ${only("swift", `${recipes.swiftui()}`)}
  ${only("java", `${recipes.android()}`)}
  <section class="text-block">
    <h3>Other libraries</h3>
    ${lang(`<p>
      Any drag and drop library works the same way: find the moved item and its new neighbors, then move it in the list.
    </p>
    <ul>
      <li>
        <b><a href="https://dndkit.com/">dnd-kit</a> (React):</b> in <code>onDragEnd</code>, apply <code>arrayMove</code> to your
        array and read the items before and after the moved one in the new array.
      </li>
      <li>
        <b><a href="https://material.angular.dev/cdk/drag-drop/overview">Angular CDK</a>:</b> <code>cdkDropListDropped</code> gives
        <code>previousIndex</code> and <code>currentIndex</code>, the recipe from indexes.
      </li>
      <li>
        <b><a href="https://github.com/Alfred-Skyblue/vue-draggable-plus">vue-draggable-plus</a> (Vue):</b> built on SortableJS, its
        <code>onEnd</code> gives <code>oldIndex</code> and <code>newIndex</code>.
      </li>
      <li>
        <b><a href="https://github.com/isaacHagoel/svelte-dnd-action">svelte-dnd-action</a> (Svelte):</b> <code>finalize</code> gives
        the new array: find the moved item there and read the items around it.
      </li>
      <li>
        <b><a href="https://github.com/atlassian/pragmatic-drag-and-drop">Pragmatic drag and drop</a>:</b> <code>onDrop</code> gives
        the item dropped onto and its closest edge, like the HTML API below.
      </li>
      <li>
        <b>The HTML drag and drop API:</b> on <code>drop</code>, the item you drop onto and the side you drop it on (before or after)
        give the neighbors.
      </li>
      ${keyboard}
    </ul>`, {
      rust: otherToolkits("egui, Iced or Slint"),
      python: otherToolkits("Qt for Python or Tkinter"),
      csharp: otherToolkits("WinUI or Avalonia"),
      java: otherToolkits("Swing, JavaFX or Jetpack Compose"),
      swift: otherToolkits("AppKit"),
      go: otherToolkits("Fyne or Gio"),
    }, "div")}
  </section>
  <section class="text-block">
    <h3>Several lists</h3>
    <p>
      In a board with columns, keep one list per column. When a card goes to another column, take it out of the old list
      (${lang("<code>delete</code>", { rust: "<code>delete</code>", python: "<code>remove</code>", csharp: "<code>Remove</code>", java: "<code>remove</code>", swift: "<code>remove(id:)</code>", go: "<code>Remove</code>" })}), add it to the
      new one (${lang("<code>push</code>", { rust: "<code>push</code>", python: "<code>append</code>", csharp: "<code>AddLast</code>", java: "<code>addLast</code>", swift: "<code>append</code>", go: "<code>Append</code>" })}) and move it between its new neighbors. Its row
      still changes once: <b>the column and the position in one update</b>. In an empty column, adding it already gives its
      position.
    </p>
  </section>
  <section class="text-block">
    ${new Note(`
      <b>Show the move right away.</b> The new position is known before anything is saved, so ${lang("the page", { rust: "the client", python: "the client", csharp: "the app", java: "the app", swift: "the app", go: "the client" })} can show the new order at
      once and save the one row in the background. If saving fails, load the rows again: ${lang("<code>set</code>", { csharp: "<code>Load</code>", java: "<code>load</code>", go: "<code>Set</code>" })} rebuilds the list from
      the database order.
    `)}
    <p>
      Saving the position, concurrent users and restoring deleted items are explained in the ${new Link("database")} chapter.
    </p>
  </section>
</article>`;
  }
}
