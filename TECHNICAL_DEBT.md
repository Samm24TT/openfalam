# Technical debt

## M4 acceptance

The [M4 review](docs/M4_REVIEW.md) records complete acceptance, protected
merge, main Verify, and post-merge deployment checks for all nine tasks.
The release and accessibility evidence gaps below remain open.

## M5 prerequisites and batch review

- Use the [owner-led workflow](docs/LINGUISTIC_WORKFLOW.md) for each
  approved batch. Compare each batch with earlier snapshots to verify
  historical identifier preservation and permanent retirement. Current-snapshot
  validation checks uniqueness and active/retired conflicts. See the
  [integrity limits](docs/DICTIONARY_VALIDATION.md#validate-the-canonical-dataset).
- Check both GitHub contribution forms in an authenticated browser before
  relying on them for public intake. Their links and source templates are
  verified. Interactive rendering remains pending.

## M6 quality assurance

- Collect actual screen-reader speech, physical-device and native Safari
  evidence for the [accessibility audit](docs/ACCESSIBILITY_REVIEW.md).
  Review future axe incomplete findings manually. Broader evidence is
  required for a WCAG 2.2 AA conformance assessment.
- Measure search computation with the verified MVP dataset in a documented
  browser environment, separately from rendering.
- During M4-03, the existing invalid UTF-8 dataset command test exceeded its
  five-second timeout in a local run alongside Chromium verification. The
  isolated full suite and GitHub Actions Verify passed. If it recurs, inspect
  the command subprocess and local load before changing the timeout.
- Two local M5-01 WebKit runs hit the 30-second test budget, in empty-dataset
  submission and failure recovery respectively. The traces show elapsed time
  in preceding input and assertion steps. All 18 tests passed with a
  90-second CLI deadline for the final local run. Retained traces can help
  diagnose recurrence.

## M7 release gates

- Verify the **100 ms p95** search requirement with the full verified MVP
  dataset and retain the M6 evidence. Synthetic or empty-data measurements
  cannot satisfy this gate.
- Prepare the official dataset artifact from owner-approved entries and
  versioned metadata. Verify the dated changelog, schema, licensing,
  artifact bytes and download before enabling public release. See the
  [dataset release workflow](docs/DICTIONARY_DATASET.md#dataset-information-and-downloads)
  and [requirements](docs/REQUIREMENTS.md#release-checks).

## Longer-term maintenance

- ESLint 9 is deprecated. Evaluate migration to a supported ESLint major when
  the Next.js lint configuration and its plugins support it under the existing
  pnpm security policies.
- Named agent skill invocation was unavailable during M4 acceptance. The
  reviewed instructions can be applied directly. See the
  [agent skills guide](docs/AGENT_SKILLS.md).
