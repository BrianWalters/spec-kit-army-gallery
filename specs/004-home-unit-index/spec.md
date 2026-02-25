# Feature Specification: Home Unit Index

**Feature Branch**: `004-home-unit-index`  
**Created**: February 25, 2026  
**Status**: Draft  
**Input**: User description: "Home page is an index page for all units."
**Updated**: February 25, 2026 — "The breadcrumb on the detail pages should go back to the index page."

## Clarifications

### Session 2026-02-25

- Q: Should units be displayed in a single shared table or as individual cards each with their own stat display? → A: Individual cards per unit, each with its own stat display.
- Q: Should each unit card on the index page display the unit's description? → A: Yes, show a truncated preview (first sentence) when the unit has a description.

## User Scenarios & Testing

### User Story 1 - Browse All Units (Priority: P1)

As a visitor, I want to see a list of all units on the home page so that I can discover available units and navigate to the one I'm interested in.

**Why this priority**: Displaying the complete list of units is the core purpose of the home page. Without it, visitors have no way to discover or access unit detail pages.

**Independent Test**: Navigate to the home page, verify all existing units are listed with their names, and confirm each unit links to its detail page.

**Acceptance Scenarios**:

1. **Given** one or more units exist in the system, **When** I navigate to the home page, **Then** I see a list of all units displaying each unit's name.
2. **Given** the home page displays a list of units, **When** I click on a unit, **Then** I am navigated to that unit's detail page at `/unit/[slug]`.
3. **Given** the home page displays a list of units, **When** I view the list, **Then** units are displayed in alphabetical order by name.

---

### User Story 2 - View Unit Summary Information (Priority: P1)

As a visitor, I want to see a brief summary of each unit's key characteristics on the home page so that I can compare units at a glance before selecting one.

**Why this priority**: Showing summary stats alongside unit names provides immediate value and helps visitors decide which unit to view in detail. Without this, the home page would be a plain list of names with little utility.

**Independent Test**: Navigate to the home page and verify each unit entry displays the unit's key characteristics in a scannable format.

**Acceptance Scenarios**:

1. **Given** one or more units exist in the system, **When** I view the home page, **Then** each unit is displayed as an individual card showing the unit's core characteristics: M, T, Sv, W, LD, and OC with their values.
2. **Given** a unit has an invulnerability save value, **When** I view that unit's card on the home page, **Then** the invulnerability save is also displayed with the header "Inv".
3. **Given** a unit does not have an invulnerability save value, **When** I view that unit's card on the home page, **Then** no invulnerability save information is shown on that card.
4. **Given** a unit has a description, **When** I view that unit's card on the home page, **Then** a truncated preview of the description is displayed (first sentence).
5. **Given** a unit does not have a description, **When** I view that unit's card on the home page, **Then** no description text is shown on that card.

---

### User Story 3 - Navigate Back from Detail Page via Breadcrumb (Priority: P1)

As a visitor viewing a unit's detail page, I want the breadcrumb "Home" link to take me back to the unit index page so that I can return to the full list and browse other units.

**Why this priority**: The breadcrumb is a required navigation element on every detail page (003-unit-detail-page). Without a valid target, the "Home" breadcrumb link is non-functional. This story resolves that dependency and completes the navigation loop between the index and detail pages.

**Independent Test**: Navigate to a unit's detail page, click the "Home" link in the breadcrumb, and verify it navigates to the home page at `/` showing the unit index.

**Acceptance Scenarios**:

1. **Given** I am on a unit's detail page, **When** I click the "Home" link in the breadcrumb, **Then** I am navigated to the home page at `/` and see the full unit index.
2. **Given** I am on a unit's detail page, **When** I view the breadcrumb, **Then** the breadcrumb displays the path: Home > [Unit Name], where "Home" links to `/` and the unit name is displayed as plain text.

---

### User Story 4 - View Empty State (Priority: P2)

As a visitor, I want to see a clear message when no units exist so that I understand the system is working but no content is available yet.

**Why this priority**: Graceful handling of an empty state prevents confusion and provides a better user experience, but it is secondary to the core listing functionality.

**Independent Test**: Navigate to the home page when no units exist in the system and verify an appropriate empty state message is displayed.

**Acceptance Scenarios**:

