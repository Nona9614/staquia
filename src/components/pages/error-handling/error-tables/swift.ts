import Link from "../../../shared/link.ts";

/** The errors of the Swift library: what returns them and what they mean. */
export const swiftErrors = () => `<p>Each function throws one error type, an enum whose cases are the kinds of failure:</p>
    <div class="table__container">
      <table class="table">
        <thead>
          <tr><th>Error</th><th>Thrown by</th><th>Meaning</th></tr>
        </thead>
        <tbody>
          <tr>
            <td><code class="warn">PositionError.thresholdReached</code></td>
            <td>Position functions</td>
            <td>The position is valid but long, <code>error.position</code> contains it. Space the positions again soon.</td>
          </tr>
          <tr>
            <td><code class="warn">PositionError.collisionRisk</code></td>
            <td>Position functions</td>
            <td>
              The position is valid but the random digits of the ${new Link("noise")} didn't fit whole: the case has the position and
              how many random digits fit. It is more likely to collide, space the positions again soon.
            </td>
          </tr>
          <tr>
            <td><code class="ichor">PositionError.overflow</code>, <code class="ichor">.edgeReached</code></td>
            <td>Position functions</td>
            <td>
              There is no valid position: the one that failed is longer than the limit (<code>length</code>, <code>limit</code>), or
              <span class="n">N</span> is already its last or first value (<code>direction</code>).
            </td>
          </tr>
          <tr>
            <td><code class="ichor">PositionError.systemMismatch</code></td>
            <td><code>next</code>, <code>previous</code>, <code>core</code></td>
            <td>The position was created by a system with a different configuration.</td>
          </tr>
          <tr>
            <td><code class="ichor">PositionError.invalidCharacter</code></td>
            <td><code>forge</code></td>
            <td>The string has a character that is not a digit of the system, and its <code>index</code>.</td>
          </tr>
          <tr>
            <td><code class="ichor">CreateError</code></td>
            <td>The initializers of <code>Staquia</code></td>
            <td>The configuration of the system is not valid, the case tells which rule it breaks.</td>
          </tr>
          <tr>
            <td><code class="ichor">LexicalError&lt;ID&gt;</code></td>
            <td><code>LexicalList</code></td>
            <td>An operation over a list failed, the case tells the reason (<code>.position</code> wraps a <code>PositionError</code>).</td>
          </tr>
        </tbody>
      </table>
    </div>
    <p>
      <code>error.isWarning</code> tells the two that still carry a valid position (<code>error.position</code>), and
      <code>do throws(PositionError)</code> with <code>catch .case</code> matches the ones you handle:
    </p>`;
