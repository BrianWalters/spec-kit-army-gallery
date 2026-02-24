# Implementation Plan: Admin Authentication

**Branch**: `001-admin-auth` | **Date**: 2026-02-24 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-admin-auth/spec.md`

## Summary

Implement admin authentication for the Spec Kit Army Builder application. This includes a database-backed admin user model with hashed passwords, a server-rendered login page at `/admin/login`, session-based authentication with 24-hour expiry, a logout endpoint at `/admin/logout`, and a CLI utility (executable via `tsx`) for creating admin accounts with hidden password input. The application uses Astro for server-side rendering, Drizzle ORM with SQLite for persistence, and follows the project's layered architecture with repository pattern.

The CLI script assumes the database has already been set up via Drizzle Kit migrations. It does not create tables or run migrations itself. If the database is not migrated, the script exits with a clear error. All database access in the script goes through the `AdminUserRepository` class — no raw SQL queries are permitted.

## Technical Context

**Language/Version**: TypeScript (Astro on Node.js)
**Primary Dependencies**: Astro (routing/SSR), Drizzle ORM (schema/queries), better-sqlite3 (SQLite driver), bcrypt (password hashing), @inquirer/prompts (interactive CLI input), crypto (session token generation)
**Storage**: SQLite via Drizzle ORM (in-memory SQLite when `NODE_ENV=test`)
**Testing**: Vitest (unit/integration), Playwright (e2e), axe-core (a11y within Playwright)
**Target Platform**: Linux server (Docker Compose with NGINX reverse proxy + Astro Node container)
**Project Type**: Web application (server-rendered with Astro SSR)
**Performance Goals**: Standard web response times; login/redirect under 10 seconds per SC-002
**Constraints**: 24-hour session expiry (FR-004/FR-014), no client-side JS unless justified (Constitution IV), passwords never stored in plain text (FR-001/SC-006), CLI script must not modify database schema (migrations handled externally via Drizzle Kit)
**Scale/Scope**: Single admin interface; small number of admin users managed via CLI

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| # | Principle | Status | Notes |
|---|-----------|--------|-------|
| I | Clean Code | PASS | Descriptive naming throughout; small focused functions for auth logic |
| II | BEM Component Styling | PASS | Login page will have a dedicated BEM block and CSS file |
| III | Constructor Dependency Injection | PASS | Repository classes receive DB connection via constructor; auth service receives repositories via constructor |
| IV | Server-Side First | PASS | Login form uses standard HTML form submission; no client-side JS needed |
| V | Layered Architecture | PASS | AdminUserRepository + SessionRepository behind interfaces; LoginForm class for form handling; CLI script accesses DB exclusively through AdminUserRepository |
| VI | Testability by Design | PASS | Repository interfaces enable mocking; Factories for test data; in-memory SQLite for tests; axe-core on /admin/login route |

**Pre-Design Gate Result**: PASS — No violations. All constitution principles are compatible with this feature.

**Post-Design Re-Check** (after Phase 1):

| # | Principle | Status | Verification |
|---|-----------|--------|--------------|
| I | Clean Code | PASS | Data model uses descriptive names; clear module boundaries in source layout |
| II | BEM Component Styling | PASS | LoginForm component has dedicated CSS file with single BEM block |
| III | Constructor DI | PASS | Repository interfaces defined; AuthService and LoginFormHandler receive deps via constructor |
| IV | Server-Side First | PASS | All routes use server-side form POST; no client-side JS in design |
| V | Layered Architecture | PASS | AdminUserRepository and SessionRepository behind interfaces; LoginFormHandler class for forms; CLI script uses only AdminUserRepository — no raw queries |
| VI | Testability by Design | PASS | Factories, fixtures, in-memory SQLite, and axe-core coverage all specified in data-model.md |

**Post-Design Gate Result**: PASS — Design artifacts comply with all constitution principles.

## Project Structure

### Documentation (this feature)

```text
specs/001-admin-auth/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
└── tasks.md             # Phase 2 output (created by /speckit.tasks)
```

### Source Code (repository root)

```text
src/
├── components/
│   └── admin/
│       └── LoginForm/
│           ├── LoginForm.astro
│           └── LoginForm.css
├── db/
│   ├── connection.ts
│   ├── schema.ts
│   └── migrations/
├── layouts/
│   └── AdminLayout.astro
├── auth/
│   ├── AuthService.ts
│   ├── PasswordHasher.ts
│   └── SessionManager.ts
├── forms/
│   └── LoginFormHandler.ts
├── middleware/
│   └── index.ts
├── pages/
│   └── admin/
│       ├── index.astro
│       ├── login.astro
│       └── logout.ts
└── repositories/
    ├── AdminUserRepository.ts
    └── SessionRepository.ts

scripts/
└── create-admin.ts

tests/
├── factories/
│   ├── AdminUserFactory.ts
│   └── SessionFactory.ts
├── fixtures/
│   └── seed.ts
├── unit/
│   ├── AuthService.test.ts
│   ├── PasswordHasher.test.ts
│   ├── AdminUserRepository.test.ts
│   └── SessionRepository.test.ts
└── e2e/
    ├── admin-login.spec.ts
    └── admin-logout.spec.ts
```

**Structure Decision**: Single Astro project structure. The `src/` directory follows Astro conventions for pages, components, and layouts. Domain logic lives in `src/auth/`, `src/forms/`, and `src/repositories/` to maintain the layered architecture. The CLI script lives in `scripts/` at the repo root since it runs outside the Astro server context.

## Complexity Tracking

> No constitution violations detected. This table is intentionally empty.

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| — | — | — |
