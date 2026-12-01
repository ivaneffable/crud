# backend

[Fastify](https://fastify.dev/) API written in TypeScript (Node ESM). Postgres (local Docker, see the root README) accessed with [Drizzle ORM](https://orm.drizzle.team/) over the [postgres.js](https://github.com/porsager/postgres) driver.

## Scripts

Run from this folder, or from the repo root with `pnpm --filter backend <script>`.

| Script       | What it does                                        |
| ------------ | --------------------------------------------------- |
| `pnpm dev`   | Start the server with hot reload (`tsx watch`)      |
| `pnpm build` | Compile TypeScript to `dist/` (`tsc -p tsconfig.build.json`) |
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
| `DATABASE_URL` | (unset)     | Required by the `/api/issues` routes and `db:migrate`/`db:studio` |

## Endpoints

| Method | Path              | Body / query                                            | Success                | Errors          |
| ------ | ----------------- | ------------------------------------------------------- | ---------------------- | --------------- |
| GET    | `/api/health`     |                                                         | 200 `{ "status": "ok" }` |               |
| GET    | `/api/issues`     | query: `status?`, `limit?` (1-500, default 100), `offset?` | 200 `Issue[]`, newest `updatedAt` first | 400 |
| GET    | `/api/issues/:id` |                                                         | 200 `Issue`            | 400, 404        |
| POST   | `/api/issues`     | `{ id?, title, description?, status? }`                 | 201 `Issue`            | 400, 409        |
| PATCH  | `/api/issues/:id` | at least one of `{ title, description, status }`        | 200 `Issue`            | 400, 404        |
| DELETE | `/api/issues/:id` |                                                         | 204 (no body)          | 400, 404        |

`Issue` is `{ id, title, description, status, createdAt, updatedAt }` (timestamps as ISO 8601 strings).

Rules (the schemas live in [`@crud/api-schema`](../packages/api-schema), shared with the frontend):

- `id` must be a UUID everywhere (otherwise 400). On `POST` it is optional: clients may generate it
  (local-first), and an id that already exists returns 409.
- `title`: required on create, 1-255 chars, must not be blank; it is trimmed before saving.
- `description`: up to 50,000 chars, defaults to `""`.
- `status`: one of `backlog`, `todo`, `in_progress`, `done`, `canceled` (the shared `issueStatuses`, which also define the DB enum); defaults to `backlog`.
- Unknown body fields are rejected with a 400 (the zod schemas use `.strict()`).
- Errors use Fastify's shape: `{ "statusCode": 404, "error": "Not Found", "message": "Issue … not found" }`.

```sh
# Health
curl http://localhost:3000/api/health

# Create (server-generated id)
curl -X POST http://localhost:3000/api/issues \
  -H 'content-type: application/json' \
  -d '{"title":"First issue","description":"Hello","status":"todo"}'

# Create with a client-generated id
curl -X POST http://localhost:3000/api/issues \
  -H 'content-type: application/json' \
  -d "{\"id\":\"$(uuidgen | tr A-Z a-z)\",\"title\":\"Made offline\"}"

# List (optionally filtered / limited)
curl 'http://localhost:3000/api/issues'
curl 'http://localhost:3000/api/issues?status=todo&limit=20&offset=0'

# Get, update, delete
curl http://localhost:3000/api/issues/<id>
curl -X PATCH http://localhost:3000/api/issues/<id> \
  -H 'content-type: application/json' \
  -d '{"status":"done"}'
curl -X DELETE http://localhost:3000/api/issues/<id>
```

## Database

Schema lives in `src/db/schema.ts`. The `issue_status` enum values come from `issueStatuses` in
`@crud/api-schema`. When you add or change a column, also update `issueSchema` in
`packages/api-schema/src/issues.ts`; otherwise `tsc` fails on the drift check in
`src/schemas/issues.ts`. After changing it:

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
├── routes/
│   └── issues.ts   /api/issues CRUD plugin (handlers)
├── schemas/
│   └── issues.ts   re-exports @crud/api-schema + compile-time check against the Drizzle table
└── server.ts       entry point: starts listening, handles shutdown
```
