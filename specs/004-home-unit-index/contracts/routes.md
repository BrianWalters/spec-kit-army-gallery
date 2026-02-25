# Route Contracts: Home Unit Index

**Feature**: 004-home-unit-index | **Date**: 2026-02-25

## Overview

This feature replaces the placeholder home page with a unit index at `GET /`. It also updates the unit detail page breadcrumb to reflect the simplified navigation hierarchy.

---

## GET / (updated)

Public-facing home page serving as the unit index. Displays all units as individual cards with characteristics and optional description previews.

**Auth**: None required (public page, FR-008)

**Responses**:

| Condition | Status | Behavior |
|-----------|--------|----------|
| One or more units exist | `200 OK` | Render unit index with card for each unit |
| No units exist | `200 OK` | Render page with heading and empty state message |

**Page Structure**:

| Element | Source | Behavior |
|---------|--------|----------|
| Browser title | Static: "Units" | Set via `PublicLayout` `title` prop |
| Heading (h1) | Static: "Units" | Always displayed, even in empty state (FR-011) |
| Card list | `UnitRepository.getAll()` | One `UnitCard` per unit, alphabetical by name (FR-006) |
| Empty state | Conditional | Displayed when no units; card list hidden (FR-007) |

**Unit Card Contract**:

| Element | Source | Behavior |
|---------|--------|----------|
| Unit name link | `unit.name`, `unit.slug` | Renders as `<a href="/unit/{slug}">{name}</a>` (FR-002) |
| Characteristics table | `UnitCharacteristicsTable` | See table contract below |
| Description preview | `unit.description` | First sentence shown when non-null; omitted when null (FR-005) |

**Characteristics Table Contract** (reused from 003):

| Header | Field | Always Shown |
|--------|-------|-------------|
| M | `movement` | Yes |
| T | `toughness` | Yes |
| Sv | `save` | Yes |
| W | `wounds` | Yes |
| LD | `leadership` | Yes |
| OC | `objectiveControl` | Yes |
| Inv | `invulnerabilitySave` | Only when value is non-null (FR-004) |

---

## GET /unit/[slug] (updated)

The unit detail page breadcrumb is simplified to resolve the 003 assumption about the breadcrumb target.

**Auth**: None required (unchanged)

**Breadcrumb Change**:

| Version | Breadcrumb |
|---------|------------|
| Before (003) | Home (`/`) > Units (`/units`) > `unit.name` |
| After (004) | Home (`/`) > `unit.name` |

**Updated Breadcrumb Items**:

| Position | Label | href | Notes |
|----------|-------|------|-------|
| 1 | Home | `/` | Link to unit index |
| 2 | `unit.name` | — | Current page (plain text, `aria-current="page"`) |

The intermediate "Units" item is removed because the home page (`/`) now serves as the unit index. There is no separate `/units` route.

All other page behavior remains unchanged from the 003 contract.
