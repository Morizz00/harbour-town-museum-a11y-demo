const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const fs = require('fs');
const { pages } = require('./pages.cjs');
fs.mkdirSync('test-output/axe', { recursive: true });
const sizes = [{ w: 1280, h: 800 }, { w: 375, h: 667 }];
for (const file of pages) for (const s of sizes) {
  test(`axe ${file} @${s.w}`, async ({ page }) => {
    await page.setViewportSize({ width: s.w, height: s.h });
    await page.goto('/' + file);
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
    fs.writeFileSync(`test-output/axe/${file.replace(/\//g, '_')}-${s.w}.json`, JSON.stringify({ file, width: s.w, axe: r.testEngine.version, violations: r.violations.map(v => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.map(n => n.target.join(' ')) })), passes: r.passes.length, incomplete: r.incomplete.map(i => ({ id: i.id, nodes: i.nodes.length })) }, null, 1));
    expect(r.violations, JSON.stringify(r.violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => n.target) })), null, 1)).toEqual([]);
  });
}
