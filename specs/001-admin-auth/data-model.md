# Data Model: Admin Authentication

**Feature**: 001-admin-auth | **Date**: 2026-02-24

## Entities

### AdminUser

Represents a person with administrative access to the system.

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| `id` | integer | PRIMARY KEY, autoincrement | Internal identifier |
| `username` | text | UNIQUE, NOT NULL | 3–50 chars; alphanumeric, hyphens, underscores only (FR-012) |
| `hashedPassword` | text | NOT NULL | bcrypt hash string; never stores plain-text (FR-001) |
| `createdAt` | text | NOT NULL, DEFAULT CURRENT_TIMESTAMP | ISO 8601 timestamp |

**Validation Rules**:
- `username`: Must match `/^[a-zA-Z0-9_-]{3,50}$/` (FR-012)
- `hashedPassword`: Must be a valid bcrypt hash string (enforced at service layer)
- Duplicate usernames are rejected at both DB (UNIQUE constraint) and application level (FR-002)

**Drizzle Schema**:

```typescript
import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

export const adminUsers = sqliteTable("admin_users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  username: text("username").notNull().unique(),
  hashedPassword: text("hashed_password").notNull(),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});
```

---

### Session

Represents an authenticated login period for an admin user.

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| `id` | integer | PRIMARY KEY, autoincrement | Internal identifier |
| `token` | text | UNIQUE, NOT NULL | Cryptographically random UUID (stored in HTTP-only cookie) |
| `adminUserId` | integer | NOT NULL, REFERENCES admin_users(id) | The authenticated admin |
| `createdAt` | text | NOT NULL, DEFAULT CURRENT_TIMESTAMP | Session start; expiry = createdAt + 24 hours (FR-004) |

**Validation Rules**:
- `token`: Generated via `crypto.randomUUID()`; checked for uniqueness at DB level
- `adminUserId`: Must reference an existing AdminUser
- Expiry is not a stored field — computed at query time as `createdAt + 24 hours` (FR-014)
- When an admin logs in while already having a session, the old session is deleted before creating a new one (spec assumption)

**Drizzle Schema**:

```typescript
export const sessions = sqliteTable("sessions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  token: text("token").notNull().unique(),
  adminUserId: integer("admin_user_id")
    .notNull()
    .references(() => adminUsers.id),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});
```

---

## Relationships

```text
AdminUser 1 ──── 0..1 Session
```

- An `AdminUser` has zero or one active `Session` (old sessions are deleted on re-login or logout)
- A `Session` belongs to exactly one `AdminUser`
- Deleting an admin user should cascade-delete their session (enforced at application level during account management)

## Indexes

| Table | Column(s) | Type | Rationale |
|-------|-----------|------|-----------|
| `admin_users` | `username` | UNIQUE | Enforces FR-002; fast lookup during login |
| `sessions` | `token` | UNIQUE | Primary lookup path for session validation on every request |
| `sessions` | `admin_user_id` | INDEX | Fast lookup when deleting old sessions on re-login |

The `username` and `token` unique indexes are created implicitly by the `.unique()` constraint in Drizzle. The `admin_user_id` index should be added explicitly:

```typescript
import { index } from "drizzle-orm/sqlite-core";

export const sessions = sqliteTable(
  "sessions",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    token: text("token").notNull().unique(),
    adminUserId: integer("admin_user_id")
      .notNull()
      .references(() => adminUsers.id),
    createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    index("sessions_admin_user_id_idx").on(table.adminUserId),
  ]
);
```

## State Transitions

### Session Lifecycle

```text
[No Session] ──login──→ [Active] ──logout──→ [Deleted]
                           │                      ↑
                           ├──re-login──→ [Old Deleted] → [New Active]
                           │
                           └──24h elapsed──→ [Expired (stale row)]
```

- **Login**: Creates a new session row. If a session already exists for the admin, delete it first.
- **Logout**: Deletes the session row by token (FR-006).
- **Expiry**: Session rows are not automatically deleted. The `SessionRepository.findValidByToken()` method checks `createdAt + 24h > now`. Expired rows may be cleaned up by a future maintenance task but are functionally inert.

## Repository Interfaces

### AdminUserRepository

```typescript
interface IAdminUserRepository {
  findByUsername(username: string): AdminUserRow | null;
  insert(data: { username: string; hashedPassword: string }): AdminUserRow;
}
```

### SessionRepository

```typescript
interface ISessionRepository {
  findValidByToken(token: string): SessionWithAdmin | null;
  insert(data: { token: string; adminUserId: number }): SessionRow;
  deleteByToken(token: string): void;
  deleteByAdminUserId(adminUserId: number): void;
}
```

`SessionWithAdmin` joins the session with its associated admin user data to avoid a second query in middleware.

## Test Support

### AdminUserFactory

Generates `AdminUser` records with:
- Sequential usernames: `admin-1`, `admin-2`, etc.
- Pre-hashed password (hash of `"password"`) for fast test setup
- Overridable fields via partial input

### SessionFactory

Generates `Session` records with:
- Random UUID tokens
- Associated `adminUserId` (requires an existing AdminUser)
- Overridable `createdAt` for testing expiry scenarios (e.g., set to 25 hours ago for expired session tests)

### Fixtures (seed.ts)

Standard test data set:
- One admin user: `username: "test-admin"`, `password: "password"`
- One active session for `test-admin`
- One expired session (created 25 hours ago) for verification of expiry logic
