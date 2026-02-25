# Data Model: Unit Detail Page

**Branch**: `001-unit-detail-page` | **Date**: 2026-02-25

## Entities

### Unit (existing)

The `units` table and `UnitRow` interface already exist and contain all fields required by this feature. **No schema changes are needed.**

| Field | Type | Required | DB Column | Notes |
|-------|------|----------|-----------|-------|
| id | integer | yes | `id` | Primary key, auto-increment |
| name | string | yes | `name` | Displayed as `<h1>` and `<title>` |
| slug | string | yes (unique) | `slug` | URL identifier at `/unit/[slug]` |
| movement | integer | yes | `movement` | Table header: M |
| toughness | integer | yes | `toughness` | Table header: T |
| save | integer | yes | `save` | Table header: Sv |
| wounds | integer | yes | `wounds` | Table header: W |
| leadership | integer | yes | `leadership` | Table header: LD |
| objectiveControl | integer | yes | `objective_control` | Table header: OC |
| invulnerabilitySave | integer | no | `invulnerability_save` | Table header: Inv; column omitted when null |
| description | string | no | `description` | Displayed when present; section omitted when null |
| createdAt | string | yes | `created_at` | Not displayed on detail page |
| updatedAt | string | yes | `updated_at` | Not displayed on detail page |

**Source**: `src/db/schema.ts` (lines 24–38), `src/repositories/UnitRepository.ts` (lines 5–19)

### Characteristics Display Mapping

Maps `UnitRow` fields to the table headers required by the spec:

| UnitRow Field | Table Header | Display Rule |
|---------------|-------------|--------------|
| movement | M | Always shown |
| toughness | T | Always shown |
| save | Sv | Always shown |
| wounds | W | Always shown |
| leadership | LD | Always shown |
| objectiveControl | OC | Always shown |
| invulnerabilitySave | Inv | Shown only when value is non-null |

## Repository Access

### IUnitRepository (existing)

The detail page uses a single repository method:

```typescript
findBySlug(slug: string): UnitRow | null
```

- Returns the full `UnitRow` when a unit with the given slug exists
- Returns `null` when no unit matches (triggers 404 response)
- Already implemented in `UnitRepository` class at `src/repositories/UnitRepository.ts` (line 66)

**No new repository methods, interfaces, or schema migrations are needed for this feature.**

## Breadcrumb Data Structure

The `Breadcrumb` component accepts a prop:

```typescript
interface BreadcrumbItem {
  label: string;
  href?: string;
}
```

For the unit detail page, the breadcrumb items are:

```typescript
[
  { label: "Home", href: "/" },
  { label: "Units", href: "/units" },
  { label: unit.name }
]
```

The last item has no `href` and renders as plain text (FR-007).

## State Transitions

Not applicable — the unit detail page is read-only. No state changes occur.

## Validation Rules

Not applicable — the detail page only reads data. Input validation is limited to:
- URL slug parameter must match an existing unit (otherwise 404)
- No form submissions or user input to validate
