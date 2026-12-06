import type { Metadata } from "next";
import datasetMetadata from "../../../data/metadata.json";
import { DatasetDownload } from "../../features/project/dataset-download";
import {
  InformationPage,
  repositoryFiles,
  repositoryUrl,
  ResourceLinks,
} from "../../features/project/information-page";

export const metadata: Metadata = { title: "Dataset | OpenFalam" };

const languageNames: Record<string, string> = { cfm: "Falam", en: "English" };

export default function DatasetPage() {
  const {
    name,
    version,
    schemaVersion,
    entryCount,
    sourceLanguage,
    targetLanguage,
    license,
  } = datasetMetadata;
  const details = [
    ["Dataset version", version],
    ["Schema version", schemaVersion],
    ["Verified entries", entryCount],
    [
      "Languages",
      `${languageNames[sourceLanguage]} (${sourceLanguage}) and ${languageNames[targetLanguage]} (${targetLanguage})`,
    ],
    ["Data license", license.replace("-", " ")],
    ["File format", "UTF-8 JSON"],
  ] as const;

  return (
    <InformationPage
      title={`${name} dataset`}
      lead="Open linguistic data for standard written Falam and English, designed for reuse in research and language tools."
    >
      <DatasetDownload />

      <section aria-labelledby="dataset-details-heading">
        <h2
          id="dataset-details-heading"
          className="text-xl font-semibold tracking-tight"
        >
          Search snapshot details
        </h2>
        <dl className="mt-3 grid gap-x-6 sm:grid-cols-2">
          {details.map(([label, value]) => (
            <div key={label} className="min-w-0 border-t border-surface py-3">
              <dt className="text-sm font-semibold">{label}</dt>
              <dd className="mt-0.5">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="dataset-resources-heading">
        <h2
          id="dataset-resources-heading"
          className="text-xl font-semibold tracking-tight"
        >
          Documentation and license
        </h2>
        <p className="mt-2 max-w-prose leading-relaxed">
          CC0 1.0 lets you reuse original OpenFalam data without mandatory
          attribution.
        </p>
        <ResourceLinks
          links={[
            [
              "Dictionary dataset guide",
              `${repositoryFiles}/docs/DICTIONARY_DATASET.md`,
            ],
            [
              "Schema documentation",
              `${repositoryFiles}/docs/DICTIONARY_SCHEMA.md`,
            ],
            ["Entries JSON Schema", `${repositoryFiles}/data/schema.json`],
            [
              "Metadata JSON Schema",
              `${repositoryFiles}/data/metadata.schema.json`,
            ],
            ["Dataset changelog", `${repositoryFiles}/data/CHANGELOG.md`],
            ["Dataset license (CC0 1.0)", `${repositoryFiles}/data/LICENSE`],
            ["OpenFalam repository", repositoryUrl],
          ]}
        />
      </section>
    </InformationPage>
  );
}
