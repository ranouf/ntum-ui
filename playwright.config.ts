import { defineConfig, devices } from '@playwright/test';
import process from 'node:process';

const docsPort = process.env['NTUM_DOCS_PORT'] ?? '4200';
const docsUrl = `http://127.0.0.1:${docsPort}`;

export default defineConfig({
  testDir: './tests/e2e',
  use: {
    baseURL: docsUrl,
    browserName: 'chromium',
    channel: process.env['CI'] ? undefined : 'chrome',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: `npm run start:docs -- --host 127.0.0.1 --port ${docsPort}`,
    url: docsUrl,
    reuseExistingServer: !process.env['CI'],
    timeout: 120_000,
  },
});
