import { defineConfig, devices } from '@playwright/test';

// Every page of the built playground in a browser: no error, nothing wider
// than the window, no example left empty. The playground is built first
// (`yarn build:playground`) and served as it is deployed.
//
// Chrome runs everything. Firefox and Safari's engine run the pages and the
// overlays, where the engines differ; axe and forced colours measure the
// same rules in any engine, and forced colours are emulated in Chrome only.
const ENGINE_SPECS = /(pages|overlays)\.spec\.ts$/;

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  use: {
    baseURL: 'http://localhost:4173',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
      testMatch: ENGINE_SPECS,
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
      testMatch: ENGINE_SPECS,
    },
  ],
  webServer: {
    command: 'yarn vite preview --mode playground --port 4173 --strictPort',
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env.CI,
  },
});
