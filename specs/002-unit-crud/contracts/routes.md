# Route Contracts: Unit CRUD

**Feature**: 002-unit-crud | **Date**: 2026-02-24

## Overview

Unit management routes live under `/admin/unit/`. The admin dashboard at `/admin` is updated to display the unit listing table. All routes are protected by the existing auth middleware (from 001-admin-auth) — unauthenticated requests redirect to `/admin/login`.

**Flash Message Parameter**: `?flash=<type>` query parameter on `/admin` for success messages after redirects.

| Flash Type | Message |
|------------|---------|
| `unit-created` | Unit created successfully |
| `unit-updated` | Unit updated successfully |
| `unit-deleted` | Unit deleted successfully |

---

## GET /admin

Updated admin dashboard. Displays a table of all units with links to their edit pages.

**Auth**: Valid session required (existing middleware)

**Response**:
- `200 OK` — HTML page with unit table and optional flash message

**Behavior**:
- Reads `?flash` query parameter; if present, renders a `FlashMessage` component with the corresponding message
- Fetches all units via `UnitRepository.getAll()`
- Renders `UnitTable` component with the unit list
- If no units exist, renders an empty state message (acceptance scenario 2.2)
- Includes a link to `/admin/unit/new` for creating a new unit

**Unit Table Contract**:

| Column | Content |
|--------|---------|
| Name | Unit name, rendered as a link to `/admin/unit/{id}` |

---

## GET /admin/unit/new

Renders the unit creation form.

**Auth**: Valid session required

**Response**:
- `200 OK` — HTML page with the unit creation form

**Form Contract**:

| Element | Type | Name | Constraints |
|---------|------|------|-------------|
| Name | `<input type="text">` | `name` | Required |
| Movement | `<input type="number">` | `movement` | Required, min=0 |
| Toughness | `<input type="number">` | `toughness` | Required, min=0 |
| Save | `<input type="number">` | `save` | Required, min=0 |
| Wounds | `<input type="number">` | `wounds` | Required, min=0 |
| Leadership | `<input type="number">` | `leadership` | Required, min=0 |
| Objective Control | `<input type="number">` | `objectiveControl` | Required, min=0 |
| Invulnerability Save | `<input type="number">` | `invulnerabilitySave` | Optional, min=0 |
| Description | `<textarea>` | `description` | Optional |
| Submit | `<button type="submit">` | — | POST to `/admin/unit/new` |

**Note**: The slug field is not shown on the create form. It is auto-generated from the name (FR-002).

**Error Display**: When rendered after a failed POST, the page shows field-specific validation errors (FR-013) and retains previously entered values (FR-014).

---

## POST /admin/unit/new

Processes the unit creation form submission.

**Auth**: Valid session required

**Request**: `Content-Type: application/x-www-form-urlencoded`

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| `name` | string | yes | Non-empty |
| `movement` | string | yes | Parseable as non-negative integer |
| `toughness` | string | yes | Parseable as non-negative integer |
| `save` | string | yes | Parseable as non-negative integer |
| `wounds` | string | yes | Parseable as non-negative integer |
| `leadership` | string | yes | Parseable as non-negative integer |
| `objectiveControl` | string | yes | Parseable as non-negative integer |
| `invulnerabilitySave` | string | no | Empty or parseable as non-negative integer |
| `description` | string | no | Any text |

**Responses**:

| Condition | Status | Behavior |
|-----------|--------|----------|
| Valid data | `302 Found` | Create unit; redirect to `/admin?flash=unit-created` |
| Validation failure | `200 OK` | Re-render form with field-specific errors and preserved values |

**Slug Behavior**:
- Auto-generated from `name` via kebab-case conversion
- If slug conflicts with existing unit, auto-deduplicate by appending `-2`, `-3`, etc. (FR-002)

---

## GET /admin/unit/[id]

Renders the unit edit form, pre-populated with the unit's current values.

**Auth**: Valid session required

**Path Parameters**:
- `id`: Integer unit ID

**Responses**:

| Condition | Status | Behavior |
|-----------|--------|----------|
| Unit exists | `200 OK` | Render edit form pre-populated with unit data |
| Unit not found | `404 Not Found` | Render not-found message or redirect to `/admin` |

**Form Contract**: Same fields as the create form, plus:

| Element | Type | Name | Constraints |
|---------|------|------|-------------|
| Slug | `<input type="text">` | `slug` | Required, kebab-case format |

All fields are pre-populated with the unit's current values (FR-012).

**Delete Action** (separate form on the same page):

| Element | Type | Name | Value |
|---------|------|------|-------|
| Hidden action | `<input type="hidden">` | `_action` | `delete` |
| Delete button | `<button type="submit">` | — | `onclick="return confirm('...')"` |

---

## POST /admin/unit/[id]

Processes the unit edit form or delete action. The `_action` field determines which operation to perform.

**Auth**: Valid session required

**Path Parameters**:
- `id`: Integer unit ID

### Edit (no `_action` field or `_action` !== `delete`)

**Request**: `Content-Type: application/x-www-form-urlencoded`

Same fields as POST /admin/unit/new, plus `slug`.

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| `slug` | string | yes | Non-empty, kebab-case, unique (excluding current unit) |

**Responses**:

| Condition | Status | Behavior |
|-----------|--------|----------|
| Valid data | `302 Found` | Update unit; redirect to `/admin?flash=unit-updated` |
| Validation failure | `200 OK` | Re-render form with errors and preserved values |
| Slug conflict | `200 OK` | Re-render form with slug uniqueness error |
| Unit not found | `404 Not Found` | Render not-found message |

### Delete (`_action` === `delete`)

**Request**: `Content-Type: application/x-www-form-urlencoded`

| Field | Type | Required |
|-------|------|----------|
| `_action` | string | yes (value: `delete`) |

**Responses**:

| Condition | Status | Behavior |
|-----------|--------|----------|
| Unit exists | `302 Found` | Delete unit; redirect to `/admin?flash=unit-deleted` |
| Unit not found | `404 Not Found` | Render not-found message or redirect to `/admin` |

---

## Astro.locals Extension

No changes to the existing `Astro.locals` shape. The admin middleware already provides `locals.admin` with `id` and `username`. Unit pages use the same authenticated context.
