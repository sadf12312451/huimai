# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository Layout

This is a **three-package monorepo** (no workspace tooling — each package has its own `package.json` and `node_modules`). Always `cd` into the package whose code you are changing before running scripts.

- `./` (root) — main React 19 dashboard ("大屏" / 大屏监控). The `src/` directory at the repo root belongs to this package.
- `admin/` — separate Vite + React admin portal (management console).
- `server/` — Express + Prisma API. Owns the database schema, TimescaleDB SQL, WebSocket, cron jobs, and audit middleware.
- `src/mobile/` — mobile-specific pages/components inside the main package, gated at runtime by viewport width (≤1024px) in `src/App.tsx`. There is no separate mobile build; the same bundle serves both.

## Commands

Run from the package directory:

```bash
# Main dashboard (root) — Vite dev server on http://localhost:5173
npm run dev
npm run build      # tsc -b && vite build
npm run lint       # ESLint (only configured here, not in admin/server)

# Admin portal — Vite dev server on http://localhost:5175
cd admin && npm run dev
cd admin && npm run build

# Backend API — tsx watch on http://localhost:3001
cd server && npm run dev
cd server && npm run build         # tsc → dist/
cd server && npm start             # node dist/index.js
cd server && npm run db:migrate    # prisma migrate dev
cd server && npm run db:seed       # prisma db seed (runs prisma/seed.ts)
cd server && npm run db:studio
cd server && npm run db:migrate-roles   # one-off: tsx prisma/migrate-roles.ts
```

Database/Redis via Docker (run from repo root):

```bash
docker compose up -d        # postgres + redis
docker compose down -v      # destructive: also drops data volumes
```

There is no automated test framework. Verify changes with `npm run lint` (root) plus the build in any package you touched, then smoke-test the UI / API manually.

## Architecture

### Frontend routing (main dashboard)

The main app does **not** use react-router for top-level navigation. `src/App.tsx` holds `currentPage` and `navParams` in `useState` and dispatches via a `switch` on the page key. To add a page:

1. Create the component in `src/pages/`, export it from `src/pages/index.ts`.
2. Add a `case` in `App.tsx`'s `renderPage()`.
3. Add a menu entry in `src/components/layout/Sidebar.tsx`.

Navigation between pages goes through the `onNavigate(page, params?)` prop drilled from `App.tsx` into pages. `react-router-dom` is installed but only used inside `admin/` and a few isolated places — do not introduce it into the main app's top-level navigation without a deliberate plan.

### Mobile vs desktop

`App.tsx` switches between `MobileLayout` (under `src/mobile/`) and the desktop sidebar layout based on `window.innerWidth <= 1024`, with a `forceDesktop` toggle. Mobile pages have their own tab system (`MobileTab` = alerts | tasks | elderly | messages | profile), separate from the desktop `currentPage` state. The mobile tree also has a `LargeTextProvider` (大字版/elderly mode).

### Theming

`useTheme` (`src/hooks/use-theme.tsx`) toggles a `data-theme` attribute and CSS variables, persisted to localStorage. Don't hardcode colors — use the CSS variables defined in `src/index.css`.

### API layer

- Frontend calls go through `src/api/*.ts` modules, all built on `src/api/client.ts` (a thin `fetch` wrapper). Vite proxies `/api` → `http://localhost:3001` (see `vite.config.ts`). The admin portal proxies `/api` and `/uploads` to the same backend.
- The frontend ships Mock data in `src/data/mock.ts` so the UI can run standalone without the backend; some pages still consume mocks directly. When wiring a new page, prefer the API client and treat mocks as a fallback.

### Backend structure

`server/src/index.ts` is the entry point. It:

- Applies CORS (origins from `CORS_ORIGIN`, comma-separated), JSON parsing, `express-rate-limit` (500 req / 15 min), `auditMiddleware`, and request logging via `winston` (`services/logger.ts`).
- **Dynamically imports** every route module under `routes/` with top-level `await import(...)` — this is intentional (ESM with `"type": "module"`); preserve that pattern when adding routes.
- Initializes Socket.IO via `services/websocket.ts` and starts `node-cron` jobs via `services/cron.ts` after Express is wired.
- Serves `/uploads` as static from `<cwd>/uploads` (used by `routes/upload.ts` + `multer`).

Auth: `middleware/auth.ts` verifies JWTs (`JWT_SECRET`); `routes/auth.ts` issues them. `bcryptjs` hashes passwords. `middleware/audit.ts` writes to the `audit_logs` table.

Prisma client is a singleton at `server/src/prisma.ts` — always import from there, never instantiate `new PrismaClient()` ad-hoc.

### Data layer

PostgreSQL holds business tables managed by Prisma (`server/prisma/schema.prisma`). TimescaleDB extends the same database and owns `vital_sign_raw` (hypertable) plus continuous aggregates and retention policies — these live in raw SQL under `server/sql/01_timescaledb.sql`, `02_continuous_aggregates.sql`, `03_retention_policies.sql` and must be applied manually via `psql` after `prisma migrate`. Prisma does not manage the timescale objects; do not try to model them in `schema.prisma`.

Redis (`services/redis.ts`) is used for short-TTL caching of dashboard/vitals/alerts queries and for WebSocket pub-sub. TTLs are documented in the README's "Redis 缓存策略" table.

### Validation & types

- Server input validation: Zod schemas in `server/src/validations/index.ts`.
- Frontend forms: `react-hook-form` + `@hookform/resolvers` + `zod`.
- Frontend domain types: `src/types/index.ts` (note: these are hand-maintained and may diverge from Prisma models — when in doubt, the Prisma schema is authoritative for the DB shape).

## Conventions

- TypeScript everywhere; 2-space indent; semicolons; `@/` alias → `src/` (configured in `tsconfig.json` and `vite.config.ts`, applies to the **main** package only — `admin/` and `server/` use relative imports).
- File naming: PascalCase for React components/pages (`Dashboard.tsx`), `use-*.ts(x)` for hooks, kebab-case for route/service modules (`health-records.ts`, `alert-rules.ts`).
- Commits follow Conventional Commits with optional scope; summaries are often Chinese (e.g., `feat(server): add audit log routes`, `feat(手机端): ...`).
- shadcn/ui components live in `src/components/ui/` and are vendored — edit them in place rather than re-installing.

## Environment

Backend reads `server/.env` (template at `server/.env.example`). Required vars: `DATABASE_URL`, `TIMESCALE_URL` (typically same DSN as `DATABASE_URL`), `REDIS_URL`, `PORT`, `CORS_ORIGIN`, `JWT_SECRET`, `NODE_ENV`. The frontend has no required env vars in dev — Vite's proxy handles API routing.
