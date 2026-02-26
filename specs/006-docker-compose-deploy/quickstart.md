# Quickstart: Docker Compose Deployment

**Feature**: 006-docker-compose-deploy
**Date**: 2026-02-26

## Files to Create

| File | Purpose |
|------|---------|
| `docker-compose.yml` | Compose configuration defining `nginx` and `astro` services, internal network, and database volume |
| `Dockerfile` | Multi-stage build for the Astro production image |
| `.dockerignore` | Excludes tests, fixtures, factories, dev files from build context |
| `nginx/Dockerfile` | Custom NGINX image with `ngx_brotli` dynamic module |
| `nginx/nginx.conf` | NGINX config: reverse proxy, gzip, Brotli, `X-Forwarded-*` headers |
| `docker/entrypoint.sh` | Astro container entrypoint: run migrations then start server |
| `docker/migrate.mjs` | Standalone migration runner using `drizzle-orm` migrate API |

## Files to Modify

None. This feature is purely additive — no existing files need changes.

## Implementation Order

### Step 1: `.dockerignore`

Create at repo root. Exclude everything not needed in the Astro build context:
- `tests/`, `scripts/`, `specs/`, `.specify/`, `.git/`, `.cursor/`, `.idea/`
- `node_modules/`, `dist/`, `data/`, `test-results/`
- Dev config files: `vitest.config.ts`, `playwright.config.ts`
- Markdown files, Docker files for NGINX

### Step 2: `docker/migrate.mjs`

Standalone ESM script that:
- Imports `better-sqlite3` and `drizzle-orm`
- Opens the database at `DATABASE_PATH` (or `./data/app.db`)
- Enables WAL journal mode
- Calls `migrate()` from `drizzle-orm/better-sqlite3/migrator`
- Points at `./migrations/` folder (relative to container working dir `/app`)
- Closes the connection and exits

### Step 3: `docker/entrypoint.sh`

Shell script that runs as the container's entrypoint:
1. `node migrate.mjs` — run migrations
2. `exec node dist/server/entry.mjs` — start Astro (exec replaces shell so signals propagate)

### Step 4: `Dockerfile` (Astro)

Multi-stage build:
1. **deps** stage: `node:24-alpine`, install build tools (`python3`, `make`, `g++`), copy `package.json` + `package-lock.json`, run `npm ci`
2. **build** stage: Copy source (`src/`, `public/`, `astro.config.mjs`, `tsconfig.json`), run `npm run build`
3. **production** stage: Fresh `node:24-alpine`, `npm ci --omit=dev`, copy `dist/` from build, copy `src/db/migrations/` to `migrations/`, copy `docker/entrypoint.sh` and `docker/migrate.mjs`, set `NODE_ENV=production`, expose 4321, set entrypoint

### Step 5: `nginx/nginx.conf`

NGINX configuration:
- Load `ngx_http_brotli_filter_module.so` and `ngx_http_brotli_static_module.so`
- gzip on; configure compression level, min length, and MIME types
- Brotli on; configure compression quality and MIME types
- Upstream: `astro:4321`
- `proxy_pass http://astro:4321`
- `proxy_set_header Host $host`
- `proxy_set_header X-Forwarded-For $remote_addr` (overwrite, not append)
- `proxy_set_header X-Forwarded-Proto $scheme`
- `proxy_set_header X-Forwarded-Host $host`
- `proxy_set_header X-Real-IP $remote_addr`

### Step 6: `nginx/Dockerfile`

Multi-stage build:
1. **builder** stage: `nginx:alpine` base, install build dependencies, clone `google/ngx_brotli`, compile dynamic modules against the NGINX version in the base image
2. **runtime** stage: Fresh `nginx:alpine`, copy compiled `.so` modules from builder, copy `nginx.conf`

### Step 7: `docker-compose.yml`

Compose configuration:
- `astro` service: build from `Dockerfile`, environment variables (`NODE_ENV`, `PORT`, `HOST`, `DATABASE_PATH`), `db-data` volume at `/app/data`, `backend` network only, `restart: unless-stopped`, no published ports
- `nginx` service: build from `nginx/Dockerfile`, `ports: ["${PORT:-80}:80"]`, `backend` network, `depends_on: [astro]`, `restart: unless-stopped`
- Networks: `backend` with `internal: true`
- Volumes: `db-data` (named volume)

## Verification Checklist

After implementation, verify:

1. `docker compose up -d` starts both containers successfully
2. `curl http://localhost` returns the application's home page
3. `curl -H "Accept-Encoding: gzip" -I http://localhost` shows `Content-Encoding: gzip`
4. `curl -H "Accept-Encoding: br" -I http://localhost` shows `Content-Encoding: br`
5. `PORT=3000 docker compose up -d` makes app accessible on port 3000
6. `docker compose exec astro sh -c "ls /app/tests"` fails (directory doesn't exist)
7. `docker compose exec astro sh -c "echo \$NODE_ENV"` outputs `production`
8. Database persists after `docker compose down && docker compose up -d`
9. Astro container auto-restarts after `docker compose exec astro kill 1`
