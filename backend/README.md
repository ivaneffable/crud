# backend

[Fastify](https://fastify.dev/) API written in TypeScript (Node ESM). Postgres runs locally via Docker (see the root README); no database client is wired up yet.

## Scripts

Run from this folder, or from the repo root with `pnpm --filter backend <script>`.

| Script       | What it does                                        |
| ------------ | --------------------------------------------------- |
| `pnpm dev`   | Start the server with hot reload (`tsx watch`)      |
| `pnpm build` | Compile TypeScript to `dist/` (`tsc`)               |
| `pnpm start` | Run the compiled server (`node dist/server.js`)     |

## Configuration

Read in `src/config.ts`. `pnpm dev` and `pnpm start` load the root `.env` if it exists
(Node's `--env-file-if-exists=../.env`, no dotenv dependency).

| Env var        | Default     | Notes                                   |
| -------------- | ----------- | --------------------------------------- |
| `PORT`         | `3000`      |                                         |
| `HOST`         | `localhost` |                                         |
| `DATABASE_URL` | (unset)     | Optional for now; not used by code yet  |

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
├── config.ts   reads environment variables
└── server.ts   entry point: starts listening, handles shutdown
```
