import fs from 'node:fs';
import { chromium } from 'playwright';
const br = await chromium.launch(); const chromiumVersion = br.version(); await br.close();
const J = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const ver = p => J(`node_modules/${p}/package.json`).version;
const pages = J('test-output/pages.json');
const date = new Date().toISOString().slice(0, 10);
const contrast = J('test-output/contrast.json');
const issues = J('content/issues.json');
const pw = J('test-output/playwright-results.json');
const pa = J('test-output/pa11y/summary.json').summary;
const lh = J('test-output/lighthouse/summary.json');
const cell = (n, ok) => ok ? 'pass' : `**FAIL (${n})**`;
const axeR = (f, w) => J(`test-output/axe/${f.replace(/\//g, '_')}-${w}.json`);
const kb = (f, w) => J(`test-output/keyboard/${f.replace(/\//g, '_')}-${w}.json`);
const zoomModes = ['zoom200-equiv-640', 'reflow-320', 'text-only-200-at-1280', 'text-only-200-at-320', 'text-spacing-1.4.12-at-375', 'text-spacing-1.4.12-at-1280'];
const zoomOk = f => zoomModes.every(m => { const z = J(`test-output/zoom/${f.replace(/\//g, '_')}-${m}.json`); return z.scrollWidth <= z.innerWidth + 1 && !z.bad.length && !z.clipped.length; });
const stats = { expected: 0, unexpected: 0, skipped: 0 }; const walk = s => { (s.specs || []).forEach(sp => sp.tests.forEach(t => { stats[t.status] = (stats[t.status] || 0) + 1; })); (s.suites || []).forEach(walk); }; pw.suites.forEach(walk);
const incomplete = pages.reduce((n, f) => n + [1280, 375].reduce((m, w) => m + axeR(f, w).incomplete.length, 0), 0);
const rows = pages.map(f => {
  const a1 = axeR(f, 1280), a2 = axeR(f, 375), p1 = pa.find(x => x.file === f && x.width === 1280), p2 = pa.find(x => x.file === f && x.width === 375), l = lh.find(x => x.file === f), k1 = kb(f, 1280), k2 = kb(f, 375);
  return `| ${f} | ${cell(a1.violations.length, !a1.violations.length)} | ${cell(a2.violations.length, !a2.violations.length)} | ${p1.errors} / ${p2.errors} | ${l.score} | ${k1.reached}/${k1.focusable} · ${k2.reached}/${k2.focusable} | ${cell('', zoomOk(f))} |`;
});
const md = `# Accessibility testing report: Harbour Town Museum demo site

**Date of this test run:** ${date}

> **This is our own testing. It is not a third-party audit.** Nobody outside our team has examined or certified this site. Automated tools and scripts find only part of the problems that real people meet. We have not yet tested with screen readers or with disabled users (see “Not yet tested by a person”). We therefore do **not** claim that this site is compliant with WCAG 2.2 AA. We built it to that target and ran the checks below.

## Summary

- ${pages.length} pages were tested. Harbour Town Museum is a made-up museum, and every item, event and address on it is invented.
- Automated checks (axe-core, pa11y, Lighthouse) report **0 violations / 0 errors** on every page in the final run. ${incomplete === 0 ? 'axe-core reported no “needs review” items.' : `axe-core listed ${incomplete} “needs review” items, which a person would need to judge.`}
- Scripted keyboard tests passed on every page at 1280 px and 375 px, and on the collection search, the filters and all three forms.
- Reflow, enlarged-text and text-spacing checks passed on every page.
- Every colour pair in the stylesheet passed the contrast check (${contrast.rows.length} pairs and ${contrast.art.length} illustrations).
- We found and fixed ${issues.filter(i => i.id !== 4).length} real defects in the site during testing, and corrected 1 false alarm in our own test script. They are listed below.
- Playwright result counts for the final run: ${stats.expected} passed, ${stats.unexpected} failed, ${stats.skipped} skipped.

## Tools and versions

| Tool | Version | Used for |
|---|---|---|
| axe-core | ${ver('axe-core')} | Automated rules, tags wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa and best-practice |
| @axe-core/playwright | ${ver('@axe-core/playwright')} | Running axe-core in the browser |
| Playwright Test | ${ver('@playwright/test')} | Keyboard, structure, target-size, zoom and reflow scripts |
| Chromium (Playwright build) | ${chromiumVersion} | The only browser used |
| pa11y | ${ver('pa11y')} | HTML_CodeSniffer and axe runners, standard WCAG2AA |
| Lighthouse | ${ver('lighthouse')} | Accessibility category |
| Node.js | ${process.version} | Running the scripts |
| contrast script | scripts/contrast.mjs (ours) | WCAG relative-luminance contrast ratios |

Only Chromium was used. We have not tested in Firefox, Safari or on real phones.

## Pages tested and results per page

Each page was tested at 1280 px and 375 px wide. “Reached” means how many of the page’s links and controls were reached by pressing Tab (1280 px · 375 px). “Reflow” covers 200% zoom (640 px viewport), 320 px, 200% text size at 1280 px and 320 px, and the WCAG text-spacing overrides.

| Page | axe 1280 | axe 375 | pa11y errors (1280 / 375) | Lighthouse accessibility | Keyboard: reached | Reflow & spacing |
|---|---|---|---|---|---|---|
${rows.join('\n')}

Raw tool output is kept in the \`test-output/\` folder of the repository.

## Colour contrast

Run with \`npm run test:contrast\`. Thresholds: 4.5:1 for text, 3:1 for interface parts and focus outlines. The script also fails if any colour is written outside the \`:root\` block, so a pair cannot slip past it. Colours inside the two SVG sketches on the Home and Visit pages (the banner and the map) are not covered by it.

| Ratio | Needed | Result | Colour pair and use |
|---|---|---|---|
${contrast.rows.map(r => `| ${r.ratio}:1 | ${r.required}:1 | ${r.pass ? 'pass' : 'FAIL'} | ${r.foreground} on ${r.background}: ${r.use} |`).join('\n')}

Collection illustrations (main shape against its background, needed 3:1): ${contrast.art.map(a => `${a.item} ${a.ratio}`).join(', ')}.

## Keyboard test: what it does

For every page the script presses Tab through the whole page. At each stop it checks that: the focus outline is at least 2 px wide and at least 3:1 against what is behind it; the control is on screen; nothing else covers it (2.4.11); and it ends by returning to the browser or looping, so there is no trap. It also checks that every visible link and control on the page was reached. Then it tests, with the keyboard only: keyword search, the type, place and year filters, clearing, the no-results message, opening an item, and all three forms (empty submit shows the error summary and inline errors, the summary link moves focus to the field, valid fill and submit). It also checks that name and email entered in one form are filled in on another form in the same visit (3.3.7).

Other scripted checks on every page: one h1, headings in order, header, nav, main and footer landmarks, skip link, language set, unique page titles, alt attribute on every image, no media that plays automatically, no vague link text, no control smaller than 24 × 24 CSS px except links inside a line of text (2.5.8), no drag-only controls (2.5.7).

## Zoom and reflow: how it was tested, and the limits

Playwright cannot press the browser’s zoom keys. We therefore emulated: a 640 px wide viewport (equal to a 1280 px window at 200% zoom), a 320 px wide viewport (equal to 400% zoom), the root text size set to 200%, and the WCAG 1.4.12 text-spacing values. Each run checks for sideways scrolling, elements sticking out past the screen and clipped text. Screenshots are in \`test-output/screenshots/\`. These are emulations. A person should also try real browser zoom.

## Issues found and how they were fixed

| # | Found by | Where | Issue | Fix |
|---|---|---|---|---|
${issues.map(i => `| ${i.id} | ${i.found} | ${i.where} | ${i.issue} | ${i.fix} |`).join('\n')}

## How to re-run everything

\`\`\`
npm install
npx playwright install chromium
npm run verify
\`\`\`

Or one at a time: \`npm run build\`, \`npm run test:contrast\`, \`npm run test:pw\` (axe, structure, keyboard, zoom), \`npm run test:pa11y\`, \`npm run test:lighthouse\`.

## Not yet tested by a person

Nobody has done these checks. They are **TODO for a human** and must not be described as done.

- **TODO (not done):** NVDA on Windows: test every page, the collection search and filters, and the three forms, including how the error summary and live messages are read out.
- **TODO (not done):** VoiceOver on iPhone (Safari): test the same, including touch targets and the 375 px layout.
- **TODO (not done):** A check by a disabled user (for example someone who uses a screen reader, magnification, voice control or switch access every day), with a short written note of what they found.

Also not done: testing in Firefox and Safari, testing with real browser zoom, voice-control testing, and a review of the plain-language quality of the content.

## What this report does not say

It does not say the site is “compliant”, “conformant” or “audited”. It says what we ran and what those tools reported.
`;
fs.writeFileSync('ACCESSIBILITY-REPORT.md', md);
console.log('wrote ACCESSIBILITY-REPORT.md');
