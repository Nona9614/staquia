import Component from "../../component.ts";
import CodeBlock from "../../shared/code-block.ts";

/** The recipes of the Rust ORMs: SQLx, Diesel and SeaORM. */
export default class RustRecipes extends Component {
  render(): string {
    return `
  <section class="text-block">
    <h3><a href="https://github.com/launchbadge/sqlx">SQLx</a></h3>
    <p>
      Its migrations are plain SQL (<code>sqlx migrate add tasks</code>), so the table and the shared migration are one file, and the
      row is a struct that implements <code>Item</code>.
    </p>
  </section>
  ${new CodeBlock("orm-sqlx-migration", "sql", `
    -- migrations/<timestamp>_tasks.sql
    CREATE TABLE tasks (
      id       serial PRIMARY KEY,
      list_id  integer NOT NULL,
      title    text NOT NULL,
      position varchar(25) COLLATE "POSIX" NOT NULL,
      CONSTRAINT tasks_position UNIQUE (list_id, position) DEFERRABLE INITIALLY DEFERRED
    );
  `)}
  ${new CodeBlock("orm-sqlx", "rust", `
    use staquia::{Item, LexicalList, Position, Staquia};

    #[derive(sqlx::FromRow)]
    struct Task {
        id: i32,
        list_id: i32,
        title: String,
        position: String,
    }

    impl Item for Task {
        type Id = i32;
        fn id(&self) -> &i32 { &self.id }
        fn position(&self) -> &str { &self.position }
        fn set_position(&mut self, position: &Position) { self.position = position.to_string(); }
    }

    // Reading: the rows of the list in their order
    let rows: Vec<Task> = sqlx::query_as("SELECT * FROM tasks WHERE list_id = $1 ORDER BY position")
        .bind(list_id)
        .fetch_all(&pool)
        .await?;
    let mut list = LexicalList::new(Staquia::alphabet());
    list.set(rows)?;

    // A move: save the only row that changed
    let moved = list.move_to(&id, previous.as_ref(), next.as_ref())?;
    sqlx::query("UPDATE tasks SET position = $1 WHERE id = $2")
        .bind(&moved.value().position)
        .bind(id)
        .execute(&pool)
        .await?;

    // A repair: every affected row in one transaction
    let mut tx = pool.begin().await?;
    for item in list.repair(&id)? {
        sqlx::query("UPDATE tasks SET position = $1 WHERE id = $2")
            .bind(item.position().to_string())
            .bind(*item.id())
            .execute(&mut *tx)
            .await?;
    }
    tx.commit().await?;
  `)}
  <section class="text-block">
    <h3><a href="https://diesel.rs/guides/getting-started">Diesel</a></h3>
    <p>
      <code>diesel migration generate tasks</code> makes an <code>up.sql</code>: put the SQLx table above in it, and Diesel writes
      the <code>table!</code> of <code>schema.rs</code> from the database. The queries are synchronous, with a
      <code>&amp;mut PgConnection</code>.
    </p>
  </section>
  ${new CodeBlock("orm-diesel", "rust", `
    use diesel::prelude::*;
    use crate::schema::tasks;

    #[derive(Queryable, Selectable)]
    #[diesel(table_name = tasks)]
    struct Task {
        id: i32,
        list_id: i32,
        title: String,
        position: String,
    }
    // impl Item for Task, as in the SQLx recipe

    // Reading: the rows of the list in their order
    let rows = tasks::table
        .filter(tasks::list_id.eq(list_id))
        .order(tasks::position.asc())
        .select(Task::as_select())
        .load(conn)?;
    list.set(rows)?;

    // A move: save the only row that changed
    let moved = list.move_to(&id, previous.as_ref(), next.as_ref())?;
    diesel::update(tasks::table.find(id))
        .set(tasks::position.eq(&moved.value().position))
        .execute(conn)?;

    // A repair: every affected row in one transaction
    let repaired = list.repair(&id)?;
    conn.transaction(|conn| {
        for item in &repaired {
            diesel::update(tasks::table.find(*item.id()))
                .set(tasks::position.eq(item.position().to_string()))
                .execute(conn)?;
        }
        Ok::<_, diesel::result::Error>(())
    })?;
  `)}
  <section class="text-block">
    <h3><a href="https://www.sea-ql.org/SeaORM/docs/migration/writing-migration/">SeaORM</a></h3>
    <p>
      The entity declares the length. In the migration that creates the table, run the two lines of the shared migration with
      <code>execute_unprepared</code>. The entity's <code>Model</code> implements <code>Item</code> like any struct.
    </p>
  </section>
  ${new CodeBlock("orm-seaorm", "rust", `
    use sea_orm::{entity::prelude::*, ActiveValue::Set, QueryOrder, TransactionTrait};

    #[derive(Clone, Debug, PartialEq, DeriveEntityModel)]
    #[sea_orm(table_name = "tasks")]
    pub struct Model {
        #[sea_orm(primary_key)]
        pub id: i32,
        pub list_id: i32,
        pub title: String,
        #[sea_orm(column_type = "String(StringLen::N(25))")]
        pub position: String,
    }
    // impl Item for Model, as in the SQLx recipe

    // In the migration, after creating the table
    manager.get_connection().execute_unprepared(r#"ALTER TABLE tasks ALTER COLUMN position TYPE varchar(25) COLLATE "POSIX""#).await?;
    manager.get_connection().execute_unprepared(
        "ALTER TABLE tasks ADD CONSTRAINT tasks_position UNIQUE (list_id, position) DEFERRABLE INITIALLY DEFERRED",
    ).await?;

    // Reading: the rows of the list in their order
    let rows = Entity::find().filter(Column::ListId.eq(list_id)).order_by_asc(Column::Position).all(&db).await?;
    list.set(rows)?;

    // A move: save the only row that changed
    let position = list.move_to(&id, previous.as_ref(), next.as_ref())?.value().position.clone();
    ActiveModel { id: Set(id), position: Set(position), ..Default::default() }.update(&db).await?;

    // A repair: every affected row in one transaction
    let txn = db.begin().await?;
    for item in list.repair(&id)? {
        ActiveModel { id: Set(*item.id()), position: Set(item.position().to_string()), ..Default::default() }
            .update(&txn)
            .await?;
    }
    txn.commit().await?;
  `)}`;
  }
}
