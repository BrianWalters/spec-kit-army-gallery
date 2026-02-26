# Implementation Plan: Docker Compose Deployment

**Branch**: `006-docker-compose-deploy` | **Date**: 2026-02-26 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/006-docker-compose-deploy/spec.md`

## Summary

Implement a Docker Compose deployment consisting of two containers: an NGINX reverse proxy that handles compression (gzip + Brotli) and header forwarding, and a Node container running the Astro application in production mode. NGINX is the sole public-facing entry point with a configurable port. The Astro container is isolated to the internal Docker network, runs idempotent database migrations on every startup, and is built as a minimal production image excluding all test files, factories, and fixtures.

## Technical Context

**Language/Version**: TypeScript (application), Dockerfile, NGINX config, Shell (entrypoint). Node.js 24 (per `.nvmrc`).
**Primary Dependencies**: Astro 5.x with `@astrojs/node` adapter (standalone mode), Drizzle ORM, better-sqlite3, NGINX with `ngx_brotli` dynamic module
**Storage**: SQLite via better-sqlite3 at `./data/app.db` (configurable via `DATABASE_PATH` env var). Persisted via Docker volume.
**Testing**: Vitest (unit), Playwright (E2E) — excluded from production image
**Target Platform**: Linux server with Docker and Docker Compose
**Project Type**: Web application — server-side rendered (Astro SSR)
**Performance Goals**: Responses compressed with gzip/Brotli (≥50% reduction). Application operational within 60 seconds of `docker compose up`.
**Constraints**: No TLS at NGINX layer (terminated upstream). Astro container unreachable from outside Docker network. Production image contains zero test/fixture/factory files.
**Scale/Scope**: Single-instance deployment. Two containers, one internal network, one persistent volume.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| # | Principle | Compliance | Notes |
|---|-----------|------------|-------|
| I | Clean Code | ✅ Pass | Dockerfile, NGINX config, entrypoint script use descriptive names. No comments needed beyond standard Dockerfile/NGINX conventions. |
| II | BEM Component Styling | ✅ N/A | No Astro components created in this feature. |
| III | Constructor DI | ✅ N/A | No new classes created. Migration runner uses functional `drizzle-orm` API. |
| IV | Server-Side First | ✅ N/A | No rendering changes. No client-side JavaScript introduced. |
| V | Layered Architecture | ✅ Pass | Database access in migration runner uses `drizzle-orm` migrate API (operates at migration layer, not through Repositories). Repositories are not bypassed — migrations are schema operations, not data operations. |
| VI | Testability by Design | ✅ Pass | Test files, factories, and fixtures explicitly excluded from production image via `.dockerignore` and multi-stage build. In-memory SQLite for `NODE_ENV=test` remains unchanged. |
| VII | Named Exports | ✅ Pass | Migration runner script (`migrate.mjs`) uses named imports from `drizzle-orm`. Entrypoint is a shell script (not a TS module). |
| — | Deployment (Constitution §Component & File Organization) | ✅ Pass | Docker Compose file at repo root. Two containers (NGINX + Astro). NGINX handles gzip, Brotli, and forwards `X-Forwarded-For`, `X-Forwarded-Proto`, `X-Forwarded-Host`. Astro container isolated to internal network. |

**Gate result**: PASS — no violations. Complexity Tracking not required.

## Project Structure

### Documentation (this feature)

```text
specs/006-docker-compose-deploy/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── deployment.md
└── tasks.md              # Created by /speckit.tasks
```

### Source Code (repository root)

```text
docker-compose.yml            # Compose config at repo root (constitution requirement)
Dockerfile                    # Astro multi-stage production build
.dockerignore                 # Excludes tests, factories, fixtures, dev files
nginx/
├── Dockerfile                # Custom NGINX with ngx_brotli module
└── nginx.conf                # Reverse proxy, gzip, Brotli, X-Forwarded-* headers
docker/
├── entrypoint.sh             # Runs migrations then starts Astro server
└── migrate.mjs               # Standalone migration runner using drizzle-orm
```

**Structure Decision**: Docker configuration files live at the repo root level. The main `Dockerfile` is at root for build context access to `package.json`, `src/`, and `public/`. NGINX-specific files are grouped in `nginx/` since they form a self-contained build context. The `docker/` directory holds supporting scripts that are copied into the Astro container image.

## Complexity Tracking

> No Constitution Check violations — this table is intentionally empty.

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| (none) | — | — |
