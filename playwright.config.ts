import { defineConfig } from '@playwright/test'

// Tests the finished page, not the development version, in the Chrome that's already installed.
// To test the live page instead, set PAGE_URL to its address.
const live = process.env.PAGE_URL

export default defineConfig({
  testDir: 'tests',
  testMatch: '*.browser.ts',
  fullyParallel: true,
  use: { baseURL: live ?? 'http://localhost:4173', channel: 'chrome' },
  projects: [
    { name: 'phone', use: { viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true } },
    { name: 'tablet', use: { viewport: { width: 768, height: 1024 } } },
    { name: 'laptop', use: { viewport: { width: 1440, height: 900 } } },
  ],
  webServer: live ? undefined : { command: 'npx vite build && npm run preview', url: 'http://localhost:4173', reuseExistingServer: !process.env.CI },
})
