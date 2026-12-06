# M3 search acceptance review

M3 is complete. The owner approved [PR #18](https://github.com/Samm24TT/openfalam/pull/18),
which passed the required Verify check and was squash-merged as `e027c22`.
The [main workflow](https://github.com/Samm24TT/openfalam/actions/runs/47623757993)
passed verification and deployed to GitHub Pages. Chromium loaded the live
homepage and stylesheet at desktop and mobile sizes. The
[live snapshot](https://samm24tt.github.io/openfalam/dictionary.json) returned
HTTP 200 and matched the canonical JSON byte for byte. The canonical dataset
remains empty pending verified linguistic contributions.

## Acceptance matrix

The matrix traces the [search requirements](REQUIREMENTS.md) and
[architecture](ARCHITECTURE.md#search-contract) to implementation and test evidence.

| Task  | Acceptance criteria                                                                                                                                                                             | Implementation and evidence                                                                                                                                                                                                                                                   |
| ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| M3-01 | Typed input and result contracts, normalized keys, stable references, empty index and unchanged source records                                                                                  | [Index builder](../src/features/dictionary/search-index.ts), [index tests](../tests/unit/dictionary-search-index.test.ts), [normalization tests](../tests/unit/dictionary-normalization.test.ts)                                                                              |
| M3-02 | Falam–English headword and alternative spelling lookup, exact/prefix/substring classification, blank and unmatched input                                                                        | [Falam lookup](../src/features/dictionary/falam-search.ts), [Falam lookup tests](../tests/unit/dictionary-falam-search.test.ts)                                                                                                                                               |
| M3-03 | English–Falam gloss-only lookup, multiple senses and glosses, stable sense references, shared match classification                                                                              | [English lookup](../src/features/dictionary/english-search.ts), [English lookup tests](../tests/unit/dictionary-english-search.test.ts)                                                                                                                                       |
| M3-04 | Strongest match first, entry and sense deduplication, weaker matching senses retained, distinct homographs, deterministic ties by normalized headword key then entry ID using string code units | [Ranked search](../src/features/dictionary/dictionary-search.ts), [ranking tests](../tests/unit/dictionary-search-ranking.test.ts)                                                                                                                                            |
| M3-05 | On-demand static snapshot, production base path, one index build per load, stable entry/sense resolution, browser-safe dependencies, synthetic performance baseline                             | [Browser API](../src/features/dictionary/browser-dictionary.ts), [browser service tests](../tests/unit/browser-dictionary.test.ts), [Chromium tests](../tests/e2e/browser-dictionary.spec.mts), [benchmark and methodology](DICTIONARY_SEARCH.md#synthetic-performance-check) |
| M3-06 | Complete fetch-to-result path in both directions, successful empty load distinct from load failures, validated and deterministic static export, M4 handoff                                      | [Chromium acceptance](../tests/e2e/browser-dictionary.spec.mts), [dataset command tests](../tests/unit/dictionary-dataset.test.ts), [export script](../scripts/export-dictionary.mts), [Verify and deploy workflow](../.github/workflows/ci.yml), [M4 handoff](#m4-handoff)   |

The Chromium suite exercises a populated response with labeled non-linguistic
fixtures, queries both directions more than once, and resolves matching IDs to
the untouched source records. It also checks a real empty export and confirms
that opening the homepage makes no dictionary request. Separate failure cases
cover network errors, unsuccessful HTTP responses, malformed JSON, an incorrect
entry count, and missing fields needed by the index. Pure lookup tests cover edge
cases such as punctuation, diacritics, internal whitespace, and tie order.

## Static export and performance

The export script validates the canonical entries, metadata and retired IDs before
generating the deterministic public snapshot. The production build exports it at
`/openfalam/dictionary.json`. The public payload contains entries and metadata.
The retired registry, test fixtures and validation tools stay in the repository.
Chromium runs the browser code against the static export, with a bundle check for
filesystem and validation dependencies. Search runs entirely on the client.

The synthetic benchmark measures index construction separately from raw and
ranked query computation using a reused index. Network download, JSON parsing and
future UI rendering have separate costs. Before release, measure the existing
100 ms p95 search target in a documented browser environment with the complete
verified MVP dataset. The synthetic results establish a baseline. CI verifies
functional correctness.

## M4 handoff

The [browser integration guide](DICTIONARY_SEARCH.md#browser-integration) covers
on-demand loading, direction and raw query input, ranked results, entry and sense
resolution, and the index lifetime. Reuse the same service across queries. The UI
owns loading, retry, user-facing error messages, blank-input, empty-dataset and
no-match states, display of original records, keyboard access, and navigation.

The current snapshot has no verified entries. Search supports exact, prefix and
substring matching over the indexed fields. Fuzzy matching, autocomplete, stemming,
pagination and offline support are deferred. Locale-specific ordering is outside
the approved MVP search contract. [ESLint 9 migration](../TECHNICAL_DEBT.md) remains
tracked. Historical ID preservation and retirement still require review against
prior snapshots.
