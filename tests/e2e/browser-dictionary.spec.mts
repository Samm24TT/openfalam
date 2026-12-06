import { expect, test, type Page, type Route } from "@playwright/test";
import metadata from "../../data/metadata.json" with { type: "json" };
import type { DictionaryEntry } from "../../src/lib/dictionary/types";
import { bundleBrowserModule } from "../helpers/browser-dictionary-bundle.mjs";

async function openDictionaryPage(page: Page, baseURL: string | undefined) {
  if (!baseURL) throw new Error("The static export test requires a base URL");
  const basePath = new URL(baseURL).pathname.replace(/\/$/, "");
  const { url } = await bundleBrowserModule(
    "src/features/dictionary/browser-dictionary.ts",
    basePath,
  );
  await page.goto("./");
  return {
    moduleUrl: url,
    snapshotUrl: new URL("dictionary.json", baseURL).href,
  };
}

test("loads and searches the exported dictionary under the production base path", async ({
  page,
  baseURL,
}) => {
  const requests: string[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname.endsWith("/dictionary.json")) {
      requests.push(request.url());
    }
  });
  const { moduleUrl, snapshotUrl } = await openDictionaryPage(page, baseURL);
  expect(requests).toEqual([]);

  const [response, result] = await Promise.all([
    page.waitForResponse(snapshotUrl),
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
    }, moduleUrl),
  ]);

  expect(new URL(response.url()).pathname).toBe("/openfalam/dictionary.json");
  expect(response.ok()).toBe(true);
  expect(await response.json()).toEqual({ entries: [], metadata });
  expect(result).toEqual({ entries: [], metadata, falam: [], english: [] });
  expect(requests).toEqual([snapshotUrl]);
});

// Explicitly synthetic records for intercepted browser responses only.
const placeholder = "[NON-LINGUISTIC ACCEPTANCE FIXTURE]";
const key = "[TEST CAF\u00c9  KEY!]";
const decomposedHeadword = "  [test Cafe\u0301  Key!]  ";

function fixtureEntry(
  id: string,
  headword: string,
  variants: string[],
  glossesBySense: string[][],
): DictionaryEntry {
  return {
    id,
    headword,
    variants,
    language: "cfm",
    senses: glossesBySense.map((glosses, index) => ({
      id: `${id}-sense-${index}`,
      partOfSpeech: "noun",
      definition: placeholder,
      glosses,
      examples: [{ falam: placeholder, english: placeholder }],
    })),
    provenance: { sourceType: "original" },
    reviewStatus: "verified",
    createdAt: "2026-01-01",
    updatedAt: "2026-01-01",
  };
}

test("resolves ranked bilingual results end to end from one populated snapshot", async ({
  page,
  baseURL,
}) => {
  const { moduleUrl, snapshotUrl } = await openDictionaryPage(page, baseURL);
  const entries = [
    fixtureEntry(
      "test-substring",
      "[TEST SUBSTRING]",
      [`START ${key}`],
      [[`START ${key}`]],
    ),
    fixtureEntry(
      "test-prefix",
      "[TEST PREFIX]",
      [`${key} END`],
      [[`${key} END`]],
    ),
    fixtureEntry("test-homograph-z", decomposedHeadword, [], [[key]]),
    fixtureEntry(
      "test-homograph-a",
      decomposedHeadword,
      [`${key} END`],
      [
        [`${key} END`, `START ${key}`],
        [`START ${key}`, key, key],
        [placeholder],
      ],
    ),
    fixtureEntry("test-a-distinct", "\t[TEST ZEBRA] ", [key], [[key]]),
  ];
  const snapshot = {
    entries,
    metadata: { ...metadata, entryCount: entries.length },
  };
  let requests = 0;
  await page.route(snapshotUrl, async (route) => {
    requests++;
    await route.fulfill({ json: snapshot });
  });

  const result = await page.evaluate(
    async ({ url, query }) => {
      const { loadBrowserDictionary } = (await import(
        url
      )) as typeof import("../../src/features/dictionary/browser-dictionary");
      const dictionary = await loadBrowserDictionary();
      const falam = dictionary.search({
        direction: "falam-to-english",
        text: query,
      });
      const english = dictionary.search({
        direction: "english-to-falam",
        text: query,
      });
      const best = english[0];
      if (best?.direction !== "english-to-falam")
        throw new Error("Expected an English gloss hit");

      return {
        entries: dictionary.entries,
        metadata: dictionary.metadata,
        falam,
        english,
        repeated: dictionary.search({
          direction: "english-to-falam",
          text: query,
        }),
        displayedEntry: dictionary.getEntry(falam[0].entryId),
        displayedSenses: best.matchingSenses.map(({ senseId }) =>
          dictionary.getSense(best.entryId, senseId),
        ),
        wrongEntrySense: dictionary.getSense(
          falam[1].entryId,
          best.matchingSenses[0].senseId,
        ),
        blank: dictionary.search({
          direction: "falam-to-english",
          text: " \t ",
        }),
        unmatched: dictionary.search({
          direction: "english-to-falam",
          text: "[TEST NO MATCH]",
        }),
      };
    },
    { url: moduleUrl, query: " \t[test cafe\u0301  key!] " },
  );

  expect(requests).toBe(1);
  expect(result.entries).toEqual(entries);
  expect(result.metadata).toEqual(snapshot.metadata);
  expect(result.falam).toEqual([
    {
      direction: "falam-to-english",
      entryId: "test-homograph-a",
      match: "exact",
    },
    {
      direction: "falam-to-english",
      entryId: "test-homograph-z",
      match: "exact",
    },
    {
      direction: "falam-to-english",
      entryId: "test-a-distinct",
      match: "exact",
    },
    { direction: "falam-to-english", entryId: "test-prefix", match: "prefix" },
    {
      direction: "falam-to-english",
      entryId: "test-substring",
      match: "substring",
    },
  ]);
  expect(result.english).toEqual([
    {
      direction: "english-to-falam",
      entryId: "test-homograph-a",
      match: "exact",
      matchingSenses: [
        { senseId: "test-homograph-a-sense-0", match: "prefix" },
        { senseId: "test-homograph-a-sense-1", match: "exact" },
      ],
    },
    {
      direction: "english-to-falam",
      entryId: "test-homograph-z",
      match: "exact",
      matchingSenses: [{ senseId: "test-homograph-z-sense-0", match: "exact" }],
    },
    {
      direction: "english-to-falam",
      entryId: "test-a-distinct",
      match: "exact",
      matchingSenses: [{ senseId: "test-a-distinct-sense-0", match: "exact" }],
    },
    {
      direction: "english-to-falam",
      entryId: "test-prefix",
      match: "prefix",
      matchingSenses: [{ senseId: "test-prefix-sense-0", match: "prefix" }],
    },
    {
      direction: "english-to-falam",
      entryId: "test-substring",
      match: "substring",
      matchingSenses: [
        { senseId: "test-substring-sense-0", match: "substring" },
      ],
    },
  ]);
  expect(result.repeated).toEqual(result.english);
  expect(result.displayedEntry).toEqual(entries[3]);
  expect(result.displayedSenses).toEqual(entries[3].senses.slice(0, 2));
  expect(result.wrongEntrySense).toBeUndefined();
  expect(result.blank).toEqual([]);
  expect(result.unmatched).toEqual([]);
});

