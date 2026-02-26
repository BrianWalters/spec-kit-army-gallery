# Research: Docker Compose Deployment

**Feature**: 006-docker-compose-deploy
**Date**: 2026-02-26

## R1: NGINX Brotli Support in Docker

**Context**: FR-005 requires Brotli compression. The official `nginx:alpine` Docker image does not include the `ngx_brotli` module.

**Decision**: Build a custom NGINX image from `nginx:alpine` that compiles `ngx_brotli` as a dynamic module against the exact NGINX version in the base image.

**Rationale**: This approach pins to the official NGINX release cycle for security patches while adding only the Brotli module. Dynamic module loading (`load_module`) keeps the build clean and the config explicit about what's loaded.

**Alternatives considered**:
- `fholzer/nginx-brotli` (third-party image): Maintained but introduces an external dependency on a community maintainer. Rejected to stay in control of the image provenance and update cadence.
- gzip-only (skip Brotli): Would satisfy most performance needs but violates FR-005 which explicitly requires Brotli support.
- Alpine system `nginx-mod-http-brotli` package: Incompatible with the official NGINX Docker image — Alpine's package is built against Alpine's own NGINX build, not the official one.

**Build approach**: The NGINX Dockerfile uses a multi-stage build:
1. Builder stage: Clone `ngx_brotli` from `google/ngx_brotli`, compile against the base image's NGINX version using `--with-compat --add-dynamic-module`.
2. Runtime stage: Copy the compiled `.so` module files into the official `nginx:alpine` image's modules directory. Load via `load_module` directives in `nginx.conf`.

## R2: Astro Standalone Server Behavior

**Context**: Need to confirm how `@astrojs/node` standalone mode works for Dockerfile and entrypoint design.

**Decision**: Astro with `@astrojs/node` in standalone mode produces a self-contained Node server at `dist/server/entry.mjs`. Start command: `node dist/server/entry.mjs`.

**Rationale**: Confirmed from the project's `astro.config.mjs` which sets `adapter: node({ mode: "standalone" })`. The standalone server:
- Listens on `HOST` (default `0.0.0.0`) and `PORT` (default `4321`)
- Serves both SSR pages and static assets from `dist/client/`
- Requires `node_modules/` with production dependencies at runtime

**Alternatives considered**: None — standalone mode is already configured and is the correct choice for containerized deployments.

## R3: Database Migrations Without drizzle-kit

**Context**: `npm run migrate` uses `drizzle-kit migrate`, but `drizzle-kit` is a devDependency excluded from the production image (FR-015). Migrations must run automatically on every container start (FR-019).

**Decision**: Use `drizzle-orm`'s built-in `migrate()` function from `drizzle-orm/better-sqlite3/migrator`. Create a standalone `docker/migrate.mjs` script that runs migrations from the SQL files.

**Rationale**: `drizzle-orm` is a production dependency already available in the image. Its `migrate()` function reads the same SQL files and `_journal.json` that `drizzle-kit migrate` uses. No additional dependencies needed.

**Alternatives considered**:
- Move `drizzle-kit` to production dependencies: Rejected — it's a heavy CLI tool (pulls in many sub-dependencies) that has no purpose in production beyond running migrations. The `drizzle-orm` migrator provides the same functionality with zero additional cost.
- Run migrations during Docker image build: Rejected — the database file lives on a persistent volume mounted at runtime, not baked into the image. Build-time migration is impossible.

**Implementation**: The `docker/migrate.mjs` script:
1. Connects to the SQLite database at `DATABASE_PATH` (or default `./data/app.db`)
2. Enables WAL journal mode
3. Calls `migrate(db, { migrationsFolder: './migrations' })` (path relative to production container layout)
4. Closes the database connection
5. Exits — entrypoint proceeds to start the server

Migration SQL files (`src/db/migrations/*.sql` + `meta/`) are copied into the production image at `/app/migrations/`.

## R4: X-Forwarded Header Trust Model

**Context**: FR-012/FR-013 require the Astro container to trust `X-Forwarded-*` headers only from NGINX and reject headers from other sources.

**Decision**: Trust is enforced by the combination of Docker network isolation and NGINX header overwriting. No application-level trust configuration is needed.

