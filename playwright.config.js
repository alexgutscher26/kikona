import { defineConfig, devices } from '@playwright/test';
import process from 'node:process';

const PORT = 4273;
const baseURL = `http://127.0.0.1:${PORT}`;

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 90_000,
  expect: {
    timeout: 20_000,
    toHaveScreenshot: { maxDiffPixelRatio: 0.02, animations: 'disabled', caret: 'hide' }
  },
  fullyParallel: true,
  workers: process.env.CI ? 4 : 3,
  retries: process.env.CI ? 1 : 0,
  forbidOnly: Boolean(process.env.CI),
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'tests/.report' }]],
  outputDir: 'tests/.results',
  use: {
    baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    colorScheme: 'dark'
  },
  webServer: {
    command: `npx vite preview --host 127.0.0.1 --port ${PORT} --strictPort`,
    url: baseURL,
    reuseExistingServer: true,
    timeout: 150_000
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } }
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'], viewport: { width: 1440, height: 900 } },
      testIgnore: [/visual\.spec\.js/, /interactions\.spec\.js/]
    },
    {
      name: 'ios-safari',
      use: { ...devices['iPhone 15'] },
      testIgnore: [/visual\.spec\.js/, /interactions\.spec\.js/]
    }
  ]
});
