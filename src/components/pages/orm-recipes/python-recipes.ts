import Component from "../../component.ts";
import CodeBlock from "../../shared/code-block.ts";
import Link from "../../shared/link.ts";

/** The recipes of the Python ORMs: Django and SQLAlchemy. */
export default class PythonRecipes extends Component {
  render(): string {
    return `
  <section class="text-block">
    <h3><a href="https://docs.djangoproject.com/en/stable/topics/db/models/">Django</a></h3>
    <p>
      Django describes both special parts in the model: <code>db_collation</code> for the binary collation and a
      <code>deferrable</code> unique constraint. <code>makemigrations</code> writes them, so the shared migration above is not
      needed. A model has an <code>id</code> and a <code>position</code> attribute, so the list takes the objects of a
      <code>QuerySet</code> as they are.
    </p>
  </section>
  ${new CodeBlock("orm-django-model", "python", `
    # tasks/models.py
    from django.db import models
    from django.db.models import Deferrable, UniqueConstraint


    class Task(models.Model):
        list_id = models.IntegerField()
        title = models.TextField()
        # The binary collation of PostgreSQL ("C" or "POSIX")
        position = models.CharField(max_length=25, db_collation="POSIX")

        class Meta:
            constraints = [
                # One position per list, checked at the end of the transaction
                UniqueConstraint(fields=["list_id", "position"], name="tasks_position", deferrable=Deferrable.DEFERRED),
            ]
  `)}
  ${new CodeBlock("orm-django", "python", `
    from django.db import transaction
    from staquia import Err, LexicalList, Ok, Staquia

    items = LexicalList(Staquia.alphabet())

    # Reading: the rows of the list in their order
    loaded = items.set(Task.objects.filter(list_id=list_id).order_by("position"))
    if isinstance(loaded, Err):
        logger.error("The tasks of list %s can't be loaded: %s", list_id, loaded.error)

    # A move: save the only row that changed
    match items.move(task_id, after=previous, before=next_id):
        case Ok(moved):
            moved.value.save(update_fields=["position"])
        case Err(error) if error.kind == "position":
            # A full gap: every affected row in one transaction, one query
            with transaction.atomic():
                repaired = items.repair(task_id)
                if isinstance(repaired, Ok):
                    Task.objects.bulk_update([item.value for item in repaired.value], ["position"])
        case Err(error):
            logger.warning("The task %s can't be moved: %s", task_id, error)
  `)}
  <section class="text-block">
    <h3><a href="https://docs.sqlalchemy.org/en/20/orm/quickstart.html">SQLAlchemy</a></h3>
    <p>
      The collation goes in the <code>String</code> type and the constraint in <code>__table_args__</code>, so
      <code>alembic revision --autogenerate</code> writes them (check the generated migration has <code>COLLATE</code> and
      <code>DEFERRABLE</code>). The session tracks the objects: the list writes their <code>position</code> and the commit updates
      only the rows that changed.
    </p>
  </section>
  ${new CodeBlock("orm-sqlalchemy", "python", `
    from sqlalchemy import String, UniqueConstraint, select
    from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column
    from staquia import Err, LexicalList, Ok, Staquia


    class Base(DeclarativeBase):
        pass


    class Task(Base):
        __tablename__ = "tasks"
        # One position per list, checked at the end of the transaction
        __table_args__ = (
            UniqueConstraint("list_id", "position", name="tasks_position", deferrable=True, initially="DEFERRED"),
        )

        id: Mapped[int] = mapped_column(primary_key=True)
        list_id: Mapped[int]
        title: Mapped[str]
        # The binary collation of PostgreSQL ("C" or "POSIX")
        position: Mapped[str] = mapped_column(String(25, collation="POSIX"))


    with Session(engine) as session:
        items = LexicalList(Staquia.alphabet())

        # Reading: the rows of the list in their order
        loaded = items.set(session.scalars(select(Task).where(Task.list_id == list_id).order_by(Task.position)))
        if isinstance(loaded, Err):
            logger.error("The tasks of list %s can't be loaded: %s", list_id, loaded.error)

        # A move: the commit saves the only row that changed
        match items.move(task_id, after=previous, before=next_id):
            case Ok(_):
                session.commit()
            case Err(error) if error.kind == "position":
                # A full gap: every affected row in one transaction
                if items.repair(task_id).ok:
                    session.commit()
            case Err(error):
                logger.warning("The task %s can't be moved: %s", task_id, error)
  `)}
  <section class="text-block">
    <p>
      With SQLite in the tests and PostgreSQL in production, give each database its own column type and constraint: SQLite has no
      <code>"POSIX"</code> collation (its default is already binary) and rejects <code>DEFERRABLE</code>. Save its repairs in two
      steps, as ${new Link("database")} shows.
    </p>
  </section>
  ${new CodeBlock("orm-sqlalchemy-sqlite", "python", `
    __table_args__ = (
        UniqueConstraint("list_id", "position", name="tasks_position", deferrable=True, initially="DEFERRED").ddl_if(dialect="postgresql"),
        UniqueConstraint("list_id", "position", name="tasks_position").ddl_if(dialect="sqlite"),
    )
    position: Mapped[str] = mapped_column(String(25).with_variant(String(25, collation="POSIX"), "postgresql"))
  `)}`;
  }
}
