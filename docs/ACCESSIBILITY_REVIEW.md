# M4-07 responsive and accessibility review

This audit uses [WCAG 2.2 Level AA](https://www.w3.org/TR/WCAG22/) as a target.
The findings apply to the checks and environments below. A conformance
assessment requires broader assistive-technology and device coverage.

## Scope and methods

The GitHub Pages export under `/openfalam/` served the homepage, search,
dataset, About, and Contribute routes. Playwright 1.65.1 on Windows tested
Chromium 159.0.8154.6, Firefox 159.0, and WebKit 27.2. The six review sizes
were 320 × 640, 375 × 812, 393 × 852, 768 × 1024, 1024 × 768, and
1440 × 900, plus 852 × 393 landscape. These were emulated viewports.
Separate captures checked Chromium native browser zoom and browser-rendered
focus. Test fixtures and captures stayed outside the site export.

The review used keyboard interaction, semantic and accessibility-tree
inspection, measured contrast from computed styles, viewport geometry,
visual inspection of actual screenshots, and deterministic Playwright
interception. Dictionary cases included initial, loading, both search
directions, distinct homographs, variants, multiple senses and examples,
empty dataset, no match, network and HTTP errors, malformed JSON and
unexpected snapshot structure, retry, and recovery. The release preview
used a local test server and exercised native JSON download with JavaScript
disabled.

I used the pinned [Vercel interface checklist](https://github.com/vercel-labs/web-interface-guidelines/blob/434b7f91364665f2f733b310ec54809bf8f37937/command.md)
as a reference for semantics, focus, forms, text wrapping, motion, and
navigation. The referenced [MIT terms and Vercel Labs notice](https://github.com/vercel-labs/web-interface-guidelines/blob/434b7f91364665f2f733b310ec54809bf8f37937/LICENSE)
were reconfirmed. Neither the checklist nor the skill wrapper was copied.

## Acceptance matrix

| WCAG 2.2 criteria          | Scope and verification                                                                                                                                      | Result and limits                                                                                                                                                 |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1.3.1, 1.3.2, 1.3.3        | Inspect landmarks, labels and fieldset, ordered meanings, language-paired examples, and the dataset description list. Compare DOM reading and visual order. | Reviewed structure and order matched the UI. Native numbering preserves source positions for English–Falam subsets.                                               |
| 1.4.1, 1.4.3, 1.4.11       | Inspect selected direction, active links, text, form borders, and focus outlines. Calculate contrast from rendered colors.                                  | Sampled active states passed applicable thresholds. Inactive Search is exempt from contrast requirements.                                                         |
| 1.4.4, 1.4.10, 1.4.12      | Chromium native zoom and 320 CSS px reflow, plus applied WCAG text spacing in all three engines and long synthetic fields.                                  | Results and controls remained visible and usable. No physical-device or OS text-scaling coverage.                                                                 |
| 2.1.1, 2.1.2, 2.4.1, 2.4.3 | Skip link, Tab and reverse Tab, radio arrow keys, Enter, Clear focus restoration, Retry, resource navigation, and test-only download.                       | Chromium and Firefox cover native tab order. Windows Playwright WebKit omits links from default Tab navigation, so its link checks use explicit focus then Enter. |
| 2.4.2, 2.4.4, 2.4.6        | Test distinct titles, one page heading, section hierarchy, and descriptive links.                                                                           | The search route now has its own title. Existing resource destinations resolve under the production path or to their source documents.                            |
| 2.4.7, 2.4.11              | Inspect visible outlines and focus geometry at narrow widths, zoom, and in the error and download states.                                                   | Focus remained visible in sampled workflows. Boundaries stayed within the viewport.                                                                               |
| 2.5.3, 2.5.8               | Compare visible labels with accessible names. Inspect interactive target sizes at responsive widths.                                                        | OpenFalam's 44 CSS px design minimum exceeds the 24 CSS px WCAG AA minimum, which also allows defined exceptions.                                                 |
| 3.1.1, 3.1.2               | Inspect HTML page language and language attributes on Falam and English source text.                                                                        | English interface, `cfm` and `en` entry parts, and query language inspected. Installed voices and Falam pronunciation require separate testing.                   |
| 3.2.1–3.2.4, 3.3.1–3.3.3   | Review navigation, direction changes, loading failures, draft preservation, and error recovery.                                                             | Direction changes leave the last submitted search in place. State, errors, and next steps use text.                                                               |
| 4.1.2, 4.1.3               | Inspect names, roles and selected state, and observe one persistent atomic status region. Test changed queries with the same count.                         | Results announce a short submitted-query preview. Full results remain outside the live region. Actual speech testing is reported separately.                      |

## Responsive, keyboard and contrast findings

At 320 CSS px the document scrolls vertically and the search controls and
metadata wrap. Long synthetic headwords, variants, definitions, bilingual
examples, queries, metadata, and release filenames were exercised. Text
spacing used 1.5× line height, 2× paragraph spacing, 0.12 em letter spacing,
and 0.16 em word spacing. The selected direction kept its underline in
forced colors. No decorative animations or flashing content were observed.
The reduced-motion loading check observed zero active animations.

Measured foreground/background pairs included ink on canvas **13.04:1**,
ink on surface **10.69:1**, and accent on canvas and canvas on accent
**4.64:1**. These cover headings, main copy, status text, unselected and
selected direction labels, search placeholder, documentation links,
bilingual examples, and enabled Search, Retry, and Download. Clear uses
ink on the canvas input, with ink on surface on hover. The accent segment
edge against its tray measures **3.81:1**. The pale button border and
input outline against navy measure **10.69:1**. The accent Retry outline
against canvas measures **4.64:1**. Hovered documentation links keep an
underline and use ink on canvas. The inactive Search action retains its
dashed border.

The existing skip link moves focus to main. Search preserves focus on
submission, Clear restores input focus, and Retry transfers focus to the
results heading when the focused button disappears. Testing distinguished
native browser zoom confirmed by Chromium from CSS spacing overrides.
The full effective width at 400% reflow was 320 CSS px.

## Defect resolution

| Severity | Reproduction and expected behavior                                                                                                                                                                                               | Resolution and evidence                                                                                                                                                                            |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Medium   | Search an item, then submit another query with the same result count. The baseline status stayed identical and its DOM emitted no mutation. Each completed query needs understandable feedback.                                  | Add a short, language-tagged query preview and direction to the polite status. Keep full query and result entries separate. A Playwright regression verifies two distinct one-entry searches.      |
| Medium   | In WebKit, fill a prerendered search field before the search scripts are ready. The draft could appear in the field with Search still disabled. Editable controls should accept a draft only when the application can retain it. | Disable input and radios until the client is ready. A deterministic test delays scripts and verifies that the form becomes usable after hydration.                                                 |
| Low      | Open a page from the masthead or footer. All links looked equivalent and no page was marked current.                                                                                                                             | Match actual page destinations with `aria-current="page"`, weight, and underline. Tests cover static navigation and distinguish the standalone search route, which has no exact link in the shell. |
| Low      | Open the direct search route and check the tab title. It shared the homepage title.                                                                                                                                              | Give the search route a distinct title and verify all five titles.                                                                                                                                 |

The approved shell, palette, search behavior, and dataset release policy
remain in place.

## Assistive technology and browser coverage

The accessibility tree showed the selected radio, input name, status
region, entry article, ordered meanings, and bilingual example lists.
Actual speech, pronunciations, and verbosity are separate from that
evidence. NVDA was unavailable. The desktop automation connection expired
on both Narrator launch attempts, so no spoken output was verified.
VoiceOver, physical devices, and Safari itself remain
outside this audit.

The opt-in browser suite exercises the responsive layout, navigation,
dictionary states and bilingual examples, no-JavaScript release download,
and URL restoration on the pinned Firefox and WebKit engines. The
functional suite passed 24 tests in Chromium and 18 each in Firefox and
WebKit. Chromium also runs the axe regression checks below in CI. The
initial concurrent local run exposed
runner timing and WebKit link-focus differences. The compatibility suite
uses a single worker locally and explicit WebKit link focus for the
affected keyboard checks.

## Performance and privacy

A Chromium cold context per route loaded the production export from the
Windows loopback server at 150 ms simulated latency, 1.6 Mbps download and
0.75 Mbps upload. These are single diagnostic runs with uncompressed
resources. They are outside the release benchmark. All five routes loaded
roughly 7–8 first-party requests. There were no initial dictionary, font,
image, or third-party requests. The first submitted search loaded one
snapshot and a second search reused the service. The 180-byte empty
snapshot is unchanged. No tracking assets were observed. The approved
100 ms p95 target still needs the verified MVP dataset.

The export measured 883,390 uncompressed bytes, including 607,575 bytes
of JavaScript and 19,873 bytes of CSS. Cold load events ranged from
2.88 to 3.03 seconds across the five throttled routes. Resource Timing
reported about 489–503 kB transferred for subresources per route.

## Automated axe regression checks

The owner approved the exact development pin `@axe-core/playwright@4.14.1`.
The [Deque registry package](https://registry.npmjs.org/@axe-core%2fplaywright/4.14.1)
matches the [pinned wrapper source](https://github.com/dequelabs/axe-core-npm/tree/722c21c130c574ad0aa52b27dc8eef12f03c89cd/packages/playwright).
The lockfile reuses `axe-core@4.14.1` and the existing
`playwright-core@1.65.1` peer. Node 22.23.4 meets the wrapper's Node 22.12
minimum. The wrapper and engine ship MPL-2.0 license files. The engine also
ships third-party notices. Preserve those files and comply with MPL-2.0
if redistributing covered code. The existing Playwright peer is Apache-2.0
and ships its license and notices.

The stable wrapper and engine were published on November 24 and 16, 2026,
respectively. The SLSA provenance records identify their Deque source
repositories, and both attested tarball digests match the lockfile.
The wrapper ships compiled code. Its source checkout's `prepare` script
builds the wrapper and downloads browsers. Neither published manifest has
consumer install hooks. pnpm 12.25.1 accepted the install and frozen lockfile
under the existing release-age, trust and build policies. Peer checks passed.
The pnpm audit and version-specific GitHub advisory checks found no known
vulnerabilities in the resolved versions on the review date.
[GitHub Advisory Database](https://github.com/advisories) ·
[pnpm supply-chain controls](https://pnpm.io/supply-chain-security)

The 12 Chromium tests run 13 whole-page scans through the existing
`Verify` job. They cover the five routes, both populated search directions,
loading, the canonical empty dataset, no matches, a failed request with
the Retry control focused, successful recovery, and the isolated mobile
download preview. Search scans wait for the asserted state. The release
preview keeps the static fixture content in place while the local axe
engine runs. The existing browser test still checks native download with
JavaScript disabled. Firefox and WebKit keep their existing smoke tests.

The installed engine has rules for `wcag2a`, `wcag2aa`, `wcag21a`,
`wcag21aa`, and `wcag22aa`. It has no rules tagged `wcag22a`.
All 13 scans recorded zero violations and zero incomplete findings.
No exclusions, rule exceptions, or application changes were needed.
Review any future incomplete findings manually. Automated scans cover
only the rules and rendered states they can evaluate. Spoken feedback,
keyboard and focus behavior, zoom, contrast in interactive states, and
physical-device and native Safari checks still need human review.
[Deque axe 4.14 rules](https://dequeuniversity.com/rules/axe/4.14) ·
[Test instructions](../tests/README.md#automated-accessibility-checks)

The scanner runs inside the test browser using the local dependency.
Scan results stay under the ignored `test-results/` directory and are
available in the existing CI failure artifact. The static export omits
the scanner, tests, and fixtures. The canonical snapshot still matches
the 180-byte baseline.

## Handoff

The owner gave engineering and visual approval for M4-07, including the
axe integration at `30c9dd73bf3a24ca5884ca20e26c4822cba5991a`.
[PR #27](https://github.com/Samm24TT/openfalam/pull/27) was squash-merged
through branch protection as `9186a21`. The
[main run](https://github.com/Samm24TT/openfalam/actions/runs/47773884114)
passed Verify and deployed successfully. The [M4-08 review](M4_REVIEW.md)
uses this matrix and records the final UI acceptance checks. The
[technical debt register](../TECHNICAL_DEBT.md) tracks remaining
accessibility evidence and release gates.
