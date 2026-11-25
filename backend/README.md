# backend

[Fastify](https://fastify.dev/) API written in TypeScript (Node ESM). No database yet.

## Scripts

Run from this folder, or from the repo root with `pnpm --filter backend <script>`.

| Script       | What it does                                        |
| ------------ | --------------------------------------------------- |
| `pnpm dev`   | Start the server with hot reload (`tsx watch`)      |
| `pnpm build` | Compile TypeScript to `dist/` (`tsc`)               |
| `pnpm start` | Run the compiled server (`node dist/server.js`)     |

## Configuration

| Env var | Default     |
| ------- | ----------- |
| `PORT`  | `3000`      |
| `HOST`  | `localhost` |

## Endpoints

| Method | Path          | Response             |
| ------ | ------------- | -------------------- |
| GET    | `/api/health` | `{ "status": "ok" }` |

```sh
curl http://localhost:3000/api/health
```

## Structure

```
src/
├── app.ts      builds the Fastify instance and registers routes
└── server.ts   entry point: starts listening, handles shutdown
```
