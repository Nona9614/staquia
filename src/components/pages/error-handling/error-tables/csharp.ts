import Link from "../../../shared/link.ts";

/** The errors of the C# library: what returns them and what they mean. */
export const csharpErrors = () => `<p>Each kind of failure is its own record, returned inside the <code>Err</code>:</p>
    <div class="table__container">
      <table class="table">
        <thead>
          <tr><th>Error</th><th>Returned by</th><th>Meaning</th></tr>
        </thead>
        <tbody>
          <tr>
            <td><code class="warn">ThresholdReachedError</code></td>
            <td>Position functions</td>
            <td>The position is valid but long, <code>error.Position</code> contains it. Space the positions again soon.</td>
          </tr>
          <tr>
            <td><code class="warn">CollisionRiskError</code></td>
            <td>Position functions</td>
            <td>
              The position is valid but the random digits of the ${new Link("noise")} didn't fit whole: <code>error.Position</code>
              contains it and <code>error.Random</code> how many fit. It is more likely to collide, space the positions again soon.
            </td>
          </tr>
          <tr>
            <td><code class="ichor">SystemOverflowError</code></td>
            <td>Position functions</td>
            <td>
              There is no valid position, <code>error.Position</code> contains the one that failed (<code>error.Length</code> digits
              long, above <code>error.Limit</code>), or <span class="n">N</span> is already its last or first value
              (<code>error.Direction</code>).
            </td>
          </tr>
          <tr>
            <td><code class="ichor">SystemMismatchError</code></td>
            <td><code>Next</code>, <code>Previous</code>, <code>Core</code></td>
            <td>The position was created by a system with a different configuration.</td>
          </tr>
          <tr>
            <td><code class="ichor">InvalidCharacterError</code></td>
            <td><code>Forge</code></td>
            <td>The string has a character that is not a digit of the system, <code>error.Index</code> tells which one.</td>
          </tr>
          <tr>
            <td><code class="ichor">CreateError</code></td>
            <td><code>Staquia.Create</code></td>
            <td>Inside the <code>CreateException</code> that <code>Create</code> throws (an <code>ArgumentException</code>), or from <code>TryCreate</code>: the configuration of the system is not valid, <code>error.Kind</code> tells which rule it breaks.</td>
          </tr>
          <tr>
            <td><code class="ichor">LexicalError</code></td>
            <td><code>LexicalList</code></td>
            <td>An operation over a list failed, <code>error.Kind</code> tells the reason.</td>
          </tr>
        </tbody>
      </table>
    </div>
    <p>
      They all derive from the record <code>StaquiaError</code> (the position errors also from <code>PositionError</code>, whose
      <code>IsWarning</code> tells the two that still carry a valid position), so a <code>switch</code> matches the ones you handle:
    </p>`;
