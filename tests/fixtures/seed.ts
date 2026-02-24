import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import type { AppDatabase } from "../../src/db/connection.js";
import { AdminUserFactory } from "../factories/AdminUserFactory.js";
import { SessionFactory } from "../factories/SessionFactory.js";
import { UnitFactory } from "../factories/UnitFactory.js";

export function applyMigrations(db: AppDatabase) {
  migrate(db, { migrationsFolder: "./src/db/migrations" });
}

export function seedTestDatabase(db: AppDatabase) {
  const adminFactory = new AdminUserFactory(db);
  const sessionFactory = new SessionFactory(db);
  const unitFactory = new UnitFactory(db);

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

  const spaceMarine = unitFactory.create({
    name: "Space Marine",
    slug: "space-marine",
    movement: 6,
    toughness: 4,
    save: 3,
    wounds: 2,
    leadership: 6,
    objectiveControl: 1,
    description: "A stalwart defender of the Imperium.",
  });

  const terminator = unitFactory.create({
    name: "Terminator",
    slug: "terminator",
    movement: 5,
    toughness: 5,
    save: 2,
    wounds: 3,
    leadership: 6,
    objectiveControl: 1,
    invulnerabilitySave: 4,
    description: null,
  });

  const guardsman = unitFactory.create({
    name: "Guardsman",
    slug: "guardsman",
    movement: 6,
    toughness: 3,
    save: 5,
    wounds: 1,
    leadership: 7,
    objectiveControl: 2,
  });

  return {
    admin,
    activeSession,
    expiredSession,
    units: { spaceMarine, terminator, guardsman },
  };
}
