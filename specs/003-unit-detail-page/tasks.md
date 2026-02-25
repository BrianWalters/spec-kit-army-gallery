# Tasks: Unit Detail Page

**Input**: Design documents from `/specs/003-unit-detail-page/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/routes.md, quickstart.md

**Tests**: E2E tests are included. The existing `tests/e2e/unit-detail.spec.ts` already covers US1–US3. New e2e tests are added for US4.

**Organization**: Tasks are grouped by user story. US1, US2, and US3 are already fully implemented and tested from a prior iteration. US4 (admin dashboard "View" link) is the new work. A verification phase confirms all stories pass end-to-end.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup

**Purpose**: No setup tasks required — the project structure, dependencies, database schema, and test infrastructure are all in place from prior features (001-admin-auth, 002-unit-crud). No new dependencies or migrations are needed for this feature.

**Checkpoint**: Setup is already complete.

---

## Phase 2: Foundational

**Purpose**: No foundational tasks required. All blocking prerequisites are already satisfied:
- `UnitRepository` with `findBySlug()` and `getAll()` exists in `src/repositories/UnitRepository.ts`
- `PublicLayout` exists in `src/layouts/PublicLayout.astro`
- `UnitFactory.createStandardSet()` provides test data in `tests/factories/UnitFactory.ts`
- E2E global setup seeds the test database in `tests/e2e/global-setup.ts`

**Checkpoint**: Foundation ready — user story implementation can proceed.

---

## Phase 3: User Story 1 — View Unit Characteristics (Priority: P1) 🎯 MVP

**Goal**: Display a unit's name (heading + browser title), characteristics table with abbreviated headers (M, T, Sv, W, LD, OC, conditionally Inv), and optional description on a public page at `/unit/[slug]`.

**Independent Test**: Navigate to `/unit/space-marine` and verify heading, title, table headers/values, and description are displayed. Navigate to `/unit/terminator` and verify the Inv column appears. Navigate to `/unit/guardsman` and verify no Inv column and no description.

**Status**: Already implemented and tested.

### Existing Implementation (no tasks — already complete)

The following files implement US1 and are verified by existing e2e tests:

- `src/pages/unit/[slug].astro` — Detail page route; fetches unit via `UnitRepository.findBySlug()`, renders `PublicLayout`, `Breadcrumb`, `UnitCharacteristicsTable`, and conditional description (FR-001, FR-002, FR-004, FR-009, FR-010)
- `src/components/UnitCharacteristicsTable/UnitCharacteristicsTable.astro` — Renders stat table with headers M, T, Sv, W, LD, OC and conditional Inv column (FR-003, FR-005)
- `src/components/UnitCharacteristicsTable/UnitCharacteristicsTable.css` — BEM styling for the characteristics table
- `tests/e2e/unit-detail.spec.ts` — E2E tests covering heading, title, table headers/values, Inv column presence/absence, description presence/absence, and axe-core a11y checks

**Checkpoint**: User Story 1 is fully functional and independently testable.

---

## Phase 4: User Story 2 — Navigate via Breadcrumb (Priority: P1)

**Goal**: Display a breadcrumb on every unit detail page showing Home > Units > [Unit Name] with working navigation links and the current page as plain text.

**Independent Test**: Navigate to `/unit/space-marine`, verify breadcrumb is visible with Home link, Units link, and "Space Marine" as current page text. Click Home link and verify navigation.

**Status**: Already implemented and tested.

### Existing Implementation (no tasks — already complete)

- `src/components/Breadcrumb/Breadcrumb.astro` — Renders breadcrumb nav from items array with `aria-label="Breadcrumb"` and `aria-current="page"` on current item (FR-006, FR-007)
- `src/components/Breadcrumb/Breadcrumb.css` — BEM styling for the breadcrumb
- `src/pages/unit/[slug].astro` — Constructs breadcrumb items: Home (`/`), Units (`/units`), unit name (current)
- `tests/e2e/unit-detail.spec.ts` — E2E test "breadcrumb displays with correct links" covers Home link, Units link, and current page text

**Checkpoint**: User Story 2 is fully functional and independently testable.

---

## Phase 5: User Story 3 — Handle Non-Existent Unit (Priority: P2)

**Goal**: Return a 404 response when a visitor navigates to a slug that doesn't exist.

**Independent Test**: Navigate to `/unit/non-existent-slug` and verify a 404 status code is returned.

**Status**: Already implemented and tested.

### Existing Implementation (no tasks — already complete)

- `src/pages/unit/[slug].astro` — Returns `new Response("Not Found", { status: 404 })` when `findBySlug()` returns null (FR-008)
- `tests/e2e/unit-detail.spec.ts` — E2E test "non-existent slug returns 404" verifies 404 response

**Checkpoint**: User Story 3 is fully functional and independently testable.

---

## Phase 6: User Story 4 — Link to Front-End from Admin Dashboard (Priority: P2)

**Goal**: Add a "View" column to the admin dashboard unit table with a link to each unit's public detail page at `/unit/[slug]`.

**Independent Test**: Log in to the admin dashboard, verify each unit row has a "View" link pointing to `/unit/{slug}`, and confirm clicking it navigates to the correct public detail page.

### Implementation for User Story 4

- [x] T001 [P] [US4] Add "View" column header and view link to each row in `src/components/admin/UnitTable/UnitTable.astro` per contracts/routes.md: add a `<th>` header for the new column and a `<td>` with an `<a class="unit-table__view-link">` linking to `/unit/{unit.slug}` in each row
- [x] T002 [P] [US4] Add `unit-table__view-link` styles to `src/components/admin/UnitTable/UnitTable.css` following the existing `unit-table__link` pattern (color, hover, focus-visible) per R-002 BEM decision
- [x] T003 [US4] Add e2e tests for admin dashboard "View" link in `tests/e2e/unit-detail.spec.ts`: add a new `describe` block for admin dashboard link tests that logs in, verifies the "View" link is present for each seeded unit, verifies the link href points to `/unit/{slug}`, clicks a "View" link and confirms navigation to the correct detail page, and runs axe-core on the admin dashboard after the column addition

**Checkpoint**: User Story 4 is complete. The admin dashboard unit table now includes "View" links alongside edit links.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Final verification across all stories

- [x] T004 Run full e2e test suite via `npx playwright test tests/e2e/unit-detail.spec.ts` to confirm all US1–US4 tests pass
- [x] T005 Run quickstart.md validation: manually walk through all 6 verification steps in `specs/003-unit-detail-page/quickstart.md` to confirm the feature works end-to-end

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Already complete — no tasks
- **Foundational (Phase 2)**: Already complete — no tasks
- **US1 (Phase 3)**: Already complete — no tasks
- **US2 (Phase 4)**: Already complete — no tasks
- **US3 (Phase 5)**: Already complete — no tasks
- **US4 (Phase 6)**: Can start immediately — only depends on existing `UnitTable` component and `UnitRow` type
- **Polish (Phase 7)**: Depends on US4 completion

### User Story Dependencies

- **US1 (P1)**: Complete. No dependencies on other stories.
- **US2 (P1)**: Complete. No dependencies on other stories.
- **US3 (P2)**: Complete. No dependencies on other stories.
- **US4 (P2)**: Can start immediately. Depends on US1 existing (the detail page must exist for the link target to work), but US1 is already complete.

### Within User Story 4

- T001 and T002 are parallelizable (different files: `.astro` vs `.css`)
- T003 depends on T001 (the view link must exist before e2e tests can target it)

### Parallel Opportunities

- T001 and T002 can run in parallel (different files)
- T004 and T005 are sequential (T005 requires the dev server, T004 does not)

---

## Parallel Example: User Story 4

```bash
# Launch implementation tasks in parallel (different files):
Task T001: "Add View column to src/components/admin/UnitTable/UnitTable.astro"
Task T002: "Add unit-table__view-link styles to src/components/admin/UnitTable/UnitTable.css"

# Then sequential:
Task T003: "Add e2e tests in tests/e2e/unit-detail.spec.ts" (depends on T001)
```

---

## Implementation Strategy

### MVP First (US1 Only)

US1 is already complete and testable at `/unit/space-marine`.

### Incremental Delivery

1. US1–US3 already complete and tested → Current MVP is functional
2. Implement US4 (T001–T003) → Admin can now navigate to detail pages from dashboard
3. Run Polish (T004–T005) → Full verification

### Single Developer Strategy

1. Start with T001 + T002 in parallel (or sequentially — both are small)
2. Write T003 e2e tests
3. Run T004 full test suite
4. Walk through T005 quickstart validation

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- US1–US3 are documented as complete for traceability but require no new work
- The only new code changes are in `UnitTable.astro`, `UnitTable.css`, and `unit-detail.spec.ts`
- Commit after each task or logical group
