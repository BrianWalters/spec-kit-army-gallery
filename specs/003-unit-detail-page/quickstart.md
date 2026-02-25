# Quickstart: Unit Detail Page

**Feature**: 003-unit-detail-page | **Date**: 2026-02-25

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

### 2. View a unit detail page

Navigate to [http://localhost:4321/unit/space-marine](http://localhost:4321/unit/space-marine) in your browser.

**Expected**:
- Browser tab title reads "Space Marine"
- Page heading (h1) reads "Space Marine"
- Breadcrumb shows: Home > Units > Space Marine
- Characteristics table displays: M=6, T=4, Sv=3, W=2, LD=6, OC=1
- Description text "A stalwart defender of the Imperium." appears below the table
- No "Inv" column (Space Marine has no invulnerability save)

### 3. Verify conditional Inv column

Navigate to [http://localhost:4321/unit/terminator](http://localhost:4321/unit/terminator).

**Expected**:
- Characteristics table includes an "Inv" column with value 4
- Headers read: M, T, Sv, W, LD, OC, Inv

### 4. Verify missing description is hidden

Navigate to [http://localhost:4321/unit/guardsman](http://localhost:4321/unit/guardsman).

**Expected**:
- No description section is rendered on the page

### 5. Verify 404 for non-existent slug

Navigate to [http://localhost:4321/unit/nonexistent](http://localhost:4321/unit/nonexistent).

**Expected**:
- Server returns a 404 response

### 6. Verify admin dashboard "View" link

Log in to the admin dashboard at [http://localhost:4321/admin](http://localhost:4321/admin).

**Expected**:
- The unit table includes a "View" column
- Each row has a link pointing to `/unit/{slug}` for that unit
- Clicking the "View" link for Space Marine navigates to `/unit/space-marine`

## Run Tests

```bash
# Unit tests
npx vitest run

# E2E tests (requires the dev server to be stopped first)
npx playwright test tests/e2e/unit-detail.spec.ts
```
