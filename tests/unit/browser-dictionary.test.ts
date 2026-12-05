import { expect, test, vi } from "vitest";
import entries from "../../data/entries.json";
import metadata from "../../data/metadata.json";
import { createDictionarySearch } from "../../src/features/dictionary/browser-dictionary";
import * as searchIndex from "../../src/features/dictionary/search-index";
import type { DictionaryEntry } from "../../src/lib/dictionary/types";

test("makes the empty canonical snapshot available for either search direction", () => {
  const dictionary = createDictionarySearch({
    entries,
    metadata: {
      ...metadata,
      sourceLanguage: "cfm",
      targetLanguage: "en",
      license: "CC0-1.0",
    },
  });

  expect(dictionary.entries).toEqual([]);
  expect(dictionary.metadata).toEqual(metadata);
  expect(dictionary.getEntry("missing")).toBeUndefined();
  expect(dictionary.getSense("missing", "missing")).toBeUndefined();
  expect(
    dictionary.search({ direction: "falam-to-english", text: "[TEST]" }),
  ).toEqual([]);
  expect(
    dictionary.search({ direction: "english-to-falam", text: "[TEST]" }),
  ).toEqual([]);
});

// Non-linguistic placeholders. These records are never published.
const placeholder = "[NON-LINGUISTIC TEST PLACEHOLDER]";
const headword = " [TEST SHARED HEADWORD!] ";
const sense = {
  id: "test-sense-1",
  partOfSpeech: "noun" as const,
  definition: placeholder,
  glosses: ["[TEST KEY] PREFIX"],
  examples: [{ falam: placeholder, english: placeholder }],
};

const entry: DictionaryEntry = {
  id: "test-entry-a",
  headword,
  variants: ["[TEST VARIANT]"],
  language: "cfm",
  senses: [sense, { ...sense, id: "test-sense-2", glosses: ["[TEST KEY]"] }],
  provenance: { sourceType: "original" },
  reviewStatus: "verified",
  createdAt: "2026-01-01",
  updatedAt: "2026-01-01",
};
const homograph = {
  ...entry,
  id: "test-entry-z",
  senses: [
    { ...sense, id: "test-homograph-sense", glosses: ["PREFIX [TEST KEY]"] },
  ],
};

test("reuses one index across both directions and resolves original entries and senses", () => {
  const snapshot = {
    entries: [homograph, entry],
    metadata: {
      ...metadata,
      entryCount: 2,
      sourceLanguage: "cfm",
      targetLanguage: "en",
      license: "CC0-1.0",
    } as const,
  };
  const before = structuredClone(snapshot);
  const buildIndex = vi.spyOn(searchIndex, "buildSearchIndex");

  try {
    const dictionary = createDictionarySearch(snapshot);
    expect(buildIndex).toHaveBeenCalledExactlyOnceWith(snapshot.entries);
    const falam = dictionary.search({
      direction: "falam-to-english",
      text: headword,
    });
    expect(falam).toEqual([
      { direction: "falam-to-english", entryId: entry.id, match: "exact" },
      { direction: "falam-to-english", entryId: homograph.id, match: "exact" },
    ]);
    const originalEntry = dictionary.getEntry(falam[0].entryId);
    expect(originalEntry).toBe(entry);
    expect(originalEntry?.senses).toBe(entry.senses);

    const query = {
      direction: "english-to-falam",
      text: "[TEST KEY]",
    } as const;
    const english = dictionary.search(query);
    expect(english).toEqual([
      {
        direction: "english-to-falam",
        entryId: entry.id,
        match: "exact",
        matchingSenses: [
          { senseId: "test-sense-1", match: "prefix" },
          { senseId: "test-sense-2", match: "exact" },
        ],
      },
      {
        direction: "english-to-falam",
        entryId: homograph.id,
        match: "substring",
        matchingSenses: [
          { senseId: "test-homograph-sense", match: "substring" },
        ],
      },
    ]);
    expect(english[0].direction).toBe("english-to-falam");
    if (english[0].direction === "english-to-falam") {
      const matchingSense = english[0].matchingSenses[1].senseId;
      expect(dictionary.getSense(english[0].entryId, matchingSense)).toBe(
        entry.senses[1],
      );
      expect(dictionary.getSense(homograph.id, matchingSense)).toBeUndefined();
    }
    expect(dictionary.search(query)).toEqual(english);
    expect(dictionary.search({ ...query, text: " \t " })).toEqual([]);
    expect(dictionary.search({ ...query, text: "[MISSING TEST KEY]" })).toEqual(
      [],
    );
    expect(buildIndex).toHaveBeenCalledTimes(1);
    expect(snapshot).toEqual(before);
  } finally {
    buildIndex.mockRestore();
  }
});
