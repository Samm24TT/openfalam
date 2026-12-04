# Dictionary text and identifiers

## Search keys and stored text

Apply `normalizeSearchText` from `src/lib/dictionary/normalization.ts` to
both sides of search comparisons. Use it for query text and searchable
headwords, alternative spellings, and English sense glosses.

The function normalizes Unicode to NFC, trims leading and trailing whitespace,
applies JavaScript's locale-independent lowercase conversion, and ensures
the resulting key is still NFC. It preserves punctuation, diacritics, and all
internal whitespace. It returns an empty key for empty or whitespace-only
input. Reapplying it leaves the key unchanged.

Keep the original text for display and storage. Use `isNfc` to check that
stored text is already NFC. The check preserves the input and does not apply
search trimming or case conversion. Case handling uses Unicode lowercase
conversion. Language-specific case rules and collation require separate
review.

## Stable identifiers

`isDictionaryIdentifier` from `src/lib/dictionary/identifiers.ts` checks the
current [entries schema](../data/schema.json) format for both entry and sense
IDs. An ID is an opaque string containing at least one non-whitespace
character. Compare IDs exactly as recorded, independently of the search key.

Keep an entry ID through spelling and definition corrections. Keep a sense
ID through definition, gloss, and example corrections. Assign distinct
entry IDs to distinct homographs and globally unique sense IDs across entries.
IDs are independent of array order, spelling, definitions, and examples.
Retain retired IDs in the set of unavailable IDs so later allocations cannot
reuse them. Record removals during dataset review.

## Allocating IDs

Use `allocateDictionaryIdentifier(reservedIds)` when creating a new entry or
sense. The owner approved native UUID v4 allocation for new records. The
schema continues to accept any opaque nonblank string, including existing
identifiers that are in other formats.

Pass one shared `Set<string>` seeded with all active and retired entry and
sense IDs. The allocator skips collisions, reserves the first available UUID
in that set before returning it, and throws after ten colliding attempts.
Reuse the same set for subsequent allocations. Reuse the stored identifier
when editing a record. Keep every retired identifier reserved.

Reservations apply only to callers sharing that in-memory set. Independent
contributors and processes may hold different snapshots and cannot see one
another's reservations. The [dataset guide](DICTIONARY_DATASET.md#reserving-and-retiring-identifiers) describes how to load and update the persistent registry. The [canonical validation command](DICTIONARY_VALIDATION.md#validate-the-canonical-dataset) checks ID uniqueness and active/retired overlap in the current snapshot.
