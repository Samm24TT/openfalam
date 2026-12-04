import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { isDictionaryIdentifier } from "./identifiers";
import type { DatasetMetadata, DictionaryEntry } from "./types";
import {
  validateDatasetMetadata,
  validateDictionaryEntries,
  type ValidationResult,
} from "./validation";

export interface DictionaryDataset {
  entries: DictionaryEntry[];
  metadata: DatasetMetadata;
  retiredIds: string[];
}

const canonicalDirectory = fileURLToPath(
  new URL("../../../data/", import.meta.url),
);

async function readJson(file: string): Promise<unknown> {
  const text = await readFile(file, "utf8");
  try {
    return JSON.parse(text) as unknown;
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw new Error(`${file}: invalid JSON: ${detail}`, { cause: error });
  }
}

function requireValid<T>(file: string, result: ValidationResult<T>): T {
  if (result.valid) return result.data;

  const issues = result.errors
    .map(
      ({ path, keyword, message }) =>
        `${path || "(root)"} [${keyword}] ${message}`,
    )
    .join("\n");
  throw new Error(`${file}: validation failed\n${issues}`);
}

function readRetiredIds(file: string, input: unknown): string[] {
  if (!Array.isArray(input)) {
    throw new Error(`${file}: expected an array of retired identifiers`);
  }

  return input.map((id: unknown, index) => {
    if (!isDictionaryIdentifier(id)) {
      throw new Error(
        `${file} /${index}: expected a nonblank identifier string`,
      );
    }
    return id;
  });
}

export async function loadDictionaryDataset(
  directory = canonicalDirectory,
): Promise<DictionaryDataset> {
  const entriesFile = join(directory, "entries.json");
  const metadataFile = join(directory, "metadata.json");
  const retiredFile = join(directory, "retired-ids.json");
  const [entries, metadata, retiredIds] = await Promise.all([
    readJson(entriesFile),
    readJson(metadataFile),
    readJson(retiredFile),
  ]);

  return {
    entries: requireValid(entriesFile, validateDictionaryEntries(entries)),
    metadata: requireValid(metadataFile, validateDatasetMetadata(metadata)),
    retiredIds: readRetiredIds(retiredFile, retiredIds),
  };
}

export function collectReservedIdentifiers(
  dataset: Pick<DictionaryDataset, "entries" | "retiredIds">,
): Set<string> {
  const reserved = new Set(dataset.retiredIds);
  for (const entry of dataset.entries) {
    reserved.add(entry.id);
    for (const sense of entry.senses) {
      reserved.add(sense.id);
    }
  }
  return reserved;
}
