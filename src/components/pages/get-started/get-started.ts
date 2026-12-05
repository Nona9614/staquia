import Component from "../../component.ts";
import CodeBlock from "../../shared/code-block.ts";
import Link from "../../shared/link.ts";
import DocsButton from "../../shared/docs-button.ts";
import ApiButton from "../../shared/api-button.ts";
import StaquiaList from "../../shared/staquia-list.ts";
import { version } from "../../../data/app.ts";
import { languages } from "../../../data/languages.ts";
import { lang, only } from "../../shared/lang.ts";
import { CodeLanguage } from "../../../contract.ts";
import { example, stackblitz } from "../../../data/stackblitz.ts";
import * as samples from "./get-started.samples.ts";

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
    <p>The same library in ${CodeLanguage.values.length} languages, creating <b>the same positions</b> for the same operations:</p>
    <div class="table__container">
      <table class="table">
        <thead>
          <tr><th>Language</th><th>Version</th><th>Package</th><th>Source</th></tr>
        </thead>
        <tbody>
          ${CodeLanguage.values.map((language) => {
            const links = languages[language];
            const repository = links.repository ?? languages.javascript.repository!;
            const registry = links.package ? `<a href="${links.package}">${new URL(links.package).hostname.replace(/^www\./, "")}</a>` : "<i>not released</i>";
            return `<tr><td>${CodeLanguage.labels[language][0]}</td><td><code>${links.version}</code></td><td>${registry}</td><td><a href="${repository}">${new URL(repository).pathname.slice(1)}</a></td></tr>`;
          }).join("\n          ")}
        </tbody>
      </table>
    </div>
  </section>
  ${samples.installNpm()}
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
  ${only("swift", `
  <section class="text-block">
    <p>
      The package has <b>zero dependencies</b>, for <b>Swift 6</b> (strict concurrency) on Linux and every Apple platform, with
      typed throws. It creates <b>the same positions</b> as the JavaScript library, so an iOS app and a JavaScript server can
      share the same rows. <b>Not released yet</b>: the API can still change before its first version.
    </p>
  </section>`)}
  ${only("go", `
  <section class="text-block">
    <p>
      The module has <b>zero dependencies</b>, only the standard library, for <b>Go 1.23</b> or later. It creates
      <b>the same positions</b> as the JavaScript library, so a Go server and a JavaScript app can share the same rows.
      <b>Not released yet</b>: the API can still change before its first version.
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
      implements <code>Positioned</code>)`, swift: ` (your type conforms to <code>Positioned</code>)`, go: ` (it reads your
      struct through two functions)` })}:
    </p>
  </section>
  ${samples.quickStart()}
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
