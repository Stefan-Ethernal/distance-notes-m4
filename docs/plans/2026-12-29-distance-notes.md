# Plan: Distance Notes prototype

**Goal:** the product in the brief, working in a fresh clone and merged to `main` through one PR.

1. Tooling: one pnpm package, strict TypeScript, Biome, Prisma 7, CI.
2. API: pure conversion function, `conversions` module, one error shape, static hosting of the UI.
3. UI: one accessible screen with loading, empty, error and success states.
4. Tests: unit (rounding, validation), API against PostgreSQL, browser flow with Playwright.
5. Verify: all checks, then `pnpm install`, `pnpm db:reset`, `pnpm start` in a fresh clone.
6. Independent review of the diff, fixes, merge, `REPORT.md` last.

**Out of scope:** accounts, editing or deleting conversions, pagination, deployment.
