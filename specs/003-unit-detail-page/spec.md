# Feature Specification: Unit Detail Page

**Feature Branch**: `001-unit-detail-page`  
**Created**: February 25, 2026  
**Status**: Draft  
**Input**: User description: "Create a detail page for a unit. The detail page should have the route /unit/[slug]. The detail page should include the Unit name as the h1 and title of the page. It should also contain a table showing that units characteristics. Each attribute in the table should use the following for table headers Movement: M Toughness: T Save: Sv Wounds: W Leadership: LD Objective Control: OC The detail pages should always include a breadcrumb."  
**Updated**: February 25, 2026 — "The unit list on the admin dashboard should include a link to the front-end for each unit in the table."

## Clarifications

### Session 2026-02-25

- Q: Should the invulnerability save column always appear (with a dash when absent) or only when the unit has a value? → A: Only show the column when the unit has an invulnerability save value.
- Q: Should the unit's description be displayed on the detail page? → A: Yes, display the description when present; omit it when absent.
- Q: What abbreviated header should the invulnerability save column use? → A: Inv

## User Scenarios & Testing

### User Story 1 - View Unit Characteristics (Priority: P1)

As a visitor, I want to view a unit's full characteristics on a dedicated detail page so that I can understand that unit's stats at a glance.

**Why this priority**: Displaying unit characteristics is the core purpose of the detail page. Without this, the page provides no value.

**Independent Test**: Navigate to a unit's detail page by its slug URL, and verify the unit name is displayed as the page heading and browser title, and all characteristics are shown in a table with the correct abbreviated headers.

**Acceptance Scenarios**:

1. **Given** a unit exists in the system, **When** I navigate to `/unit/[slug]` using that unit's slug, **Then** I see the unit's name displayed as the page heading and as the browser tab title.
2. **Given** a unit exists in the system, **When** I view its detail page, **Then** I see a characteristics table with the following column headers: M, T, Sv, W, LD, OC — corresponding to Movement, Toughness, Save, Wounds, Leadership, and Objective Control — and the correct values for each.
3. **Given** a unit has an invulnerability save value, **When** I view its detail page, **Then** an additional column with the header "Inv" is displayed in the characteristics table with the correct value.
4. **Given** a unit does not have an invulnerability save value, **When** I view its detail page, **Then** the invulnerability save column is not shown in the characteristics table.
5. **Given** a unit has a description, **When** I view its detail page, **Then** the description text is displayed on the page.
6. **Given** a unit does not have a description, **When** I view its detail page, **Then** no description section is shown.

---

### User Story 2 - Navigate via Breadcrumb (Priority: P1)

As a visitor, I want to see a breadcrumb on the unit detail page so that I can understand where I am in the site hierarchy and navigate back to the parent page.

**Why this priority**: Breadcrumbs are a required element of every detail page per the feature description. They provide essential wayfinding context and navigation.

**Independent Test**: Navigate to a unit's detail page and verify the breadcrumb is visible, shows the correct hierarchy, and links are functional.

**Acceptance Scenarios**:

1. **Given** I am on a unit's detail page, **When** the page loads, **Then** I see a breadcrumb indicating the navigation path (e.g., Home > Units > [Unit Name]).
2. **Given** I am on a unit's detail page, **When** I click a parent link in the breadcrumb, **Then** I am navigated to the corresponding parent page.
3. **Given** the current unit's name is the last item in the breadcrumb, **When** I view the breadcrumb, **Then** the current page name is displayed as plain text (not a link).

---

### User Story 3 - Handle Non-Existent Unit (Priority: P2)

As a visitor, I want to see a clear message if I navigate to a unit slug that doesn't exist so that I understand the unit is not available.

**Why this priority**: Graceful error handling is important for user experience but secondary to the core display functionality.

**Independent Test**: Navigate to `/unit/non-existent-slug` and verify the system responds with a not-found indication.

**Acceptance Scenarios**:

1. **Given** no unit exists with the provided slug, **When** I navigate to `/unit/[non-existent-slug]`, **Then** I see a not-found page or message indicating the unit does not exist.

---

### User Story 4 - Link to Front-End from Admin Dashboard (Priority: P2)

As an administrator, I want to see a link to each unit's public detail page in the admin dashboard unit table so that I can quickly preview how a unit appears on the front-end without manually constructing the URL.

**Why this priority**: This enhances the admin workflow by bridging the admin dashboard and the public-facing detail pages. It depends on the detail page existing (Stories 1-2) and is a convenience feature rather than core functionality.

