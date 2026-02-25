# Research: Home Unit Index

**Feature**: 004-home-unit-index | **Date**: 2026-02-25

## R-001: First-Sentence Truncation Strategy

**Context**: FR-005 requires each unit card to display a "truncated preview of the unit's description (first sentence)." The spec clarifies "first sentence" in the acceptance scenarios. We need a reliable approach to extract the first sentence from arbitrary text.

**Decision**: Create a dedicated `truncateToFirstSentence(text: string): string` utility in `src/lib/`. The function splits on the first sentence-ending punctuation (`.`, `!`, `?`) followed by a space or end-of-string, returning the text up to and including that punctuation mark. If no sentence boundary is found, the full text is returned.

**Rationale**:
- A simple regex-based approach (`/^(.*?[.!?])(?:\s|$)/`) handles the common case reliably and is easy to test
- Returning the full text when no sentence boundary exists is a safe fallback — truncation is a "preview" affordance, not a hard requirement
- A standalone utility function is independently testable with Vitest, keeping the component logic minimal
- The function is pure (no side effects), so it aligns with Constitution I (clean code, single responsibility)

**Alternatives Considered**:
- **Inline logic in the component**: Violates clean code — mixes presentation with text processing. Harder to test.
- **Character-based truncation (e.g., first 100 chars + "…")**: The spec explicitly says "first sentence," not a character limit. This would not satisfy the acceptance criteria.
- **Natural language sentence boundary library**: Over-engineered for this use case. The data is author-written unit descriptions, not arbitrary prose with abbreviations like "Dr." or "U.S.A."

## R-002: UnitCard Component Design

**Context**: The spec requires individual cards per unit, each with its own stat display (clarification session). Each card must show: name (as link), characteristics table (M, T, Sv, W, LD, OC, conditionally Inv), and optional truncated description.

**Decision**: Create a new `UnitCard` Astro component that accepts a `UnitRow` prop. The card renders the unit name as an anchor linking to `/unit/{slug}`, composes the existing `UnitCharacteristicsTable` component for the stat grid, and conditionally renders a truncated description preview.

**Rationale**:
- Reusing `UnitCharacteristicsTable` avoids duplicating the stat display logic and styling — the same table structure is used on both the index and detail pages
- A dedicated `UnitCard` component follows Constitution II (BEM — one block per component) and I (one responsibility per function/component)
- The card is a presentational component with no data fetching, keeping it aligned with Constitution V (layered architecture — pages fetch, components render)
- Props use the existing `UnitRow` type from `UnitRepository.ts`, avoiding any new interfaces

**Alternatives Considered**:
- **Inline card markup directly in `index.astro`**: Would bloat the page file and make styling harder. A separate component is cleaner and testable.
- **New stat display format different from UnitCharacteristicsTable**: Would create inconsistency between the index and detail pages. Reuse ensures the same visual language.
- **Generic "Card" component with slots**: Over-abstracted for a single use case. A purpose-built `UnitCard` is simpler and more descriptive.

## R-003: Breadcrumb Hierarchy Simplification

**Context**: The unit detail page (`[slug].astro`) currently renders a 3-level breadcrumb: Home (`/`) > Units (`/units`) > [Unit Name]. The spec for 004 resolves the assumption from 003: the home page IS the unit index, so the "Units" intermediate link is unnecessary. FR-010 mandates `Home > [Unit Name]`.

**Decision**: Update `[slug].astro` to remove the "Units" breadcrumb item, reducing the breadcrumb to two items: `Home` (linking to `/`) and `[Unit Name]` (current page, no link). Update the corresponding breadcrumb e2e test in `unit-detail.spec.ts`.

**Rationale**:
- The spec explicitly resolves the 003 assumption: "the 'Home' link points to `/`" and the breadcrumb pattern is "Home > [Unit Name]"
- Having a "Units" link to `/units` (a route that doesn't exist) would be broken navigation
- Since the home page at `/` is now the unit index, linking Home to `/` provides the same back-to-list functionality
- The `Breadcrumb` component itself needs no changes — it already supports variable-length item arrays

**Alternatives Considered**:
- **Keep 3-level breadcrumb with "Units" linking to `/`**: Redundant — Home and Units would point to the same URL, creating confusion
- **Rename "Home" to "Units"**: The spec says the breadcrumb label is "Home" (FR-010), not "Units"

## R-004: Empty State Design

**Context**: FR-007 requires a "meaningful empty state message" when no units exist. US-4 specifies the page should not display an empty table or broken layout.

**Decision**: When `UnitRepository.getAll()` returns an empty array, render a centered message paragraph in the page (e.g., "No units available.") instead of the card grid. No special empty-state component is needed — a conditional in `index.astro` suffices.

**Rationale**:
- The empty state is a simple conditional in the page template, not complex enough to warrant its own component
- A plain text message avoids any visual artifacts (empty grids, orphaned headings, etc.)
- The page heading ("Units") should still display in the empty state to communicate the page's purpose (FR-011)
- Keeping empty state logic in the page (not the component) aligns with the page being the data-fetching layer

**Alternatives Considered**:
- **Dedicated EmptyState component**: Would be one component used in one place with one line of text. Over-engineered.
- **Hide the heading in empty state**: The spec says the page MUST display "Units" or equivalent heading (FR-011). This is unconditional.

## R-005: Home Page BEM and CSS Structure

**Context**: The home page needs styling for the page-level layout (heading, card grid) and the new UnitCard component needs its own CSS file per Constitution II.

**Decision**: The home page (`index.astro`) uses a `<style>` block with a BEM block `unit-index` for page-level elements: heading (`unit-index__heading`), card list (`unit-index__list`), and empty state message (`unit-index__empty`). The `UnitCard` component has a separate `UnitCard.css` with BEM block `unit-card`.

**Rationale**:
- Astro pages can use `<style>` blocks scoped to the page, which is the established pattern in the project (see `[slug].astro`)
- The card grid layout uses CSS on the page's list element, while individual card appearance is owned by `UnitCard.css`
- Separation keeps the BEM contract clean: `unit-index` owns layout, `unit-card` owns card appearance

**Alternatives Considered**:
- **A separate `UnitIndex.css` file imported in the page**: The existing pattern (unit detail page) uses inline `<style>` for page-specific styles. Consistency favors the same approach.
- **CSS Grid for card layout**: Flexbox wrap is simpler for a single-column card list that stacks vertically. Grid would be appropriate if cards needed a multi-column masonry layout, which isn't specified.
