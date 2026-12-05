import Component from "../../component.ts";
import CodeBlock from "../../shared/code-block.ts";

/** Matching the errors you handle, and the checks of a position you already have, in each code language. */
export default class ErrorMatching extends Component {
  render(): string {
    return `
  ${new CodeBlock("error-instanceof", "javascript", `
    import Staquia, { CollisionRiskError, OverflowError, ThresholdReachedError } from "staquia";

    const system = Staquia.alphabet();
    const result = system.core(previous, next);

    if (result.ok) {
      save(result.value.toString());
    } else if (result.error instanceof ThresholdReachedError) {
      // Still a valid position, use it and space the positions again soon
      save(result.error.position.toString());
    } else if (result.error instanceof CollisionRiskError) {
      // Still a valid position with fewer random digits: use it and space the positions again soon
      save(result.error.position.toString());
    } else if (result.error instanceof OverflowError) {
      // There is no room left, space the positions again before inserting
    }
  `, { rust: `
    use staquia::{PositionError, Staquia};

    let system = Staquia::alphabet();

    match system.core(&previous, &next) {
        Ok(position) => save(&position.to_string()),
        Err(PositionError::ThresholdReached { position, .. }) => {
            // Still a valid position, use it and space the positions again soon
            save(&position.to_string());
        }
        Err(PositionError::CollisionRisk { position, .. }) => {
            // Still a valid position with fewer random digits: use it and space the positions again soon
            save(&position.to_string());
        }
        Err(error) if error.is_overflow() => {
            // There is no room left, space the positions again before inserting
        }
        Err(error) => return Err(error.into()),
    }
  `, python: `
    from staquia import CollisionRiskError, Err, Ok, Staquia, SystemOverflowError, ThresholdReachedError

    system = Staquia.alphabet()

    match system.core(previous, following):
        case Ok(position):
            save(str(position))
        case Err(ThresholdReachedError(position) | CollisionRiskError(position)):
            # Still a valid position (with fewer random digits for a collision risk): use it and space the positions again soon
            save(str(position))
        case Err(SystemOverflowError()):
            # There is no room left, space the positions again before inserting
            ...
  `, csharp: `
    using Nona.Staquia;

    var system = Staquia.Alphabet();

    switch (system.Core(previous, next))
    {
        case { IsOk: true } result:
            Save(result.Value.ToString());
            break;
        case { Error: ThresholdReachedError or CollisionRiskError } result:
            // Still a valid position (with fewer random digits for a collision risk): use it and space the positions again soon
            Save(result.Error.Position!.ToString());
            break;
        case { Error: SystemOverflowError }:
            // There is no room left, space the positions again before inserting
            break;
    }
  `, java: `
    import nona.staquia.*;

    var system = Staquia.alphabet();
    var result = system.core(previous, next);

    if (result.isOk()) {
        save(result.value().toString());
    } else if (result.error().isWarning()) {
        // A threshold or a collision risk: still a valid position, use it and space the positions again soon
        save(result.error().position().toString());
    } else if (result.error() instanceof SystemOverflowError overflow) {
        // There is no room left, space the positions again before inserting
    }
  `, swift: `
    import Staquia

    let system = Staquia.alphabet

    do throws(PositionError) {
        save(try system.core(previous, next).description)
    } catch .thresholdReached(let position, _, _), .collisionRisk(let position, _) {
        // Still a valid position (with fewer random digits for a collision risk): use it and space the positions again soon
        save(position.description)
    } catch .overflow, .edgeReached {
        // There is no room left, space the positions again before inserting
    } catch {
        print(error) // A position of another system
    }
  `, go: `
    import (
    	"errors"

    	"github.com/Nona9614/staquia-go"
    )

    system := staquia.Alphabet()
    position, err := system.Core(previous, next)

    var failure *staquia.PositionError
    switch {
    case err == nil:
    	save(position.String())
    case errors.As(err, &failure) && failure.IsWarning():
    	// A threshold or a collision risk: still a valid position, use it and space the positions again soon
    	save(position.String())
    case errors.Is(err, staquia.ErrOverflow), errors.Is(err, staquia.ErrEdgeReached):
    	// There is no room left, space the positions again before inserting
    }
  ` })}
  <section class="text-block">
    <p>To check a position you already have, the system exposes the same conditions as the errors:</p>
  </section>
  ${new CodeBlock("error-checks", "javascript", `
    system.isThresholdReached(position); // Its length reached lϰ
    system.isCollisionRisk(position); // Its length is bigger than ln + lu: the random digits don't fit after it
    system.hasOverflow(position); // Its length is bigger than ln + lz
  `, { rust: `
    system.is_threshold_reached(&position); // Its length reached lϰ
    system.is_collision_risk(&position); // Its length is bigger than ln + lu: the random digits don't fit after it
    system.has_overflow(&position); // Its length is bigger than ln + lz
  `, python: `
    system.is_threshold_reached(position)  # Its length reached lϰ
    system.is_collision_risk(position)  # Its length is bigger than ln + lu: the random digits don't fit after it
    system.has_overflow(position)  # Its length is bigger than ln + lz
  `, csharp: `
    system.IsThresholdReached(position); // Its length reached lϰ
    system.IsCollisionRisk(position); // Its length is bigger than ln + lu: the random digits don't fit after it
    system.HasOverflow(position); // Its length is bigger than ln + lz
  `, java: `
    system.isThresholdReached(position); // Its length reached lϰ
    system.isCollisionRisk(position); // Its length is bigger than ln + lu: the random digits don't fit after it
    system.hasOverflow(position); // Its length is bigger than ln + lz
  `, swift: `
    system.isThresholdReached(position) // Its length reached lϰ
    system.isCollisionRisk(position) // Its length is bigger than ln + lu: the random digits don't fit after it
    system.hasOverflow(position) // Its length is bigger than ln + lz
  `, go: `
    system.IsThresholdReached(position) // Its length reached lϰ
    system.IsCollisionRisk(position) // Its length is bigger than ln + lu: the random digits don't fit after it
    system.HasOverflow(position) // Its length is bigger than ln + lz
  ` })}`;
  }
}
