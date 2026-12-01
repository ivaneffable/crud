# crud

Monorepo managed with [pnpm workspaces](https://pnpm.io/workspaces).

**Production:** https://crud-frontend-2spu.onrender.com/ (Render free tier, so the first request after idle can be slow).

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
pnpm db:migrate        # apply migrations (from backend/drizzle/)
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

`pnpm db:generate` is only needed after changing `backend/src/db/schema.ts`; it writes a new SQL file to `backend/drizzle/`.

## Deploy

Live at https://crud-frontend-2spu.onrender.com/.

Test deployment on free tiers: [Render](https://render.com) hosts both apps (same Render project, same GitHub repo) and [Neon](https://neon.tech) hosts Postgres.

- **Why Neon:** Render's free Postgres expires after ~30 days. Use Postgres 18 (matches local) in a region near the Render region.
- **Why not Cloudflare Pages:** skipped for simplicity (one provider for both apps). The frontend can move there later without code changes.
- **Free-tier limits:** the Render web service sleeps after ~15 min idle (first request is slow); Neon sleeps after ~5 min and wakes in under a second.

### Backend (Render Web Service)

| Setting           | Value                                                          |
| ----------------- | -------------------------------------------------------------- |
| Language          | Node                                                           |
| Root Directory    | (empty, builds the whole workspace)                            |
| Build Command     | `pnpm install --frozen-lockfile && pnpm --filter backend build` |
| Start Command     | `pnpm --filter backend start`                                  |
| Health Check Path | `/api/health`                                                  |

| Env var        | Value                                                                              |
| -------------- | ---------------------------------------------------------------------------------- |
| `DATABASE_URL` | Neon's direct (non-pooled) connection string, with `sslmode=require`               |
| `HOST`         | `0.0.0.0`, so Render's proxy can reach the server (locally it stays `localhost`)  |
| `NODE_VERSION` | Your local major version (`node -v`)                                               |

- `PORT` is injected by Render; don't set it.
- Only `DATABASE_URL` is read by the backend; Neon's `DATABASE_URL_POOLED` isn't used.
- The health check gates deploys (traffic only switches once it answers); it does not keep the service awake.
- `corepack enable` isn't needed: Render detects pnpm from `pnpm-lock.yaml`. Add a `packageManager` field and `corepack enable` only if lockfile-version errors appear.

### Frontend (Render Static Site)

| Setting           | Value                                                            |
| ----------------- | ---------------------------------------------------------------- |
| Build Command     | `pnpm install --frozen-lockfile && pnpm --filter frontend build` |
| Publish Directory | `frontend/dist`                                                  |
| Env var           | `NODE_VERSION`                                                   |

Redirects/Rewrites, in this order (action **Rewrite**):

1. `/api/*` → `https://<backend>.onrender.com/api/*`. Replaces the Vite dev proxy, so no CORS or `VITE_API_URL` is needed.
2. `/*` → `/index.html`. SPA fallback.

### Migrations

The free tier has no pre-deploy step, so run migrations manually from your machine against Neon (direct string, not pooled):

```sh
DATABASE_URL="<neon direct url>" pnpm db:migrate
```

The inline variable wins over `.env`, because Node's env-file loading doesn't override variables that are already set.
