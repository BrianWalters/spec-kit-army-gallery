# Research: Unit Detail Page

**Feature**: 003-unit-detail-page | **Date**: 2026-02-25

## R-001: Admin Table "View" Link Placement

**Context**: FR-011 requires the admin dashboard unit table to include a link to each unit's public detail page alongside the existing edit link. The current `UnitTable` component renders each unit name as a single link to the edit page (`/admin/unit/{id}`). We need to add a second link without breaking the existing edit navigation.

**Decision**: Add a second column to the unit table with a "View" link pointing to `/unit/{slug}`. The unit name remains a link to the edit page. The new column appears after the Name column.

**Rationale**:
- Keeping the name as the edit link preserves the existing admin workflow (click name → edit)
- A separate "View" column with a dedicated link makes the two actions visually distinct and reduces accidental clicks
- Using the unit's `slug` for the public URL (not `id`) matches the front-end routing at `/unit/[slug]`
- The `UnitRow` type already includes `slug`, so no data model changes are needed
- A dedicated column is clearer than combining two links in one cell (e.g., "Edit | View" text links) — it labels the action via the column header

**Alternatives Considered**:
- **Inline dual links in the Name cell** (e.g., "Space Marine [Edit] [View]"): Clutters the cell and reduces scannability. Two columns are cleaner.
- **Icon-only view link**: Accessible but less discoverable for first-time admin users. A text link is clearer with no design system icons established yet.
- **Open in new tab**: Could use `target="_blank"` to keep the admin context open. However, this is a UX preference decision that can be left to implementation without mandating it in the plan. Default same-tab navigation is simpler.

## R-002: BEM Naming for New Table Elements

**Context**: The `UnitTable` component uses the BEM block `unit-table`. Adding a "View" column requires new BEM elements for the header and cell link.

**Decision**: Add `unit-table__view-link` as the BEM element for the front-end link in the view column. Reuse the existing `unit-table__header` and `unit-table__cell` elements for the new column's `<th>` and `<td>`.

**Rationale**:
- The new link has a distinct purpose from `unit-table__link` (which navigates to the edit page), so a separate element name avoids ambiguity
- Column headers and cells reuse existing elements since they share the same styling
- Consistent with Constitution II — all styles remain within the single `unit-table` BEM block in `UnitTable.css`

**Alternatives Considered**:
- **Rename existing `unit-table__link` to `unit-table__edit-link`**: Would be more symmetrical but changes existing class names, creating churn with no functional benefit
- **Generic `unit-table__action` element**: Over-generalizes when we only have two specific actions

## R-003: E2E Test Strategy for Admin-to-Frontend Link

**Context**: The existing `unit-detail.spec.ts` tests cover the public detail page. The existing `unit-crud.spec.ts` tests cover the admin CRUD flow. The new "View" link on the admin table needs test coverage.

**Decision**: Add tests to `unit-detail.spec.ts` that verify the admin dashboard includes a "View" link for each unit and that clicking it navigates to the correct public detail page. These tests need admin authentication (cookie setup) since the admin dashboard is auth-protected.

**Rationale**:
- Grouping these tests with unit detail tests (rather than unit CRUD tests) keeps the test scope aligned with the feature spec — 003 is about the detail page and its discoverability
- The admin dashboard link is a navigation path TO the detail page, so it logically belongs with detail page tests
- Authentication setup for admin tests is already established in the `unit-crud.spec.ts` pattern and can be reused

**Alternatives Considered**:
- **Add to `unit-crud.spec.ts`**: The link is on the admin table, so it could belong there. However, the link serves the detail page feature (003), not the CRUD feature (002). Keeping it in the detail test file maintains feature traceability.
- **Separate test file**: A new `admin-view-link.spec.ts` would be overkill for 2-3 test cases
