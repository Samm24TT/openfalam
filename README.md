# OpenFalam Dictionary

OpenFalam is a free, open-source Falam–English dictionary and linguistic
dataset in development. Its mission is to preserve and promote standard
written Falam through original contributions, linguistic review, and data
that people can freely reuse.

Visit the [OpenFalam website](https://samm24tt.github.io/openfalam/). The
site supports search in both directions and shows original meanings and
bilingual examples in results when available. The canonical dataset has no
verified entries yet. The [dataset page](https://samm24tt.github.io/openfalam/dataset/)
shows its current metadata and explains when the first official download will
be available. The site also has [project information](https://samm24tt.github.io/openfalam/about/)
and [contribution instructions](https://samm24tt.github.io/openfalam/contribute/).

## Technology

The site uses Next.js App Router, React, TypeScript, and Tailwind CSS.
It exports static files for GitHub Pages. The toolchain uses pnpm, ESLint,
Prettier, Vitest, Playwright, and GitHub Actions.

## Local development

Use Node.js and pnpm at the exact versions pinned in [package.json](package.json).
From the repository root:

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [the local site](http://localhost:3000/). For a production static export,
run `pnpm build`. The output is written to `out/` for hosting at
`/openfalam/`. See [deployment instructions](DEPLOYMENT.md).

## Testing

```sh
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm exec playwright install chromium --only-shell
pnpm test:e2e
```

Use `pnpm test:watch` for unit tests during development. The browser tests build and
serve the production export under `/openfalam/`. See [the test guide](tests/README.md)
for setup and test layout.

## Contributing

Use GitHub issues for suggestions and focused pull requests for changes.
Read the [contribution guide](CONTRIBUTING.md), [code of conduct](CODE_OF_CONDUCT.md),
and [security reporting process](SECURITY.md). The [project charter](docs/PROJECT_CHARTER.md)
and [roadmap](docs/ROADMAP.md) explain the project's goals and planned work.

## Licensing

- **Source code** is available under the [MIT License](LICENSE). This covers
  application code, tests, scripts, and build and CI configuration.
- **Original dictionary data** published by OpenFalam is dedicated under
  [CC0 1.0 Universal](data/LICENSE). The dedication applies only to material
  for which contributors have the necessary rights. CC0 requires no attribution.
- **Project documentation** is available under
  [Creative Commons Attribution 4.0 International](docs/LICENSE). This covers
  project-authored documentation inside and outside `docs/`, including this
  README and the contribution, security, conduct, testing, and deployment
  guides. For reuse, credit **OpenFalam Contributors**, link to the source and
  license, and indicate any changes. Preserve any additional attribution and
  terms identified in individual files or notices.

Third-party dependencies and material retain their own license terms and
notices. Preserve those notices when redistributing the material. These
licenses grant only the rights their applicable terms cover.
