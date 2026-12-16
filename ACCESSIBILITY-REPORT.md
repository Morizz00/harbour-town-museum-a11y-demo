# Accessibility testing report: Harbour Town Museum demo site

**Date of this test run:** 2026-12-16

> **This is our own testing. It is not a third-party audit.** Nobody outside our team has examined or certified this site. Automated tools and scripts find only part of the problems that real people meet. We have not yet tested with screen readers or with disabled users (see “Not yet tested by a person”). We therefore do **not** claim that this site is compliant with WCAG 2.2 AA. We built it to that target and ran the checks below.

## Summary

- 20 pages were tested. Harbour Town Museum is a made-up museum, and every item, event and address on it is invented.
- Automated checks (axe-core, pa11y, Lighthouse) report **0 violations / 0 errors** on every page in the final run. axe-core reported no “needs review” items.
- Scripted keyboard tests passed on every page at 1280 px and 375 px, and on the collection search, the filters and all three forms.
- Reflow, enlarged-text and text-spacing checks passed on every page.
- Every colour pair in the stylesheet passed the contrast check (27 pairs and 12 illustrations).
- We found and fixed 4 real defects in the site during testing, and corrected 1 false alarm in our own test script. They are listed below.
- Playwright result counts for the final run: 245 passed, 0 failed, 0 skipped.

## Tools and versions

| Tool | Version | Used for |
|---|---|---|
| axe-core | 4.14.1 | Automated rules, tags wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa and best-practice |
| @axe-core/playwright | 4.14.1 | Running axe-core in the browser |
| Playwright Test | 1.66.0 | Keyboard, structure, target-size, zoom and reflow scripts |
| Chromium (Playwright build) | 160.0.8195.19 | The only browser used |
| pa11y | 9.1.1 | HTML_CodeSniffer and axe runners, standard WCAG2AA |
| Lighthouse | 12.8.2 | Accessibility category |
| Node.js | v22.12.0 | Running the scripts |
| contrast script | scripts/contrast.mjs (ours) | WCAG relative-luminance contrast ratios |

Only Chromium was used. We have not tested in Firefox, Safari or on real phones.

## Pages tested and results per page

Each page was tested at 1280 px and 375 px wide. “Reached” means how many of the page’s links and controls were reached by pressing Tab (1280 px · 375 px). “Reflow” covers 200% zoom (640 px viewport), 320 px, 200% text size at 1280 px and 320 px, and the WCAG text-spacing overrides.

| Page | axe 1280 | axe 375 | pa11y errors (1280 / 375) | Lighthouse accessibility | Keyboard: reached | Reflow & spacing |
|---|---|---|---|---|---|---|
| index.html | pass | pass | 0 / 0 | 100 | 17/17 · 17/17 | pass |
| visit.html | pass | pass | 0 / 0 | 100 | 13/13 · 13/13 | pass |
| events.html | pass | pass | 0 / 0 | 100 | 18/18 · 18/18 | pass |
| collection.html | pass | pass | 0 / 0 | 100 | 31/31 · 31/31 | pass |
| collection/ships-bell.html | pass | pass | 0 / 0 | 100 | 16/16 · 16/16 | pass |
| collection/net-float.html | pass | pass | 0 / 0 | 100 | 16/16 · 16/16 | pass |
| collection/harbour-photo.html | pass | pass | 0 / 0 | 100 | 16/16 · 16/16 | pass |
| collection/lantern.html | pass | pass | 0 / 0 | 100 | 16/16 · 16/16 | pass |
| collection/fisher-jumper.html | pass | pass | 0 / 0 | 100 | 16/16 · 16/16 | pass |
| collection/tide-ledger.html | pass | pass | 0 / 0 | 100 | 16/16 · 16/16 | pass |
| collection/ferry-ticket.html | pass | pass | 0 / 0 | 100 | 16/16 · 16/16 | pass |
| collection/lifeboat-poster.html | pass | pass | 0 / 0 | 100 | 16/16 · 16/16 | pass |
| collection/brass-compass.html | pass | pass | 0 / 0 | 100 | 16/16 · 16/16 | pass |
| collection/millstone.html | pass | pass | 0 / 0 | 100 | 16/16 · 16/16 | pass |
| collection/painted-tile.html | pass | pass | 0 / 0 | 100 | 16/16 · 16/16 | pass |
| collection/rope-tools.html | pass | pass | 0 / 0 | 100 | 16/16 · 16/16 | pass |
| volunteer.html | pass | pass | 0 / 0 | 100 | 21/21 · 21/21 | pass |
| contact.html | pass | pass | 0 / 0 | 100 | 16/16 · 16/16 | pass |
| accessibility-statement.html | pass | pass | 0 / 0 | 100 | 13/13 · 13/13 | pass |
| accessibility-report.html | pass | pass | 0 / 0 | 100 | 12/12 · 12/12 | pass |

