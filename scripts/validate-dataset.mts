import { loadDictionaryDataset } from "../src/lib/dictionary/dataset.ts";
import { checkDatasetIntegrity } from "../src/lib/dictionary/integrity.ts";

try {
  const dataset = await loadDictionaryDataset(process.argv[2]);
  const issues = checkDatasetIntegrity(dataset);
  if (issues.length > 0) {
    throw new Error(issues.join("\n"));
  }

  console.log(
    `Dataset valid (${dataset.entries.length} entries, ${dataset.retiredIds.length} retired IDs).`,
  );
} catch (error) {
  console.error("Dataset validation failed.");
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
