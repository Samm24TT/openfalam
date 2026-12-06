# Technical debt

- ESLint 9 is deprecated. Evaluate migration to a supported ESLint major when
  the Next.js lint configuration and its plugins support it under the existing
  pnpm security policies.
- During M4-03, the existing invalid UTF-8 dataset command test exceeded its
  five-second timeout in a local run alongside Chromium verification. The
  isolated full suite and GitHub Actions Verify passed. If it recurs, inspect
  the command subprocess and local load before changing the timeout.
- Collect actual screen-reader speech and physical-device evidence for the
  [accessibility audit](docs/ACCESSIBILITY_REVIEW.md) before any conformance claim.
- The proposed axe Playwright integration needs owner approval and a frozen
  install under the existing dependency policies.
