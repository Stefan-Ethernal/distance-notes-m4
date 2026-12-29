# Report

Distance Notes is finished and on `main`. It converts kilometres to miles and shows the last 10
conversions, newest first.

## What was built

- **Screen at `/`**: a kilometres field, a "Convert" button, the result and the history. It has
  loading, empty and error states, light and dark colours, and fits a phone.
- **`POST /api/conversions`** and **`GET /api/conversions`**, as in the brief. Rounding is half up and
  exact: 5000 km gives 3106.86 miles.
- **Storage** in PostgreSQL through Prisma, with one migration.
- **CI** on GitHub Actions for pull requests and `main`.

The choices and their reasons are in [DECISIONS.md](DECISIONS.md).

## How to run it

Needs Node 24, pnpm, and `DATABASE_URL` set to a PostgreSQL 18 database that you own.

```sh
pnpm install
pnpm db:reset   # creates the schema and deletes every stored conversion
pnpm start      # http://localhost:3000
```

## How to run the tests

```sh
pnpm exec playwright install chromium   # once
pnpm check                              # lint, types, unit, API and browser tests
```

`pnpm test` runs only the unit and API tests, `pnpm test:e2e` only the browser tests. They use their
own schemas in the same database and leave real conversions alone.

## What was verified

- 48 unit and API tests, and 9 Chromium tests that include an automated accessibility check, pass
  locally and in CI.
- A fresh clone of `main` was installed, reset and started with the commands above. Both routes were
  called with valid and invalid values, and the screen was used in a browser.
- An independent AI review found nothing blocking. Its 9 smaller findings were fixed before the merge.

## Known gaps

- **No accounts:** everyone who opens the app shares one history, and anyone can add to it.
- **No rate limiting or security headers.** Add both, and HTTPS, before it is public. No separate
  security review was done.
- **Old conversions are never deleted**; only the last 10 are shown.
- **A decimal comma (`12,5`) is refused** with a message that asks for a point.
- **`pnpm db:reset` does not repair a schema changed by hand.** It applies the migrations and empties
  the table; drop the schema yourself in that case.
- **Prisma is on 7.10**, because `@prisma/client` had no stable version 8 when this was built.
- **Tested in Chromium only**, and not with a real screen reader.
- **No deployment setup:** there is no container image or hosting configuration.

STATUS: DONE
