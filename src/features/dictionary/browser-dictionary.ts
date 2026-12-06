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

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isTextArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) && value.every((item) => typeof item === "string")
  );
}

function isSearchableEntry(value: unknown): boolean {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.headword === "string" &&
    (value.variants === undefined || isTextArray(value.variants)) &&
    Array.isArray(value.senses) &&
    value.senses.every(
      (sense: unknown) =>
        isRecord(sense) &&
        typeof sense.id === "string" &&
        isTextArray(sense.glosses),
    )
  );
}

function hasSnapshotShape(input: unknown): input is PublicDictionarySnapshot {
  // Check the public envelope and fields needed to build the index.
  // The build remains responsible for full schema and integrity validation.
  if (
    !isRecord(input) ||
    !Array.isArray(input.entries) ||
    !isRecord(input.metadata)
  ) {
    return false;
  }

  const { entries, metadata } = input;
  return (
    typeof metadata.name === "string" &&
    typeof metadata.version === "string" &&
    typeof metadata.schemaVersion === "string" &&
    metadata.sourceLanguage === "cfm" &&
    metadata.targetLanguage === "en" &&
    metadata.license === "CC0-1.0" &&
    metadata.entryCount === entries.length &&
    entries.every(isSearchableEntry)
  );
}

export async function loadBrowserDictionary() {
  const url = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/dictionary.json`;
  let response: Response;
  try {
    response = await fetch(url);
  } catch (cause) {
    throw new Error(`Could not reach dictionary snapshot: ${url}`, { cause });
  }

  if (!response.ok) {
    throw new Error(
      `Could not load dictionary snapshot (${response.status}): ${url}`,
    );
  }

  let snapshot: unknown;
  try {
    snapshot = await response.json();
  } catch (cause) {
    throw new Error(`Dictionary snapshot is not valid JSON: ${url}`, { cause });
  }
  if (!hasSnapshotShape(snapshot)) {
    throw new Error(`Unexpected dictionary snapshot structure: ${url}`);
  }

  return createDictionarySearch(snapshot);
}
