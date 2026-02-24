import { sql } from "drizzle-orm";
import { createDatabase } from "../src/db/connection.js";
import { AdminUserRepository } from "../src/repositories/AdminUserRepository.js";
import { PasswordHasher } from "../src/auth/PasswordHasher.js";

const db = createDatabase();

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

const repo = new AdminUserRepository(db);
const hasher = new PasswordHasher();

const existing = repo.findByUsername("test-admin");
if (!existing) {
  repo.insert({
    username: "test-admin",
    hashedPassword: hasher.hash("password"),
  });
  console.log("Seeded test-admin user");
} else {
  console.log("test-admin already exists");
}
