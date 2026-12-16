const { test, expect } = require('@playwright/test');
const { pages } = require('./pages.cjs');
const titles = new Map();
for (const file of pages) {
  test(`structure ${file}`, async ({ page }) => {
    await page.goto('/' + file);
    expect(await page.locator('html').getAttribute('lang')).toBe('en-GB');
    expect(await page.locator('h1').count(), 'exactly one h1').toBe(1);
    const levels = await page.$$eval('h1,h2,h3,h4,h5,h6', hs => hs.map(h => +h.tagName[1]));
    expect(levels[0]).toBe(1);
    for (let i = 1; i < levels.length; i++) expect(levels[i] - levels[i - 1], `heading jump at index ${i}: ${levels}`).toBeLessThanOrEqual(1);
    for (const l of ['header', 'nav', 'main', 'footer']) expect(await page.locator(l).count(), l).toBeGreaterThan(0);
    expect(await page.locator('main').count()).toBe(1);
    expect(await page.locator('a.skip-link[href="#main"]').count()).toBe(1);
    const title = await page.title(); expect(title.length).toBeGreaterThan(5);
    expect(titles.has(title) && titles.get(title) !== file ? `duplicate title ${title}` : '').toBe(''); titles.set(title, file);
    const imgs = await page.$$eval('img', is => is.map(i => i.hasAttribute('alt') ? i.getAttribute('alt') : null)); expect(imgs.includes(null), 'img without alt attribute').toBe(false);
    const html = await page.content();
    expect(/<video|<audio|autoplay|<marquee|<blink/i.test(html), 'no media/autoplay').toBe(false);
    // link text should not be vague
    const links = await page.$$eval('a', as => as.map(a => a.textContent.trim().toLowerCase()));
    for (const l of links) expect(['click here', 'here', 'read more', 'more', 'link']).not.toContain(l);
  });
  test(`target size >=24px and no drag-only ${file}`, async ({ page }) => {
    for (const w of [1280, 375]) {
      await page.setViewportSize({ width: w, height: 800 });
      await page.goto('/' + file);
      const small = await page.$$eval('a[href],button,input,select,textarea,summary', els => els.filter(e => { const r = e.getBoundingClientRect(); if (!r.width || !r.height || e.hidden || getComputedStyle(e).visibility === 'hidden') return false; const inline = e.tagName === 'A' && getComputedStyle(e).display === 'inline'; return !inline && (r.width < 24 || r.height < 24) && e.type !== 'hidden'; }).map(e => `${e.tagName}#${e.id}.${e.className} ${Math.round(e.getBoundingClientRect().width)}x${Math.round(e.getBoundingClientRect().height)}`));
      expect(small, `controls smaller than 24x24 at ${w}px`).toEqual([]);
    }
    expect(await page.locator('[draggable="true"]').count()).toBe(0);
  });
}
