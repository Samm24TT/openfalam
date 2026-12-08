# Contributing to OpenFalam

## Development workflow

1. Discuss proposed work in a GitHub issue, especially changes to scope or
   linguistic conventions.
2. Update your local `main` from the upstream repository and create a focused
   feature branch. Contributors without write access can work from a fork.
3. Use the Node.js and pnpm versions pinned in [package.json](package.json).
   Install with `pnpm install --frozen-lockfile` and commit the pnpm lockfile
   with intentional dependency changes. Keep the existing supply-chain checks
   and release-age policies in force.
4. Run the checks below from the repository root. See [the test guide](tests/README.md)
   for Chromium setup.
5. Open a pull request targeting `main`. Describe the change, link the issue,
   and report verification results. Address CI failures and review feedback
   before the maintainer approves the change.

```sh
pnpm format:check
pnpm lint
pnpm build
pnpm typecheck
pnpm test
pnpm test:e2e
pnpm peers check
pnpm audit
git diff --check
```

Use `pnpm format` to fix formatting. Add or update focused tests when changing
behavior.

## Protected main branch

Submit changes to `main` through a pull request. Before squash-merging, update
the branch with the latest `main`, pass the GitHub Actions **Verify** check,
and resolve review conversations. A separate approving review is optional
while the project has one active maintainer.

The rule applies to administrators and keeps the history linear. Force pushes
and deletion of `main` are disabled. GitHub Pages deployment runs after
verification of a push to `main`.

## Contribution rights and licenses

By submitting a contribution for inclusion, you confirm that you have the
necessary rights to submit it under the license that applies to it. Code uses
the [MIT License](LICENSE), project documentation uses [CC BY 4.0](docs/LICENSE)
with attribution to **OpenFalam Contributors**, and original dictionary data
uses [CC0 1.0](data/LICENSE), which requires no attribution.

The collective name “OpenFalam Contributors” identifies the project and its
contributors in license notices. Submitting a contribution does not transfer
copyright ownership to the project or its maintainers. The applicable license
or dedication governs the rights you grant. Preserve applicable third-party
copyright and license notices.

## Linguistic contributions

Use the [linguistic contribution guide](docs/LINGUISTIC_CONTRIBUTIONS.md) to
submit proposals or corrections through GitHub issues and understand the owner
verification process.

Follow the [data guidelines](docs/DATA_GUIDELINES.md) and
[data contract](docs/DATA_SCHEMA.md). Use standard written Falam and include
the headword, English glosses and an original definition, part of speech, at
least one verified bilingual example per entry, and provenance. Include
variants only when they are verified and within scope. Exclude personal
information and unverified AI-generated translations.

Submit original material only if you hold the rights needed to dedicate it
under [CC0 1.0](data/LICENSE). Confirm that authority in the issue or pull
request. Third-party material requires documented authorization that permits
CC0 distribution. Do not copy or closely reproduce definitions, entries, or
examples from existing dictionaries or other copyrighted sources without that
authorization.

Proposed entries go through validation, linguistic review, and provenance
and licensing review. The project owner personally verifies each entry before
publication. Use the [linguistic workflow](docs/LINGUISTIC_WORKFLOW.md) and
[blank entry template](docs/LINGUISTIC_ENTRY_TEMPLATE.md) for owner-prepared
batches. Keep private working drafts, private evidence, and personal information
outside tracked files and public GitHub submissions.
