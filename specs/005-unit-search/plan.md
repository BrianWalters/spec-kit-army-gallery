# Implementation Plan: Unit Search

**Branch**: `005-unit-search` | **Date**: 2026-02-26 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/005-unit-search/spec.md`

## Summary

Add a search form to the home page (between heading and unit cards) that submits via GET to a dedicated `/search` results route. The search results page performs case-insensitive text matching against unit name and description fields, displays matching units as summary cards (reusing the existing `UnitCard` component), orders name matches before description-only matches (alphabetical within each group), and shows contextual headings with result count. The search form is also present on the results page with the query pre-filled. A breadcrumb navigation (Home > Search results) is displayed above the search form on the results page, providing consistent navigation back to the home page matching the pattern established on the unit detail page.

## Technical Context

**Language/Version**: TypeScript (Astro on Node.js)
**Primary Dependencies**: Astro (routing/SSR), Drizzle ORM (schema/queries), better-sqlite3 (SQLite driver)
**Storage**: SQLite via Drizzle ORM (in-memory SQLite when `NODE_ENV=test`)
**Testing**: Vitest (unit/integration), Playwright (e2e), axe-core (a11y within Playwright)
**Target Platform**: Linux server (Docker Compose with NGINX reverse proxy + Astro Node container)
**Project Type**: Web application (server-rendered with Astro SSR)
**Performance Goals**: Search results load within 2 seconds for expected data volumes
**Constraints**: Server-side first (Constitution IV), repository pattern (Constitution V), constructor DI (Constitution III), BEM CSS (Constitution II)
**Scale/Scope**: Public read-only page; moderate number of units (dozens to low hundreds); no pagination; simple LIKE-based text search

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| # | Principle | Status | Notes |
|---|-----------|--------|-------|
| I | Clean Code | PASS | Descriptive names: `SearchForm` component, `search()` repository method, `/search` route; small single-purpose functions |
| II | BEM Component Styling | PASS | `SearchForm` component has dedicated CSS file with BEM block `search-form`; search results page uses `search-results` block; existing `Breadcrumb` component reused with its own BEM block |
| III | Constructor Dependency Injection | PASS | `UnitRepository` receives DB via constructor; search page instantiates at the call site |
| IV | Server-Side First | PASS | Standard HTML form with GET method; entirely server-rendered; no client-side JavaScript |
| V | Layered Architecture | PASS | Search executed via `UnitRepository.search()`; pages delegate to repository for all data access |
| VI | Testability by Design | PASS | `IUnitRepository` extended with `search()` to enable mocking; existing factories provide test data; Playwright e2e with axe-core |
| VII | Named Exports | PASS | All new modules use named exports; Astro page/component files are framework convention exceptions |

**Pre-Design Gate Result**: PASS — No exceptions required. This feature is read-only and fully server-rendered.

## Project Structure

### Documentation (this feature)

```text
specs/005-unit-search/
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
│   │   ├── Breadcrumb.astro                      # EXISTING — reused on search results page (US5)
│   │   └── Breadcrumb.css                        # EXISTING — no changes
│   ├── SearchForm/
│   │   ├── SearchForm.astro                      # EXISTING — reusable search form (input + submit button)
│   │   └── SearchForm.css                        # EXISTING — no changes
│   ├── UnitCard/
│   │   ├── UnitCard.astro                        # EXISTING — reused for search result display
│   │   └── UnitCard.css                          # EXISTING — no changes
│   └── UnitCharacteristicsTable/
│       ├── UnitCharacteristicsTable.astro         # EXISTING — reused inside UnitCard
│       └── UnitCharacteristicsTable.css           # EXISTING — no changes
├── layouts/
│   └── PublicLayout.astro                         # EXISTING — no changes
├── lib/
│   └── truncateToFirstSentence.ts                 # EXISTING — reused by UnitCard for description preview
├── pages/
│   ├── index.astro                                # EXISTING — has SearchForm (US1, already implemented)
│   └── search.astro                               # UPDATE — add Breadcrumb above SearchForm (US5)
├── repositories/
│   └── UnitRepository.ts                          # EXISTING — has search() method (already implemented)
└── db/
    └── schema.ts                                  # EXISTING — no changes

tests/
├── e2e/
│   └── unit-search.spec.ts                        # UPDATE — add US5 breadcrumb e2e tests
└── unit/
    └── UnitRepository.test.ts                     # EXISTING — has search() tests (already implemented)
```

**Structure Decision**: Extends the existing Astro project. US1–US4 are already implemented. The only change for US5 is updating `search.astro` to import and render the existing `Breadcrumb` component above the `SearchForm`, and adding corresponding e2e tests. No new components, repository methods, or schema changes are needed.

**Post-Design Re-Check** (after Phase 1):

| # | Principle | Status | Verification |
|---|-----------|--------|--------------|
| I | Clean Code | PASS | Breadcrumb integration is a two-line addition (items array + component render); no new abstractions needed |
| II | BEM Component Styling | PASS | Reuses existing `Breadcrumb` component with its own `breadcrumb` BEM block and CSS file; no new CSS needed |
| III | Constructor DI | PASS | No new classes or dependencies introduced |
| IV | Server-Side First | PASS | Breadcrumb is static HTML rendered server-side; no client-side JavaScript |
| V | Layered Architecture | PASS | Breadcrumb is purely presentational; no data access changes |
| VI | Testability by Design | PASS | Playwright e2e tests with axe-core verify breadcrumb presence, content, links, and accessibility |
| VII | Named Exports | PASS | No new TS modules; Astro files are framework exceptions |

**Post-Design Gate Result**: PASS — Design artifacts comply with all constitution principles. No exceptions needed.

## Complexity Tracking

No constitution violations. This feature is entirely server-rendered, read-only, and uses existing patterns. The US5 breadcrumb update reuses an existing component with zero new abstractions.
