# Tasks: Admin Authentication

**Input**: Design documents from `/specs/001-admin-auth/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Included — user input specifies Vitest for unit testing, Playwright for e2e testing, and axe-core for a11y testing. Constitution mandates axe-core on every route.

**Organization**: Tasks grouped by user story (US1 → US2 → US3) to enable independent implementation and testing.

## Format: `[ID] [P?] [Story?] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: Which user story this task belongs to (US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Initialize greenfield Astro project with all dependencies and tool configuration.

- [x] T001 Initialize Astro project with minimal template, install core dependencies (astro, @astrojs/node, drizzle-orm, better-sqlite3, bcryptjs, @inquirer/prompts) and dev dependencies (drizzle-kit, @types/better-sqlite3, @types/bcryptjs, vitest, playwright, @axe-core/playwright, tsx) per specs/001-admin-auth/quickstart.md
- [x] T002 [P] Configure Astro for SSR with Node adapter (output: server, standalone mode) in astro.config.mjs
- [x] T003 [P] Create Drizzle Kit configuration (sqlite dialect, schema at src/db/schema.ts, migrations at src/db/migrations, db at data/app.db) in drizzle.config.ts
- [x] T004 [P] Configure Vitest for TypeScript with in-memory SQLite test environment in vitest.config.ts
- [x] T005 [P] Configure Playwright for e2e testing with axe-core integration in playwright.config.ts

**Checkpoint**: Project builds and dev server starts with `npm run dev`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Database layer, shared utilities, and test infrastructure that MUST be complete before ANY user story

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T006 Define Drizzle schema for admin_users table (id, username, hashed_password, created_at) and sessions table (id, token, admin_user_id FK, created_at) with admin_user_id index in src/db/schema.ts
- [x] T007 Implement database connection factory that returns file-backed SQLite in production and in-memory SQLite when NODE_ENV=test, with WAL journal mode for production in src/db/connection.ts
- [x] T008 Generate initial database migration from schema via drizzle-kit generate into src/db/migrations/
- [x] T009 [P] Implement PasswordHasher class with hash(password) and compare(password, hash) methods using bcryptjs with cost factor 10 in src/lib/auth/PasswordHasher.ts
- [x] T010 [P] Extend Astro env.d.ts to declare Astro.locals.admin type ({ id: number; username: string } | undefined) in src/env.d.ts
- [x] T011 [P] Create AdminLayout component with base HTML document structure (head, body, slot) and BEM-styled CSS in src/layouts/AdminLayout.astro and src/layouts/AdminLayout.css
- [x] T012 [P] Create AdminUserFactory that generates admin user records with sequential usernames and pre-hashed passwords, with overridable fields in tests/factories/AdminUserFactory.ts
- [x] T013 [P] Create SessionFactory that generates session records with random UUID tokens and overridable createdAt for expiry testing in tests/factories/SessionFactory.ts
- [x] T014 Create test fixture seed with standard data set (test-admin user with known password, one active session, one expired session created 25 hours ago) in tests/fixtures/seed.ts
- [x] T015 [P] Add data/ directory to .gitignore to exclude SQLite database files from version control

**Checkpoint**: Foundation ready — `npm run build` succeeds, migrations apply, in-memory test DB works

---

## Phase 3: User Story 1 — Admin Account Creation (Priority: P1) 🎯 MVP

**Goal**: System operators can create admin accounts via a CLI utility with hidden password input and username validation.

**Independent Test**: Run `npx tsx scripts/create-admin.ts`, enter credentials, verify account stored in database with hashed password. Verify duplicate username rejection and password mismatch rejection.

**Acceptance Criteria**: FR-001, FR-002, FR-009, FR-010, FR-011, FR-012, FR-013 | SC-001, SC-006, SC-007

### Tests for User Story 1

- [x] T016 [P] [US1] Write unit tests for PasswordHasher (hash produces valid bcrypt string, compare returns true for correct password, compare returns false for wrong password) in tests/unit/PasswordHasher.test.ts
- [x] T017 [P] [US1] Write unit tests for AdminUserRepository (insert creates record, findByUsername returns matching user, findByUsername returns null for missing user, insert rejects duplicate username) in tests/unit/AdminUserRepository.test.ts

### Implementation for User Story 1

- [x] T018 [US1] Implement IAdminUserRepository interface and AdminUserRepository class with constructor DB injection, findByUsername, and insert methods per data-model.md repository interface in src/repositories/AdminUserRepository.ts
- [x] T019 [US1] Implement create-admin CLI script: detect interactive terminal, prompt for username (visible, validated against /^[a-zA-Z0-9_-]{3,50}$/), password (hidden), confirm password (hidden), validate match, check uniqueness via AdminUserRepository, hash via PasswordHasher, insert via AdminUserRepository, per contracts/cli.md in scripts/create-admin.ts

**Checkpoint**: `npx tsx scripts/create-admin.ts` creates admin accounts; unit tests pass for PasswordHasher and AdminUserRepository

---

## Phase 4: User Story 2 — Admin Login (Priority: P2)

**Goal**: Admins can log in at /admin/login with username and password, receive a 24-hour session, and access the protected admin home page at /admin.

**Independent Test**: Navigate to /admin — redirected to /admin/login. Submit valid credentials — redirected to /admin with session cookie. Submit invalid credentials — generic error shown. Wait 24 hours (or manipulate timestamp) — session expired.

**Acceptance Criteria**: FR-003, FR-004, FR-005, FR-007, FR-008, FR-014 | SC-002, SC-003, SC-004

### Tests for User Story 2

- [x] T020 [P] [US2] Write unit tests for SessionRepository (insert creates session, findValidByToken returns session with admin data, findValidByToken returns null for expired session, deleteByToken removes session, deleteByAdminUserId removes all sessions for user) in tests/unit/SessionRepository.test.ts
- [x] T021 [P] [US2] Write unit tests for AuthService (successful login returns session token, wrong password returns failure, unknown username returns failure, login replaces existing session for same user) in tests/unit/AuthService.test.ts
- [x] T022 [US2] Write e2e test for admin login flow: visit /admin redirects to /admin/login, valid login redirects to /admin, invalid credentials show generic error, run axe-core a11y check on /admin/login page in tests/e2e/admin-login.spec.ts

### Implementation for User Story 2

- [x] T023 [P] [US2] Implement ISessionRepository interface and SessionRepository class with constructor DB injection, findValidByToken (join with admin_users, filter expired via 24-hour check), insert, deleteByToken, deleteByAdminUserId methods per data-model.md in src/repositories/SessionRepository.ts
- [x] T024 [P] [US2] Implement SessionManager class with createSession (generate crypto.randomUUID token, delete old sessions for user, insert new session), validateSession (delegate to repository), and terminateSession (delete by token) methods in src/lib/auth/SessionManager.ts
- [x] T025 [US2] Implement AuthService class with constructor injection of AdminUserRepository, PasswordHasher, and SessionManager; login method verifies credentials and delegates session creation in src/lib/auth/AuthService.ts
- [x] T026 [US2] Implement LoginFormHandler class with constructor injection of AuthService; process method extracts username/password from Request FormData, validates non-empty, calls AuthService.login, returns success (with token) or failure (with error message) in src/lib/forms/LoginFormHandler.ts
- [x] T027 [US2] Implement auth middleware: read session_token cookie, skip for /admin/login path, validate via SessionRepository.findValidByToken, redirect to /admin/login if invalid, set Astro.locals.admin if valid, per contracts/routes.md middleware contract in src/middleware/index.ts
- [x] T028 [P] [US2] Create LoginForm component with BEM block (login-form), username text input, password input, submit button, conditional error message display in src/components/admin/LoginForm/LoginForm.astro and src/components/admin/LoginForm/LoginForm.css
- [x] T029 [US2] Create login page: on GET render LoginForm via AdminLayout, on POST delegate to LoginFormHandler, on success set session_token cookie (HttpOnly, Secure, SameSite=Lax, Path=/admin, Max-Age=86400) and redirect to /admin, on failure re-render with error per contracts/routes.md in src/pages/admin/login.astro
- [x] T030 [US2] Create protected admin home page displaying welcome message with admin username from Astro.locals.admin in src/pages/admin/index.astro

**Checkpoint**: Full login flow works end-to-end — unauthenticated users redirected, valid credentials create session, invalid credentials show error; all unit tests and e2e tests pass

---

## Phase 5: User Story 3 — Admin Logout (Priority: P3)

**Goal**: Logged-in admins can terminate their session, which immediately prevents access to protected resources.

**Independent Test**: Log in, trigger logout at /admin/logout, verify redirect to /admin/login. Attempt to access /admin — redirected to login. Verify old session token is rejected.

**Acceptance Criteria**: FR-006 | SC-005

### Tests for User Story 3

- [x] T031 [US3] Write e2e test for admin logout flow: log in first, POST to /admin/logout, verify redirect to /admin/login, verify /admin now redirects to login, verify old session cookie is invalid, run axe-core a11y check on all visited routes in tests/e2e/admin-logout.spec.ts

### Implementation for User Story 3

- [x] T032 [US3] Create logout POST endpoint: read session_token cookie, delete session via SessionRepository.deleteByToken, clear session_token cookie (Max-Age=0), redirect to /admin/login per contracts/routes.md in src/pages/admin/logout.ts

**Checkpoint**: Complete auth lifecycle works — create account → login → access protected page → logout → redirected to login

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Validation, cleanup, and cross-cutting improvements

- [x] T033 [P] Verify every Astro component has a matching BEM CSS file with a single BEM block per constitution principle II
- [x] T034 [P] Verify all classes use constructor dependency injection with no internal instantiation per constitution principle III
- [x] T035 Run full quickstart.md validation: fresh setup through complete authentication lifecycle (create admin, login, access /admin, logout, verify redirect)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 completion — BLOCKS all user stories
- **US1 (Phase 3)**: Depends on Phase 2 completion — first story, foundational for all auth
- **US2 (Phase 4)**: Depends on Phase 2 completion; benefits from US1 (need admin accounts to test login manually, though e2e tests can use fixtures)
- **US3 (Phase 5)**: Depends on Phase 2 completion and US2 (need login to test logout)
- **Polish (Phase 6)**: Depends on all user stories being complete

### User Story Dependencies

- **US1 (P1)**: Can start immediately after Phase 2 — no dependency on other stories
- **US2 (P2)**: Can start after Phase 2 — shares AdminUserRepository with US1 but can proceed in parallel using test fixtures; e2e tests need an admin account (via fixtures or create-admin)
- **US3 (P3)**: Depends on US2 — requires auth middleware and login flow to test logout

### Within Each User Story

- Tests SHOULD be written first and verified to FAIL before implementation
- Repository classes before service classes
- Service classes before form handlers and middleware
- Core logic before Astro page integration
- Unit tests before e2e tests

### Parallel Opportunities

**Phase 1** (after T001):
- T002, T003, T004, T005 — all config files, independent

**Phase 2** (after T006–T008):
- T009, T010, T011, T012, T013, T015 — all independent files

**Phase 3**:
- T016, T017 — test files can be written in parallel
- T018 — can start in parallel with tests (or after if TDD)

**Phase 4** (after Phase 2):
- T020, T021 — test files can be written in parallel
- T023, T024 — SessionRepository and SessionManager are independent files
- T028 — LoginForm component is independent from service layer

---

## Parallel Example: User Story 2

```text
# Batch 1 — Write tests and independent components in parallel:
T020: Unit tests for SessionRepository in tests/unit/SessionRepository.test.ts
T021: Unit tests for AuthService in tests/unit/AuthService.test.ts
T023: SessionRepository implementation in src/repositories/SessionRepository.ts
T024: SessionManager implementation in src/lib/auth/SessionManager.ts
T028: LoginForm component in src/components/admin/LoginForm/

# Batch 2 — Service layer (depends on repositories):
T025: AuthService in src/lib/auth/AuthService.ts
T026: LoginFormHandler in src/lib/forms/LoginFormHandler.ts

# Batch 3 — Integration layer (depends on services):
T027: Auth middleware in src/middleware/index.ts
T029: Login page in src/pages/admin/login.astro
T030: Admin home page in src/pages/admin/index.astro

# Batch 4 — E2E validation:
T022: E2E login test in tests/e2e/admin-login.spec.ts
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup — Astro project initialized
2. Complete Phase 2: Foundational — DB schema, connection, shared utilities
3. Complete Phase 3: User Story 1 — Admin account creation via CLI
4. **STOP and VALIDATE**: Run `npx tsx scripts/create-admin.ts` end-to-end
5. Result: Operators can create admin accounts (prerequisite for all other auth)

### Incremental Delivery

1. Setup + Foundational → Foundation ready
2. Add US1 → Admin account creation works → **MVP!**
3. Add US2 → Login flow works → admins can authenticate
4. Add US3 → Logout works → complete auth lifecycle
5. Polish → Constitution compliance verified, quickstart validated

---

## Notes

- [P] tasks = different files, no dependencies on incomplete tasks in current phase
- [Story] label maps task to specific user story for traceability
- Each user story is independently testable at its checkpoint
- Commit after each task or logical group
- All e2e tests must include axe-core a11y checks per constitution principle VI
- All repository classes must implement a TypeScript interface per constitution principle V
- All CSS must use BEM naming with one block per file per constitution principle II
