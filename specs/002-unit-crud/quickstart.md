# Quickstart: Unit CRUD

**Feature**: 002-unit-crud | **Date**: 2026-02-24

## Prerequisites

- Existing 001-admin-auth setup (project initialized, Astro configured, database migrated)
- Node.js 20+
- npm

## Install New Dependencies

```bash
npm install zod
```

## Database Migration

After adding the `units` table to `src/db/schema.ts`:

```bash
# Generate migration from updated schema
npx drizzle-kit generate

# Apply migration
npm run migrate
```

## Verify the Feature

1. Start the dev server: `npm run dev`
2. Log in at `http://localhost:4321/admin/login`
3. Verify the admin dashboard (`/admin`) shows the unit table (empty state)
4. Navigate to `/admin/unit/new`
5. Fill in the unit form and submit — should redirect to `/admin` with a success message
6. Verify the new unit appears in the table
7. Click the unit's edit link — should navigate to `/admin/unit/{id}` with pre-populated form
8. Modify a field and save — should redirect to `/admin` with a success message
9. Navigate back to the unit's edit page and click Delete — confirm the dialog
10. Verify the unit is removed from the dashboard

## Run Tests

```bash
# Unit tests
npx vitest run

# E2E tests (requires built app)
npm run build
npx playwright test
```

## Key File Locations

| Purpose | Path |
|---------|------|
| DB schema (units table) | `src/db/schema.ts` |
| Unit repository | `src/repositories/UnitRepository.ts` |
| Unit form handler | `src/forms/UnitForm.ts` |
| FormField interface | `src/forms/fields.ts` |
| Zod validation schema | `src/forms/validation/unitSchema.ts` |
| Slug utility | `src/lib/slug.ts` |
| FormField component | `src/components/admin/FormField/FormField.astro` |
| UnitTable component | `src/components/admin/UnitTable/UnitTable.astro` |
| FlashMessage component | `src/components/admin/FlashMessage/FlashMessage.astro` |
| Admin dashboard (updated) | `src/pages/admin/index.astro` |
| Create unit page | `src/pages/admin/unit/new.astro` |
| Edit unit page | `src/pages/admin/unit/[id].astro` |
| Unit factory | `tests/factories/UnitFactory.ts` |
| Test fixtures (updated) | `tests/fixtures/seed.ts` |
| Unit repository tests | `tests/unit/UnitRepository.test.ts` |
| Unit form tests | `tests/unit/UnitForm.test.ts` |
| E2E tests | `tests/e2e/unit-crud.spec.ts` |