Raw tool output is kept in the `test-output/` folder of the repository.

## Colour contrast

Run with `npm run test:contrast`. Thresholds: 4.5:1 for text, 3:1 for interface parts and focus outlines. The script also fails if any colour is written outside the `:root` block, so a pair cannot slip past it. Colours inside the two SVG sketches on the Home and Visit pages (the banner and the map) are not covered by it.

| Ratio | Needed | Result | Colour pair and use |
|---|---|---|---|
| 17.12:1 | 4.5:1 | pass | --ink #1a1a1a on --bg #fffdf8: Body text on page |
| 14.76:1 | 4.5:1 | pass | --ink #1a1a1a on --panel #f1ece0: Text on cards and form panels |
| 17.4:1 | 4.5:1 | pass | --ink #1a1a1a on --btn-2-bg #ffffff: Text typed into inputs |
| 8.72:1 | 4.5:1 | pass | --muted #4a4a4a on --bg #fffdf8: Hints and captions on page |
| 7.52:1 | 4.5:1 | pass | --muted #4a4a4a on --panel #f1ece0: Hints, captions and “(optional)” on panels |
| 8.64:1 | 4.5:1 | pass | --link #0b4a8f on --bg #fffdf8: Links on page |
| 7.45:1 | 4.5:1 | pass | --link #0b4a8f on --panel #f1ece0: Links on cards |
| 9.74:1 | 4.5:1 | pass | --link-visited #5b2a86 on --bg #fffdf8: Visited links on page |
| 8.4:1 | 4.5:1 | pass | --link-visited #5b2a86 on --panel #f1ece0: Visited links on cards |
| 11.76:1 | 4.5:1 | pass | --on-navy #ffffff on --navy #123a5c: Header, footer, skip link and primary button text |
| 11.76:1 | 4.5:1 | pass | --navy #123a5c on --btn-2-bg #ffffff: Secondary button text |
| 7.63:1 | 4.5:1 | pass | --error #a4161a on --bg #fffdf8: Error text on page |
| 6.58:1 | 4.5:1 | pass | --error #a4161a on --panel #f1ece0: Error text inside forms |
| 6.79:1 | 4.5:1 | pass | --error #a4161a on --error-bg #fdecec: Error summary text |
| 7:1 | 4.5:1 | pass | --success #1b5e20 on --success-bg #e8f5e9: Success message text |
| 5.24:1 | 3:1 | pass | --border #6b6b6b on --bg #fffdf8: Image and table borders on page (non-text UI) |
| 4.52:1 | 3:1 | pass | --border #6b6b6b on --panel #f1ece0: Input and select borders on panels (non-text UI) |
| 5.33:1 | 3:1 | pass | --border #6b6b6b on --btn-2-bg #ffffff: Input border against the white input fill (non-text UI) |
| 6.58:1 | 3:1 | pass | --error #a4161a on --panel #f1ece0: Invalid field border on panels (non-text UI) |
| 6.79:1 | 3:1 | pass | --error #a4161a on --error-bg #fdecec: Error summary border (non-text UI) |
| 7:1 | 3:1 | pass | --success #1b5e20 on --success-bg #e8f5e9: Success border (non-text UI) |
| 10.43:1 | 3:1 | pass | --focus #0033a0 on --bg #fffdf8: Focus outline on page |
| 8.99:1 | 3:1 | pass | --focus #0033a0 on --panel #f1ece0: Focus outline on panels and cards |
| 10.6:1 | 3:1 | pass | --focus #0033a0 on --btn-2-bg #ffffff: Focus outline against white |
| 8.81:1 | 3:1 | pass | --focus-on-dark #ffdd57 on --navy #123a5c: Focus outline in header, footer and skip link |
| 11.57:1 | 3:1 | pass | --navy #123a5c on --bg #fffdf8: Primary button edge against page (non-text UI) |
| 9.98:1 | 3:1 | pass | --navy #123a5c on --panel #f1ece0: Primary button edge against panel (non-text UI) |

Collection illustrations (main shape against its background, needed 3:1): ships-bell 5.87, net-float 5.15, harbour-photo 7.29, lantern 5.6, fisher-jumper 10.32, tide-ledger 8.55, ferry-ticket 6.73, lifeboat-poster 5.99, brass-compass 5.94, millstone 7.88, painted-tile 8.02, rope-tools 8.15.

## Keyboard test: what it does

