# Architecture decision register

Approved by owner: repository name, GitHub Pages target, English interface, GitHub contribution workflow, AI-assisted implementation with human review. Project instructions establish stack and license intent. Technical implementation details below remain proposed.

  -------------------------------------------------------------------------------------------------------------------------------------
  ID                      Decision                                       Rationale / tradeoff
  ----------------------- ---------------------------------------------- --------------------------------------------------------------
  ADR-001                 Next.js + TypeScript                           Static routing and type safety; framework complexity

  ADR-002                 JSON storage                                   Portable and cheap; no concurrent writes

  ADR-003                 Modular single app                             Simple deployment; boundaries require discipline

  ADR-004                 Single repository                              Atomic changes; coupled release workflow

  ADR-005                 Separate licenses                              Clear reuse rights; explicit contribution terms

  ADR-006                 Client-side search                             No server costs; dataset size limits

  ADR-007                 Static GitHub Pages                            Free target; no runtime server features

  ADR-008                 Human linguistic verification                  Trustworthy content; review bottleneck

  ADR-009                 Independent dataset version                    Reuse without app; compatibility tracking

  ADR-010                 JSON Schema as canonical contract (approved)   Language-independent validation; type synchronization needed
  -------------------------------------------------------------------------------------------------------------------------------------

Alternatives deferred: database, server search, separate repositories, runtime hosting. Review when measured requirements justify them. Each accepted decision should record date, owner approval and consequences.

## Accepted decisions — 2026-12-04
ADR-010: Owner approved JSON Schema as authoritative. Validator selection remains open.

ADR-011: pnpm is the sole project package manager. Owner requested one package manager; existing pnpm stack retained. Commit one lockfile, pin pnpm, use frozen CI installs.

ADR-008 refinement: owner personally verifies each published entry.
