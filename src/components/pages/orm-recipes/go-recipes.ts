import Component from "../../component.ts";
import CodeBlock from "../../shared/code-block.ts";
import Link from "../../shared/link.ts";

/** The recipes of the Go data access libraries: GORM and database/sql (also sqlx and pgx). */
export default class GoRecipes extends Component {
  render(): string {
    return `
  <section class="text-block">
    <h3><a href="https://gorm.io">GORM</a></h3>
    <p>
      The list reads the struct through two functions, so the model needs nothing else. The list keeps copies of the rows: save
      the values it returns. GORM's <code>AutoMigrate</code> can't declare the collation or a <i>deferrable</i> constraint, so
      they go in the SQL migration above (golang-migrate, goose or Atlas).
    </p>
  </section>
  ${new CodeBlock("orm-gorm-model", "go", `
    type Task struct {
    	ID       int64 \`gorm:"primaryKey"\`
    	ListID   int64
    	Title    string
    	Position string \`gorm:"size:25;not null"\` // COLLATE in the migration
    }

    func newList() *staquia.LexicalList[int64, Task] {
    	return staquia.NewList(staquia.Alphabet(),
    		func(t *Task) int64 { return t.ID },
    		func(t *Task) *string { return &t.Position })
    }
  `)}
  ${new CodeBlock("orm-gorm", "go", `
    func moveTask(db *gorm.DB, listID, id, previous, next int64) error {
    	return db.Transaction(func(tx *gorm.DB) error {
    		// Reading: the rows of the list in their order
    		var rows []Task
    		if err := tx.Where("list_id = ?", listID).Order("position").Find(&rows).Error; err != nil {
    			return err
    		}
    		list := newList()
    		if _, err := list.Set(rows); err != nil {
    			return err
    		}

    		// A move: only the moved row changes
    		moved, err := list.Move(id, previous, next)
    		var full *staquia.PositionError
    		if errors.As(err, &full) {
    			// A full gap: every affected row in the same transaction, then the move again
    			repaired, err := list.Repair(previous)
    			if err != nil {
    				return err
    			}
    			for _, item := range repaired {
    				if err := tx.Model(&Task{ID: item.ID}).Update("position", item.Value.Position).Error; err != nil {
    					return err
    				}
    			}
    			moved, err = list.Move(id, previous, next)
    		}
    		if err != nil {
    			return err
    		}
    		return tx.Model(&Task{ID: id}).Update("position", moved.Value.Position).Error
    	})
    }
  `)}
  <section class="text-block">
    <p>
      SQL Server and MySQL have no deferrable constraints, so save the rows of a <code>repair</code> in two steps, as
      ${new Link("database")} shows (on SQL Server a single <code>UPDATE ... FROM (VALUES ...)</code> with every affected row also
      works; MySQL checks every row on its own).
    </p>
    <h3><a href="https://pkg.go.dev/database/sql">database/sql</a>, sqlx and pgx</h3>
    <p>With plain SQL, the list tells you which rows to write:</p>
  </section>
  ${new CodeBlock("orm-database-sql", "go", `
    rows, err := db.QueryContext(ctx, "SELECT id, title, position FROM tasks WHERE list_id = $1 ORDER BY position", listID)
    // ...scan them into tasks, then:
    list := newList()
    if _, err := list.Set(tasks); err != nil {
    	return err
    }

    moved, err := list.Move(id, previous, next)
    if err != nil {
    	return err
    }
    _, err = db.ExecContext(ctx, "UPDATE tasks SET position = $1 WHERE id = $2", moved.Value.Position, moved.ID) // One row
  `)}`;
  }
}
