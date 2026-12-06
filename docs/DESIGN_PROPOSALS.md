# OpenFalam frontend design proposals

**Decision.** The project owner approved Direction D, a calm, modern open
language platform, with `#F9F7F7`, `#DBE2EF`, `#3F72AF`, and `#112D4E`.
The [design system](DESIGN_SYSTEM.md) documents the approved foundation.
Directions A–C and their wireframes are retained as exploration history and
use bracketed labels in place of linguistic content.

## Approved Template D refinement

After reviewing the M4-03 desktop and mobile screenshots, the owner approved
M4-03A to bring the working interface closer to the modern community language
platform. A compact masthead leads into one centered navy hero with the bilingual
search form built in. The Color Hunt palette stays exact. A light segmented
direction control and solid blue Search action establish the interaction
hierarchy. Below the hero, **Built for everyone.** groups the bilingual
dictionary, open dataset, and community project. Results remain a quiet
single-column reading area. The [design system](DESIGN_SYSTEM.md) defines the
approved composition and review checks. The refinement awaits visual approval.

## Homepage before M4-01

Chromium inspection of the [live homepage](https://samm24tt.github.io/openfalam/)
at 1440 × 900 and 320 × 640 confirmed that the wordmark, subtitle, mission and
development notice fit without horizontal overflow. The system-font
layout centers this content vertically, with the desktop heading starting at
319 px from the top. The browser loaded the stylesheet under `/openfalam/` and
made no external font or dictionary requests. At that checkpoint, the landing
page had no search controls.

## A. Editorial dictionary

**Concept and type.** A quiet reference page with a compact masthead, restrained
rules between entries, and a single reading column. Use Georgia with a system
serif fallback for the masthead and headwords, and system sans for body text,
definitions and controls. Paper `#F7F5EF`, ink `#242522`, secondary text
`#555951`, spruce accent `#21594A`, and rust error `#824630`.

**Homepage and search.** Put the subtitle and the search form immediately below
the masthead, followed by a brief project note and About, Contribute and Dataset
links. Label the query field and use a native radio group with full direction
labels. The desktop field and Search button share a row. At 320 px the form,
directions and action wrap or stack in reading order.

**Results and examples.** Show ranked entries as a typographic list beneath a
result summary, with a linked headword and a short sense preview. A full entry
has an ordered list of senses, each with a plain-text part of speech and English
definition. Place verified bilingual examples immediately below the associated
sense, with Falam above English and both languages labeled. Keep homographs on
separate rows and let long content wrap. The desktop reading column stays at a
comfortable line length. Mobile uses the same content order.

**States and trade-offs.** Put the loading message, inline error and Retry,
empty-dataset notice and no-match guidance immediately below the form. This is
the simplest layout to read and tab through, and it adds no font requests or
second results pane. It shows less at a glance than B when comparing headwords.
The chosen serif fallback needs a glyph check with verified text before release.

```text
Desktop                              Mobile
OpenFalam            About · Dataset OpenFalam
Falam–English Dictionary             Falam–English Dictionary
Direction  (•) Falam to English       Direction
           ( ) English to Falam       (•) Falam to English
Query  [_________________] [Search]  ( ) English to Falam
[Result count or status]             Query [_____________]
──────────────────────────────────   [Search]
[Headword link]                      [Result count or status]
1. [Part of speech] [Definition]     [Headword link]
   [Falam example]                   1. [Part of speech]
   [English example]                    [Definition]
                                        [Falam and English lines]
```

## B. Modern utility

**Concept and type.** A compact lookup workspace. Use a system sans stack and
medium weights to align navigation, form and results. Cool canvas `#F6F8FA`,
ink `#17212D`, secondary text `#46566B`, cobalt accent `#174EA6`, and amber
error `#8A4800`.

**Homepage and search.** Open with a compact brand row and full-width lookup
bar. A labeled native select provides Falam to English and English to Falam
options. On desktop, a result column and adjacent selected-entry preview share
the available width, with a clear full-entry link. On mobile, the select and
query stack above a single results list. The headword link opens entry detail.
Keep the short project note and supporting links below the search area.

**Results and examples.** Results show the headword and short relevant sense
text. The preview identifies the selected headword with a heading and shows
parts of speech and numbered definitions. Verified example pairs can sit side
by side in the preview when both columns fit. Stack the labeled Falam and
English lines in long examples or narrow layouts. Preserve a predictable tab
order across the search controls, results, and preview. Selection must be
readable without color and usable from a keyboard.

**States and trade-offs.** Reserve an area below the lookup bar for loading,
error with Retry, empty-dataset and no-match notices. Clear the detail preview
when there is no selected result. The split view helps repeated comparison but
adds selection state, responsive layout complexity, and more rendered content.
Render one preview at a time and share the loaded index with the lookup form.

```text
Desktop                                 Mobile
OpenFalam                   About       OpenFalam
Direction [Falam to English v]          Direction [Falam to English v]
Query [____________________] [Search]   Query [____________] [Search]
[Result count or status]                [Result count or status]
Results             Selected entry      [Headword link] [Sense preview]
[Headword link]     [Part of speech]    [Headword link] [Sense preview]
[Headword link]     1. [Definition]     Entry detail opens separately
                    [Example pair]
                    [Full entry link]
```

## C. Linguistic heritage

**Concept and type.** A language archive with a slender colored masthead and
extra breathing room for bilingual examples. Georgia with a system serif
fallback marks the headword and Falam example line. System sans supports
controls and English text. Linen `#FAF5EE`, ink `#302521`, secondary text
`#635148`, burgundy accent `#752E40`, and focus teal `#225D56`.

**Homepage and search.** Pair the wordmark with one sentence about the project.
Keep the form in the first screen and present the two directions as labeled
native radios with a visible checked state. A short project context and
contribution section sits in a secondary desktop column below the form plane,
then drops below the results on mobile. Keep keyboard and visual order aligned.

**Results and examples.** Give each headword a generous line with compact
part-of-speech labels and numbered senses below or on the full-entry page.
Use a simple inset block with the Falam line followed by its English translation
for each verified example. Where verified attribution or usage information is
appropriate for display, keep it subordinate to the entry. Mobile keeps one
reading column and labels each language explicitly.

**States and trade-offs.** Use a plain text notice near the form for loading,
error and Retry, empty dataset, and no match. The empty-dataset notice can link
to the contribution guide when available. This direction foregrounds the
preservation mission and examples. Extra contextual text can slow navigation
to definitions. A restrained color band and local fonts keep it lightweight
without introducing heritage imagery, font downloads or motion.

```text
Desktop                                 Mobile
OpenFalam · Falam–English Dictionary    OpenFalam
[One-line project mission]              [One-line project mission]
Direction (•) Falam to English          Direction (•) Falam to English
          ( ) English to Falam                    ( ) English to Falam
Query [____________________] [Search]   Query [_____________]
[Result count or status]                [Search]
[Headword link]       About the project [Result count or status]
1. [Part of speech]   Contribution link [Headword link]
   [Definition]                         [Sense and example lines]
   │ [Falam example]                    About and Contribute
   │ [English example]
```

## Shared acceptance and M4 handoff

The [requirements](REQUIREMENTS.md), [approved routes](ARCHITECTURE.md#routes)
and [browser API contract](DICTIONARY_SEARCH.md#browser-integration) apply to
each direction. A search form leads to the search view, where the query and
direction can be represented in the URL. Load the public snapshot on demand,
reuse one dictionary service, and preserve the returned order and stable IDs.
Use the original records for display. Show matched senses in English-to-Falam
previews. A full entry shows all senses regardless of direction. When a sense
has no example, leave the example out.

| State               | Behavior                                                                                              |
| ------------------- | ----------------------------------------------------------------------------------------------------- |
| Blank query         | Explain what to enter and leave the search field ready to use.                                        |
| Loading             | Announce the update politely and keep the search context visible.                                     |
| Load error          | Say the dictionary could not load. Offer Retry and retain the query and direction.                    |
| Valid empty dataset | Say there are no verified entries yet. Keep the contribution route discoverable when available.       |
| No match            | Say no entries matched. Leave the query editable and offer a shorter search or a different direction. |

Target [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/). Use native labeled
controls, meaningful headings and links, clear keyboard focus, comfortable touch
targets, and status announcements without unexpected focus changes. Mark
languages with `lang="cfm"` and `lang="en"` where appropriate and verify how
real content reads with screen readers. Allow zoom and wrapping, with no
horizontal overflow at 320 px. Proposed text, accent and error color pairings
against their own canvas range from 6.56:1 to 15.27:1. Verify focus, borders,
interaction states, forced colors, zoom and assistive-technology behavior in
the implementation. The wireframes do not establish conformance.

Use the existing Next.js and Tailwind setup with local system fonts and no
decorative media. Measure download, parsing, construction of the initial index,
search computation and rendering separately. The release gate remains
100 ms p95 for search computation on the verified MVP dataset.
