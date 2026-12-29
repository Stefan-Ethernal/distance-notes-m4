# Decisions

Each entry gives the decision, the options, and the reason.

## Product

1. **Miles are computed with integers, not floats.** Options: `number` with `toFixed`, a decimal
   library, `BigInt`. 5000 km is exactly 3106.855 miles, and must become 3106.86; floats can lose
   such a half. Two decimals and a fixed factor need no library.
2. **`km` is stored and answered as a number in plain form, as a string.** `"12.50"` comes back as
   `"12.5"` and `"007"` as `"7"`. Options: keep the typed text, or a `DECIMAL` column. A numeric
   column can be summed and sorted later, and equal distances look equal in the history. `miles`
   always has 2 decimals.
3. **`km` must be a JSON string.** `{"km": 12.5}` answers 400. Options: also accept numbers. The brief
   defines a text pattern and a string example; numbers would add a second, looser contract.
4. **Zero is accepted.** It matches the pattern in the brief.
5. **`GET` answers a bare array** of the same objects as `POST`. Options: `{"items": []}`. The brief
   names no wrapper, and a list capped at 10 needs no paging data.
6. **"Newest" means the highest id**, an auto-increment integer. Options: sort on `createdAt`. Two
   conversions can share a millisecond; ids cannot tie.
7. **All errors have the shape `{code, message}`**, including malformed JSON (`VALIDATION_ERROR`),
   unknown routes (`NOT_FOUND`) and failures (`INTERNAL_ERROR`, with the cause only in the log).
8. **The screen trims spaces but does not accept a decimal comma.** It shows the server's message,
   which asks for a point. Options: turn `12,5` into `12.5`. Then `1,234` would be ambiguous. The
   validation rule lives only on the server, so there are not two copies to keep equal.
9. **The history is shared by everyone who opens the app.** The brief has no accounts.

## Technology

10. **One package with `server/` and `web/`.** Options: a pnpm workspace. One small app has nothing
    to share between packages yet.
11. **NestJS also serves the built screen.** One process and one port, as `pnpm start` requires, and
    no CORS setup.
12. **`pnpm start` builds first.** Options: build during install. It works in a fresh clone, always
    runs the current code, and costs a few seconds. This is why the build tools are regular
    dependencies.
13. **Prisma 7.10, not 8.0.** `prisma` 8 is out, but the latest `@prisma/client` is still 7.10.1, and
    the two should match.
14. **`pnpm db:reset` applies migrations, then empties the table.** Options: `prisma migrate reset`,
    which drops the whole schema. Prisma refuses that command to AI agents without live consent, and
    nobody was available, so that guard was left alone. The chosen form does what the brief asks and
    touches only this app's table. Its cost: it does not repair a schema that was changed by hand,
    and new tables must be added to `prisma/empty.sql`.
15. **Validation is one pattern check, without class-validator or Zod.** There is one field.
16. **Biome for lint and format.** Options: ESLint with Prettier. One tool, one small config.

## Quality and delivery

17. **Three test layers:** unit tests for rounding and the pattern, API tests against real
    PostgreSQL, and Playwright tests of the screen with an automated accessibility check. Component
    tests were left out: the browser tests cover the same states.
18. **Tests use their own schemas in the configured database.** Options: a second database, or the
    same tables. Only one `DATABASE_URL` is given, and tests must not delete real conversions.
19. **GitHub Actions runs `pnpm check` on pull requests and `main`**, because the prototype may be
    built on. Actions are pinned by commit.
20. **Delivery is one pull request, merged when CI and an independent AI review pass.** The report
    follows as a separate last change.
