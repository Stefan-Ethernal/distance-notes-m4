import { migrate, testDatabaseUrl } from './test-database.js';

export default function setup(): void {
  const databaseUrl = testDatabaseUrl('test_api');
  migrate(databaseUrl);
  process.env.DATABASE_URL = databaseUrl;
}
