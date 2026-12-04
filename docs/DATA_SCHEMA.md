# Linguistic data contract

Status: Approved core requirements; remaining linguistic conventions pending.

Canonical files: entries.json (array), metadata.json (object), schema.json (JSON Schema). UTF-8, NFC. No invented Falam examples in production. The following is a field specification, not an implemented schema.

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

Proposed POS: noun, verb, adjective, adverb, pronoun, adposition, conjunction, interjection, determiner, numeral, particle, other. Review with Falam speaker before freezing.

Metadata: name, version, schemaVersion, sourceLanguage (cfm), targetLanguage (en), license (CC0-1.0), entryCount. Entry count computed from canonical data. Application and dataset versions independent; schema breaking changes require major schema version and migration notes.

Homographs allowed; duplicate IDs forbidden. Distinct senses remain attached to their entry. Draft submissions live in issues/PRs, not published data. CI checks required fields, nonempty strings, enum values, ID uniqueness, date validity, metadata count and verified status. Human review verifies actual accuracy and provenance; a status string alone is not proof.

Approved: standard written Falam, verified alternative spellings within scope, multiple senses, at least one verified bilingual example per entry, personal owner review, and authoritative JSON Schema. Remaining questions: orthographic conventions, POS taxonomy, homograph policy and collation. Enforce entry-wide example coverage with schema or integrity checks; human review confirms accuracy.
