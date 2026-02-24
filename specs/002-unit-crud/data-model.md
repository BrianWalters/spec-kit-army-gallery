# Data Model: Unit CRUD

**Feature**: 002-unit-crud | **Date**: 2026-02-24

## Entities

### Unit

Represents a game unit with combat statistics used in army building.

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| `id` | integer | PRIMARY KEY, autoincrement | Internal identifier |
| `name` | text | NOT NULL | Display name; not required to be unique (clarification) |
| `slug` | text | UNIQUE, NOT NULL | Kebab-case URL identifier; auto-generated on create, editable on edit (FR-002, FR-003) |
| `movement` | integer | NOT NULL | Non-negative integer, 0+ (clarification) |
| `toughness` | integer | NOT NULL | Non-negative integer, 0+ |
| `save` | integer | NOT NULL | Armor save characteristic, non-negative integer, 0+ |
| `wounds` | integer | NOT NULL | Wound count, non-negative integer, 0+ |
| `leadership` | integer | NOT NULL | Non-negative integer, 0+ |
| `objectiveControl` | integer | NOT NULL | Objective control characteristic, non-negative integer, 0+ |
| `invulnerabilitySave` | integer | NULLABLE | Optional invulnerability save; null when not applicable (FR-007) |
| `description` | text | NULLABLE | Optional free-text description (FR-008) |
| `createdAt` | text | NOT NULL, DEFAULT CURRENT_TIMESTAMP | ISO 8601 timestamp |
| `updatedAt` | text | NOT NULL, DEFAULT CURRENT_TIMESTAMP | ISO 8601 timestamp; updated on every edit |

**Validation Rules** (enforced via Zod in `UnitForm`):
- `name`: Required, non-empty string
- `slug`: Required, non-empty, must match `/^[a-z0-9]+(-[a-z0-9]+)*$/` (kebab-case), unique across all units
- `movement`, `toughness`, `save`, `wounds`, `leadership`, `objectiveControl`: Required, integer >= 0
- `invulnerabilitySave`: Optional; when provided, integer >= 0
- `description`: Optional, any text

**Slug Generation**:
- On create: auto-generated from `name` via `generateSlug()` (lowercase, replace non-alphanumeric with hyphens, collapse, trim)
- On conflict: auto-deduplicated via `generateUniqueSlug()` which appends `-2`, `-3`, etc.
- On edit: user-provided slug validated for uniqueness; conflicts rejected with error (FR-005)

**Drizzle Schema** (addition to `src/db/schema.ts`):

```typescript
export const units = sqliteTable("units", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  movement: integer("movement").notNull(),
  toughness: integer("toughness").notNull(),
  save: integer("save").notNull(),
  wounds: integer("wounds").notNull(),
  leadership: integer("leadership").notNull(),
  objectiveControl: integer("objective_control").notNull(),
  invulnerabilitySave: integer("invulnerability_save"),
  description: text("description"),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});
```

---

## Relationships

```text
Unit (standalone — no foreign keys in this feature)
```

- Units have no relationships to other entities in this feature's scope
- Future features (e.g., army lists) may reference units via foreign keys

## Indexes

| Table | Column(s) | Type | Rationale |
|-------|-----------|------|-----------|
| `units` | `slug` | UNIQUE | Enforces slug uniqueness (FR-005); primary lookup path for slug conflict checking |

The `slug` unique index is created implicitly by the `.unique()` constraint in Drizzle. No additional indexes are needed given the expected data volume (dozens to low hundreds of units).

## Repository Interface

### UnitRepository

```typescript
interface UnitRow {
  id: number;
  name: string;
  slug: string;
  movement: number;
  toughness: number;
  save: number;
  wounds: number;
  leadership: number;
  objectiveControl: number;
  invulnerabilitySave: number | null;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

interface UnitInsertData {
  name: string;
  slug: string;
  movement: number;
  toughness: number;
  save: number;
  wounds: number;
  leadership: number;
  objectiveControl: number;
  invulnerabilitySave: number | null;
  description: string | null;
}

interface UnitUpdateData extends UnitInsertData {}

interface IUnitRepository {
  getAll(): UnitRow[];
  getById(id: number): UnitRow | null;
  findBySlug(slug: string): UnitRow | null;
  insert(data: UnitInsertData): UnitRow;
  update(id: number, data: UnitUpdateData): UnitRow;
  delete(id: number): void;
}
```

- `getAll()`: Returns all units, ordered by name (FR-009)
- `getById(id)`: Returns a single unit or null (used by edit page)
- `findBySlug(slug)`: Returns a unit by slug or null (used for slug uniqueness checks and deduplication)
- `insert(data)`: Creates a new unit, returns the created row with generated id and timestamps
- `update(id, data)`: Updates an existing unit, sets `updatedAt` to current timestamp, returns the updated row
- `delete(id)`: Permanently removes a unit (FR-021)

