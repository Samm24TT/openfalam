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
Future query execution should normalize query text with the same utility.
Use the original records for display.

The index preserves input entry, sense, and field order and returns empty
arrays for an empty dataset. It keeps only lookup keys and IDs. Definitions,
examples, and other display fields live in the original records. The builder
leaves the input unchanged and uses browser-compatible TypeScript and
JavaScript. Filesystem access and validation stay in the existing
[dataset tooling](DICTIONARY_DATASET.md#loading-and-validation).

This milestone defines index construction and result contracts. Classification
of a query, ranking, blank-query behavior, and UI integration are later work.
