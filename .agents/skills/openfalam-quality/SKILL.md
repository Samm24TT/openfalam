---
name: openfalam-quality
description: Verify OpenFalam changes, diagnose a failed project check, or run its full pre-PR acceptance suite. Use for verification and test evidence in this repository.
---

# OpenFalam quality verification

1. Use the versions pinned in [package.json](../../../package.json). For installation, run `pnpm install --frozen-lockfile` and keep the existing supply-chain checks in force.
2. For full verification, follow the [contribution checklist](../../../CONTRIBUTING.md#development-workflow) and run `pnpm data:validate`. Build before type checking and the production browser suite. The [Verify workflow](../../../.github/workflows/ci.yml) defines CI order and shows how to reuse the export.
3. Follow the [testing guide](../../../tests/README.md). Browser checks use Chromium against the static site under `/openfalam/`. Keep synthetic fixtures in tests and report benchmark evidence separately from measurements on the verified release dataset.
4. Report checks as passed, failed, or pending with the relevant evidence. For pull requests, verify the `Verify` result for the current head on GitHub.
