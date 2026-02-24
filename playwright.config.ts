import { defineConfig } from "playwright/test";

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  use: {
    baseURL: "http://localhost:4321",
  },
  webServer: {
    command:
      "npm run migrate && npm run fixtures && npm run build && node dist/server/entry.mjs",
    port: 4321,
    reuseExistingServer: !process.env.CI,
  },
});
