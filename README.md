# crud

Monorepo managed with [pnpm workspaces](https://pnpm.io/workspaces).

**Production:** https://crud-frontend-2spu.onrender.com/ (Render free tier, so the first request after idle can be slow).

## Structure

```
crud/
├── frontend/   React + TypeScript SPA, bundled with Vite, styled with CSS Modules
├── backend/    Fastify API in TypeScript, Drizzle ORM on Postgres
├── packages/
│   └── api-schema/   @crud/api-schema: zod schemas + types for the HTTP API, used by both apps
├── docker-compose.yml   local Postgres (the only thing running in Docker)
├── .env.example         template for .env (DB credentials, DATABASE_URL)
├── package.json
└── pnpm-workspace.yaml
```

### `@crud/api-schema`

The API shapes (`Issue`, statuses, create/update bodies, list query) are defined once, as plain zod
schemas with no Drizzle or Postgres code, so the frontend can import them safely.

- The backend validates requests and serializes responses with these schemas, and builds the
  `issue_status` Postgres enum from the shared `issueStatuses`. A compile-time check in
  `backend/src/schemas/issues.ts` makes `tsc` fail if the Drizzle table and the API schema drift apart.
- The frontend only imports types and the zod-free status list (`useIssues/types.ts`), so zod is
  not bundled.
- The package ships TypeScript source with no build step: Vite compiles it for the frontend, and the
  backend's `tsc` type-checks it while plain Node runs it through built-in type stripping (Node 22.18+).
  Relative imports inside the package therefore use `.ts` extensions, and only erasable TypeScript
  syntax is allowed (no `enum` or `namespace`).

#### Schema drift check

`backend/src/schemas/issues.ts` compares the Drizzle row type with the zod-inferred type at the type
level (no runtime code):

```ts
type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;
type Expect<T extends true> = T;

export type IssueRowMatchesApiSchema = Expect<Same<IssueRow, IssueRecord>>;
export type IssueStatusMatchesApiSchema = Expect<Same<IssueStatusColumn, IssueStatus>>;
```

- `IssueRow` is `typeof issues.$inferSelect` (Drizzle); `IssueRecord` is inferred from `issueSchema`.
- `Same` is `true` only if both types are mutually assignable, so an added, removed or renamed column,
  or a changed type or nullability on either side, turns it `false` and `tsc` fails with
  "Type 'false' does not satisfy the constraint 'true'".
- It runs on every backend type-check: the editor, `pnpm --filter backend build` and the Render build.
- Not covered, because they are not part of the TypeScript types: zod-only rules (title 1–255 chars,
  description ≤ 50,000), default values (defined in both zod and Drizzle), and whether the real
  database has the latest migration applied (`pnpm db:generate` should report no changes).

## Prerequisites

- Node (developed on v26, 22.18+ required for `@crud/api-schema` at runtime) and pnpm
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

## Grouping

The issue list is grouped by status, like Linear's default view.

- Groups appear in Linear's order: **In Progress, Todo, Backlog, Done, Canceled**. Groups with no issues are hidden; an empty list shows "No issues yet".
- Inside a group, issues are newest first.
- Each group has a sticky header with the status icon, name and issue count.
- Click a header to collapse or expand its group; **Alt+click** collapses or expands every group. Collapsed groups are remembered per browser (localStorage key `crud.issueGroups.collapsed`); if that value is missing or unreadable, all groups start expanded.
- `J` / `K` follow the on-screen order and skip collapsed groups. When an issue's status changes it moves to its new group and stays highlighted; if its group is collapsed, the highlight moves to a nearby visible issue.
- Code: `frontend/src/useIssueGroups/` (grouping and collapsed state) and `frontend/src/IssueList/` (`GroupHeader`, `IssueRow`).

## Keyboard shortcuts

Linear-style shortcuts on the issue list. Press **?** (or the **?** button in the header) for the full list.

| Keys                          | Action                                         |
| ----------------------------- | ---------------------------------------------- |
| `J` / `K`                     | Move the highlighted row down / up (skips collapsed groups) |
| `Enter`                       | Open the highlighted issue                     |
| `C`                           | Focus the create input                         |
| `S`                           | Change the highlighted issue's status (menu: `J`/`K` or arrows + `Enter`, `1`–`5`, `Esc`) |
| `⌘⌫` (Ctrl+Backspace)         | Delete the highlighted issue (with undo)       |
| `⌘Z` (Ctrl+Z)                 | Undo the latest delete                         |
| `?`                           | Show the shortcuts window                      |
| `Esc`                         | Close the window or editor, else clear highlight |

- Shortcuts are ignored while typing in a field (`Esc` leaves the create input, which is focused on load).
- Hints: the `?` window, a `C` badge in the create input, and the keys in button tooltips.
- Code: `frontend/src/useKeyboardShortcuts/` (key handling, highlight state, the shortcut list) and
  `frontend/src/ShortcutHelp/` (the `?` window).

## Delete and undo

Deleting an issue (trash icon on a row, or **Delete** in the editor) hides it at once and shows an
undo toast. The `DELETE /api/issues/:id` request is only sent when the 5 s undo window ends, so
**Undo** (or ⌘Z / Ctrl+Z outside text fields) just cancels a timer; nothing is restored on the server.

- Hovering or focusing the toast pauses the window. Each delete gets its own toast (max 3 shown).
- Pending deletes are sent immediately, with `fetch(..., { keepalive: true })`, when the tab is
  hidden or closed, so they aren't lost.
- A failed DELETE puts the issue back and shows an error toast; a 404 counts as already deleted.
- Logic lives in `frontend/src/useIssues/useDeleteQueue.ts`; the toasts in `frontend/src/Toasts/`.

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
