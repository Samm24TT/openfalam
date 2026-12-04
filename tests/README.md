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
