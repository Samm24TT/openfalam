# Requirements --- v0.1.0

Status: Updated for final owner review. Must requirements block release; Should requirements may be deferred by owner.

  ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  ID                      Priority                Requirement and acceptance test
  ----------------------- ----------------------- ----------------------------------------------------------------------------------------------------------------------------------
  FR-01                   Must                    Falam search matches verified headwords and variants; exact, prefix and substring tests pass.

  FR-02                   Must                    English search matches sense glosses; returns corresponding Falam entries and matching senses.

  FR-03                   Must                    Entry details show all senses, English definitions and parts of speech.

  FR-04                   Must                    Display verified bilingual examples; at least one per entry; individual senses may omit examples.

  FR-05                   Must                    Blank input prompts search; unknown query shows no-result state.

  FR-06                   Must                    Release contains 100--200 verified entries, counted by stable entry ID.

  FR-07                   Must                    Downloadable UTF-8 JSON matches the published dataset version and passes validation.

  FR-08                   Must                    About, licensing and contribution instructions are accessible.

  FR-09                   Should                  Alphabetical browse with documented collation.

  FR-10                   Should                  Stable shareable entry links.

  NFR-01                  Must                    No mandatory paid services, accounts or tracking.

  NFR-02                  Must                    Keyboard operation, visible focus, semantic labels, contrast; target WCAG 2.2 AA with manual and automated checks.

  NFR-03                  Must                    No horizontal overflow at 320px viewport; test mobile and desktop.

  NFR-04                  Must                    Search computation p95 \<=100 ms on a documented reference device using the full MVP dataset; measure separately from rendering.

  NFR-05                  Must                    Frozen install, lint, formatting, typecheck, data validation, tests and static build pass in CI.

  NFR-06                  Must                    No unresolved critical security issues; document other findings and owner disposition.

  NFR-07                  Must                    Dataset usable independently of application dependencies.
  ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

## Release checks

Test exact, prefix, substring, case, Unicode normalization, multiple senses, homographs, empty and unknown queries; verify download, direct page navigation and keyboard flow on deployed site. Owner approves linguistic content and release. Example coverage is approved: at least one verified bilingual example per entry. Owner personally verifies every published entry.

FR-11 (Must): Only standard written Falam and verified alternative spellings within that scope are published.

NFR-08 (Must): Use pnpm exclusively for project dependency management; commit pnpm-lock.yaml and pin the same pnpm version locally and in CI.
