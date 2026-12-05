import { writeFile } from "node:fs/promises";
import { loadDictionaryDataset } from "../src/lib/dictionary/dataset.ts";
import { checkDatasetIntegrity } from "../src/lib/dictionary/integrity.ts";

const dataset = await loadDictionaryDataset();
const issues = checkDatasetIntegrity(dataset);
if (issues.length) {
  throw new Error(`Dictionary export failed:\n${issues.join("\n")}`);
}

const { entries, metadata } = dataset;
await writeFile(
  new URL("../public/dictionary.json", import.meta.url),
  JSON.stringify({ entries, metadata }) + "\n",
  "utf8",
);
