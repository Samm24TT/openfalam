import { expect, test } from "vitest";
import {
  isNfc,
  normalizeSearchText,
} from "../../src/lib/dictionary/normalization";

test("produces the same search key for composed and decomposed text", () => {
  const composed = "Caf\u00e9";
  const decomposed = "Cafe\u0301";

  expect(normalizeSearchText(decomposed)).toBe("caf\u00e9");
  expect(normalizeSearchText(composed)).toBe(normalizeSearchText(decomposed));
});

test("folds case consistently for queries and searchable fields", () => {
  expect(normalizeSearchText("EXAMPLE")).toBe(normalizeSearchText("Example"));
  expect(normalizeSearchText("EXAMPLE")).toBe("example");
});

test("trims only the edges and preserves punctuation and diacritics", () => {
  expect(normalizeSearchText("\t Café,  Diner's—Menu!\t Listing \n")).toBe(
    "café,  diner's—menu!\t listing",
  );
  expect(normalizeSearchText("Café")).not.toBe(normalizeSearchText("Cafe"));
});

test.each(["", " \t\r\n "])(
  "normalizes empty text %j to an empty key",
  (text) => {
    expect(normalizeSearchText(text)).toBe("");
  },
);

test.each(["  Cafe\u0301—Menu  ", "  \u0130  ", " \t ", ""])(
  "keeps the search key idempotent and the original text intact for %j",
  (original) => {
    const stored = { text: original };
    const key = normalizeSearchText(stored.text);

    expect(normalizeSearchText(key)).toBe(key);
    expect(isNfc(key)).toBe(true);
    expect(stored.text).toBe(original);
  },
);

test("checks stored NFC independently of whitespace and case", () => {
  expect(isNfc("  CAF\u00c9  ")).toBe(true);
  expect(isNfc("  CAFE\u0301  ")).toBe(false);
  expect(isNfc("")).toBe(true);
});
