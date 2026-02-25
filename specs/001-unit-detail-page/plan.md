# Implementation Plan: Unit Detail Page

**Branch**: `001-unit-detail-page` | **Date**: 2026-02-25 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-unit-detail-page/spec.md`

## Summary

Create a public-facing unit detail page at `/unit/[slug]` that displays a unit's name as the page heading and browser title, a characteristics table with abbreviated headers (M, T, Sv, W, LD, OC, and optionally Inv), an optional description, and a breadcrumb for navigation. The page is read-only, server-side rendered via Astro, and uses the existing `UnitRepository.findBySlug()` method to fetch data. Non-existent slugs return a 404 response.

## Technical Context

**Language/Version**: TypeScript (Astro 5.17, Node.js)
**Primary Dependencies**: Astro (SSR), Drizzle ORM, better-sqlite3, Zod
**Storage**: SQLite via Drizzle ORM (existing `units` table with all required fields)
**Testing**: Vitest (unit tests), Playwright + axe-core (E2E + WCAG AA)
**Target Platform**: Linux server (Docker Compose with NGINX reverse proxy)
**Project Type**: Web application (server-rendered Astro)
**Performance Goals**: Page loads within 2 seconds (SC-001 from spec)
**Constraints**: No client-side JavaScript unless justified; BEM CSS; server-side rendering only
**Scale/Scope**: Single page route with 1 repository call per request

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| # | Principle | Status | Notes |
|---|-----------|--------|-------|
| I | Clean Code | PASS | New components and page will use descriptive names; no narration comments |
| II | BEM Component Styling | PASS | Each new Astro component will have a matching BEM CSS file (one block per file) |
| III | Constructor Dependency Injection | PASS | No new classes needed; page uses existing `UnitRepository` which already receives `AppDatabase` via constructor |
| IV | Server-Side First | PASS | Detail page is entirely server-rendered; no client-side JS required for any feature |
| V | Layered Architecture | PASS | Page reads unit data exclusively through `UnitRepository.findBySlug()`; no direct DB access |
| VI | Testability by Design | PASS | `IUnitRepository` already supports mocking; E2E tests will run axe-core for WCAG AA compliance |
| VII | Named Exports | PASS | All new TypeScript modules will use named exports exclusively |

**Gate Result**: PASS — No violations. Proceeding to Phase 0.

## Project Structure

### Documentation (this feature)

```text
specs/001-unit-detail-page/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output (not applicable — no external interfaces)
└── tasks.md             # Phase 2 output (/speckit.tasks command)
```

### Source Code (repository root)

```text
src/
├── components/
│   ├── Breadcrumb/
│   │   ├── Breadcrumb.astro
│   │   └── Breadcrumb.css
│   └── UnitCharacteristicsTable/
│       ├── UnitCharacteristicsTable.astro
│       └── UnitCharacteristicsTable.css
├── layouts/
│   ├── PublicLayout.astro
│   └── PublicLayout.css
├── pages/
│   └── unit/
│       └── [slug].astro
├── repositories/
│   └── UnitRepository.ts          # Existing — already has findBySlug()
├── db/
│   └── schema.ts                  # Existing — units table already defined
└── lib/
    └── slug.ts                    # Existing — slug utilities

tests/
├── unit/
│   └── UnitRepository.test.ts     # Existing — may add findBySlug tests if missing
└── e2e/
    └── unit-detail.spec.ts        # New E2E test for the detail page
```

**Structure Decision**: Follows the existing Astro web application structure. New public-facing components go in `src/components/` (not under `admin/`). A new `PublicLayout` is introduced since the existing `AdminLayout` is scoped to the admin section. The detail page lives at `src/pages/unit/[slug].astro` using Astro's file-based routing.

## Post-Design Constitution Re-Check

| # | Principle | Status | Notes |
|---|-----------|--------|-------|
| I | Clean Code | PASS | Components named descriptively: `Breadcrumb`, `UnitCharacteristicsTable`, `PublicLayout` |
| II | BEM Component Styling | PASS | Three new components each with a matching CSS file and single BEM block |
| III | Constructor Dependency Injection | PASS | No new classes introduced; existing `UnitRepository` already DI-compliant |
| IV | Server-Side First | PASS | Entirely server-rendered; no client-side JS introduced |
| V | Layered Architecture | PASS | Data accessed exclusively through `UnitRepository.findBySlug()` |
| VI | Testability by Design | PASS | E2E tests with axe-core for WCAG AA; `IUnitRepository` supports mocking |
| VII | Named Exports | PASS | All new TypeScript modules use named exports |

**Post-design gate**: PASS — No violations introduced.

## Complexity Tracking

> No constitution violations — this section is intentionally empty.
