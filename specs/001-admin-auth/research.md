# Research: Admin Authentication

**Feature**: 001-admin-auth | **Date**: 2026-02-24

## R-001: Password Hashing Library

**Context**: FR-001 requires securely hashed passwords. The constitution mandates no plain-text password storage. Need a one-way hashing algorithm suitable for password storage in a Node.js/Astro environment.

**Decision**: Use `bcrypt` via the `bcryptjs` package (pure JS implementation).

**Rationale**:
- bcrypt is a well-established password hashing algorithm with built-in salt generation and configurable work factor
- `bcryptjs` is a pure JavaScript implementation with no native compilation requirements, avoiding Docker build complexity and platform-specific issues with native `bcrypt` bindings
- Work factor (cost) of 10 rounds provides adequate security for an admin-only system while keeping hash time under 100ms
- bcrypt's 72-byte input limit is acceptable since no password complexity requirements exist (any non-empty password accepted per spec assumptions)

**Alternatives Considered**:
- **`bcrypt` (native)**: Faster but requires native compilation (node-gyp, Python build tools) — adds Docker image complexity and potential build failures across platforms
- **`argon2` (via `argon2` npm package)**: Winner of the Password Hashing Competition and generally recommended for new projects, but also requires native bindings. Overkill for a small admin-only system
- **`scrypt` (Node.js built-in `crypto.scrypt`)**: Available without extra dependencies but requires manual salt management and provides no standard encoding format for stored hashes

## R-002: Session Management Strategy

**Context**: FR-004 requires authenticated sessions with 24-hour expiry. The system must create, validate, and invalidate sessions. Astro runs in SSR mode with Node.js.

**Decision**: Database-backed sessions with cryptographically random tokens stored in HTTP-only cookies.

**Rationale**:
- Database-backed sessions enable server-side invalidation (required for logout per FR-006) and enforcing single active session (per spec assumption about re-login behavior)
- Storing the session token in an HTTP-only, Secure, SameSite=Lax cookie prevents JavaScript access and mitigates XSS-based session theft
- Session expiry is checked at query time by comparing the stored `createdAt` timestamp against the 24-hour window (FR-014)
- `crypto.randomUUID()` from Node.js built-in `crypto` module generates sufficiently random session tokens without external dependencies
- Session lookup by token is the primary query path; the token column should be indexed

**Alternatives Considered**:
- **JWT (stateless tokens)**: Cannot be server-side invalidated without a blocklist (defeating the stateless benefit). Logout (FR-006) requires immediate invalidation, making JWTs a poor fit
- **Astro session middleware / third-party session libraries**: Astro does not provide built-in session management. Third-party libraries add unnecessary abstraction for a simple single-table session model
- **Signed cookies (no DB)**: Cannot enforce single-session-per-user or server-side invalidation. No visibility into active sessions

## R-003: Drizzle ORM + SQLite Configuration

**Context**: The constitution mandates Drizzle for schema/queries and SQLite for storage (in-memory when `NODE_ENV=test`). Need to determine the SQLite driver, connection management, and migration strategy.

**Decision**: Use `drizzle-orm` with `better-sqlite3` driver. Single connection instance managed through a module-level factory function. Drizzle Kit for migrations.

**Rationale**:
- `better-sqlite3` is the most mature synchronous SQLite driver for Node.js, well-supported by Drizzle ORM
- Synchronous API simplifies connection management — no connection pool needed for SQLite
- A factory function (`createDatabase()`) returns either a file-backed or in-memory database based on `NODE_ENV`, satisfying Constitution VI (in-memory for tests)
- Drizzle Kit (`drizzle-kit`) generates SQL migration files from schema diffs, stored in `src/db/migrations/`
- WAL journal mode for production provides better concurrent read performance

**Alternatives Considered**:
- **`@libsql/client` (libSQL/Turso)**: More features (HTTP remote, embedded replicas) but unnecessary complexity for a local SQLite file. Adds a dependency on Turso ecosystem
- **`sql.js` (Emscripten-compiled SQLite)**: Runs in WASM but slower and less Node.js-native than `better-sqlite3`
- **Direct `better-sqlite3` without Drizzle**: Constitution mandates Drizzle ORM

## R-004: CLI Interactive Prompts with Hidden Input

**Context**: FR-009/FR-010 require a CLI utility that prompts for username, password (hidden), and confirmation password (hidden). Must be executable with `tsx`.

