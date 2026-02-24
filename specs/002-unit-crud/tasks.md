# Tasks: Unit CRUD

**Feature**: 002-unit-crud | **Date**: 2026-02-24

## Phase 1 — Setup

- [X] **T-001**: Install Zod dependency (`npm install zod`)
- [X] **T-002**: Add `units` table to `src/db/schema.ts` and generate migration
- [X] **T-003**: Create slug utility (`src/lib/slug.ts`) — `generateSlug` and `generateUniqueSlug`
- [X] **T-004**: Create Zod validation schemas (`src/forms/validation/unitSchema.ts`) — `unitCreateSchema`, `unitUpdateSchema`
- [X] **T-005**: Create FormField interface and unit field definitions (`src/forms/fields.ts`)

## Phase 2 — Tests First

- [X] **T-006**: Create UnitFactory (`tests/factories/UnitFactory.ts`)
- [X] **T-007**: Update test fixtures (`tests/fixtures/seed.ts`) — add unit seed data
- [X] **T-008**: Write UnitRepository tests (`tests/unit/UnitRepository.test.ts`)
- [X] **T-009**: Write UnitForm tests (`tests/unit/UnitForm.test.ts`)

## Phase 3 — Core Implementation

- [X] **T-010**: Implement UnitRepository (`src/repositories/UnitRepository.ts`) — IUnitRepository + UnitRepository class
- [X] **T-011**: Implement UnitForm (`src/forms/UnitForm.ts`) — getFields, processCreate, processUpdate

## Phase 4 — Components

- [X] **T-012**: Create FormField component (`src/components/admin/FormField/FormField.astro` + CSS)
- [X] **T-013**: Create UnitTable component (`src/components/admin/UnitTable/UnitTable.astro` + CSS)
- [X] **T-014**: Create FlashMessage component (`src/components/admin/FlashMessage/FlashMessage.astro` + CSS)

## Phase 5 — Pages & Integration

- [X] **T-015**: Update admin dashboard (`src/pages/admin/index.astro` + CSS) — unit table, flash messages, create link
- [X] **T-016**: Update AdminLayout to support wider content for dashboard
- [X] **T-017**: Create unit creation page (`src/pages/admin/unit/new.astro`)
- [X] **T-018**: Create unit edit page (`src/pages/admin/unit/[id].astro`) — edit + delete
- [X] **T-019**: Update fixtures script (`scripts/fixtures.ts`) — add unit seed data for e2e

## Phase 6 — Validation & Polish

- [X] **T-020**: Run unit tests and fix any failures
- [X] **T-021**: Write E2E tests (`tests/e2e/unit-crud.spec.ts`)
- [X] **T-022**: Run E2E tests and fix any failures
