# Tasks: Unit Search

**Input**: Design documents from `/specs/005-unit-search/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/routes.md, quickstart.md

**Tests**: Included — plan.md explicitly lists test files (`tests/unit/UnitRepository.test.ts` UPDATE, `tests/e2e/unit-search.spec.ts` NEW) as part of the project structure.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

No setup tasks needed. This feature extends the existing Astro project with all dependencies already installed (Astro, Drizzle ORM, better-sqlite3, Vitest, Playwright, axe-core). The unit data model, repository, `UnitCard` component, `UnitCharacteristicsTable` component, and `truncateToFirstSentence` utility already exist from previous features (002, 003, 004). No schema changes or migrations are required.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared component and repository method used by multiple user stories

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T001 [P] Create SearchForm component in src/components/SearchForm/SearchForm.astro
- [x] T002 [P] Create SearchForm BEM styles in src/components/SearchForm/SearchForm.css
- [x] T003 [P] Add search() method to IUnitRepository interface and UnitRepository class in src/repositories/UnitRepository.ts
- [x] T004 [P] Add search() method unit tests in tests/unit/UnitRepository.test.ts

**Details**:
- T001: Accepts optional `query` prop (string, defaults to `""`); renders `<form method="get" action="/search" role="search">` containing `<input type="text" name="q">` with value bound to `query` prop and `<button type="submit">`; imports SearchForm.css (R-004)
- T002: BEM block `search-form` with elements for form container (`search-form`), input (`search-form__input`), and button (`search-form__button`)
- T003: Add `search(term: string): UnitRow[]` to `IUnitRepository` interface; implement in `UnitRepository` using `like()` from drizzle-orm with `or(like(units.name, pattern), like(units.description, pattern))`; order by `sql\`CASE WHEN ${units.name} LIKE ${pattern} THEN 0 ELSE 1 END\`` then `asc(units.name)` (R-001, R-002, R-003)
- T004: Test cases — search by name match ("marine" → Space Marine), search by description match ("imperium" → Space Marine), case-insensitive match ("GUARD" → Guardsman), no matches ("xyz" → empty array), ordering (name matches before description-only matches), partial word match ("mar" → Space Marine), no duplicates when matching both name and description

**Checkpoint**: Foundation ready — SearchForm component and UnitRepository.search() available for user story phases

---

## Phase 3: User Story 1 — Search for Units from the Index Page (Priority: P1) 🎯 MVP

**Goal**: Add a search form to the home page that submits to the search results route via GET

**Independent Test**: Navigate to the home page, verify a search form is visible between the heading and unit cards with a text input and submit button, enter a search term, submit the form, and verify navigation to `/search?q=term`

### Implementation for User Story 1

- [x] T005 [US1] Update home page to add SearchForm between heading and unit card listing in src/pages/index.astro
- [x] T006 [US1] Write e2e tests for search form visibility, form submission, and GET navigation in tests/e2e/unit-search.spec.ts

**Details**:
- T005: Import SearchForm component; insert `<SearchForm />` (no query prop — empty on home page) between the `<h1>` heading and the unit list `<div>`; no changes to existing unit listing or empty state behavior
- T006: Create new test file; test that search form is visible on home page with text input and submit button, form is positioned between heading and unit listing, submitting with a search term navigates to `/search?q={term}`, form submits as GET request (URL contains query parameter), home page with search form passes axe-core accessibility checks

**Checkpoint**: Home page displays search form; submitting navigates to search results URL

---

## Phase 4: User Story 2 — View Matching Search Results (Priority: P1)

**Goal**: Create the search results page that displays matching units with contextual heading, correct ordering, and handles empty/no-result states

**Independent Test**: Submit a search for a term that matches unit names or descriptions and verify matching units are displayed with result count heading; submit a search with no matches and verify no-results message; navigate to `/search` with no query and verify prompt message

### Implementation for User Story 2

- [x] T007 [US2] Create search results page with query handling, results heading, matching unit cards, no-results message, and empty query prompt in src/pages/search.astro
- [x] T008 [US2] Add e2e tests for search results display, result count heading, ordering, case-insensitivity, no-results state, and empty query state in tests/e2e/unit-search.spec.ts

