import CodeBlock from "../../shared/code-block.ts";

/** The code sample "database-migrate", in every code language. */
export const databaseMigrate = () =>
  new CodeBlock("database-migrate", "javascript", `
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
  `, swift: `
    // rows: SELECT * FROM tasks WHERE list_id = ? ORDER BY old_order (GRDB, or PostgresNIO)
    var list = LexicalList<TaskRow>(system: .ascii)
    let cleared = rows.map { row in var row = row; row.position = ""; return row }
    let affected = try list.setUntrusted(cleared) // Throws before anything changes, for example a repeated id
    try await db.write { db in
        for item in affected { // Every row, in the old order
            try db.execute(sql: "UPDATE tasks SET position = ? WHERE id = ?", arguments: [item.position.description, item.id])
        }
    }
  `, go: `
    // rows: SELECT * FROM tasks WHERE list_id = $1 ORDER BY old_order (database/sql, sqlx or pgx)
    list := staquia.NewList(staquia.ASCII(), taskID, taskPosition) // func(t *Task) int, func(t *Task) *string
    for i := range rows {
    	rows[i].Position = ""
    }
    affected, err := list.SetUntrusted(rows)
    if err != nil {
    	return fmt.Errorf("nothing changed: %w", err) // For example a repeated id
    }
    tx, err := db.BeginTx(ctx, nil)
    if err != nil {
    	return err
    }
    defer tx.Rollback()
    for _, item := range affected { // Every row, in the old order
    	if _, err := tx.ExecContext(ctx, "UPDATE tasks SET position = $1 WHERE id = $2", item.Position.String(), item.ID); err != nil {
    		return err
    	}
    }
    return tx.Commit()
  ` });

/** The code sample "database-read", in every code language. */
export const databaseRead = () =>
  new CodeBlock("database-read", "javascript", `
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
  `, swift: `
    // SELECT * FROM tasks WHERE list_id = ? ORDER BY position (GRDB, or PostgresNIO)
    let rows = try await db.read { db in try TaskRow.fetchAll(db, sql: sql, arguments: [listID]) }
    var list = LexicalList<TaskRow>(system: system)
    try list.set(rows) // Verifies the order with one comparison per row
  `, go: `
    // SELECT * FROM tasks WHERE list_id = $1 ORDER BY position (database/sql, sqlx or pgx)
    rows, err := queryTasks(ctx, db, listID)
    list := staquia.NewList(system, taskID, taskPosition)
    _, err = list.Set(rows) // Verifies the order with one comparison per row
  ` });

/** The code sample "database-rebalance", in every code language. */
export const databaseRebalance = () =>
  new CodeBlock("database-rebalance", "javascript", `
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
    if isinstance(repaired, Ok):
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
  `, swift: `
    let repaired = try list.repair(previous ?? next!)
    try await db.write { db in
        for item in repaired {
            try db.execute(sql: "UPDATE tasks SET position = ? WHERE id = ?", arguments: [item.position.description, item.id])
        }
    }
  `, go: `
    repaired, err := list.Repair(anchor) // The previous item, or the next one
    if err != nil {
    	return err
    }
    tx, err := db.BeginTx(ctx, nil)
    if err != nil {
    	return err
    }
    defer tx.Rollback()
    for _, item := range repaired {
    	if _, err := tx.ExecContext(ctx, "UPDATE tasks SET position = $1 WHERE id = $2", item.Position.String(), item.ID); err != nil {
    		return err
    	}
    }
    return tx.Commit()
  ` });

/** The code sample "database-validate", in every code language. */
export const databaseValidate = () =>
  new CodeBlock("database-validate", "javascript", `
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
  `, swift: `
    // Vapor: a position over the threshold is still valid
    do throws(PositionError) {
        _ = try system.forge(body.position)
    } catch .thresholdReached {
    } catch {
        throw Abort(.badRequest, reason: "Invalid position")
    }
  `, go: `
    // net/http: a position over the threshold is still valid
    if _, err := system.Forge(body.Position); err != nil && !errors.Is(err, staquia.ErrThresholdReached) {
    	http.Error(w, "Invalid position", http.StatusBadRequest)
    	return
    }
  ` });
