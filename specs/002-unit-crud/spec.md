# Feature Specification: Unit CRUD

**Feature Branch**: `002-unit-crud`  
**Created**: February 24, 2026  
**Status**: Draft  
**Input**: User description: "Create a new spec for Unit CRUD — admin pages for creating, editing, and listing game units with stat-line attributes, backed by a repository pattern and validated form handling."

## Clarifications

### Session 2026-02-24

- Q: Should unit names be unique, or is slug uniqueness sufficient? → A: Only slugs must be unique. Names may repeat across units.
- Q: Should stat fields enforce specific numeric bounds? → A: No bounds beyond non-negative. Any integer 0 or above is valid.
- Q: When an auto-generated slug conflicts with an existing slug on creation, should the system reject or auto-deduplicate? → A: Auto-deduplicate by appending a numeric suffix (e.g., "captain-2").
- Q: What feedback does the user see after a successful save (create or edit)? → A: Redirect to the admin dashboard with a flash/banner success message.

## User Scenarios & Testing

### User Story 1 - Create a New Unit (Priority: P1)

As an administrator, I want to create a new unit by filling out a form with the unit's attributes so that I can add units to the system for use in army building.

**Why this priority**: Creating units is the foundational action. Without the ability to add units, no other unit management features provide value.

**Independent Test**: Navigate to the unit creation page, fill out all required fields, submit the form, and verify the unit is persisted and visible on the dashboard.

**Acceptance Scenarios**:

1. **Given** I am on the unit creation page, **When** I fill out all required fields and submit the form, **Then** a new unit is created with a slug automatically generated from the name, I am redirected to the admin dashboard, and I see a success message.
2. **Given** I am on the unit creation page, **When** I submit the form with one or more required fields left empty, **Then** I see field-specific validation error messages and the form retains my previously entered values.
3. **Given** I am on the unit creation page, **When** I enter non-integer values for numeric stat fields, **Then** I see validation error messages indicating those fields must be integers.
4. **Given** I am on the unit creation page, **When** I leave the invulnerability save field empty, **Then** the unit is created successfully with no invulnerability save value.

---

### User Story 2 - View All Units on the Dashboard (Priority: P1)

As an administrator, I want to see a table of all units on the admin dashboard so that I can quickly find and navigate to any unit for editing.

**Why this priority**: The unit listing is the central navigation hub for unit management. Without it, administrators cannot discover or access existing units.

**Independent Test**: Navigate to the admin dashboard, verify the table displays all existing units with their names and edit links, and confirm clicking an edit link navigates to the correct unit's edit page.

**Acceptance Scenarios**:

1. **Given** one or more units exist in the system, **When** I navigate to the admin dashboard, **Then** I see a table listing all units showing each unit's name and a link to its edit page.
2. **Given** no units exist in the system, **When** I navigate to the admin dashboard, **Then** I see an empty state indicating no units have been created yet.
3. **Given** I see the unit table on the dashboard, **When** I click the edit link for a unit, **Then** I am navigated to that unit's edit page.

---

### User Story 3 - Edit an Existing Unit (Priority: P2)

As an administrator, I want to edit an existing unit's attributes so that I can correct mistakes or update unit information as needed.

**Why this priority**: Editing allows ongoing maintenance of unit data. It depends on units already existing in the system.

**Independent Test**: Navigate to an existing unit's edit page, verify the form is pre-populated, modify one or more fields, submit, and verify the changes are persisted.

**Acceptance Scenarios**:

1. **Given** I navigate to an existing unit's edit page, **When** the page loads, **Then** I see the form pre-populated with all of the unit's current attribute values.
2. **Given** I am on a unit's edit page, **When** I modify one or more fields and submit the form, **Then** the unit is updated with the new values, I am redirected to the admin dashboard, and I see a success message.
3. **Given** I am on a unit's edit page, **When** I modify the slug field, **Then** the slug is updated to the new value upon saving.
4. **Given** I am on a unit's edit page, **When** I clear a required field and submit, **Then** I see validation error messages and the unit is not updated.
5. **Given** I navigate to an edit page for a unit ID that does not exist, **When** the page loads, **Then** I see a not-found message or am redirected to the dashboard.

---

### User Story 4 - Delete a Unit (Priority: P2)

As an administrator, I want to delete a unit from its edit page so that I can remove units that are no longer needed.

**Why this priority**: Deletion completes the CRUD lifecycle but is less frequently used than creation and editing. It is accessible from the edit page, so it depends on the edit flow.

**Independent Test**: Navigate to an existing unit's edit page, trigger the delete action, confirm the deletion, and verify the unit is removed from the dashboard.

**Acceptance Scenarios**:

1. **Given** I am on a unit's edit page, **When** I initiate the delete action, **Then** I am prompted to confirm before the unit is permanently removed.
2. **Given** I confirm the deletion of a unit, **When** the deletion completes, **Then** the unit is permanently removed from the system and I am redirected to the admin dashboard.
3. **Given** I am prompted to confirm deletion, **When** I cancel the confirmation, **Then** the unit is not deleted and I remain on the edit page.
4. **Given** a unit has been deleted, **When** I navigate to the admin dashboard, **Then** the deleted unit no longer appears in the unit table.

---

### Edge Cases

