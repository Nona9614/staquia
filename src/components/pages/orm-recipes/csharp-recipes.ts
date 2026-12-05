import Component from "../../component.ts";
import CodeBlock from "../../shared/code-block.ts";

/** The recipes of the .NET data access libraries: EF Core and Dapper. */
export default class CSharpRecipes extends Component {
  render(): string {
    return `
  <section class="text-block">
    <h3><a href="https://learn.microsoft.com/ef/core/">EF Core</a></h3>
    <p>
      The model sets the length and the binary collation of the column for each provider, and the unique index where it can't be
      deferred. EF Core can't declare a <i>deferrable</i> constraint, so the PostgreSQL migration creates it with SQL. The list takes the entities through the functions that read
      them, so they don't need to implement <code>IPositioned</code>, and the change tracker saves only the rows the list changed.
    </p>
  </section>
  ${new CodeBlock("orm-efcore-model", "csharp", `
    public sealed class Task
    {
        public int Id { get; set; }
        public int ListId { get; set; }
        public string Title { get; set; } = "";
        public string Position { get; set; } = "";
    }

    // In OnModelCreating: the binary collation of each provider (SQLite's default is already binary)
    modelBuilder.Entity<Task>(task =>
    {
        var position = task.Property(t => t.Position).HasMaxLength(25);
        switch (Database.ProviderName)
        {
            case "Npgsql.EntityFrameworkCore.PostgreSQL":
                position.UseCollation("C");
                break;
            case "Microsoft.EntityFrameworkCore.SqlServer":
                position.UseCollation("Latin1_General_100_BIN2_UTF8");
                task.HasIndex(t => new { t.ListId, t.Position }).IsUnique();
                break;
            default: // SQLite: no deferrable constraints, save repairs in two steps
                task.HasIndex(t => new { t.ListId, t.Position }).IsUnique();
                break;
        }
    });

    // In the PostgreSQL migration: one position per list, checked at the end of the transaction
    migrationBuilder.Sql(
        "ALTER TABLE tasks ADD CONSTRAINT tasks_position UNIQUE (list_id, position) DEFERRABLE INITIALLY DEFERRED");
  `)}
  ${new CodeBlock("orm-efcore", "csharp", `
    using Microsoft.EntityFrameworkCore;
    using Nona.Staquia;

    var list = new LexicalList<int, Task>(
        Staquia.Alphabet(),
        id: task => task.Id,
        position: task => task.Position,
        setPosition: (task, position) => task.Position = position);

    // Reading: the rows of the list in their order
    var rows = await db.Tasks.Where(t => t.ListId == listId).OrderBy(t => t.Position).ToListAsync();
    if (!list.Load(rows).TryGetValue(out _, out var loadError))
        logger.LogError("The tasks of list {ListId} can't be loaded: {Error}", listId, loadError.Message);

    // A move: SaveChanges updates the only row that changed
    var moved = list.Move(taskId, after: previous, before: next);
    if (moved.IsOk)
        await db.SaveChangesAsync();
    else if (moved.Error.Kind == LexicalErrorKind.Position && list.Repair(taskId).IsOk)
        await db.SaveChangesAsync(); // A full gap: every affected row in one transaction
    else
        logger.LogWarning("The task {TaskId} can't be moved: {Error}", taskId, moved.Error.Message);
  `)}
  <section class="text-block">
    <p>
      SQL Server has no deferrable constraints: it checks a unique index after every statement, so the rows of a
      <code>Repair</code> must be written with one statement, for example a single <code>UPDATE ... FROM (VALUES ...)</code>
      with every affected id and position.
    </p>
    <h3><a href="https://github.com/DapperLib/Dapper">Dapper</a></h3>
    <p>With plain SQL, the list tells you which rows to write and Dapper writes them:</p>
  </section>
  ${new CodeBlock("orm-dapper", "csharp", `
    using Dapper;
    using Nona.Staquia;

    var rows = await connection.QueryAsync<TaskRow>(
        "SELECT id, title, position FROM tasks WHERE list_id = @listId ORDER BY position", new { listId });
    var loaded = list.Load(rows);

    if (list.Move(taskId, after: previous, before: next).TryGetValue(out var moved, out var error))
    {
        await connection.ExecuteAsync(
            "UPDATE tasks SET position = @Position WHERE id = @Id", moved.Value); // One row
    }
  `)}`;
  }
}
