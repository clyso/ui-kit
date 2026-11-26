import { defineConfig, devices } from '@playwright/test';

// Every page of the built playground in a browser: no error, nothing wider
// than the window, no example left empty. The playground is built first
// (`yarn build:playground`) and served as it is deployed.
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  use: {
    baseURL: 'http://localhost:4173',
    ...devices['Desktop Chrome'],
  },
  webServer: {
    command: 'yarn vite preview --mode playground --port 4173 --strictPort',
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env.CI,
  },
});