For every page the script presses Tab through the whole page. At each stop it checks that: the focus outline is at least 2 px wide and at least 3:1 against what is behind it; the control is on screen; nothing else covers it (2.4.11); and it ends by returning to the browser or looping, so there is no trap. It also checks that every visible link and control on the page was reached. Then it tests, with the keyboard only: keyword search, the type, place and year filters, clearing, the no-results message, opening an item, and all three forms (empty submit shows the error summary and inline errors, the summary link moves focus to the field, valid fill and submit). It also checks that name and email entered in one form are filled in on another form in the same visit (3.3.7).

Other scripted checks on every page: one h1, headings in order, header, nav, main and footer landmarks, skip link, language set, unique page titles, alt attribute on every image, no media that plays automatically, no vague link text, no control smaller than 24 × 24 CSS px except links inside a line of text (2.5.8), no drag-only controls (2.5.7).

## Zoom and reflow: how it was tested, and the limits

Playwright cannot press the browser’s zoom keys. We therefore emulated: a 640 px wide viewport (equal to a 1280 px window at 200% zoom), a 320 px wide viewport (equal to 400% zoom), the root text size set to 200%, and the WCAG 1.4.12 text-spacing values. Each run checks for sideways scrolling, elements sticking out past the screen and clipped text. Screenshots are in `test-output/screenshots/`. These are emulations. A person should also try real browser zoom.

## Issues found and how they were fixed

| # | Found by | Where | Issue | Fix |
|---|---|---|---|---|
| 1 | Zoom and reflow check (Playwright, 320 px and text-spacing runs) | All 12 collection item pages | The item picture was wider than the screen at 320 px width, so the page scrolled sideways (breaks 1.4.10 Reflow). A more specific CSS rule set a fixed maximum width and overrode the general rule that keeps images inside the page. | Changed the rule to max-width: min(100%, 28rem). Re-ran the zoom suite: no sideways scroll on any page. |
| 2 | Zoom and reflow check (Playwright, text enlarged to 200% at 320 px) | Visit page, opening-times table | With text enlarged to 200% on a 320 px screen the table was 394 px wide, so the page scrolled sideways. | Reduced table cell padding and allowed long words to wrap inside cells (overflow-wrap: anywhere). Re-ran: the table now fits. |
| 3 | pa11y (it bundles axe-core 4.11) | Events page, booking enquiry section | The section pointed at a heading id that did not exist (aria-labelledby="enq-title"). pa11y reported aria-prohibited-attr and aria-valid-attr-value. Our own axe-core 4.14.1 run did not flag it, which is why we run more than one tool. | Removed the unneeded attribute. The form inside already has its own accessible name. Re-ran pa11y: 0 errors. |
| 4 | Our own keyboard test | The test script, not the site | The first version of the focus-contrast check measured the focus outline against the control’s own fill (for example the navy Search button, or the skip link) and so reported 1.11:1 and 1.31:1. The outline is drawn 2 px outside the control, so that was the wrong comparison. This was a false alarm in our test, not a site defect. | Changed the script to sample the colour actually behind the outline. The measured contrast is now real (the lowest value is listed in the keyboard section). We list this so you can see the test was corrected, not that a failure was hidden. |
| 5 | axe-core, pa11y, Lighthouse and the target-size script, once the report was published as a page | Accessibility testing report page | The TODO list in the report was written as Markdown task-list checkboxes. They became three unlabelled, 13 × 13 px checkbox inputs. axe-core reported a critical “label” violation, pa11y reported 9 errors per width, Lighthouse scored the page 95, and the target-size test failed. Earlier runs had passed only because the page was still a placeholder. | Replaced the checkboxes with a plain bulleted list that starts with “TODO (not done)”. Re-ran the full suite. |

## How to re-run everything

```
npm install
npx playwright install chromium
npm run verify
```

Or one at a time: `npm run build`, `npm run test:contrast`, `npm run test:pw` (axe, structure, keyboard, zoom), `npm run test:pa11y`, `npm run test:lighthouse`.

## Not yet tested by a person

Nobody has done these checks. They are **TODO for a human** and must not be described as done.

- **TODO (not done):** NVDA on Windows: test every page, the collection search and filters, and the three forms, including how the error summary and live messages are read out.
- **TODO (not done):** VoiceOver on iPhone (Safari): test the same, including touch targets and the 375 px layout.
- **TODO (not done):** A check by a disabled user (for example someone who uses a screen reader, magnification, voice control or switch access every day), with a short written note of what they found.

Also not done: testing in Firefox and Safari, testing with real browser zoom, voice-control testing, and a review of the plain-language quality of the content.

## What this report does not say

It does not say the site is “compliant”, “conformant” or “audited”. It says what we ran and what those tools reported.
