import { createSqliteDb } from "./sqlite";
import { createTursoDb, type TursoDb } from "./turso";

function isVercel(): boolean {
  return process.env.VERCEL === "1";
}

// better-sqlite3 (local) runs queries synchronously, libsql (Turso) returns
// promises. Both builders are awaitable and share one SQLite dialect API, so
// the export is typed as the async shape: always `await` a query, never
// rely on a sync result. A union type would make `select({ ... })` and other
// overloaded builders uncallable.
function createDatabase(): TursoDb {
  if (isVercel()) return createTursoDb();

  return createSqliteDb() as unknown as TursoDb;
}

export const db = createDatabase();
