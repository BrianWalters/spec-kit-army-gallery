# Data Model: Docker Compose Deployment

**Feature**: 006-docker-compose-deploy
**Date**: 2026-02-26

This feature does not introduce new database entities. The data model describes the infrastructure topology — containers, networks, and volumes — and their relationships.

## Infrastructure Entities

### NGINX Container (`nginx` service)

| Attribute | Value | Source |
|-----------|-------|--------|
| Base image | `nginx:alpine` + `ngx_brotli` dynamic module | Custom Dockerfile (`nginx/Dockerfile`) |
| Internal port | 80 | NGINX config |
| External port | `${PORT:-80}` (host-mapped) | `docker-compose.yml` |
| Networks | `frontend` (external-facing), `backend` (internal) | `docker-compose.yml` |
| Volumes | NGINX config (read-only bind mount) | `docker-compose.yml` |
| Restart policy | `unless-stopped` | `docker-compose.yml` |
| Depends on | `astro` | `docker-compose.yml` |

### Astro Container (`astro` service)

| Attribute | Value | Source |
|-----------|-------|--------|
| Base image | `node:24-alpine` (multi-stage production build) | `Dockerfile` |
| Internal port | 4321 | Astro default (`HOST=0.0.0.0`, `PORT=4321`) |
| External port | None (not published) | `docker-compose.yml` |
| Networks | `backend` only | `docker-compose.yml` |
| Volumes | `db-data` at `/app/data` | `docker-compose.yml` |
| Environment | `NODE_ENV=production`, `PORT=4321`, `HOST=0.0.0.0`, `DATABASE_PATH=/app/data/app.db` | `docker-compose.yml` |
| Restart policy | `unless-stopped` | `docker-compose.yml` |
| Entrypoint | `docker/entrypoint.sh` (runs migrations, then starts server) | `Dockerfile` |

### Docker Networks

| Network | Type | Purpose |
|---------|------|---------|
| `backend` | `internal: true` | Connects NGINX ↔ Astro. Marked internal so containers on this network cannot reach the external internet. Astro is only on this network. |

### Docker Volumes

| Volume | Mount point | Purpose |
|--------|-------------|---------|
| `db-data` | `/app/data` in Astro container | Persists SQLite database (`app.db`) across container restarts and redeployments. |

## Relationships

```text
[Internet] → [Host:${PORT:-80}] → [NGINX :80] → (backend network) → [Astro :4321] → [db-data volume]
```

- NGINX is the sole gateway between the host network and the backend network.
- Astro is only on the `backend` network (internal). It has no route to the host or internet.
- The `db-data` volume is mounted only in the Astro container.

## Network Isolation Model

The `backend` network uses Docker's `internal: true` flag. This means:
1. No container on this network can initiate connections to the outside world.
2. The Astro container cannot be reached from the host network — it has no published ports and its only network is internal.
3. NGINX bridges both worlds: it accepts external traffic on the host-mapped port and forwards it to Astro over the internal backend network.
4. NGINX's `proxy_set_header` directives overwrite (not append) `X-Forwarded-*` headers, preventing header spoofing from external clients.
