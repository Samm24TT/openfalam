# Dictionary dataset organization and versioning

| File                                                                                                      | Role                                                                                             |
| --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| [`data/entries.json`](../data/entries.json)                                                               | The canonical array of verified entries. It is empty during initialization.                      |
| [`data/metadata.json`](../data/metadata.json)                                                             | Dataset name, independent dataset and schema versions, language codes, license, and entry count. |
| [`data/retired-ids.json`](../data/retired-ids.json)                                                       | One persistent array for retired entry and sense IDs in the shared identifier namespace.         |
| [`data/CHANGELOG.md`](../data/CHANGELOG.md)                                                               | Unreleased changes and future dataset release history.                                           |
| [`data/schema.json`](../data/schema.json) and [`data/metadata.schema.json`](../data/metadata.schema.json) | The authoritative structural contracts for entries and metadata.                                 |
| [`data/LICENSE`](../data/LICENSE)                                                                         | CC0 1.0 terms for original dictionary data.                                                      |

## Loading and validation

Use `loadDictionaryDataset()` from `src/lib/dictionary/dataset.ts` in Node.js
development and build-time tooling. It reads the three canonical JSON files,
validates entries and metadata with the [existing validators](DICTIONARY_VALIDATION.md),
and checks that every retired ID is a nonblank string. Parse errors name the
file. Structural errors also identify the invalid field or registry index.
The loader leaves the files and stored text as supplied. Unit tests load the
canonical files in CI. The public app has no dependency on the loader.

Update `entryCount` to match the number of records in `entries.json` when
editing the dataset. Run [`pnpm data:validate`](DICTIONARY_VALIDATION.md#validate-the-canonical-dataset)
to check the canonical files and their dataset-wide constraints.

## Reserving and retiring identifiers

Call `collectReservedIdentifiers(dataset)` to combine active entry and sense
IDs from the loaded entries with the persistent retired IDs. Pass the
resulting set to `allocateDictionaryIdentifier(reserved)` and reuse that set
throughout an editing session. Active IDs live only in the canonical entries.
See the [allocation policy](DICTIONARY_TEXT_AND_IDS.md#allocating-ids).

When removing a sense or entry, add every removed ID to `retired-ids.json` in
the same change. Removing a whole entry retires the entry ID and all of its
sense IDs. Keep retired IDs permanently. Corrections retain the existing IDs.
Independent contributors and processes can have different snapshots of the
files and in-memory reservations, so reconcile changes against the latest
dataset before publication.

## Versions and releases

The initial metadata identifies the planned dataset as `0.1.0` and its
contract as `1.0.0`. The dataset, schema, and application have independent
versions. The initial files are unreleased.

Collect changes under **Unreleased** in the dataset changelog and set the
dataset version when preparing a release. Use a patch increment for
compatible corrections, a minor increment for additions, and a major increment
for breaking changes such as removing a published entry or sense ID. A
correction that replaces a published ID follows the removal rule. Changes
that affect only application code leave the dataset version as-is.

Use a patch schema increment for documentation corrections, a minor increment
for backward-compatible contract extensions, and a major increment with
migration notes for breaking contract changes. Update the metadata's
`schemaVersion` when publishing a dataset against a new schema version.
Changes to the part-of-speech enum also require explicit review.

Identify each future dataset release by its `metadata.json` dataset version
and the matching dated changelog section. A release snapshots the canonical
entries, metadata, and the referenced schema contract.

## Dataset information and downloads

The static `/dataset/` page reads canonical `metadata.json` at build time.
The existing export verifies metadata entry count against canonical entries.
The page shows the current search snapshot's dataset version, schema version,
count, languages, license and JSON format without fetching the full snapshot.
Its links point
to the dataset guide, schemas, changelog, and applicable CC0 terms.

`DatasetDownload` renders an explanation while an approved artifact is
unavailable. The current public `dictionary.json` serves site search.
Dataset contents, a version label and a Pages deployment do not independently
establish release approval. The current schema and changelog provide no
machine-readable release approval signal.

During M7, after the owner approves the canonical release and its dated
changelog, generate the exact UTF-8 JSON artifact from the approved canonical
data at build time, with its metadata and links to its schema and license.
Wire its site-relative artifact path and approved version into
`DatasetDownload`. The native link uses the production base path and suggests
`openfalam-dataset-<version>.json`. Keep released versions tied to their
approved bytes. The M4-06 browser test serves a fixture on a dedicated local
origin to exercise the link and compare the downloaded bytes. Any new
mechanism that automates release approval requires owner review.

## Public browser snapshot

`pnpm build` and `pnpm dev` run `pnpm data:export` before Next.js. The
exporter reads the canonical files with the existing loader and checks both
structure and dataset-wide integrity before writing. It serializes entries
and metadata to the ignored `public/dictionary.json` file. Next.js copies it
to `out/dictionary.json` for production hosting. The public URL is
`/openfalam/dictionary.json` on GitHub Pages and `/dictionary.json` in local
development. The artifact keeps the original values and CC0 metadata. The
retired ID registry and build tooling stay outside the artifact.

Regenerate with `pnpm data:export` after editing canonical data during
development. A normal production build always regenerates it. See
[browser integration](DICTIONARY_SEARCH.md#browser-integration) for loading
and searching the snapshot. The current empty artifact is unreleased.
