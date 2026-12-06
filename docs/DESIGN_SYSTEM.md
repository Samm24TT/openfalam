# OpenFalam design system

The owner approved **Direction D** for OpenFalam. The site should feel like a
calm, modern open language platform. Put dictionary tasks first and use
typography, spacing, and rules to distinguish content. The project uses the
existing Next.js App Router, Tailwind CSS, and static GitHub Pages export.

## Color

The approved palette is exposed as Tailwind theme tokens in
[`src/app/globals.css`](../src/app/globals.css).

| Token     | Color     | Role                                                                            |
| --------- | --------- | ------------------------------------------------------------------------------- |
| `canvas`  | `#F9F7F7` | Page background and light foreground on ink.                                    |
| `surface` | `#DBE2EF` | Grouped content and quiet dividers.                                             |
| `accent`  | `#3F72AF` | Underlined links on canvas, strong rules, and focus outlines on light surfaces. |
| `ink`     | `#112D4E` | Headings, body copy, form labels, and wordmark.                                 |

Ink has 13.04:1 contrast on canvas and 10.69:1 on surface. Accent has 4.64:1
on canvas and 3.81:1 on surface. Use ink for normal-sized text on surface.
Use accent for a boundary that carries meaning on a light background. The
canvas and surface pair has 1.22:1 contrast and serves as decoration only.

## Type, spacing and shape

- Use the `font-sans` system stack. Start with 30 px for the page heading at
  320 px, then 48 and 60 px at wider breakpoints. Use 20–30 px section
  headings, 16–18 px body text, and 14 px navigation and supporting labels.
  Size text in `rem`, keep readable line heights, and limit body copy with
  `max-w-prose`. Preserve diacritics and test verified Falam text when available.
- Use a 4 px spacing unit (`0.25rem` at the default font size). Typical gaps
  are 8–16 px within groups and 24–40 px between groups. Let text wrap as the
  viewport narrows or the user zooms.
- Use square content sections and a 4 px `rounded-control` radius where it
  softens a small control, focus target, or the wordmark tile. Use backgrounds
  and rules for hierarchy. The shell uses no shadows, gradients, or motion.

## Application shell and components

The root layout owns the wordmark, primary navigation, main landmark, and
project footer. The `site-container` utility limits width to 72 rem with
fluid 20–48 px gutters. Navigation stays visible on narrow screens and wraps
when it needs space. A desktop masthead places the navigation beside the
wordmark. The homepage presents the dictionary before the dataset and
contribution sections, which stack below 40 rem.

The dictionary section contains the bilingual form and leads the homepage.
Use a visible legend and a native radio group for direction. A checked radio
and a heavier label identify the active direction. Keep the input label visible
and update it with the placeholder when the source language changes. The form
stacks the input and actions on phones and uses one row at wider widths. Keep
focus visible, use 44 px targets for direction labels and actions, and put
submission feedback in a polite status region.

Place results in a single column below the form, with a submitted-query
summary, a heading per headword, numbered senses, and thin dividers between
entries. Use language tags for original Falam and English definition text.
Long headwords, variants, and definitions must wrap at narrow widths. The
result list follows the engine order and keeps separate homographs. A polite
status region distinguishes a valid empty snapshot, no matches, and load
failure. Provide Retry beside the error. The
[search integration guide](DICTIONARY_SEARCH.md#search-form-and-results)
describes the form and result responsibilities.

The dataset and contribution sections link to existing documentation. A public
download and detailed entry views belong to later milestones.

## Accessibility and responsive review

- Target [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/). Provide a visible-on-focus
  skip link, labeled navigation, one page heading, meaningful section headings,
  and a predictable reading and tab order.
- Use the 2 px focus outline with 3 px offset on light surfaces. Keep focused
  controls in view, preserve link underlines where needed, and give standalone
  controls a 44 px minimum target height. Test color pairings for new states.
- Inspect at 320 px and a desktop width. Check text wrapping, zoom, keyboard
  interaction and forced colors during UI review. Preserve readable text and
  access to navigation without JavaScript.
- Use text and semantics to signal status. Future search views should preserve
  the raw query and selected direction when load errors offer Retry and keep
  loading, valid empty data and no-match feedback distinct.

Review the production export under `/openfalam/` when changing the shell.
System fonts and the static shell keep this foundation lightweight. Final
release verification still includes browser measurements against the 100 ms
p95 search target using the verified MVP dataset.
