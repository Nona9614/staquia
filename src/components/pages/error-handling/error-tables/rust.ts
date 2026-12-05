import Link from "../../../shared/link.ts";

/** The errors of the Rust library: what returns them and what they mean. */
export const rustErrors = () => `<p>Each kind of failure is a variant of an error enum:</p>
    <div class="table__container">
      <table class="table">
        <thead>
          <tr><th>Error</th><th>Returned by</th><th>Meaning</th></tr>
        </thead>
        <tbody>
          <tr>
            <td><code>PositionError::</code><br /><code class="warn">ThresholdReached</code></td>
            <td>Position functions</td>
            <td>The position is valid but long, its <code>position</code> field contains it. Space the positions again soon.</td>
          </tr>
          <tr>
            <td><code>PositionError::</code><br /><code class="warn">CollisionRisk</code></td>
            <td>Position functions</td>
            <td>The position is valid but the random digits of the ${new Link("noise")} didn't fit whole: its <code>position</code> field contains it and <code>random</code> how many fit. It is more likely to collide, space the positions again soon.</td>
          </tr>
          <tr>
            <td><code>PositionError::</code><br /><code class="ichor">Overflow</code></td>
            <td>Position functions</td>
            <td>There is no valid position, its <code>position</code> field contains the one that failed (<code>length</code> digits long, above the <code>limit</code> of the system).</td>
          </tr>
          <tr>
            <td><code>PositionError::</code><br /><code class="ichor">EdgeReached</code></td>
            <td><code>next</code>, <code>previous</code></td>
            <td><span class="n">N</span> is already its last (or first) value, <code>direction</code> tells which.</td>
          </tr>
          <tr>
            <td><code>PositionError::</code><br /><code class="ichor">SystemMismatch</code></td>
            <td><code>next</code>, <code>previous</code>, <code>core</code></td>
            <td>The position was created by a system with a different configuration.</td>
          </tr>
          <tr>
            <td><code>PositionError::</code><br /><code class="ichor">InvalidCharacter</code></td>
            <td><code>forge</code></td>
            <td>The string has a character that is not a digit of the system, <code>index</code> tells which one.</td>
          </tr>
          <tr>
            <td><code class="ichor">CreateError</code></td>
            <td><code>Staquia::create</code></td>
            <td>The configuration of the system is not valid, for example <code>CreateError::Noise</code> when the noise doesn't leave 2 digits of <code>lz</code>.</td>
          </tr>
          <tr>
            <td><code class="ichor">LexicalError</code></td>
            <td><code>LexicalList</code></td>
            <td>An operation over a list failed, the variant tells the reason.</td>
          </tr>
        </tbody>
      </table>
    </div>
    <p>
      <code>staquia::Error</code> combines all of them with <code>From</code> implementations, so <code>?</code> works with every
      operation in the same function. Match the ones you handle:
    </p>`;