**Rationale**:
1. **Network isolation**: The Astro container is attached only to the internal Docker network with no published ports (FR-011). The only way to reach it is through the internal network, and only NGINX is on that network.
2. **NGINX header overwriting**: NGINX uses `proxy_set_header` (not `proxy_add_header`) for `X-Forwarded-*` headers. This overwrites any client-supplied values rather than appending, so even if a malicious client sends fake `X-Forwarded-For`, NGINX replaces it with the actual client IP.
3. **Astro has no trust-proxy config**: `@astrojs/node` does not expose a `trustProxy` setting. It reads headers as-is from the incoming request. Since the only source of requests is NGINX (via network isolation), all headers are inherently trustworthy.

**Alternatives considered**:
- Application-level IP allowlist for trusted proxies: Rejected — unnecessary given Docker network isolation already guarantees only NGINX can reach the Astro container. Adding app-level checks would be defense-in-depth but adds complexity for no practical benefit in a two-container Compose setup.

## R5: Docker Compose Port Configuration

**Context**: FR-008 requires the NGINX public port to be configurable via environment variable. FR-009 sets the default to port 80.

**Decision**: Use the `PORT` environment variable with default 80. Docker Compose interpolates `${PORT:-80}` in the ports mapping.

**Rationale**: `PORT` is the most conventional name for "what port should this service listen on." Docker Compose natively supports `${VAR:-default}` syntax for variable substitution with defaults.

**No leakage risk**: Docker Compose does not automatically pass host environment variables into containers. The `PORT` variable is only used in the `ports:` mapping (Compose-file level interpolation). The Astro container's `PORT` is explicitly set to `4321` in the `environment:` section of the compose file.

**Alternatives considered**:
- `HOST_PORT` or `APP_PORT`: More explicit but non-standard. Rejected in favor of the simpler, conventional `PORT`.
- `.env` file with defaults: Docker Compose already supports `.env` files at the project root. Operators can optionally create one. The `${PORT:-80}` default in the compose file ensures it works without any `.env` file.

## R6: Production Image Size Optimization

**Context**: FR-014/FR-015/FR-016 require a minimal production image with only what's needed to run the app.

**Decision**: Multi-stage Dockerfile with three concerns separated:
1. **Dependencies stage**: Install all npm dependencies (for building)
2. **Build stage**: Run `astro build` to produce `dist/`
3. **Production stage**: Fresh `node:24-alpine` with only `npm ci --omit=dev`, built `dist/`, migration files, and entrypoint script

**Rationale**: Multi-stage builds are the standard Docker practice for producing minimal images. Each stage discards everything not explicitly copied forward.

**Files excluded from production image** (via `.dockerignore` + multi-stage):
- `tests/` (all test files, factories, fixtures)
- `scripts/` (create-admin.ts, fixtures.ts — dev/setup scripts)
- `node_modules/` (rebuilt with `--omit=dev` in production stage)
- `.git/`, `.specify/`, `specs/`, `.cursor/`, `.idea/`
- `vitest.config.ts`, `playwright.config.ts`, `drizzle.config.ts`
- `tsconfig.json` (not needed at runtime — Astro builds to JS)
- `src/` (not needed — `dist/` contains the built output)

**Files included in production image**:
- `dist/` (built Astro server + client assets)
- `node_modules/` (production dependencies only)
- `package.json` (required by Node module resolution)
- `migrations/` (SQL files from `src/db/migrations/`)
- `docker/entrypoint.sh` (startup script)
- `docker/migrate.mjs` (migration runner)

**Native module consideration**: `better-sqlite3` requires native compilation. The `node:24-alpine` image needs `python3`, `make`, and `g++` for the build. These are installed only in the dependencies stage and are not present in the production stage. The compiled `.node` binary is carried through `node_modules/` into the production stage.

## R7: Container Restart Policy

**Context**: FR-017 requires automatic restart on crash.

**Decision**: Use `restart: unless-stopped` for the Astro container and `restart: unless-stopped` for the NGINX container.

**Rationale**: `unless-stopped` restarts on crash but respects intentional `docker compose stop` commands. This avoids crash loops during maintenance while meeting the automatic recovery requirement.

**Alternatives considered**:
- `restart: always`: Would restart even after manual stop, complicating maintenance. Rejected.
- `restart: on-failure` with `max_retries`: Provides crash loop protection but stops the container permanently after N failures. The operator would need to manually intervene. Rejected — the spec says "without manual intervention."
