# Data Model: Unit Detail Page

**Feature**: 003-unit-detail-page | **Date**: 2026-02-25

## Entities

### Unit (existing — no changes)

This feature reads from the `units` table defined in 002-unit-crud. No schema changes, migrations, or new entities are required.

| Field | Type | Constraints | Used By This Feature |
|-------|------|-------------|----------------------|
| `id` | integer | PRIMARY KEY, autoincrement | Admin table link identification |
| `name` | text | NOT NULL | Page heading (h1), browser title, breadcrumb current item |
| `slug` | text | UNIQUE, NOT NULL | URL path parameter (`/unit/[slug]`), admin "View" link target |
| `movement` | integer | NOT NULL | Characteristics table — header "M" |
| `toughness` | integer | NOT NULL | Characteristics table — header "T" |
| `save` | integer | NOT NULL | Characteristics table — header "Sv" |
| `wounds` | integer | NOT NULL | Characteristics table — header "W" |
| `leadership` | integer | NOT NULL | Characteristics table — header "LD" |
| `objectiveControl` | integer | NOT NULL | Characteristics table — header "OC" |
| `invulnerabilitySave` | integer | NULLABLE | Characteristics table — header "Inv" (shown only when non-null) |
| `description` | text | NULLABLE | Displayed below characteristics table when present |

## Relationships

```text
Unit (standalone — no new relationships in this feature)
```

This feature only reads unit data. No foreign keys are added or modified.

## Repository Usage

### Existing Methods Used

| Method | Caller | Purpose |
|--------|--------|---------|
| `findBySlug(slug: string): UnitRow \| null` | `src/pages/unit/[slug].astro` | Look up unit by slug for the detail page; returns null for 404 |
| `getAll(): UnitRow[]` | `src/pages/admin/index.astro` | Provides unit list including `slug` for the admin table "View" link |

No new repository methods are needed. Both `findBySlug` and `getAll` already return the `slug` field required for constructing `/unit/[slug]` URLs.

## Indexes

No new indexes required. The existing `UNIQUE` index on `units.slug` supports `findBySlug` lookups.

## Test Data

The existing `UnitFactory.createStandardSet()` provides sufficient test data:

| Unit | Slug | Has Inv | Has Description | Covers |
|------|------|---------|-----------------|--------|
| Space Marine | `space-marine` | No | Yes | Standard detail page, description display |
| Terminator | `terminator` | Yes (4) | No | Inv column display |
| Guardsman | `guardsman` | No | No | No Inv, no description (minimal display) |

No changes to factories or fixtures are needed.
