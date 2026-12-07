import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import metadata from "../../../data/metadata.json" with { type: "json" };
import { DatasetDownload } from "../../../src/features/project/dataset-download";
import { startDatasetReleasePreview } from "../../helpers/dataset-release-preview.mjs";
import fixtureEntries from "./search-entries.json" with { type: "json" };

export async function previewReleasedDataset(baseURL: string) {
  // This explicitly non-linguistic release exists only on the test server.
  const version = "0.1.0-test." + "fixture".repeat(15);
  const artifactPath = "/test-only-approved-dataset.json";
  const artifact =
    JSON.stringify({
      entries: fixtureEntries,
      metadata: { ...metadata, version, entryCount: fixtureEntries.length },
    }) + "\n";
  const basePath = new URL(baseURL).pathname.replace(/\/$/, "");
  const releasedMarkup = renderToStaticMarkup(
    createElement(DatasetDownload, {
      release: { artifactPath, version },
      basePath,
    }),
  );
  const preview = await startDatasetReleasePreview(baseURL, {
    artifactPath,
    artifact,
    releasedMarkup,
  });

  return {
    ...preview,
    version,
    artifact,
    downloadPath: basePath + artifactPath,
  };
}
