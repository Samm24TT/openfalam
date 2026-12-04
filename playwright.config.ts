import { defineConfig, devices } from "@playwright/test";

const port = 4173;
const baseURL = `http://127.0.0.1:${port}/openfalam/`;

export default defineConfig({
  testDir: "./tests/e2e",
  use: {
    baseURL,
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command:
      process.env.PLAYWRIGHT_USE_EXISTING_EXPORT === "1"
        ? `node tests/e2e/serve-export.mjs ${port}`
        : `pnpm build && node tests/e2e/serve-export.mjs ${port}`,
    url: baseURL,
    timeout: 120_000,
  },
});
