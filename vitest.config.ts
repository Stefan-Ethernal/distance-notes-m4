import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['server/**/*.spec.ts', 'web/**/*.spec.ts'],
    globalSetup: ['server/test/global-setup.ts'],
  },
});
