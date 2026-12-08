import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  workers: 1,
  timeout: 30000,
  retries: 0,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:4175',
    ...(process.env.PLAYWRIGHT_CHANNEL ? { channel: process.env.PLAYWRIGHT_CHANNEL } : {}),
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 1000 } },
    },
  ],
  webServer: [
    {
      command: 'node tests/start-api.cjs',
      url: 'http://127.0.0.1:5105/health',
      reuseExistingServer: false,
      timeout: 120000,
    },
    {
      command: 'node server.js',
      url: 'http://127.0.0.1:4175/health',
      env: {
        PORT: '4175',
        HOST: '127.0.0.1',
        VITE_APIURI: 'http://127.0.0.1:5105',
        VITE_PUBLIC_URL: '/',
      },
      reuseExistingServer: false,
    },
  ],
})
