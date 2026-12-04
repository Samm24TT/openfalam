import { expect, expectTypeOf, test } from "vitest";
import metadataSchema from "../../data/metadata.schema.json";
import entriesSchema from "../../data/schema.json";
import {
  partsOfSpeech,
  type BilingualExample,
  type DatasetMetadata,
  type DictionaryEntry,
  type DictionaryProvenance,
  type DictionarySense,
  type VerificationStatus,
} from "../../src/lib/dictionary/types";
import {
  validateDatasetMetadata,
  validateDictionaryEntries,
} from "../../src/lib/dictionary/validation";

// Non-linguistic structural fixtures. These strings are not dictionary data.
const placeholder = "[NON-LINGUISTIC TEST PLACEHOLDER]";
const sense: DictionarySense = {
  id: "test-sense-1",
  partOfSpeech: "noun",
  definition: placeholder,
  glosses: [placeholder],
  examples: [{ falam: placeholder, english: placeholder }],
};

const entry: DictionaryEntry = {
  id: "test-entry-1",
  headword: placeholder,
  language: "cfm",
  senses: [sense],
  provenance: { sourceType: "original" },
  reviewStatus: "verified",
  createdAt: "2024-02-29",
  updatedAt: "2024-03-01",
};

const metadata: DatasetMetadata = {
  name: placeholder,
  version: "test-dataset-version",
  schemaVersion: "test-schema-version",
  sourceLanguage: "cfm",
  targetLanguage: "en",
  license: "CC0-1.0",
  entryCount: 1,
};

function without<T extends object>(record: T, field: keyof T) {
  return Object.fromEntries(
    Object.entries(record).filter(([key]) => key !== field),
  );
}

test("accepts entries with optional variants and several senses without mutating input", () => {
  const input: unknown = [
    {
      ...entry,
      variants: [` ${placeholder} `],
      senses: [
        { ...sense, id: "test-sense-2", partOfSpeech: "verb", examples: [] },
        sense,
      ],
      provenance: { sourceType: "authorized", sourceRef: "test-reference" },
    },
  ];
  const snapshot = structuredClone(input);
  const result = validateDictionaryEntries(input);

  expect(result.valid).toBe(true);
  if (result.valid) {
    expectTypeOf(result.data).toEqualTypeOf<DictionaryEntry[]>();
    expect(result.data).toBe(input);
    expect(result.data).toEqual(snapshot);
  }
  expect(validateDictionaryEntries([entry]).valid).toBe(true);
});

test.each([
  ["a missing headword", without(entry, "headword"), "/0/headword", "required"],
  ["a blank identifier", { ...entry, id: " \t" }, "/0/id", "pattern"],
  ["a numeric identifier", { ...entry, id: 42 }, "/0/id", "type"],
  ["an empty sense array", { ...entry, senses: [] }, "/0/senses", "minItems"],
  ["a missing sense field", without(entry, "senses"), "/0/senses", "required"],
  [
    "a non-approved part of speech",
    { ...entry, senses: [{ ...sense, partOfSpeech: "Noun" }] },
    "/0/senses/0/partOfSpeech",
    "enum",
  ],
  [
    "no example anywhere in the entry",
    { ...entry, senses: [{ ...sense, examples: [] }] },
    "/0/senses",
    "contains",
  ],
  [
    "a missing English example",
    { ...entry, senses: [{ ...sense, examples: [{ falam: placeholder }] }] },
    "/0/senses/0/examples/0/english",
    "required",
  ],
  [
    "a draft review status",
    { ...entry, reviewStatus: "draft" },
    "/0/reviewStatus",
    "const",
  ],
  [
    "authorized material without a source reference",
    { ...entry, provenance: { sourceType: "authorized" } },
    "/0/provenance/sourceRef",
    "required",
  ],
  [
    "an impossible calendar date",
    { ...entry, createdAt: "2025-02-29" },
    "/0/createdAt",
    "format",
  ],
  [
    "a malformed date",
    { ...entry, createdAt: "2024-2-29" },
    "/0/createdAt",
    "pattern",
  ],
  [
    "an unexpected field with JSON Pointer characters",
    { ...entry, "unexpected/~": placeholder },
    "/0/unexpected~1~0",
    "additionalProperties",
  ],
])("rejects %s and identifies the field", (_name, record, path, keyword) => {
  const input = [record];
  const snapshot = structuredClone(input);
  expect(validateDictionaryEntries(input)).toMatchObject({
    valid: false,
    errors: expect.arrayContaining([
      expect.objectContaining({ path, keyword, message: expect.any(String) }),
    ]),
  });
  expect(input).toEqual(snapshot);
});

test("returns typed metadata with independent nonblank version labels", () => {
  const input: unknown = metadata;
  const result = validateDatasetMetadata(input);
  expect(result.valid).toBe(true);
  if (result.valid) {
    expectTypeOf(result.data).toEqualTypeOf<DatasetMetadata>();
    expect(result.data).toBe(input);
  }
});

test.each([
  [
    "a missing schema version",
    without(metadata, "schemaVersion"),
    "/schemaVersion",
    "required",
  ],
  [
    "a blank version label",
    { ...metadata, version: " " },
    "/version",
    "pattern",
  ],
  ["a numeric version", { ...metadata, version: 1 }, "/version", "type"],
  [
    "an incorrect license",
    { ...metadata, license: "MIT" },
    "/license",
    "const",
  ],
  [
    "a negative count",
    { ...metadata, entryCount: -1 },
    "/entryCount",
    "minimum",
  ],
  [
    "a count encoded as text",
    { ...metadata, entryCount: "1" },
    "/entryCount",
    "type",
  ],
  [
    "an unexpected field",
    { ...metadata, extra: null },
    "/extra",
    "additionalProperties",
  ],
  ["a non-object", null, "", "type"],
])("rejects metadata with %s", (_name, input, path, keyword) => {
  expect(validateDatasetMetadata(input)).toMatchObject({
    valid: false,
    errors: expect.arrayContaining([
      expect.objectContaining({ path, keyword }),
    ]),
  });
});

test("keeps TypeScript field names and the approved enum aligned with the schemas", () => {
  const definitions = entriesSchema.$defs;
  expect(partsOfSpeech).toEqual(definitions.sense.properties.partOfSpeech.enum);
  expectTypeOf<keyof DictionaryEntry>().toEqualTypeOf<
    keyof typeof definitions.entry.properties
  >();
  expectTypeOf<keyof DictionarySense>().toEqualTypeOf<
    keyof typeof definitions.sense.properties
  >();
  expectTypeOf<keyof BilingualExample>().toEqualTypeOf<
    keyof typeof definitions.bilingualExample.properties
  >();
  expectTypeOf<keyof DictionaryProvenance>().toEqualTypeOf<
    keyof typeof definitions.provenance.properties
  >();
  expectTypeOf<keyof DatasetMetadata>().toEqualTypeOf<
    keyof typeof metadataSchema.properties
  >();

  expectTypeOf<VerificationStatus>().toEqualTypeOf<"verified">();
  expect(definitions.entry.properties.reviewStatus.const).toBe("verified");
});
