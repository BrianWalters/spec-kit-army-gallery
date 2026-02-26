# Feature Specification: Unit Search

**Feature Branch**: `005-unit-search`  
**Created**: February 26, 2026  
**Status**: Draft  
**Input**: User description: "Add a form with a search input to the index page with a submit button. This form should submit to a search results route using a GET request. The search results should show matching units based on a text search of that unit. Name and description should be searched. Search results should link to the detail page for that unit. Search results should show a small summary of the unit."

## Clarifications

### Session 2026-02-26

- Q: How should search results be ordered? → A: Name matches first, then description-only matches (basic relevance grouping), alphabetical by name within each group.
- Q: Where should the search form be placed on the home page relative to existing content? → A: Between the heading and the unit cards.
- Q: Should the search results page display the search term and result count? → A: Yes, display both the search term and result count (e.g., "3 results for 'marines'").

### Session 2026-02-26 (update)

- Update: The search results page needs breadcrumb navigation so users can return to the homepage, consistent with the breadcrumb already present on the unit detail page.

## User Scenarios & Testing

### User Story 1 - Search for Units from the Index Page (Priority: P1)

As a visitor on the home page, I want to enter a search term and submit the form so that I can find units that match what I'm looking for.

**Why this priority**: The search form on the index page is the entry point for the entire feature. Without it, visitors have no way to initiate a search.

**Independent Test**: Navigate to the home page, verify a search form is visible with a text input and submit button, enter a search term, submit the form, and verify navigation to the search results route with the search term in the URL.

**Acceptance Scenarios**:

1. **Given** I am on the home page, **When** the page loads, **Then** I see a search form containing a text input and a submit button, positioned between the page heading and the unit listing.
2. **Given** I am on the home page, **When** I type a search term into the input and click the submit button, **Then** I am navigated to the search results page with my search term included as a query parameter in the URL.
3. **Given** I am on the home page, **When** I submit the search form, **Then** the form submits as a GET request so the search results URL is shareable and bookmarkable.

---

### User Story 2 - View Matching Search Results (Priority: P1)

As a visitor, I want to see a list of units that match my search term so that I can find units relevant to my query.

**Why this priority**: Displaying matching results is the core value of the search feature. Without results, the search form serves no purpose.

**Independent Test**: Submit a search for a term that matches one or more unit names or descriptions, and verify only matching units are displayed on the results page.

**Acceptance Scenarios**:

1. **Given** units exist whose name contains my search term, **When** the search results page loads, **Then** those units are displayed in the results and the page shows a heading with the search term and result count.
2. **Given** units exist whose description contains my search term, **When** the search results page loads, **Then** those units are displayed in the results.
3. **Given** my search term matches units by both name and description, **When** the search results page loads, **Then** all matching units are displayed without duplicates.
4. **Given** multiple units match my search term, **When** the search results page loads, **Then** units whose name matches appear first, followed by units matching only on description, with alphabetical ordering by name within each group.
5. **Given** my search term is "Space" and a unit's name is "space marines", **When** the search results page loads, **Then** that unit appears in the results (search is case-insensitive).
6. **Given** my search term does not match any unit's name or description, **When** the search results page loads, **Then** I see a message indicating no results were found.

---

### User Story 3 - Browse Search Result Summaries and Navigate to Details (Priority: P1)

As a visitor viewing search results, I want each result to show a brief summary of the unit and link to its detail page so that I can quickly assess whether a unit interests me and navigate to learn more.

**Why this priority**: Summaries and links connect the search results to the rest of the application. Without them, results are a dead end with no actionable information.

**Independent Test**: Submit a search that returns results, verify each result shows the unit's name, key characteristics, and a truncated description (when present), and verify clicking a result navigates to the correct unit detail page.

**Acceptance Scenarios**:

