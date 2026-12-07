# Agent skills for OpenFalam

Codex discovers `SKILL.md` files under `.agents/skills/`
when the repository is open. Invoke one by name when it fits the task. The
[repository instructions](../AGENTS.md), approved project documents and
owner authorization govern their use. Project-authored skills use the
[project documentation license](LICENSE). The vendored skill below retains
its separate upstream license.

| Skill                                                                                | Use it for                                                                            |
| ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------- |
| [`$openfalam-development`](../.agents/skills/openfalam-development/SKILL.md)         | Application and search implementation within the static export and browser contracts. |
| [`$openfalam-quality`](../.agents/skills/openfalam-quality/SKILL.md)                 | Local and CI verification, test evidence, and diagnosis of failures.                  |
| [`$openfalam-git-workflow`](../.agents/skills/openfalam-git-workflow/SKILL.md)       | Authorized PR, merge, protected branch, and deployment operations.                    |
| [`$openfalam-design-system`](../.agents/skills/openfalam-design-system/SKILL.md)     | Direction D component design, responsive layout, and visual review.                   |
| [`$openfalam-linguistic-data`](../.agents/skills/openfalam-linguistic-data/SKILL.md) | Prepare or review owner-supplied dictionary records using the linguistic workflow.    |

During pre-M4 preparation, Codex CLI `0.173.0-alpha.4.1` returned the initial three skills as
enabled with repository scope in its local `skills/list` response. The check
exercised discovery and metadata parsing. It did not start a model session
to test automatic selection. Each skill has one Markdown file and uses
existing project commands and documentation. [Codex skills documentation](https://developers.openai.com/codex/skills/)

M5-01 adds one project-authored text skill. It points to the
[linguistic workflow](LINGUISTIC_WORKFLOW.md) and shared
[entry template](LINGUISTIC_ENTRY_TEMPLATE.md). The owner supplies or
verifies the exact linguistic content and authorizes publication.
Codex CLI `0.174.0-alpha.17` listed the new skill as enabled at repository
scope through the local app server. The M5-01 check exercised discovery
and reviewed the instructions directly. Named model invocation remains
unverified.

## Installed third-party skill

The owner approved [Anthropic frontend-design](https://github.com/anthropics/skills/tree/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/frontend-design)
at revision `c82f95bc9d46711013adb11f692bcd915f559ce0` for M4-03A. The
[repository-local skill](../.agents/skills/frontend-design/SKILL.md) and its
[Apache-2.0 license](../.agents/skills/frontend-design/LICENSE.txt) match the
upstream Git blobs byte for byte. The directory contains those two files.
There are no runtime dependencies, executable files, mandatory network
requests, or permission declarations. Upstream collection notices cover
third-party assets and packages outside this text-only skill.

Use `$frontend-design` for visual planning and critique alongside
`$openfalam-design-system`. The [design system](DESIGN_SYSTEM.md), architecture,
linguistic verification, licensing and security rules control project decisions.
The Codex app server listed the installed skill as enabled at repository scope.
The M4-03A implementation session read and applied the reviewed instructions
directly. Named invocation can use a session started after installation.

Keep the source and license byte-identical. To update, review the proposed
revision and complete file changes, confirm applicable license and attribution
notices, and obtain owner approval before changing the pin. Keep the skill
local to OpenFalam and exclude its files from the site export.

## Upstream review

The remaining reviewed revisions below are reference material. Bundled
references and examples can
suggest tools, permissions or architecture changes. Treat those as suggestions
subject to the project rules and the owner's authorization.

| Candidate and pinned source                                                                                                                            | License and scope                                                                                                                                                                                                                                                                                                                                                                 | Decision                                                                                                                                                                                                                                                                                                     |
| ------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [Vercel web-design-guidelines](https://github.com/vercel-labs/agent-skills/tree/5a37a6329fbad3666c3207392a6a7c0110e92efb/skills/web-design-guidelines) | The bundled checklist matches its [pinned MIT source](https://github.com/vercel-labs/web-interface-guidelines/tree/434b7f91364665f2f733b310ec54809bf8f37937), including the declared SHA-256. The upstream MIT notice must accompany copies of that checklist. The skill wrapper has no explicit license in its frontmatter and the repository revision has no root license file. | Reference for a targeted UI review alongside WCAG. Portable Markdown reads the local checklist. Its separate refresh procedure uses GitHub and cURL and should remain out of routine reviews. General suggestions such as virtualization or dependency-driven URL state need project-specific justification. |
| [Vercel react-best-practices](https://github.com/vercel-labs/agent-skills/tree/5a37a6329fbad3666c3207392a6a7c0110e92efb/skills/react-best-practices)   | Frontmatter declares MIT. The reviewed directory and repository root have no accompanying full MIT text or copyright notice for this skill. The entry point and rules are portable Markdown. Upstream maintenance commands and example packages are optional.                                                                                                                     | Use individual rules as references only when investigating a measured issue. Server actions, runtime caches, analytics and client fetching packages are outside the current architecture or duplicate existing work. Confirm the complete notice before redistribution.                                      |
| [Microsoft Playwright CLI](https://github.com/microsoft/playwright-cli/tree/bca79d3697a752a0b7fbfaeb09bcff18b9dab0a2/skills/playwright-cli)            | Apache-2.0 with a repository license. Preserve the license and applicable notices and mark changes on redistribution. Supports the Codex workspace layout but expects a separate CLI with its own versioned browser tooling. The reviewed CLI manifest pins a Playwright prerelease.                                                                                              | Defer. Existing pnpm and Chromium tests cover the current workflow. The CLI adds arbitrary browser code, optional attachment uploads, browser permissions, and authenticated storage state handling. Treat its `allowed-tools` metadata as upstream documentation.                                           |

None of these candidates requires a mandatory paid service. Project review can
use the pinned upstream material directly as a reference. Before importing an
external skill, confirm its complete redistribution terms and review any
executable commands or permission implications with the owner. A release
skill belongs to later work.
