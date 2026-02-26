# Tasks: Docker Compose Deployment

**Input**: Design documents from `/specs/006-docker-compose-deploy/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Not requested for this feature. No test tasks included.

**Organization**: Tasks are grouped by user story. US3 (port config), US4 (header forwarding), and US5 (lean image) are configurations within files created during US1 — their requirements are addressed inline and verified in the Polish phase.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2)
- Include exact file paths in descriptions

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Build context exclusions that all container builds depend on

- [x] T001 Create .dockerignore at repository root excluding tests/, scripts/, specs/, .specify/, .git/, .cursor/, .idea/, node_modules/, dist/, data/, test-results/, vitest.config.ts, playwright.config.ts, drizzle.config.ts, nginx/, docker-compose.yml, and markdown files

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Container startup scripts that MUST exist before the Astro Dockerfile or docker-compose.yml can work

**CRITICAL**: No user story work can begin until this phase is complete

- [x] T002 [P] Create standalone database migration runner in docker/migrate.mjs that imports drizzle-orm/better-sqlite3/migrator and better-sqlite3, opens the database at DATABASE_PATH (default ./data/app.db), enables WAL journal mode, runs migrate() against the ./migrations/ folder, closes the connection, and exits
- [x] T003 [P] Create container entrypoint shell script in docker/entrypoint.sh that runs `node migrate.mjs` for database migrations then uses `exec node dist/server/entry.mjs` to start the Astro standalone server with proper signal propagation

**Checkpoint**: Both scripts exist and are ready to be copied into the Astro container image

---

## Phase 3: User Story 1 - Deploy the Application with a Single Command (Priority: P1) MVP

**Goal**: `docker compose up -d` starts both NGINX and Astro containers. The application is accessible through NGINX. The Astro container is isolated from external access.

**Independent Test**: Run `docker compose up -d`, then `curl http://localhost` returns the home page. Attempt to connect directly to the Astro container from the host — connection is refused.

**Note**: This phase also delivers US3 (configurable port via `${PORT:-80}`), US4 (X-Forwarded-* headers via proxy_set_header), and US5 (lean production image via multi-stage build) because their requirements are configurations within these same files. See research.md R4-R6 for design rationale.

### Implementation for User Story 1

- [x] T004 [P] [US1] Create multi-stage Dockerfile at repository root with three stages: (1) deps stage on node:24-alpine installing python3/make/g++ build tools then running npm ci, (2) build stage copying src/, public/, astro.config.mjs, tsconfig.json and running npm run build, (3) production stage on fresh node:24-alpine running npm ci --omit=dev, copying dist/ from build stage, copying src/db/migrations/ to /app/migrations/, copying docker/migrate.mjs and docker/entrypoint.sh, setting NODE_ENV=production and HOST=0.0.0.0, exposing port 4321, and setting entrypoint to ./entrypoint.sh
- [x] T005 [P] [US1] Create NGINX reverse proxy configuration in nginx/nginx.conf that listens on port 80, proxies all requests to upstream astro:4321, enables gzip compression (level 6, min-length 256) for text/html text/css application/javascript application/json image/svg+xml application/xml MIME types, sets proxy_set_header Host to $host, proxy_set_header X-Forwarded-For to $remote_addr (overwrite not append), proxy_set_header X-Forwarded-Proto to $scheme, proxy_set_header X-Forwarded-Host to $host, and proxy_set_header X-Real-IP to $remote_addr
- [x] T006 [US1] Create Docker Compose configuration in docker-compose.yml at repository root defining: astro service built from root Dockerfile with environment NODE_ENV=production, PORT=4321, HOST=0.0.0.0, DATABASE_PATH=/app/data/app.db, db-data volume mounted at /app/data, connected to backend network only, restart unless-stopped, no published ports; nginx service using image nginx:alpine with published port ${PORT:-80}:80, bind-mounting nginx/nginx.conf to /etc/nginx/nginx.conf read-only, connected to backend network, depends_on astro, restart unless-stopped; backend network with internal: true; and named volume db-data

**Checkpoint**: `docker compose up -d` works. App accessible on default port 80 with gzip compression, X-Forwarded-* headers forwarded, Astro not reachable from host, database persists across restarts, migrations run automatically on startup.

---

## Phase 4: User Story 2 - NGINX Enhances Web Performance with Brotli (Priority: P2)

**Goal**: NGINX serves Brotli-compressed responses in addition to gzip for clients that support it.

**Independent Test**: `curl -H "Accept-Encoding: br" -I http://localhost` shows `Content-Encoding: br` for compressible content types.

### Implementation for User Story 2

