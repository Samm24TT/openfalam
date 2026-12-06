# Agent skills for OpenFalam

Codex discovers these project-authored `SKILL.md` files under `.agents/skills/`
when the repository is open. Invoke one by name when it fits the task. The
[repository instructions](../AGENTS.md), approved project documents and
owner authorization govern its use. The skills belong to this repository
and use the [project documentation license](LICENSE).

| Skill                                                                            | Use it for                                                                            |
| -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| [`$openfalam-development`](../.agents/skills/openfalam-development/SKILL.md)     | Application and search implementation within the static export and browser contracts. |
| [`$openfalam-quality`](../.agents/skills/openfalam-quality/SKILL.md)             | Local and CI verification, test evidence, and diagnosis of failures.                  |
| [`$openfalam-git-workflow`](../.agents/skills/openfalam-git-workflow/SKILL.md)   | Authorized PR, merge, protected branch, and deployment operations.                    |
| [`$openfalam-design-system`](../.agents/skills/openfalam-design-system/SKILL.md) | Direction D component design, responsive layout, and visual review.                   |

During pre-M4 preparation, Codex CLI `0.173.0-alpha.4.1` returned the initial three skills as
enabled with repository scope in its local `skills/list` response. The check
exercised discovery and metadata parsing. It did not start a model session
to test automatic selection. Each skill has one Markdown file and uses
existing project commands and documentation. [Codex skills documentation](https://developers.openai.com/codex/skills/)

## Upstream review

The reviewed revisions below are references. The project installs and
redistributes none of their material. Bundled references and examples can
suggest tools, permissions or architecture changes. Treat those as suggestions
subject to the project rules and the owner's authorization.

| Candidate and pinned source                                                                                                                            | License and scope                                                                                                                                                                                                                                                                                                                                                                 | Decision                                                                                                                                                                                                                                                                                                     |
| ------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [Anthropic frontend-design](https://github.com/anthropics/skills/tree/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/frontend-design)                 | Apache-2.0 in the skill directory. Redistribution must include the license, preserve applicable notices and mark modified files. Markdown and license only, with standard skill metadata, no executable or network requirement.                                                                                                                                                   | Reference for visual critique. Keep OpenFalam's own search-first brief. Promotional hero, motion, or creative copy suggestions can work against the brief or linguistic constraints.                                                                                                                         |
| [Vercel web-design-guidelines](https://github.com/vercel-labs/agent-skills/tree/5a37a6329fbad3666c3207392a6a7c0110e92efb/skills/web-design-guidelines) | The bundled checklist matches its [pinned MIT source](https://github.com/vercel-labs/web-interface-guidelines/tree/434b7f91364665f2f733b310ec54809bf8f37937), including the declared SHA-256. The upstream MIT notice must accompany copies of that checklist. The skill wrapper has no explicit license in its frontmatter and the repository revision has no root license file. | Reference for a targeted UI review alongside WCAG. Portable Markdown reads the local checklist. Its separate refresh procedure uses GitHub and cURL and should remain out of routine reviews. General suggestions such as virtualization or dependency-driven URL state need project-specific justification. |
| [Vercel react-best-practices](https://github.com/vercel-labs/agent-skills/tree/5a37a6329fbad3666c3207392a6a7c0110e92efb/skills/react-best-practices)   | Frontmatter declares MIT. The reviewed directory and repository root have no accompanying full MIT text or copyright notice for this skill. The entry point and rules are portable Markdown. Upstream maintenance commands and example packages are optional.                                                                                                                     | Use individual rules as references only when investigating a measured issue. Server actions, runtime caches, analytics and client fetching packages are outside the current architecture or duplicate existing work. Confirm the complete notice before redistribution.                                      |
| [Microsoft Playwright CLI](https://github.com/microsoft/playwright-cli/tree/bca79d3697a752a0b7fbfaeb09bcff18b9dab0a2/skills/playwright-cli)            | Apache-2.0 with a repository license. Preserve the license and applicable notices and mark changes on redistribution. Supports the Codex workspace layout but expects a separate CLI with its own versioned browser tooling. The reviewed CLI manifest pins a Playwright prerelease.                                                                                              | Defer. Existing pnpm and Chromium tests cover the current workflow. The CLI adds arbitrary browser code, optional attachment uploads, browser permissions, and authenticated storage state handling. Treat its `allowed-tools` metadata as upstream documentation.                                           |

None of these candidates requires a mandatory paid service. Project review can
use the pinned upstream material directly as a reference. Before importing an
external skill, confirm its complete redistribution terms and review any
executable commands or permission implications with the owner. Linguistic-data
and release skills belong to later work.
