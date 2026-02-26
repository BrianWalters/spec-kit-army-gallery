# Research: Unit Search

**Feature**: 005-unit-search | **Date**: 2026-02-26

## R-001: Case-Insensitive Text Search with Drizzle ORM on SQLite

**Context**: FR-003 and FR-004 require case-insensitive text matching on unit name and description. The project uses Drizzle ORM with better-sqlite3. We need a reliable approach that works within the existing stack.

**Decision**: Use Drizzle ORM's `like()` function from `drizzle-orm` to perform `LIKE '%term%'` queries on the `name` and `description` columns. SQLite's `LIKE` operator is case-insensitive for ASCII characters by default.

**Rationale**:
- SQLite's built-in `LIKE` is case-insensitive for ASCII A-Z (the default unless `PRAGMA case_sensitive_like` is set), which covers all unit names and descriptions in this application
- Drizzle ORM provides a `like()` function that generates the correct SQL: `like(units.name, '%term%')`
- Partial word matches are naturally supported (e.g., "mar" matches "Space Marines") since `%` wildcards surround the term
- No additional extensions, collations, or configuration are needed
- The approach matches the spec assumption: "simple text containment match"

**Alternatives Considered**:
- **SQLite FTS5 (Full-Text Search)**: Provides ranking and tokenization but is significant overhead for this use case. The spec explicitly states "full-text search ranking or relevance scoring is out of scope." Dozens to low hundreds of units makes LIKE perfectly adequate.
- **`LOWER()` wrapping with `like()`**: Unnecessary because SQLite's `LIKE` is already case-insensitive for ASCII. Adding `LOWER()` would be redundant.
- **Application-level filtering (fetch all, filter in TypeScript)**: Would work at this scale but bypasses the database unnecessarily. Using SQL keeps the query declarative and the repository method clean.

## R-002: Search Result Ordering Strategy

**Context**: FR-006 requires "name-matching units first, followed by description-only-matching units, alphabetical by name within each group." This is a two-tier sort: relevance group, then alphabetical.

**Decision**: Use a SQL `CASE` expression in the `ORDER BY` clause via Drizzle's `sql` template tag. Units whose name matches the search term get sort priority 0; units matching only on description get priority 1. Within each priority group, sort alphabetically by name.

```typescript
.orderBy(
  sql`CASE WHEN ${units.name} LIKE ${pattern} THEN 0 ELSE 1 END`,
  asc(units.name)
)
```

**Rationale**:
- The two-tier ordering maps directly to a single SQL query with a computed sort column — no post-processing in application code
- The `CASE` expression is standard SQL supported by SQLite
- Drizzle's `sql` template tag allows embedding the expression while keeping parameter binding safe
- Results come back in the correct order from the database, ready for rendering

**Alternatives Considered**:
- **Two separate queries (name matches, then description-only matches)**: Would require deduplication logic and manual concatenation in TypeScript. A single query with `CASE` ordering is cleaner and eliminates duplicate risk at the SQL level.
- **Application-level sorting**: Fetch unordered results and sort in TypeScript. Works but moves query logic out of the repository, making it harder to test in isolation and violating the spirit of Constitution V (layered architecture — the repository owns data access patterns).

## R-003: Deduplication of Search Results

**Context**: FR-005 requires no duplicate entries when a unit matches on both name and description. We need to ensure the query naturally produces distinct results.

**Decision**: Use a single `WHERE` clause with `OR` (`name LIKE pattern OR description LIKE pattern`). Since we query from a single table (`units`) with no joins, each row appears at most once — deduplication is inherent to the query structure.

**Rationale**:
- A single-table `SELECT ... WHERE name LIKE x OR description LIKE x` cannot produce duplicates
- No `DISTINCT`, `GROUP BY`, or application-level deduplication is needed
- The `CASE` expression in `ORDER BY` correctly classifies a unit that matches both name and description as a "name match" (priority 0), which is the desired behavior

**Alternatives Considered**:
- **UNION of two queries (name matches UNION description matches)**: Would require `UNION` (not `UNION ALL`) to deduplicate but makes the query more complex and harder to express in Drizzle's query builder. The single `OR` approach is simpler.

## R-004: SearchForm Component Design

**Context**: FR-001 requires a search form on the home page, and FR-012 requires the same form on the search results page with the current query pre-filled. The form should be a standard HTML form with GET method.

**Decision**: Create a reusable `SearchForm` Astro component that accepts an optional `query` prop (string, defaults to empty). The component renders a `<form>` with `method="get"` and `action="/search"`, containing a text `<input>` named `q` (pre-filled with the `query` prop when provided) and a submit `<button>`. The form element includes a `role="search"` attribute for accessibility.

