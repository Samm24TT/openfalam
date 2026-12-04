# Dictionary search index

`src/features/dictionary/search-index.ts` defines the contracts and
`buildSearchIndex(entries)`. The builder takes typed dictionary entries
and returns two arrays of normalized keys and stable references.

| Direction          | Indexed fields                                                        | Reference               |
| ------------------ | --------------------------------------------------------------------- | ----------------------- |
| `falam-to-english` | One headword key and zero or more alternative spelling keys per entry | `entryId`               |
| `english-to-falam` | One or more English gloss keys per sense                              | `entryId` and `senseId` |

`SearchQuery` carries the direction and raw text. `SearchResult` carries a
direction, the matching reference, and an `exact`, `prefix`, or `substring`
classification. The Falam fields belong to the entry as a whole. An English
gloss belongs to a specific sense. Distinct homographs retain their separate
entry IDs even when their normalized keys are identical.

The builder calls the existing [search normalization utility](DICTIONARY_TEXT_AND_IDS.md#search-keys-and-stored-text).
It applies Unicode NFC, edge trimming, and locale-independent lowercase
conversion. Punctuation, diacritics, and internal whitespace are preserved.
Falam query execution uses the same utility for the raw query.
Use the original records for display.

The index preserves input entry, sense, and field order and returns empty
arrays for an empty dataset. It keeps only lookup keys and IDs. Definitions,
examples, and other display fields live in the original records. The builder
leaves the input unchanged and uses browser-compatible TypeScript and
JavaScript. Filesystem access and validation stay in the existing
[dataset tooling](DICTIONARY_DATASET.md#loading-and-validation).

## Falam–English lookup

Call `searchFalamToEnglish(index, rawQuery)` from
`src/features/dictionary/falam-search.ts`. It normalizes the query once and
returns an empty array for a blank query, an empty index, or a query that
matches no Falam key. Only the headword and alternative spelling keys are
searched.

Each matching key receives its strongest classification:

1. `exact` when the normalized key equals the normalized query.
2. `prefix` when a longer key starts with the query.
3. `substring` when the query occurs elsewhere in the key.

Each result has `direction: "falam-to-english"`, `entryId`, and
`match`. Resolve that reference against the original entries for display.
Matching keys are returned in index order, with the headword before its
variants. An entry can appear more than once if multiple keys match. All
classifications are retained for later ranking and entry-level deduplication.
Distinct homographs keep separate IDs.

English–Falam execution, final ranking, deduplication, and the search UI
remain separate work.