**Independent Test**: Navigate to the admin dashboard, verify each unit row in the table includes a link to its front-end detail page, and confirm clicking the link opens the correct unit detail page.

**Acceptance Scenarios**:

1. **Given** one or more units exist in the system, **When** I view the unit table on the admin dashboard, **Then** each unit row includes a link to that unit's public detail page at `/unit/[slug]`.
2. **Given** I see the unit table on the admin dashboard, **When** I click the front-end link for a unit, **Then** I am navigated to that unit's public detail page.

---

### Edge Cases

- What happens when the unit slug contains special characters or URL-encoded values?
- How does the page behave when a unit has a very long name that might overflow the heading or breadcrumb?
- What happens if a unit's slug changes after a link to its old slug was shared or bookmarked? (The system returns a not-found response; redirects are out of scope.)

## Requirements

### Functional Requirements

- **FR-001**: System MUST provide a publicly accessible detail page for each unit at the route `/unit/[slug]`, where `[slug]` is the unit's unique slug.
- **FR-002**: System MUST display the unit's name as both the page heading (h1) and the browser page title.
- **FR-003**: System MUST display a characteristics table containing the unit's stats with the following abbreviated column headers: M (Movement), T (Toughness), Sv (Save), W (Wounds), LD (Leadership), OC (Objective Control).
- **FR-004**: System MUST display the correct numeric value for each characteristic beneath its corresponding header.
- **FR-005**: System MUST display the invulnerability save column (header: "Inv") in the characteristics table only when the unit has an invulnerability save value. When the unit does not have one, the column MUST be omitted entirely.
- **FR-006**: System MUST display a breadcrumb on every unit detail page showing the navigation hierarchy.
- **FR-007**: Breadcrumb links MUST navigate to the correct parent pages when clicked. The current page (unit name) MUST be displayed as non-linked text.
- **FR-008**: System MUST return a not-found response when a visitor navigates to a slug that does not correspond to any existing unit.
- **FR-009**: The unit detail page MUST be accessible without authentication (public page).
- **FR-010**: System MUST display the unit's description on the detail page when a description is present. When the unit has no description, the description section MUST be omitted.
- **FR-011**: The admin dashboard unit table MUST include a link to each unit's public detail page (`/unit/[slug]`) alongside the existing edit link.

### Key Entities

- **Unit**: Represents a game unit with combat statistics. Attributes relevant to this feature:
  - **Name** (text, required) — displayed as the page heading and title
  - **Slug** (text, required, unique) — used as the URL identifier for the detail page
  - **Movement** (integer, required) — displayed under header "M"
  - **Toughness** (integer, required) — displayed under header "T"
  - **Save** (integer, required) — displayed under header "Sv"
  - **Wounds** (integer, required) — displayed under header "W"
  - **Leadership** (integer, required) — displayed under header "LD"
  - **Objective Control** (integer, required) — displayed under header "OC"
  - **Invulnerability Save** (integer, optional) — displayed under header "Inv" when present
  - **Description** (text, optional) — displayed on the detail page when present; omitted when absent

## Success Criteria

### Measurable Outcomes

- **SC-001**: Visitors can view any unit's complete characteristics within 2 seconds of navigating to its detail page.
- **SC-002**: 100% of unit detail pages display the correct unit name in both the page heading and browser title.
- **SC-003**: 100% of unit characteristics are accurately displayed in the table with the correct abbreviated headers (M, T, Sv, W, LD, OC).
- **SC-004**: Every unit detail page displays a functional breadcrumb with working navigation links to parent pages.
- **SC-005**: Navigation to a non-existent unit slug results in a clear not-found indication 100% of the time.
- **SC-006**: Unit detail pages are accessible without requiring authentication.
- **SC-007**: Administrators can navigate from the admin dashboard to any unit's public detail page in under 5 seconds.

## Assumptions

- The unit data model already exists in the system with all necessary attributes (name, slug, movement, toughness, save, wounds, leadership, objective control, invulnerability save).
- Units are created and managed through the existing admin CRUD functionality (002-unit-crud). This feature only reads unit data.
- The breadcrumb hierarchy follows the pattern: Home > Units > [Unit Name]. A "Units" listing page may or may not exist; the breadcrumb link target will be determined during planning.
- The detail page is read-only and public-facing. There are no edit or delete actions on this page.
- The slug used in the URL is the same slug stored in the unit record — no transformation is needed.
- The characteristics table displays values as provided (integers) without units or suffixes (e.g., "6" not "6 inches").
- The admin dashboard unit table is defined in 002-unit-crud (FR-009). This feature extends that table with an additional front-end link column/action, without modifying the existing edit link behavior.
