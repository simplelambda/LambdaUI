import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list']],
  use: {
    baseURL: 'http://127.0.0.1:4173',
    trace: 'on-first-retry',
    reducedMotion: 'reduce',
  },
  webServer: {
    command: 'npx vite --config vite.config.ts --host 127.0.0.1 --port 4173 --strictPort --bypass-lock',
    url: 'http://127.0.0.1:4173/examples/index.html',
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
  projects: [
    {
      name: 'e2e-chromium',
      testMatch: /.*\.e2e\.ts/,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'e2e-firefox',
      testMatch: /.*\.e2e\.ts/,
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'visual',
      testMatch: /.*\.visual\.ts/,
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 900 },
        deviceScaleFactor: 1,
      },
    },
  ],
});
