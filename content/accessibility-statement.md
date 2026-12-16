This is the accessibility statement for the Harbour Town Museum demonstration website. Harbour Town Museum is a made-up organisation. The site was built to show accessible web design and to be linked as an example of our work.

## Our aim

We built this site to meet the Web Content Accessibility Guidelines (WCAG) 2.2 at level AA. **We aim to meet that standard. We do not claim that we have met it in full.** A claim of conformance would need testing by people as well as tools, and that has not finished.

## What has been checked, and by whom

All checking so far was done by us, with software. **This is our own testing. It is not a third-party audit and no outside body has certified this site.**

- Automated checks with axe-core, pa11y and Lighthouse on every page.
- A scripted keyboard test with Playwright on every page, including the collection search, the filters and all three forms.
- Emulated zoom and reflow checks at 200% and at 320 CSS pixels wide, with screenshots.
- A script that checks every colour pair in our stylesheet against the WCAG contrast ratios.

Automated tools find only some problems. Passing them does not mean the site is free of barriers.

## What has not been checked by a person

These checks are still to do. We list them so you know where the gaps are:

- Testing with the NVDA screen reader on Windows.
- Testing with VoiceOver on iPhone.
- Testing by disabled people who use assistive technology every day.

The full list, and the results of what we did run, are in the [accessibility testing report](accessibility-report.html).

## What we built in

- A skip link, one main heading per page, a logical heading order and landmark regions.
- Text and interface colours chosen for strong contrast, with a visible focus outline on every control.
- Everything works with a keyboard. Nothing needs dragging or a mouse. Buttons and links have a large target.
- The layout reflows at narrow widths and when text is enlarged. Animation is not used.
- Forms have visible labels and instructions. Errors are written in words next to the field and in a summary at the top. Name and email are remembered for your visit, so you do not need to type them twice.
- There is no sign-in and no puzzle or memory test.

## Known limits

- The booking, volunteer and contact forms are demonstrations. They do not send anything.
- The images are simple drawings made for this site. They stand in for objects that do not exist.
- The map on the Visit page is a sketch with a text version of the directions, because the address is invented.
- Without JavaScript the collection search and form checks do not run.

## Tell us about a problem

The forms on this site are demonstrations and do not send anything. If you find a barrier, or need this information in another format, email [hello@cloveci.com](mailto:hello@cloveci.com).

## Date

This statement was written on 16 December 2026.