**Details**:
- T007: Import PublicLayout, SearchForm, UnitCard, createDatabase, UnitRepository; read `q` from `Astro.url.searchParams`; trim `q`; if blank/missing, render SearchForm (empty) with prompt message; if present, call `repo.search(q)` and render SearchForm (pre-filled with `query={query}`), heading with result count and search term (e.g., "3 results for 'marines'"), UnitCard list for results, or no-results message when empty; set page title to "Search results for '{q}'" when query present or "Search" when absent; use BEM block `search-results` with elements for heading, list, empty message, and prompt
- T008: Test that searching "marine" shows 1 result (Space Marine), searching "imperium" shows 1 result (Space Marine matched by description), searching "a" shows all three units in alphabetical order (Guardsman, Space Marine, Terminator), searching "GUARD" shows Guardsman (case-insensitive), searching "xyz" shows no-results message, navigating to `/search` with no `q` param shows prompt message, navigating to `/search?q=` (empty) shows prompt message, results heading displays correct count and search term, search results page passes axe-core accessibility checks

**Checkpoint**: Search results page fully functional — displays matching units, handles all states

---

## Phase 5: User Story 3 — Browse Search Result Summaries and Navigate to Details (Priority: P1)

**Goal**: Verify each search result displays a unit summary card (name, characteristics, description preview) and links to the detail page

**Independent Test**: Submit a search that returns results, verify each result shows the unit's name, core characteristics, and truncated description (when present), and verify clicking a result navigates to the correct unit detail page

### Implementation for User Story 3

- [x] T009 [US3] Add e2e tests for result card summaries (characteristics table, conditional Inv, description preview) and detail page navigation links in tests/e2e/unit-search.spec.ts

**Details**:
- T009: Test that searching "a" returns cards with correct characteristics — Guardsman card shows M/T/Sv/W/LD/OC (no Inv, no description), Space Marine card shows M/T/Sv/W/LD/OC (no Inv) with description "A stalwart defender of the Imperium.", Terminator card shows M/T/Sv/W/LD/OC/Inv (no description); test that each card name links to correct detail page (`/unit/guardsman`, `/unit/space-marine`, `/unit/terminator`); test that clicking a result link navigates to the unit detail page

**Checkpoint**: Search result cards display complete unit summaries with working detail page links

---

## Phase 6: User Story 4 — Search Again from the Results Page (Priority: P2)

**Goal**: Verify the search form on the results page is pre-filled with the current query and allows re-searching

**Independent Test**: View the search results page, verify the search form is present with the current query pre-filled, enter a new search term, submit, and verify updated results

### Implementation for User Story 4

- [x] T010 [US4] Add e2e tests for search form pre-fill on results page and re-search with updated query in tests/e2e/unit-search.spec.ts

**Details**:
- T010: Test that navigating to `/search?q=marine` shows the search input pre-filled with "marine"; test that clearing the input, typing a new term ("terminator"), and submitting shows updated results for the new term; test that the URL updates to reflect the new query

**Checkpoint**: Search form on results page enables iterative search refinement

---

## Phase 7: User Story 5 — Navigate Back to the Home Page via Breadcrumb (Priority: P1)

**Goal**: Add breadcrumb navigation to the search results page showing "Home > Search results" to provide consistent navigation back to the home page, matching the pattern on the unit detail page

**Independent Test**: Navigate to the search results page, verify a breadcrumb is visible showing "Home" as a link and "Search results" as the current page, and verify clicking "Home" navigates to the home page

### Implementation for User Story 5

- [x] T014 [US5] Add Breadcrumb component to search results page in src/pages/search.astro
- [x] T015 [US5] Add e2e tests for breadcrumb visibility, content, navigation, consistency across page states, and accessibility in tests/e2e/unit-search.spec.ts

**Details**:
- T014: Import Breadcrumb component from `../components/Breadcrumb/Breadcrumb.astro`; define `breadcrumbItems` array as `[{ label: "Home", href: "/" }, { label: "Search results" }]` in the frontmatter; render `<Breadcrumb items={breadcrumbItems} />` inside `div.search-results` above `<SearchForm>` — the breadcrumb renders unconditionally in all page states (results, no results, empty query) per FR-019; no new CSS or components needed (reuses existing Breadcrumb with its own BEM block and styles) per R-007
- T015: Add new `test.describe("US5: Breadcrumb Navigation on Search Results Page", ...)` block; test that breadcrumb is visible on `/search?q=marine` with `<nav aria-label="Breadcrumb">`; test that "Home" is rendered as a link with `href="/"`; test that "Search results" is rendered as plain text with `aria-current="page"`; test that clicking "Home" navigates to `/`; test that breadcrumb is present on `/search` (no query); test that breadcrumb is present on `/search?q=xyz` (no results); test that search results page with breadcrumb passes axe-core accessibility checks

