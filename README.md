# Harbour Town Museum: accessible demo site

A **fictional** museum website, built to WCAG 2.2 AA and tested by us. Nothing on it is real: the museum, items, events and address are invented.

**This is our own testing, not a third-party audit.** See [ACCESSIBILITY-REPORT.md](ACCESSIBILITY-REPORT.md) for what was run, what was found, and what still needs a person (NVDA, VoiceOver on iPhone, a disabled user).

## Structure
- `scripts/build.mjs` generates plain HTML into `public/` from `scripts/data.mjs` and `content/`. No framework, no UI library. About 100 lines of browser JavaScript (`public/js/site.js`).
- `public/` is what gets deployed (Vercel static, see `vercel.json`).

## Commands
```
npm install
npx playwright install chromium
npm run build            # regenerate public/
npm run test:contrast    # colour pair ratios
npm run test:pw          # axe at 1280/375, structure, keyboard, zoom/reflow, text spacing
npm run test:pa11y       # pa11y (axe + HTML_CodeSniffer), WCAG2AA, 1280/375
npm run test:lighthouse  # Lighthouse accessibility category
npm run report           # regenerate ACCESSIBILITY-REPORT.md from test-output/
npm run verify           # all of the above, in order
npm start                # serve public/ on http://localhost:4173
```
Tool output is written to `test-output/`.
