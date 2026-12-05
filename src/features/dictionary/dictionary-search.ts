import { searchEnglishToFalam } from "./english-search";
import { searchFalamToEnglish } from "./falam-search";
import type {
  DictionarySearchIndex,
  EntryReference,
  MatchClassification,
  SearchQuery,
  SenseReference,
} from "./search-index";

export interface RankedSenseMatch {
  senseId: SenseReference["senseId"];
  match: MatchClassification;
}

export type RankedSearchResult = EntryReference & {
  match: MatchClassification;
} & (
    | { direction: "falam-to-english" }
    | { direction: "english-to-falam"; matchingSenses: RankedSenseMatch[] }
  );

const priority: Record<MatchClassification, number> = {
  exact: 0,
  prefix: 1,
  substring: 2,
};

function compareText(left: string, right: string): number {
  if (left === right) return 0;
  return left < right ? -1 : 1;
}

export function searchDictionary(
  index: DictionarySearchIndex,
  query: SearchQuery,
): RankedSearchResult[] {
  const { direction, text } = query;
  const matches =
    direction === "falam-to-english"
      ? searchFalamToEnglish(index, text)
      : searchEnglishToFalam(index, text);
  if (matches.length === 0) return [];

  const groups = new Map<
    string,
    { match: MatchClassification; senses: Map<string, MatchClassification> }
  >();

  for (const hit of matches) {
    let group = groups.get(hit.entryId);
    if (!group) {
      group = { match: hit.match, senses: new Map() };
      groups.set(hit.entryId, group);
    } else if (priority[hit.match] < priority[group.match]) {
      group.match = hit.match;
    }

    if (hit.direction === "english-to-falam") {
      const previous = group.senses.get(hit.senseId);
      if (previous === undefined || priority[hit.match] < priority[previous]) {
        // Updating an existing key preserves the sense's insertion order.
        group.senses.set(hit.senseId, hit.match);
      }
    }
  }

  const headwordKeys = new Map(
    index.falam.map(({ entryId, headwordKey }) => [entryId, headwordKey]),
  );
  const ranked = Array.from(
    groups,
    ([entryId, { match, senses }]): RankedSearchResult => {
      if (direction === "falam-to-english")
        return { direction, entryId, match };

      return {
        direction,
        entryId,
        match,
        matchingSenses: Array.from(senses, ([senseId, match]) => ({
          senseId,
          match,
        })),
      };
    },
  );

  return ranked.sort(
    (left, right) =>
      priority[left.match] - priority[right.match] ||
      compareText(
        headwordKeys.get(left.entryId) ?? "",
        headwordKeys.get(right.entryId) ?? "",
      ) ||
      compareText(left.entryId, right.entryId),
  );
}
