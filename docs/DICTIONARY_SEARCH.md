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
function preserves the input data and index.

## Browser integration

Use `loadBrowserDictionary()` from
`src/features/dictionary/browser-dictionary.ts` in a client component. It
fetches the [validated public snapshot](DICTIONARY_DATASET.md#public-browser-snapshot)
from the configured base path (`/openfalam/dictionary.json` in production).
Call it on demand when a search is submitted or restored from a URL. Keep the returned service
in component state or share it with the search view for the lifetime of the
loaded snapshot.

The loader rejects with a `DictionaryLoadError` whose `kind` is `network`,
`http`, `json`, or `snapshot`. It checks the public envelope, metadata,
entry count, and the fields used by the index and entry view.
Full schema and dataset integrity validation run before export. A valid empty
snapshot loads successfully and returns no search results.

Each load builds the search index and an entry-ID map once. Pass the selected
direction (`falam-to-english` or `english-to-falam`) and raw input as
`dictionary.search({ direction, text })` for repeated queries. The results
already have their display order. Use `dictionary.getEntry(entryId)` to display
the original record, including all senses for Falam–English. For English–Falam,
use `dictionary.getSense(entryId, senseId)` to resolve each matching sense.
Unknown IDs return `undefined`. The service also exposes the original
`entries` and `metadata`. Treat this snapshot as read-only and load a new
one when changing datasets. The UI owns direction selection, query input,
loading and retry, and the presentation of blank input, an empty dataset,
unmatched queries, results, and load errors.

`createDictionarySearch(snapshot)` supports a snapshot already in memory.
The browser module uses native fetch and the existing in-memory search.
The file loader, retired registry, and validation dependencies stay in the
build process.

## Search form and results

[`SearchForm`](../src/features/dictionary/search-form.tsx) owns the draft
query and direction. Its `onSearch(query: SearchQuery): void` callback receives
the selected direction and the exact text from the single-line input after a
nonblank submission. Falam–English is the default. Changing direction updates
the label and placeholder and preserves draft text. Search and Enter submit
the form. Clear empties the draft, returns focus to the input, and preserves
the chosen direction and the last submitted result. The engine handles
normalization of valid queries.

The [search view](../src/features/dictionary/dictionary-search-view.tsx) runs on
the homepage and on the static `/search/` route. A submission replaces the
current URL's `q` and `direction` parameters in place. Links with a nonblank
query restore the form and run that search when the page opens. Draft edits
leave the submitted query, displayed results, and URL in place.

Before submission, the form is ready and the status region is empty. After
submission, the view shows loading, a count for matching entries, a notice
for a valid empty snapshot, or spelling and direction guidance for a no-match
search on a populated dataset. Network errors suggest checking connectivity.
HTTP errors report that the site could not provide the dictionary. Invalid
JSON and unexpected data share a message about unreadable dictionary data.

A mounted search view shares the pending snapshot promise and retains the
loaded service and index for later queries. Only the active submission uses
the load outcome. A failed load clears the promise. **Try again** repeats the
failed query and direction while preserving draft changes. A new submission
can take over during retry without starting a second concurrent request.

One persistent polite status region announces short updates. Completed searches
include a language-tagged preview of the submitted query and its direction,
so searches with the same count still update the region. The full query summary
and entries stay outside it. Form submission leaves focus where the user put
it. A focused retry button hands focus to the persistent results heading when
it disappears.

[SearchResults](../src/features/dictionary/search-results.tsx) renders the
ranked list in engine order and resolves the original entries and senses
through the browser dictionary service. The reusable
[entry component](../src/features/dictionary/dictionary-entry.tsx) renders
each headword, optional original spellings, and its selected meanings. It
keeps separate homographs and uses stable entry and sense IDs as React keys.

Falam–English presents all meanings in source order. English–Falam presents
the matching senses and their examples in their returned order, including
weaker matches. Meaning numbers reflect the original entry positions, so a
subset can have gaps. Each meaning retains its own part of speech, original
English definition, and example pairs. The pairs keep their stored order and
show Falam first with its English translation underneath. A meaning that
has no examples has no example block.

Full entries are available through Falam–English results. Individual entry
links remain optional under the [approved architecture](ARCHITECTURE.md#routes).
For M4-06, carry the tested state and focus behavior forward into the
integration review. Repeat the keyboard and narrow-viewport journey across
both static routes. The verified dataset and its release benchmark remain
separate gates.

## Synthetic performance check

Run `pnpm data:export` and then
`pnpm exec node tests/performance/browser-search.mjs` with Playwright Chromium
installed. A run on Windows 11 Pro with an Intel Core i7-1260P, Node 22.23.4,
and headless Chromium 159.0.8154.6 used deterministic non-linguistic records
with two senses, two glosses per sense, and one alternate spelling per entry.

The benchmark times index construction alone after 10 warmups with 50
builds. It times 200 runs per query and mode after 30 warmups, reusing a
built index. Exact queries target a single entry. The prefix and substring
queries exercise grouping and ranking for the entire synthetic dataset.
Times are in milliseconds. Query columns show the higher p95 of the two
directions, as raw lookup / ranked lookup.

| Entries | Snapshot bytes | Index median / p95 | Exact p95 | Prefix p95 | Substring p95 |
| ------: | -------------: | -----------------: | --------: | ---------: | ------------: |
|     100 |         83,406 |          0.3 / 1.5 | 0.6 / 0.5 |  0.2 / 0.6 |     0.1 / 0.4 |
|     200 |        166,606 |          0.4 / 0.7 | 0.2 / 0.2 |  0.1 / 0.4 |     0.1 / 0.5 |
|   1,000 |        832,207 |          1.3 / 1.9 | 0.4 / 0.4 |  0.4 / 4.7 |     0.3 / 5.8 |

Raw-versus-ranked timings show the approximate cost of grouping, tie-breaking,
and constructing the ranked results. Timer resolution, warmup, and scheduling
noise affect small measurements. The M3-05 browser integration bundle
was 3,044 bytes minified or 1,155 bytes gzipped, excluding the dataset and
Next.js runtime. The current empty JSON snapshot was 180 bytes uncompressed.
The M3-05 landing page did not load the search module or snapshot. The current
search view only fetches the snapshot when it has a submitted query.

The M3-06 repeat measured an index construction p95 of 3.8 ms and a worst
ranked-query p95 of 4.8 ms for 1,000 synthetic entries. The browser bundle
with snapshot shape checks was 4,098 bytes minified and 1,462 bytes gzipped.

These numbers measure synthetic index construction and query computation
separately. Network download, JSON parsing, and UI rendering are
outside these measurements. The
[approved requirements](REQUIREMENTS.md) set a search p95 target of 100 ms on
the full MVP dataset. Repeat the measurement with the real verified dataset
on a documented reference device before release. CI uses functional checks.
See the [M3 acceptance review](M3_REVIEW.md) for test evidence and the M4 handoff.
