# Feature Specification: Admin Authentication

**Feature Branch**: `001-admin-auth`  
**Created**: 2026-02-24  
**Status**: Draft  
**Input**: User description: "Create a user schema that has the columns of username and hashed password. Create a route at /admin/login that allows admins to log in. Logging in creates a session that will expire after 24 hours. Also create a script that can be executed with tsx to create an admin user. The script should ask for a username, password, and confirm password. Both the password and confirm password should be hidden in the shell. Create an admin/logout route that ends the session for the logged in user."

## Clarifications

### Session 2026-02-24

- Q: Where should the admin be redirected after successful login? → A: Always redirect to a fixed admin home page (e.g., `/admin`).
- Q: Should passwords have complexity or length requirements? → A: No password requirements — any non-empty password is accepted.
- Q: What format constraints apply to usernames? → A: Alphanumeric, hyphens, and underscores only, 3–50 characters.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Admin Account Creation (Priority: P1)

A system operator needs to create admin accounts before anyone can access the admin area. They run the `npm run create-admin` command, which prompts for a username, password, and password confirmation. Both password fields are hidden as they type, protecting credentials from shoulder surfing. If the passwords don't match, the script rejects the input and the operator must try again. On success, the account is stored with the password secured via one-way hashing.

**Why this priority**: Without admin accounts, no other authentication features can function. This is the foundational prerequisite for the entire feature.

**Independent Test**: Can be fully tested by running `npm run create-admin`, entering credentials, and verifying the account was created in the system.

**Acceptance Scenarios**:

1. **Given** the system has no admin accounts, **When** the operator runs `npm run create-admin` and enters a valid username, matching password and confirmation, **Then** a new admin account is created with the password stored as a one-way hash.
2. **Given** the operator is creating an account, **When** the password and confirmation password do not match, **Then** the system rejects the input and displays an error message without creating an account.
3. **Given** the operator is entering a password, **When** they type characters, **Then** the characters are not visible in the terminal output.
4. **Given** an admin account with a specific username already exists, **When** the operator attempts to create another account with the same username, **Then** the system rejects the input and displays an error indicating the username is taken.

---

### User Story 2 - Admin Login (Priority: P2)

An admin navigates to the login page and enters their username and password. If the credentials are valid, the system creates an authenticated session that lasts 24 hours, and the admin gains access to protected admin features. If the credentials are invalid, the admin sees an error message and can try again.

**Why this priority**: This is the core authentication gate that protects admin functionality. It delivers the primary security value of the feature.

**Independent Test**: Can be fully tested by navigating to the login page, submitting valid credentials, and verifying the admin is authenticated with an active session.

**Acceptance Scenarios**:

1. **Given** an admin account exists, **When** the admin submits a valid username and password at the login page, **Then** an authenticated session is created and the admin is redirected to the admin home page (`/admin`).
2. **Given** an admin account exists, **When** the admin submits an incorrect password, **Then** the system displays a generic error message (not revealing whether the username or password was wrong) and no session is created.
3. **Given** a non-existent username is submitted, **When** the admin attempts to log in, **Then** the system displays the same generic error message as an incorrect password.
4. **Given** an admin has logged in, **When** 24 hours have elapsed since login, **Then** the session expires automatically and the admin must log in again.
5. **Given** an admin has an active session, **When** they make requests to protected admin resources, **Then** the system recognizes their session and allows access.

---

### User Story 3 - Admin Logout (Priority: P3)

A logged-in admin wants to end their session, either because they're done working or to secure the system on a shared device. They trigger the logout action, which immediately terminates their active session. After logging out, any attempt to access protected admin resources redirects them to the login page.

**Why this priority**: Completes the authentication lifecycle and provides essential security hygiene. Without logout, admins cannot voluntarily end sessions, relying only on the 24-hour expiry.

**Independent Test**: Can be fully tested by logging in, triggering logout, and verifying the session is terminated and protected pages are no longer accessible.

**Acceptance Scenarios**:

