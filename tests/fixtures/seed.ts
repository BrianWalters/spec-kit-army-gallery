import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import type { AppDatabase } from "../../src/db/connection.js";
import { AdminUserFactory } from "../factories/AdminUserFactory.js";
import { SessionFactory } from "../factories/SessionFactory.js";

export function applyMigrations(db: AppDatabase) {
  migrate(db, { migrationsFolder: "./src/db/migrations" });
}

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
