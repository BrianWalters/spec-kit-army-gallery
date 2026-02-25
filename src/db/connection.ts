import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "./schema.js";

export function createDatabase(dbPath?: string) {
  const resolvedPath = dbPath ?? process.env.DATABASE_PATH;

  if (!resolvedPath && process.env.NODE_ENV === "test") {
    return drizzle(new Database(":memory:"), { schema });
  }

  const sqlite = new Database(resolvedPath ?? "./data/app.db");
  sqlite.pragma("journal_mode = WAL");
  return drizzle(sqlite, { schema });
}

export type AppDatabase = ReturnType<typeof createDatabase>;