## Form Handling

### UnitForm Class

```typescript
interface UnitFormResult {
  success: boolean;
  unit?: UnitRow;
  errors?: Record<string, string>;
  fields?: FormField[];
}

class UnitForm {
  constructor(private repository: IUnitRepository) {}

  getFields(unit?: UnitRow): FormField[];
  processCreate(formData: FormData): UnitFormResult;
  processUpdate(id: number, formData: FormData): UnitFormResult;
}
```

- `getFields(unit?)`: Returns the `FormField[]` array for rendering. When `unit` is provided, each field's `value` is populated from the unit's current data (FR-012). On create (no unit), the slug field is omitted since it's auto-generated.
- `processCreate(formData)`: Extracts form values, validates via Zod, generates a unique slug, inserts via repository. Returns success with the created unit, or errors with preserved field values.
- `processUpdate(id, formData)`: Extracts form values (including slug), validates via Zod, checks slug uniqueness (excluding the current unit), updates via repository. Returns success with the updated unit, or errors with preserved field values.

### FormField Interface

```typescript
interface FormField {
  name: string;
  label: string;
  type: string;
  value?: string;
  attr?: Record<string, string>;
  help?: string;
  options?: { value: string; label: string }[];
}
```

- `type`: Any valid HTML input type (e.g., `"text"`, `"number"`), `"textarea"`, or `"select"`
- `value`: Serialized string value; present when editing an existing unit
- `attr`: Additional HTML attributes (e.g., `{ min: "0" }` for number fields)
- `help`: Assistive text rendered below the field
- `options`: For `"select"` type only; array of value/label pairs

### Unit Field Definitions

| Field Name | Label | Type | Attr | Help |
|------------|-------|------|------|------|
| `name` | Name | text | `{ required: "true" }` | — |
| `slug` | Slug | text | `{ required: "true" }` | URL-friendly identifier (edit only) |
| `movement` | Movement | number | `{ required: "true", min: "0" }` | — |
| `toughness` | Toughness | number | `{ required: "true", min: "0" }` | — |
| `save` | Save | number | `{ required: "true", min: "0" }` | Armor save characteristic |
| `wounds` | Wounds | number | `{ required: "true", min: "0" }` | — |
| `leadership` | Leadership | number | `{ required: "true", min: "0" }` | — |
| `objectiveControl` | Objective Control | number | `{ required: "true", min: "0" }` | — |
| `invulnerabilitySave` | Invulnerability Save | number | `{ min: "0" }` | Leave empty if not applicable |
| `description` | Description | textarea | — | Optional unit description |

## Zod Validation Schema

```typescript
import { z } from "zod";

const intField = z.coerce.number().int().min(0);
const optionalIntField = z.union([
  z.literal("").transform(() => null),
  z.coerce.number().int().min(0),
]);

export const unitCreateSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  movement: intField,
  toughness: intField,
  save: intField,
  wounds: intField,
  leadership: intField,
  objectiveControl: intField,
  invulnerabilitySave: optionalIntField,
  description: z.string().trim().transform(v => v || null),
});

export const unitUpdateSchema = unitCreateSchema.extend({
  slug: z.string().trim().min(1, "Slug is required")
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Slug must be lowercase letters, numbers, and hyphens"),
});
```

- `unitCreateSchema`: Used for creation (no slug field — auto-generated)
- `unitUpdateSchema`: Extends create schema with slug field for editing
- `z.coerce.number()` handles string-to-number conversion from FormData
- Empty invulnerability save string converts to `null`
- Empty description converts to `null`

## Test Support

### UnitFactory

Generates `Unit` records with:
- Sequential names: `Unit 1`, `Unit 2`, etc.
- Auto-generated slugs from names: `unit-1`, `unit-2`, etc.
- Default stat values (all set to reasonable defaults like 5)
- Overridable fields via partial input

### Fixtures (seed.ts update)

Add to the standard test data set:
- Two or three units with varied stat lines (one with invulnerability save, one without)
- At least one unit with a description
- Provides data for dashboard listing, edit form population, and delete tests

### Unit Tests

- `UnitRepository.test.ts`: Test all IUnitRepository methods (getAll, getById, findBySlug, insert, update, delete) against in-memory SQLite
- `UnitForm.test.ts`: Test `getFields()` output, `processCreate()` with valid/invalid data, `processUpdate()` with valid/invalid data including slug uniqueness, preserved field values on validation failure

### E2E Tests

- `unit-crud.spec.ts`: Full CRUD flow in Playwright — create a unit, verify it appears on dashboard, edit it, verify changes, delete it, verify removal. Run axe-core on `/admin`, `/admin/unit/new`, and `/admin/unit/[id]`.
