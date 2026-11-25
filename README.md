# crud

Monorepo managed with [pnpm workspaces](https://pnpm.io/workspaces).

## Structure

```
crud/
├── frontend/   React + TypeScript SPA, bundled with Vite, styled with CSS Modules
├── backend/    Fastify API in TypeScript (no database yet)
├── package.json
└── pnpm-workspace.yaml
```

## Getting started

```sh
pnpm install
pnpm dev
```

`pnpm dev` starts both apps in parallel:

- Frontend (Vite): http://localhost:5173
- Backend (Fastify): http://localhost:3000, test endpoint `GET /api/health`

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
