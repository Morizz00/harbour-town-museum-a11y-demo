import fs from 'node:fs';
import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';
import { serve, chromePath } from './serve.mjs';
const pages = JSON.parse(fs.readFileSync('test-output/pages.json'));
const srv = await serve(4181);
const chrome = await chromeLauncher.launch({ chromePath: await chromePath(), chromeFlags: ['--headless=new', '--no-sandbox'] });
fs.mkdirSync('test-output/lighthouse', { recursive: true });
const out = []; let bad = 0;
for (const file of pages) {
  const r = await lighthouse(`${srv.base}/${file}`, { port: chrome.port, onlyCategories: ['accessibility'], output: 'json', logLevel: 'error' });
  const lhr = r.lhr; const score = Math.round(lhr.categories.accessibility.score * 100);
  const failed = Object.values(lhr.audits).filter(a => a.scoreDisplayMode === 'binary' && a.score === 0).map(a => a.id);
  if (score < 100 || failed.length) bad++;
  out.push({ file, score, failedAudits: failed, version: lhr.lighthouseVersion });
  console.log(`${score === 100 && !failed.length ? 'ok  ' : 'FAIL'} ${file}: accessibility ${score}${failed.length ? ' failed: ' + failed.join(',') : ''}`);
}
fs.writeFileSync('test-output/lighthouse/summary.json', JSON.stringify(out, null, 1));
await chrome.kill(); srv.close(); console.log(`lighthouse pages below 100 or with failed audits: ${bad}`); process.exit(bad ? 1 : 0);
