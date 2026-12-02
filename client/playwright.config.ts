import { defineConfig, devices } from '@playwright/test'

const port = Number(process.env.E2E_PORT ?? 3100)
const baseURL = `http://127.0.0.1:${port}`

export default defineConfig({
  testDir: './e2e',
  testIgnore: ['**/live/**'],
  fullyParallel: false,
  retries: 0,
  use: {
    baseURL,
    ...devices['Desktop Chrome'],
  },
  webServer: {
    command: `npx next dev -H 127.0.0.1 -p ${port}`,
    url: baseURL,
    reuseExistingServer: false,
    timeout: 120_000,
    env: {
      ...process.env,
      ATOMS_USE_CREATE_MOCK: '1',
      ATOMS_USE_GET_MOCK: '1',
      ATOMS_USE_SEND_MOCK: '1',
      NEXT_PUBLIC_TRPC_URL: '/api',
    },
  },
})

