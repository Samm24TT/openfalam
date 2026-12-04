# Linguistic data contract

Status: Core requirements and MVP part-of-speech categories approved.

Canonical files: entries.json (array), metadata.json (object), schema.json (JSON Schema). UTF-8, NFC. No invented Falam examples in production. The [implemented schema contract](DICTIONARY_SCHEMA.md) documents the JSON Schema files and their constraints.

  ----------------------------------------------------------------------------------------------
  Field                     Type                    Rule
  ------------------------- ----------------------- --------------------------------------------
  id                        string                  Stable unique opaque ID; never recycle

  headword                  string                  Nonempty verified Falam spelling

  language                  string                  cfm; standard written Falam only

  variants                  string\[\]              Optional, verified alternate spellings

  senses                    object\[\]              At least one

  senses\[\].id             string                  Stable globally unique sense ID

  senses\[\].partOfSpeech   enum                    Reviewer-approved vocabulary

  senses\[\].definition     string                  Original nonempty English explanation

  senses\[\].glosses        string\[\]              At least one English equivalent

  senses\[\].examples       object\[\]              Optional per sense; at least one per entry

  examples\[\].falam        string                  Original verified sentence

  examples\[\].english      string                  Verified English translation

  provenance.sourceType     enum                    original or authorized

  provenance.sourceRef      string or null          Required reference for authorized material

  reviewStatus              enum                    verified only in published dataset

  createdAt / updatedAt     string                  ISO calendar dates; updated \>= created
  ----------------------------------------------------------------------------------------------

## Approved parts of speech

The owner approved these exact lowercase categories for the MVP. Assign the
part of speech at the sense level:

`noun`, `verb`, `adjective`, `adverb`, `pronoun`, `adposition`,
`conjunction`, `interjection`, `determiner`, `numeral`, `particle`, `other`.

Use `other` only when no approved category is appropriate for a verified
sense. Changes to the enum require explicit review and appropriate schema
versioning.

## Metadata and review

Metadata: name, version, schemaVersion, sourceLanguage (cfm), targetLanguage (en), license (CC0-1.0), entryCount. Entry count computed from canonical data. Application and dataset versions independent; schema breaking changes require major schema version and migration notes.

Homographs allowed; duplicate IDs forbidden. Distinct senses remain attached to their entry. Draft submissions live in issues/PRs, not published data. Planned dataset checks cover required fields, nonempty strings, enum values, ID uniqueness, date validity, metadata count and verified status. Human review verifies actual accuracy and provenance; a status string alone is not proof.

Approved: standard written Falam, verified alternative spellings within scope, multiple senses, at least one verified bilingual example per entry, personal owner review, and authoritative JSON Schema. Distinct homographs use separate entries. Further orthographic conventions and collation remain pending. Enforce entry-wide example coverage with schema or integrity checks; human review confirms accuracy.
