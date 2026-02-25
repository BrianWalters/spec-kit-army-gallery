# Quickstart: Home Unit Index

**Feature**: 004-home-unit-index | **Date**: 2026-02-25

## Prerequisites

- Node.js installed
- Project dependencies installed (`npm install`)
- Database migrated (`npm run migrate`)
- Fixture data seeded (`npm run fixtures`)

## Verify the Feature

### 1. Start the dev server

```bash
npm run dev
```

### 2. View the home page with units

Navigate to [http://localhost:4321/](http://localhost:4321/) in your browser.

**Expected**:
- Browser tab title reads "Units"
- Page heading (h1) reads "Units"
- Three unit cards are displayed in alphabetical order: Guardsman, Space Marine, Terminator
- Each unit name is a link to its detail page

### 3. Verify unit card characteristics

On the home page, check each card:

**Guardsman card**:
- Headers: M, T, Sv, W, LD, OC (no Inv column)
- Values: 6, 3, 5, 1, 7, 2
- No description text

**Space Marine card**:
- Headers: M, T, Sv, W, LD, OC (no Inv column)
- Values: 6, 4, 3, 2, 6, 1
- Description preview: "A stalwart defender of the Imperium."

**Terminator card**:
- Headers: M, T, Sv, W, LD, OC, Inv
- Values: 5, 5, 2, 3, 6, 1, 4
- No description text

### 4. Verify card links to detail page

Click the "Space Marine" link on any card.

**Expected**:
- Navigated to `/unit/space-marine`
- Unit detail page displays correctly

### 5. Verify breadcrumb on detail page

On the Space Marine detail page, check the breadcrumb.

**Expected**:
- Breadcrumb displays: Home > Space Marine
- "Home" links to `/`
- "Space Marine" is plain text (current page)
- No "Units" intermediate item

### 6. Click breadcrumb to return to index

Click the "Home" link in the breadcrumb.

**Expected**:
- Navigated back to `/`
- Unit index page is displayed with all units

### 7. Verify empty state (optional)

If testing with an empty database (no fixture data), navigate to [http://localhost:4321/](http://localhost:4321/).

**Expected**:
- Page heading "Units" is displayed
- A message indicating no units are available is shown
- No broken layout or empty grid

## Run Tests

```bash
# Unit tests (includes truncation utility tests)
npx vitest run

# E2E tests for home page
npx playwright test tests/e2e/unit-index.spec.ts

# E2E tests for updated detail page breadcrumb
npx playwright test tests/e2e/unit-detail.spec.ts

# All E2E tests
npx playwright test
```
