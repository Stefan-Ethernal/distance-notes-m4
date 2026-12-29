# Distance Notes

Converts kilometres to miles and remembers the last 10 conversions.

## Run

Needs Node 24, pnpm, and PostgreSQL 18 with `DATABASE_URL` pointing to a database you own.

```sh
export DATABASE_URL=postgresql://user:password@localhost:5432/distance_notes
pnpm install
pnpm db:reset   # creates the schema and deletes every stored conversion
pnpm start      # builds, then serves everything on http://localhost:3000 (PORT changes the port)
```

Use `pnpm db:deploy` instead of `db:reset` to update the schema and keep the data.

## Develop

- `pnpm start` runs the API; `pnpm dev:web` beside it serves the screen with hot reload.
- `pnpm check` runs everything CI runs: lint, types, unit and API tests, browser tests.
- `pnpm test` runs the unit and API tests; `pnpm test:e2e` the browser tests. The first time, run
  `pnpm exec playwright install chromium`.
- Tests use the schemas `test_api` and `test_e2e` in the same database. Real conversions, in
  `public`, are not touched.
- After a change to `prisma/schema.prisma`, run `pnpm db:migrate`, and add a new table to
  `prisma/empty.sql`.

## Layout

| Path                 | Content                                                           |
| -------------------- | ----------------------------------------------------------------- |
| `server/src`         | NestJS API; the conversion itself is `conversions/km-to-miles.ts` |
| `web/src`            | React screen                                                      |
| `prisma`             | Database schema and migrations                                    |
| `server/test`, `e2e` | API tests, browser tests                                          |

## API

| Request                                       | Answer                                                           |
| --------------------------------------------- | ---------------------------------------------------------------- |
| `POST /api/conversions` with `{"km": "12.5"}` | 201 `{"id": 1, "km": "12.5", "miles": "7.77", "createdAt": "…"}` |
| `GET /api/conversions`                        | 200, an array of the last 10, newest first                       |
| Any error                                     | `{"code", "message"}`; an invalid `km` is 400 `VALIDATION_ERROR` |

Choices and their reasons are in [DECISIONS.md](DECISIONS.md).
