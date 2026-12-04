import { expect, test } from "vitest";
import { searchFalamToEnglish } from "../../src/features/dictionary/falam-search";
import {
  buildSearchIndex,
  type MatchClassification,
} from "../../src/features/dictionary/search-index";
import type { DictionaryEntry } from "../../src/lib/dictionary/types";

// Non-linguistic placeholders only. These fixtures do not represent dictionary data.
const entry: DictionaryEntry = {
  id: "test-entry",
  headword: "  [TEST CAFE\u0301  KEY!]  ",
  language: "cfm",
  variants: ["[TEST ALT KEY]"],
  senses: [
    {
      id: "test-sense",
      partOfSpeech: "noun",
      definition: "[TEST DEFINITION ONLY]",
      glosses: ["[TEST GLOSS ONLY]"],
      examples: [
        { falam: "[TEST EXAMPLE ONLY]", english: "[TEST EXAMPLE TEXT]" },
      ],
    },
  ],
  provenance: { sourceType: "original" },
  reviewStatus: "verified",
  createdAt: "2026-01-01",
  updatedAt: "2026-01-01",
};

const index = buildSearchIndex([entry]);

function hit(entryId: string, match: MatchClassification) {
  return { direction: "falam-to-english", entryId, match };
}

test.each([
  ["[TEST CAF\u00c9  KEY!]", "exact"],
  ["[test caf\u00e9", "prefix"],
  ["caf\u00e9  key", "substring"],
  ["[TEST ALT KEY]", "exact"],
  ["[test alt", "prefix"],
  ["alt key", "substring"],
  ["  \t[TeSt CaFe\u0301  KeY!]\n", "exact"],
] as const)("classifies query %j as %s", (query, match) => {
  expect(searchFalamToEnglish(index, query)).toEqual([hit(entry.id, match)]);
});

test.each([
  "",
  " \t\r\n ",
  "[MISSING TEST KEY]",
  "[TEST CAFE  KEY!]",
  "[TEST CAF\u00c9 KEY!]",
  "[TEST CAF\u00c9  KEY]",
  "[TEST GLOSS ONLY]",
  "[TEST DEFINITION ONLY]",
  "[TEST EXAMPLE ONLY]",
  "[TEST EXAMPLE TEXT]",
])("returns no matches for %j", (query) => {
  expect(searchFalamToEnglish(index, query)).toEqual([]);
});

test("returns no matches for an empty dictionary", () => {
  expect(searchFalamToEnglish(buildSearchIndex([]), "[TEST KEY]")).toEqual([]);
});

test("retains every matching key, including a stronger match later in the same entry", () => {
  const entries = [
    {
      ...entry,
      headword: "[TEST KEY] HEADWORD",
      variants: ["SUFFIX [TEST KEY]", "[TEST KEY]", "[TEST KEY] VARIANT"],
    },
    {
      ...entry,
      id: "test-other",
      headword: "[TEST KEY]",
      variants: [],
      senses: [{ ...entry.senses[0], id: "test-other-sense" }],
    },
  ];

  expect(searchFalamToEnglish(buildSearchIndex(entries), "[TEST KEY]")).toEqual(
    [
      hit(entry.id, "prefix"),
      hit(entry.id, "substring"),
      hit(entry.id, "exact"),
      hit(entry.id, "prefix"),
      hit("test-other", "exact"),
    ],
  );
});

test("preserves separate homograph references, source data, and deterministic index order", () => {
  const entries = [
    structuredClone(entry),
    {
      ...structuredClone(entry),
      id: "test-homograph",
      senses: [{ ...entry.senses[0], id: "test-homograph-sense" }],
    },
  ];
  const searchIndex = buildSearchIndex(entries);
  const entriesBefore = structuredClone(entries);
  const indexBefore = structuredClone(searchIndex);

  const query = "[TEST CAF\u00c9  KEY!]";
  const first = searchFalamToEnglish(searchIndex, query);
  expect(first).toEqual([
    hit(entry.id, "exact"),
    hit("test-homograph", "exact"),
  ]);
  expect(searchFalamToEnglish(searchIndex, query)).toEqual(first);
  expect(searchIndex).toEqual(indexBefore);
  expect(entries).toEqual(entriesBefore);
});
