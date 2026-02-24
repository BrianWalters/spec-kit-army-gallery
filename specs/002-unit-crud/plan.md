# Implementation Plan: Unit CRUD

**Branch**: `002-unit-crud` | **Date**: 2026-02-24 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/002-unit-crud/spec.md`

## Summary

Implement full CRUD for game units in the admin area. This adds a `units` database table with stat-line attributes (movement, toughness, save, wounds, leadership, objective control, invulnerability save), a `UnitRepository` class behind an `IUnitRepository` interface, a `UnitForm` class for validation (via Zod) and persistence, a reusable `FormField` Astro component driven by a `FormField` interface, and admin pages for listing (/admin), creating (/admin/unit/new), editing (/admin/unit/[id]), and deleting units. Success feedback uses a URL query parameter flash message after redirects to the dashboard.

## Technical Context

**Language/Version**: TypeScript (Astro on Node.js)
**Primary Dependencies**: Astro (routing/SSR), Drizzle ORM (schema/queries), better-sqlite3 (SQLite driver), Zod (validation — new dependency)
**Storage**: SQLite via Drizzle ORM (in-memory SQLite when `NODE_ENV=test`)
**Testing**: Vitest (unit/integration), Playwright (e2e), axe-core (a11y within Playwright)
**Target Platform**: Linux server (Docker Compose with NGINX reverse proxy + Astro Node container)
**Project Type**: Web application (server-rendered with Astro SSR)
**Performance Goals**: Standard web response times; all CRUD operations responsive per success criteria
**Constraints**: Server-side first (Constitution IV), repository pattern for all DB access (Constitution V), constructor DI (Constitution III), BEM CSS (Constitution II)
**Scale/Scope**: Admin interface; moderate number of units (dozens to low hundreds)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| # | Principle | Status | Notes |
|---|-----------|--------|-------|
| I | Clean Code | PASS | Descriptive naming for Unit entity, repository, form handler; small focused functions |
| II | BEM Component Styling | PASS | FormField, UnitTable, and FlashMessage components each get a BEM block + CSS file |
| III | Constructor Dependency Injection | PASS | UnitRepository receives DB via constructor; UnitForm receives UnitRepository via constructor |
| IV | Server-Side First | PASS* | All forms use standard HTML POST. One client-side exception: `confirm()` dialog for delete confirmation — see Complexity Tracking |
| V | Layered Architecture | PASS | UnitRepository behind IUnitRepository interface with get, find, insert, update, delete methods; UnitForm class for form handling with data loading and submission processing |
| VI | Testability by Design | PASS | IUnitRepository enables mocking; UnitFactory for test data; fixtures updated; axe-core on all new routes |

**Pre-Design Gate Result**: PASS — One justified exception for client-side `confirm()` dialog documented in Complexity Tracking.

**Post-Design Re-Check** (after Phase 1):

| # | Principle | Status | Verification |
|---|-----------|--------|--------------|
| I | Clean Code | PASS | Data model uses descriptive names; slug generation, form handling, and repository are separate modules |
| II | BEM Component Styling | PASS | FormField, UnitTable, FlashMessage each have dedicated CSS file with single BEM block |
| III | Constructor DI | PASS | UnitRepository and UnitForm receive all dependencies via constructor |
| IV | Server-Side First | PASS* | All rendering server-side; only `confirm()` for delete uses client-side JS (justified) |
| V | Layered Architecture | PASS | UnitRepository behind IUnitRepository; UnitForm class handles loading and processing; pages delegate to these |
| VI | Testability by Design | PASS | UnitFactory, updated fixtures, IUnitRepository for mocking, axe-core on /admin, /admin/unit/new, /admin/unit/[id] |

**Post-Design Gate Result**: PASS — Design artifacts comply with all constitution principles.

## Project Structure

### Documentation (this feature)

```text
specs/002-unit-crud/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
│   └── routes.md
└── tasks.md             # Phase 2 output (created by /speckit.tasks)
```

### Source Code (repository root)

```text
src/
├── components/
│   └── admin/
│       ├── LoginForm/
│       │   ├── LoginForm.astro
│       │   └── LoginForm.css
│       ├── FormField/
│       │   ├── FormField.astro          # NEW — renders input/textarea/select from FormField interface
│       │   └── FormField.css            # NEW
│       ├── UnitTable/
│       │   ├── UnitTable.astro          # NEW — renders the unit listing table
│       │   └── UnitTable.css            # NEW
│       └── FlashMessage/
│           ├── FlashMessage.astro       # NEW — renders flash/banner success messages
│           └── FlashMessage.css         # NEW
├── db/
│   ├── connection.ts
│   ├── schema.ts                        # UPDATE — add units table
│   └── migrations/
├── layouts/
│   ├── AdminLayout.astro
│   └── AdminLayout.css
├── auth/
│   ├── AuthService.ts
│   ├── PasswordHasher.ts
│   └── SessionManager.ts
├── forms/
│   ├── LoginFormHandler.ts
│   ├── UnitForm.ts                      # NEW — form handler: validation (Zod), loading, saving
│   ├── fields.ts                        # NEW — FormField interface + unit field definitions
│   └── validation/
│       └── unitSchema.ts                # NEW — Zod validation schema for units
├── middleware/
│   └── index.ts
├── pages/
│   ├── index.astro
│   └── admin/
│       ├── index.astro                  # UPDATE — add unit table + flash message support
│       ├── admin-home.css
│       ├── login.astro
│       ├── logout.ts
│       └── unit/
│           ├── new.astro                # NEW — create unit page
│           └── [id].astro               # NEW — edit unit page (handles update + delete)
├── repositories/
│   ├── AdminUserRepository.ts
│   ├── SessionRepository.ts
│   └── UnitRepository.ts               # NEW — IUnitRepository interface + UnitRepository class
└── lib/
    └── slug.ts                          # NEW — slug generation + deduplication utility

scripts/
├── create-admin.ts
└── fixtures.ts

tests/
├── factories/
│   ├── AdminUserFactory.ts
│   ├── SessionFactory.ts
│   └── UnitFactory.ts                   # NEW
├── fixtures/
│   └── seed.ts                          # UPDATE — add unit seed data
├── unit/
│   ├── AuthService.test.ts
│   ├── PasswordHasher.test.ts
│   ├── AdminUserRepository.test.ts
│   ├── SessionRepository.test.ts
│   ├── UnitRepository.test.ts           # NEW
│   └── UnitForm.test.ts                 # NEW
└── e2e/
    ├── admin-login.spec.ts
    ├── admin-logout.spec.ts
    └── unit-crud.spec.ts                # NEW
```

**Structure Decision**: Extends the existing single Astro project structure from 001-admin-auth. New domain logic in `src/repositories/`, `src/forms/`, and `src/lib/`. New admin pages under `src/pages/admin/unit/`. Reusable components in `src/components/admin/`. Test support in `tests/factories/` and `tests/fixtures/`.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| Client-side `confirm()` dialog for delete (Constitution IV) | Prevents accidental permanent deletion (FR-019). A single inline `onclick="return confirm('...')"` on the delete button. | A server-side confirmation page requires an additional round-trip and a separate route, adding unnecessary complexity for a simple destructive action guard. The inline handler is one line, requires no script imports, and provides immediate feedback. |
