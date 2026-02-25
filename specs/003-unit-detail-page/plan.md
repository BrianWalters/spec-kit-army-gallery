# Implementation Plan: Unit Detail Page

**Branch**: `003-unit-detail-page` | **Date**: 2026-02-25 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/003-unit-detail-page/spec.md`

## Summary

Add a public-facing unit detail page at `/unit/[slug]` that displays a unit's name (as heading and browser title), a characteristics table with abbreviated column headers (M, T, Sv, W, LD, OC, and conditionally Inv), an optional description, and a breadcrumb for navigation. Non-existent slugs return a 404. The admin dashboard unit table is extended with a "View" link to each unit's front-end page.

## Technical Context

**Language/Version**: TypeScript (Astro on Node.js)
**Primary Dependencies**: Astro (routing/SSR), Drizzle ORM (schema/queries), better-sqlite3 (SQLite driver)
**Storage**: SQLite via Drizzle ORM (in-memory SQLite when `NODE_ENV=test`)
**Testing**: Vitest (unit/integration), Playwright (e2e), axe-core (a11y within Playwright)
**Target Platform**: Linux server (Docker Compose with NGINX reverse proxy + Astro Node container)
**Project Type**: Web application (server-rendered with Astro SSR)
**Performance Goals**: Detail page loads within 2 seconds (SC-001)
**Constraints**: Server-side first (Constitution IV), repository pattern (Constitution V), constructor DI (Constitution III), BEM CSS (Constitution II)
**Scale/Scope**: Public read-only page; moderate number of units (dozens to low hundreds)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| # | Principle | Status | Notes |
|---|-----------|--------|-------|
| I | Clean Code | PASS | Descriptive naming for page, components, and route parameter; small single-purpose components |
| II | BEM Component Styling | PASS | Breadcrumb, UnitCharacteristicsTable each have a dedicated CSS file with a single BEM block; UnitTable CSS updated for the new link element |
| III | Constructor Dependency Injection | PASS | UnitRepository receives DB via constructor; page instantiates repository at the call site |
| IV | Server-Side First | PASS | Entirely server-rendered page; no client-side JavaScript required |
| V | Layered Architecture | PASS | Data fetched via UnitRepository.findBySlug(); page delegates to repository for all data access |
| VI | Testability by Design | PASS | IUnitRepository enables mocking; UnitFactory provides test data; Playwright e2e tests with axe-core on all new routes |
| VII | Named Exports | PASS | All modules use named exports; Astro page files are the only implicit default exports (framework convention) |

**Pre-Design Gate Result**: PASS — No exceptions required. This feature is read-only and fully server-rendered.

## Project Structure

### Documentation (this feature)

```text
specs/003-unit-detail-page/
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
│   ├── Breadcrumb/
│   │   ├── Breadcrumb.astro           # EXISTING — renders breadcrumb nav from items array
│   │   └── Breadcrumb.css             # EXISTING
│   ├── UnitCharacteristicsTable/
│   │   ├── UnitCharacteristicsTable.astro  # EXISTING — renders stat table with conditional Inv column
│   │   └── UnitCharacteristicsTable.css    # EXISTING
│   └── admin/
│       └── UnitTable/
│           ├── UnitTable.astro         # UPDATE — add "View" link column to each row
│           └── UnitTable.css           # UPDATE — add BEM element for view link
├── layouts/
│   └── PublicLayout.astro              # EXISTING — public page wrapper
├── pages/
│   ├── unit/
│   │   └── [slug].astro               # EXISTING — unit detail page
│   └── admin/
│       └── index.astro                 # EXISTING — no changes needed (UnitTable handles link)
├── repositories/
│   └── UnitRepository.ts              # EXISTING — findBySlug() already available
└── db/
    └── schema.ts                       # EXISTING — units table already defined

tests/
├── e2e/
│   └── unit-detail.spec.ts            # EXISTING — update to add admin dashboard link tests
└── factories/
    └── UnitFactory.ts                  # EXISTING — standard set covers test scenarios
```

**Structure Decision**: Extends the existing Astro project. The unit detail page, breadcrumb, and characteristics table components are already implemented from a prior iteration. This plan adds the admin dashboard "View" link (FR-011) and confirms the existing implementation satisfies all spec requirements. Only `UnitTable.astro`, `UnitTable.css`, and `unit-detail.spec.ts` need updates.

**Post-Design Re-Check** (after Phase 1):

| # | Principle | Status | Verification |
|---|-----------|--------|--------------|
| I | Clean Code | PASS | Components use descriptive names (`UnitCharacteristicsTable`, `Breadcrumb`); page route is self-documenting (`/unit/[slug]`) |
| II | BEM Component Styling | PASS | `Breadcrumb`, `UnitCharacteristicsTable` each have a single BEM block CSS file; `UnitTable` gains `unit-table__view-link` within its existing block |
| III | Constructor DI | PASS | `UnitRepository` instantiated with `createDatabase()` at the page call site |
| IV | Server-Side First | PASS | No client-side JavaScript in any component; entirely SSR |
| V | Layered Architecture | PASS | Page reads data through `UnitRepository.findBySlug()` and `UnitRepository.getAll()`; no direct DB access in pages |
| VI | Testability by Design | PASS | Existing `UnitFactory.createStandardSet()` provides varied test data; Playwright tests with axe-core on `/unit/space-marine`, `/unit/terminator`; admin table link test added |
| VII | Named Exports | PASS | `UnitRepository`, `UnitRow`, and all types use named exports; Astro page files are framework convention exceptions |

**Post-Design Gate Result**: PASS — Design artifacts comply with all constitution principles. No exceptions needed.

## Complexity Tracking

No constitution violations. This feature is entirely server-rendered, read-only, and uses existing patterns.
