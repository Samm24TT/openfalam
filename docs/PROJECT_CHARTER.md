# OpenFalam Dictionary --- Project charter

Status: Updated for final owner review \| Version: 0.2 \| 2026-12-04

## Mission

Provide a free, accessible Falam--English dictionary and independently reusable linguistic dataset. Preserve and promote Falam through original, community-reviewed contributions.

## Approved decisions

Repository: `openfalam`; English interface; GitHub Pages; GitHub issues and pull requests; AI-assisted implementation with owner review. Code MIT, original data CC0-1.0, documentation CC BY 4.0.

## Scope and success

Release v0.1.0 with 100--200 verified headword entries, bidirectional search, parts of speech, multiple senses, at least one verified bilingual example per entry, responsive UI and downloadable JSON. No accounts, paid dependencies, database, public API, audio or machine translation in MVP.

## Governance

Owner approves scope, merges and releases and initially serves as linguistic reviewer. AI assists engineering but cannot certify language accuracy or grant permissions. Contributors retain responsibility for lawful submissions. Changes to scope require an issue and owner approval.

## Risks

Linguistic errors: human review. Copyright: original contributions only unless compatible rights are documented. Single maintainer: small PRs and documented release process. Hosting limits: verify before deployment. Schedule: content review is the critical dependency.

## Linguistic scope
Standard written Falam only; verified alternative spellings within that scope are supported. Multiple senses per entry are supported. The owner personally verifies every published entry. JSON Schema is authoritative; pnpm is the sole project package manager.
