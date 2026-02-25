# Data Model: Home Unit Index

**Feature**: 004-home-unit-index | **Date**: 2026-02-25

## Entities

### Unit (existing — no changes)

This feature reads from the `units` table defined in 002-unit-crud. No schema changes, migrations, or new entities are required.

| Field | Type | Constraints | Used By This Feature |
|-------|------|-------------|----------------------|
| `id` | integer | PRIMARY KEY, autoincrement | Not directly used (not displayed on index) |
| `name` | text | NOT NULL | Card heading, link text, alphabetical sort key |
| `slug` | text | UNIQUE, NOT NULL | Constructs link to detail page (`/unit/[slug]`) |
| `movement` | integer | NOT NULL | UnitCard characteristics table — header "M" |
| `toughness` | integer | NOT NULL | UnitCard characteristics table — header "T" |
| `save` | integer | NOT NULL | UnitCard characteristics table — header "Sv" |
| `wounds` | integer | NOT NULL | UnitCard characteristics table — header "W" |
| `leadership` | integer | NOT NULL | UnitCard characteristics table — header "LD" |
| `objectiveControl` | integer | NOT NULL | UnitCard characteristics table — header "OC" |
| `invulnerabilitySave` | integer | NULLABLE | UnitCard characteristics table — header "Inv" (shown only when non-null) |
| `description` | text | NULLABLE | First sentence displayed as truncated preview on card when present |

## Relationships

```text
Unit (standalone — no new relationships in this feature)
```

This feature only reads unit data. No foreign keys are added or modified.

## Repository Usage

### Existing Methods Used

| Method | Caller | Purpose |
|--------|--------|---------|
| `getAll(): UnitRow[]` | `src/pages/index.astro` | Fetch all units for the index page; already returns alphabetical order by name |

No new repository methods are needed. `getAll()` already returns units sorted by `asc(units.name)` and includes all fields required for the unit cards.

### Existing Methods Unchanged

| Method | Caller | Notes |
|--------|--------|-------|
| `findBySlug(slug: string): UnitRow \| null` | `src/pages/unit/[slug].astro` | Used by detail page (003); no changes for this feature |

## Indexes

No new indexes required. The existing indexes on `units` are sufficient:
- Primary key on `id` (autoincrement)
- Unique index on `slug` (used by detail page, not this feature)
- No index on `name` — `getAll()` performs a full table scan with in-memory sort, which is acceptable for the expected scale (dozens to low hundreds of units)

## Validation Rules

No input validation is needed. This feature is read-only — it displays data that was validated at creation time by the unit CRUD feature (002).

## State Transitions

None. This feature has no write operations.

## Test Data

The existing `UnitFactory.createStandardSet()` provides sufficient test data:

| Unit | Slug | Has Inv | Has Description | Covers |
|------|------|---------|-----------------|--------|
| Guardsman | `guardsman` | No | No | Minimal card display — no Inv, no description |
| Space Marine | `space-marine` | No | Yes ("A stalwart defender of the Imperium.") | Card with truncated description, no Inv column |
| Terminator | `terminator` | Yes (4) | No | Card with Inv column, no description |

Alphabetical order: Guardsman, Space Marine, Terminator — this ordering is testable in e2e tests.

No changes to factories or fixtures are needed.
