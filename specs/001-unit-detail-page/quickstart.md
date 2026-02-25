# Quickstart: Unit Detail Page

**Branch**: `001-unit-detail-page` | **Date**: 2026-02-25

## Prerequisites

- Node.js installed
- Dependencies installed: `npm install`
- Database migrated: `npm run migrate`
- Fixture data seeded: `npm run fixtures`

## What This Feature Adds

A public-facing detail page for each unit at `/unit/[slug]` that displays:
- Unit name as `<h1>` and browser `<title>`
- Characteristics table (M, T, Sv, W, LD, OC, and optionally Inv)
- Unit description (when present)
- Breadcrumb navigation (Home > Units > Unit Name)

## New Files

| File | Purpose |
|------|---------|
| `src/pages/unit/[slug].astro` | Detail page route |
| `src/layouts/PublicLayout.astro` | Public page layout shell |
| `src/layouts/PublicLayout.css` | Public layout BEM styles |
| `src/components/Breadcrumb/Breadcrumb.astro` | Reusable breadcrumb component |
| `src/components/Breadcrumb/Breadcrumb.css` | Breadcrumb BEM styles |
| `src/components/UnitCharacteristicsTable/UnitCharacteristicsTable.astro` | Characteristics table component |
| `src/components/UnitCharacteristicsTable/UnitCharacteristicsTable.css` | Characteristics table BEM styles |
| `tests/e2e/unit-detail.spec.ts` | Playwright E2E tests with axe-core |

## Modified Files

None — this feature only reads existing data through the existing `UnitRepository`.

## How to Verify

1. Start the dev server:

```bash
npm run dev
```

2. Visit a unit detail page using a slug from the fixture data:

```text
http://localhost:4321/unit/space-marine
http://localhost:4321/unit/terminator
http://localhost:4321/unit/guardsman
```

3. Verify each page shows:
   - Unit name as heading and browser title
   - Characteristics table with abbreviated headers
   - Breadcrumb with Home > Units > [Unit Name]
   - Terminator page includes an "Inv" column; others do not
   - Space Marine page shows a description; Guardsman does not

4. Visit a non-existent slug to verify 404:

```text
http://localhost:4321/unit/non-existent-slug
```

## Running Tests

```bash
# Unit tests
npm run test

# E2E tests (requires built app)
npm run build && npm run test:e2e
```

## Key Design Decisions

- **Server-side only**: No client-side JavaScript (Constitution IV)
- **Existing repository**: Uses `UnitRepository.findBySlug()` — no new data access code
- **No schema changes**: The `units` table already has all required fields
- **BEM CSS**: Each component has its own CSS file with one BEM block (Constitution II)
- **Breadcrumb links to `/units`**: The listing page doesn't exist yet but the link establishes the correct hierarchy
