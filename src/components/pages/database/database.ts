import Component from "../../component.ts";
import CodeBlock from "../../shared/code-block.ts";
import Link from "../../shared/link.ts";
import Note from "../../shared/note.ts";
import { lang } from "../../shared/lang.ts";
import * as samples from "./database.samples.ts";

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
      Only PostgreSQL can wait until the end of the transaction. The other databases need a different <code>CREATE TABLE</code>, and
      their repairs are saved in two steps (see <i>Repairing and rebalancing</i> below):
    </p>
  </section>
  ${new CodeBlock("database-table-others", "sql", `
    -- SQLite: BINARY is already the default collation; a UNIQUE constraint is checked row by row
    CREATE TABLE tasks (
      id       integer PRIMARY KEY,
      list_id  integer NOT NULL,
      title    text NOT NULL,
      position text NOT NULL,
      UNIQUE (list_id, position)
    );

    -- MySQL: a unique key is checked row by row
    CREATE TABLE tasks (
      id       int AUTO_INCREMENT PRIMARY KEY,
      list_id  int NOT NULL,
      title    text NOT NULL,
      position varchar(25) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
      UNIQUE KEY tasks_position (list_id, position)
    );

    -- SQL Server: a unique constraint is checked after each statement
    CREATE TABLE tasks (
      id       int IDENTITY PRIMARY KEY,
      list_id  int NOT NULL,
      title    nvarchar(max) NOT NULL,
      position varchar(25) COLLATE Latin1_General_100_BIN2_UTF8 NOT NULL,
      CONSTRAINT tasks_position UNIQUE (list_id, position)
    );
  `)}
  <section class="text-block">
    <p>
      SQLite and a test database are a common pair: <code>COLLATE "POSIX"</code> and <code>DEFERRABLE</code> are errors in SQLite, so
      keep one migration per database (or let your ORM pick the column type per database).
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
      java: "Java's <code>String.compareTo</code> compares their UTF-16 values, which keep the same order for the digits of the", swift: "Swift compares the <code>unicodeScalars</code> of a string by those same values (never with <code>String</code>'s <code>&lt;</code>, which follows the canonical equivalence), and the systems only use digits of the", go: "Go compares strings by those same bytes, and the systems only use digits of the" })}
      Basic Multilingual Plane (up to <code>U+FFFF</code>)${lang("", { rust: ", where JavaScript agrees too", python: ", where JavaScript agrees too", csharp: ", where JavaScript agrees too (never the default culture comparison of <code>string.Compare</code> or <code>OrderBy</code>)", java: ", where JavaScript agrees too (never a <code>Collator</code>, which sorts by language rules)", swift: ", where JavaScript agrees too", go: ", where JavaScript agrees too" })}. That's why the library and the database always agree. Each of those
      characters takes at most <code>3</code> bytes, so a position of a preset takes at most <code>75</code> bytes.
    </p>
    <h3>With an ORM</h3>
    <p>
      ${lang("Prisma, Drizzle, TypeORM and Kysely have", { rust: "SQLx, Diesel and SeaORM have", python: "Django and SQLAlchemy have", csharp: "EF Core and Dapper have", java: "JPA (Hibernate) and JdbcTemplate have", swift: "Fluent, SQLKit and PostgresNIO have", go: "GORM, database/sql, sqlx and pgx have" })} a ready to copy setup in ${new Link("orm-recipes")}: the column,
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
  ${samples.databaseMigrate()}
  <section class="text-block">
    <h3>Reading</h3>
  </section>
  ${samples.databaseRead()}
  <section class="text-block">
    <p>
      If the collation is not binary, <code>set</code> fails with a ${lang(`<code>"not-ordered"</code>`, { rust: "<code>LexicalError::NotOrdered</code>", python: `<code>"not-ordered"</code>`, csharp: "<code>LexicalErrorKind.NotOrdered</code>", java: "<code>LexicalError.Kind.NOT_ORDERED</code>", swift: "<code>LexicalError.notOrdered</code>", go: "<code>NotOrdered</code>" })} error instead of building a wrong list.
      Its message names the two positions in the order the database returned them. Fix the collation: ${lang("the <code>untrusted</code> option", { rust: "<code>set_untrusted</code>", python: "<code>untrusted=True</code>", csharp: "<code>untrusted: true</code>", java: "<code>load(rows, true)</code>", swift: "<code>setUntrusted</code>", go: "<code>SetUntrusted</code>" })} would hide the problem and rewrite positions on every load.
    </p>
    <p>
      A wrong collation fails late: lists work until the first position with a symbol like <code>!</code>, which may be days later.
      Check the column once when you set up the table (PostgreSQL, MySQL and SQL Server). It must name a binary collation from the table above; an empty value means the database default, which is rarely binary:
    </p>
  </section>
  ${new CodeBlock("database-collation-check", "sql", `
    SELECT collation_name FROM information_schema.columns
    WHERE table_name = 'tasks' AND column_name = 'position';
  `)}
  <section class="text-block">
    <h3>Writing</h3>
    <p>
      Every operation of the list tells you which rows to save. In the usual case it is exactly one. A new row has no id until the
      <code>INSERT</code>, so take its position from the list first and let the database give the id:
    </p>
  </section>
  ${new CodeBlock("database-write", "sql", `
    -- Add an item: its position from list.tail() (end) or list.head() (top), the id from the database
    INSERT INTO tasks (list_id, title, position) VALUES ($1, $2, $3) RETURNING id;

    -- Move an item (list.move changed only its position)
    UPDATE tasks SET position = $1 WHERE id = $2;

    -- Delete an item: nothing else changes
    DELETE FROM tasks WHERE id = $1;
  `, { python: { language: "sql", code: `
    -- Add an item: its position from items.tail() (end) or items.head() (top), the id from the database
    INSERT INTO tasks (list_id, title, position) VALUES (%s, %s, %s) RETURNING id;

    -- Move an item (items.move changed only its position)
    UPDATE tasks SET position = %s WHERE id = %s;

    -- Delete an item: nothing else changes
    DELETE FROM tasks WHERE id = %s;
  ` }, csharp: { language: "sql", code: `
    -- Add an item: its position from list.Tail() (end) or list.Head() (top), the id from the database
    INSERT INTO tasks (list_id, title, position) VALUES (@listId, @title, @position) RETURNING id;
    -- Move an item (list.Move changed only its position)
    UPDATE tasks SET position = @position WHERE id = @id;
    -- Delete an item: nothing else changes
    DELETE FROM tasks WHERE id = @id;
  ` }, java: { language: "sql", code: `
    -- Add an item: its position from list.tail() (end) or list.head() (top), the id from the database
    INSERT INTO tasks (list_id, title, position) VALUES (?, ?, ?) RETURNING id;

    -- Move an item (list.move changed only its position)
    UPDATE tasks SET position = ? WHERE id = ?;

    -- Delete an item: nothing else changes
    DELETE FROM tasks WHERE id = ?;
  ` }, swift: { language: "sql", code: `
    -- Add an item: its position from list.tail() (end) or list.head() (top), the id from the database
    INSERT INTO tasks (list_id, title, position) VALUES (?, ?, ?) RETURNING id;

    -- Move an item (list.move changed only its position)
    UPDATE tasks SET position = ? WHERE id = ?;

    -- Delete an item: nothing else changes
    DELETE FROM tasks WHERE id = ?;
  ` }, go: { language: "sql", code: `
    -- Add an item: its position from list.Tail() (end) or list.Head() (top), the id from the database
    INSERT INTO tasks (list_id, title, position) VALUES ($1, $2, $3) RETURNING id;

    -- Move an item (list.Move changed only its position)
    UPDATE tasks SET position = $1 WHERE id = $2;

    -- Delete an item: nothing else changes
    DELETE FROM tasks WHERE id = $1;
  ` } })}
  <section class="text-block">
    <h3>Repairing and rebalancing</h3>
    <p>
      When many moves land in the same gap, a move fails with a ${lang(`<code>"position"</code>`, { rust: "<code>LexicalError::Position</code>", python: `<code>"position"</code>`, csharp: "<code>LexicalErrorKind.Position</code>", java: "<code>LexicalError.Kind.POSITION</code>", swift: "<code>LexicalError.position</code>", go: "<code>LexicalPosition</code>" })} error (see ${new Link("maths")}). Space the
      positions around that gap again with <code>repair</code> (or every position with <code>rebalance</code>) and save the
      affected rows in <b>one transaction</b>. It is all or nothing: if the
      system has no room for every item it returns the error and changes nothing, so there is never a half-written order to save:
    </p>
  </section>
  ${samples.databaseRebalance()}
  <section class="text-block">
    <p>
      Without a <code>DEFERRABLE</code> constraint (SQLite, MySQL, SQL Server, or a PostgreSQL unique index made by an ORM), saving those
      rows one by one can fail: a new position may still belong to a row that is saved a moment later. In tests with no noise it
      happened in about 1 of 10 repairs, and no order of the rows avoids it. Save them in two steps, in the same transaction: first
      give every affected row a temporary value that no position can take, then write the new positions.
    </p>
  </section>
  ${new CodeBlock("database-two-steps-sql", "sql", `
    -- 1. Out of the way: a space is not a digit of any preset, and the id keeps each value unique
    UPDATE tasks SET position = CONCAT(' ', id) WHERE id IN (4, 7, 9);
    -- SQLite: CONCAT only exists since 3.44, || works in every version (not in MySQL, where || is OR)
    UPDATE tasks SET position = ' ' || id WHERE id IN (4, 7, 9);

    -- 2. The new positions, one row at a time as usual
    UPDATE tasks SET position = 'mmmn!' WHERE id = 4;
    UPDATE tasks SET position = 'mmmo!' WHERE id = 7;
    UPDATE tasks SET position = 'mmmp!' WHERE id = 9;
  `)}
  <section class="text-block">
    <p>
      SQL Server checks after each statement, so one <code>UPDATE ... FROM (VALUES ...)</code> with every affected row also works there.
      A single move is one row, so it never needs this.
    </p>
    <h3>Restoring deleted items</h3>
    <p>
      With a <i>soft delete</i> (a <code>deleted_at</code> column) the item keeps its position, so restoring it puts it back exactly
      where it was, with a single write. If another item took the same position meanwhile, the unique constraint rejects the restore:
      load the rows together with the restored one using ${lang("the <code>untrusted</code> option", { rust: "<code>set_untrusted</code>", python: "<code>untrusted=True</code>", csharp: "<code>untrusted: true</code>", java: "<code>load(rows, true)</code>", swift: "<code>setUntrusted</code>", go: "<code>SetUntrusted</code>" })} (see below). The restored item gets a new
      position right after the other one, and it is the only row to save.
    </p>
    <h3>Concurrent users</h3>
    <p>
      Two users dropping two different items into the <b>same gap</b> at the same time can calculate the same position. The unique
      constraint makes the second write fail, so that client rolls back, reloads the list and repeats the move with the new neighbors.
      Noise (random digits at the end of every new position) makes the same position rare; with it off, every such race is a retry.
    </p>
    <p>
      Without the constraint (or when merging old offline data), the duplicates reach the list. A normal <code>set</code> refuses them
      with a ${lang(`<code>"not-ordered"</code>`, { rust: "<code>LexicalError::NotOrdered</code>", python: `<code>"not-ordered"</code>`, csharp: "<code>LexicalErrorKind.NotOrdered</code>", java: "<code>LexicalError.Kind.NOT_ORDERED</code>", swift: "<code>LexicalError.notOrdered</code>", go: "<code>NotOrdered</code>" })} error, and ${lang("<code>set(rows, { untrusted: true })</code>", { rust: "<code>set_untrusted(rows)</code>", python: "<code>set(rows, untrusted=True)</code>", csharp: "<code>Load(rows, untrusted: true)</code>", java: "<code>load(rows, true)</code>", swift: "<code>setUntrusted</code>", go: "<code>SetUntrusted</code>" })} repairs them: the first row keeps its
      position and the others get new positions right after it. Only the repaired rows are returned to be saved.
    </p>
    <h3>Validating on the server</h3>
    <p>
      Positions coming from the browser are user input. Before storing one, rebuild it on the server with <code>forge</code>: a
      character that is not a digit of the system fails with ${lang("an <code>InvalidCharacterError</code>", { rust: "<code>PositionError::InvalidCharacter</code>", python: "an <code>InvalidCharacterError</code>", csharp: "an <code>InvalidCharacterError</code>", java: "an <code>InvalidCharacterError</code>", swift: "<code>PositionError.invalidCharacter</code>", go: "<code>ErrInvalidCharacter</code>" })}, and a position that is too long
      fails with ${lang("an <code>OverflowError</code>", { rust: "<code>PositionError::Overflow</code>", python: "a <code>SystemOverflowError</code>", csharp: "a <code>SystemOverflowError</code>", java: "a <code>SystemOverflowError</code>", swift: "<code>PositionError.overflow</code>", go: "<code>ErrOverflow</code>" })}. Always use parameterized queries.
    </p>
  </section>
  ${samples.databaseValidate()}
  ${new Note(`
    The same applies to any storage that sorts strings: a key-value store with ordered keys, ${lang(`an index in the browser
    (<code>IndexedDB</code>), or a plain <code>array.sort()</code> by the <code>position</code> field.`, { rust: `a
    <code>BTreeMap</code> keyed by position, or a plain <code>sort_by</code> on the <code>position</code> field.`, python: `a
    <code>dict</code> sorted by its keys, or a plain <code>sorted(rows, key=lambda row: row.position)</code>.`, csharp: `a
    <code>SortedDictionary</code> with <code>StringComparer.Ordinal</code>, or <code>rows.OrderBy(row =&gt; row.Position, StringComparer.Ordinal)</code>.`, java: `a
    <code>TreeMap</code> keyed by position, or <code>rows.sort(Comparator.comparing(TaskRow::getPosition))</code>.`, swift: `a
    plain <code>sorted</code> by the <code>unicodeScalars</code> of the <code>position</code> field (never <code>String</code>'s
    <code>&lt;</code>).`, go: `a
    plain <code>slices.SortFunc</code> with <code>strings.Compare</code> on the <code>Position</code> field.` })} See ${new Link("example")} for the
    application side.`)}
</article>`;
  }
}
