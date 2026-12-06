---
name: openfalam-design-system
description: Design or review OpenFalam interface components using the approved Direction D tokens, responsive layout, and accessibility guidance. Use for visual and interaction work in this repository.
---

# OpenFalam design system

1. Read the [design system](../../../docs/DESIGN_SYSTEM.md) and reuse the tokens from [globals.css](../../../src/app/globals.css). Keep dictionary tasks first in the layout. Use the existing shell and add visual variations only when the use case calls for them.
2. For dictionary views, follow the [browser integration contract](../../../docs/DICTIONARY_SEARCH.md#browser-integration). Plan visible loading, empty, no-match, and error states within the approved task scope. Use original records for display and clearly labeled non-linguistic placeholders in test fixtures.
3. Review the production export in Chromium at 320 px and a desktop width. Check reflow, contrast, keyboard focus, and semantic labels. Report the viewports and interactions inspected and any accessibility checks that remain.
