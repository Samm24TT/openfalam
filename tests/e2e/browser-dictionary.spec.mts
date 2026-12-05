import { expect, test } from "@playwright/test";
import metadata from "../../data/metadata.json" with { type: "json" };
import { bundleBrowserModule } from "../helpers/browser-dictionary-bundle.mjs";

test("loads and searches the exported dictionary under the production base path", async ({
  page,
  baseURL,
}) => {
  if (!baseURL) throw new Error("The static export test requires a base URL");
  const basePath = new URL(baseURL).pathname.replace(/\/$/, "");
  const { url } = await bundleBrowserModule(
    "src/features/dictionary/browser-dictionary.ts",
    basePath,
  );
  await page.goto("./");

  const [response, result] = await Promise.all([
    page.waitForResponse(new URL("dictionary.json", baseURL).href),
    page.evaluate(async (moduleUrl) => {
      const { loadBrowserDictionary } = await import(moduleUrl);
      const dictionary = await loadBrowserDictionary();
      return {
        entries: dictionary.entries,
        metadata: dictionary.metadata,
        falam: dictionary.search({
          direction: "falam-to-english",
          text: "[TEST QUERY]",
        }),
        english: dictionary.search({
          direction: "english-to-falam",
          text: "[TEST QUERY]",
        }),
      };
    }, url),
  ]);

  expect(new URL(response.url()).pathname).toBe("/openfalam/dictionary.json");
  expect(response.ok()).toBe(true);
  expect(await response.json()).toEqual({ entries: [], metadata });
  expect(result).toEqual({ entries: [], metadata, falam: [], english: [] });
});
