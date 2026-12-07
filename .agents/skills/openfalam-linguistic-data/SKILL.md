---
name: openfalam-linguistic-data
description: Prepare, correct, review, or technically validate OpenFalam linguistic proposals and owner-approved dictionary records in standard written Falam.
---

# OpenFalam linguistic data

Read the [linguistic workflow](../../../docs/LINGUISTIC_WORKFLOW.md),
[contribution policy](../../../docs/LINGUISTIC_CONTRIBUTIONS.md), and
[authoritative schemas](../../../docs/DICTIONARY_SCHEMA.md). Use the single
[blank entry and batch template](../../../docs/LINGUISTIC_ENTRY_TEMPLATE.md)
for ordinary text or Markdown submissions.

## Prepare a proposal

- Ask the owner to clarify missing or uncertain fields. Never invent Falam
  words, definitions, translations, or bilingual examples. Never infer
  spelling variants, guess a part of speech, or fabricate provenance.
  Machine translation does not establish verified linguistic evidence.
- Preserve the supplied spelling, punctuation, diacritics, meanings, and
  sense order. The owner decides whether a spelling is a variant, a meaning
  is a new sense, or a shared headword represents separate homographs.
  Follow the existing exact sense-level part-of-speech categories.
- Review who supplied the content, its provenance, and explicit rights to
  dedicate it under CC0. Use original material or material with documented
  authorization compatible with CC0. Public access, credit, and machine
  paraphrasing do not supply permission to reuse protected works. Keep any
  proposal with uncertain rights or private evidence outside public Git.
- Keep incomplete and unverified proposals out of canonical data. Prepare
  a private structured draft and show the exact linguistic fields and
  provenance for owner review. A schema result, a status string, and a
  technical review do not establish linguistic approval.

## Prepare an approved change

1. Record the owner's explicit approval of the exact linguistic text and
   provenance before assigning verified status. Compare revisions with the
   approved draft. Identify changed linguistic or provenance fields and
   obtain renewed approval for them. The skill grants no publication authority.
2. Reuse the [existing TypeScript types](../../../src/lib/dictionary/types.ts)
   and [loader and validator](../../../docs/DICTIONARY_VALIDATION.md).
   Check stored text for UTF-8 NFC and show any proposed correction before
   applying it. Keep search normalization out of stored content.
3. Use the [approved ID helpers](../../../docs/DICTIONARY_DATASET.md#reserving-and-retiring-identifiers)
   and the workflow's historical diff review. Allocate in the shared
   active and retired namespace, keep IDs through corrections, and never
   reuse retired IDs. Match metadata count to canonical records and update
   the Unreleased changelog when authorized.
4. Run `pnpm data:validate` and the applicable project checks. Prepare a
   focused PR only with authorization for public review. Record owner
   linguistic verification separately from structural results. Require
   owner publication approval on the final content and the
   [protected main process](../../../CONTRIBUTING.md#protected-main-branch).
