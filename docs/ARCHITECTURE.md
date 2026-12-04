# System architecture

Status: Updated for final owner review

## Design

Single repository; modular Next.js App Router application with TypeScript, Tailwind CSS, pnpm and Node.js LTS. Static export to GitHub Pages. Client-side search over a validated local JSON snapshot. No runtime backend, database or external search service. Use Vitest and Playwright; ESLint and Prettier; GitHub Actions.

Flow: canonical data -\> validation -\> static build -\> deployed JSON and pages -\> browser search -\> ranked results -\> entry detail. Pure search functions are independent of React. Keep data access as simple typed functions, not an unnecessary class hierarchy.

## Repository target

    openfalam/
      .github/workflows/
      .github/ISSUE_TEMPLATE/
      data/entries.json
      data/metadata.json
      data/schema.json
      data/LICENSE
      docs/adr/
      docs/LICENSE
      public/
      src/app/
      src/components/
      src/features/dictionary/
      src/lib/
      scripts/
      tests/unit/
      tests/integration/
      tests/e2e/
      README.md
      LICENSE
      CONTRIBUTING.md
      CODE_OF_CONDUCT.md
      SECURITY.md
      CHANGELOG.md
      package.json
      pnpm-lock.yaml

## Routes

`/`, `/search`, `/word/[id]`, `/about`, `/contribute`, `/dataset`; `/browse` optional. Search query and direction are URL parameters read client-side. Entry routes use generateStaticParams if implemented. Static export cannot depend on runtime server actions, API routes or request-time rendering. Generate download from canonical data at build time; do not maintain a second manual copy. Use base path for repository-site assets and links; test direct navigation and refresh. Use trailing slash configuration if required by host. Verify hosting limits and build compatibility in M1.

## Search contract

Trim and normalize NFC, apply case-insensitive matching subject to reviewer approval; preserve accents and punctuation unless linguistically approved. Exact \> prefix \> substring, deterministic tie break by headword and ID. English matches glosses, not arbitrary definition substrings. Return entry IDs and matched sense IDs. No fuzzy search initially.

## Validation and security

Approved canonical JSON Schema with runtime validation via a compatible validator (evaluate Ajv in M2); derive or check TypeScript types against schema. Cross-record uniqueness and review gates use separate checks. Treat all contributed strings as text, never raw HTML. Pin toolchain and lockfile; least-privilege CI, no secrets in client build. No telemetry by default.

## Package management (ADR-011)
Use pnpm only for project dependency management and script execution. Commit pnpm-lock.yaml; do not generate competing lockfiles. Pin the exact pnpm version in package.json and CI; use pnpm install --frozen-lockfile in CI. Exact Node.js and pnpm versions will be checked in M1. npm may coexist on developer machines.
