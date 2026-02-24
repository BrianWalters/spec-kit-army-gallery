import { createDatabase } from "../src/db/connection.js";
import { AdminUserRepository } from "../src/repositories/AdminUserRepository.js";
import { SessionRepository } from "../src/repositories/SessionRepository.js";
import { PasswordHasher } from "../src/auth/PasswordHasher.js";
import { AdminUserFactory } from "../tests/factories/AdminUserFactory.js";
import { SessionFactory } from "../tests/factories/SessionFactory.js";

const db = createDatabase();
const adminUserRepo = new AdminUserRepository(db);

try {
  adminUserRepo.findByUsername("__migration_check__");
} catch {
  console.error(
    "Database is not migrated. Run 'npm run migrate' first."
  );
  process.exit(1);
}

const hasher = new PasswordHasher();
const adminFactory = new AdminUserFactory(db);
const sessionFactory = new SessionFactory(db);

const existing = adminUserRepo.findByUsername("test-admin");
if (existing) {
  console.log("Fixtures already seeded (test-admin exists). Skipping.");
  process.exit(0);
}

const admin = adminFactory.create({
  username: "test-admin",
  hashedPassword: hasher.hash("password"),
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

console.log(`Seeded fixtures: admin '${admin.username}', 1 active session, 1 expired session`);