1. **Given** no units exist in the system, **When** I navigate to the home page, **Then** I see a message indicating that no units are available.
2. **Given** no units exist in the system, **When** I view the empty state, **Then** the page does not display an empty table or broken layout.

---

### Edge Cases

- What happens when a very large number of units exist (e.g., hundreds)? The system displays all units; pagination is out of scope for this feature.
- What happens when a unit has a very long name that might overflow the list layout?
- How does the page behave when a unit is created or deleted while a visitor is viewing the home page? The visitor sees the updated list on their next page load.

## Requirements

### Functional Requirements

- **FR-001**: System MUST display all units on the home page at the root route (`/`), with each unit rendered as an individual card.
- **FR-002**: Each unit entry MUST display the unit's name as a link to its detail page (`/unit/[slug]`).
- **FR-003**: Each unit card MUST display the unit's core characteristics with abbreviated headers: M (Movement), T (Toughness), Sv (Save), W (Wounds), LD (Leadership), OC (Objective Control).
- **FR-004**: Each unit card MUST display the invulnerability save (header: "Inv") only when the unit has an invulnerability save value. When absent, the invulnerability save MUST be omitted from that card.
- **FR-005**: Each unit card MUST display a truncated preview of the unit's description (first sentence) when a description is present. When the unit has no description, no description text MUST be shown on the card.
- **FR-006**: Units MUST be displayed in alphabetical order by name.
- **FR-007**: System MUST display a meaningful empty state message when no units exist in the system.
- **FR-008**: The home page MUST be accessible without authentication (public page).
- **FR-009**: The home page at `/` MUST serve as the navigation target for the "Home" breadcrumb link on unit detail pages (003-unit-detail-page).
- **FR-010**: The breadcrumb on unit detail pages MUST follow the pattern: Home > [Unit Name], where "Home" links to `/` and the unit name is displayed as non-linked text representing the current page.
- **FR-011**: The page MUST display "Units" or an equivalent heading as the page title to clearly communicate the purpose of the page.

### Key Entities

- **Unit**: Represents a game unit with combat statistics. Attributes relevant to this feature:
  - **Name** (text, required) — displayed as the unit's label in the list, linking to its detail page
  - **Slug** (text, required, unique) — used to construct the link to the unit's detail page
  - **Movement** (integer, required) — displayed under header "M"
  - **Toughness** (integer, required) — displayed under header "T"
  - **Save** (integer, required) — displayed under header "Sv"
  - **Wounds** (integer, required) — displayed under header "W"
  - **Leadership** (integer, required) — displayed under header "LD"
  - **Objective Control** (integer, required) — displayed under header "OC"
  - **Invulnerability Save** (integer, optional) — displayed under header "Inv" when present
  - **Description** (text, optional) — first sentence displayed as a truncated preview on the card when present; omitted when absent

## Success Criteria

### Measurable Outcomes

- **SC-001**: Visitors can view the full list of units within 2 seconds of navigating to the home page.
- **SC-002**: 100% of units in the system are displayed on the home page with correct names and characteristics.
- **SC-003**: Visitors can navigate from the home page to any unit's detail page in a single click.
- **SC-004**: 100% of unit entries on the home page link to the correct unit detail page.
- **SC-005**: The home page displays an appropriate empty state message when no units exist.
- **SC-006**: The home page is accessible without requiring authentication.
- **SC-007**: Visitors can navigate from any unit detail page back to the home page in a single click via the breadcrumb.

## Assumptions

- The unit data model already exists in the system with all necessary attributes, as defined in 002-unit-crud.
- Units are created and managed through the existing admin CRUD functionality (002-unit-crud). This feature only reads unit data.
- The home page is the root route (`/`) of the application and replaces any existing placeholder or default home page.
- No search, filtering, or pagination is included in this feature. All units are displayed on a single page.
- The home page is read-only and public-facing. There are no admin actions available on this page.
- The sort order is alphabetical by unit name (ascending, case-insensitive).
- This page fulfills the "Home" breadcrumb target defined by 003-unit-detail-page. The breadcrumb hierarchy is simplified to Home > [Unit Name] because the home page itself is the unit index — there is no separate "Units" intermediate page.
- The 003-unit-detail-page assumption about the breadcrumb link target ("A 'Units' listing page may or may not exist; the breadcrumb link target will be determined during planning") is resolved by this feature: the "Home" link points to `/`.
