import { defineConfig, devices } from '@playwright/test';

const port = 27385;

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  workers: 4,
  reporter: 'list',
  use: { baseURL: `http://localhost:${port}`, locale: 'en-US' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] }, grep: /@mobile/ },
  ],
  // Runs against the production build so the service worker and security headers are the real ones.
  webServer: { command: `pnpm build && pnpm exec next start -p ${port}`, url: `http://localhost:${port}`, reuseExistingServer: false, timeout: 240_000, env: { GROQ_API_KEY: '' } },
});