1. **Given** search results are displayed, **When** I view a result, **Then** I see the unit's name, core characteristics (M, T, Sv, W, LD, OC), and invulnerability save (when the unit has one).
2. **Given** a matching unit has a description, **When** I view that result, **Then** I see a truncated preview of the description (first sentence).
3. **Given** a matching unit does not have a description, **When** I view that result, **Then** no description text is shown for that result.
4. **Given** search results are displayed, **When** I click on a unit's name or link, **Then** I am navigated to that unit's detail page at `/unit/[slug]`.

---

### User Story 4 - Search Again from the Results Page (Priority: P2)

As a visitor viewing search results, I want to perform another search without returning to the home page so that I can refine or change my query easily.

**Why this priority**: Being able to search again from the results page improves the search workflow, but the core search functionality works without it since visitors can always return to the home page.

**Independent Test**: View the search results page, verify the search form is present with the current query pre-filled, enter a new search term, submit, and verify updated results.

**Acceptance Scenarios**:

1. **Given** I am on the search results page, **When** the page loads, **Then** I see the search form with the current search term pre-filled in the input.
2. **Given** I am on the search results page, **When** I modify the search term and submit the form, **Then** I see updated results matching the new search term.

---

### User Story 5 - Navigate Back to the Home Page via Breadcrumb (Priority: P1)

As a visitor viewing search results, I want to see a breadcrumb navigation on the search results page so that I can easily return to the home page.

**Why this priority**: The breadcrumb provides consistent navigation across all public pages. The unit detail page already has a breadcrumb, and the search results page should match that pattern to avoid a disorienting experience.

**Independent Test**: Navigate to the search results page, verify a breadcrumb is visible showing "Home" as a link and "Search results" as the current page, and verify clicking "Home" navigates to the home page.

**Acceptance Scenarios**:

1. **Given** I am on the search results page with a search query, **When** the page loads, **Then** I see a breadcrumb displaying "Home" as a link to the home page and "Search results" as plain text indicating the current page.
2. **Given** I am on the search results page, **When** I click the "Home" link in the breadcrumb, **Then** I am navigated to the home page at `/`.
3. **Given** I am on the search results page without a query (empty or missing query parameter), **When** the page loads, **Then** the breadcrumb is still displayed with "Home" and "Search results."
4. **Given** I am on the search results page, **When** I view the breadcrumb, **Then** it uses the same visual presentation and accessibility structure as the breadcrumb on the unit detail page.

---

### Edge Cases

- What happens when a visitor submits the search form with an empty or whitespace-only query? The system displays the search results page with a message prompting the visitor to enter a search term.
- What happens when the search term contains special characters (e.g., quotes, angle brackets)? The system handles them safely and searches for them literally.
- What happens when many units match the search term? All matching results are displayed on a single page; pagination is out of scope.
- What happens when a visitor navigates directly to the search results URL without a query parameter? The system displays the search results page with a message prompting the visitor to enter a search term.

## Requirements

### Functional Requirements

- **FR-001**: The home page MUST display a search form containing a text input field and a submit button, positioned between the page heading and the unit card listing.
- **FR-002**: The search form MUST submit to a dedicated search results route using a GET request, with the search term passed as a URL query parameter.
- **FR-003**: The search results page MUST display units whose name or description contains the search term.
- **FR-004**: Search matching MUST be case-insensitive.
- **FR-005**: Search results MUST NOT contain duplicate entries when a unit matches on both name and description.
- **FR-006**: Search results MUST be ordered with name-matching units first, followed by description-only-matching units. Within each group, units MUST be sorted alphabetically by name.
- **FR-007**: Each search result MUST display a summary of the unit including the unit's name, core characteristics (M, T, Sv, W, LD, OC), and invulnerability save (when the unit has one).
- **FR-008**: Each search result MUST display a truncated description preview (first sentence) when the unit has a description. When the unit has no description, no description text MUST be shown for that result.
- **FR-009**: Each search result MUST include a link to the unit's detail page at `/unit/[slug]`.
- **FR-010**: The search results page MUST display a contextual heading showing the search term and the number of matching results (e.g., "3 results for 'marines'").
- **FR-011**: The search results page MUST display a message when no units match the search term.
- **FR-012**: The search results page MUST display the search form with the current search term pre-filled, allowing visitors to refine or change their query.
- **FR-013**: The search results page MUST handle empty or whitespace-only queries by displaying a message prompting the visitor to enter a search term.
- **FR-014**: The search results page MUST be accessible without authentication (public page).
- **FR-015**: The search results URL MUST be shareable and bookmarkable (enabled by the GET request method and query parameter).
- **FR-016**: The search results page MUST display a breadcrumb navigation above the search form.
- **FR-017**: The breadcrumb MUST display "Home" as the first item, linking to `/`.
- **FR-018**: The breadcrumb MUST display "Search results" as the second and final item, rendered as plain text (not a link) indicating the current page.
- **FR-019**: The breadcrumb MUST be present on the search results page regardless of whether a search query is provided, whether results are found, or whether the query is empty.
- **FR-020**: The breadcrumb MUST use the same visual presentation and accessibility structure as the breadcrumb on the unit detail page (003-unit-detail-page).

