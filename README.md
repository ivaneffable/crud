# crud

Monorepo managed with [pnpm workspaces](https://pnpm.io/workspaces).

## Structure

```
crud/
├── frontend/   React + TypeScript SPA, bundled with Vite, styled with CSS Modules
├── backend/    Fastify API in TypeScript, Drizzle ORM on Postgres
├── docker-compose.yml   local Postgres (the only thing running in Docker)
├── .env.example         template for .env (DB credentials, DATABASE_URL)
├── package.json
└── pnpm-workspace.yaml
```

## Prerequisites

- Node (developed on v26) and pnpm
- [OrbStack](https://orbstack.dev/) (or Docker Desktop) for the local Postgres

## Getting started

```sh
pnpm install
cp .env.example .env   # first time only
pnpm db:up             # start Postgres and wait until it is healthy
pnpm db:generate       # first time / after schema changes: create SQL migration
pnpm db:migrate        # apply migrations
pnpm dev
```

`pnpm dev` starts both apps in parallel:

- Frontend (Vite): http://localhost:5173 (proxies `/api` to the backend)
- Backend (Fastify): http://localhost:3000, `GET /api/health` and issues CRUD under `/api/issues` (see `backend/README.md`)
- Postgres: `localhost:5433` (bound to 127.0.0.1 only), user/password/db `crud`

The backend loads the root `.env` automatically (Node's `--env-file-if-exists`).

## Scripts (run from the root)

| Script                | What it does                                  |
| --------------------- | --------------------------------------------- |
| `pnpm dev`            | Run frontend and backend dev servers together |
| `pnpm dev:frontend`   | Run only the frontend dev server              |
| `pnpm dev:backend`    | Run only the backend dev server (hot reload)  |
| `pnpm build`          | Build frontend and backend                    |
| `pnpm build:frontend` | Type-check and build the frontend             |
| `pnpm build:backend`  | Compile the backend to `backend/dist`         |
| `pnpm start:backend`  | Run the compiled backend                      |
| `pnpm lint`           | Lint the frontend (oxlint)                    |
| `pnpm preview`        | Preview the frontend production build         |
| `pnpm db:up`          | Start Postgres in Docker and wait until ready |
| `pnpm db:down`        | Stop Postgres (data is kept)                  |
| `pnpm db:reset`       | Stop Postgres, delete its data, start fresh   |
| `pnpm db:logs`        | Follow the Postgres logs                      |
| `pnpm db:psql`        | Open a `psql` shell inside the container      |
| `pnpm db:generate`    | Generate a migration from the Drizzle schema  |
| `pnpm db:migrate`     | Apply pending migrations                      |
| `pnpm db:studio`      | Open Drizzle Studio                           |