- What happens when a user submits a unit name that is extremely long (e.g., over 255 characters)?
- When numeric stat fields receive negative values, the system rejects with a validation error. Zero is a valid value.
- What happens when the description field contains very large amounts of text?
- How does the system behave if the invulnerability save field is explicitly set to a non-integer value?
- When an auto-generated slug conflicts with an existing slug, the system auto-deduplicates by appending a numeric suffix. When a manually edited slug conflicts on save, the system rejects with a validation error.
- What happens if an administrator attempts to delete a unit that has already been deleted (e.g., via a stale browser tab)?

## Requirements

### Functional Requirements

- **FR-001**: System MUST allow administrators to create new units with the following required attributes: name, slug, movement, toughness, save, wounds, leadership, and objective control.
- **FR-002**: System MUST automatically generate a slug from the unit name when creating a new unit. If the generated slug conflicts with an existing slug, the system MUST auto-deduplicate by appending a numeric suffix (e.g., "captain-2").
- **FR-003**: System MUST allow the slug to be manually edited after initial creation.
- **FR-004**: System MUST validate that all required fields are populated before saving a unit.
- **FR-005**: System MUST enforce slug uniqueness. When a manually entered slug on edit conflicts with an existing slug, the system MUST reject the submission with a clear error message.
- **FR-006**: System MUST validate that movement, toughness, save, wounds, leadership, objective control, and invulnerability save (when provided) are integer values.
- **FR-007**: System MUST allow the invulnerability save field to be left empty (nullable).
- **FR-008**: System MUST support an optional free-text description for each unit.
- **FR-009**: System MUST display a table of all units on the admin dashboard, showing each unit's name and a link to its edit page.
- **FR-010**: System MUST provide a dedicated page for creating a new unit at a distinct route.
- **FR-011**: System MUST provide a dedicated page for editing an existing unit at a route that includes the unit's identifier.
- **FR-012**: System MUST pre-populate the edit form with the unit's current values when loading the edit page.
- **FR-013**: System MUST display clear, field-specific validation error messages when form submission fails validation.
- **FR-014**: System MUST retain the user's previously entered form values when validation fails, so the user does not lose their input.
- **FR-015**: System MUST persist all unit data durably so that created and edited units are retained across sessions.
- **FR-016**: System MUST present form fields with appropriate input types, labels, and optional help text for each unit attribute.
- **FR-017**: System MUST redirect the administrator to the admin dashboard and display a flash/banner success message after a unit is successfully created or edited.
- **FR-018**: System MUST provide a delete action on the unit edit page that allows administrators to permanently remove a unit.
- **FR-019**: System MUST require explicit confirmation before deleting a unit to prevent accidental data loss.
- **FR-020**: System MUST redirect the administrator to the admin dashboard after a unit is successfully deleted.
- **FR-021**: System MUST remove all data for a deleted unit so that it no longer appears in any listing or is accessible via its former edit page.

### Key Entities

- **Unit**: Represents a game unit with combat statistics used in army building. Key attributes:
  - **Name** (text, required) — the display name of the unit
  - **Slug** (text, required) — a URL-friendly identifier, auto-generated on creation and editable thereafter
  - **Movement** (integer, required) — the unit's movement characteristic
  - **Toughness** (integer, required) — the unit's toughness characteristic
  - **Save** (integer, required) — the unit's armor save characteristic
  - **Wounds** (integer, required) — the unit's wound count
  - **Leadership** (integer, required) — the unit's leadership characteristic
  - **Objective Control** (integer, required) — the unit's objective control characteristic
  - **Invulnerability Save** (integer, optional) — the unit's invulnerability save, may be absent
  - **Description** (text, optional) — a free-text description of the unit

## Success Criteria

### Measurable Outcomes

- **SC-001**: Administrators can create a new unit with all required fields in under 2 minutes.
- **SC-002**: Administrators can locate and navigate to any unit's edit page from the dashboard in under 10 seconds.
- **SC-003**: Administrators can update and save changes to an existing unit in under 1 minute.
- **SC-004**: 100% of form submissions with invalid or missing required data are rejected with clear, field-specific error messages.
- **SC-005**: All newly created or edited units are immediately visible with correct data on the admin dashboard after saving.
- **SC-006**: 100% of unit attributes are accurately persisted and displayed on the edit form when revisiting a previously saved unit.
- **SC-007**: Administrators can delete a unit from the edit page in under 30 seconds, including confirmation.
- **SC-008**: Deleted units are immediately absent from the admin dashboard and inaccessible via their former edit page.

## Assumptions

- Only authenticated administrators have access to unit management pages. Authentication is handled by a separate feature (001-admin-auth).
- Slug generation follows a standard kebab-case convention (e.g., "Space Marine" becomes "space-marine").
- Deletion is a permanent, hard delete. There is no soft-delete or undo capability in this feature's scope.
- Numeric stat fields accept any non-negative integer value (0 and above) with no upper bound enforced.
- The admin dashboard at the root admin route serves as the unit listing page. Other admin features may share or extend this page in the future.
- The form follows the project's existing patterns for data submission and page rendering.
- Unit slugs must be unique. On creation, slug conflicts are resolved by auto-appending a numeric suffix. On edit, a manually entered duplicate slug is rejected with an error message. Unit names are not required to be unique.
- The user has expressed architectural preferences for data access abstraction, form handling abstraction, schema-based validation, and reusable form field components. These preferences are deferred to the planning phase.
