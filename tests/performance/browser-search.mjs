import { readFile } from "node:fs/promises";
import { cpus, version } from "node:os";
import { gzipSync } from "node:zlib";
import { chromium } from "@playwright/test";
import { bundleBrowserModule } from "../helpers/browser-dictionary-bundle.mjs";

const [service, index, falam, english] = await Promise.all(
  ["browser-dictionary", "search-index", "falam-search", "english-search"].map(
    (name) =>
      bundleBrowserModule(`src/features/dictionary/${name}.ts`, "/openfalam"),
  ),
);
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const measurements = await page.evaluate(
    async (urls) => {
      const [
        { createDictionarySearch },
        { buildSearchIndex },
        { searchFalamToEnglish },
        { searchEnglishToFalam },
      ] = await Promise.all(urls.map((url) => import(url)));
      const placeholder = "[NON-LINGUISTIC PERFORMANCE TEST PLACEHOLDER]";

      function makeSnapshot(size) {
        return {
          entries: Array.from({ length: size }, (_, offset) => {
            const number = String((offset * 37) % size).padStart(4, "0");
            const id = `test-entry-${number}`;
            return {
              id,
              headword: `[TEST ENTRY ${number}]`,
              variants: [`[TEST VARIANT ${number}]`],
              language: "cfm",
              senses: [1, 2].map((sense) => ({
                id: `${id}-sense-${sense}`,
                partOfSpeech: "noun",
                definition: placeholder,
                glosses: [
                  `[TEST GLOSS ${number}]`,
                  `[TEST OTHER ${sense} ${number}]`,
                ],
                examples: [{ falam: placeholder, english: placeholder }],
              })),
              provenance: { sourceType: "original" },
              reviewStatus: "verified",
              createdAt: "2026-01-01",
              updatedAt: "2026-01-01",
            };
          }),
          metadata: {
            name: placeholder,
            version: "0.1.0",
            schemaVersion: "1.0.0",
            sourceLanguage: "cfm",
            targetLanguage: "en",
            license: "CC0-1.0",
            entryCount: size,
          },
        };
      }

      function measure(run, warmups, iterations) {
        for (let i = 0; i < warmups; i++) run();
        const samples = [];
        for (let i = 0; i < iterations; i++) {
          const start = performance.now();
          run();
          samples.push(performance.now() - start);
        }
        samples.sort((a, b) => a - b);
        return {
          median: samples[Math.ceil(samples.length * 0.5) - 1],
          p95: samples[Math.ceil(samples.length * 0.95) - 1],
        };
      }

      return [100, 200, 1000].map((size) => {
        const snapshot = makeSnapshot(size);
        const build = measure(() => buildSearchIndex(snapshot.entries), 10, 50);
        const rawIndex = buildSearchIndex(snapshot.entries);
        const dictionary = createDictionarySearch(snapshot);
        const middle = String(Math.floor(size / 2)).padStart(4, "0");
        return {
          size,
          snapshotBytes: new TextEncoder().encode(
            JSON.stringify(snapshot) + "\n",
          ).length,
          build,
          queries: [
            [
              "falam-to-english",
              `[TEST ENTRY ${middle}]`,
              "[TEST ENTRY 0",
              "entry 0",
              searchFalamToEnglish,
            ],
            [
              "english-to-falam",
              `[TEST GLOSS ${middle}]`,
              "[TEST GLOSS 0",
              "gloss 0",
              searchEnglishToFalam,
            ],
          ].flatMap(([direction, exact, prefix, substring, rawSearch]) =>
            [
              ["exact", exact],
              ["prefix", prefix],
              ["substring", substring],
            ].map(([match, text]) => {
              const query = { direction, text };
              return {
                direction,
                match,
                results: dictionary.search(query).length,
                raw: measure(() => rawSearch(rawIndex, text), 30, 200),
                ranked: measure(() => dictionary.search(query), 30, 200),
              };
            }),
          ),
        };
      });
    },
    [service.url, index.url, falam.url, english.url],
  );
  console.log(
    JSON.stringify(
      {
        os: version(),
        cpu: cpus()[0].model,
        node: process.version,
        chromium: browser.version(),
        browserBundleBytes: service.bytes.length,
        gzipBrowserBundleBytes: gzipSync(service.bytes).length,
        canonicalSnapshotBytes: (await readFile("public/dictionary.json"))
          .length,
        measurements,
      },
      null,
      2,
    ),
  );
} finally {
  await browser.close();
}