### Key Entities

- **Unit**: Represents a game unit with combat statistics. Attributes relevant to this feature:
  - **Name** (text, required) — searched for matches; displayed in each search result as a link to the detail page
  - **Slug** (text, required, unique) — used to construct the link to the unit's detail page
  - **Description** (text, optional) — searched for matches; first sentence displayed as a truncated preview in the search result when present
  - **Movement** (integer, required) — displayed under header "M" in the result summary
  - **Toughness** (integer, required) — displayed under header "T"
  - **Save** (integer, required) — displayed under header "Sv"
  - **Wounds** (integer, required) — displayed under header "W"
  - **Leadership** (integer, required) — displayed under header "LD"
  - **Objective Control** (integer, required) — displayed under header "OC"
  - **Invulnerability Save** (integer, optional) — displayed under header "Inv" when present

## Success Criteria

### Measurable Outcomes

- **SC-001**: Visitors can locate a specific unit by searching for part of its name or description within 5 seconds (form submission + results load).
- **SC-002**: 100% of units whose name or description contains the search term appear in the results.
- **SC-003**: Visitors can navigate from a search result to the matching unit's detail page in a single click.
- **SC-004**: Search results are shareable — pasting the search results URL into a new browser window displays the same results.
- **SC-005**: The search form is visible on the home page without scrolling on standard screen sizes.
- **SC-006**: The search results page is accessible without requiring authentication.
- **SC-007**: Visitors can navigate from the search results page to the home page in a single click via the breadcrumb.
- **SC-008**: The breadcrumb is displayed consistently across all search results page states (with results, no results, empty query).

## Assumptions

- The unit data model already exists in the system with all necessary attributes, as defined in 002-unit-crud.
- Units are created and managed through the existing admin CRUD functionality (002-unit-crud). This feature only reads unit data.
- The search is a simple text containment match on the name and description fields. Full-text search ranking or relevance scoring is out of scope.
- Partial word matches are supported (e.g., searching "mar" matches "Space Marines").
- The search results page is a separate route from the home page (e.g., `/search?q=term`), not an in-place filtering of the index page list.
- No pagination of search results is included in this feature. All matching units are displayed on a single page, consistent with the home page's approach.
- The search form on the home page does not replace or modify the existing unit listing; it is an additional element on the page.
- The search result summary reuses the same visual presentation as the unit cards on the home page (name, characteristics table, and truncated description).
- Performance is expected to be acceptable given the anticipated data volume (dozens to low hundreds of units), consistent with assumptions in 002-unit-crud.
- The existing breadcrumb component from the unit detail page (003-unit-detail-page) is reusable without modification for the search results page.
- The breadcrumb label for the current page is a static string ("Search results") rather than a dynamic value including the search term, keeping the breadcrumb concise.
- The breadcrumb is positioned above the search form on the search results page, matching the layout pattern on the unit detail page where the breadcrumb appears above the page heading.
