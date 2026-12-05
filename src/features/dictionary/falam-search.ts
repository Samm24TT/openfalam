import { normalizeSearchText } from "../../lib/dictionary/normalization";
import { classifyMatch } from "./match-classification";
import type { DictionarySearchIndex, SearchResult } from "./search-index";

type FalamSearchResult = Extract<
  SearchResult,
  { direction: "falam-to-english" }
>;

export function searchFalamToEnglish(
  index: DictionarySearchIndex,
  rawQuery: string,
): FalamSearchResult[] {
  const query = normalizeSearchText(rawQuery);
  if (query === "") return [];

  const results: FalamSearchResult[] = [];
  for (const { entryId, headwordKey, variantKeys } of index.falam) {
    for (const key of [headwordKey, ...variantKeys]) {
      const match = classifyMatch(key, query);
      if (match)
        results.push({ direction: "falam-to-english", entryId, match });
    }
  }

  return results;
}
