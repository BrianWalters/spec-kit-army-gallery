import { input, password } from "@inquirer/prompts";
import { createDatabase } from "../src/db/connection.js";
import { AdminUserRepository } from "../src/repositories/AdminUserRepository.js";
import { PasswordHasher } from "../src/auth/PasswordHasher.js";

const USERNAME_PATTERN = /^[a-zA-Z0-9_-]{3,50}$/;

async function main() {
  if (!process.stdin.isTTY) {
    console.error("This script requires an interactive terminal.");
    process.exit(1);
  }

  let db;
  try {
    db = createDatabase();
  } catch (error) {
    console.error(`Failed to connect to database: ${error}`);
    process.exit(1);
  }

  const repo = new AdminUserRepository(db);

  try {
    repo.findByUsername("__migration_check__");
  } catch {
    console.error(
      "Database is not migrated. Run 'npm run migrate' first."
    );
    process.exit(1);
  }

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
