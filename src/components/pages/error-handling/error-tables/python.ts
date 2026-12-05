import Link from "../../../shared/link.ts";

/** The errors of the Python library: what returns them and what they mean. */
export const pythonErrors = () => `<p>Each kind of failure has its own exception class, returned inside the <code>Err</code>:</p>
    <div class="table__container">
      <table class="table">
        <thead>
          <tr><th>Error</th><th>Returned by</th><th>Meaning</th></tr>
        </thead>
        <tbody>
          <tr>
            <td><code class="warn">ThresholdReachedError</code></td>
            <td>Position functions</td>
            <td>The position is valid but long, <code>error.position</code> contains it. Space the positions again soon.</td>
          </tr>
          <tr>
            <td><code class="warn">CollisionRiskError</code></td>
            <td>Position functions</td>
            <td>
              The position is valid but the random digits of the ${new Link("noise")} didn't fit whole: <code>error.position</code>
              contains it and <code>error.random</code> how many fit. It is more likely to collide, space the positions again soon.
            </td>
          </tr>
          <tr>
            <td><code class="ichor">SystemOverflowError</code></td>
            <td>Position functions</td>
            <td>
              There is no valid position, <code>error.position</code> contains the one that failed (<code>error.length</code> digits
              long, above <code>error.limit</code>), or <span class="n">N</span> is already its last or first value
              (<code>error.direction</code>).
            </td>
          </tr>
          <tr>
            <td><code class="ichor">SystemMismatchError</code></td>
            <td><code>next</code>, <code>previous</code>, <code>core</code></td>
            <td>The position was created by a system with a different configuration.</td>
          </tr>
          <tr>
            <td><code class="ichor">InvalidCharacterError</code></td>
            <td><code>forge</code></td>
            <td>The string has a character that is not a digit of the system, <code>error.index</code> tells which one.</td>
          </tr>
          <tr>
            <td><code class="ichor">CreateError</code></td>
            <td><code>Staquia.create</code></td>
            <td>Raised (a <code>ValueError</code>) when the configuration of the system is not valid. The presets without arguments never raise it.</td>
          </tr>
          <tr>
            <td><code class="ichor">LexicalError</code></td>
            <td><code>LexicalList</code></td>
            <td>An operation over a list failed, <code>error.kind</code> tells the reason.</td>
          </tr>
        </tbody>
      </table>
    </div>
    <p>
      They all extend <code>StaquiaError</code> (the position errors also <code>PositionError</code>), so one
      <code>case Err(StaquiaError())</code> or <code>except StaquiaError</code> covers them all. Match the ones you handle:
    </p>`;
