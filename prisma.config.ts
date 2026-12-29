import { defineConfig } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  // Read directly, not with Prisma's env(): `prisma generate` must work without a database.
  datasource: { url: process.env.DATABASE_URL ?? '' },
});
