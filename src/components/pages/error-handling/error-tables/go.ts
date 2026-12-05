import Link from "../../../shared/link.ts";

/** The errors of the Go library: what returns them and what they mean. */
export const goErrors = () => `<p>Each function returns an <code>error</code>: a <code>*PositionError</code>, a <code>*LexicalError[ID]</code> or a <code>*CreateError</code> whose <code>Kind</code> is the kind of failure:</p>
    <div class="table__container">
      <table class="table">
        <thead>
          <tr><th>Error</th><th>Returned by</th><th>Meaning</th></tr>
        </thead>
        <tbody>
          <tr>
            <td><code class="warn">ErrThresholdReached</code></td>
            <td>Position functions</td>
            <td>The position is valid but long, and it is returned <b>with</b> the error. Space the positions again soon.</td>
          </tr>
          <tr>
            <td><code class="warn">ErrCollisionRisk</code></td>
            <td>Position functions</td>
            <td>
              The position is valid but the random digits of the ${new Link("noise")} didn't fit whole (<code>Random</code> of them
              did), and it is returned with the error. It is more likely to collide, space the positions again soon.
            </td>
          </tr>
          <tr>
            <td><code class="ichor">ErrOverflow</code>, <code class="ichor">ErrEdgeReached</code></td>
            <td>Position functions</td>
            <td>
              There is no valid position: the one that failed is longer than the limit (<code>Length</code>, <code>Limit</code>), or
              <span class="n">N</span> is already its last or first value (<code>Direction</code>).
            </td>
          </tr>
          <tr>
            <td><code class="ichor">ErrSystemMismatch</code></td>
            <td><code>Next</code>, <code>Previous</code>, <code>Core</code></td>
            <td>The position was created by a system with a different configuration.</td>
          </tr>
          <tr>
            <td><code class="ichor">ErrInvalidCharacter</code></td>
            <td><code>Forge</code></td>
            <td>The string has a character that is not a digit of the system, <code>Index</code> tells which one.</td>
          </tr>
          <tr>
            <td><code class="ichor">*CreateError</code></td>
            <td><code>New</code>, <code>Create</code>, <code>FromCharacters</code></td>
            <td>The configuration of the system is not valid, <code>Kind</code> tells which rule it breaks.</td>
          </tr>
          <tr>
            <td><code class="ichor">*LexicalError[ID]</code></td>
            <td><code>LexicalList</code></td>
            <td>An operation over a list failed, <code>Kind</code> tells the reason; it wraps the <code>*PositionError</code> behind it.</td>
          </tr>
        </tbody>
      </table>
    </div>
    <p>
      <code>errors.Is</code> matches a kind with its sentinel and <code>errors.As</code> gives the details, through a list error too;
      <code>IsWarning()</code> tells the two that still carry a valid position:
    </p>`;
