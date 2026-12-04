import type { DictionaryDataset } from "./dataset.ts";
import { isNfc } from "./normalization.ts";

/** Check relationships and stored text after structural validation succeeds. */
export function checkDatasetIntegrity(dataset: DictionaryDataset): string[] {
  const issues: string[] = [];
  const active = new Map<string, string>();
  const retired = new Map<string, string>();

  function recordId(ids: Map<string, string>, id: string, location: string) {
    const first = ids.get(id);
    if (first === undefined) {
      ids.set(id, location);
    } else {
      issues.push(
        `${location}: duplicate identifier ${JSON.stringify(id)} (first used at ${first})`,
      );
    }
  }

  function checkNfc(text: string, location: string) {
    if (!isNfc(text))
      issues.push(`${location}: stored text must be Unicode NFC`);
  }

  if (dataset.metadata.entryCount !== dataset.entries.length) {
    issues.push(
      `metadata.json /entryCount: expected ${dataset.entries.length}, found ${dataset.metadata.entryCount}`,
    );
  }

  for (const [entryIndex, entry] of dataset.entries.entries()) {
    const entryPath = `entries.json /${entryIndex}`;
    const entryLabel = `entry ${JSON.stringify(entry.id)}`;
    recordId(active, entry.id, `${entryPath}/id (${entryLabel})`);
    checkNfc(entry.headword, `${entryPath}/headword (${entryLabel})`);

    // The loader has already verified the fixed-width YYYY-MM-DD format.
    if (entry.updatedAt < entry.createdAt) {
      issues.push(
        `${entryPath}/updatedAt (${entryLabel}): ${entry.updatedAt} precedes createdAt (${entry.createdAt})`,
      );
    }

    for (const [index, variant] of (entry.variants ?? []).entries()) {
      checkNfc(variant, `${entryPath}/variants/${index} (${entryLabel})`);
    }

    for (const [senseIndex, sense] of entry.senses.entries()) {
      const sensePath = `${entryPath}/senses/${senseIndex}`;
      const label = `${entryLabel}, sense ${JSON.stringify(sense.id)}`;
      recordId(active, sense.id, `${sensePath}/id (${label})`);
      checkNfc(sense.definition, `${sensePath}/definition (${label})`);
      for (const [index, gloss] of sense.glosses.entries()) {
        checkNfc(gloss, `${sensePath}/glosses/${index} (${label})`);
      }
      for (const [index, example] of (sense.examples ?? []).entries()) {
        checkNfc(
          example.falam,
          `${sensePath}/examples/${index}/falam (${label})`,
        );
        checkNfc(
          example.english,
          `${sensePath}/examples/${index}/english (${label})`,
        );
      }
    }
  }

  for (const [index, id] of dataset.retiredIds.entries()) {
    const location = `retired-ids.json /${index}`;
    recordId(retired, id, location);
    const activeLocation = active.get(id);
    if (activeLocation !== undefined) {
      issues.push(
        `${location}: retired identifier ${JSON.stringify(id)} is active at ${activeLocation}`,
      );
    }
  }

  return issues;
}
