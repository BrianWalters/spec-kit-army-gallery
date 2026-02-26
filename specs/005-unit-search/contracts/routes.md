# Route Contracts: Unit Search

**Feature**: 005-unit-search | **Date**: 2026-02-26

## Routes Overview

| Route | Method | Description | Changed for US5? |
|-------|--------|-------------|------------------|
| `/` | GET | Home page — displays unit listing with search form | No |
| `/search` | GET | Search results page — displays matching units with breadcrumb | **Yes** |
| `/unit/[slug]` | GET | Unit detail page — existing, unchanged | No |

---

## GET `/` (Home Page)

**File**: `src/pages/index.astro`
**Status**: Existing — no changes for US5

### Page Structure

```
PublicLayout
├── h1 "Units"
├── SearchForm (query: empty)
└── div.unit-index__list
    └── UnitCard (for each unit)
```

### Behavior

- Displays all units via `UnitRepository.getAll()`, ordered alphabetically by name
- Includes `SearchForm` component between the heading and the unit list
- The `SearchForm` submits to `/search` via GET with the search term as query parameter `q`

---

## GET `/search` (Search Results Page)

**File**: `src/pages/search.astro`
**Status**: **Updated** — breadcrumb added above SearchForm (US5)

### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `q` | string | no | The search term. If missing, empty, or whitespace-only, the page displays a prompt message |

### Page Structure (updated for US5)

```
PublicLayout (title: contextual — see below)
├── div.search-results
│   ├── Breadcrumb (items: [{label: "Home", href: "/"}, {label: "Search results"}])
│   ├── SearchForm (query: trimmed q value)
│   └── (conditional content)
│       ├── CASE: hasQuery && results > 0
│       │   ├── h1 "{count} {result|results} for '{query}'"
│       │   └── div.search-results__list
│       │       └── UnitCard (for each result)
│       ├── CASE: hasQuery && results === 0
│       │   ├── h1 "0 results for '{query}'"
│       │   └── p.search-results__empty "No units matched your search. Try a different term."
│       └── CASE: !hasQuery
│           └── p.search-results__prompt "Enter a search term to find units."
```

### Title Logic

| State | Title |
|-------|-------|
| Query present | `Search results for '{query}'` |
| No query | `Search` |

### Breadcrumb (NEW — US5)

The `Breadcrumb` component is rendered unconditionally above the `SearchForm`:
- **First item**: "Home" — links to `/`
- **Second item**: "Search results" — plain text (current page, `aria-current="page"`)
- Uses the same `Breadcrumb` component as the unit detail page (`src/components/Breadcrumb/Breadcrumb.astro`)
- No dynamic content in the breadcrumb items (the heading handles showing the query and count)
- Present in all three page states: results found, no results, and empty/missing query

### Search Logic

1. Read `q` from `Astro.url.searchParams`
2. Trim whitespace; if result is empty, set `hasQuery = false`
3. If `hasQuery`, call `UnitRepository.search(query)` to get matching units
4. Render results via `UnitCard` components, or show the appropriate message

### Result Ordering

1. Units whose `name` matches the search pattern (sorted alphabetically by name)
2. Units whose `description` matches but `name` does not (sorted alphabetically by name)

Deduplication is inherent — a unit matching both name and description appears once in the name-match group.

### Accessibility

- `Breadcrumb`: `<nav aria-label="Breadcrumb">` with `<ol>` list; current page marked with `aria-current="page"`
- `SearchForm`: `<form role="search">` with `<input aria-label="Search units">`
- Page passes axe-core WCAG AA checks

---

## GET `/unit/[slug]` (Unit Detail Page)

**File**: `src/pages/unit/[slug].astro`
**Status**: Existing — no changes for this feature

Referenced here because the breadcrumb pattern on the unit detail page (`Home > {unit.name}`) is the model for the breadcrumb added to the search results page (`Home > Search results`).
