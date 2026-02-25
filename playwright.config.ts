import { defineConfig } from "playwright/test";
import { TEST_DB_PATH } from "./tests/e2e/global-setup.js";

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  globalSetup: "./tests/e2e/global-setup.ts",
  globalTeardown: "./tests/e2e/global-teardown.ts",
  use: {
    baseURL: "http://localhost:4321",
  },
  webServer: {
    command: "npm run build && node dist/server/entry.mjs",
    port: 4321,
    reuseExistingServer: !process.env.CI,
    env: {
      DATABASE_PATH: TEST_DB_PATH,
    },
  },
});
