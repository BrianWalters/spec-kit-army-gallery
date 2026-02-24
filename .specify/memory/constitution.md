<!--
  Sync Impact Report
  ===================
  Version change: 1.3.0 → 1.4.0
  Modified principles: None
  Added content:
    - Expanded Factories and Fixtures paragraph in
      Component & File Organization: scripts/fixtures.ts
      requirement, npm run fixtures script, tsx execution,
      Repository-only data insertion, no schema modification
  Removed sections: None
  Templates checked:
    - .specify/templates/plan-template.md        ✅ compatible
    - .specify/templates/spec-template.md         ✅ compatible
    - .specify/templates/tasks-template.md        ✅ compatible
    - .specify/templates/checklist-template.md    ✅ compatible
    - .specify/templates/agent-file-template.md   ✅ compatible
    - .cursor/commands/speckit.constitution.md    ✅ no outdated refs
    - .cursor/commands/speckit.specify.md         ✅ no outdated refs
    - .cursor/commands/speckit.plan.md            ✅ no outdated refs
    - .cursor/commands/speckit.implement.md       ✅ no outdated refs
    - .cursor/commands/speckit.tasks.md           ✅ no outdated refs
    - .cursor/commands/speckit.checklist.md       ✅ no outdated refs
    - .cursor/commands/speckit.analyze.md         ✅ no outdated refs
    - .cursor/commands/speckit.clarify.md         ✅ no outdated refs
  Follow-up TODOs: None
-->
# Spec Kit Army Builder Constitution

## Core Principles

### I. Clean Code

All code MUST use descriptive names that communicate purpose
without requiring comments. Module boundaries MUST be clear
and explicit. Functions MUST do one thing and remain short
enough to read without scrolling. Naming, structure, and
brevity are the primary measures of code quality.

### II. BEM Component Styling

All CSS MUST be plain CSS using the BEM naming convention.
Each CSS file MUST contain exactly one BEM block. Design
tokens MUST be declared as CSS custom properties at the
`:root` level. Every Astro component MUST have a matching
CSS file that uses a single BEM block. No CSS preprocessors
or CSS-in-JS solutions are permitted.

### III. Constructor Dependency Injection

Classes MUST receive all dependencies through their
constructor. No class may internally instantiate its own
collaborators. Constructor injection enforces explicit
dependency declaration, enables substitution with test
doubles, and makes the dependency graph visible at the
call site.

### IV. Server-Side First

All rendering MUST default to server-side via Astro.
Client-side JavaScript MUST only be introduced when a
requirement cannot be fulfilled with server-side rendering
alone. Any client-side JavaScript addition MUST include
written justification in the feature plan.

### V. Layered Architecture

Database integration MUST be separated from application
logic. The application MUST interact with the database
exclusively through Repository classes. Each Repository
MUST be a class that implements a matching TypeScript
interface and MUST expose methods for getting, finding,
inserting, and updating data. Form handling MUST use
dedicated class-based abstractions capable of loading
existing data for population and processing submitted
form data.

### VI. Testability by Design

All Repository interfaces MUST enable mocking for unit
tests. The project MUST include Factories for generating
fake data and Fixtures that seed the database with a
standard data set usable across most tests. When `NODE_ENV`
is set to `"test"`, the application MUST use an in-memory
SQLite database exclusively. Playwright end-to-end tests
MUST run axe-core on every route to verify WCAG AA
compliance.

## Technology Stack

| Concern | Technology | Role |
|---|---|---|
| Routing & SSR | Astro | Page routing, server-side rendering |
| Database ORM | Drizzle | Schema definition, query building |
| Database Migrations | Drizzle Kit | Schema migrations via `npm run migrate` |
| Database Engine | SQLite | Persistent storage (in-memory for tests) |
| Language | TypeScript | All application code |
| Unit Testing | Vitest | Unit and integration tests |
| E2E Testing | Playwright | End-to-end browser tests |
| Accessibility | axe-core | Automated WCAG AA compliance checks |
| Web Server | NGINX | Reverse proxy, gzip, HTTP/2, performance |
| Deployment | Docker Compose | Container orchestration and deployment |

## Component & File Organization

Every Astro template MUST be decomposed into separate
components with one component per file. Each component file
MUST have a corresponding CSS file containing a single BEM
block scoped to that component.

Repository classes MUST reside in a dedicated directory
separated from application logic. Each Repository file MUST
contain the class implementation alongside its corresponding
TypeScript interface.

Factories and Fixtures MUST reside in a dedicated test
support directory. A standard fixture data set MUST be
maintained that covers the common scenarios needed by most
tests. The project MUST provide a fixture seeding script
at `scripts/fixtures.ts`, executable via `tsx` and runnable
with `npm run fixtures`. This script MUST use Fixture
Factories to generate data and insert it exclusively
through Repository classes. The fixture script MUST NOT
create database tables, run migrations, or modify the
schema in any way; it MUST assume the database has already
been migrated and is ready for use.

Database migrations MUST be managed exclusively through
Drizzle Kit. The project MUST define an `npm run migrate`
script in `package.json` that applies pending migrations
using Drizzle Kit. The migrate script MUST be idempotent —
running it multiple times MUST produce the same result
without errors or side effects. Application code, CLI
scripts, and seed files MUST NOT create database tables or
modify the schema directly; all schema changes MUST flow
through the migration pipeline.

The application MUST be deployable via a Docker Compose
file at the repository root. The Compose configuration
MUST define all services required to run the application
so that `docker compose up` is sufficient for deployment.
The deployment MUST consist of two containers:

- **NGINX container**: Serves as the public-facing reverse
  proxy. MUST handle gzip compression, HTTP/2, and other
  performance responsibilities expected of a modern web
  server. MUST forward `X-Forwarded-For`,
  `X-Forwarded-Proto`, and `X-Forwarded-Host` headers to
  the Astro container. MUST NOT expose the Astro container
  directly to external traffic.
- **Astro container**: Runs the Astro application via Node.
  MUST trust `X-Forwarded-*` headers only from the NGINX
  container. MUST reject or ignore forwarded headers
  originating from outside the Docker network. MUST NOT be
  accessible to the outside world directly.

## Governance

This constitution is the authoritative source for
architectural and process decisions in the Spec Kit Army
Builder project. All feature specifications, implementation
plans, and code reviews MUST verify compliance with these
principles.

**Amendment procedure**: Any change to this constitution MUST
be documented with a version bump following semantic
versioning:

- MAJOR: Principle removal, redefinition, or
  backward-incompatible governance change.
- MINOR: New principle or section added, or materially
  expanded guidance.
- PATCH: Clarifications, wording fixes, non-semantic
  refinements.

**Compliance review**: Every feature plan MUST include a
Constitution Check gate before design work begins. Violations
MUST be justified in the plan's Complexity Tracking table or
resolved before implementation proceeds.

**Version**: 1.4.0 | **Ratified**: 2026-02-24 | **Last Amended**: 2026-02-24
