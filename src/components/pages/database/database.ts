import Component from "../../component.ts";
import CodeBlock from "../../shared/code-block.ts";
import Link from "../../shared/link.ts";
import Note from "../../shared/note.ts";
import { lang } from "../../shared/lang.ts";

export default class Database extends Component {
  render(): string {
    return `
<article id="page-database">
  <h2>Database</h2>
  <section class="text-block">
    <p>
      Staquia was made for lists that live in a database. A position is a plain string with a known maximum length, so the database
      can store it, index it and sort it on its own. These are the benefits, and how to set it up.
    </p>
    <h3>Why it fits a database</h3>
    <ul>
      <li><b>One <code>UPDATE</code> per move.</b> No renumbering, no long transactions, no locks over the whole list.</li>
      <li>
        <b>Sorted by an index.</b> <code>ORDER BY position</code> reads the rows straight from an index, no recursive queries or
        sorting in your application.
      </li>
      <li>
        <b>Moves don't collide.</b> Two users moving items in different places of the list write different rows, so they never
        block or overwrite each other.
      </li>
      <li>
        <b>Easy to synchronize.</b> A change is just <i>"this row now has this position"</i>. Offline changes can be sent later in any
        order, and the last value of each row wins.
      </li>
      <li>
        <b>Bounded size.</b> A position never has more than <code>l<sub>max</sub> = l<sub>n</sub> + l<sub>z</sub></code> characters
        (<code>25</code> for the presets), so the column and its index have a predictable size.
      </li>
    </ul>
    <h3>The table</h3>
    <p>
      Store the position in a text column and index it together with the list it belongs to. The database must compare the positions
      <b>byte by byte</b> (a binary collation), otherwise its order won't match the library order: many collations ignore symbols like
      the <code>!</code> zero, or the letter case.
    </p>
  </section>
  ${new CodeBlock("database-table", "sql", `
    -- PostgreSQL
    CREATE TABLE tasks (
      id       serial PRIMARY KEY,
      list_id  integer NOT NULL,
      title    text NOT NULL,
      position varchar(25) COLLATE "POSIX" NOT NULL,
      -- Two rows of the same list can't share a position (checked at the end of each transaction)
      CONSTRAINT tasks_position UNIQUE (list_id, position) DEFERRABLE INITIALLY DEFERRED
    );
  `)}
  <section class="text-block">
    <p>
      The unique constraint also creates the index used by <code>ORDER BY</code>. It is <code>DEFERRABLE</code> because a repair or a
      rebalance updates many rows in one transaction, and a new position may be equal to an old one that is updated a moment later.
    </p>
    <div class="table__container">
      <table class="table">
        <thead>
          <tr><th>Database</th><th>Binary collation</th></tr>
        </thead>
        <tbody>
          <tr><td>PostgreSQL</td><td><code>COLLATE "POSIX"</code> or <code>COLLATE "C"</code></td></tr>
          <tr><td>MySQL</td><td><code>utf8mb4_bin</code></td></tr>
          <tr><td>SQL Server</td><td><code>Latin1_General_100_BIN2_UTF8</code> (or any <code>_BIN2</code> collation)</td></tr>
          <tr><td>SQLite</td><td><code>BINARY</code> (the default)</td></tr>
          <tr><td>MongoDB</td><td>The default string comparison, without a <code>collation</code> option</td></tr>
        </tbody>
      </table>
    </div>
    <p>
      UTF-8 bytes keep the order of the unicode values, ${lang("and JavaScript compares the same values as long as the digits are in the", { rust:
      "Rust compares strings by those same bytes, and the systems only use digits of the",
      python: "Python compares strings by those same unicode values, and the systems only use digits of the",
      csharp: "C# compares strings with <code>StringComparer.Ordinal</code> by their UTF-16 values, which keep the same order for the digits of the",
      java: "Java's <code>String.compareTo</code> compares their UTF-16 values, which keep the same order for the digits of the" })}
      Basic Multilingual Plane (up to <code>U+FFFF</code>)${lang("", { rust: ", where JavaScript agrees too", python: ", where JavaScript agrees too", csharp: ", where JavaScript agrees too (never the default culture comparison of <code>string.Compare</code> or <code>OrderBy</code>)", java: ", where JavaScript agrees too (never a <code>Collator</code>, which sorts by language rules)" })}. That's why the library and the database always agree. Each of those
      characters takes at most <code>3</code> bytes, so a position of a preset takes at most <code>75</code> bytes.
    </p>
    <h3>With an ORM</h3>
    <p>
      Prisma, Drizzle, TypeORM, Kysely, SQLx, Diesel and SeaORM have a ready to copy setup in ${new Link("orm-recipes")}: the column,
      the migration for the collation and the constraint, the queries, and what to do when two writes collide.
    </p>
  </section>
  <section class="text-block">
    <h3>Migrating an existing list</h3>
    <p>
      Coming from an integer index, gaps, floats, fractional indexing or LexoRank? Add the position column, read every list sorted by
      its old key, and load the rows with an empty position as untrusted: each one gets a Staquia position <b>in the same order</b>.
      Save them in one transaction, then drop the old column.
    </p>
  </section>
  ${new CodeBlock("database-migrate", "javascript", `
    // rows: SELECT * FROM tasks WHERE list_id = $1 ORDER BY old_order
    const list = new LexicalList(Staquia.ascii());
    const result = list.set(
      rows.map((row) => ({ ...row, position: "" })),
      { untrusted: true },
    );
    if (result.ok) {
      const [affected] = result.value; // Every row, in the old order
      await db.transaction(async (tx) => {
        for (const item of affected) {
          await tx.query("UPDATE tasks SET position = $1 WHERE id = $2", [item.position.toString(), item.id]);
        }
      });
    }
  `, { rust: `
    // rows: SELECT * FROM tasks WHERE list_id = $1 ORDER BY old_order
    let mut list = LexicalList::new(Staquia::ascii());
    let rows = rows.into_iter().map(|row| Task { position: String::new(), ..row }).collect();
    let mut tx = db.transaction()?;
    for item in list.set_untrusted(rows)? {
        // Every row, in the old order
        tx.execute("UPDATE tasks SET position = $1 WHERE id = $2", (item.position().to_string(), item.id()))?;
    }
    tx.commit()?;
  `, python: `
    # rows: SELECT * FROM tasks WHERE list_id = %s ORDER BY old_order
    items = LexicalList(Staquia.ascii())
    for row in rows:
        row.position = ""
    match items.set(rows, untrusted=True):
        case Ok((affected, _)):
            with connection.transaction():
                for item in affected:  # Every row, in the old order
                    connection.execute("UPDATE tasks SET position = %s WHERE id = %s", (str(item.position), item.id))
        case Err(error):
            print(f"Nothing changed: {error}")  # For example a repeated id
  `, csharp: `
    // rows: SELECT * FROM tasks WHERE list_id = @listId ORDER BY old_order
    var list = new LexicalList<int, TaskRow>(Staquia.Ascii());
    foreach (var row in rows) row.Position = "";
    if (list.Load(rows, untrusted: true).TryGetValue(out var affected, out var error))
    {
        await using var transaction = await db.BeginTransactionAsync();
        foreach (var item in affected) // Every row, in the old order
            await db.ExecuteAsync("UPDATE tasks SET position = @position WHERE id = @id", new { position = item.Position.ToString(), id = item.Id }, transaction);
        await transaction.CommitAsync();
    }
    else
    {
        Console.WriteLine($"Nothing changed: {error.Message}"); // For example a repeated id
    }
  `, java: `
    // rows: SELECT * FROM tasks WHERE list_id = ? ORDER BY old_order (Spring's JdbcTemplate, or a JPA query)
    LexicalList<Long, TaskRow> list = LexicalList.of(Staquia.ascii());
    rows.forEach(row -> row.setPosition(""));
    var migrated = list.load(rows, true);
    if (migrated.isOk()) {
        transaction.executeWithoutResult(status -> {
            for (var item : migrated.value()) // Every row, in the old order
                jdbc.update("UPDATE tasks SET position = ? WHERE id = ?", item.position().toString(), item.id());
        });
    } else {
        System.out.println("Nothing changed: " + migrated.error().message()); // For example a repeated id
    }
  ` })}
  <section class="text-block">
    <h3>Reading</h3>
  </section>
  ${new CodeBlock("database-read", "javascript", `
    // SELECT * FROM tasks WHERE list_id = $1 ORDER BY position
    const rows = await db.query(sql, [listId]);

    const list = new LexicalList(system);
    const loaded = list.set(rows); // Verifies the order with one comparison per row
  `, { rust: `
    // SELECT * FROM tasks WHERE list_id = $1 ORDER BY position
    let rows: Vec<Task> = db.query(SQL, (list_id,))?;
    let mut list = LexicalList::new(system);
    list.set(rows)?; // Verifies the order with one comparison per row
  `, python: `
    # SELECT * FROM tasks WHERE list_id = %s ORDER BY position
    rows = connection.execute(SQL, (list_id,)).fetchall()

    items = LexicalList(system)
    loaded = items.set(rows)  # Verifies the order with one comparison per row
  `, csharp: `
    // SELECT * FROM tasks WHERE list_id = @listId ORDER BY position (Dapper, or an EF Core query)
    var rows = await db.QueryAsync<TaskRow>(Sql, new { listId });
    var list = new LexicalList<int, TaskRow>(system);
    var loaded = list.Load(rows); // Verifies the order with one comparison per row
  `, java: `
    // SELECT * FROM tasks WHERE list_id = ? ORDER BY position (JdbcTemplate, or Spring Data: findByListIdOrderByPosition)
    var rows = jdbc.query(SQL, taskMapper, listId);
    LexicalList<Long, TaskRow> list = LexicalList.of(system);
    var loaded = list.load(rows); // Verifies the order with one comparison per row
  ` })}
  <section class="text-block">
    <p>
      If the collation is not binary, <code>set</code> fails with a ${lang(`<code>"not-ordered"</code>`, { rust: "<code>LexicalError::NotOrdered</code>", python: `<code>"not-ordered"</code>`, csharp: "<code>LexicalErrorKind.NotOrdered</code>", java: "<code>LexicalError.Kind.NOT_ORDERED</code>" })} error instead of building a wrong list.
      Fix the collation: ${lang("the <code>untrusted</code> option", { rust: "<code>set_untrusted</code>", python: "<code>untrusted=True</code>", csharp: "<code>untrusted: true</code>", java: "<code>load(rows, true)</code>" })} would hide the problem and rewrite positions on every load.
    </p>
    <h3>Writing</h3>
    <p>Every operation of the list tells you which rows to save. In the usual case it is exactly one:</p>
  </section>
  ${new CodeBlock("database-write", "sql", `
    -- Add an item (list.push or list.unshift gave it a position)
    INSERT INTO tasks (list_id, title, position) VALUES ($1, $2, $3);

    -- Move an item (list.move changed only its position)
    UPDATE tasks SET position = $1 WHERE id = $2;

    -- Delete an item: nothing else changes
    DELETE FROM tasks WHERE id = $1;
  `, { python: { language: "sql", code: `
    -- Add an item (items.append or items.appendleft gave it a position)
    INSERT INTO tasks (list_id, title, position) VALUES (%s, %s, %s);

    -- Move an item (items.move changed only its position)
    UPDATE tasks SET position = %s WHERE id = %s;

    -- Delete an item: nothing else changes
    DELETE FROM tasks WHERE id = %s;
  ` }, csharp: { language: "sql", code: `
    -- Add an item (list.AddLast or list.AddFirst gave it a position)
    INSERT INTO tasks (list_id, title, position) VALUES (@listId, @title, @position);
    -- Move an item (list.Move changed only its position)
    UPDATE tasks SET position = @position WHERE id = @id;
    -- Delete an item: nothing else changes
    DELETE FROM tasks WHERE id = @id;
  ` }, java: { language: "sql", code: `
    -- Add an item (list.addLast or list.addFirst gave it a position)
    INSERT INTO tasks (list_id, title, position) VALUES (?, ?, ?);

    -- Move an item (list.move changed only its position)
    UPDATE tasks SET position = ? WHERE id = ?;

    -- Delete an item: nothing else changes
    DELETE FROM tasks WHERE id = ?;
  ` } })}
  <section class="text-block">
    <h3>Repairing and rebalancing</h3>
    <p>
      When many moves land in the same gap, a move fails with a ${lang(`<code>"position"</code>`, { rust: "<code>LexicalError::Position</code>", python: `<code>"position"</code>`, csharp: "<code>LexicalErrorKind.Position</code>", java: "<code>LexicalError.Kind.POSITION</code>" })} error (see ${new Link("maths")}). Space the
      positions around that gap again with <code>repair</code> (or every position with <code>rebalance</code>) and save the
      affected rows in <b>one transaction</b>. It is all or nothing: if the
      system has no room for every item it returns the error and changes nothing, so there is never a half-written order to save:
    </p>
  </section>
  ${new CodeBlock("database-rebalance", "javascript", `
    const repaired = list.repair(previousId ?? nextId);
    if (repaired.ok) {
      await db.transaction(async (tx) => {
        for (const item of repaired.value) {
          await tx.query("UPDATE tasks SET position = $1 WHERE id = $2", [item.position.toString(), item.id]);
        }
      });
    }
  `, { rust: `
    let mut tx = db.transaction()?;
    for item in list.repair(&previous.or(next).unwrap_or(id))? {
        tx.execute("UPDATE tasks SET position = $1 WHERE id = $2", (item.position().to_string(), item.id()))?;
    }
    tx.commit()?;
  `, python: `
    repaired = items.repair(previous if previous is not None else next_id)
    if repaired.ok:
        with connection.transaction():
            for item in repaired.value:
                connection.execute("UPDATE tasks SET position = %s WHERE id = %s", (str(item.position), item.id))
  `, csharp: `
    if (list.Repair(previous ?? next!.Value).TryGetValue(out var repaired, out var error))
    {
        await using var transaction = await db.BeginTransactionAsync();
        foreach (var item in repaired)
            await db.ExecuteAsync("UPDATE tasks SET position = @position WHERE id = @id", new { position = item.Position.ToString(), id = item.Id }, transaction);
        await transaction.CommitAsync();
    }
  `, java: `
    var repaired = list.repair(previous != null ? previous : next);
    if (repaired.isOk()) {
        transaction.executeWithoutResult(status -> {
            for (var item : repaired.value())
                jdbc.update("UPDATE tasks SET position = ? WHERE id = ?", item.position().toString(), item.id());
        });
    }
  ` })}
  <section class="text-block">
    <h3>Restoring deleted items</h3>
    <p>
      With a <i>soft delete</i> (a <code>deleted_at</code> column) the item keeps its position, so restoring it puts it back exactly
      where it was, with a single write. If another item took the same position meanwhile, the unique constraint rejects the restore:
      load the rows together with the restored one using ${lang("the <code>untrusted</code> option", { rust: "<code>set_untrusted</code>", python: "<code>untrusted=True</code>", csharp: "<code>untrusted: true</code>", java: "<code>load(rows, true)</code>" })} (see below). The restored item gets a new
      position right after the other one, and it is the only row to save.
    </p>
    <h3>Concurrent users</h3>
    <p>
      Two users dropping two different items into the <b>same gap</b> at the same time can calculate the same position. The unique
      constraint makes the second write fail, so that client reloads the list and repeats the move with the new neighbors.
    </p>
    <p>
      Without the constraint (or when merging old offline data), the duplicates reach the list. A normal <code>set</code> refuses them
      with a ${lang(`<code>"not-ordered"</code>`, { rust: "<code>LexicalError::NotOrdered</code>", python: `<code>"not-ordered"</code>`, csharp: "<code>LexicalErrorKind.NotOrdered</code>", java: "<code>LexicalError.Kind.NOT_ORDERED</code>" })} error, and ${lang("<code>set(rows, { untrusted: true })</code>", { rust: "<code>set_untrusted(rows)</code>", python: "<code>set(rows, untrusted=True)</code>", csharp: "<code>Load(rows, untrusted: true)</code>", java: "<code>load(rows, true)</code>" })} repairs them: the first row keeps its
      position and the others get new positions right after it. Only the repaired rows are returned to be saved.
    </p>
    <h3>Validating on the server</h3>
    <p>
      Positions coming from the browser are user input. Before storing one, rebuild it on the server with <code>forge</code>: a
      character that is not a digit of the system fails with ${lang("an <code>InvalidCharacterError</code>", { rust: "<code>PositionError::InvalidCharacter</code>", python: "an <code>InvalidCharacterError</code>", csharp: "an <code>InvalidCharacterError</code>", java: "an <code>InvalidCharacterError</code>" })}, and a position that is too long
      fails with ${lang("an <code>OverflowError</code>", { rust: "<code>PositionError::Overflow</code>", python: "a <code>SystemOverflowError</code>", csharp: "a <code>SystemOverflowError</code>", java: "a <code>SystemOverflowError</code>" })}. Always use parameterized queries.
    </p>
  </section>
  ${new CodeBlock("database-validate", "javascript", `
    const forged = system.forge(request.body.position);
    if (!forged.ok && !(forged.error instanceof ThresholdReachedError)) {
      return reply.status(400).send("Invalid position");
    }
  `, { rust: `
    match system.forge(&body.position) {
        // A position over the threshold is still valid
        Ok(_) | Err(PositionError::ThresholdReached { .. }) => {}
        Err(_) => return Err(StatusCode::BAD_REQUEST),
    }
  `, python: `
    from fastapi import HTTPException
    from staquia import Err, Ok, ThresholdReachedError

    match system.forge(body.position):
        # A position over the threshold is still valid
        case Ok(_) | Err(ThresholdReachedError()):
            pass
        case Err(_):
            raise HTTPException(status_code=400, detail="Invalid position")
  `, csharp: `
    // ASP.NET Core: a position over the threshold is still valid
    var forged = system.Forge(body.Position);
    if (!forged.IsOk && forged.Error is not ThresholdReachedError)
        return Results.BadRequest("Invalid position");
  `, java: `
    // Spring MVC: a position over the threshold is still valid
    var forged = system.forge(body.position());
    if (forged.isErr() && !(forged.error() instanceof ThresholdReachedError))
        return ResponseEntity.badRequest().body("Invalid position");
  ` })}
  ${new Note(`
    The same applies to any storage that sorts strings: a key-value store with ordered keys, ${lang(`an index in the browser
    (<code>IndexedDB</code>), or a plain <code>array.sort()</code> by the <code>position</code> field.`, { rust: `a
    <code>BTreeMap</code> keyed by position, or a plain <code>sort_by</code> on the <code>position</code> field.`, python: `a
    <code>dict</code> sorted by its keys, or a plain <code>sorted(rows, key=lambda row: row.position)</code>.`, csharp: `a
    <code>SortedDictionary</code> with <code>StringComparer.Ordinal</code>, or <code>rows.OrderBy(row =&gt; row.Position, StringComparer.Ordinal)</code>.`, java: `a
    <code>TreeMap</code> keyed by position, or <code>rows.sort(Comparator.comparing(TaskRow::getPosition))</code>.` })} See ${new Link("example")} for the
    application side.`)}
</article>`;
  }
}
