const { test, expect } = require('@playwright/test');
const fs = require('fs');
const { pages } = require('./pages.cjs');
fs.mkdirSync('test-output/screenshots', { recursive: true }); fs.mkdirSync('test-output/zoom', { recursive: true });
const overflow = () => page_overflow;
const measure = () => {
  const de = document.documentElement; const bad = [];
  document.querySelectorAll('body *').forEach(e => { const r = e.getBoundingClientRect(); if (r.width && r.right > innerWidth + 1) { let p = e.parentElement, scrolls = false; while (p && p !== document.body) { const o = getComputedStyle(p).overflowX; if (o === 'auto' || o === 'scroll' || o === 'hidden') { scrolls = true; break; } p = p.parentElement; } if (!scrolls && getComputedStyle(e).position !== 'absolute') bad.push(e.tagName + '#' + e.id + '.' + e.className + ' right=' + Math.round(r.right)); } });
  return { scrollWidth: de.scrollWidth, innerWidth, bad: bad.slice(0, 5) };
};
const modes = [
  { name: 'zoom200-equiv-640', w: 640, h: 512, css: '' },
  { name: 'reflow-320', w: 320, h: 256, css: '' },
  { name: 'text-only-200-at-1280', w: 1280, h: 800, css: 'html{font-size:200% !important}' },
  { name: 'text-only-200-at-320', w: 320, h: 256, css: 'html{font-size:200% !important}' },
  { name: 'text-spacing-1.4.12-at-375', w: 375, h: 667, css: '*{line-height:1.5 !important;letter-spacing:.12em !important;word-spacing:.16em !important} p{margin-bottom:2em !important}' },
  { name: 'text-spacing-1.4.12-at-1280', w: 1280, h: 800, css: '*{line-height:1.5 !important;letter-spacing:.12em !important;word-spacing:.16em !important} p{margin-bottom:2em !important}' },
];
for (const file of pages) for (const m of modes) {
  test(`reflow ${file} ${m.name}`, async ({ page }) => {
    await page.setViewportSize({ width: m.w, height: m.h });
    await page.goto('/' + file);
    if (m.css) await page.addStyleTag({ content: m.css });
    const r = await page.evaluate(measure);
    const clipped = await page.evaluate(() => [...document.querySelectorAll('body *')].filter(e => { const cs = getComputedStyle(e); return (cs.overflow === 'hidden' || cs.overflowY === 'hidden') && e.scrollHeight > e.clientHeight + 1 && e.clientHeight > 0 && !['svg'].includes(e.tagName.toLowerCase()); }).map(e => e.tagName + '#' + e.id).slice(0, 5));
    const out = { file, mode: m.name, ...r, clipped };
    fs.writeFileSync(`test-output/zoom/${file.replace(/\//g, '_')}-${m.name}.json`, JSON.stringify(out, null, 1));
    if (['collection.html', 'events.html', 'index.html', 'visit.html', 'volunteer.html', 'accessibility-report.html', 'collection/ships-bell.html', 'contact.html', 'accessibility-statement.html'].includes(file) && !m.name.startsWith('text-spacing') ) await page.screenshot({ path: `test-output/screenshots/${file.replace(/\//g, '_').replace('.html', '')}-${m.name}.png`, fullPage: true });
    expect(r.scrollWidth, JSON.stringify(out)).toBeLessThanOrEqual(r.innerWidth + 1);
    expect(r.bad, JSON.stringify(out)).toEqual([]);
    expect(clipped, 'clipped text containers ' + JSON.stringify(out)).toEqual([]);
  });
}
