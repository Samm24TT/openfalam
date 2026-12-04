# M0 final review — v0.2

Date: 2026-12-04

## Approved
- Project identity, hosting, contribution workflow, AI-assisted implementation with owner review.
- Standard written Falam, verified variants, multiple senses, one or more verified bilingual examples per entry, owner verification, JSON Schema.
- pnpm only.

## Decisions confirmed in M2-01

- The owner approved the twelve exact [part-of-speech categories](DATA_SCHEMA.md#approved-parts-of-speech) at sense level.
- Distinct homographs use separate stable entries. Related meanings use separate senses within one entry.

## Decisions confirmed in M2-03

- Search keys use NFC, edge trimming, and case-insensitive matching. Preserve
  punctuation, diacritics, internal whitespace, and original stored text.
  See [dictionary text and identifiers](DICTIONARY_TEXT_AND_IDS.md).

- New entry and sense IDs use UUID v4 with one shared active and retired
  namespace. The schema continues to accept opaque nonblank strings.

## Pending owner approval

- Collation: defer Falam-specific alphabetical order until optional browse implementation.
- Final review of all planning documents.

## M1 checks
Exact Node.js and pnpm versions, GitHub Pages limits and static export compatibility. No repository or application code created by this package.
