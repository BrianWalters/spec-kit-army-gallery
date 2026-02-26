# Data Model: Unit Search

**Feature**: 005-unit-search | **Date**: 2026-02-26

## Entities

### Unit (existing — no changes)

The `Unit` entity is defined in `src/db/schema.ts` via Drizzle's `sqliteTable`. This feature reads from the existing schema without modifications.

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| id | integer | yes | Primary key, auto-increment |
| name | text | yes | Searched via `LIKE` for text matching |
| slug | text | yes | Unique; used to build detail page URL |
| movement | integer | yes | Displayed as "M" in result card |
| toughness | integer | yes | Displayed as "T" in result card |
| save | integer | yes | Displayed as "Sv" in result card |
| wounds | integer | yes | Displayed as "W" in result card |
| leadership | integer | yes | Displayed as "LD" in result card |
| objectiveControl | integer | yes | Displayed as "OC" in result card |
| invulnerabilitySave | integer | no | Displayed as "Inv" when present |
| description | text | no | Searched via `LIKE`; first sentence shown as preview |
| createdAt | text | yes | ISO 8601 timestamp |
| updatedAt | text | yes | ISO 8601 timestamp |

## Schema Changes

**None.** This feature is entirely read-only. No new tables, columns, relationships, or migrations are required.

## Repository Changes

### IUnitRepository / UnitRepository (existing — already updated)

The `search(term: string): UnitRow[]` method was added to both the interface and the class as part of the initial implementation of this feature. No further repository changes are needed for US5 (breadcrumb navigation).

**Method signature**: `search(term: string): UnitRow[]`

**Behavior**:
- Constructs a `%term%` pattern for LIKE matching
- Queries `units` table with `WHERE name LIKE pattern OR description LIKE pattern`
- Orders results with `CASE WHEN name LIKE pattern THEN 0 ELSE 1 END, name ASC`
- Returns all matching rows as `UnitRow[]`

**US5 impact**: None. The breadcrumb is a purely presentational addition to the search results page (`search.astro`). It does not affect data access, the repository interface, or the query logic.