1. **Given** an admin has an active session, **When** they trigger the logout action, **Then** their session is immediately terminated.
2. **Given** an admin has just logged out, **When** they attempt to access a protected admin resource, **Then** they are redirected to the login page.
3. **Given** an admin has logged out, **When** they attempt to reuse the previous session, **Then** the system does not recognize it and denies access.

---

### Edge Cases

- What happens when an admin tries to log in while already having an active session? (Assumed: a new session replaces the old one)
- What happens if the account creation script is interrupted mid-process? (Assumed: no partial account is created)
- What happens when multiple failed login attempts occur in succession? (Assumed: no account lockout for this initial implementation; see Assumptions)
- What happens if the admin creation utility is run with no interactive terminal? (Assumed: the script fails gracefully with an appropriate error)
- What happens when a session expires while the admin is actively using the system? (Assumed: the next request after expiry redirects to login)

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST store admin accounts with a username and a securely hashed password (plain-text passwords must never be persisted).
- **FR-002**: System MUST enforce unique usernames across all admin accounts.
- **FR-003**: System MUST provide a login page at the `/admin/login` path where admins can enter their username and password.
- **FR-004**: System MUST create an authenticated session upon successful login that expires after 24 hours.
- **FR-005**: System MUST display a generic error message on failed login attempts that does not reveal whether the username or password was incorrect.
- **FR-006**: System MUST provide a logout endpoint at `/admin/logout` that terminates the active session for the logged-in admin.
- **FR-007**: System MUST redirect unauthenticated requests to protected admin resources to the login page.
- **FR-008**: System MUST redirect the admin to the admin home page (`/admin`) upon successful login.
- **FR-009**: System MUST provide a command-line utility for creating admin accounts, invoked via `npm run create-admin`, that prompts for username, password, and password confirmation.
- **FR-010**: The command-line utility MUST hide password and confirmation password input from the terminal display.
- **FR-011**: The command-line utility MUST reject account creation when the password and confirmation password do not match.
- **FR-012**: System MUST validate that usernames contain only alphanumeric characters, hyphens, and underscores, and are between 3 and 50 characters in length.
- **FR-013**: The command-line utility MUST reject account creation with an invalid username and display an error describing the format requirements.
- **FR-014**: System MUST invalidate expired sessions so they cannot be used for authentication after the 24-hour window.

### Key Entities

- **Admin User**: Represents a person with administrative access. Identified by a unique username (alphanumeric, hyphens, underscores; 3–50 characters) and authenticated by a securely hashed password.
- **Session**: Represents an authenticated login period for an admin user. Associated with exactly one admin user, has a creation timestamp, and expires 24 hours after creation.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Operators can create a new admin account via `npm run create-admin` in under 1 minute.
- **SC-002**: Admins can log in with valid credentials and reach a protected admin page in under 10 seconds.
- **SC-003**: 100% of login attempts with invalid credentials are rejected with an appropriate error message.
- **SC-004**: Sessions expire and become unusable exactly after the 24-hour window.
- **SC-005**: Logged-out admins are immediately unable to access protected resources (0% of post-logout requests succeed).
- **SC-006**: Passwords are never stored or transmitted in plain text — only hashed values are persisted.
- **SC-007**: 100% of duplicate username attempts during account creation are rejected with a clear error.

## Assumptions

- Account lockout after repeated failed login attempts is out of scope for this feature. Rate limiting or brute-force protection may be added in a future iteration.
- The command-line account creation utility is intended for use by system operators with direct server or development environment access, not end users.
- The CLI utility is invoked via `npm run create-admin`. The user explicitly requested the underlying script be executable with `tsx`; both are treated as project tooling constraints during planning.
- No password complexity or length requirements are enforced. Any non-empty password is accepted. System operators are trusted to choose appropriate passwords.
- The login page will use standard form-based submission. No third-party authentication providers are in scope.
- If an admin logs in while already having an active session, the previous session is replaced by the new one.
- The `/admin/login` and `/admin/logout` paths are specified by the user and will be used as defined.
