# Implementation Plan: Home Unit Index

**Branch**: `004-home-unit-index` | **Date**: 2026-02-25 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/004-home-unit-index/spec.md`

## Summary

Replace the placeholder home page at `/` with a public unit index that displays all units as individual cards — each showing the unit name (linked to its detail page), a characteristics table (M, T, Sv, W, LD, OC, conditionally Inv), and an optional truncated description (first sentence). Units are ordered alphabetically. An empty state message is shown when no units exist. The unit detail page breadcrumb is simplified from Home > Units > [Name] to Home > [Name] to match the resolved breadcrumb hierarchy.

## Technical Context

**Language/Version**: TypeScript (Astro on Node.js)
**Primary Dependencies**: Astro (routing/SSR), Drizzle ORM (schema/queries), better-sqlite3 (SQLite driver)
**Storage**: SQLite via Drizzle ORM (in-memory SQLite when `NODE_ENV=test`)
**Testing**: Vitest (unit/integration), Playwright (e2e), axe-core (a11y within Playwright)
**Target Platform**: Linux server (Docker Compose with NGINX reverse proxy + Astro Node container)
**Project Type**: Web application (server-rendered with Astro SSR)
**Performance Goals**: Home page loads within 2 seconds (SC-001)
**Constraints**: Server-side first (Constitution IV), repository pattern (Constitution V), constructor DI (Constitution III), BEM CSS (Constitution II)
**Scale/Scope**: Public read-only page; moderate number of units (dozens to low hundreds); no pagination

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| # | Principle | Status | Notes |
|---|-----------|--------|-------|
| I | Clean Code | PASS | Descriptive component names (`UnitCard`), page route at `/` is self-documenting, truncation logic in a small utility function |
| II | BEM Component Styling | PASS | New `UnitCard` component gets a dedicated CSS file with single BEM block `unit-card`; home page uses `unit-index` block |
| III | Constructor Dependency Injection | PASS | `UnitRepository` receives DB via constructor; page instantiates at the call site |
| IV | Server-Side First | PASS | Entirely server-rendered; no client-side JavaScript required |
| V | Layered Architecture | PASS | Data fetched via `UnitRepository.getAll()`; page delegates to repository for all data access |
| VI | Testability by Design | PASS | `IUnitRepository` enables mocking; `UnitFactory.createStandardSet()` provides test data with varied characteristics; Playwright e2e with axe-core |
| VII | Named Exports | PASS | All new modules use named exports; Astro page files are framework convention exceptions |

**Pre-Design Gate Result**: PASS — No exceptions required. This feature is read-only and fully server-rendered.

## Project Structure

### Documentation (this feature)

```text
specs/004-home-unit-index/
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
│   │   ├── Breadcrumb.astro                    # EXISTING — no changes
│   │   └── Breadcrumb.css                      # EXISTING — no changes
│   ├── UnitCharacteristicsTable/
│   │   ├── UnitCharacteristicsTable.astro       # EXISTING — reused inside UnitCard
│   │   └── UnitCharacteristicsTable.css         # EXISTING — no changes
│   └── UnitCard/
│       ├── UnitCard.astro                       # NEW — card displaying name, stats, optional description
│       └── UnitCard.css                         # NEW — BEM block: unit-card
├── layouts/
│   └── PublicLayout.astro                       # EXISTING — no changes
├── lib/
│   └── truncateToFirstSentence.ts               # NEW — extracts first sentence from a string
├── pages/
│   ├── index.astro                              # UPDATE — replace placeholder with unit index page
│   └── unit/
│       └── [slug].astro                         # UPDATE — simplify breadcrumb from 3 items to 2
├── repositories/
│   └── UnitRepository.ts                        # EXISTING — getAll() already returns alphabetical order
└── db/
    └── schema.ts                                # EXISTING — no changes

tests/
├── e2e/
│   ├── unit-index.spec.ts                       # NEW — home page e2e tests with axe-core
│   └── unit-detail.spec.ts                      # UPDATE — fix breadcrumb test for simplified hierarchy
├── unit/
│   └── truncateToFirstSentence.test.ts          # NEW — unit tests for truncation utility
└── factories/
    └── UnitFactory.ts                           # EXISTING — createStandardSet() covers test scenarios
```

**Structure Decision**: Extends the existing Astro project. A new `UnitCard` component encapsulates per-unit display (name link, characteristics table, truncated description). A small utility function handles first-sentence truncation with unit tests. The existing `UnitCharacteristicsTable` is composed inside `UnitCard`. The unit detail page breadcrumb is updated to remove the intermediate "Units" link.

**Post-Design Re-Check** (after Phase 1):

| # | Principle | Status | Verification |
|---|-----------|--------|--------------|
| I | Clean Code | PASS | `UnitCard` component is single-purpose; `truncateToFirstSentence` is a small pure function with descriptive name; page route at `/` is self-documenting |
| II | BEM Component Styling | PASS | `UnitCard` has dedicated `UnitCard.css` with single BEM block `unit-card`; page uses `unit-index` block in `<style>` tag (established pattern from `[slug].astro`) |
| III | Constructor DI | PASS | `UnitRepository` instantiated with `createDatabase()` at the page call site in `index.astro` |
| IV | Server-Side First | PASS | No client-side JavaScript in any new or modified component; entirely SSR |
| V | Layered Architecture | PASS | Page reads data through `UnitRepository.getAll()`; no direct DB access in pages or components |
| VI | Testability by Design | PASS | `truncateToFirstSentence` has dedicated Vitest unit tests; `UnitFactory.createStandardSet()` provides varied test data (description/no description, inv/no inv); Playwright e2e tests with axe-core on `/` |
| VII | Named Exports | PASS | `truncateToFirstSentence` uses named export; `UnitRow` type imported via named export; Astro page/component files are framework convention exceptions |

**Post-Design Gate Result**: PASS — Design artifacts comply with all constitution principles. No exceptions needed.

## Complexity Tracking

No constitution violations. This feature is entirely server-rendered, read-only, and uses existing patterns.
