import Component from "../../component.ts";
import CodeBlock from "../../shared/code-block.ts";
import Link from "../../shared/link.ts";

/** The recipes of the Swift data access libraries: Fluent (Vapor) and SQLKit over PostgresNIO. */
export default class SwiftRecipes extends Component {
  render(): string {
    return `
  <section class="text-block">
    <h3><a href="https://docs.vapor.codes/fluent/overview/">Fluent</a></h3>
    <p>
      The model conforms to <code>Positioned</code> with the fields it already has. A model is a class, so the list writes the
      position into your own instance and <code>save(on:)</code> updates that row. Fluent can't declare the collation or a
      <i>deferrable</i> constraint, so they go in the SQL migration above (a raw <code>SQLDatabase</code> query in an
      <code>AsyncMigration</code>).
    </p>
  </section>
  ${new CodeBlock("orm-fluent-model", "swift", `
    import Fluent
    import Staquia

    final class Todo: Model, Positioned, @unchecked Sendable {
        static let schema = "tasks"
        @ID(custom: "id") var id: Int?
        @Field(key: "list_id") var listID: Int
        @Field(key: "title") var title: String
        @Field(key: "position") var position: String // COLLATE in the migration
        init() {}
    }
  `)}
  ${new CodeBlock("orm-fluent", "swift", `
    func move(_ id: Int, after previous: Int?, before next: Int?, in listID: Int, on db: any Database) async throws {
        try await db.transaction { db in
            // Reading: the rows of the list in their order
            let rows = try await Todo.query(on: db).filter(\\.$listID == listID).sort(\\.$position).all()
            var list = LexicalList<Todo>(system: .alphabet)
            try list.set(rows)

            // A move: the list changed only the moved model
            do throws(LexicalError<Int?>) {
                try await list.move(id, after: previous, before: next).value.save(on: db)
            } catch .position(_) {
                // A full gap: every affected row in the same transaction, then the move again
                for item in try list.repair(previous ?? next) {
                    try await item.value.save(on: db)
                }
                try await list.move(id, after: previous, before: next).value.save(on: db)
            }
        }
    }
  `)}
  <section class="text-block">
    <p>
      SQL Server and MySQL have no deferrable constraints, so save the rows of a <code>repair</code> in two steps, as
      ${new Link("database")} shows (on SQL Server a single <code>UPDATE ... FROM (VALUES ...)</code> with every affected row also
      works; MySQL checks every row on its own).
    </p>
    <h3><a href="https://github.com/vapor/sql-kit">SQLKit</a> and PostgresNIO</h3>
    <p>With plain SQL, the list tells you which rows to write:</p>
  </section>
  ${new CodeBlock("orm-sqlkit", "swift", `
    import SQLKit
    import Staquia

    let rows = try await sql.raw("SELECT id, title, position FROM tasks WHERE list_id = \\(bind: listID) ORDER BY position")
        .all(decoding: TaskRow.self)
    var list = LexicalList<TaskRow>(system: .alphabet)
    try list.set(rows)

    let moved = try list.move(id, after: previous, before: next)
    try await sql.raw("UPDATE tasks SET position = \\(bind: moved.value.position) WHERE id = \\(bind: moved.id)").run() // One row
  `)}`;
  }
}
