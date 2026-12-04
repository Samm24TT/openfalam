import { expect, test } from "vitest";
import { buildSearchIndex } from "../../src/features/dictionary/search-index";
import type { DictionaryEntry } from "../../src/lib/dictionary/types";

// Non-linguistic structural fixtures. No string represents dictionary data.
const placeholder = "[NON-LINGUISTIC TEST PLACEHOLDER]";
const sampleEntry: DictionaryEntry = {
  id: "test-entry",
  headword: "  [TEST CAFE\u0301!]  ",
  language: "cfm",
  variants: ["  [TEST Café  Variant.]  "],
  senses: [
    {
      id: "test-sense",
      partOfSpeech: "noun",
      definition: placeholder,
      glosses: [" [TEST GLOSS  ONE!] ", "[TEST GLOSS TWO]"],
      examples: [{ falam: placeholder, english: placeholder }],
    },
  ],
  provenance: { sourceType: "original" },
  reviewStatus: "verified",
  createdAt: "2026-01-01",
  updatedAt: "2026-01-01",
};

test("builds an empty index for an empty dictionary", () => {
  expect(buildSearchIndex([])).toEqual({ falam: [], english: [] });
});

test("indexes normalized headwords, variants, and per-sense glosses only", () => {
  expect(buildSearchIndex([sampleEntry])).toEqual({
    falam: [
      {
        entryId: "test-entry",
        headwordKey: "[test café!]",
        variantKeys: ["[test café  variant.]"],
      },
    ],
    english: [
      {
        entryId: "test-entry",
        senseId: "test-sense",
        glossKeys: ["[test gloss  one!]", "[test gloss two]"],
      },
    ],
  });
});

test("preserves homographs and all sense references in source order", () => {
  const secondSense = {
    ...sampleEntry.senses[0],
    id: "test-second-sense",
    glosses: ["[SECOND TEST SENSE]"],
  };
  const homograph = {
    ...sampleEntry,
    id: "test-homograph",
    variants: undefined,
    senses: [
      {
        ...sampleEntry.senses[0],
        id: "test-homograph-sense",
        glosses: ["[TEST HOMOGRAPH GLOSS]"],
      },
    ],
  };

  const index = buildSearchIndex([
    { ...sampleEntry, senses: [...sampleEntry.senses, secondSense] },
    homograph,
  ]);

  expect(index.falam).toEqual([
    {
      entryId: "test-entry",
      headwordKey: "[test café!]",
      variantKeys: ["[test café  variant.]"],
    },
    { entryId: "test-homograph", headwordKey: "[test café!]", variantKeys: [] },
  ]);
  expect(index.english).toEqual([
    {
      entryId: "test-entry",
      senseId: "test-sense",
      glossKeys: ["[test gloss  one!]", "[test gloss two]"],
    },
    {
      entryId: "test-entry",
      senseId: "test-second-sense",
      glossKeys: ["[second test sense]"],
    },
    {
      entryId: "test-homograph",
      senseId: "test-homograph-sense",
      glossKeys: ["[test homograph gloss]"],
    },
  ]);
});

test("constructs deterministic independent keys and preserves original content", () => {
  const entries = [structuredClone(sampleEntry)];
  const original = structuredClone(entries);
  const first = buildSearchIndex(entries);
  const second = buildSearchIndex(entries);

  expect(first).toEqual(second);
  first.falam[0].variantKeys.push("[CHANGED TEST KEY]");
  first.english[0].glossKeys.push("[CHANGED TEST KEY]");

  expect(entries).toEqual(original);
  expect(buildSearchIndex(entries)).toEqual(second);
});
