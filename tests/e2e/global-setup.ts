import fs from "node:fs";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import * as schema from "../../src/db/schema.js";
import { AdminUserFactory } from "../factories/AdminUserFactory.js";
import { SessionFactory } from "../factories/SessionFactory.js";
import { UnitFactory } from "../factories/UnitFactory.js";

export const TEST_DB_PATH = "./data/test-e2e.db";

export default function globalSetup() {
  for (const suffix of ["", "-shm", "-wal"]) {
    const file = TEST_DB_PATH + suffix;
    if (fs.existsSync(file)) {
      fs.unlinkSync(file);
    }
  }

  const sqlite = new Database(TEST_DB_PATH);
  sqlite.pragma("journal_mode = WAL");
  const db = drizzle(sqlite, { schema });

  migrate(db, { migrationsFolder: "./src/db/migrations" });

  const adminFactory = new AdminUserFactory(db);
  const sessionFactory = new SessionFactory(db);
  const unitFactory = new UnitFactory(db);

  const admin = adminFactory.create({ username: "test-admin" });

  sessionFactory.create({ adminUserId: admin.id });

  unitFactory.createStandardSet();

  sqlite.close();
}
