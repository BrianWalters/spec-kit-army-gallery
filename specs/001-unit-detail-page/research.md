# Research: Unit Detail Page

**Branch**: `001-unit-detail-page` | **Date**: 2026-02-25

## R-001: Public Layout Strategy

**Context**: The project currently has only `AdminLayout.astro` + `AdminLayout.css`. The unit detail page is public-facing and needs its own layout.

**Decision**: Create a new `PublicLayout.astro` + `PublicLayout.css` in `src/layouts/`.

**Rationale**: The admin layout centers content in a narrow container with no navigation chrome — it's purpose-built for authenticated admin forms. The public detail page needs a different structure: a wider content area, a breadcrumb region, and no auth gating. A separate layout keeps concerns clean and avoids polluting the admin layout with conditional logic.

**Alternatives considered**:
- *Reuse AdminLayout with conditional props*: Rejected because it would couple admin and public concerns and violate the "functions do one thing" principle (Constitution I).
- *No layout, inline everything in the page*: Rejected because it prevents reuse across future public pages.

## R-002: Breadcrumb Implementation

**Context**: The spec requires a breadcrumb on every unit detail page. The hierarchy is `Home > Units > [Unit Name]`. There is no Units listing page yet.

**Decision**: Create a reusable `Breadcrumb` Astro component that accepts an array of `{ label: string; href?: string }` items. The last item (current page) has no `href` and renders as plain text. The breadcrumb links to Home (`/`) and Units (`/units`). The `/units` route does not exist yet but the breadcrumb will link to it anticipating its future creation.

**Rationale**: A data-driven breadcrumb component is reusable for future pages without modification. Using a simple prop interface keeps the component pure and testable. Linking to `/units` even before the listing page exists is acceptable — the link will resolve to a 404 until that page is built, but it establishes the correct hierarchy from day one. The spec assumption states "A Units listing page may or may not exist; the breadcrumb link target will be determined during planning."

**Alternatives considered**:
- *Breadcrumb links only to Home, skipping Units*: Rejected because it breaks the semantic hierarchy and would need to change when the listing page is built.
- *Auto-generating breadcrumbs from URL path*: Rejected because URL segments don't always map to human-readable labels (e.g., `/unit/space-marine` would produce "unit" not "Units").

## R-003: 404 Handling for Non-Existent Slugs

**Context**: FR-008 requires a not-found response for invalid slugs. The existing admin pages use `return new Response("Not Found", { status: 404 })` as a plain-text response.

**Decision**: Return a `new Response("Not Found", { status: 404 })` from the `[slug].astro` page when `findBySlug()` returns `null`. This matches the existing project pattern in `src/pages/admin/unit/[id].astro`.

**Rationale**: Consistency with the existing codebase pattern. A custom 404 page can be added later as a separate feature if desired. The spec only requires "a not-found page or message indicating the unit does not exist" — a 404 status with text satisfies this.

**Alternatives considered**:
- *Create a custom 404.astro page*: Out of scope for this feature. Can be a follow-up.
- *Redirect to home page*: Rejected because it hides the error from the user, violating the spec requirement for "a clear message."

## R-004: Characteristics Table — Conditional Invulnerability Save Column

**Context**: FR-005 requires the Inv column to appear only when the unit has an invulnerability save value. The column must be entirely omitted (not shown with a dash).

**Decision**: Build a `UnitCharacteristicsTable` Astro component that accepts a `UnitRow` and conditionally renders the Inv `<th>` and `<td>` based on whether `invulnerabilitySave` is non-null.

**Rationale**: Server-side conditional rendering in Astro is straightforward — a simple `{unit.invulnerabilitySave !== null && ...}` expression handles it cleanly. No client-side JavaScript needed (Constitution IV).

**Alternatives considered**:
- *Always show Inv column with dash when absent*: Explicitly rejected by the clarification session answer.
- *Hide with CSS display:none*: Rejected because it still puts the column in the DOM and is semantically misleading.

## R-005: Page Title and Heading

**Context**: FR-002 requires the unit name as both the `<h1>` and the browser `<title>`.

**Decision**: The `PublicLayout` accepts a `title` prop (like `AdminLayout`). The `[slug].astro` page passes the unit name. The `<h1>` is rendered directly in the page template.

**Rationale**: This mirrors the existing `AdminLayout` pattern exactly. Keeping `<title>` in the layout and `<h1>` in the page content follows Astro conventions and keeps layout/page responsibilities clear.

## R-006: Component Decomposition for BEM Compliance

**Context**: Constitution II requires each CSS file to contain exactly one BEM block, and every Astro component must have a matching CSS file.

**Decision**: Create these new components, each with a matching CSS file:
1. `PublicLayout` — layout shell with `public-layout` BEM block
2. `Breadcrumb` — breadcrumb navigation with `breadcrumb` BEM block
3. `UnitCharacteristicsTable` — stats table with `unit-characteristics-table` BEM block

The `[slug].astro` page itself may use a `<style>` block for page-specific styles (using a `unit-detail` BEM block), consistent with how `[id].astro` uses inline `<style>`.

**Rationale**: Each component maps to exactly one BEM block. The decomposition follows the existing pattern where admin pages use inline styles and components have separate CSS files.

## R-007: No Design Tokens Yet

**Context**: The constitution requires design tokens as CSS custom properties at `:root`. The existing codebase has no `:root` custom properties — colors are hardcoded in each CSS file.

**Decision**: Follow the existing pattern and hardcode color values in the new CSS files. Do not introduce `:root` design tokens in this feature.

**Rationale**: Introducing design tokens would be a cross-cutting change affecting all existing CSS files. That's a separate refactoring concern, not part of this feature. The new components will use the same color palette as the admin components for visual consistency.
