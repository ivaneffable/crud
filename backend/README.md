# backend

[Fastify](https://fastify.dev/) API written in TypeScript (Node ESM). Postgres (local Docker, see the root README) accessed with [Drizzle ORM](https://orm.drizzle.team/) over the [postgres.js](https://github.com/porsager/postgres) driver.

## Scripts

Run from this folder, or from the repo root with `pnpm --filter backend <script>`.

| Script       | What it does                                        |
| ------------ | --------------------------------------------------- |
| `pnpm dev`   | Start the server with hot reload (`tsx watch`)      |
| `pnpm build` | Compile TypeScript to `dist/` (`tsc`)               |
| `pnpm start` | Run the compiled server (`node dist/server.js`)     |
| `pnpm db:generate` | Generate a SQL migration in `drizzle/` from `src/db/schema.ts` |
| `pnpm db:migrate`  | Apply pending migrations to the database (needs `pnpm db:up`)   |
| `pnpm db:studio`   | Open Drizzle Studio to browse the data                         |

## Configuration

Read in `src/config.ts`. `pnpm dev` and `pnpm start` load the root `.env` if it exists
(Node's `--env-file-if-exists=../.env`, no dotenv dependency). `drizzle.config.ts` loads the same
file with `process.loadEnvFile`, since drizzle-kit does not read `.env` by itself.

| Env var        | Default     | Notes                                   |
| -------------- | ----------- | --------------------------------------- |
| `PORT`         | `3000`      |                                         |
| `HOST`         | `localhost` |                                         |
| `DATABASE_URL` | (unset)     | Needed once code uses the DB, and for `db:migrate`/`db:studio` |

## Endpoints

| Method | Path          | Response             |
| ------ | ------------- | -------------------- |
| GET    | `/api/health` | `{ "status": "ok" }` |

```sh
curl http://localhost:3000/api/health
```

## Database

Schema lives in `src/db/schema.ts`. After changing it:

```sh
pnpm db:generate   # writes a new SQL migration to drizzle/ (commit it)
pnpm db:migrate    # applies it to the local Postgres
```

### `issues`

| Column        | Type                     | Notes                                             |
| ------------- | ------------------------ | ------------------------------------------------- |
| `id`          | `uuid` PK                | `gen_random_uuid()` default; clients may send ids |
| `title`       | `text` not null          |                                                   |
| `description` | `text` not null, `''`    | empty string means "no description"               |
| `status`      | `issue_status` enum      | `backlog`, `todo`, `in_progress`, `done`, `canceled`; default `backlog` |
| `created_at`  | `timestamptz` not null   | default `now()`                                   |
| `updated_at`  | `timestamptz` not null   | default `now()`, bumped by Drizzle on update      |

Indexes: `status` and `updated_at`.

## Structure

```
drizzle/            generated SQL migrations (created by db:generate)
drizzle.config.ts   drizzle-kit config
src/
├── app.ts          builds the Fastify instance and registers routes
├── config.ts       reads environment variables
├── db/
│   ├── index.ts    lazy Drizzle + postgres.js client (getDb, closeDb)
│   └── schema.ts   tables and enums
└── server.ts       entry point: starts listening, handles shutdown
```
