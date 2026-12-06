import { defineConfig } from '@playwright/test';

// Set BASE_URL (for example https://duckin.dev) to verify a deployed site instead
// of starting local Wrangler.
const baseURL = process.env.BASE_URL ?? 'http://localhost:8787';

export default defineConfig({
  testDir: './tests',
  use: { baseURL, viewport: { width: 1280, height: 900 } },
  webServer: process.env.BASE_URL ? undefined : {
    command: 'bun run preview:cloudflare',
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
