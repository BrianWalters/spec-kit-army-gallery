# Quickstart: Admin Authentication

**Feature**: 001-admin-auth | **Date**: 2026-02-24

## Prerequisites

- Node.js 20+
- npm

## Initial Project Setup

This is a greenfield project. The first task initializes the Astro project and all dependencies.

```bash
# Initialize Astro project (SSR mode, Node adapter)
npm create astro@latest . -- --template minimal

# Install core dependencies
npm install @astrojs/node drizzle-orm better-sqlite3 bcryptjs @inquirer/prompts

# Install dev dependencies
npm install -D drizzle-kit @types/better-sqlite3 @types/bcryptjs typescript vitest playwright @axe-core/playwright
```

### Astro Configuration

Configure `astro.config.mjs` for SSR with the Node adapter:

```javascript
import { defineConfig } from "astro/config";
import node from "@astrojs/node";

export default defineConfig({
  output: "server",
  adapter: node({ mode: "standalone" }),
});
```

### Drizzle Configuration

Create `drizzle.config.ts` at the project root:

```typescript
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./src/db/migrations",
  dialect: "sqlite",
  dbCredentials: {
    url: "./data/app.db",
  },
});
```

## Database Setup

Migrations **must** be applied before running the create-admin script or starting the application.

```bash
# Generate migration from schema
npx drizzle-kit generate

# Apply migrations to create the database tables
npx drizzle-kit migrate
```

## Create an Admin User

The database must be fully migrated before running this script. The script will exit with an error if the required tables do not exist.

```bash
npx tsx scripts/create-admin.ts
```

Follow the interactive prompts to enter a username and password.

## Run the Application

```bash
# Development
npm run dev

# Production build
npm run build
node dist/server/entry.mjs
```

## Run Tests

```bash
# Unit tests
npx vitest run

# E2E tests (requires built app)
npm run build
npx playwright test
```

## Verify Authentication Flow

1. Start the dev server: `npm run dev`
2. Navigate to `http://localhost:4321/admin` — should redirect to `/admin/login`
3. Log in with the admin credentials created above — should redirect to `/admin`
4. Navigate to `/admin/logout` — should terminate session and redirect to `/admin/login`
5. Try accessing `/admin` again — should redirect to `/admin/login`

## Key File Locations

| Purpose | Path |
|---------|------|
| DB schema | `src/db/schema.ts` |
| DB connection factory | `src/db/connection.ts` |
| Auth middleware | `src/middleware/index.ts` |
| Login page | `src/pages/admin/login.astro` |
| Logout endpoint | `src/pages/admin/logout.ts` |
| Admin home page | `src/pages/admin/index.astro` |
| Admin user repository | `src/repositories/AdminUserRepository.ts` |
| Session repository | `src/repositories/SessionRepository.ts` |
| Auth service | `src/auth/AuthService.ts` |
| Password hasher | `src/auth/PasswordHasher.ts` |
| Login form handler | `src/forms/LoginFormHandler.ts` |
| Admin creation script | `scripts/create-admin.ts` |
| Test factories | `tests/factories/` |
| Test fixtures | `tests/fixtures/seed.ts` |
