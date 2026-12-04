import { normalizeSearchText } from "../../lib/dictionary/normalization";
import type { DictionaryEntry } from "../../lib/dictionary/types";

export type SearchDirection = "falam-to-english" | "english-to-falam";
export type MatchClassification = "exact" | "prefix" | "substring";

export interface SearchQuery {
  direction: SearchDirection;
  text: string;
}

export interface EntryReference {
  entryId: DictionaryEntry["id"];
}

export interface SenseReference extends EntryReference {
  senseId: DictionaryEntry["senses"][number]["id"];
}

export interface FalamSearchRecord extends EntryReference {
  headwordKey: string;
  variantKeys: string[];
}

export interface EnglishSearchRecord extends SenseReference {
  glossKeys: string[];
}

export interface DictionarySearchIndex {
  falam: FalamSearchRecord[];
  english: EnglishSearchRecord[];
}

export type SearchResult = { match: MatchClassification } & (
  | ({ direction: "falam-to-english" } & EntryReference)
  | ({ direction: "english-to-falam" } & SenseReference)
);

export function buildSearchIndex(
  entries: readonly DictionaryEntry[],
): DictionarySearchIndex {
  const falam: FalamSearchRecord[] = [];
  const english: EnglishSearchRecord[] = [];

  for (const entry of entries) {
    falam.push({
      entryId: entry.id,
      headwordKey: normalizeSearchText(entry.headword),
      variantKeys: (entry.variants ?? []).map(normalizeSearchText),
    });

    for (const sense of entry.senses) {
      english.push({
        entryId: entry.id,
        senseId: sense.id,
        glossKeys: sense.glosses.map(normalizeSearchText),
      });
    }
  }

  return { falam, english };
}
