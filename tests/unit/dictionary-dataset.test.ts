import { spawnSync } from "node:child_process";
import { mkdtemp, readFile, rmdir, unlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "vitest";
import { checkDatasetIntegrity } from "../../src/lib/dictionary/integrity";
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

const validEntry = { ...entry, headword: entry.headword.normalize("NFC") };
const secondEntry = {
  ...validEntry,
  id: "test-second-entry",
  senses: [{ ...validEntry.senses[0], id: "test-second-sense" }],
};

test("integrity accepts distinct homographs with opaque IDs", () => {
  expect(
    checkDatasetIntegrity({
      entries: [validEntry, secondEntry],
      metadata: { ...metadata, entryCount: 2 },
      retiredIds: ["test-retired"],
    }),
  ).toEqual([]);
});

test.each([
  ["entry IDs", { ...secondEntry, id: validEntry.id }, "/1/id"],
  [
    "sense IDs",
    { ...secondEntry, senses: validEntry.senses },
    "/1/senses/0/id",
  ],
  [
    "entry and sense IDs",
    { ...secondEntry, id: validEntry.senses[0].id },
    "/1/id",
  ],
] as const)("detects duplicate %s globally", (_label, duplicate, field) => {
  const issues = checkDatasetIntegrity({
    entries: [validEntry, duplicate],
    metadata: { ...metadata, entryCount: 2 },
    retiredIds: [],
  });
  expect(issues).toHaveLength(1);
  expect(issues[0]).toContain(`entries.json ${field}`);
  expect(issues[0]).toContain("duplicate identifier");
  expect(issues[0]).toContain("first used at entries.json /0/");
});

test("reports multiple violations without modifying the dataset", () => {
  const decomposed = entry.headword;
  const dataset = {
    entries: [
      {
        ...entry,
        updatedAt: "2025-12-31",
        variants: [decomposed],
        senses: [
          {
            ...entry.senses[0],
            definition: decomposed,
            glosses: [decomposed],
            examples: [{ falam: decomposed, english: decomposed }],
          },
        ],
      },
    ],
    metadata: { ...metadata, entryCount: 0 },
    retiredIds: [entry.id, entry.senses[0].id, entry.senses[0].id],
  };
  const original = structuredClone(dataset);
  const issues = checkDatasetIntegrity(dataset);

  for (const field of [
    "/headword",
    "/variants/0",
    "/definition",
    "/glosses/0",
    "/examples/0/falam",
    "/examples/0/english",
  ]) {
    expect(issues.find((issue) => issue.includes(field))).toContain(
      "Unicode NFC",
    );
  }
  expect(issues).toEqual(
    expect.arrayContaining([
      expect.stringContaining("metadata.json /entryCount: expected 1, found 0"),
      expect.stringContaining("precedes createdAt"),
      expect.stringContaining("retired-ids.json /0: retired identifier"),
      expect.stringContaining("retired-ids.json /1: retired identifier"),
      expect.stringContaining("retired-ids.json /2: duplicate identifier"),
    ]),
  );
  expect(dataset).toEqual(original);
});

const cli = fileURLToPath(
  new URL("../../scripts/validate-dataset.mts", import.meta.url),
);

function runValidation(directory?: string) {
  return spawnSync(
    process.execPath,
    [
      "--experimental-default-type=module",
      cli,
      ...(directory ? [directory] : []),
    ],
    { encoding: "utf8" },
  );
}

test("command succeeds with the canonical empty dataset", () => {
  const result = runValidation();
  expect(result.stderr).toBe("");
  expect(result.status).toBe(0);
  expect(result.stdout).toContain("Dataset valid (0 entries, 0 retired IDs)");
});

test.each([
  [
    "valid fixture",
    { "entries.json": JSON.stringify([validEntry]) },
    0,
    /Dataset valid/,
  ],
  [
    "invalid retired ID",
    { "retired-ids.json": "[false]" },
    1,
    /retired-ids\.json \/0: expected a nonblank/,
  ],
  [
    "unverified status",
    {
      "entries.json": JSON.stringify([
        { ...validEntry, reviewStatus: "draft" },
      ]),
    },
    1,
    /\/0\/reviewStatus \[const\]/,
  ],
  [
    "integrity error",
    {
      "entries.json": JSON.stringify([validEntry]),
      "metadata.json": JSON.stringify({ ...metadata, entryCount: 0 }),
    },
    1,
    /metadata\.json \/entryCount: expected 1, found 0/,
  ],
] as const)(
  "command returns the correct status for %s",
  async (_label, overrides, status, message) => {
    await withFixture(async (directory) => {
      const result = runValidation(directory);
      expect(result.status).toBe(status);
      expect(status === 0 ? result.stdout : result.stderr).toMatch(message);
    }, overrides);
  },
);

test("rejects invalid UTF-8 without substituting replacement characters", async () => {
  await withFixture(async (directory) => {
    await writeFile(join(directory, "entries.json"), Buffer.from([0xff]));
    const result = runValidation(directory);
    expect(result.status).toBe(1);
    expect(result.stderr).toMatch(/entries\.json: expected valid UTF-8/);
  });
});
