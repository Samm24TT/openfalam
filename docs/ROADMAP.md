# Development roadmap

Status: Updated for final owner review \| Target: v0.1.0 \| Estimate: eight weeks, not a commitment.

  -----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  Milestone               Tasks                                                                                                                   Exit gate
  ----------------------- ----------------------------------------------------------------------------------------------------------------------- -----------------------------------------------------------------------------
  M0 Planning             01 charter; 02 requirements; 03 architecture; 04 schema; 05 governance; 06 roadmap                                      Owner approves all docs and resolves blocking linguistic decisions

  M1 Foundation           01 repo; 02 scaffold; 03 lint/format; 04 tests; 05 CI; 06 docs/licenses; 07 branch protection                           Frozen install, checks and static build pass; hosting compatibility checked

  M2 Dataset              01 schema; 02 types; 03 validator; 04 metadata; 05 twenty verified entries; 06 integrity tests; 07 contribution guide   Validated and human-reviewed seed dataset

  M3 Search               01 access; 02 normalization; 03 Falam search; 04 English search; 05 ranking; 06 empty input; 07 tests                   Search acceptance tests pass

  M4 UI                   01 design; 02 layout; 03 home; 04 search; 05 results; 06 entry page; 07 navigation; 08 optional browse                  Responsive keyboard-accessible search journey

  M5 Content              01 expand entries; 02 verify; 03 about; 04 contribute; 05 dataset page; 06 download; 07 SEO                             100--200 verified entries and all mandatory features

  M6 QA                   01 unit; 02 integration; 03 E2E; 04 accessibility; 05 performance; 06 security; 07 fixes                                All release gates pass

  M7 Release              01 deployment; 02 smoke test; 03 docs; 04 dataset release; 05 changelog; 06 app tag; 07 announcement                    Public site and versioned dataset available
  -----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

Sequence: M0 -\> M1 -\> M2 -\> M3 -\> M4 -\> M5 -\> M6 -\> M7. Content collection may begin after schema approval and continue alongside engineering. Estimate 80 hours over eight weeks; linguistic review may extend this. Re-estimate after M2.

Workflow: issue with scope, dependencies and acceptance criteria; short-lived branch; implementation; local checks; PR; owner review; merge; close issue. Conventional Commits plus data: prefix. Never bypass failed checks without documented owner decision; mandatory release gates cannot be waived silently. AI-generated changes require human review. No automatic merge or deployment without owner-approved policy.

Definition of done per issue: acceptance criteria met, tests updated, docs updated where relevant, CI green, owner review recorded. Release: all Must requirements met, production smoke test, license notices, changelog, dataset version and app tag, owner approval. Future API/database/audio require new ADRs and demonstrated need.

## M0 checkpoint (2026-12-04)
Core linguistic and package-manager decisions approved. Final document review and remaining linguistic conventions are pending. Git, Node.js and pnpm availability confirmed by owner; exact versions and hosting compatibility remain M1 checks. No application implementation has begun.

## M2 checkpoint

Completed the dataset foundation with the protected merge of PR #12. The
canonical dataset and retired ID registry remain empty and pass
`pnpm data:validate`. Main CI and GitHub Pages deployment passed. Verified
linguistic entries remain pending owner review before release.

Current-snapshot validation checks ID consistency. Historical preservation and
retirement still require comparison with prior snapshots. The contribution
templates are on the default branch, with interactive rendering still to be
verified. ESLint 9 migration remains tracked in
[technical debt](../TECHNICAL_DEBT.md).

## M3 checkpoint

M3 is complete. The owner approved M3-06 and [PR #18](https://github.com/Samm24TT/openfalam/pull/18)
was squash-merged through branch protection. The [M3 search acceptance review](M3_REVIEW.md)
records main CI, live export verification, and the M4 integration contract.
The 100 ms p95 release target still requires browser measurements with the
verified MVP dataset.

## M4 checkpoint

The owner selected Direction D. M4-01 delivered the
[design system and application shell](DESIGN_SYSTEM.md) in
[PR #20](https://github.com/Samm24TT/openfalam/pull/20). Main verification and
GitHub Pages deployment passed. M4-02 delivered the search form and direction
controls in [PR #21](https://github.com/Samm24TT/openfalam/pull/21), and main
verification and deployment passed. M4-03 connected the
[form and ranked results](DICTIONARY_SEARCH.md#search-form-and-results) in
[PR #22](https://github.com/Samm24TT/openfalam/pull/22). Main verification and
Pages deployment passed.

The owner gave engineering and visual approval for the
[Template D refinement](DESIGN_SYSTEM.md). M4-03A was squash-merged through
branch protection in [PR #23](https://github.com/Samm24TT/openfalam/pull/23).
Main verification, Pages deployment, and live desktop and mobile checks passed.

The owner gave engineering and visual approval for M4-04. It presents
original headwords, spellings, numbered meanings, and
[bilingual examples](DICTIONARY_SEARCH.md#search-form-and-results) in search
results. [PR #24](https://github.com/Samm24TT/openfalam/pull/24) was
squash-merged through branch protection. Main CI, Pages deployment, and live
homepage, search, and canonical snapshot checks passed.

The owner gave engineering and visual approval for M4-05, which refined
[loading, results, empty states, error messages, and retry](DICTIONARY_SEARCH.md#search-form-and-results).
[PR #25](https://github.com/Samm24TT/openfalam/pull/25) was squash-merged
through branch protection. Main CI, Pages deployment, and live homepage,
search, and canonical snapshot checks passed.

The owner gave engineering and visual approval for M4-06, which added the
dataset, About, and Contribute pages and prepared the
[approved-artifact download link](DICTIONARY_DATASET.md#dataset-information-and-downloads).
[PR #26](https://github.com/Samm24TT/openfalam/pull/26) was squash-merged
through branch protection. Main verification, Pages deployment, and live
checks of all five routes and the canonical snapshot passed.

The owner gave engineering and visual approval for the M4-07
[responsive and accessibility audit](ACCESSIBILITY_REVIEW.md), including
the exact axe development dependency. [PR #27](https://github.com/Samm24TT/openfalam/pull/27)
was squash-merged through branch protection. Main Verify and Pages
deployment passed, and live checks verified all five routes, assets, and
the canonical snapshot.

M4 is closed. All nine tasks are complete. The owner approved final
acceptance, and [PR #28](https://github.com/Samm24TT/openfalam/pull/28)
was squash-merged through protected main. Main Verify and Pages deployment
passed, and Chromium verified all five live routes and the unchanged empty
snapshot. See the [M4 acceptance review](M4_REVIEW.md).

## M5 approved roadmap

| Task | Owner-approved scope |
| --- | --- |
| M5-01 | Establish the repeatable linguistic workflow and repository-local agent skill. |
| M5-02 | Prepare the first 10 verified pilot entries from original owner-supplied content. |
| M5-03 | Review pilot quality, real entry presentation and preparation workflow. |
| M5-04 | Expand to 50 verified entries in owner-approved batches. |
| M5-05 | Reach 100 verified entries, the MVP minimum. |
| M5-06 | Expand toward 200 entries as practical while preserving linguistic quality. |
| M5-07 | Verify the final dataset, provenance, stable identifiers and approvals. Close M5 after review. |

M5-01 prepares the [linguistic workflow](LINGUISTIC_WORKFLOW.md) and
skill for owner review. The canonical dataset remains empty and the pilot
awaits M5-01 approval and separate authorization. The
[release gates](../TECHNICAL_DEBT.md#m7-release-gates) include official
dataset publication and the real-dataset search benchmark.
