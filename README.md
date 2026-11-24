# crud

Monorepo managed with [pnpm workspaces](https://pnpm.io/workspaces).

## Structure

```
crud/
├── frontend/   React + TypeScript SPA, bundled with Vite, styled with CSS Modules
├── backend/    Placeholder, stack still to be decided
├── package.json
└── pnpm-workspace.yaml
```

## Getting started

```sh
pnpm install
pnpm dev
```

`pnpm dev` starts the Vite dev server for the frontend (http://localhost:5173 by default).

## Scripts (run from the root)

| Script               | What it does                          |
| -------------------- | ------------------------------------- |
| `pnpm dev`           | Run the frontend dev server           |
| `pnpm dev:frontend`  | Same as above                         |
| `pnpm build`         | Type-check and build the frontend     |
| `pnpm build:frontend`| Same as above                         |
| `pnpm lint`          | Lint the frontend (oxlint)            |
| `pnpm preview`       | Preview the frontend production build |
