import fs from 'node:fs';
import { chromium } from 'playwright';
import { serve } from './serve.mjs';
const pages = JSON.parse(fs.readFileSync('test-output/pages.json'));
const srv = await serve(4182); const b = await chromium.launch();
fs.mkdirSync('screenshots', { recursive: true });
for (const [w, h] of [[1280, 800], [375, 667]]) {
  const page = await b.newPage({ viewport: { width: w, height: h } });
  for (const f of pages) { await page.goto(`${srv.base}/${f}`); await page.screenshot({ path: `screenshots/${f.replace(/\//g, '_').replace('.html', '')}-${w}.png`, fullPage: true }); }
  await page.close();
}
await b.close(); srv.close(); console.log('screenshots:', fs.readdirSync('screenshots').length);
