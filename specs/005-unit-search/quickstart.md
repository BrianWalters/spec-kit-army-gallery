# Quickstart: Unit Search

**Feature**: 005-unit-search | **Date**: 2026-02-26

## Prerequisites

```bash
npm install
npm run migrate
npm run fixtures
```

## Start Dev Server

```bash
npm run dev
```

The application will be available at `http://localhost:4321`.

## Manual Verification Scenarios

### US1: Search Form on Home Page

1. Navigate to `http://localhost:4321/`
2. Verify a search form is visible between the "Units" heading and the unit cards
3. Enter "marine" in the search input and click "Search"
4. Verify the browser navigates to `/search?q=marine`
5. Verify the URL is a shareable GET request (copy/paste it into a new tab — same results)

### US2: Search Results Display

1. Navigate to `/search?q=marine`
2. Verify the heading reads "1 result for 'marine'" with the Space Marine card displayed
3. Navigate to `/search?q=a`
4. Verify the heading reads "3 results for 'a'" and cards appear for Guardsman, Space Marine, and Terminator (in that order)
5. Navigate to `/search?q=GUARD`
6. Verify the Guardsman card appears (case-insensitive match)
7. Navigate to `/search?q=xyz`
8. Verify the heading reads "0 results for 'xyz'" and a "No units matched" message is shown
9. Navigate to `/search` (no query parameter)
10. Verify a prompt message "Enter a search term to find units." is shown
11. Navigate to `/search?q=` (empty query)
12. Verify the same prompt message is shown

### US3: Result Summaries and Navigation

1. Navigate to `/search?q=a`
2. Verify the Guardsman card shows stats M:6, T:3, Sv:5, W:1, LD:7, OC:2 (no Inv, no description)
3. Verify the Space Marine card shows stats M:6, T:4, Sv:3, W:2, LD:6, OC:1 and description "A stalwart defender of the Imperium."
4. Verify the Terminator card shows stats M:5, T:5, Sv:2, W:3, LD:6, OC:1, Inv:4 (no description)
5. Click on "Space Marine" link
6. Verify the browser navigates to `/unit/space-marine` and the unit detail page loads

### US4: Search Again from Results Page

1. Navigate to `/search?q=marine`
2. Verify the search input is pre-filled with "marine"
3. Clear the input, type "terminator", and click "Search"
4. Verify the URL changes to `/search?q=terminator` and the Terminator card is displayed
5. Navigate to `/search` (no query)
6. Verify the search input is empty

### US5: Breadcrumb Navigation on Search Results Page (NEW)

1. Navigate to `/search?q=marine`
2. Verify a breadcrumb is visible above the search form showing "Home > Search results"
3. Verify "Home" is a link pointing to `/`
4. Verify "Search results" is plain text (not a link)
5. Click the "Home" link in the breadcrumb
6. Verify the browser navigates to `/` (the home page)
7. Navigate to `/search` (no query)
8. Verify the breadcrumb is still present showing "Home > Search results"
9. Navigate to `/search?q=xyz` (no results)
10. Verify the breadcrumb is still present
11. Compare the breadcrumb on the search results page with the breadcrumb on a unit detail page (e.g., `/unit/space-marine`)
12. Verify both breadcrumbs have the same visual style and structure

## Automated Tests

### Unit Tests

```bash
npm run test
```

Runs Vitest unit tests. Relevant test file:
- `tests/unit/UnitRepository.test.ts` — verifies `search()` method behavior

### End-to-End Tests

```bash
npm run e2e
```

Runs Playwright browser tests. Relevant test file:
- `tests/e2e/unit-search.spec.ts` — verifies US1 through US5 including accessibility (axe-core)

### Run Specific Test Suites

```bash
npx vitest run tests/unit/UnitRepository.test.ts
npx playwright test tests/e2e/unit-search.spec.ts
```