**Rationale**:
- A standard HTML form with `method="get"` produces a shareable URL (`/search?q=term`) meeting FR-015 with zero JavaScript
- The `query` prop allows the same component to serve both the home page (empty) and results page (pre-filled), satisfying FR-012
- Using `role="search"` on the form provides semantic meaning for screen readers without requiring a `<search>` element (which may not be universally supported)
- The component follows Constitution IV (server-side first) — no client-side JavaScript needed
- The component follows Constitution II (BEM) — dedicated `SearchForm.css` with `search-form` block

**Alternatives Considered**:
- **Inline form markup in both pages**: Duplicates HTML and styling. A shared component is DRY and easier to maintain.
- **Client-side JavaScript for instant search/autocomplete**: Violates Constitution IV (server-side first). The spec describes a standard form submit workflow with no mention of live filtering or autocomplete.
- **`<search>` HTML element**: The semantic `<search>` element is newer and has broad support, but `role="search"` on `<form>` is the more established accessible pattern. Either works; `role="search"` is safer for compatibility.

## R-005: Empty and Invalid Query Handling

**Context**: Edge cases from the spec: empty/whitespace-only queries should prompt the visitor to enter a search term. Direct navigation to `/search` without a `q` parameter should behave the same way.

**Decision**: In `search.astro`, read the `q` query parameter from `Astro.url.searchParams`. If `q` is missing, empty, or whitespace-only (after trimming), display a prompt message instead of search results. The repository `search()` method is not called for empty queries.

**Rationale**:
- Handling at the page level (before calling the repository) avoids sending empty queries to the database
- Trimming whitespace matches user expectation — a query of `"   "` is treated as empty
- The page handles both "no `q` parameter" and "blank `q` parameter" identically, which is the simplest user experience
- No server-side redirect or error response is needed — a 200 with a helpful message is the spec-prescribed behavior

**Alternatives Considered**:
- **Redirect empty queries back to home page**: Not specified in the spec. The spec says "displays the search results page with a message prompting the visitor to enter a search term." The results page should still render.
- **Repository-level empty check**: The repository could return an empty array for empty terms, but the page still needs to distinguish "no results for a real query" from "no query provided" for messaging. Page-level handling is clearer.

## R-006: LIKE Pattern Special Characters

**Context**: The edge case spec mentions "special characters (e.g., quotes, angle brackets)" should be handled safely and searched literally.

**Decision**: Use Drizzle ORM's parameterized `like()` function, which binds the search pattern as a parameter. This prevents SQL injection. For the LIKE wildcards `%` and `_` that appear in user input, SQLite treats them as special in LIKE patterns even when parameterized. However, in practice, users searching for `%` or `_` as part of unit names is extremely unlikely in a wargaming context. We accept the minor behavioral difference as acceptable for this domain.

**Rationale**:
- Parameterized queries via Drizzle prevent SQL injection for all character types
- Quotes, angle brackets, and other HTML/JS-significant characters are safely handled because they pass through as SQL parameters (no template string concatenation)
- The `%` and `_` LIKE-special characters are an accepted edge case — unit names and descriptions in a wargaming app will not contain these characters
- Adding `ESCAPE` clause handling would add complexity for a scenario that won't occur in practice

**Alternatives Considered**:
- **Escape `%` and `_` in user input**: Could use `LIKE ... ESCAPE '\'` and replace `%` → `\%`, `_` → `\_` in the search term. Adds complexity for a non-existent use case in this domain. Deferred unless a real need arises.

## R-007: Search Results Page Breadcrumb

**Context**: FR-016 through FR-020 require breadcrumb navigation on the search results page, consistent with the unit detail page. The breadcrumb should display "Home > Search results" and be present in all page states.

**Decision**: Reuse the existing `Breadcrumb` Astro component from 003-unit-detail-page. Define a static breadcrumb items array (`[{label: "Home", href: "/"}, {label: "Search results"}]`) in `search.astro` and render the `Breadcrumb` component above the `SearchForm`. The breadcrumb uses a fixed "Search results" label rather than including the dynamic search term.

**Rationale**:
- The existing `Breadcrumb` component already supports variable-length item arrays with linked and current-page items — no modification needed
- A static label ("Search results") keeps the breadcrumb concise and avoids awkward truncation with long query strings
- Positioning above the search form matches the unit detail page pattern (breadcrumb appears above the page heading/content)
- The breadcrumb is unconditional — it renders in all three page states (results found, no results, empty/missing query) per FR-019
- No new components, CSS files, or BEM blocks are introduced

**Alternatives Considered**:
- **Dynamic label with search term (e.g., "Search: marines")**: Could cause breadcrumb overflow with long queries and adds visual noise. The heading already shows the search term and count, making a dynamic breadcrumb label redundant.
- **New breadcrumb component variant**: The existing component handles this use case perfectly. Creating a variant would violate Constitution I (clean code — unnecessary abstraction).
- **Omit breadcrumb on empty query state**: FR-019 explicitly requires the breadcrumb in all states. Conditional rendering would add complexity and inconsistency.
