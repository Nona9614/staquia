import Component from "../../component.ts";
import CodeBlock from "../../shared/code-block.ts";
import Link from "../../shared/link.ts";
import Note from "../../shared/note.ts";
import { lang, only } from "../../shared/lang.ts";
import JavaScriptRecipes from "./javascript-recipes.ts";
import RustRecipes from "./rust-recipes.ts";
import PythonRecipes from "./python-recipes.ts";
import CSharpRecipes from "./csharp-recipes.ts";
import JavaRecipes from "./java-recipes.ts";
import SwiftRecipes from "./swift-recipes.ts";
import GoRecipes from "./go-recipes.ts";

/** The table of how each ORM reports a unique violation (one table per language: rows can't be wrapped). */
const violations = (rows: readonly (readonly [string, string])[]) => `
    <div class="table__container">
      <table class="table">
        <thead>
          <tr><th>ORM</th><th>A unique violation is</th></tr>
        </thead>
        <tbody>${rows.map(([orm, error]) => `<tr><td>${orm}</td><td>${error}</td></tr>`).join("")}</tbody>
      </table>
    </div>`;

/** Ready to copy setups of the position column, its queries and its conflicts, one per ORM. */
export default class OrmRecipes extends Component {
  render(): string {
    return `
<article id="page-orm-recipes">
  <h2>ORM Recipes</h2>
  <section class="text-block">
    <p>
      Every recipe does the same four things, the ones explained in ${new Link("database")}, written with each ORM:
    </p>
    <ol>
      <li>
        <b>The column:</b> a string of at most <code>l<sub>max</sub></code> characters (<code>25</code> for the presets), compared
        byte by byte (a binary collation).
      </li>
      <li>
        <b>The constraint:</b> one position per list, <code>UNIQUE (list_id, position)</code>, checked at the end of the transaction so
        a repair can rewrite many rows.
      </li>
      <li><b>Reading:</b> the rows of a list <code>ORDER BY position</code>, loaded with <code>set</code>.</li>
      <li>
        <b>Writing:</b> one row after a move, and the rows of a ${lang("<code>repair</code>", { rust: "<code>repair</code>", python: "<code>repair</code>", csharp: "<code>Repair</code>", java: "<code>repair</code>", swift: "<code>repair</code>", go: "<code>Repair</code>" })} in one
        transaction.
      </li>
    </ol>
    <p>
      The recipes use PostgreSQL, the <code>tasks</code> table of ${new Link("database")} and the alphabet system. For other databases
      change the collation (the table of binary collations is in ${new Link("database")}) and the column length if your system is
      not a preset.
    </p>
    <h3>The migration every ORM needs</h3>
    <p>
      Most ORMs describe the column but neither its collation nor a <code>DEFERRABLE</code> unique constraint. Those two lines go
      in a SQL migration, after the one that creates the table; each recipe shows where it goes:
    </p>
  </section>
  ${new CodeBlock("orm-migration", "sql", `
    -- PostgreSQL: the binary collation and one position per list, checked at the end of each transaction
    ALTER TABLE tasks ALTER COLUMN position TYPE varchar(25) COLLATE "POSIX";
    ALTER TABLE tasks ADD CONSTRAINT tasks_position UNIQUE (list_id, position) DEFERRABLE INITIALLY DEFERRED;
  `)}
  ${only("javascript", `${new JavaScriptRecipes()}`)}
  ${only("rust", `${new RustRecipes()}`)}
  ${only("python", `${new PythonRecipes()}`)}
  ${only("csharp", `${new CSharpRecipes()}`)}
  ${only("java", `${new JavaRecipes()}`)}
  ${only("swift", `${new SwiftRecipes()}`)}
  ${only("go", `${new GoRecipes()}`)}
  <section class="text-block">
    <h3>When two writes collide</h3>
    <p>
      With the low noise of the presets, two users dropping an item into the same gap at the same moment get different positions
      almost always (see ${new Link("concurrent-edits")}). When they don't, the unique constraint rejects the second write: that
      client reloads the list and repeats the move between the new neighbors. Each ORM reports the rejection its own way:
    </p>
    ${only("javascript", violations([
      ["Prisma", '<code>PrismaClientKnownRequestError</code> with <code>code === "P2002"</code>'],
      ["Drizzle", 'the PostgreSQL code <code>"23505"</code> in <code>error.cause.code</code> (or <code>error.code</code>)'],
      ["TypeORM", '<code>QueryFailedError</code> with <code>driverError.code === "23505"</code>'],
      ["Kysely", 'the driver error, <code>error.code === "23505"</code> with <code>pg</code>'],
    ]))}
    ${only("rust", violations([
      ["SQLx", "<code>sqlx::Error::Database(error)</code> with <code>error.is_unique_violation()</code>"],
      ["Diesel", "<code>Error::DatabaseError(DatabaseErrorKind::UniqueViolation, _)</code>"],
      ["SeaORM", "<code>error.sql_err()</code> is <code>Some(SqlErr::UniqueConstraintViolation(_))</code>"],
    ]))}
    ${only("python", violations([
      ["Django", "<code>django.db.IntegrityError</code>, raised when the transaction ends (the constraint is deferred)"],
      ["SQLAlchemy", '<code>sqlalchemy.exc.IntegrityError</code> on <code>commit()</code>, with <code>error.orig.sqlstate == "23505"</code> (psycopg 3)'],
    ]))}
    ${only("csharp", violations([
      ["EF Core", '<code>DbUpdateException</code>, whose <code>InnerException</code> is a <code>PostgresException</code> with <code>SqlState == "23505"</code> (Npgsql) or a <code>SqlException</code> with <code>Number</code> 2601 or 2627 (SQL Server)'],
      ["Dapper", 'the exception of the driver itself, the same codes'],
    ]))}
    ${only("java", violations([
      ["JPA (Hibernate)", '<code>DataIntegrityViolationException</code> on commit with Spring (a <code>ConstraintViolationException</code> inside), or the <code>PersistenceException</code> of the commit without it'],
      ["JdbcTemplate", '<code>DuplicateKeyException</code>, translated by Spring from the SQL state <code>23505</code>'],
    ]))}
    ${only("swift", violations([
      ["Fluent", '<code>error as? any DatabaseError</code> with <code>isConstraintFailure</code>, thrown when the transaction commits'],
      ["SQLKit and PostgresNIO", '<code>PSQLError</code> with <code>serverInfo?[.sqlState] == "23505"</code>'],
    ]))}
    ${only("go", violations([
      ["GORM", '<code>errors.Is(err, gorm.ErrDuplicatedKey)</code>, with <code>TranslateError: true</code> in its config'],
      ["database/sql, sqlx and pgx", '<code>*pgconn.PgError</code> (pgx) or <code>*pq.Error</code> (lib/pq) with <code>Code == "23505"</code>, through <code>errors.As</code>'],
    ]))}
  </section>
  ${new CodeBlock("orm-retry", "javascript", `
    // The same for every ORM: save, and on a unique violation reload the list and move again once
    async function moveAndSave(id, previousId, nextId) {
      for (let attempt = 0; attempt < 2; attempt++) {
        const moved = list.move(id, previousId, nextId);
        if (!moved.ok) return moved; // A full gap: repair it, see the recipes
        try {
          return await saveMove(id, moved.value.position.toString());
        } catch (error) {
          if (!isUniqueViolation(error)) throw error;
          list.set(await readList(listId)).expect("rows sorted by position"); // Someone else took that position: load their write
        }
      }
    }
  `, { rust: `
    // The same for every ORM: save, and on a unique violation reload the list and move again once
    for attempt in 0..2 {
        let position = list.move_to(&id, previous.as_ref(), next.as_ref())?.value().position.clone();
        match save_move(&pool, id, &position).await {
            Ok(()) => break,
            // Someone else took that position: load their write and move again
            Err(error) if is_unique_violation(&error) && attempt == 0 => list.set(read_list(&pool, list_id).await?)?,
            Err(error) => return Err(error.into()),
        }
    }
  `, python: `
    # The same for every ORM: save, and on a unique violation reload the list and move again once
    def move_and_save(task_id: int, previous: int | None, next_id: int | None) -> LexicalError | None:
        for attempt in range(2):
            moved = items.move(task_id, after=previous, before=next_id)
            if isinstance(moved, Err):
                return moved.error  # A full gap: repair it, see the recipes
            try:
                save_move(moved.value)
                return None
            except IntegrityError:
                if attempt:
                    raise
                # Someone else took that position: load their write
                reloaded = items.set(read_list(list_id))
                if isinstance(reloaded, Err):
                    return reloaded.error
        return None
  `, csharp: `
    // The same for every ORM: save, and on a unique violation reload the list and move again once
    async Task<LexicalError?> MoveAndSave(int id, int after, int before)
    {
        for (var attempt = 0; attempt < 2; attempt++)
        {
            var moved = list.Move(id, after, before);
            if (!moved.TryGetValue(out var item, out var error))
                return error; // A full gap: repair it, see the recipes
            try
            {
                await SaveMove(item.Value);
                return null;
            }
            catch (DbUpdateException exception) when (IsUniqueViolation(exception) && attempt == 0)
            {
                // Someone else took that position: load their write
                if (!list.Load(await ReadList(listId)).TryGetValue(out _, out var loadError))
                    return loadError;
            }
        }
        return null;
    }
  `, java: `
    // The same for every ORM: save, and on a unique violation reload the list and move again once
    Optional<LexicalError> moveAndSave(long id, Long previous, Long next) {
        for (var attempt = 0; attempt < 2; attempt++) {
            var moved = list.move(id, previous, next);
            if (moved.isErr()) return Optional.of(moved.error()); // A full gap: repair it, see the recipes
            try {
                saveMove(moved.value().value());
                return Optional.empty();
            } catch (DataIntegrityViolationException exception) {
                if (attempt > 0) throw exception;
                // Someone else took that position: load their write
                var reloaded = list.load(readList(listId));
                if (reloaded.isErr()) return Optional.of(reloaded.error());
            }
        }
        return Optional.empty();
    }
  `, swift: `
    // The same for every ORM: save, and on a unique violation reload the list and move again once
    func moveAndSave(_ id: Int, after previous: Int?, before next: Int?) async throws {
        for attempt in 0..<2 {
            let moved = try list.move(id, after: previous, before: next) // A full gap throws: repair it, see the recipes
            do {
                return try await saveMove(moved.value)
            } catch let error as any DatabaseError where error.isConstraintFailure && attempt == 0 {
                // Someone else took that position: load their write
                try list.set(await readList(listID))
            }
        }
    }
  `, go: `
    // The same for every ORM: save, and on a unique violation reload the list and move again once
    func moveAndSave(id, previous, next int64) error {
    	for attempt := 0; attempt < 2; attempt++ {
    		moved, err := list.Move(id, previous, next)
    		if err != nil {
    			return err // A full gap: repair it, see the recipes
    		}
    		err = saveMove(moved.Value)
    		if err == nil || !isUniqueViolation(err) || attempt > 0 {
    			return err
    		}
    		// Someone else took that position: load their write
    		rows, err := readList(listID)
    		if err != nil {
    			return err
    		}
    		if _, err := list.Set(rows); err != nil {
    			return err
    		}
    	}
    	return nil
    }
  ` })}
  ${new Note(`
    Keep the ${lang("<code>LexicalList</code>", { rust: "<code>LexicalList</code>", python: "<code>LexicalList</code>", csharp: "<code>LexicalList</code>", java: "<code>LexicalList</code>", swift: "<code>LexicalList</code>", go: "<code>LexicalList</code>" })} for the request (or the user session) and the rows in
    the database: the list only tells you which rows to write. After a failed transaction, reload the list before trying again, so it
    matches what the database has.`)}
</article>`;
  }
}
