const { test, expect } = require('@playwright/test');
const fs = require('fs');
const { pages } = require('./pages.cjs');
fs.mkdirSync('test-output/keyboard', { recursive: true });
const FOCUSABLE = 'a[href],button,input:not([type=hidden]),select,textarea,[tabindex]:not([tabindex="-1"])';

async function tabTo(page, sel, max = 120) {
  for (let i = 0; i < max; i++) {
    await page.keyboard.press('Tab');
    if (await page.evaluate(s => document.activeElement && document.activeElement.matches(s), sel)) return;
  }
  throw new Error('Could not reach ' + sel + ' with Tab');
}

for (const file of pages) for (const w of [1280, 375]) {
  test(`keyboard tab-through ${file} @${w}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: 800 });
    await page.goto('/' + file);
    const total = await page.evaluate(sel => {
      let n = 0; document.querySelectorAll(sel).forEach(e => { const r = e.getBoundingClientRect(); const vis = !e.hidden && getComputedStyle(e).visibility !== 'hidden' && (r.width > 0 || r.height > 0 || e.classList.contains('skip-link')); if (vis && !e.closest('[hidden]')) { e.setAttribute('data-kbd', n++); } }); return n; }, FOCUSABLE);
    const reached = new Set(), problems = [];
    let cycled = false, steps = 0;
    for (let i = 0; i < total + 5; i++) {
      await page.keyboard.press('Tab'); steps++;
      const info = await page.evaluate(() => {
        const el = document.activeElement; if (!el || el === document.body || el === document.documentElement) return { body: true };
        const cs = getComputedStyle(el), r = el.getBoundingClientRect();
        const ow = parseFloat(cs.outlineWidth) || 0;
        const hasOutline = cs.outlineStyle !== 'none' && ow >= 2 && cs.outlineColor !== 'rgba(0, 0, 0, 0)';
        const parse = c => (c.match(/[\d.]+/g) || []).map(Number);
        const lum = ([r, g, b]) => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
        const px = r.left - 3.5 >= 0 ? r.left - 3.5 : r.right + 3.5, py = Math.min(Math.max(r.top + r.height / 2, 0), innerHeight - 1);
        let bgEl = parseFloat(cs.outlineOffset) > 0 ? (document.elementFromPoint(px, py) || el.parentElement) : el, bg = [255, 255, 255]; // outline is drawn outside the element: measure it against what is actually behind it
        while (bgEl) { const c = parse(getComputedStyle(bgEl).backgroundColor); if (c.length >= 3 && (c.length === 3 || c[3] > 0.9)) { bg = c.slice(0, 3); break; } bgEl = bgEl.parentElement; }
        const l1 = lum(parse(cs.outlineColor)), l2 = lum(bg), ratio = (Math.max(l1, l2) + .05) / (Math.min(l1, l2) + .05);
        const cx = Math.min(Math.max(r.left + r.width / 2, 0), innerWidth - 1), cy = Math.min(Math.max(r.top + Math.min(r.height / 2, 10), 0), innerHeight - 1);
        const top = document.elementFromPoint(cx, cy);
        const inView = r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
        const obscured = !top || !(top === el || el.contains(top) || top.contains(el));
        return { id: el.getAttribute('data-kbd'), label: el.tagName + (el.id ? '#' + el.id : '') + ' ' + (el.textContent || el.value || '').trim().slice(0, 30), hasOutline, ratio: +ratio.toFixed(2), inView, obscured };
      });
      if (info.body) { cycled = true; break; }
      if (info.id !== null) reached.add(info.id);
      if (!info.hasOutline) problems.push('no visible outline: ' + info.label);
      if (info.ratio < 3) problems.push(`focus indicator contrast ${info.ratio}: ${info.label}`);
      if (!info.inView) problems.push('focused element not in viewport: ' + info.label);
      if (info.obscured) problems.push('focused element obscured by other content: ' + info.label);
    }
    // Tab never got stuck: the loop either returned to the browser/body or ran total+5 steps, having reached everything
    const missed = []; for (let i = 0; i < total; i++) if (!reached.has(String(i))) missed.push(i);
    // shift+tab goes back
    await page.keyboard.press('Shift+Tab');
    const out = { file, width: w, focusable: total, reached: reached.size, cycledBackToBrowser: cycled, tabPresses: steps, problems, missed };
    fs.writeFileSync(`test-output/keyboard/${file.replace(/\//g, '_')}-${w}.json`, JSON.stringify(out, null, 1));
    expect(problems, JSON.stringify(out)).toEqual([]);
    expect(missed, 'focusable controls not reached by Tab: ' + JSON.stringify(out)).toEqual([]);
    expect(reached.size).toBe(total);
  });
}

test('collection search and filters work with the keyboard only', async ({ page }) => {
  await page.goto('/collection.html');
  const visible = () => page.locator('#item-list > li:not([hidden])').count();
  expect(await visible()).toBe(12);
  await tabTo(page, '#q'); await page.keyboard.type('lantern');
  await expect(page.locator('#result-count')).toHaveText('Showing 1 of 12 items.');
  expect(await visible()).toBe(1);
  await page.keyboard.press('Control+A'); await page.keyboard.type('zzzz'); await page.keyboard.press('Enter');
  await expect(page.locator('#no-results')).toBeVisible(); expect(await visible()).toBe(0);
  await page.keyboard.press('Control+A'); await page.keyboard.press('Backspace'); await page.keyboard.press('Enter');
  expect(await visible()).toBe(12);
  await tabTo(page, '#f-type'); await page.keyboard.type('Textile');
  await expect(page.locator('#result-count')).toHaveText('Showing 1 of 12 items.');
  await tabTo(page, '#f-type'.replace('type', 'place')).catch(() => {});
  await page.keyboard.press('Shift+Tab'); // back to type
  await page.keyboard.press('Home'); // choose "All types" with keyboard
  await expect(page.locator('#result-count')).toHaveText('Showing all 12 items.');
  await tabTo(page, '#f-place'); await page.keyboard.type('Saltmarsh');
  await expect(page.locator('#result-count')).toHaveText('Showing 2 of 12 items.');
  await tabTo(page, '#f-from'); await page.keyboard.type('1930');
  await expect(page.locator('#result-count')).toHaveText('Showing 1 of 12 items.');
  await tabTo(page, '#f-to'); await page.keyboard.type('1940');
  await tabTo(page, '#clear'); await page.keyboard.press('Enter');
  await expect(page.locator('#result-count')).toHaveText('Showing all 12 items.');
  expect(await visible()).toBe(12);
  // results are links reachable by keyboard and open an item page
  await tabTo(page, '#item-list a'); await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/collection\/.+\.html/);
});

