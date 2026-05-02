# Repository Guidelines

## Project Structure & Module Organization
`src/` contains the main React dashboard, shared UI in `src/components`, API wrappers in `src/api`, mobile-specific screens in `src/mobile`, and nearby hooks, types, and mock data. `admin/src/` holds the admin portal. `server/src/` is the Express API; Prisma schema and migrations live in `server/prisma/`, TimescaleDB helpers in `server/sql/`, and runtime logs in `server/logs/`. Treat `dist/` as generated output, not source.

## Build, Test, and Development Commands
Run commands from the package that owns the code you are changing:

- `cd app && npm run dev` starts the main Vite app on `http://localhost:5173`.
- `cd app/admin && npm run dev` starts the admin UI on `http://localhost:5175`.
- `cd app/server && npm run dev` runs the API on `http://localhost:3001` with `tsx watch`.
- `cd app && npm run build`, `cd app/admin && npm run build`, and `cd app/server && npm run build` build the frontend, admin, and server packages.
- `cd app && npm run lint` runs the main frontend ESLint config.
- `cd app && docker compose up -d` starts PostgreSQL and Redis; use `cd app/server && npm run db:migrate` and `npm run db:seed` after schema changes.

## Coding Style & Naming Conventions
Use TypeScript throughout. Match the existing style: 2-space indentation, semicolons, and `@/` path aliases where configured. Keep React components and pages in PascalCase (`Dashboard.tsx`), hooks in `use-*.ts(x)`, and API or route modules in kebab-case (`health-records.ts`, `alert-rules.ts`). Prefer focused route and service modules over large all-in-one files.

## Testing Guidelines
No automated test framework is committed yet. Until one is added, every change should pass `cd app && npm run lint` plus the relevant build command(s). Manually smoke-test the affected main UI, admin UI, and API endpoints. If you introduce tests, colocate them near the feature as `*.test.ts` or `*.test.tsx`.

## Commit & Pull Request Guidelines
Recent history mostly follows Conventional Commits, often with optional scopes and Chinese summaries. Prefer `type(scope): summary`, for example `feat(server): add audit log routes` or `docs: update env example`. PRs should include a concise description, affected areas (`src/`, `admin/`, `server/`), verification steps, linked issues, and screenshots for visible UI changes. Call out schema, seed, or `.env.example` updates explicitly.

## Security & Configuration Tips
Copy `server/.env.example` to `server/.env` for local setup. Never commit `.env`, generated `dist/`, or runtime logs. Keep CORS origins, JWT secrets, and database URLs environment-specific.
