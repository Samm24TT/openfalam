import type {
  DatasetMetadata,
  DictionaryEntry,
} from "../../lib/dictionary/types";
import { searchDictionary } from "./dictionary-search";
import {
  buildSearchIndex,
  type EntryReference,
  type SearchQuery,
  type SenseReference,
} from "./search-index";

export interface PublicDictionarySnapshot {
  entries: readonly DictionaryEntry[];
  metadata: DatasetMetadata;
}

export function createDictionarySearch(snapshot: PublicDictionarySnapshot) {
  const { entries, metadata } = snapshot;
  const index = buildSearchIndex(entries);
  const entriesById = new Map(entries.map((entry) => [entry.id, entry]));

  return {
    entries,
    metadata,
    search: (query: SearchQuery) => searchDictionary(index, query),
    getEntry: (entryId: EntryReference["entryId"]) => entriesById.get(entryId),
    getSense: (
      entryId: EntryReference["entryId"],
      senseId: SenseReference["senseId"],
    ) => entriesById.get(entryId)?.senses.find((sense) => sense.id === senseId),
  };
}

export async function loadBrowserDictionary() {
  const url = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/dictionary.json`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(
      `Could not load dictionary snapshot (${response.status}): ${url}`,
    );
  }

  // The build validates the same-origin snapshot before publication.
  const snapshot: PublicDictionarySnapshot = await response.json();
  return createDictionarySearch(snapshot);
}
