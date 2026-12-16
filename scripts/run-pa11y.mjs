import fs from 'node:fs';
import pa11y from 'pa11y';
import puppeteer from 'puppeteer';
import { serve, chromePath } from './serve.mjs';
const pages = JSON.parse(fs.readFileSync('test-output/pages.json'));
const srv = await serve(); const executablePath = await chromePath();
const browser = await puppeteer.launch({ executablePath, headless: true, args: ['--no-sandbox'] }); // one browser reused for every page
fs.mkdirSync('test-output/pa11y', { recursive: true });
let total = 0; const summary = [];
for (const file of pages) for (const [w, h] of [[1280, 800], [375, 667]]) {
  const r = await pa11y(`${srv.base}/${file}`, { standard: 'WCAG2AA', runners: ['axe', 'htmlcs'], viewport: { width: w, height: h }, timeout: 60000, browser, ignore: [] });
  const errs = r.issues.filter(i => i.type === 'error');
  total += errs.length;
  summary.push({ file, width: w, errors: errs.length, warnings: r.issues.filter(i => i.type === 'warning').length, notices: r.issues.filter(i => i.type === 'notice').length, issues: r.issues.map(i => ({ type: i.type, code: i.code, message: i.message, selector: i.selector })) });
  console.log(`${errs.length ? 'FAIL' : 'ok  '} ${file} @${w}: ${errs.length} errors, ${r.issues.filter(i => i.type === 'warning').length} warnings, ${r.issues.filter(i => i.type === 'notice').length} notices`);
}
fs.writeFileSync('test-output/pa11y/summary.json', JSON.stringify({ version: JSON.parse(fs.readFileSync('node_modules/pa11y/package.json')).version, summary }, null, 1));
await browser.close(); srv.close(); console.log(`pa11y total errors: ${total}`); process.exit(total ? 1 : 0);
