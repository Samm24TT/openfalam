import { expect, test } from "vitest";
import { searchEnglishToFalam } from "../../src/features/dictionary/english-search";
import {
  buildSearchIndex,
  type MatchClassification,
} from "../../src/features/dictionary/search-index";
import type { DictionaryEntry } from "../../src/lib/dictionary/types";

// Non-linguistic placeholders only. These fixtures do not represent dictionary data.
const entry: DictionaryEntry = {
  id: "test-entry",
  headword: "[TEST HEADWORD ONLY]",
  language: "cfm",
  variants: ["[TEST VARIANT ONLY]"],
  senses: [
    {
      id: "test-sense",
      partOfSpeech: "noun",
      definition: "[TEST DEFINITION ONLY]",
      glosses: ["  [TEST CAFE\u0301  GLOSS!]  ", "[TEST SECOND GLOSS]"],
      examples: [
        {
          falam: "[TEST FALAM EXAMPLE ONLY]",
          english: "[TEST ENGLISH EXAMPLE ONLY]",
        },
      ],
    },
  ],
  provenance: { sourceType: "original" },
  reviewStatus: "verified",
  createdAt: "2026-01-01",
  updatedAt: "2026-01-01",
};

const index = buildSearchIndex([entry]);

function hit(entryId: string, senseId: string, match: MatchClassification) {
  return { direction: "english-to-falam", entryId, senseId, match };
}

test.each([
  ["[TEST CAF\u00c9  GLOSS!]", "exact"],
  ["[test caf\u00e9", "prefix"],
  ["caf\u00e9  gloss", "substring"],
  ["[TEST SECOND GLOSS]", "exact"],
  ["  \t[TeSt CaFe\u0301  GlOsS!]\n", "exact"],
] as const)("classifies query %j as %s", (query, match) => {
  expect(searchEnglishToFalam(index, query)).toEqual([
    hit("test-entry", "test-sense", match),
  ]);
});

test.each([
  "",
  " \t\r\n ",
  "[MISSING TEST KEY]",
  "[TEST CAFE  GLOSS!]",
  "[TEST CAF\u00c9 GLOSS!]",
  "[TEST CAF\u00c9  GLOSS]",
  "[TEST HEADWORD ONLY]",
  "[TEST VARIANT ONLY]",
  "[TEST DEFINITION ONLY]",
  "[TEST FALAM EXAMPLE ONLY]",
  "[TEST ENGLISH EXAMPLE ONLY]",
])("returns no matches for %j", (query) => {
  expect(searchEnglishToFalam(index, query)).toEqual([]);
});

test("returns no matches for an empty dictionary", () => {
  expect(searchEnglishToFalam(buildSearchIndex([]), "[TEST KEY]")).toEqual([]);
});

test("preserves every matching gloss and sense reference in index order without changing the data", () => {
  const sense = entry.senses[0];
  const entries: DictionaryEntry[] = [
    {
      ...entry,
      senses: [
        {
          ...sense,
          glosses: ["[TEST KEY] PREFIX", "SUFFIX [TEST KEY]", "[TEST KEY]"],
        },
        { ...sense, id: "test-second-sense", glosses: ["[TEST KEY]"] },
      ],
    },
    {
      ...entry,
      id: "test-homograph",
      senses: [
        { ...sense, id: "test-homograph-sense", glosses: ["[TEST KEY]"] },
      ],
    },
    {
      ...entry,
      id: "test-other",
      headword: "[TEST OTHER HEADWORD]",
      senses: [{ ...sense, id: "test-other-sense", glosses: ["[TEST KEY]"] }],
    },
  ];
  const searchIndex = buildSearchIndex(entries);
  const entriesBefore = structuredClone(entries);
  const indexBefore = structuredClone(searchIndex);
  const first = searchEnglishToFalam(searchIndex, "[TEST KEY]");

  expect(first).toEqual([
    hit("test-entry", "test-sense", "prefix"),
    hit("test-entry", "test-sense", "substring"),
    hit("test-entry", "test-sense", "exact"),
    hit("test-entry", "test-second-sense", "exact"),
    hit("test-homograph", "test-homograph-sense", "exact"),
    hit("test-other", "test-other-sense", "exact"),
  ]);
  expect(searchEnglishToFalam(searchIndex, "[TEST KEY]")).toEqual(first);
  expect(searchIndex).toEqual(indexBefore);
  expect(entries).toEqual(entriesBefore);
});
