# Tasks: Unit Detail Page

**Input**: Design documents from `/specs/003-unit-detail-page/`
**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, quickstart.md

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Create the public layout shell that all user stories depend on

- [X] T001 Create PublicLayout.astro and PublicLayout.css in src/layouts/ — public page layout shell with `title` prop, html/head/body boilerplate, and `public-layout` BEM block styling (follows AdminLayout pattern from src/layouts/AdminLayout.astro)

---

## Phase 2: User Story 1 — View Unit Characteristics (Priority: P1) 🎯 MVP

**Goal**: Display a unit's name, characteristics table, and optional description on a dedicated detail page at `/unit/[slug]`

**Independent Test**: Navigate to `/unit/space-marine` and verify the heading says "Space Marine", the browser title matches, the characteristics table shows M/T/Sv/W/LD/OC columns with correct values, and the description is visible. Navigate to `/unit/terminator` and verify an additional "Inv" column appears. Navigate to `/unit/guardsman` and verify no Inv column and no description section.

### Implementation for User Story 1

- [X] T002 [P] [US1] Create UnitCharacteristicsTable.astro and UnitCharacteristicsTable.css in src/components/UnitCharacteristicsTable/ — accepts a UnitRow prop; renders an HTML table with headers M, T, Sv, W, LD, OC; conditionally renders Inv column when invulnerabilitySave is non-null; uses `unit-characteristics-table` BEM block
- [X] T003 [US1] Create unit detail page route at src/pages/unit/[slug].astro — uses PublicLayout with unit name as title; calls UnitRepository.findBySlug(slug) via createDatabase(); displays unit name as h1; renders UnitCharacteristicsTable; conditionally renders description paragraph when present; returns 404 Response when slug not found (matches existing pattern in src/pages/admin/unit/[id].astro)

**Checkpoint**: Unit detail page shows name, characteristics, and description for any seeded unit

---

## Phase 3: User Story 2 — Navigate via Breadcrumb (Priority: P1)

**Goal**: Display a breadcrumb on the unit detail page showing Home > Units > [Unit Name] with working navigation links

**Independent Test**: Navigate to `/unit/space-marine` and verify the breadcrumb shows "Home > Units > Space Marine" where Home links to `/`, Units links to `/units`, and the unit name is plain text (not a link).

### Implementation for User Story 2

- [X] T004 [P] [US2] Create Breadcrumb.astro and Breadcrumb.css in src/components/Breadcrumb/ — accepts an array of `{ label: string; href?: string }` items; renders items as links when href is present, plain text for the last item; uses `breadcrumb` BEM block; includes proper `<nav aria-label="Breadcrumb">` and `<ol>` semantics
- [X] T005 [US2] Integrate Breadcrumb component into src/pages/unit/[slug].astro — pass breadcrumb items array: Home (/) > Units (/units) > unit.name (no href)

**Checkpoint**: Breadcrumb displays on all unit detail pages with correct hierarchy and working links

---

## Phase 4: User Story 3 — Handle Non-Existent Unit (Priority: P2)

**Goal**: Return a proper 404 response when a visitor navigates to a slug that does not correspond to any existing unit

**Independent Test**: Navigate to `/unit/non-existent-slug` and verify the response status is 404.

### Implementation for User Story 3

- [X] T006 [US3] Verify 404 handling in src/pages/unit/[slug].astro — ensure findBySlug returning null produces a `new Response("Not Found", { status: 404 })` consistent with the existing admin pattern (this logic is implemented in T003 but this task validates it independently)

**Checkpoint**: Non-existent slugs return 404 status

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: E2E test coverage with accessibility validation, and final end-to-end verification

- [X] T007 [P] Create E2E tests in tests/e2e/unit-detail.spec.ts — Playwright tests covering: (1) unit page displays name as heading, (2) characteristics table with correct headers and values, (3) Inv column shown conditionally, (4) description shown conditionally, (5) breadcrumb displays with correct links, (6) non-existent slug returns 404, (7) axe-core WCAG AA accessibility check (follows pattern in tests/e2e/unit-crud.spec.ts)
- [X] T008 Run quickstart.md validation — start dev server, visit /unit/space-marine, /unit/terminator, /unit/guardsman, /unit/non-existent-slug and verify all acceptance criteria

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately
- **US1 (Phase 2)**: Depends on Phase 1 (PublicLayout) — T002 can start in parallel with T001; T003 depends on T001 + T002
- **US2 (Phase 3)**: Depends on Phase 2 (page must exist) — T004 can start in parallel with Phase 2; T005 depends on T003 + T004
- **US3 (Phase 4)**: Covered by T003 implementation; T006 validates independently
- **Polish (Phase 5)**: Depends on all user stories being complete

### User Story Dependencies

- **US1 (P1)**: Depends on PublicLayout (Phase 1) — no dependencies on other stories
- **US2 (P1)**: Depends on the page existing (US1 T003) for integration — Breadcrumb component (T004) is independently buildable
- **US3 (P2)**: Implemented within US1 page logic — independent validation

### Within Each User Story

- Components before page integration
- Page route depends on layout + components
- Story complete before moving to next priority

### Parallel Opportunities

- T001 and T002 can run in parallel (different directories)
- T002 and T004 can run in parallel (different component directories)
- T007 can be written in parallel with late-phase implementation (file independence)

---

## Parallel Example: Phase 2 + Phase 3 Components

```bash
# These component tasks can run in parallel (different directories):
T002: "Create UnitCharacteristicsTable in src/components/UnitCharacteristicsTable/"
T004: "Create Breadcrumb in src/components/Breadcrumb/"

# Then integrate sequentially:
T003: "Create [slug].astro page" (depends on T001, T002)
T005: "Add Breadcrumb to page" (depends on T003, T004)
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: PublicLayout
2. Complete Phase 2: UnitCharacteristicsTable + detail page
3. **STOP and VALIDATE**: Visit `/unit/space-marine` — verify heading, title, table, description
4. Deploy/demo if ready

### Incremental Delivery

1. Phase 1 → PublicLayout ready
2. Add US1 → Detail page with characteristics table (MVP!)
3. Add US2 → Breadcrumb navigation
4. Add US3 → 404 handling validated
5. Add Polish → E2E tests + accessibility

---

## Notes

- No schema changes needed — `units` table and `UnitRepository.findBySlug()` already exist
- No new repository methods — all data access is through existing `IUnitRepository`
- No client-side JavaScript — entire feature is server-rendered Astro (Constitution IV)
- BEM CSS — each component has its own CSS file with one BEM block (Constitution II)
- Breadcrumb links to `/units` anticipating future listing page (R-002)
- 404 pattern matches existing `src/pages/admin/unit/[id].astro` (R-003)
- Color values hardcoded per existing codebase pattern, no design tokens yet (R-007)
