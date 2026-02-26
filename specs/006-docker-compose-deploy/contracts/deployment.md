# Deployment Contract

**Feature**: 006-docker-compose-deploy
**Date**: 2026-02-26

This document defines the operator-facing interface for deploying the Spec Kit Army Builder application.

## Environment Variables

| Variable | Required | Default | Scope | Description |
|----------|----------|---------|-------|-------------|
| `PORT` | No | `80` | Compose file (host port mapping) | The host port NGINX listens on. |
| `DATABASE_PATH` | No | `/app/data/app.db` | Astro container | Path to the SQLite database file inside the container. Typically left at default since the `db-data` volume mounts to `/app/data`. |

## Commands

| Action | Command | Notes |
|--------|---------|-------|
| Start (default port 80) | `docker compose up -d` | Builds images on first run. Detached mode. |
| Start (custom port) | `PORT=3000 docker compose up -d` | NGINX listens on host port 3000. |
| Stop | `docker compose down` | Stops containers. Database volume preserved. |
| Stop + remove data | `docker compose down -v` | Destroys the `db-data` volume. All data lost. |
| Rebuild after code change | `docker compose up -d --build` | Rebuilds both images from source. |
| View logs | `docker compose logs -f` | Follow logs from both containers. |
| View Astro logs only | `docker compose logs -f astro` | |
| View NGINX logs only | `docker compose logs -f nginx` | |

## Ports

| Service | Container port | Host port | Configurable |
|---------|---------------|-----------|-------------|
| NGINX | 80 | `${PORT:-80}` | Yes, via `PORT` env var |
| Astro | 4321 | Not published | No — internal only |

## Volumes

| Volume | Container path | Purpose |
|--------|---------------|---------|
| `db-data` | `/app/data` (Astro) | SQLite database persistence |

## Startup Sequence

1. Docker Compose starts both containers.
2. Astro container entrypoint runs `node migrate.mjs` (idempotent database migrations).
3. Astro container starts `node dist/server/entry.mjs` (Astro standalone server on port 4321).
4. NGINX proxies incoming requests on port 80 to `astro:4321` over the internal backend network.

## Prerequisites

- Docker Engine 20.10+ with Docker Compose v2 (`docker compose` subcommand)
- Linux-based host (the images are built for linux/amd64)
- Upstream TLS termination if HTTPS is required (NGINX serves plain HTTP only)
