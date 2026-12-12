import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/visual',
  testMatch: '**/*.spec.ts',
  globalSetup: './tests/visual/global-setup.ts',
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { outputFolder: 'playwright-report', open: 'never' }]],
  outputDir: 'test-results/visual',
  use: {
    baseURL: 'http://127.0.0.1:3000',
    viewport: { width: 1440, height: 972 },
    deviceScaleFactor: 1,
    colorScheme: 'dark',
    locale: 'fa-IR',
    timezoneId: 'Europe/Brussels',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  projects: [{
    name: 'chromium-desktop',
    use: {
      ...devices['Desktop Chrome'],
      viewport: { width: 1440, height: 972 },
      deviceScaleFactor: 1,
    },
  }],
  webServer: {
    command: 'PORT=3000 npm run dev',
    url: 'http://127.0.0.1:3000/api/health',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