**Decision**: Use `@inquirer/prompts` for interactive CLI input with the `password` input type for hidden fields.

**Rationale**:
- `@inquirer/prompts` is the modern, modular rewrite of Inquirer.js — tree-shakeable, TypeScript-native, and actively maintained
- The `password` prompt type natively masks input (FR-010) without custom terminal manipulation
- The `input` prompt type handles username entry with validation callback support
- Runs cleanly under `tsx` (TypeScript execute) since it's pure ESM/CJS compatible
- Lightweight: only import the specific prompt functions needed (`input`, `password`)

**Alternatives Considered**:
- **`prompts` (npm package)**: Simpler API but less actively maintained and weaker TypeScript support
- **`readline` (Node.js built-in)**: Requires manual terminal raw mode handling to hide password input — error-prone and platform-dependent
- **`enquirer`**: Good alternative but less ecosystem momentum than Inquirer's modern rewrite

## R-005: Astro Middleware for Route Protection

**Context**: FR-007 requires redirecting unauthenticated requests to protected admin resources to the login page. Astro SSR supports middleware.

**Decision**: Use Astro's built-in middleware (`src/middleware/auth.ts`) to check session validity on all `/admin/*` routes except `/admin/login`.

**Rationale**:
- Astro middleware (`defineMiddleware`) runs before page rendering on every request, providing a centralized auth gate
- The middleware reads the session cookie, validates it against the database via `SessionRepository`, and either continues to the page or redirects to `/admin/login`
- `Astro.locals` is used to pass the authenticated admin user to downstream pages, avoiding redundant DB queries
- Protected route detection uses simple path prefix matching (`/admin/` excluding `/admin/login`)
- This approach keeps auth logic out of individual page files, following Constitution I (clean code) and V (layered architecture)

**Alternatives Considered**:
- **Per-page auth checks**: Duplicates validation logic in every protected page. Violates DRY and increases risk of missed protection
- **Astro server endpoints as API gateway**: Over-engineering for a server-rendered app with no separate API layer

## R-006: Astro Form Handling Pattern

**Context**: Constitution V mandates "dedicated class-based abstractions capable of loading existing data for population and processing submitted form data." The login page needs server-side form processing.

**Decision**: Create a `LoginFormHandler` class that encapsulates form data extraction, validation, and authentication orchestration. Astro pages delegate to this handler in their POST action.

**Rationale**:
- Astro SSR pages can handle POST requests directly via the page's frontmatter — no separate API endpoint needed
- The `LoginFormHandler` class receives `AuthService` via constructor (Constitution III), extracts form data from the `Request`, validates inputs, and returns a result object
- The Astro page checks `Astro.request.method === 'POST'`, delegates to the handler, and either renders errors or redirects on success
- This keeps the page file thin (display logic only) while the handler owns business logic
- The handler is unit-testable by mocking `AuthService`

**Alternatives Considered**:
- **Inline form processing in page frontmatter**: Violates Constitution V (form handling must use dedicated class-based abstractions) and makes unit testing difficult
- **Separate API endpoint + form action**: Adds unnecessary complexity for a server-rendered flow; the form and its processing naturally co-locate in the same route

## R-007: Project Initialization and Astro SSR Configuration

**Context**: This is a greenfield project. Need to establish the Astro project with SSR mode and Node.js adapter for deployment.

**Decision**: Initialize with `npm create astro@latest` (or manual setup) configured for SSR output mode (`output: 'server'`) using the `@astrojs/node` adapter.

**Rationale**:
- `output: 'server'` enables full SSR for all routes, required for session-based auth and form handling
- `@astrojs/node` adapter runs the Astro app as a Node.js HTTP server, suitable for the Docker container behind NGINX
- The Node adapter exposes a configurable host/port, allowing the Astro container to listen on an internal Docker network port
- Astro's built-in support for `Astro.cookies`, `Astro.redirect()`, and middleware makes auth implementation straightforward

**Alternatives Considered**:
- **Hybrid rendering (`output: 'hybrid'`)**: Could work but adds complexity in marking routes as server vs static. All admin routes need SSR, so full server mode is simpler
- **Other adapters (Cloudflare, Vercel, Deno)**: Constitution specifies Docker Compose with NGINX + Node container; `@astrojs/node` is the only appropriate adapter
