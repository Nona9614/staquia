import Component from "../../component.ts";
import CodeBlock from "../../shared/code-block.ts";
import Link from "../../shared/link.ts";

/** The recipes of the Java data access libraries: JPA (Hibernate, Spring Data) and Spring's JdbcTemplate. */
export default class JavaRecipes extends Component {
  render(): string {
    return `
  <section class="text-block">
    <h3><a href="https://spring.io/projects/spring-data-jpa">JPA and Spring Data</a></h3>
    <p>
      The entity implements <code>Positioned</code> with the getters it already has, so <code>LexicalList.of</code> takes it as it
      is, and the persistence context saves only the rows the list changed. This replaces an <code>@OrderColumn</code>, which
      Hibernate rewrites for every row of the list after a move. JPA can't declare the collation or a <i>deferrable</i>
      constraint, so they go in the SQL migration above (a Flyway or Liquibase script).
    </p>
  </section>
  ${new CodeBlock("orm-jpa-entity", "java", `
    import jakarta.persistence.*;
    import java.util.List;
    import nona.staquia.Positioned;
    import org.springframework.data.jpa.repository.JpaRepository;

    @Entity
    @Table(name = "tasks")
    public class Task implements Positioned<Long> {
        @Id @GeneratedValue private Long id;
        @Column(name = "list_id") private long listId;
        private String title;
        @Column(length = 25, nullable = false) private String position = ""; // COLLATE in the migration

        public Long getId() { return id; }
        public String getPosition() { return position; }
        public void setPosition(String position) { this.position = position; }
    }

    public interface TaskRepository extends JpaRepository<Task, Long> {
        List<Task> findByListIdOrderByPositionAsc(long listId);
    }
  `)}
  ${new CodeBlock("orm-jpa", "java", `
    import nona.staquia.*;
    import org.springframework.transaction.annotation.Transactional;

    @Transactional
    public void move(long listId, long taskId, Long previous, Long next) {
        LexicalList<Long, Task> list = LexicalList.of(Staquia.alphabet());

        // Reading: the rows of the list in their order
        var loaded = list.load(tasks.findByListIdOrderByPositionAsc(listId));
        if (loaded.isErr()) throw new IllegalStateException(loaded.error().message());

        // A move: the commit updates the only row that changed
        var moved = list.move(taskId, previous, next);
        if (moved.isErr() && moved.error().kind() == LexicalError.Kind.POSITION) {
            // A full gap: every affected row in the same transaction, then the move again
            list.repair(previous != null ? previous : next);
            moved = list.move(taskId, previous, next);
        }
        if (moved.isErr()) log.warn("The task {} can't be moved: {}", taskId, moved.error().message());
    }
  `)}
  <section class="text-block">
    <p>
      SQL Server and MySQL have no deferrable constraints, so save the rows of a <code>repair</code> in two steps, as
      ${new Link("database")} shows (on SQL Server a single <code>UPDATE ... FROM (VALUES ...)</code> with every affected row also
      works; MySQL checks every row on its own).
    </p>
    <h3><a href="https://docs.spring.io/spring-framework/reference/data-access/jdbc.html">JdbcTemplate</a></h3>
    <p>With plain SQL, the list tells you which rows to write and the template writes them:</p>
  </section>
  ${new CodeBlock("orm-jdbc", "java", `
    import nona.staquia.*;

    var rows = jdbc.query(
        "SELECT id, title, position FROM tasks WHERE list_id = ? ORDER BY position",
        (row, index) -> new TaskRow(row.getLong("id"), row.getString("title"), row.getString("position")), listId);
    var loaded = list.load(rows);

    var moved = list.move(taskId, previous, next);
    if (moved.isOk()) {
        var item = moved.value();
        jdbc.update("UPDATE tasks SET position = ? WHERE id = ?", item.position().toString(), item.id()); // One row
    }
  `)}`;
  }
}
