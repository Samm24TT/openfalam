<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## OpenFalam project rules

- Follow the approved [requirements](docs/REQUIREMENTS.md),
  [architecture](docs/ARCHITECTURE.md), and [contribution guide](CONTRIBUTING.md).
  Keep work within the requested milestone.
- Use the pinned Node.js and pnpm versions and preserve supply-chain policies.
  Keep the application compatible with the static GitHub Pages export under
  `/openfalam/`.
- Keep the approved schemas authoritative. Preserve original linguistic text
  and stable identifiers. Publish linguistic content only after owner review
  and provenance and licensing checks.
- Use the protected pull request workflow for `main` and obtain approval before
  merging. See the [agent workflow guide](docs/AGENT_SKILLS.md) for optional
  repository skills.
