# Route Contracts: Unit Detail Page

**Feature**: 003-unit-detail-page | **Date**: 2026-02-25

## Overview

This feature adds one public route (`GET /unit/[slug]`) and updates the admin dashboard's unit table to include a "View" link to each unit's public page.

---

## GET /unit/[slug]

Public-facing unit detail page. Displays a unit's name, characteristics table, optional description, and breadcrumb navigation.

**Auth**: None required (public page, FR-009)

**Path Parameters**:
- `slug`: The unit's unique slug (kebab-case string)

**Responses**:

| Condition | Status | Behavior |
|-----------|--------|----------|
| Unit exists | `200 OK` | Render detail page with unit data |
| Unit not found | `404 Not Found` | Return a 404 response |

**Page Structure**:

| Element | Source | Behavior |
|---------|--------|----------|
| Browser title | `unit.name` | Set via `PublicLayout` `title` prop |
| Breadcrumb | Static hierarchy | Home (`/`) > Units (`/units`) > `unit.name` (current, no link) |
| Heading (h1) | `unit.name` | Displayed as page heading |
| Characteristics table | `UnitCharacteristicsTable` component | See table contract below |
| Description | `unit.description` | Displayed when non-null; section omitted when null |

**Characteristics Table Contract**:

| Header | Field | Always Shown |
|--------|-------|-------------|
| M | `movement` | Yes |
| T | `toughness` | Yes |
| Sv | `save` | Yes |
| W | `wounds` | Yes |
| LD | `leadership` | Yes |
| OC | `objectiveControl` | Yes |
| Inv | `invulnerabilitySave` | Only when value is non-null |

**Breadcrumb Items**:

| Position | Label | href | Notes |
|----------|-------|------|-------|
| 1 | Home | `/` | Link |
| 2 | Units | `/units` | Link (target page may not exist yet) |
| 3 | `unit.name` | — | Current page (plain text, `aria-current="page"`) |

---

## GET /admin (updated)

The admin dashboard's unit table gains a "View" column. No changes to the page route itself — the update is in the `UnitTable` component.

**Auth**: Valid session required (existing middleware)

**Updated Unit Table Contract**:

| Column | Content |
|--------|---------|
| Name | Unit name, rendered as a link to `/admin/unit/{id}` (existing) |
| View | Link to `/unit/{slug}` (new, FR-011) |

The "View" link uses the unit's `slug` field to construct the public URL. The `UnitRow` type already includes `slug` from `getAll()`.
