import { chromium } from 'playwright'; import AxeBuilder from '@axe-core/playwright'; import fs from 'node:fs';
const b = await chromium.launch(); let n = 0, v = 0;
for (const f of JSON.parse(fs.readFileSync('test-output/pages.json'))) for (const w of [1280, 375]) { const ctx = await b.newContext({ viewport: { width: w, height: 800 } }); const p = await ctx.newPage(); await p.goto('https://harbour-town-museum.vercel.app/' + f); const r = await new (AxeBuilder.default || AxeBuilder)({ page: p }).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze(); n++; v += r.violations.length; if (r.violations.length) console.log(f, w, r.violations.map(x => x.id)); await ctx.close(); }
console.log(`live axe: ${n} page-runs, ${v} violations`); await b.close();
