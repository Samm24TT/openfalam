import { mkdtemp, readFile, rmdir, unlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "vitest";
import {
  collectReservedIdentifiers,
  loadDictionaryDataset,
} from "../../src/lib/dictionary/dataset";
import { allocateDictionaryIdentifier } from "../../src/lib/dictionary/identifiers";
import type {
  DatasetMetadata,
  DictionaryEntry,
} from "../../src/lib/dictionary/types";

// Non-linguistic structural fixtures. These strings are not dictionary data.
const placeholder = "[NON-LINGUISTIC TEST PLACEHOLDER]";
const entry: DictionaryEntry = {
  id: "test-entry-id",
  headword: ` ${placeholder} Cafe\u0301 `,
  language: "cfm",
  senses: [
    {
      id: "test-sense-id",
      partOfSpeech: "noun",
      definition: placeholder,
      glosses: [placeholder],
      examples: [{ falam: placeholder, english: placeholder }],
    },
  ],
  provenance: { sourceType: "original" },
  reviewStatus: "verified",
  createdAt: "2026-01-01",
  updatedAt: "2026-01-01",
};
const metadata: DatasetMetadata = {
  name: placeholder,
  version: "0.1.0",
  schemaVersion: "1.0.0",
  sourceLanguage: "cfm",
  targetLanguage: "en",
  license: "CC0-1.0",
  entryCount: 1,
};

const fixtureFiles = {
  "entries.json": JSON.stringify([entry]),
  "metadata.json": JSON.stringify(metadata),
  "retired-ids.json": JSON.stringify(["retired-entry-id", "retired-sense-id"]),
};

async function withFixture(
  check: (directory: string) => Promise<void>,
  overrides: Partial<typeof fixtureFiles> = {},
) {
  const directory = await mkdtemp(join(tmpdir(), "openfalam-dataset-"));
  const files = { ...fixtureFiles, ...overrides };
  try {
    for (const [file, content] of Object.entries(files)) {
      await writeFile(join(directory, file), content);
    }
    await check(directory);
  } finally {
    for (const file of Object.keys(files)) {
      await unlink(join(directory, file)).catch(
        (error: NodeJS.ErrnoException) => {
          if (error.code !== "ENOENT") throw error;
        },
      );
    }
    await rmdir(directory);
  }
}

test("loads the empty canonical dataset, release metadata, and retired registry", async () => {
  const dataset = await loadDictionaryDataset();
  expect(dataset.entries).toEqual([]);
  expect(dataset.retiredIds).toEqual([]);
  expect(dataset.metadata).toEqual({
    name: "OpenFalam Dictionary",
    version: "0.1.0",
    schemaVersion: "1.0.0",
    sourceLanguage: "cfm",
    targetLanguage: "en",
    license: "CC0-1.0",
    entryCount: 0,
  });
});

test("loads original text and supplies active and retired IDs to the allocator", async () => {
  await withFixture(async (directory) => {
    const dataset = await loadDictionaryDataset(directory);
    expect(dataset.entries).toEqual([entry]);
    expect(dataset.metadata).toEqual(metadata);
    expect(dataset.retiredIds).toEqual([
      "retired-entry-id",
      "retired-sense-id",
    ]);

    const reserved = collectReservedIdentifiers(dataset);
    const existingIds = [entry.id, entry.senses[0].id, ...dataset.retiredIds];
    expect(reserved).toEqual(new Set(existingIds));
    const allocated = allocateDictionaryIdentifier(reserved);
    expect(existingIds).not.toContain(allocated);
    expect(reserved).toEqual(new Set([...existingIds, allocated]));

    expect(dataset.entries).toEqual([entry]);
    expect(dataset.retiredIds).toEqual([
      "retired-entry-id",
      "retired-sense-id",
    ]);
    for (const [file, content] of Object.entries(fixtureFiles)) {
      expect(await readFile(join(directory, file), "utf8")).toBe(content);
    }
  });
});

test.each([
  ["unfinished JSON", { "entries.json": "[" }, /entries\.json: invalid JSON/],
  [
    "malformed entries",
    { "entries.json": '[{"id":"test-entry-id"}]' },
    /entries\.json: validation failed[\s\S]*\/0\/headword \[required\]/,
  ],
  [
    "invalid metadata",
    { "metadata.json": JSON.stringify({ ...metadata, entryCount: -1 }) },
    /metadata\.json: validation failed[\s\S]*\/entryCount \[minimum\]/,
  ],
  [
    "non-array retired registry",
    { "retired-ids.json": "{}" },
    /retired-ids\.json: expected an array/,
  ],
  [
    "invalid retired identifier",
    { "retired-ids.json": '["retired-test-id"," "]' },
    /retired-ids\.json \/1: expected a nonblank identifier string/,
  ],
] as const)(
  "rejects %s with actionable file and field information",
  async (_name, overrides, message) => {
    await withFixture(async (directory) => {
      await expect(loadDictionaryDataset(directory)).rejects.toThrow(message);
    }, overrides);
  },
);
