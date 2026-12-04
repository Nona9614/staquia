import Component from "../../component.ts";
import CodeBlock from "../../shared/code-block.ts";

/** The recipes of the JavaScript ORMs: Prisma, Drizzle, TypeORM and Kysely. */
export default class JavaScriptRecipes extends Component {
  render(): string {
    return `
  <section class="text-block">
    <h3><a href="https://www.prisma.io/docs/orm/prisma-migrate">Prisma</a></h3>
    <p>
      The schema declares the column. Create the migration with <code>prisma migrate dev --create-only</code>, add the two lines of
      the shared migration at the end of its <code>migration.sql</code>, then apply it with <code>prisma migrate dev</code>.
    </p>
  </section>
  ${new CodeBlock("orm-prisma-schema", "prisma", `
    model Task {
      id       Int    @id @default(autoincrement())
      listId   Int    @map("list_id")
      title    String
      // The collation and the unique constraint are added in migration.sql
      position String @db.VarChar(25)

      @@map("tasks")
    }
  `)}
  ${new CodeBlock("orm-prisma-queries", "typescript", `
    import { PrismaClient, Prisma } from "@prisma/client";
    import Staquia, { LexicalList } from "staquia";

    const prisma = new PrismaClient();
    const list = new LexicalList(Staquia.alphabet());

    // Reading: the rows of the list in their order
    list.set(await prisma.task.findMany({ where: { listId }, orderBy: { position: "asc" } })).expect("rows sorted by position");

    // A move: save the only row that changed
    const moved = list.move(id, previousId, nextId);
    if (moved.ok) {
      await prisma.task.update({ where: { id }, data: { position: moved.value.position.toString() } });
    }

    // A repair: every affected row in one transaction
    const repaired = list.repair(id);
    if (repaired.ok) {
      await prisma.$transaction(
        repaired.value.map((item) => prisma.task.update({ where: { id: item.id }, data: { position: item.position.toString() } })),
      );
    }

    const isUniqueViolation = (error: unknown) =>
      error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
  `)}
  <section class="text-block">
    <h3><a href="https://orm.drizzle.team/docs/kit-custom-migrations">Drizzle</a></h3>
    <p>
      The table in TypeScript. <code>drizzle-kit generate</code> creates the table; the two lines of the shared migration go in a
      custom migration made with <code>drizzle-kit generate --custom</code>, applied after it.
    </p>
  </section>
  ${new CodeBlock("orm-drizzle", "typescript", `
    import { asc, eq } from "drizzle-orm";
    import { integer, pgTable, serial, text, varchar } from "drizzle-orm/pg-core";

    export const tasks = pgTable("tasks", {
      id: serial("id").primaryKey(),
      listId: integer("list_id").notNull(),
      title: text("title").notNull(),
      // The collation and the unique constraint are in the custom migration
      position: varchar("position", { length: 25 }).notNull(),
    });

    // Reading: the rows of the list in their order
    list.set(await db.select().from(tasks).where(eq(tasks.listId, listId)).orderBy(asc(tasks.position))).expect("rows sorted by position");

    // A move: save the only row that changed
    const moved = list.move(id, previousId, nextId);
    if (moved.ok) {
      await db.update(tasks).set({ position: moved.value.position.toString() }).where(eq(tasks.id, id));
    }

    // A repair: every affected row in one transaction
    const repaired = list.repair(id);
    if (repaired.ok) {
      await db.transaction(async (tx) => {
        for (const item of repaired.value) {
          await tx.update(tasks).set({ position: item.position.toString() }).where(eq(tasks.id, item.id));
        }
      });
    }
  `)}
  <section class="text-block">
    <h3><a href="https://typeorm.io/docs/migrations/creating">TypeORM</a></h3>
    <p>
      TypeORM declares the collation on the column. The unique constraint goes in the migration, as its second line: add it to
      the migration made by <code>typeorm migration:generate</code>.
    </p>
  </section>
  ${new CodeBlock("orm-typeorm", "typescript", `
    import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

    @Entity("tasks")
    export class Task {
      @PrimaryGeneratedColumn()
      id!: number;

      @Column({ name: "list_id" })
      listId!: number;

      @Column()
      title!: string;

      // The unique constraint is in the migration: TypeORM can't make it DEFERRABLE
      @Column({ type: "varchar", length: 25, collation: "POSIX" })
      position!: string;
    }

    // Reading: the rows of the list in their order
    const tasks = dataSource.getRepository(Task);
    list.set(await tasks.find({ where: { listId }, order: { position: "ASC" } })).expect("rows sorted by position");

    // A move: save the only row that changed
    const moved = list.move(id, previousId, nextId);
    if (moved.ok) await tasks.update(id, { position: moved.value.position.toString() });

    // A repair: every affected row in one transaction
    const repaired = list.repair(id);
    if (repaired.ok) {
      await dataSource.transaction(async (manager) => {
        for (const item of repaired.value) {
          await manager.update(Task, item.id, { position: item.position.toString() });
        }
      });
    }
  `)}
  <section class="text-block">
    <h3><a href="https://kysely.dev/docs/migrations">Kysely</a></h3>
    <p>
      A query builder with migrations in TypeScript: the table and the constraint are one migration, with the two special parts
      written as SQL.
    </p>
  </section>
  ${new CodeBlock("orm-kysely", "typescript", `
    import { Kysely, sql } from "kysely";

    // migrations/001_tasks.ts
    export async function up(db: Kysely<unknown>) {
      await db.schema
        .createTable("tasks")
        .addColumn("id", "serial", (column) => column.primaryKey())
        .addColumn("list_id", "integer", (column) => column.notNull())
        .addColumn("title", "text", (column) => column.notNull())
        .addColumn("position", sql\`varchar(25) COLLATE "POSIX"\`, (column) => column.notNull())
        .execute();
      await sql\`ALTER TABLE tasks ADD CONSTRAINT tasks_position UNIQUE (list_id, position) DEFERRABLE INITIALLY DEFERRED\`.execute(db);
    }

    // Reading: the rows of the list in their order
    list.set(await db.selectFrom("tasks").selectAll().where("list_id", "=", listId).orderBy("position").execute()).expect("rows sorted by position");

    // A move: save the only row that changed
    const moved = list.move(id, previousId, nextId);
    if (moved.ok) {
      await db.updateTable("tasks").set({ position: moved.value.position.toString() }).where("id", "=", id).execute();
    }

    // A repair: every affected row in one transaction
    const repaired = list.repair(id);
    if (repaired.ok) {
      await db.transaction().execute(async (trx) => {
        for (const item of repaired.value) {
          await trx.updateTable("tasks").set({ position: item.position.toString() }).where("id", "=", item.id).execute();
        }
      });
    }
  `)}`;
  }
}
