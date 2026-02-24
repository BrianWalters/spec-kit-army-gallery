# Route Contracts: Admin Authentication

**Feature**: 001-admin-auth | **Date**: 2026-02-24

## Overview

All admin routes live under the `/admin` path prefix. The auth middleware protects all `/admin/*` routes except `/admin/login`. Unauthenticated requests to protected routes redirect to `/admin/login` (FR-007).

**Cookie Name**: `session_token`
**Cookie Attributes**: `HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/admin`, `Max-Age=86400`

---

## GET /admin/login

Renders the login page with a form for username and password.

**Auth**: None required (public route)

**Response**:
- `200 OK` — HTML page containing the login form
- If the user already has a valid session, still renders the login form (no auto-redirect)

**HTML Form Contract**:

| Element | Type | Name | Constraints |
|---------|------|------|-------------|
| Username | `<input type="text">` | `username` | Required |
| Password | `<input type="password">` | `password` | Required |
| Submit | `<button type="submit">` | — | POST to `/admin/login` |

**Error Display**: When rendered after a failed POST, the page includes a generic error message (FR-005). The error does not reveal whether the username or password was incorrect.

---

## POST /admin/login

Processes the login form submission. Validates credentials and creates a session.

**Auth**: None required (public route)

**Request**: `Content-Type: application/x-www-form-urlencoded`

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| `username` | string | yes | Non-empty |
| `password` | string | yes | Non-empty |

**Responses**:

| Condition | Status | Behavior |
|-----------|--------|----------|
| Valid credentials | `302 Found` | Set `session_token` cookie; redirect to `/admin` (FR-008) |
| Invalid username | `200 OK` | Re-render login page with generic error message (FR-005) |
| Invalid password | `200 OK` | Re-render login page with generic error message (FR-005) |
| Empty fields | `200 OK` | Re-render login page with validation error |

**Session Behavior**:
- On successful login, any existing session for the admin is deleted before creating a new one
- The `session_token` cookie value is a `crypto.randomUUID()` token
- Session expiry is 24 hours from creation (FR-004)

---

## POST /admin/logout

Terminates the active session for the logged-in admin.

**Auth**: Requires valid session (protected by middleware)

**Request**: No body required. Session identified by `session_token` cookie.

**Responses**:

| Condition | Status | Behavior |
|-----------|--------|----------|
| Valid session | `302 Found` | Delete session row; clear `session_token` cookie; redirect to `/admin/login` |
| No/invalid session | `302 Found` | Redirect to `/admin/login` (middleware handles this) |

**Cookie Clearing**: Set `session_token` with `Max-Age=0` to remove the cookie.

---

## GET /admin

The admin home page. Protected route — requires authentication.

**Auth**: Valid session required

**Responses**:

| Condition | Status | Behavior |
|-----------|--------|----------|
| Authenticated | `200 OK` | Render admin home page |
| Not authenticated | `302 Found` | Redirect to `/admin/login` (FR-007, handled by middleware) |

---

## Auth Middleware Contract

Runs on all requests matching `/admin/*` except `/admin/login`.

**Logic**:

1. Read `session_token` from cookies
2. If no cookie → redirect to `/admin/login`
3. Query `SessionRepository.findValidByToken(token)`
4. If no valid session (missing or expired) → clear cookie, redirect to `/admin/login`
5. If valid → set `Astro.locals.admin` with admin user data, continue to page

**`Astro.locals` Shape**:

```typescript
interface Locals {
  admin?: {
    id: number;
    username: string;
  };
}
```
