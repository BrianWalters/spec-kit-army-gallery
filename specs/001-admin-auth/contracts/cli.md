# CLI Contract: Admin Account Creation

**Feature**: 001-admin-auth | **Date**: 2026-02-24

## Command

```bash
npx tsx scripts/create-admin.ts
```

**Purpose**: Create a new admin user account (FR-009). Intended for system operators with direct server access.

**Prerequisite**: The database must already exist and have migrations applied via `npx drizzle-kit migrate`. The script does not create tables or modify the database schema in any way.

## Interactive Prompts

The script prompts sequentially. All prompts block until input is received.

| # | Prompt | Input Type | Display | Validation |
|---|--------|-----------|---------|------------|
| 1 | "Username:" | text | Visible | Alphanumeric, hyphens, underscores; 3–50 chars (FR-012) |
| 2 | "Password:" | password | Hidden (FR-010) | Non-empty |
| 3 | "Confirm password:" | password | Hidden (FR-010) | Must match password (FR-011) |

## Behavior

### Success Flow

1. Connect to the database via `createDatabase()`
2. Verify the database is migrated by attempting a read through `AdminUserRepository` — if the `admin_users` table does not exist, exit with a migration error
3. Prompt for username
4. Validate username format → on failure, display format requirements (FR-013) and re-prompt
5. Check username uniqueness via `AdminUserRepository.findByUsername()` → on duplicate, display "Username already taken" and exit with code 1
6. Prompt for password
7. Prompt for confirm password
8. Compare passwords → on mismatch, display "Passwords do not match" and exit with code 1
9. Hash password with `PasswordHasher.hash()` (bcryptjs, 10 rounds)
10. Insert admin user via `AdminUserRepository.insert()`
11. Display "Admin user '{username}' created successfully"
12. Exit with code 0

### Error Cases

| Condition | Message | Exit Code |
|-----------|---------|-----------|
| Database not migrated | "Database is not migrated. Run 'npx drizzle-kit migrate' first." | 1 |
| Invalid username format | "Username must be 3–50 characters and contain only letters, numbers, hyphens, and underscores." | 1 |
| Username already exists | "Username '{username}' is already taken." | 1 |
| Passwords don't match | "Passwords do not match." | 1 |
| Non-interactive terminal | "This script requires an interactive terminal." | 1 |
| Database connection failure | "Failed to connect to database: {error}" | 1 |

### Interruption Safety

If the script is interrupted (Ctrl+C) at any point before the database insert, no partial account is created (spec edge case). The database insert is the single atomic operation.

## Database Access Rules

- The script MUST NOT execute raw SQL queries (`db.run(sql`...`)`)
- The script MUST NOT create tables, indexes, or run migrations
- All database reads and writes MUST go through `AdminUserRepository`
- The script verifies migration status by attempting a repository operation and catching errors from missing tables

## Dependencies

The script directly instantiates its own database connection and repository (it runs outside the Astro server context). It uses:

- `@inquirer/prompts` — `input()` and `password()` functions
- `PasswordHasher` — `hash()` method for password hashing
- `AdminUserRepository` — for `findByUsername()` and `insert()` (all database access)
- Database connection factory from `src/db/connection.ts`
