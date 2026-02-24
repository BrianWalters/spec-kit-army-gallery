import { input, password } from "@inquirer/prompts";
import { createDatabase } from "../src/db/connection.js";
import { AdminUserRepository } from "../src/repositories/AdminUserRepository.js";
import { PasswordHasher } from "../src/auth/PasswordHasher.js";
import { sql } from "drizzle-orm";

const USERNAME_PATTERN = /^[a-zA-Z0-9_-]{3,50}$/;

async function main() {
  if (!process.stdin.isTTY) {
    console.error("This script requires an interactive terminal.");
    process.exit(1);
  }

  let db;
  try {
    db = createDatabase();
    db.run(sql`SELECT 1`);
  } catch (error) {
    console.error(`Failed to connect to database: ${error}`);
    process.exit(1);
  }

  // Apply migrations inline for CLI usage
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

  const username = await input({
    message: "Username:",
    validate(value) {
      if (!USERNAME_PATTERN.test(value)) {
        return "Username must be 3\u201350 characters and contain only letters, numbers, hyphens, and underscores.";
      }
      return true;
    },
  });

  const existing = repo.findByUsername(username);
  if (existing) {
    console.error(`Username '${username}' is already taken.`);
    process.exit(1);
  }

  const pw = await password({
    message: "Password:",
    mask: "*",
  });

  if (!pw) {
    console.error("Password cannot be empty.");
    process.exit(1);
  }

  const confirmPw = await password({
    message: "Confirm password:",
    mask: "*",
  });

  if (pw !== confirmPw) {
    console.error("Passwords do not match.");
    process.exit(1);
  }

  const hashedPassword = hasher.hash(pw);
  repo.insert({ username, hashedPassword });

  console.log(`Admin user '${username}' created successfully`);
  process.exit(0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
