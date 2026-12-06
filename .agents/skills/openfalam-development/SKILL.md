---
name: openfalam-development
description: Implement or review OpenFalam application and search changes against its static export and browser dictionary contracts. Use for feature work and bug fixes in this repository.
---

# OpenFalam development

1. Read [repository instructions](../../../AGENTS.md), [requirements](../../../docs/REQUIREMENTS.md), and the relevant section of [architecture](../../../docs/ARCHITECTURE.md). For Next.js work, read the matching guide shipped with the installed version.
2. For dictionary UI work, use the [browser integration contract](../../../docs/DICTIONARY_SEARCH.md#browser-integration). Reuse one loaded dictionary service across queries. Display original records via stable entry and sense references. Keep the loaded-empty state distinct from request failures.
3. Keep runtime code compatible with the GitHub Pages export under `/openfalam/`. Preserve the approved milestone scope. Check [dataset documentation](../../../docs/DICTIONARY_DATASET.md) if the change touches data boundaries.
4. Run checks for the affected behavior, including the production export for changes to routes, asset paths, or browser loading. Report what changed, what passed, and any assumptions or approvals still needed. The [quality workflow](../openfalam-quality/SKILL.md) covers full verification.
