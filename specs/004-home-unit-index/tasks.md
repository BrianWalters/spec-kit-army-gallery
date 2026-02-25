# Tasks: Home Unit Index

**Input**: Design documents from `/specs/004-home-unit-index/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/routes.md

**Tests**: Included — plan.md explicitly lists test files (`tests/unit/truncateToFirstSentence.test.ts`, `tests/e2e/unit-index.spec.ts`, updated `tests/e2e/unit-detail.spec.ts`) as part of the project structure.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

No setup tasks needed. This feature extends the existing Astro project with all dependencies already installed (Astro, Drizzle ORM, better-sqlite3, Vitest, Playwright, axe-core). The unit data model, repository, and `UnitCharacteristicsTable` component already exist from previous features (002, 003).

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared utilities and components used by multiple user stories

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T001 Create truncateToFirstSentence utility function in src/lib/truncateToFirstSentence.ts
- [x] T002 [P] Write unit tests for truncateToFirstSentence in tests/unit/truncateToFirstSentence.test.ts
- [x] T003 [P] Create UnitCard component (name link, characteristics table via UnitCharacteristicsTable, conditional truncated description) in src/components/UnitCard/UnitCard.astro
- [x] T004 [P] Create UnitCard BEM styles (block: unit-card) in src/components/UnitCard/UnitCard.css

**Details**:
- T001: Pure function using regex `/^(.*?[.!?])(?:\s|$)/` to extract first sentence; returns full text if no boundary found (R-001)
- T002: Test cases — standard sentence with period, exclamation, question mark, no sentence boundary (returns full text), empty string, multiple sentences (returns only first)
- T003: Accepts `UnitRow` prop; renders `<a href="/unit/{slug}">{name}</a>`, composes `UnitCharacteristicsTable`, conditionally renders truncated description via `truncateToFirstSentence` when `description` is non-null
- T004: BEM block `unit-card` with elements for name link (`unit-card__name`), description preview (`unit-card__description`)

**Checkpoint**: Foundation ready — UnitCard component and truncation utility available for user story phases

---

## Phase 3: User Story 1 — Browse All Units (Priority: P1) 🎯 MVP

**Goal**: Replace placeholder home page with a unit index displaying all units as linked cards in alphabetical order

**Independent Test**: Navigate to the home page, verify all existing units are listed with their names, and confirm each unit links to its detail page

### Implementation for User Story 1

- [x] T005 [US1] Update home page to render unit index using PublicLayout, UnitRepository.getAll(), and UnitCard list in src/pages/index.astro
- [x] T006 [US1] Write e2e tests for unit listing, alphabetical order, card links, and axe-core accessibility in tests/e2e/unit-index.spec.ts

**Details**:
- T005: Import PublicLayout, UnitCard, createDatabase, UnitRepository; set title to "Units"; render h1 "Units" heading; iterate units from `getAll()` rendering a UnitCard per unit; use BEM block `unit-index` with elements `unit-index__heading` and `unit-index__list`
- T006: Test that page has title "Units", h1 reads "Units", three unit cards appear (Guardsman, Space Marine, Terminator) in alphabetical order, each name links to `/unit/{slug}`, page passes axe-core accessibility checks

**Checkpoint**: Home page displays all units as cards with name links, alphabetically ordered

---

## Phase 4: User Story 2 — View Unit Summary Information (Priority: P1)

**Goal**: Each unit card on the home page displays the characteristics table (M, T, Sv, W, LD, OC, conditionally Inv) and optional truncated description preview

**Independent Test**: Navigate to the home page and verify each unit entry displays correct characteristics and description preview

### Implementation for User Story 2

- [x] T007 [US2] Add e2e tests for characteristics table display, conditional Inv column, and description truncation on unit cards in tests/e2e/unit-index.spec.ts

**Details**:
- T007: Append test cases to unit-index.spec.ts — verify Guardsman card shows M/T/Sv/W/LD/OC (no Inv, no description), Space Marine card shows M/T/Sv/W/LD/OC (no Inv) with description "A stalwart defender of the Imperium.", Terminator card shows M/T/Sv/W/LD/OC/Inv (no description); verify correct stat values per quickstart.md

**Checkpoint**: All card content (stats + descriptions) verified via e2e tests

---

## Phase 5: User Story 3 — Navigate Back from Detail Page via Breadcrumb (Priority: P1)

**Goal**: Simplify the unit detail page breadcrumb from Home > Units > [Name] to Home > [Name], with "Home" linking to `/`

**Independent Test**: Navigate to a unit detail page, click "Home" in the breadcrumb, verify it navigates to `/` showing the unit index

### Implementation for User Story 3

- [x] T008 [P] [US3] Simplify breadcrumb from 3 items to 2 items (remove "Units" intermediate link) in src/pages/unit/[slug].astro
- [x] T009 [P] [US3] Update breadcrumb e2e test to expect 2-item breadcrumb (Home > unit name) in tests/e2e/unit-detail.spec.ts

**Details**:
- T008: Change `breadcrumbItems` array from `[{Home, /}, {Units, /units}, {unit.name}]` to `[{Home, /}, {unit.name}]`
- T009: Update the "breadcrumb displays with correct links" test — remove assertion for `a[href="/units"]` with text "Units"; verify only Home link (`a[href="/"]`) and current page span (`aria-current="page"`) with unit name exist

**Checkpoint**: Breadcrumb navigation loop complete — detail page links back to index via "Home"

---

## Phase 6: User Story 4 — View Empty State (Priority: P2)

**Goal**: Display a clear message when no units exist so visitors understand the system is working

**Independent Test**: Navigate to the home page when no units exist and verify an appropriate empty state message is displayed

### Implementation for User Story 4

- [x] T010 [US4] Add empty state conditional rendering (message when no units) to home page in src/pages/index.astro
- [x] T011 [US4] Add e2e test for empty state display (no units scenario) in tests/e2e/unit-index.spec.ts

**Details**:
- T010: When `units.length === 0`, render a paragraph with class `unit-index__empty` containing "No units available." instead of the card list; heading "Units" remains visible in empty state (FR-011)
- T011: Test navigates to home page with empty database state; verifies h1 "Units" is present, empty state message is visible, no unit cards or broken layout exist

**Checkpoint**: Empty state handled gracefully — page communicates "no content" clearly

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Final validation across all user stories

- [x] T012 Run full Vitest unit test suite and verify all tests pass
- [x] T013 [P] Run full Playwright e2e test suite and verify all tests pass
- [x] T014 [P] Run quickstart.md validation scenarios manually or via dev server

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No tasks — existing project
- **Foundational (Phase 2)**: No external dependencies — can start immediately
- **User Stories (Phase 3+)**: All depend on Foundational phase completion
  - US1 (Phase 3): Depends on Phase 2 (T003, T004 for UnitCard)
  - US2 (Phase 4): Depends on Phase 3 (T006 creates the test file T007 extends)
  - US3 (Phase 5): Depends on Phase 2 only — independent of US1/US2 (different files)
  - US4 (Phase 6): Depends on Phase 3 (T005 creates the page T010 extends)
- **Polish (Phase 7)**: Depends on all user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) — No dependencies on other stories
- **User Story 2 (P1)**: Depends on US1 (extends tests/e2e/unit-index.spec.ts created in T006)
- **User Story 3 (P1)**: Can start after Foundational (Phase 2) — Independent of US1/US2 (touches different files: [slug].astro, unit-detail.spec.ts)
- **User Story 4 (P2)**: Depends on US1 (extends src/pages/index.astro created in T005 and tests/e2e/unit-index.spec.ts)

### Within Each User Story

- Models before services (N/A — no new models in this feature)
- Components before pages (UnitCard in Phase 2 before index.astro in Phase 3)
- Implementation before e2e tests (page must exist for Playwright to navigate to it)
- Story complete before moving to next priority

### Parallel Opportunities

- Phase 2: T002, T003, T004 can run in parallel (after T001 completes)
- Phase 5: T008 and T009 can run in parallel (different files)
- Phase 7: T012, T013, T014 can run in parallel
- US3 (Phase 5) can run in parallel with US1 (Phase 3) if team capacity allows (different files entirely)

---

## Parallel Example: User Story 1

```text
# After T001 completes, launch foundational tasks in parallel:
Task T002: "Write unit tests for truncateToFirstSentence in tests/unit/truncateToFirstSentence.test.ts"
Task T003: "Create UnitCard component in src/components/UnitCard/UnitCard.astro"
Task T004: "Create UnitCard BEM styles in src/components/UnitCard/UnitCard.css"

