import { writeFile } from "node:fs/promises";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import metadata from "../../data/metadata.json" with { type: "json" };
import { previewReleasedDataset } from "./fixtures/released-dataset.mts";
import entries from "./fixtures/search-entries.json" with { type: "json" };

// axe 4.14 has no rules tagged wcag22a.
const wcagTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const snapshotPath = "**/openfalam/dictionary.json";
const snapshot = {
  entries,
  metadata: { ...metadata, entryCount: entries.length },
};
const query = "[TEST CAFÉ-KEY]";
const narrowViewport = { width: 320, height: 640 };

async function scan(page: Page, state: string) {
  const { testEngine, violations, incomplete } = await new AxeBuilder({ page })
    .withTags(wcagTags)
    .analyze();
  await writeFile(
    test.info().outputPath(`axe-${state}.json`),
    JSON.stringify({ testEngine, violations, incomplete }, null, 2),
  );
  expect(
    violations.map(({ id, nodes }) => ({
      id,
      nodes: nodes.map(({ target, failureSummary }) => ({
        target,
        failureSummary,
      })),
    })),
    `Accessibility violations in ${state}`,
  ).toEqual([]);
}

async function search(page: Page, text: string) {
  const input = page.getByRole("searchbox");
  await input.fill(text);
  await input.press("Enter");
}

for (const { name, path } of [
  { name: "homepage", path: "./" },
  { name: "search", path: "./search/" },
  { name: "dataset", path: "./dataset/" },
  { name: "about", path: "./about/" },
  { name: "contribute", path: "./contribute/" },
]) {
  test(`scans the ${name} route`, async ({ page }) => {
    expect((await page.goto(path))?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    if (name === "homepage" || name === "search") {
      await expect(page.getByRole("searchbox")).toBeEditable();
    }
    await scan(page, name);
  });
}

for (const { direction, state } of [
  { direction: "Falam → English", state: "falam-to-english" },
  { direction: "English → Falam", state: "english-to-falam" },
]) {
  test(`scans populated ${direction} results`, async ({ page }) => {
    await page.route(snapshotPath, (route) =>
      route.fulfill({ json: snapshot }),
    );
    if (direction === "English → Falam")
      await page.setViewportSize(narrowViewport);
    await page.goto("./search/");
    await page.getByRole("radio", { name: direction }).check();
    await search(page, query);
    await expect(page.getByRole("status")).toContainText("5 entries found.");
    await expect(page.getByRole("article")).toHaveCount(5);
    await expect(
      page.getByRole("list", { name: "Bilingual examples" }).first(),
    ).toBeVisible();
    await scan(page, state);
  });
}

test("scans the loading state while the dictionary request is pending", async ({
  page,
}) => {
  const release = Promise.withResolvers<void>();
  await page.route(snapshotPath, async (route) => {
    await release.promise;
    await route.fulfill({ json: snapshot });
  });
  try {
    await page.goto("./search/");
    const requested = page.waitForRequest(snapshotPath);
    await search(page, query);
    await requested;
    await expect(page.getByRole("status")).toHaveText("Loading dictionary…");
    await scan(page, "loading");
  } finally {
    release.resolve();
  }
  await expect(page.getByRole("status")).toContainText("5 entries found.");
});

test("scans the canonical empty dataset state", async ({ page }) => {
  await page.goto("./search/");
  await search(page, query);
  await expect(page.getByRole("status")).toContainText(
    "No verified entries yet",
  );
  await scan(page, "empty-dataset");
});

test("scans the no-match state with a populated dataset", async ({ page }) => {
  await page.route(snapshotPath, (route) => route.fulfill({ json: snapshot }));
  await page.goto("./search/");
  await search(page, "[TEST NO MATCH]");
  await expect(page.getByRole("status")).toContainText("No matching entries");
  await scan(page, "no-match");
});

test("scans a failed request and the recovered state after Retry", async ({
  page,
}) => {
  await page.setViewportSize(narrowViewport);
  await page.route(snapshotPath, (route) => route.fulfill({ json: snapshot }));
  await page.route(snapshotPath, (route) => route.abort("failed"), {
    times: 1,
  });
  await page.goto("./search/");
  await search(page, query);
  await expect(page.getByRole("status")).toContainText(
    "Unable to load the dictionary",
  );
  const retry = page.getByRole("button", { name: "Try again" });
  await retry.focus();
  await expect(retry).toBeFocused();
  await scan(page, "error-and-retry");
  await retry.press("Enter");
  await expect(page.getByRole("status")).toContainText("5 entries found.");
  await expect(
    page.getByRole("heading", { name: "Search results" }),
  ).toBeFocused();
  await scan(page, "retry-recovery");
});

test("scans the test-only download experience", async ({ page, baseURL }) => {
  if (!baseURL) throw new Error("The static export test requires a base URL");
  await page.setViewportSize(narrowViewport);
  // Keep the preview markup in place while allowing axe to run in the page.
  await page.route("**/_next/static/**/*.js", (route) => route.abort());
  const preview = await previewReleasedDataset(baseURL);
  try {
    expect((await page.goto(preview.url))?.status()).toBe(200);
    const download = page.getByRole("link", { name: "Download dataset JSON" });
    await expect(download).toBeVisible();
    await expect(download).toHaveAttribute("href", preview.downloadPath);
    await scan(page, "released-dataset");
  } finally {
    await preview.close();
  }
});
