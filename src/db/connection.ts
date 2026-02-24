import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "./schema.js";

export function createDatabase(dbPath?: string) {
  const isTest = process.env.NODE_ENV === "test";
  const sqlite = isTest
    ? new Database(":memory:")
    : new Database(dbPath ?? "./data/app.db");

  if (!isTest) {
    sqlite.pragma("journal_mode = WAL");
  }

  return drizzle(sqlite, { schema });
}

export type AppDatabase = ReturnType<typeof createDatabase>;
