import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import entries from "../../data/entries.json" with { type: "json" };
import metadata from "../../data/metadata.json" with { type: "json" };
import { DatasetDownload } from "../../src/features/project/dataset-download";
import { startDatasetReleasePreview } from "../helpers/dataset-release-preview.mjs";
import fixtureEntries from "./fixtures/search-entries.json" with { type: "json" };

const repository = "https://github.com/Samm24TT/openfalam";
const files = repository + "/blob/main/";

test("shows verified canonical metadata and explains unavailable downloads", async ({
  page,
}) => {
  const snapshotRequests: string[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname.endsWith("/dictionary.json")) {
      snapshotRequests.push(request.url());
    }
  });

  const response = await page.goto("./dataset/");
  expect(response?.status()).toBe(200);
  await expect(page).toHaveURL(/\/openfalam\/dataset\/$/);
  const main = page.getByRole("main");
  await expect(main.getByRole("heading", { level: 1 })).toHaveText(
    metadata.name + " dataset",
  );
  expect(metadata.entryCount).toBe(entries.length);
  for (const [label, value] of [
    ["Dataset version", metadata.version],
    ["Schema version", metadata.schemaVersion],
    ["Verified entries", String(entries.length)],
    ["Languages", "Falam (cfm) and English (en)"],
    ["Data license", "CC0 1.0"],
    ["File format", "UTF-8 JSON"],
  ]) {
    const term = main.getByText(label, { exact: true });
    await expect(term.locator("..").locator("dd")).toHaveText(value);
  }
  const download = main.getByRole("region", { name: "Download" });
  await expect(download).toContainText("First release pending");
  await expect(download).toContainText(
    "linguistic review and release approval",
  );
  await expect(download.getByRole("link")).toHaveCount(0);
  await expect(download.getByRole("button")).toHaveCount(0);
  await expect(page.locator("a[download]")).toHaveCount(0);
  for (const [label, path] of [
    ["Dictionary dataset guide", "docs/DICTIONARY_DATASET.md"],
    ["Schema documentation", "docs/DICTIONARY_SCHEMA.md"],
    ["Entries JSON Schema", "data/schema.json"],
    ["Metadata JSON Schema", "data/metadata.schema.json"],
    ["Dataset changelog", "data/CHANGELOG.md"],
    ["Dataset license (CC0 1.0)", "data/LICENSE"],
  ]) {
    await expect(
      main.getByRole("link", { name: label, exact: true }),
    ).toHaveAttribute("href", files + path);
  }
  await expect(
    main.getByRole("link", { name: "OpenFalam repository" }),
  ).toHaveAttribute("href", repository);
  expect(snapshotRequests).toEqual([]);
});

test("navigates static project information and preserves the dictionary and old anchors", async ({
  page,
}) => {
  const snapshotRequests: string[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname.endsWith("/dictionary.json"))
      snapshotRequests.push(request.url());
  });
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./search/");
  const siteNav = page.getByRole("navigation", { name: "Primary" });
  await siteNav.getByRole("link", { name: "Dataset" }).click();
  await expect(page).toHaveURL(/\/openfalam\/dataset\/$/);
  const footer = page.getByRole("navigation", { name: "Project resources" });
  const about = footer.getByRole("link", { name: "About" });
  const aboutTarget = await about.boundingBox();
  expect(aboutTarget!.width).toBeGreaterThanOrEqual(44);
  expect(aboutTarget!.height).toBeGreaterThanOrEqual(44);
  await about.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/openfalam\/about\/$/);
  expect((await page.reload())?.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "About OpenFalam",
  );
  for (const [label, path] of [
    ["Dataset license (CC0 1.0)", "data/LICENSE"],
    ["Source code license (MIT)", "LICENSE"],
    ["Documentation license (CC BY 4.0)", "docs/LICENSE"],
    ["Security reporting instructions", "SECURITY.md"],
  ]) {
    await expect(
      page.getByRole("link", { name: label, exact: true }),
    ).toHaveAttribute("href", files + path);
  }
  await siteNav.getByRole("link", { name: "Contribute" }).click();
  await expect(page).toHaveURL(/\/openfalam\/contribute\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Contribute to OpenFalam",
  );
  await expect(
    page.getByRole("link", { name: "Propose a new dictionary entry" }),
  ).toHaveAttribute(
    "href",
    repository + "/issues/new?template=new-dictionary-entry.yml",
  );
  await expect(
    page.getByRole("link", { name: "Suggest a dictionary correction" }),
  ).toHaveAttribute(
    "href",
    repository + "/issues/new?template=dictionary-correction.yml",
  );
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
  await siteNav.getByRole("link", { name: "Dictionary" }).click();
  await expect(page).toHaveURL(/\/openfalam\/#dictionary$/);
  for (const anchor of ["dataset", "contribute"]) {
    await page.goto("./#" + anchor);
    await expect(page.locator("#" + anchor)).toBeInViewport();
  }
  expect(snapshotRequests).toEqual([]);
});

test.describe("isolated released dataset", () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 640 } });

  test("downloads the approved artifact bytes and filename with native browser behavior", async ({
    page,
    baseURL,
    browserName,
  }) => {
    if (!baseURL) throw new Error("The static export test requires a base URL");
    // This explicitly non-linguistic release exists only on the test server.
    const version = "0.1.0-test." + "fixture".repeat(15);
    const artifactPath = "/test-only-approved-dataset.json";
    const artifact =
      JSON.stringify({
        entries: fixtureEntries,
        metadata: { ...metadata, version, entryCount: fixtureEntries.length },
      }) + "\n";
    const basePath = new URL(baseURL).pathname.replace(/\/$/, "");
    const releasedMarkup = renderToStaticMarkup(
      createElement(DatasetDownload, {
        release: { artifactPath, version },
        basePath,
      }),
    );
    const preview = await startDatasetReleasePreview(baseURL, {
      artifactPath,
      artifact,
      releasedMarkup,
    });
    try {
      expect((await page.goto(preview.url))?.status()).toBe(200);
      const region = page.getByRole("region", { name: "Download" });
      await expect(region).toContainText(version);
      await expect(region).not.toContainText("First release pending");
      const link = region.getByRole("link", { name: "Download dataset JSON" });
      await expect(link).toHaveAttribute("href", basePath + artifactPath);
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(320);
      await link.focus();
      // Windows WebKit tests link activation with explicit focus.
      if (browserName !== "webkit") {
        await page.keyboard.press("Tab");
        await page.keyboard.press("Shift+Tab");
      }
      await expect(link).toBeFocused();
      await expect(link).toHaveCSS("outline-style", "solid");
      const [download] = await Promise.all([
        page.waitForEvent("download"),
        page.keyboard.press("Enter"),
      ]);
      expect(download.suggestedFilename()).toBe(
        "openfalam-dataset-" + version + ".json",
      );
      expect(await readFile(await download.path(), "utf8")).toBe(artifact);
    } finally {
      await preview.close();
    }
  });
});
