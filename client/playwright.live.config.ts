import { defineConfig, devices } from '@playwright/test'

/**
 * Live Bailian smoke — do NOT enable ATOMS_USE_*_MOCK.
 * Expect Next :3000 + atoms-api (Bailian) already running.
 *
 *   cd client && BAILIAN_API_KEY=… npx playwright test -c playwright.live.config.ts
 */
const baseURL = process.env.E2E_BASE_URL ?? 'http://127.0.0.1:3000'

export default defineConfig({
  testDir: './e2e/live',
  fullyParallel: false,
  retries: 0,
  timeout: 180_000,
  use: {
    baseURL,
    ...devices['Desktop Chrome'],
  },
  // No webServer: reuse local/prod stack
})