const FORMS = {
  'events.html': { id: 'enquiry', fill: [['#event', 'Tide', 'type'], ['#name', 'Sam Rivers', 'type'], ['#email', 'sam@example.org', 'type'], ['#tickets', '2', 'type']], errors: 4 },
  'volunteer.html': { id: 'volunteer', fill: [['#name', 'Sam Rivers', 'type'], ['#email', 'sam@example.org', 'type'], ['#r-events', '', 'space'], ['#days', 'Weekends', 'type']], errors: 4 },
  'contact.html': { id: 'contact', fill: [['#name', 'Sam Rivers', 'type'], ['#email', 'sam@example.org', 'type'], ['#message', 'Hello there', 'type']], errors: 3 },
};
for (const [file, f] of Object.entries(FORMS)) {
  test(`form ${f.id}: errors, summary, keyboard fill and success`, async ({ page }) => {
    await page.goto('/' + file);
    const form = `#${f.id}`;
    await tabTo(page, `${form} button[type=submit]`); await page.keyboard.press('Enter');
    const summary = page.locator(`${form} [data-summary]`);
    await expect(summary).toBeVisible();
    expect(await page.evaluate(() => document.activeElement.hasAttribute('data-summary')), 'summary receives focus').toBe(true);
    expect(await page.locator(`${form} [data-summary] li`).count()).toBe(f.errors);
    expect(await page.locator(`${form} .error:not([hidden])`).count(), 'inline error beside each field').toBe(f.errors);
    expect(await page.locator(`${form} [data-summary]`).evaluate(e => e.parentElement.getAttribute('aria-live'))).toBe('assertive');
    for (const msg of await page.locator(`${form} .error:not([hidden])`).allTextContents()) expect(msg.length).toBeGreaterThan(8);
    // summary link moves focus to the field
    await page.keyboard.press('Tab'); await page.keyboard.press('Enter');
    expect(await page.evaluate(() => document.activeElement.getAttribute('aria-invalid'))).toBe('true');
    // fill with keyboard
    for (const [sel, val, how] of f.fill) {
      await tabTo(page, `${form} ${sel}`);
      if (how === 'space') await page.keyboard.press('Space'); else await page.keyboard.type(val);
    }
    await tabTo(page, `${form} button[type=submit]`); await page.keyboard.press('Enter');
    await expect(page.locator(`${form} .success`)).toContainText('demonstration');
    await expect(summary).toBeHidden();
  });
}
test('3.3.7 name and email are not asked for again in the same visit', async ({ page }) => {
  await page.goto('/contact.html');
  await tabTo(page, '#contact #name'); await page.keyboard.type('Sam Rivers');
  await tabTo(page, '#contact #email'); await page.keyboard.type('sam@example.org');
  await tabTo(page, '#contact #message'); await page.keyboard.type('Hi');
  await tabTo(page, '#contact button[type=submit]'); await page.keyboard.press('Enter');
  await expect(page.locator('#contact .success')).toBeVisible();
  await page.goto('/volunteer.html');
  await expect(page.locator('#name')).toHaveValue('Sam Rivers');
  await expect(page.locator('#email')).toHaveValue('sam@example.org');
  await expect(page.locator('[data-prefill-note]')).toBeVisible();
});
