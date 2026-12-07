# M4 dictionary user interface acceptance review

M4 delivers the responsive, keyboard-operable search journey in the
[approved requirements](REQUIREMENTS.md). The owner selected Template D.
The [design system](DESIGN_SYSTEM.md) specifies the centered navy search
hero, segmented direction control, community sections, shared site shell,
system typography, and palette `#F9F7F7`, `#DBE2EF`, `#3F72AF`, and `#112D4E`.

M4 is closed and all nine tasks are complete. The owner granted final
acceptance, including visual approval. [PR #28](https://github.com/Samm24TT/openfalam/pull/28)
was squash-merged through protected main as
`5687da8fb685754aedb0b16f5c0ec16100f99af2`. The post-merge checks
below verify the exact deployment.

## Acceptance matrix

| Task   | Acceptance evidence                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| M4-01  | The shared masthead, footer and responsive shell use the approved palette, spacing and type tokens. Verified computed colors and layout in the final Chromium captures. [PR #20](https://github.com/Samm24TT/openfalam/pull/20)                                                                                                                                                                                                           |
| M4-02  | Both directions expose distinct input labels. Tests exercise explicit submission, Enter, blank-query prevention, Clear and focus restoration, and draft preservation on direction change. [Form tests](../tests/e2e/search-form.spec.ts) · [PR #21](https://github.com/Samm24TT/openfalam/pull/21)                                                                                                                                        |
| M4-03  | Browser tests exercise on-demand snapshot loading, shared pending requests, one reused index, exact/prefix/substring order in both directions, stable entry and sense lookup, and the latest submitted query winning. [Service tests](../tests/e2e/browser-dictionary.spec.mts) · [UI tests](../tests/e2e/dictionary-search-view.spec.mts) · [PR #22](https://github.com/Samm24TT/openfalam/pull/22)                                      |
| M4-03A | The inspected captures show the approved Template D hero, controls, typography, community sections and compact mobile navigation. [PR #23](https://github.com/Samm24TT/openfalam/pull/23)                                                                                                                                                                                                                                                 |
| M4-04  | Non-linguistic fixtures exercise original headword and variant display, distinct homographs, multiple meanings, sense-level parts of speech, original numbering, bilingual pairs and `cfm` / `en` language attributes. The Falam direction shows all senses and the English direction shows matching senses. [Presentation tests](../tests/e2e/dictionary-search-view.spec.mts) · [PR #24](https://github.com/Samm24TT/openfalam/pull/24) |
| M4-05  | Tests exercise the initial, loading, success, empty-dataset, no-match, network, HTTP, malformed JSON and invalid-shape states. Retry recovers the submitted query and restores meaningful focus. The live region presents status and differentiates same-count submissions. Actual speech remains pending. [State tests](../tests/e2e/dictionary-search-view.spec.mts) · [PR #25](https://github.com/Samm24TT/openfalam/pull/25)          |
| M4-06  | Dataset, About and Contribute serve metadata, release status, licenses, and owner-led contribution guidance. The isolated mobile preview returns exact fixture bytes and the versioned filename via native download. The public dataset page shows release pending. [Information tests](../tests/e2e/project-information.spec.mts) · [PR #26](https://github.com/Samm24TT/openfalam/pull/26)                                              |
| M4-07  | Owner engineering and visual approval covers the responsive and keyboard review and exact axe dependency. The existing matrix records contrast, native zoom and reflow, and accessibility-tree evidence. Final local runs repeat the three browser suites and Chromium axe scans. [Accessibility review](ACCESSIBILITY_REVIEW.md) · [PR #27](https://github.com/Samm24TT/openfalam/pull/27)                                               |
| M4-08  | This review records functional, visual, accessibility, export and content acceptance. The owner approved it, and protected merge, main Verify, deployment, and live checks passed. [PR #28](https://github.com/Samm24TT/openfalam/pull/28)                                                                                                                                                                                                |

## Routes and content

The production export includes `/openfalam/`, `/openfalam/search/`,
`/openfalam/dataset/`, `/openfalam/about/` and `/openfalam/contribute/`.
Direct navigation, route titles, header and footer destinations, current-page
cues and the homepage's `#dictionary`, `#dataset` and `#contribute` anchors
were checked. The dedicated search page has its own title. Current-page
links correspond to exact page destinations in the shared shell.
Static navigation and the fixture download also work with JavaScript disabled.

Search works against the public development snapshot. Populated states were
exercised with isolated, non-linguistic fixtures, including repeat queries,
Clear, direction changes, and opening a submitted search from its URL.
The public routes and README describe a free, open-source dictionary for
standard written Falam. The live search reports an empty dataset, and the
dataset page shows zero verified entries, planned dataset version `0.1.0`,
and schema version `1.0.0`. The first official JSON download requires
linguistic review and owner release approval.

The license review confirmed [MIT](../LICENSE) for original code,
[CC0 1.0](../data/LICENSE) for original dictionary data, and
[CC BY 4.0](LICENSE) with credit to OpenFalam Contributors for original
documentation. Third-party material retains its licenses and notices.
The only application-repository dependency added during M4 was the exact
dev pin `@axe-core/playwright@4.14.1`. The wrapper and reused
`axe-core@4.14.1` engine use MPL-2.0. The reused Playwright peer is
`playwright-core@1.65.1`, under Apache-2.0. See the
[license and provenance review](ACCESSIBILITY_REVIEW.md#automated-axe-regression-checks).

## Visual and accessibility verification

Chromium rendered all five routes at 320 × 640, 393 × 852, 768 × 1024,
and 1440 × 900 CSS px. Geometry checks found no horizontal overflow.
Inspection of the actual screenshots covered the shell, hero, form and
Clear, search results and examples, state messages, dataset metadata,
About, Contribute, footer, and visible focus. The released-state mobile
preview exercised a deliberately long fixture version and a keyboard
download on an isolated local origin. Template D required no application
changes for M4-08.

The local screenshots are in the ignored `playwright-report/m4-08-review/`
directory. The principal captures are `home-1440.png`, `home-393.png`,
`home-320.png`, `home-768.png`, `results-falam-1440.png`,
`results-english-393.png`, `dataset-393.png`, `about-393.png`,
`contribute-1440.png`, `released-preview-393.png`, and
`error-retry-focus-393.png`. Loading, recovery, no-match and empty-dataset
captures are also included.

The [M4-07 accessibility matrix](ACCESSIBILITY_REVIEW.md#acceptance-matrix)
supplies measured contrast, native Chromium 200% zoom and 400% reflow,
text-spacing checks, keyboard and focus evidence, and the accessibility-tree
inspection. The current browser suites recheck navigation, focus, search,
responsive layout, and status semantics. The 12 Chromium axe tests ran 13
full-page scans with zero violations and zero incomplete findings. They
cover all routes, both populated search directions, loading, empty,
no-match, error and retry, recovery, and the isolated download. The suite
uses the engine's applicable WCAG A and AA tags with no exceptions.
Spoken screen-reader output, physical devices, native Safari, and a
comprehensive WCAG 2.2 AA assessment remain open.

## Test and production evidence

Local browser results use Playwright 1.65.1 on Windows with one worker.
Firefox and WebKit run the existing opt-in smoke set. The Windows WebKit
checks use explicit focus and Enter where its default Tab behavior skips
links. The required CI browser is Chromium.

| Suite                         | Environment                         | Passed | Failed | Skipped |
| ----------------------------- | ----------------------------------- | -----: | -----: | ------: |
| Vitest unit and command tests | Node.js 22.23.4                     |    118 |      0 |       0 |
| Chromium                      | 159.0.8154.6, includes 12 axe tests |     36 |      0 |       0 |
| Firefox                       | 159.0                               |     18 |      0 |       0 |
| WebKit                        | 27.2, Playwright on Windows         |     18 |      0 |       0 |

The frozen pnpm 12.25.1 install and supply-chain checks, canonical data
validation, formatting, lint, type checking, static production build, peer
checks, security audit, documentation references and Git whitespace checks
passed. The historical UTF-8 command test timeout did not recur.

The M4-08 review build exported **883,390 bytes** uncompressed, including
**607,575 bytes of JavaScript** and **19,873 bytes of CSS**. Browser visits
recorded 7–8 first-party requests per route with no initial dictionary,
external font, image, analytics or tracking requests. A submitted query
loads the snapshot. Subsequent searches use the existing dictionary
service and index. The export contains the canonical 180-byte snapshot.
Axe, fixtures, screenshots, skills, retired IDs and validation code stay
outside the production export. The [M4-07 performance review](ACCESSIBILITY_REVIEW.md#performance-and-privacy)
records the throttled-load methodology. The real-dataset **100 ms p95**
search requirement remains a release gate.

[PR #27](https://github.com/Samm24TT/openfalam/pull/27) was squash-merged as
`9186a21552abbe302346e04e571d2a9c7e8071cd`. Its
[main run](https://github.com/Samm24TT/openfalam/actions/runs/47773884114)
passed Verify and deployed to GitHub Pages. The live check opened all
five routes at 393 CSS px, verified page titles and base-path styles and
scripts, and fetched the canonical empty snapshot byte for byte.

The local M4-08 results above come from the review branch. The post-merge
[M4-08 main run](https://github.com/Samm24TT/openfalam/actions/runs/47844240202)
passed Verify and GitHub Pages deployment. Chromium loaded all five live
routes at 393 CSS px, checked titles, current-page cues and stylesheet and
script responses under `/openfalam/`, and confirmed the official download
was unavailable. Live search returned the empty-dataset message. The
public snapshot matched the canonical 180 bytes with zero entries.

## Open items and M5 handoff

The [technical debt register](../TECHNICAL_DEBT.md) separates M5 content
prerequisites, M6 QA, M7 release gates, and longer-term debt. No application
defect blocked the M4-08 review. Interactive GitHub issue-form rendering
still needs an authenticated check. The test suite verifies both form URLs.
The five repository skills guided this work through their reviewed local
instructions. Named invocation was unavailable in this session.

M5 targets **100–200 verified entries**. Start with a pilot batch of about
10 entries to establish the review cadence, then use focused batches
of about 10–20 according to the owner's capacity. The
[M5-01 workflow](LINGUISTIC_WORKFLOW.md) and its repository-local skill
support that handoff.

1. **Owner prepares and verifies the batch.** Provide original standard
   written Falam headwords and verified variants. Preserve spelling,
   punctuation, and diacritics in UTF-8 NFC. Provide or approve each
   English definition and searchable gloss, the approved part of speech
   per sense, and at least one verified bilingual example per entry.
   Distinct homographs get separate entries. Record provenance and CC0
   eligibility, including source references for authorized material. The
   owner explicitly approves each entry. [Schemas](DICTIONARY_SCHEMA.md) ·
   [Linguistic contribution rules](LINGUISTIC_CONTRIBUTIONS.md)
2. **Codex structures owner-approved records.** Follow the canonical
   `data/entries.json`, `data/metadata.json` and `data/retired-ids.json`
   organization. Use `collectReservedIdentifiers` and
   `allocateDictionaryIdentifier` to assign new entry and sense UUIDs in
   the shared namespace. Preserve existing IDs through corrections, retire
   removed IDs permanently, and compare against prior snapshots to detect
   historical changes that current-snapshot validation cannot see. Update
   the metadata count and Unreleased changelog where authorized.
   [Canonical dataset guide](DICTIONARY_DATASET.md) ·
   [ID rules](DICTIONARY_TEXT_AND_IDS.md)
3. **Review and publish through protected main.** Run `pnpm data:validate`,
   `pnpm data:export` to inspect the generated snapshot, and the relevant
   project regression checks. Record owner linguistic approval in each
   focused PR and wait for Verify and protected merge. Technical validation
   checks structure and integrity. The owner establishes linguistic
   accuracy and provenance. A Pages update publishes the current search
   snapshot. M7 official release still requires approved exact bytes,
   dataset version, dated changelog, schema and licensing, the downloadable
   artifact, and the [release gates](REQUIREMENTS.md#release-checks).
