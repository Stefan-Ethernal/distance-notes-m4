import { defineConfig, devices } from '@playwright/test';
import { testDatabaseUrl } from './server/test/test-database.js';

const port = 3100;
const databaseUrl = testDatabaseUrl('test_e2e');

export default defineConfig({
  testDir: 'e2e',
  workers: 1, // The tests share one table.
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: `http://localhost:${port}`, trace: 'retain-on-failure' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'pnpm exec prisma migrate deploy && node dist/server/main.js',
    url: `http://localhost:${port}/api/conversions`,
    env: { DATABASE_URL: databaseUrl, PORT: String(port) },
  },
});
