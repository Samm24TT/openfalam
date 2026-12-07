# OpenFalam linguistic workflow

The project owner verifies original or appropriately authorized material in
standard written Falam. Codex prepares structured drafts, points out gaps,
and runs technical checks. Use the [blank entry and batch template](LINGUISTIC_ENTRY_TEMPLATE.md)
for a single entry or several entries in ordinary text or Markdown. The
[JSON Schemas](DICTIONARY_SCHEMA.md) remain authoritative.
Any new Falam-specific linguistic convention requires explicit owner approval.

## Prepare consistent entries

| Item                 | What to supply                                                                                                                                                                                                             |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Headword and variant | Give the standard written headword. Include an alternative spelling only when the owner confirms it is a variant of the same lexeme.                                                                                       |
| Entry and sense      | An entry groups related meanings of one lexeme. Give each meaning a separate sense. Distinct lexemes can share a headword and have separate entries. The owner resolves identity questions.                                |
| Part of speech       | Choose one [approved category](DATA_SCHEMA.md#approved-parts-of-speech) per sense. Use `other` only when no approved category fits a verified sense.                                                                       |
| Definition and gloss | Give an original English explanation and at least one approved English search equivalent for each sense. A definition explains meaning. A gloss is an equivalent used for lookup.                                          |
| Bilingual example    | Supply a Falam sentence and its verified English translation together, under the sense they illustrate. Provide at least one verified pair per entry. Individual senses may omit examples. Add more pairs where they help. |
| Stored text          | Preserve spelling, punctuation, diacritics, and the owner's sense order. Check UTF-8 and NFC. Show the owner any proposed change to stored text, including NFC composition. Search normalization applies to lookup keys.   |

## Draft, review and publish

1. **Receive the proposal.** The owner supplies or approves the words,
   definitions, glosses, and examples. Keep owner working drafts and private
   evidence in the conversation or private local storage outside the repository
   and public export. If local storage is shared with Git, verify that it is
   ignored and outside exported paths.
2. **Return gaps and the exact draft.** Flag blank fields, missing example
   coverage, unclear meanings, uncertain variants, ambiguous categories,
   uncertain provenance, and missing rights. Leave those entries pending.
   Keep the owner's spellings and pairings intact when reorganizing the
   draft. Record pending status only in the draft. Do not infer linguistic
   facts or use machine translation as verification.
3. **Record owner review.** For each entry, confirm the headword, variants,
   ordered senses, parts of speech, original definitions, approved glosses,
   example pairs and sense assignments against the exact draft. Apply the
   rights checklist below. The owner explicitly approves each complete
   record and its provenance. One batch approval can identify all accepted
   entries and their exact reviewed revision. Entries with open questions
   can wait for a later batch.
4. **Prepare the approved records.** Use the [existing types and validator](DICTIONARY_VALIDATION.md)
   and the [canonical files](DICTIONARY_DATASET.md). Codex fills technical
   fields such as IDs, `language: "cfm"` and ISO calendar dates. Set
   `reviewStatus: "verified"` only after explicit owner approval. Ask
   before exposing approved content on a public branch or PR if that
   authorization has not already been given.
5. **Review the diff and validate.** Compare the proposed text with the
   owner's approved revision and call out changes. Obtain renewed approval
   for changed linguistic or provenance fields. Compare IDs with current
   canonical history as described below. Keep metadata `entryCount` equal
   to the canonical entry count and update the dataset's Unreleased
   changelog when authorized. Run `pnpm data:validate`. Use
   `pnpm data:export` to inspect the generated local snapshot and run the
   applicable [project checks](../CONTRIBUTING.md#development-workflow).
6. **Prepare a focused PR.** Link the approval record or give a public-safe
   summary identifying the exact approved records. Keep private rights
   documentation and personal information out of GitHub. Record technical
   check results separately. The final PR review confirms the approved
   content carries through and requests publication approval. Reuse the
   earlier linguistic approval for identical content. The owner authorizes
   the final publication through [protected main](../CONTRIBUTING.md#protected-main-branch).
   Wait for Verify and merge only with that authorization. Pages publishes
   the development search snapshot. The [official dataset release](DICTIONARY_DATASET.md#dataset-information-and-downloads)
   requires separate approval.

Technical validation checks structure, Unicode, dates, IDs, and count
consistency. Linguistic accuracy, meaning, provenance, and rights require
owner review. The [linguistic review checklist](LINGUISTIC_CONTRIBUTIONS.md#linguistic-review-checklist)
also applies to corrections.

## Provenance and rights checklist

- Identify who supplied the material using a public-safe label or proposal
  reference. Confirm who authored the definitions and original sentences
  and who supplied or verified the translations.
- Record `original` for independently authored material the contributor
  has rights to submit. Record `authorized` only with a nonblank source
  reference and documented permission or another established basis that
  permits CC0 dedication.
- Obtain explicit [CC0 1.0](../data/LICENSE) eligibility confirmation.
  Check whether source conditions, attribution, or notices are required.
  Preserve applicable notices and hold any material with unclear or
  incompatible terms for owner resolution. Public access, attribution,
  and machine paraphrasing do not establish reuse rights.
- Keep private proof and contributor information outside the repository,
  GitHub issues, and PRs. A public-safe source reference and approval
  summary are sufficient for the tracked review where policy permits.

## Corrections and historical identifier review

Reconcile the proposal against the latest `origin/main` for every batch.
Review the entry and retired registry diff with
`git diff origin/main -- data/entries.json data/retired-ids.json`.
Use the [existing ID helpers](DICTIONARY_DATASET.md#reserving-and-retiring-identifiers)
and the following comparison during review.

| Proposed change                                             | Review                                                                                                                                                                                                                                                                                                        |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| New entry, distinct homograph, or added sense               | Allocate UUID v4 IDs only for new records with `allocateDictionaryIdentifier` and one shared set from `collectReservedIdentifiers`. Compare all new IDs with active and retired IDs from the base.                                                                                                            |
| Definition, gloss, example, spelling, or variant correction | Keep the affected entry and sense IDs. Preserve the approved sense order and inspect the full resulting entry. Keep its creation date and update the modification date for a correction.                                                                                                                      |
| Same headword or changed spelling                           | Ask the owner to decide whether the change is a variant, a changed headword, a new sense, or a distinct lexeme. Shared spelling alone does not establish identity.                                                                                                                                            |
| Removed sense or entry                                      | Record every removed ID in `data/retired-ids.json` in the same change. Retiring an entire entry retires its sense IDs too.                                                                                                                                                                                    |
| Reconciliation before publication                           | Ensure prior retired IDs remain present, no retired ID is active, and every formerly active ID is retained or explicitly retired. Flag unexpected ID replacements, reassignments, or moves between entries and inspect earlier canonical revisions when needed. Recheck after rebasing or concurrent changes. |

Current-snapshot validation catches collisions and active/retired overlap.
The historical review catches silent renumbering and missing retirements.
If repeated reviews justify automation, propose a separate read-only
comparison of base and candidate snapshots to flag missing retirements
and removed registry IDs. It would complement owner decisions about
linguistic identity and requires approval before implementation.

## M5-02 pilot handoff

The pilot will contain 10 owner-verified entries chosen by the owner.
Everyday nouns, common verbs, basic adjectives, pronouns or particles, and
frequent expressions that fit the schema are possible coverage choices.
Use the [blank template](LINGUISTIC_ENTRY_TEMPLATE.md) one entry at a time
or in small groups. A clear multi-sense entry can exercise sense order and
example assignment. Favor straightforward provenance and familiar usage.
The categories are coverage suggestions. The owner selects the actual
material and approves it before publication. M5-01 prepares the workflow
and keeps the canonical dataset empty.