test("reports network, HTTP, JSON, and snapshot shape failures separately", async ({
  page,
  baseURL,
}) => {
  const { moduleUrl, snapshotUrl } = await openDictionaryPage(page, baseURL);
  const scenarios: {
    name: string;
    respond: (route: Route) => Promise<void>;
    error: string;
    kind: string;
  }[] = [
    {
      name: "network failure",
      respond: (route) => route.abort("failed"),
      error: "Could not reach dictionary snapshot",
      kind: "network",
    },
    {
      name: "unsuccessful HTTP response",
      respond: (route) => route.fulfill({ status: 503 }),
      error: "Could not load dictionary snapshot (503)",
      kind: "http",
    },
    {
      name: "malformed JSON",
      respond: (route) =>
        route.fulfill({ contentType: "application/json", body: "{" }),
      error: "Dictionary snapshot is not valid JSON",
      kind: "json",
    },
    {
      name: "unexpected snapshot envelope",
      respond: (route) => route.fulfill({ json: { entries: {} } }),
      error: "Unexpected dictionary snapshot structure",
      kind: "snapshot",
    },
    {
      name: "incorrect entry count",
      respond: (route) =>
        route.fulfill({
          json: { entries: [], metadata: { ...metadata, entryCount: 1 } },
        }),
      error: "Unexpected dictionary snapshot structure",
      kind: "snapshot",
    },
    {
      name: "missing search keys",
      respond: (route) =>
        route.fulfill({
          json: {
            entries: [
              {
                id: "test-entry",
                headword: placeholder,
                language: "cfm",
                senses: [
                  {
                    id: "test-sense",
                    definition: placeholder,
                    partOfSpeech: "noun",
                  },
                ],
              },
            ],
            metadata: { ...metadata, entryCount: 1 },
          },
        }),
      error: "Unexpected dictionary snapshot structure",
      kind: "snapshot",
    },
    {
      name: "invalid bilingual example content",
      respond: (route) => {
        const entry = fixtureEntry(
          "test-example",
          placeholder,
          [],
          [[placeholder]],
        );
        const senses = [
          { ...entry.senses[0], examples: [{ falam: placeholder }] },
        ];
        return route.fulfill({
          json: {
            entries: [{ ...entry, senses }],
            metadata: { ...metadata, entryCount: 1 },
          },
        });
      },
      error: "Unexpected dictionary snapshot structure",
      kind: "snapshot",
    },
  ];

  for (const { name, respond, error, kind } of scenarios) {
    await test.step(name, async () => {
      await page.route(snapshotUrl, respond);
      try {
        const result = await page.evaluate(async (url) => {
          const {
            DictionaryLoadError,
            loadBrowserDictionary,
          }: typeof import("../../src/features/dictionary/browser-dictionary") =
            await import(url);
          try {
            await loadBrowserDictionary();
            return null;
          } catch (failure) {
            return {
              kind:
                failure instanceof DictionaryLoadError ? failure.kind : null,
              message:
                failure instanceof Error ? failure.message : String(failure),
            };
          }
        }, moduleUrl);
        expect(result).toEqual({
          kind,
          message: `${error}: /openfalam/dictionary.json`,
        });
      } finally {
        await page.unroute(snapshotUrl, respond);
      }
    });
  }
});
