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
  regression tests in `tests/e2e/`, including the focused axe scans.
  Playwright starts a local server at
  `http://127.0.0.1:4173/openfalam/` and stops it when the tests finish.
  Port 4173 must be free.

## Automated accessibility checks

Run `pnpm test:e2e axe-accessibility.spec.mts` to scan all five routes and
representative search, retry and test-only release states. The scans run
under Chromium in the existing GitHub Actions `Verify` job.

Each scan writes a JSON result to `test-results/`. A nonempty `violations`
list fails the test. Review the `incomplete` list manually and record the
outcome in the [accessibility audit](../docs/ACCESSIBILITY_REVIEW.md).
CI retains Playwright results on failure. Keyboard, contrast, device and
assistive-technology checks remain part of the audit.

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