- [x] T007 [US2] Create custom NGINX Dockerfile in nginx/Dockerfile using multi-stage build: builder stage based on nginx:alpine that installs git, build-base, pcre-dev, zlib-dev, clones google/ngx_brotli with --recurse-submodules, and compiles ngx_brotli as dynamic modules using ./configure --with-compat --add-dynamic-module and make modules; runtime stage based on nginx:alpine that copies the compiled ngx_http_brotli_filter_module.so and ngx_http_brotli_static_module.so from builder to /usr/lib/nginx/modules/, and copies nginx.conf to /etc/nginx/nginx.conf
- [x] T008 [US2] Update nginx/nginx.conf to add load_module directives for ngx_http_brotli_filter_module.so and ngx_http_brotli_static_module.so at the top of the file, and add brotli on, brotli_comp_level 6, brotli_types text/html text/css application/javascript application/json image/svg+xml application/xml directives in the http block
- [x] T009 [US2] Update docker-compose.yml nginx service from `image: nginx:alpine` to `build: ./nginx` and remove the nginx.conf bind-mount volume (the config is now baked into the custom image via nginx/Dockerfile COPY)

**Checkpoint**: Brotli responses returned for br-capable clients. gzip still works for clients without Brotli support.

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: End-to-end verification of all user stories

- [x] T010 Run quickstart.md verification checklist: (1) docker compose up -d starts both containers, (2) curl http://localhost returns home page, (3) curl -H "Accept-Encoding: gzip" -I shows Content-Encoding: gzip, (4) curl -H "Accept-Encoding: br" -I shows Content-Encoding: br, (5) PORT=3000 docker compose up -d works on port 3000, (6) docker compose exec astro sh -c "ls /app/tests" fails (no tests directory), (7) docker compose exec astro sh -c "echo \$NODE_ENV" outputs production, (8) data persists after docker compose down && docker compose up -d, (9) astro auto-restarts after process kill

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately
- **Foundational (Phase 2)**: No dependency on Phase 1 (different files) — can start in parallel with Phase 1
- **US1 (Phase 3)**: Depends on Phase 1 (.dockerignore needed for Dockerfile build) and Phase 2 (entrypoint + migrate scripts needed for Dockerfile COPY)
- **US2 (Phase 4)**: Depends on Phase 3 (nginx.conf and docker-compose.yml must exist to be updated)
- **Polish (Phase 5)**: Depends on Phase 4 (all features implemented)

### User Story Dependencies

- **US1 (P1)**: Depends on Setup + Foundational. Creates the core deployment.
- **US2 (P2)**: Depends on US1. Modifies nginx.conf and docker-compose.yml created in US1.
- **US3 (P2)**: Satisfied by US1 — `${PORT:-80}` in docker-compose.yml (T006).
- **US4 (P2)**: Satisfied by US1 — `proxy_set_header X-Forwarded-*` in nginx.conf (T005).
- **US5 (P3)**: Satisfied by Setup + US1 — `.dockerignore` (T001) and multi-stage Dockerfile (T004).

### Within Each Phase

- Phase 2: T002 and T003 are parallel (different files)
- Phase 3: T004 and T005 are parallel (different files); T006 depends on T004 and T005 being defined (references service names and build paths)
- Phase 4: T007 first (creates nginx/Dockerfile), then T008 (updates nginx.conf), then T009 (updates docker-compose.yml to use new image)

### Parallel Opportunities

```text
Phase 1 + Phase 2 can run in parallel:
  T001 (.dockerignore) || T002 (migrate.mjs) || T003 (entrypoint.sh)

Phase 3 parallel pair:
  T004 (Dockerfile) || T005 (nginx.conf)
  Then: T006 (docker-compose.yml)
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (.dockerignore)
2. Complete Phase 2: Foundational (migrate.mjs + entrypoint.sh)
3. Complete Phase 3: User Story 1 (Dockerfile + nginx.conf + docker-compose.yml)
4. **STOP and VALIDATE**: `docker compose up -d` → app works, gzip works, headers forwarded, port configurable, lean image, Astro isolated
5. At this point US1 + US3 + US4 + US5 are all satisfied with gzip-only compression

### Incremental Delivery

1. Complete Setup + Foundational → scripts ready
2. Add US1 → Test independently → Deploy (MVP with gzip compression)
3. Add US2 → Test independently → Deploy (Full compression with Brotli)
4. Each phase adds value without breaking previous phases

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- US3, US4, US5 do not have dedicated phases because their requirements are single configurations within files created for US1
- Commit after each task or logical group
- Stop at any checkpoint to validate independently
