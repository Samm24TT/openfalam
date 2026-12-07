import { defineConfig, devices } from "@playwright/test";

const port = 4173;
const baseURL = `http://127.0.0.1:${port}/openfalam/`;
const crossBrowserSpecs = [
  "**/accessibility.spec.mts",
  "**/dictionary-search-view.spec.mts",
  "**/project-information.spec.mts",
  "**/search-form.spec.ts",
];

export default defineConfig({
  testDir: "./tests/e2e",
  use: {
    baseURL,
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    ...(process.env.PLAYWRIGHT_CROSS_BROWSER === "1"
      ? [
          {
            name: "firefox",
            use: { ...devices["Desktop Firefox"] },
            testMatch: crossBrowserSpecs,
          },
          {
            name: "webkit",
            use: { ...devices["Desktop Safari"] },
            testMatch: crossBrowserSpecs,
          },
        ]
      : []),
  ],
  webServer: {
    command:
      process.env.PLAYWRIGHT_USE_EXISTING_EXPORT === "1"
        ? `node tests/e2e/serve-export.mjs ${port}`
        : `pnpm build && node tests/e2e/serve-export.mjs ${port}`,
    url: baseURL,
    timeout: 120_000,
  },
});
