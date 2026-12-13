import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import fs from "fs";
import path from "path";
import * as schema from "./schema";

export function resolveSqlitePath() {
  const rawPath = process.env.SQLITE_DB_PATH || "./local.db";

  return path.isAbsolute(rawPath)
    ? rawPath
    : path.join(/*turbopackIgnore: true*/ process.cwd(), rawPath);
}

export function createSqliteDb() {
  const dbPath = resolveSqlitePath();

  const dir = path.dirname(dbPath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  const sqlite = new Database(dbPath);
  return drizzle(sqlite, { schema });
}

export type SqliteDb = ReturnType<typeof createSqliteDb>;
