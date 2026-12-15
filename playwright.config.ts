import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/specs',
  forbidOnly: !!process.env.CI,
  workers: 2, // each test opens its own desktop app
  reporter: [['list'], ['html', { open: 'never' }]],
});
