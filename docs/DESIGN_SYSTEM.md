# OpenFalam design system

The owner approved **Template D**, a modern community language platform,
and approved M4-03A to refine the composition after reviewing the working
search interface. Put dictionary tasks first and use typography, spacing,
and rules to distinguish content. The project uses the existing Next.js App
Router, Tailwind CSS, and static GitHub Pages export.

## Color

The approved Color Hunt palette is exposed as Tailwind theme tokens in
[`src/app/globals.css`](../src/app/globals.css).

| Token     | Color     | Role                                                                                              |
| --------- | --------- | ------------------------------------------------------------------------------------------------- |
| `canvas`  | `#F9F7F7` | Page and input surfaces, hero heading, and foreground on accent.                                  |
| `surface` | `#DBE2EF` | Direction tray, supporting text and control boundaries on the hero, and quiet dividers on canvas. |
| `accent`  | `#3F72AF` | Primary action, selected direction, links and placeholder text on canvas.                         |
| `ink`     | `#112D4E` | Navy hero and wordmark tile, dark text on light surfaces, and direction focus outline.            |

Canvas and surface against ink provide 13.04:1 and 10.69:1 contrast. Canvas
text on accent and accent text on canvas provide 4.64:1. The filled blue
action has a pale border because accent against ink alone is 2.81:1. The
selected segment contrasts 3.81:1 with its tray and also uses a heavier
underlined label. Use the pale focus outline on navy and the ink outline
inside the direction tray and input surface. The disabled Search background
uses 55% accent over ink to keep the action recognizable while the dashed
border and muted fill distinguish it from the enabled button.

## Type, spacing and shape

- Use the `font-sans` system stack. Center the 30 px hero heading on phones,
  scale it to 36 px on tablets and cap it at 48 px on desktop. Use 18–30 px
  section headings, 16 px body text, and 14 px navigation and supporting labels.
  Size text in `rem`, keep readable line heights, and limit body copy with
  `max-w-prose`. Preserve diacritics and test verified Falam text when available.
- Use a 4 px spacing unit (`0.25rem` at the default font size). Typical gaps
  are 8–16 px within groups and 24–40 px between groups. Let text wrap as the
  viewport narrows or the user zooms.
- Use an 8 px hero radius, a 6 px direction tray radius, and a 4 px control
  radius. Use simple rules between square supporting sections. The shell
  uses no shadows, gradients, or motion.

## Application shell and components

The root layout owns the wordmark, primary navigation, main landmark, and
project footer. The `site-container` limits width to 72 rem with fluid
20–48 px gutters. The masthead keeps Dictionary, Dataset, Contribute, and
GitHub visible on phones and puts them beside the wordmark on wider screens.
The temporary OF tile remains the project mark pending a logo decision.
Links to the current page use bold text, a heavier underline, and
`aria-current="page"`. The standalone search route has its own document
title and shares the masthead with the homepage.

The homepage and search route share a compact, centered navy hero. Use the
approved introductory line, heading, and subtitle above the bilingual form.
The native radio group has a programmatic legend and two visible language
labels with arrows. Keep the direction label and placeholder synchronized.
The light search field keeps Clear inside its trailing space without covering
the query text. Search is full-width below the field on phones and sits beside
it at 40 rem and above. The disabled state uses the muted fill and dashed
pale border. The enabled action uses solid blue.

Below the search area, **Built for everyone.** introduces the bilingual
dictionary, open dataset, and community project. Use a three-column grid
from 48 rem and stack it on phones. Use concise copy and retain the dataset
and contribution guide links, including the role of linguistic review.

Place results in a single column below the form, with a submitted-query
summary and thin dividers between entry articles. Use a prominent headword
heading and a compact “Also written” line only when spellings are available.
Meanings use native ordered lists with the original numbers and a subtle,
sentence-case part-of-speech label within each sense.

Example pairs sit beneath their own definition on a pale surface with a
restrained blue rule. Visible Falam and English labels distinguish the two
lines. Mark original Falam text with `lang="cfm"` and English definitions
and translations with `lang="en"`. Preserve stored whitespace and let long
headwords, variants, definitions, and examples wrap. Entries follow engine
order, including separate homographs.

A persistent polite status region starts empty and reports the actual state
after submission. Use a short, static loading line. Use a compact heading
and supporting sentence for a valid empty dataset, no match, or a failed
load. Keep these messages in the existing results column. Show a blue
**Try again** button after failures, with a visible focus outline and a
minimum 44 px target. Keep the submitted query and entry list outside the
live region. Let long queries wrap. The
[search integration guide](DICTIONARY_SEARCH.md#search-form-and-results)
describes the form and result responsibilities.
Finished searches add a short spoken query preview to differentiate updates
with the same count. The native search controls remain inactive until the
client can retain input.

The masthead links to the static dataset and contribution pages, and the
footer links to About. Keep the homepage's original dataset and contribution
anchors. Information pages reuse the shell and results reading width with
left-aligned headings and restrained rules. Present dataset details as a
description list, in one column on phones and two columns from 40 rem.
Explain the pending release in text. Use a blue native download link only
when an approved JSON artifact is available. Keep resource links underlined,
allow names and versions to wrap, and preserve 44 px targets and visible
keyboard focus. About links to the authoritative license texts. Contribute
links to the existing issue forms and describes the owner's review process.

## Accessibility and responsive review

- Target [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/). Provide a visible-on-focus
  skip link, labeled navigation, one page heading, meaningful section headings,
  and a predictable reading and tab order.
- Give direction segments, navigation links and search actions at least
  44 px height. Keep the visible focus outline, skip link and native arrow-key
  behavior. Preserve access to navigation without JavaScript.
- Compare views at 320 × 640, 375 × 812, 393 × 852, 768 × 1024,
  1024 × 768 and 1440 × 900. Include the empty dataset and intercepted
  populated test states. Check native browser zoom at 200% and reflow at
  400% when available, plus keyboard interaction, text spacing, wrapping,
  contrast and clipping. Keep review images in ignored Playwright
  output. Entry and layout changes require owner visual approval before merge.
- Use text and semantics to signal status. Keep the form available during
  loading and preserve the submitted query and direction during retry.
  Check the loading, empty, no-match, and error states with motion reduced.

Review the production export under `/openfalam/` when changing the shell.
System fonts and the static shell keep this foundation lightweight. Final
release verification still includes browser measurements against the 100 ms
p95 search target using the verified MVP dataset.

See the [M4-07 audit matrix](ACCESSIBILITY_REVIEW.md) for measured results
and browser and assistive-technology limits.
