import { sql } from "drizzle-orm";
import { adminUsers, sessions } from "../../src/db/schema.js";
import type { AppDatabase } from "../../src/db/connection.js";
import { AdminUserFactory } from "../factories/AdminUserFactory.js";
import { SessionFactory } from "../factories/SessionFactory.js";

export function seedTestDatabase(db: AppDatabase) {
  const adminFactory = new AdminUserFactory(db);
  const sessionFactory = new SessionFactory(db);

  const admin = adminFactory.create({
    username: "test-admin",
  });

  const activeSession = sessionFactory.create({
    adminUserId: admin.id,
  });

  const twentyFiveHoursAgo = new Date(
    Date.now() - 25 * 60 * 60 * 1000
  ).toISOString();

  const expiredSession = sessionFactory.create({
    adminUserId: admin.id,
    createdAt: twentyFiveHoursAgo,
  });

  return { admin, activeSession, expiredSession };
}

export function createTestTables(db: AppDatabase) {
  db.run(sql`CREATE TABLE IF NOT EXISTS admin_users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    hashed_password TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`);

  db.run(sql`CREATE TABLE IF NOT EXISTS sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    token TEXT NOT NULL UNIQUE,
    admin_user_id INTEGER NOT NULL REFERENCES admin_users(id),
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`);

  db.run(
    sql`CREATE INDEX IF NOT EXISTS sessions_admin_user_id_idx ON sessions(admin_user_id)`
  );
}