# Then User Story 1 sequentially:
Task T005: "Update home page in src/pages/index.astro"
Task T006: "Write e2e tests in tests/e2e/unit-index.spec.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 2: Foundational (truncation utility + UnitCard)
2. Complete Phase 3: User Story 1 (home page + e2e tests)
3. **STOP and VALIDATE**: Test User Story 1 independently — home page shows all units as cards
4. Deploy/demo if ready

### Incremental Delivery

1. Phase 2 → Foundation ready
2. Add US1 (Phase 3) → Test independently → Home page displays unit cards (MVP!)
3. Add US2 (Phase 4) → Test independently → Card stats and descriptions verified
4. Add US3 (Phase 5) → Test independently → Breadcrumb navigation complete
5. Add US4 (Phase 6) → Test independently → Empty state handled
6. Phase 7 → Final validation across all stories

### Parallel Team Strategy

With multiple developers:

1. Team completes Phase 2 together
2. Once Phase 2 is done:
   - Developer A: US1 (Phase 3) → US2 (Phase 4) → US4 (Phase 6)
   - Developer B: US3 (Phase 5)
3. Both converge for Phase 7: Polish

---

## Notes

- [P] tasks = different files, no dependencies on incomplete tasks in the same phase
- [Story] label maps task to specific user story for traceability
- No new database schema, migrations, or repository methods needed — uses existing `UnitRepository.getAll()`
- `UnitCharacteristicsTable` is composed inside `UnitCard` (not duplicated)
- `UnitFactory.createStandardSet()` provides all needed test data (Guardsman, Space Marine, Terminator)
- Empty state e2e test (T011) needs an empty database scenario — may require test-specific setup or database clearing within the test
