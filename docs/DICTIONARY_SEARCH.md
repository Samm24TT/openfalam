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
Both lookup functions use the same utility for raw queries.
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

## English–Falam lookup

Call `searchEnglishToFalam(index, rawQuery)` from
`src/features/dictionary/english-search.ts`. It searches only the normalized
English gloss keys for each sense. Definitions, examples, Falam headwords,
and alternative spellings are outside this lookup. A blank query, empty index,
or query with no matching gloss returns an empty array.

Both directions share the same exact, prefix, and substring classifier.
English–Falam returns one result per matching gloss with
`direction: "english-to-falam"`, `entryId`, `senseId`, and `match`.
The result points to the original sense within the original entry. Results
preserve entry, sense, and gloss order. Several glosses in one sense, several
senses sharing a gloss, and distinct entries or homographs sharing a gloss
all keep their individual matches.

## Ranked bilingual search

Call `searchDictionary(index, query)` from
`src/features/dictionary/dictionary-search.ts` with an index from
`buildSearchIndex` and a `SearchQuery` containing `direction` and raw `text`.
The function dispatches to the corresponding lookup and returns
`RankedSearchResult[]`. Blank queries, empty indexes, and unmatched queries
return an empty array.

Each stable `entryId` appears once, with the strongest available classification:
`exact`, then `prefix`, then `substring`. The group's strength determines its
rank. The [approved architecture](ARCHITECTURE.md#search-contract) breaks ties
by headword and then entry ID. The implementation uses the normalized headword
key already in the index and compares both keys and IDs by string code units.
Distinct homographs remain separate, including when they share a headword key.

Falam–English groups entry-level spelling matches. Resolve the entry ID to
display the original entry and all its senses. English–Falam groups gloss
matches by entry and returns `matchingSenses`, with each `senseId` listed once
at its strongest classification. Matching senses keep their original order,
including weaker matches. The strongest sense classification determines the
entry's classification.

The raw lookup functions remain available for key-level results. The unified
function preserves the input data and index. Browser dataset integration and
the search UI remain separate work.
