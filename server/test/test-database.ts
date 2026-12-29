import { execFileSync } from 'node:child_process';

/** The configured database, but in a schema of its own, so tests never touch real conversions. */
export function testDatabaseUrl(schema: string): string {
  const base = process.env.DATABASE_URL;
  if (!base) {
    throw new Error('DATABASE_URL is not set');
  }
  const url = new URL(base);
  url.searchParams.set('schema', schema);
  return url.toString();
}

export function migrate(databaseUrl: string): void {
  execFileSync('pnpm', ['exec', 'prisma', 'migrate', 'deploy'], {
    env: { ...process.env, DATABASE_URL: databaseUrl },
    stdio: 'pipe',
  });
}
