import Component from "../../component.ts";
import Link from "../../shared/link.ts";
import Note from "../../shared/note.ts";
import Boxes from "../../shared/boxes.ts";
import { lang } from "../../shared/lang.ts";
import * as samples from "./segments.samples.ts";

export default class Segments extends Component {
  render(): string {
    return `
<article id="page-segments">
  <h2>Segments</h2>
  <section class="text-block">
    <p>
      The ${new Link("reinsertions")} algorithm makes positions longer each time it is used. But most of the time items are just
      <b>stacked</b> at the start or the end of a list, and that shouldn't make positions longer.
    </p>
    <p>
      So a Staquia position is divided into two <span class="teal">segments</span>, one for each job. It looks like
      <span class="n">nnnnn</span><span class="z">z…</span>: the first <code>ln</code> characters are the segment
      <span class="n">N</span> and the rest is the segment <span class="z">Z</span>.
    </p>
  </section>
  ${samples.segmentsShape()}
  <section class="text-block">
    <h3>Segment <span class="n">N</span></h3>
    <p>
      The segment <span class="n">N</span> has a <b>fixed length</b> (<code>ln</code>, <code>5</code> by default) and works like a
      short integer. Stacking an item after another one is just adding <code>1</code>, and stacking it before is subtracting
      <code>1</code>, so the position never gets longer.
    </p>
    <p>
      For instance, <code>1</code> in this system is <span class="teal">a</span>. Moving forward one position from
      <span class="teal">d</span> looks like this:
    </p>
    ${new Boxes("showcase", ["d", { symbol: "+" }, ["a", "number"], { symbol: "=" }, "e"])}
    <p>And moving backwards is subtracting <code>1</code>:</p>
    ${new Boxes("showcase", ["d", { symbol: "-" }, ["a", "number"], { symbol: "=" }, "c"])}
    <p>With unicode values it would look like this:</p>
  </section>
  ${samples.segmentNArithmetic()}
  <section class="text-block">
    <p>Staquia does the same over the whole segment, carrying to the next digit when needed:</p>
  </section>
  ${samples.segmentNStaquia()}
  <section class="text-block">
    <p>
      Since <span class="n">N</span> has a fixed length, it has a last value (<span class="teal">zzzzz</span>) and a first one
      (<span class="teal">!!!!!</span>). Stacking past them fails with an
      ${lang(`<code class="ichor">OverflowError</code>`, { rust: `<code class="ichor">PositionError::EdgeReached</code>`, python: `<code class="ichor">SystemOverflowError</code>`, csharp: `<code class="ichor">SystemOverflowError</code>`, java: `<code class="ichor">SystemOverflowError</code>`, swift: `<code class="ichor">PositionError.edgeReached</code>`, go: `<code class="ichor">ErrEdgeReached</code>` })}, see
      ${new Link("error-handling")}.
    </p>
    <p>
      When a shorter string is turned into a position with <code>forge</code>, <span class="n">N</span> is completed with zeroes
      <b>to the right</b>: <span class="teal">d</span> becomes <span class="teal">d!!!!</span>. As the ${new Link("reinsertions")}
      chapter showed, zeroes on the right keep the order of the strings.
    </p>
  </section>
  <section class="text-block">
    <h3>Segment <span class="z">Z</span></h3>
    <p>This is the segment where the <span class="teal">reinsertion algorithm</span> is used.</p>
    <p>
      Its length is <b>flexible</b>, up to <code>lz</code> digits (<code>20</code> by default). It grows when there is no room left
      between two positions, and shrinks when its trailing zeroes can be dropped.
    </p>
    <p>
      The <i>average weight</i> of two numbers is their sum divided by <code>2</code>, rounding upwards:
    </p>
    ${new Boxes("showcase", ["a", { symbol: "+" }, "z", { symbol: "/" }, ["2", "number"], { symbol: "=" }, "n"])}
    <p>With unicode values:</p>
  </section>
  ${samples.segmentZAverage()}
  <section class="text-block">
    <p>
      In Staquia the function that finds a position between two others is <code>core</code>. When <span class="n">N</span> still
      has room between them it is used first, and only adjacent positions need <span class="z">Z</span>:
    </p>
  </section>
  ${samples.segmentZCore()}
  <section class="text-block">
    <h3>Summary</h3>
    <p>
      <span class="n">N</span> stacks items fast and without growing, <span class="z">Z</span> makes room for the reinsertions.
      The next chapter, ${new Link("noise")}, adds random digits to <span class="z">Z</span> so two people moving an item into the
      same gap at the same moment don't get the same position. Then ${new Link("maths")} shows how to choose and measure the best
      ${new Link("number-system")} for your needs.
    </p>
  </section>
  ${new Note(`
    The default <span class="teal">Staquia</span> ${new Link("number-system")} uses:
    <ul>
      <li><code>5</code> digits for the segment <span class="n">N</span></li>
      <li>Up to <code>20</code> digits for the segment <span class="z">Z</span></li>
    </ul>`)}
</article>`;
  }
}
