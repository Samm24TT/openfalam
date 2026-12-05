import { expect, test, vi } from "vitest";
import { searchDictionary } from "../../src/features/dictionary/dictionary-search";
import * as englishSearch from "../../src/features/dictionary/english-search";
import { buildSearchIndex } from "../../src/features/dictionary/search-index";
import type { DictionaryEntry } from "../../src/lib/dictionary/types";

// Non-linguistic placeholders only. These fixtures do not represent dictionary data.
const token = "[TEST KEY]";
const placeholder = "[NON-LINGUISTIC TEST PLACEHOLDER]";

function testEntry(
  id: string,
  headword: string,
  glossesBySense: string[][] = [[placeholder]],
): DictionaryEntry {
  return {
    id,
    headword,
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

const directions = ["falam-to-english", "english-to-falam"] as const;

test.each(directions)(
  "ranks exact above prefix above substring for %s",
  (direction) => {
    const entries = [
      testEntry("test-substring", `START ${token}`, [[`START ${token}`]]),
      testEntry("test-prefix", `${token} END`, [[`${token} END`]]),
      testEntry("test-exact", token, [[token]]),
    ];
    expect(
      searchDictionary(buildSearchIndex(entries), {
        direction,
        text: token,
      }).map(({ entryId, match }) => [entryId, match]),
    ).toEqual([
      ["test-exact", "exact"],
      ["test-prefix", "prefix"],
      ["test-substring", "substring"],
    ]);
  },
);

test.each(directions)(
  "breaks %s ties by indexed headword and ID, preserving homographs",
  (direction) => {
    const entries = [
      testEntry("test-a", "[TEST Z HEADWORD]", [[token]]),
      testEntry("test-z", "[TEST A HEADWORD]", [[token]]),
      testEntry("test-b", "  [test a headword]  ", [[token]]),
    ].map((entry) => ({ ...entry, variants: [token] }));
    const query = { direction, text: token };
    const ranked = searchDictionary(buildSearchIndex(entries), query);

    expect(ranked.map(({ entryId }) => entryId)).toEqual([
      "test-b",
      "test-z",
      "test-a",
    ]);
    expect(
      searchDictionary(buildSearchIndex(entries.toReversed()), query),
    ).toEqual(ranked);
  },
);

test("groups matching headwords and variants without creating sense matches", () => {
  const entry = {
    ...testEntry("test-entry", `${token} END`, [[placeholder], [placeholder]]),
    variants: [`START ${token}`, token, `${token} OTHER`],
  };

  expect(
    searchDictionary(buildSearchIndex([entry]), {
      direction: "falam-to-english",
      text: token,
    }),
  ).toEqual([
    { direction: "falam-to-english", entryId: entry.id, match: "exact" },
  ]);
  expect(entry.senses).toHaveLength(2);
});

test("deduplicates gloss hits, retaining each sense in source order with its strongest classification", () => {
  const entry = testEntry("test-entry", "[TEST HEADWORD]", [
    [`START ${token}`, `${token} END`, `OTHER ${token}`],
    [`${token} END`, token, token, `START ${token}`],
    [placeholder],
    [`START ${token}`],
  ]);

  expect(
    searchDictionary(buildSearchIndex([entry]), {
      direction: "english-to-falam",
      text: token,
    }),
  ).toEqual([
    {
      direction: "english-to-falam",
      entryId: entry.id,
      match: "exact",
      matchingSenses: [
        { senseId: "test-entry-sense-0", match: "prefix" },
        { senseId: "test-entry-sense-1", match: "exact" },
        { senseId: "test-entry-sense-3", match: "substring" },
      ],
    },
  ]);
});

test("dispatches the same raw query to the requested direction", () => {
  const index = buildSearchIndex([
    testEntry("test-falam-only", token),
    testEntry("test-english-only", "[TEST OTHER]", [[token]]),
  ]);
  const text = "  [TeSt KeY]  ";
  expect(
    searchDictionary(index, { direction: "falam-to-english", text }),
  ).toEqual([
    {
      direction: "falam-to-english",
      entryId: "test-falam-only",
      match: "exact",
    },
  ]);
  expect(
    searchDictionary(index, { direction: "english-to-falam", text }),
  ).toEqual([
    {
      direction: "english-to-falam",
      entryId: "test-english-only",
      match: "exact",
      matchingSenses: [
        { senseId: "test-english-only-sense-0", match: "exact" },
      ],
    },
  ]);
});

test.each(directions)(
  "handles blank queries, missing matches and empty indexes for %s",
  (direction) => {
    const index = buildSearchIndex([testEntry("test-entry", token, [[token]])]);
    for (const text of ["", " \t\r\n ", "[MISSING TEST KEY]"]) {
      expect(searchDictionary(index, { direction, text })).toEqual([]);
    }
    expect(
      searchDictionary(buildSearchIndex([]), { direction, text: token }),
    ).toEqual([]);
  },
);

test("keeps source data, index and raw results unchanged across repeated searches", () => {
  const entries = [
    testEntry("test-weaker", "[TEST A]", [[`START ${token}`]]),
    testEntry("test-stronger", "[TEST B]", [[`${token} END`, token]]),
  ];
  const index = buildSearchIndex(entries);
  const raw = englishSearch.searchEnglishToFalam(index, token);
  for (const hit of raw) Object.freeze(hit);
  Object.freeze(raw);
  const original = structuredClone({ entries, index, raw });
  const getRaw = vi
    .spyOn(englishSearch, "searchEnglishToFalam")
    .mockReturnValue(raw);
  try {
    const query = {
      direction: "english-to-falam" as const,
      text: token,
    };
    const first = searchDictionary(index, query);
    expect(first.map(({ entryId }) => entryId)).toEqual([
      "test-stronger",
      "test-weaker",
    ]);
    expect(searchDictionary(index, query)).toEqual(first);
    expect(getRaw).toHaveBeenCalledTimes(2);
    expect({ entries, index, raw }).toEqual(original);
  } finally {
    getRaw.mockRestore();
  }
});
