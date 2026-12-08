# Contributing Falam dictionary data

You can contribute through a GitHub issue without writing code or editing JSON.
The project owner is the linguistic reviewer and final maintainer. The
dictionary is still in development and the canonical dataset is empty.

The owner and maintainer can also use the
[blank entry and batch template](LINGUISTIC_ENTRY_TEMPLATE.md) in ordinary text
or Markdown. The [linguistic workflow](LINGUISTIC_WORKFLOW.md) covers private
drafts, exact-content approval, and historical identifier review.

## Submit a proposal

- Use the [new entry form](https://github.com/Samm24TT/openfalam/issues/new?template=new-dictionary-entry.yml)
  for a new lexeme. Supply the standard written Falam headword, its senses,
  at least one bilingual example, and provenance.
- Use the [correction form](https://github.com/Samm24TT/openfalam/issues/new?template=dictionary-correction.yml)
  to correct existing text or suggest a new sense or alternative spelling.
  Give the headword and the entry or sense ID if known. For a shared spelling,
  identify the intended meaning. Explain what should change and why.
- You can identify an earlier proposal by its issue link if the entry is still
  pending. The maintainer will allocate IDs for accepted new records.

## Prepare the linguistic material

Use standard written Falam and preserve the spelling, punctuation, and
diacritics. Provide alternative spellings only when you can support them as
verified forms in that scope.

List related meanings as separate senses within one entry. Propose separate
entries for distinct lexemes that share a spelling. For each sense, give an
original English definition, one or more searchable English glosses, and
one of the exact [approved parts of speech](DATA_SCHEMA.md#approved-parts-of-speech).
Use `other` only when no approved category fits a verified sense.

Provide at least one accurate bilingual example per entry. Write the Falam
sentence and its English translation together and mark which sense they
illustrate. Individual senses may omit examples when another sense in the
entry supplies one. Corrections that would leave the entry without an example
must supply a replacement.

## Provenance, rights, and privacy

Explain where the content came from. The existing schema records
`provenance.sourceType` as `original` or `authorized`. For authorized
material, provide a nonblank `provenance.sourceRef` that identifies the
source and document the rights that allow CC0 dedication. Original material
may omit the reference or use null. Leave uncertain material pending for
review.

Confirm that you have the rights to submit the material under
[CC0 1.0](../data/LICENSE). Only submit original content or material with
documented rights that permit CC0 dedication. Credit alone does not grant
permission to reuse copyrighted dictionary entries, definitions, or examples.
Submitting content does not transfer copyright ownership to OpenFalam.
[Source code and documentation licenses](../README.md#licensing) still apply
to their respective contributions.

GitHub issues and pull requests are public. Keep private contact details,
identity documents, personal information, and private proof of licensing
out of submissions. Share only public references in the forms and ask the
maintainer to arrange private discussion if necessary.

## From proposal to canonical data

1. **Submit.** The contributor opens an issue using the appropriate form.
2. **Triage.** The maintainer checks completeness, provenance, and CC0
   eligibility. Incomplete proposals stay open for clarification or are
   closed with an explanation. Keep private drafts and evidence out of GitHub.
   Rejected proposals stay outside the dataset.
3. **Review.** The owner checks the linguistic material against the checklist
   below. Pending proposals stay in issues or PR discussion. For owner-authored
   material, the owner records a self-review checklist and seeks independent
   review when available. Claim independent review only when it occurred.
4. **Prepare the PR.** The maintainer prepares or reviews accepted changes in
   [the canonical dataset](../data/entries.json). Use the approved provenance
   fields and set `reviewStatus: "verified"` only after owner verification.
   Record that verification in the PR. Allocate UUID v4 IDs only for new
   entries and senses using the shared active and retired ID set. Preserve IDs
   through corrections and retire removed IDs permanently. See the
   [allocation and retirement rules](DICTIONARY_DATASET.md#reserving-and-retiring-identifiers).
   Update the entry count and record changes in the [dataset changelog](../data/CHANGELOG.md).
5. **Validate.** Run the existing structural checks and wait for GitHub Actions
   **Verify**. [Technical validation](DICTIONARY_VALIDATION.md) checks structure,
   field values, and schema constraints. The owner's review establishes Falam
   accuracy, provenance, and actual verification.
6. **Merge.** The owner authorizes publication of the final content. The
   maintainer merges through branch protection once the branch is up to date,
   Verify passes, and conversations are resolved.

## Linguistic review checklist

- [ ] The headword is verified standard written Falam, including spelling,
      punctuation, and diacritics.
- [ ] English definitions explain the senses accurately and glosses are
      accurate searchable equivalents.
- [ ] Each sense uses the correct approved part of speech. Related meanings
      and distinct homographs are separated appropriately.
- [ ] At least one example per entry has a correct Falam sentence, English
      translation, and sense assignment.
- [ ] Alternative spellings, when present, are verified within scope.
- [ ] Content is original or legally eligible for CC0. Provenance is complete,
      including a reference for authorized material.
- [ ] Owner verification is recorded in the PR and matches the entry's
      `reviewStatus`.
- [ ] IDs follow the allocation, preservation, and retirement rules, and the
      proposed data passes structural validation.
