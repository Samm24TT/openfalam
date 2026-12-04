# OpenFalam dataset schemas

[Entries schema](../data/schema.json) defines the canonical `entries.json`
array. [Metadata schema](../data/metadata.schema.json) defines the companion
`metadata.json` release record. Both use JSON Schema Draft 2020-12. These files
define the data contract. The [dataset guide](DICTIONARY_DATASET.md) describes
the initialized metadata, empty entries array, and retired-ID registry.

## Entries

| Field                    | Required | Meaning and constraint                                                                                                                                                                       |
| ------------------------ | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`                     | Yes      | Stable opaque ID. Use a separate ID for each distinct homograph, and keep that ID when correcting its spelling or content. Retired IDs are never recycled.                                   |
| `headword`               | Yes      | Verified standard written Falam spelling.                                                                                                                                                    |
| `language`               | Yes      | The Falam language code `cfm`.                                                                                                                                                               |
| `variants`               | No       | An array of verified alternative spellings within standard written Falam.                                                                                                                    |
| `senses`                 | Yes      | One or more senses of the same lexeme. Each entry must have at least one bilingual example across its senses.                                                                                |
| `provenance`             | Yes      | `sourceType` is `original` or `authorized`. Authorized material requires a nonblank `sourceRef` and rights that permit CC0 distribution. Original material may omit `sourceRef` or use null. |
| `reviewStatus`           | Yes      | Always `verified` in published data. The owner verifies each entry before publication and records approval in the pull request.                                                              |
| `createdAt`, `updatedAt` | Yes      | ISO calendar dates in YYYY-MM-DD form. The update date must be on or after the creation date.                                                                                                |

Distinct lexemes may share a headword. Related meanings of the same lexeme
belong in separate senses within one entry. Store text as UTF-8 in Unicode NFC
and preserve verified spelling, punctuation, and diacritics.

See [dictionary text and identifiers](DICTIONARY_TEXT_AND_IDS.md) for
search normalization, stored NFC checks, and identifier preservation.

## Senses and examples

| Field          | Required | Meaning and constraint                                                                                                                      |
| -------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`           | Yes      | Stable sense ID, unique across the entire dataset.                                                                                          |
| `partOfSpeech` | Yes      | One exact lowercase value from the [approved categories](DATA_SCHEMA.md#approved-parts-of-speech).                                          |
| `definition`   | Yes      | An original, nonblank English explanation of the sense.                                                                                     |
| `glosses`      | Yes      | One or more nonblank English equivalents used for search.                                                                                   |
| `examples`     | No       | Bilingual examples for this sense. Each example requires nonblank `falam` and `english` sentences with a verified translation relationship. |

Use `other` only when no approved category fits a verified sense. Individual
senses may omit examples as long as another sense in the entry supplies one.
The MVP contract has no usage label or usage note fields. Any such extension
requires explicit review.

## Release metadata

All fields are required. `name` identifies the dataset. `version` identifies
the dataset release, and `schemaVersion` identifies the contract used by that
release. Both version labels are independent of the application version.
`sourceLanguage` is `cfm`, `targetLanguage` is `en`, and `license` is
`CC0-1.0`. `entryCount` is the nonnegative count of records in the companion
entries array. Breaking schema changes require a major schema version and
migration notes. Changes to the part-of-speech enum also require explicit
review and appropriate schema versioning.

The [validation guide](DICTIONARY_VALIDATION.md) describes the TypeScript
boundary and calendar date validation.

## Checks beyond the schema

The schemas define field presence, value shapes, allowed categories, and
minimum example coverage. The validator asserts calendar validity using the
date format. The [canonical dataset command](DICTIONARY_VALIDATION.md#validate-the-canonical-dataset)
also checks UTF-8, NFC, date ordering, identifier conflicts and uniqueness,
and metadata count agreement. Stable IDs across releases require review
against prior records. Linguistic accuracy, provenance, category fit, and
owner verification remain human review decisions.
