# Running tests

From the repository root, install the locked dependencies and the Playwright
Chromium headless shell:

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install chromium --only-shell
```

- `pnpm test` runs the TypeScript unit tests in `tests/unit/` once.
- `pnpm test:watch` reruns unit tests as files change.
- `pnpm test:e2e` builds the production static export and runs the Chromium
  smoke tests in `tests/e2e/`. Playwright starts a local server at
  `http://127.0.0.1:4173/openfalam/` and stops it when the tests finish.
  Port 4173 must be free.

## Optional browser-engine smoke checks

The M4-07 suite adds a focused Firefox and WebKit run on request. The
default CI suite remains Chromium. Use the existing pinned Playwright CLI
to install the additional local browser binaries:

```powershell
pnpm exec playwright install firefox webkit
pnpm build
$env:PLAYWRIGHT_USE_EXISTING_EXPORT = "1"
$env:PLAYWRIGHT_CROSS_BROWSER = "1"
pnpm test:e2e --project firefox --project webkit --workers=1
```

These projects exercise the responsive layout, navigation, dictionary
states, and test-only dataset download. Windows Playwright WebKit checks
anchor activation with explicitly focused links. Chromium and Firefox
exercise native tab order. See the [audit report](../docs/ACCESSIBILITY_REVIEW.md)
for the scope and device limitations.