**Checkpoint**: Breadcrumb navigation present on search results page in all states, linking to home page

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Final validation across all user stories including US5

- [x] T011 Run full Vitest unit test suite and verify all tests pass
- [x] T012 [P] Run full Playwright e2e test suite and verify all tests pass
- [x] T013 [P] Run quickstart.md validation scenarios manually or via dev server
- [x] T016 Run full Playwright e2e test suite including US5 tests and verify all tests pass
- [x] T017 [P] Run quickstart.md US5 validation scenarios via dev server

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No tasks — existing project
- **Foundational (Phase 2)**: No external dependencies — can start immediately ✅ COMPLETE
- **User Stories (Phase 3–6)**: All depend on Foundational phase completion ✅ COMPLETE
  - US1 (Phase 3): Depends on Phase 2 (T001, T002 for SearchForm) ✅ COMPLETE
  - US2 (Phase 4): Depends on Phase 2 (T003 for search() method) and Phase 3 (T006 creates the test file T008 extends) ✅ COMPLETE
  - US3 (Phase 5): Depends on Phase 4 (T007 creates search.astro that T009 tests) ✅ COMPLETE
  - US4 (Phase 6): Depends on Phase 4 (T007 creates search.astro with pre-fill that T010 tests) ✅ COMPLETE
- **User Story 5 (Phase 7)**: Depends on Phase 4 (T007 created search.astro that T014 updates); extends test file created in T006
- **Polish (Phase 8)**: T016/T017 depend on Phase 7 (US5) completion

### User Story 5 Dependencies

- **T014**: Depends on T007 (search.astro must exist) ✅ ALREADY COMPLETE
- **T015**: Depends on T014 (breadcrumb must be rendered for tests to pass) and T006 (test file must exist) ✅ T006 ALREADY COMPLETE
- **T016**: Depends on T015 (US5 tests must exist to run them)
- **T017**: Depends on T014 (breadcrumb must be rendered for manual verification)

### Parallel Opportunities

- T016 and T017 can run in parallel (automated tests vs manual verification)

---

## Parallel Example: User Story 5

```text
# Sequential — T014 must complete before T015:
Task T014: "Add Breadcrumb component to search results page in src/pages/search.astro"
Task T015: "Add e2e tests for breadcrumb in tests/e2e/unit-search.spec.ts"

# Then polish in parallel:
Task T016: "Run full Playwright e2e suite including US5 tests"
Task T017: "Run quickstart.md US5 validation scenarios"
```

---

## Implementation Strategy

### Incremental Delivery (current state)

1. Phase 2 → Foundation ready ✅ COMPLETE
2. US1 (Phase 3) → Home page has working search form ✅ COMPLETE
3. US2 (Phase 4) → Search results page displays matching units ✅ COMPLETE
4. US3 (Phase 5) → Result card content verified ✅ COMPLETE
5. US4 (Phase 6) → Re-search from results page verified ✅ COMPLETE
6. **US5 (Phase 7) → Breadcrumb navigation on search results page** ← CURRENT
7. Phase 8 → Final validation including US5

### US5 Execution Plan

1. T014: Update `search.astro` — import Breadcrumb, define items array, render above SearchForm
2. T015: Add US5 e2e test block to `unit-search.spec.ts`
3. T016 + T017: Final validation (parallel)

---

## Notes

- [P] tasks = different files, no dependencies on incomplete tasks in the same phase
- [Story] label maps task to specific user story for traceability
- No new database schema, migrations, or fixture data needed — uses existing `units` table and `UnitFactory.createStandardSet()`
- `UnitCard` and `UnitCharacteristicsTable` are reused from 004 — no changes needed
- `truncateToFirstSentence` is reused from 004 — no changes needed
- US3 and US4 are test-only phases because search.astro (T007) inherently delivers their functionality by reusing UnitCard and including pre-filled SearchForm
- The search results page BEM block `search-results` uses inline `<style>` in search.astro (established page-level pattern from index.astro and [slug].astro)
- US5 reuses the existing `Breadcrumb` component from 003-unit-detail-page — no new components or CSS files are needed
- The breadcrumb items array is static (`[{label: "Home", href: "/"}, {label: "Search results"}]`) — no dynamic content
- T011–T013 remain marked complete from the previous implementation pass; T016–T017 are the US5-specific validation tasks
