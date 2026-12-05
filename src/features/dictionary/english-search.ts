import { normalizeSearchText } from "../../lib/dictionary/normalization";
import { classifyMatch } from "./match-classification";
import type { DictionarySearchIndex, SearchResult } from "./search-index";

type EnglishSearchResult = Extract<
  SearchResult,
  { direction: "english-to-falam" }
>;

export function searchEnglishToFalam(
  index: DictionarySearchIndex,
  rawQuery: string,
): EnglishSearchResult[] {
  const query = normalizeSearchText(rawQuery);
  if (query === "") return [];

  const results: EnglishSearchResult[] = [];
  for (const { entryId, senseId, glossKeys } of index.english) {
    for (const key of glossKeys) {
      const match = classifyMatch(key, query);
      if (match)
        results.push({
          direction: "english-to-falam",
          entryId,
          senseId,
          match,
        });
    }
  }

  return results;
}
