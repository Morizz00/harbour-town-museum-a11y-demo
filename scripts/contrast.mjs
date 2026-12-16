// Contrast check over the colours in public/css/site.css (WCAG 2.x relative luminance formula).
import fs from 'node:fs';
import { items } from './data.mjs';
const css = fs.readFileSync('public/css/site.css', 'utf8');
const root = css.match(/:root\s*{([^}]*)}/)[1];
const vars = Object.fromEntries([...root.matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})/g)].map(m => [m[1], m[2].toLowerCase()]));
const lum = hex => { const c = [1,3,5].map(i => parseInt(hex.slice(i,i+2),16)/255).map(v => v <= .03928 ? v/12.92 : ((v+.055)/1.055)**2.4); return .2126*c[0]+.7152*c[1]+.0722*c[2]; };
const ratio = (a,b) => { const [x,y] = [lum(a),lum(b)].sort((p,q)=>q-p); return (x+.05)/(y+.05); };
// [foreground, background, minimum, where it is used]
const T = 4.5, U = 3;
const pairs = [
 ['ink','bg',T,'Body text on page'],['ink','panel',T,'Text on cards and form panels'],['ink','btn-2-bg',T,'Text typed into inputs'],
 ['muted','bg',T,'Hints and captions on page'],['muted','panel',T,'Hints, captions and “(optional)” on panels'],
 ['link','bg',T,'Links on page'],['link','panel',T,'Links on cards'],
 ['link-visited','bg',T,'Visited links on page'],['link-visited','panel',T,'Visited links on cards'],
 ['on-navy','navy',T,'Header, footer, skip link and primary button text'],
 ['navy','btn-2-bg',T,'Secondary button text'],
 ['error','bg',T,'Error text on page'],['error','panel',T,'Error text inside forms'],['error','error-bg',T,'Error summary text'],
 ['success','success-bg',T,'Success message text'],
 ['border','bg',U,'Image and table borders on page (non-text UI)'],['border','panel',U,'Input and select borders on panels (non-text UI)'],
 ['border','btn-2-bg',U,'Input border against the white input fill (non-text UI)'],
 ['error','panel',U,'Invalid field border on panels (non-text UI)'],['error','error-bg',U,'Error summary border (non-text UI)'],['success','success-bg',U,'Success border (non-text UI)'],
 ['focus','bg',U,'Focus outline on page'],['focus','panel',U,'Focus outline on panels and cards'],['focus','btn-2-bg',U,'Focus outline against white'],
 ['focus-on-dark','navy',U,'Focus outline in header, footer and skip link'],
 ['navy','bg',U,'Primary button edge against page (non-text UI)'],['navy','panel',U,'Primary button edge against panel (non-text UI)'],
];
const rows = []; let fail = 0;
for (const [f,b,min,use] of pairs) {
  const r = ratio(vars[f], vars[b]); const ok = r >= min; if (!ok) fail++;
  rows.push({ foreground:`--${f} ${vars[f]}`, background:`--${b} ${vars[b]}`, ratio:+r.toFixed(2), required:min, pass:ok, use });
}
// Stray colour literals outside :root would escape the check
const outside = css.replace(/:root\s*{[^}]*}/, '');
const stray = outside.match(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/g) || [];
if (stray.length) { fail++; console.log('FAIL: colour literals outside :root:', stray); }
// Illustrations: main shape vs background, meaningful graphic needs 3:1
const art = items.map(i => { const r = ratio(i.c2, i.c1); if (r < U) fail++; return { item:i.id, ratio:+r.toFixed(2), required:U, pass:r>=U }; });
console.log('Pair'.padEnd(2), 'ratio  need  result  pair / use');
for (const r of rows) console.log(String(r.ratio).padStart(6), String(r.required).padStart(5), r.pass?'  PASS ':'  FAIL ', `${r.foreground} on ${r.background} — ${r.use}`);
console.log('\nIllustration colours (shape vs background):'); for (const a of art) console.log(String(a.ratio).padStart(6), String(a.required).padStart(5), a.pass?'  PASS ':'  FAIL ', a.item);
console.log(`\n${rows.length} UI colour pairs + ${art.length} illustrations checked. Failures: ${fail}`);
fs.writeFileSync('test-output/contrast.json', JSON.stringify({ rows, art, stray, failures: fail }, null, 1));
process.exit(fail ? 1 : 0);
