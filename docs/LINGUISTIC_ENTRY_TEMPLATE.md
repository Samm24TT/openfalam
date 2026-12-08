# Blank linguistic entry and batch template

Copy this block into private text or Markdown. For one entry, leave the batch
label blank. For several entries, copy the Entry block and number each one.
For corrections or retirements, identify the existing entry or sense and
describe the proposed change and reason. Codex will assemble and show the
full resulting record for review. IDs, dates, and canonical JSON formatting
are handled during preparation. The batch label, action, rights confirmation,
and approval reference are review notes kept outside canonical entry JSON.

Each entry needs at least one verified Falam and English example pair across
its senses. You may omit the example block from an individual sense if another
sense has a pair. Use the [approved part-of-speech list](DATA_SCHEMA.md#approved-parts-of-speech)
and the [linguistic workflow](LINGUISTIC_WORKFLOW.md) when filling the template.
The owner records verification after reviewing the completed text and
provenance.

```text
Batch label (optional): [A short label for this submission]

Entry 1
Action: [New entry, new sense, correction, or retirement]
Existing entry or sense (for updates): [ID if known, or identify the headword and meaning]
Headword: [Standard written Falam spelling]
Alternative spellings (optional): [Verified spellings only]

Meaning 1
- Part of speech: [One approved category]
- English definition: [Original wording supplied or approved by the owner]
- English search glosses: [One or more approved English equivalents]
- Example pair (repeat as needed):
  - Falam sentence: [Original or authorized sentence verified by the owner]
  - English translation: [Translation supplied or verified by the owner]

[Repeat the Meaning block for each sense, in the intended order.]

Provenance
- Supplied by: [Public-safe contributor label or proposal reference]
- Source type: [Original or authorized]
- Source reference: [Required if authorized, optional if original]
- Origin and rights basis: [Who authored the material and what permits CC0 dedication?]
- Source conditions or notices: [List any, or state none]

CC0 1.0 rights confirmation: [Confirmed or unresolved, with approval reference if available]
Owner verification: [Pending or approved by the owner, with a reference to the exact reviewed text]

[Repeat the Entry block for each entry in the batch.]
```
