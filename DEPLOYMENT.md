# GitHub Pages deployment

In the repository on GitHub, open **Settings → Pages** and select **GitHub
Actions** as the source under **Build and deployment**. If the repository
restricts deployments through the `github-pages` environment, allow `main`.

The workflow runs verification on pull requests targeting `main` and on pushes
to `main`. After a successful push verification, the workflow deploys the same
`out/` export that Chromium tested. The first deployment can run after this
workflow lands on `main` and the Pages source is set.

The intended site is [OpenFalam Dictionary](https://samm24tt.github.io/openfalam/).
The Next.js production configuration sets the `/openfalam` base path.

The dataset, about and contribution pages export alongside the homepage and
search route. Pages deployments include the current search snapshot at
`/openfalam/dictionary.json`. Official dataset publication requires the
separate owner-approved release step described in the
[dataset guide](docs/DICTIONARY_DATASET.md#dataset-information-and-downloads).
