# CLI Contract: Admin Account Creation

**Feature**: 001-admin-auth | **Date**: 2026-02-24

## Command

```bash
npx tsx scripts/create-admin.ts
```

**Purpose**: Create a new admin user account (FR-009). Intended for system operators with direct server access.

## Interactive Prompts

The script prompts sequentially. All prompts block until input is received.

| # | Prompt | Input Type | Display | Validation |
|---|--------|-----------|---------|------------|
| 1 | "Username:" | text | Visible | Alphanumeric, hyphens, underscores; 3–50 chars (FR-012) |
| 2 | "Password:" | password | Hidden (FR-010) | Non-empty |
| 3 | "Confirm password:" | password | Hidden (FR-010) | Must match password (FR-011) |

## Behavior

### Success Flow

1. Prompt for username
2. Validate username format → on failure, display format requirements (FR-013) and re-prompt
3. Check username uniqueness → on duplicate, display "Username already taken" and exit with code 1
4. Prompt for password
5. Prompt for confirm password
6. Compare passwords → on mismatch, display "Passwords do not match" and exit with code 1
7. Hash password with bcryptjs (10 rounds)
8. Insert admin user via `AdminUserRepository`
9. Display "Admin user '{username}' created successfully"
10. Exit with code 0

### Error Cases

| Condition | Message | Exit Code |
|-----------|---------|-----------|
| Invalid username format | "Username must be 3–50 characters and contain only letters, numbers, hyphens, and underscores." | 1 |
| Username already exists | "Username '{username}' is already taken." | 1 |
| Passwords don't match | "Passwords do not match." | 1 |
| Non-interactive terminal | "This script requires an interactive terminal." | 1 |
| Database connection failure | "Failed to connect to database: {error}" | 1 |

### Interruption Safety

If the script is interrupted (Ctrl+C) at any point before the database insert, no partial account is created (spec edge case). The database insert is the single atomic operation.

## Dependencies

The script directly instantiates its own database connection and repository (it runs outside the Astro server context). It uses:

- `@inquirer/prompts` — `input()` and `password()` functions
- `bcryptjs` — `hashSync()` for password hashing
- `AdminUserRepository` — for insert and uniqueness check
- Database connection factory from `src/db/connection.ts`
