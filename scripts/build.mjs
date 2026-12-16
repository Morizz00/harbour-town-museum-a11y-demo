import fs from 'node:fs';
import path from 'node:path';
import { marked } from 'marked';
import { SITE, items, events, nav } from './data.mjs';

const OUT = 'public';
const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const write = (f, c) => { fs.mkdirSync(path.dirname(path.join(OUT,f)),{recursive:true}); fs.writeFileSync(path.join(OUT,f), c); };

function layout({ file, title, h1, body, root = '', description = '' }) {
  const navHtml = nav.map(([href, label]) => {
    const cur = href === file || (file.startsWith('collection/') && href === 'collection.html');
    return `<li><a href="${root}${href}"${cur ? ' aria-current="page"' : ''}>${label}</a></li>`;
  }).join('\n        ');
  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} – ${SITE}</title>
<meta name="description" content="${esc(description || title + ' at the fictional ' + SITE + ', a demonstration site.')}">
<link rel="stylesheet" href="${root}css/site.css">
<script src="${root}js/site.js" defer></script>
</head>
<body>
<a class="skip-link" href="#main">Skip to main content</a>
<header class="site-header">
  <div class="wrap">
    <p class="site-name"><a href="${root}index.html">${SITE}</a></p>
    <nav aria-label="Main">
      <ul class="nav-list">
        ${navHtml}
      </ul>
    </nav>
  </div>
</header>
<main id="main" tabindex="-1">
<div class="wrap">
${h1 ? `<h1>${h1}</h1>` : ''}
${body}
</div>
</main>
<footer class="site-footer">
  <div class="wrap">
    <p>${SITE} is a made-up museum. It is a demonstration site for accessible web design. The people, objects, events and address on it are invented.</p>
    <ul class="footer-links">
      <li><a href="${root}accessibility-statement.html">Accessibility statement</a></li>
      <li><a href="${root}accessibility-report.html">Accessibility testing report</a></li>
      <li><a href="${root}contact.html">Contact us</a></li>
    </ul>
  </div>
</footer>
</body>
</html>
`;
}

// ---------- SVG illustrations (simple, invented) ----------
function svg(it) {
  const { c1, c2, motif } = it;
  const m = {
    bell: `<path d="M120 60 q0 -25 50 -25 h60 q50 0 50 25" fill="none" stroke="${c2}" stroke-width="10"/><path d="M150 170 q0 -80 50 -80 q50 0 50 80 l20 30 h-140z" fill="${c2}"/><circle cx="200" cy="215" r="12" fill="${c1}"/><path d="M200 55 v40" stroke="${c2}" stroke-width="8"/>`,
    float: `<g stroke="${c2}" stroke-width="4" fill="none"><path d="M60 80 l280 140 M100 60 l240 120 M60 140 l200 100 M140 60 l200 100 M60 200 l140 70 M200 60 l140 70"/><path d="M340 80 l-280 140 M300 60 l-240 120 M340 140 l-200 100 M260 60 l-200 100 M340 200 l-140 70 M200 60 l-140 70"/></g><circle cx="200" cy="165" r="70" fill="${c2}"/><circle cx="178" cy="145" r="16" fill="${c1}" opacity="0.9"/>`,
    harbour: `<rect x="0" y="190" width="400" height="110" fill="${c2}"/><rect x="0" y="170" width="400" height="22" fill="${c1}" stroke="${c2}" stroke-width="4"/><path d="M60 170 l40 -35 h60 l30 35z M230 170 l40 -35 h60 l30 35z" fill="${c2}"/><path d="M330 170 v-100 h30 M330 80 l-50 30" stroke="${c2}" stroke-width="8" fill="none"/>`,
    lantern: `<path d="M150 70 q50 -50 100 0" fill="none" stroke="${c2}" stroke-width="8"/><rect x="140" y="70" width="120" height="14" fill="${c2}"/><rect x="150" y="84" width="100" height="120" fill="${c1}" stroke="${c2}" stroke-width="8"/><path d="M200 190 q-25 -35 0 -70 q25 35 0 70z" fill="${c2}"/><rect x="130" y="204" width="140" height="18" fill="${c2}"/>`,
    jumper: `<path d="M110 70 l60 -20 q30 25 60 0 l60 20 l50 90 l-50 20 l-10 -35 v110 h-120 v-110 l-10 35 l-50 -20z" fill="${c2}"/><path d="M150 140 l25 -20 l25 20 l25 -20 l25 20 M150 180 l25 -20 l25 20 l25 -20 l25 20" fill="none" stroke="${c1}" stroke-width="6"/>`,
    ledger: `<path d="M60 70 h140 v170 h-140z M200 70 h140 v170 h-140z" fill="#fff" stroke="${c2}" stroke-width="6"/><g stroke="${c2}" stroke-width="3"><path d="M80 110 h100 M80 135 h100 M80 160 h100 M80 185 h100 M80 210 h100 M220 110 h100 M220 135 h100 M220 160 h100 M220 185 h100 M220 210 h100"/></g><path d="M200 70 v170" stroke="${c2}" stroke-width="8"/>`,
    ticket: `<path d="M60 100 h280 v35 a15 15 0 0 0 0 30 v35 h-280 v-35 a15 15 0 0 0 0 -30z" fill="#fff" stroke="${c2}" stroke-width="6"/><circle cx="110" cy="150" r="14" fill="${c1}" stroke="${c2}" stroke-width="4"/><path d="M160 130 q20 -20 40 0 t40 0 t40 0 M160 170 q20 -20 40 0 t40 0 t40 0" fill="none" stroke="${c2}" stroke-width="5"/>`,
    poster: `<rect x="90" y="40" width="220" height="230" fill="#fff" stroke="${c2}" stroke-width="6"/><path d="M90 200 q30 -30 60 0 t60 0 t60 0 t40 0 v70 h-220z" fill="${c2}"/><path d="M150 175 h100 l-15 25 h-70z" fill="${c2}"/><path d="M200 175 v-60 l40 40z" fill="${c1}" stroke="${c2}" stroke-width="4"/>`,
    compass: `<circle cx="200" cy="160" r="105" fill="${c2}"/><circle cx="200" cy="160" r="85" fill="${c1}"/><path d="M200 160 l30 -55 l-10 65z M200 160 l-30 55 l10 -65z" fill="${c2}"/><circle cx="200" cy="160" r="8" fill="${c1}" stroke="${c2}" stroke-width="3"/><rect x="185" y="38" width="30" height="18" fill="${c2}"/>`,
    millstone: `<circle cx="200" cy="160" r="115" fill="${c2}"/><circle cx="200" cy="160" r="100" fill="${c1}" stroke="${c2}" stroke-width="4"/><rect x="180" y="140" width="40" height="40" fill="${c2}"/><g stroke="${c2}" stroke-width="5"><path d="M200 140 L200 70 M220 160 L290 160 M200 180 L200 250 M180 160 L110 160 M215 145 L262 98 M215 175 L262 222 M185 175 L138 222 M185 145 L138 98"/></g>`,
    tile: `<rect x="80" y="40" width="240" height="240" fill="#fff" stroke="${c2}" stroke-width="8"/><g fill="${c2}"><circle cx="200" cy="100" r="28"/><circle cx="200" cy="220" r="28"/><circle cx="140" cy="160" r="28"/><circle cx="260" cy="160" r="28"/></g><circle cx="200" cy="160" r="26" fill="#e8b81a" stroke="${c2}" stroke-width="4"/>`,
    tools: `<rect x="60" y="130" width="120" height="50" rx="22" fill="${c2}"/><path d="M180 140 h60 M180 155 h90 M180 170 h60" stroke="${c2}" stroke-width="8"/><path d="M240 140 q35 -5 35 20 M270 155 q40 -5 40 25 M240 170 q30 0 30 25" fill="none" stroke="${c2}" stroke-width="8"/><path d="M60 240 q60 -30 120 0 t120 0 t60 0" fill="none" stroke="${c2}" stroke-width="10"/>`,
  }[motif];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="400" height="300"><rect width="400" height="300" fill="${c1}"/>${m}</svg>\n`;
}
items.forEach(it => write(`img/${it.id}.svg`, svg(it)));
// decorative home illustration
write('img/harbour-banner.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 240" width="800" height="240"><rect width="800" height="240" fill="#dce8f2"/><rect y="170" width="800" height="70" fill="#123a5c"/><path d="M0 170 q50 -20 100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0" fill="#dce8f2"/><rect x="590" y="40" width="40" height="130" fill="#fff" stroke="#123a5c" stroke-width="6"/><path d="M580 40 h60 l-30 -30z" fill="#a4161a"/><path d="M120 170 l30 -40 h80 l30 40z" fill="#123a5c"/><path d="M190 130 v-70 l40 50z" fill="#fff" stroke="#123a5c" stroke-width="4"/></svg>\n`);

// ---------- form helpers ----------
const field = ({ id, label, type = 'text', hint = '', optional = false, autocomplete = '', extra = '' }) => `
<div class="field" data-field>
  <label for="${id}">${label}${optional ? ' <span class="opt">(optional)</span>' : ''}</label>
  ${hint ? `<p class="hint" id="${id}-hint">${hint}</p>` : ''}
  <p class="error" id="${id}-error" hidden></p>
  <input id="${id}" name="${id}" type="${type}"${autocomplete ? ` autocomplete="${autocomplete}"` : ''}${optional ? '' : ' data-required'} ${extra}>
</div>`;
const textarea = ({ id, label, hint = '', optional = false, rows = 5 }) => `
<div class="field" data-field>
  <label for="${id}">${label}${optional ? ' <span class="opt">(optional)</span>' : ''}</label>
  ${hint ? `<p class="hint" id="${id}-hint">${hint}</p>` : ''}
  <p class="error" id="${id}-error" hidden></p>
  <textarea id="${id}" name="${id}" rows="${rows}"${optional ? '' : ' data-required'}></textarea>
</div>`;
const select = ({ id, label, options, hint = '', optional = false }) => `
<div class="field" data-field>
  <label for="${id}">${label}${optional ? ' <span class="opt">(optional)</span>' : ''}</label>
  ${hint ? `<p class="hint" id="${id}-hint">${hint}</p>` : ''}
  <p class="error" id="${id}-error" hidden></p>
  <select id="${id}" name="${id}"${optional ? '' : ' data-required'}>
    <option value="">Choose one</option>
    ${options.map(o => `<option value="${esc(o)}">${esc(o)}</option>`).join('\n    ')}
  </select>
</div>`;
const formWrap = (id, heading, inner, submitLabel) => `
<form id="${id}" class="demo-form" novalidate data-demo-form aria-labelledby="${id}-title">
  <h2 id="${id}-title">${heading}</h2>
  <p>All fields are required unless they say “optional”. This is a demonstration: when you send the form, nothing is sent to anyone.</p>
  <div class="live" aria-live="assertive" aria-atomic="true"><div class="error-summary" data-summary hidden tabindex="-1"></div></div>
  <div class="live" role="status" data-success-region></div>
  ${inner}
  <p class="prefill-note" data-prefill-note hidden>We filled in your name and email from earlier on this visit so you do not have to type them again. You can change them.</p>
  <button type="submit" class="btn">${submitLabel}</button>
</form>`;
const nameEmail = `
${field({ id:'name', label:'Full name', autocomplete:'name' })}
${field({ id:'email', label:'Email address', type:'email', autocomplete:'email', hint:'For example, name@example.com' })}`;

// ---------- pages ----------
const pages = [];
const P = (file, title, h1, body, description) => pages.push({ file, title, h1, body, description });

P('index.html', 'Home', `Welcome to ${SITE}`, `
<div class="banner"><img src="img/harbour-banner.svg" alt="" width="800" height="240"></div>
<p class="lead">Boats, nets, lanterns and letters from a small made-up harbour town. Come and see how people lived and worked beside the water.</p>
<p>This is a demonstration site. ${SITE} does not exist. We built it to show what an accessible museum website can look like, and we explain how we tested it.</p>
<section aria-labelledby="h-plan"><h2 id="h-plan">Plan your visit</h2>
<p>We are open Tuesday to Sunday. The building has step-free access to every gallery. Read our <a href="visit.html">opening times and directions</a>.</p></section>
<section aria-labelledby="h-coll"><h2 id="h-coll">Explore the collection</h2>
<p>Search twelve invented items by keyword, type, place and date. See the <a href="collection.html">collection search</a>.</p></section>
<section aria-labelledby="h-ev"><h2 id="h-ev">What is on</h2>
<p>Talks, trails and a sensory-friendly morning. Read about <a href="events.html">upcoming events</a> and send a booking enquiry.</p></section>
<section aria-labelledby="h-acc"><h2 id="h-acc">How accessible is this site?</h2>
<p>We tested it ourselves with automated tools and a keyboard script. We have not had it audited by an outside company. Read the <a href="accessibility-statement.html">accessibility statement</a> and the <a href="accessibility-report.html">testing report</a>.</p></section>`);

P('visit.html', 'Visit', 'Visit us', `
<section aria-labelledby="h-open"><h2 id="h-open">Opening times</h2>
<table>
<caption>Opening times by day</caption>
<thead><tr><th scope="col">Day</th><th scope="col">Opening hours</th></tr></thead>
<tbody>
<tr><th scope="row">Monday</th><td>Closed</td></tr>
<tr><th scope="row">Tuesday to Friday</th><td>10:00 to 16:30</td></tr>
<tr><th scope="row">Saturday</th><td>10:00 to 17:00</td></tr>
<tr><th scope="row">Sunday</th><td>11:00 to 16:00</td></tr>
</tbody></table>
<p>Last entry is 30 minutes before closing. Entry is free.</p></section>
<section aria-labelledby="h-find"><h2 id="h-find">How to find us</h2>
<p>Address: 14 Quay Lane, Harbour Town, HT1 2AB. This address is invented, so it will not appear on a real map.</p>
<figure>
<svg class="map" role="img" aria-labelledby="map-title map-desc" viewBox="0 0 400 260" width="400" height="260">
<title id="map-title">Sketch map of the museum area</title>
<desc id="map-desc">The museum stands on Quay Lane beside the harbour. The railway station is to the north-west, about a 10 minute walk along Station Road. The bus stop is outside the museum on Quay Lane.</desc>
<rect width="400" height="260" fill="#eef3f7"/><rect y="170" width="400" height="90" fill="#9cc0d9"/>
<path d="M0 150 h400" stroke="#4a4a4a" stroke-width="14"/><path d="M60 0 L150 150" stroke="#4a4a4a" stroke-width="10"/>
<rect x="230" y="105" width="70" height="40" fill="#123a5c"/><circle cx="60" cy="40" r="14" fill="#a4161a"/><circle cx="330" cy="150" r="9" fill="#1b5e20"/>
</svg>
<figcaption>Sketch map. A text version of the directions is below.</figcaption></figure>
<h3>Directions</h3>
<ul>
<li><strong>By train:</strong> leave the station and follow Station Road south-east to the harbour, then turn left onto Quay Lane. It takes about 10 minutes. The route is level with dropped kerbs.</li>
<li><strong>By bus:</strong> the 4 and the 9 stop outside the museum on Quay Lane.</li>
<li><strong>By car:</strong> there are two accessible parking bays at the museum door. Book them by <a href="contact.html">getting in touch</a>. The main car park is 200 metres away.</li>
</ul>
<p>Map link: this is a made-up place, so there is no real map to open. A real museum would put a link to its map service here, with the words “Open our location in a map”.</p></section>
<section aria-labelledby="h-access"><h2 id="h-access">Access in the building</h2>
<ul>
<li>Step-free entrance and a lift to the upper gallery.</li>
<li>Seats in every gallery. Folding stools to borrow at the front desk.</li>
<li>Accessible toilet and a baby-change space on the ground floor.</li>
<li>Assistance dogs are welcome. A hearing loop is at the front desk and in the talk room.</li>
<li>A quiet room is available. Ask at the front desk.</li>
</ul></section>`);

P('events.html', 'Events', 'Events', `
<section aria-labelledby="h-list"><h2 id="h-list">Upcoming events</h2>
<ul class="cards">
${events.map(e => `<li class="card"><h3>${e.title}</h3><p><strong>${e.date}</strong>, ${e.time}</p><p>${e.blurb}</p></li>`).join('\n')}
</ul></section>
<section>
${formWrap('enquiry', 'Booking enquiry', `
${select({ id:'event', label:'Which event?', options: events.map(e => `${e.title}, ${e.date}`) })}
${nameEmail}
${field({ id:'tickets', label:'Number of places', type:'number', hint:'Choose a number from 1 to 8.', extra:'min="1" max="8" inputmode="numeric"' })}
${textarea({ id:'access', label:'Access needs or questions', hint:'For example, step-free seating, large print or a quiet space.', optional:true, rows:4 })}`, 'Send enquiry')}
</section>`);

P('collection.html', 'Collection', 'Collection', `
<p>Twelve invented items. Search by keyword, or narrow the list by type, place and date. The list updates as you change a control.</p>
<form id="collection-filter" class="filter-form" role="search" aria-label="Collection" novalidate>
  <div class="filter-grid">
    <div class="field"><label for="q">Search by keyword</label><p class="hint" id="q-hint">For example, bell, lantern or ledger.</p><input id="q" name="q" type="search" aria-describedby="q-hint" autocomplete="off"></div>
    <div class="field"><label for="f-type">Type</label><select id="f-type" name="type"><option value="">All types</option>${[...new Set(items.map(i => i.type))].sort().map(t => `<option>${t}</option>`).join('')}</select></div>
    <div class="field"><label for="f-place">Place</label><select id="f-place" name="place"><option value="">All places</option>${[...new Set(items.map(i => i.place))].sort().map(t => `<option>${t}</option>`).join('')}</select></div>
    <div class="field"><label for="f-from">Made from year</label><input id="f-from" name="from" type="number" min="1800" max="2000" inputmode="numeric" placeholder="1800"></div>
    <div class="field"><label for="f-to">Made up to year</label><input id="f-to" name="to" type="number" min="1800" max="2000" inputmode="numeric" placeholder="2000"></div>
  </div>
  <div class="actions"><button type="submit" class="btn">Search</button> <button type="reset" class="btn btn-secondary" id="clear">Clear search and filters</button></div>
</form>
<p id="result-count" role="status" aria-live="polite" class="result-count">Showing all ${items.length} items.</p>
<p id="no-results" hidden>No items match. Try a shorter keyword or clear the filters.</p>
<ul class="item-grid" id="item-list">
${items.map(it => `<li class="item-card" data-type="${esc(it.type)}" data-place="${esc(it.place)}" data-year="${it.year}" data-text="${esc((it.title + ' ' + it.desc + ' ' + it.type + ' ' + it.place + ' ' + it.dateText).toLowerCase())}">
<img src="img/${it.id}.svg" alt="${esc(it.alt)}" width="400" height="300" loading="lazy">
<h2><a href="collection/${it.id}.html">${it.title}</a></h2>
<p>${it.type}. ${it.place}. ${it.dateText}.</p></li>`).join('\n')}
</ul>`);

items.forEach((it, i) => {
  const prev = items[(i + items.length - 1) % items.length], next = items[(i + 1) % items.length];
  pages.push({ file:`collection/${it.id}.html`, root:'../', title: it.title, h1: it.title, description:`${it.type} from ${it.place}, ${it.dateText}. Fictional item at ${SITE}.`, body: `
<nav aria-label="Breadcrumb"><ol class="crumbs"><li><a href="../collection.html">Collection</a></li><li aria-current="page">${it.title}</li></ol></nav>
<figure class="item-figure"><img src="../img/${it.id}.svg" alt="${esc(it.alt)}" width="400" height="300"><figcaption>A simple drawing made for this demonstration site. It stands in for the invented object.</figcaption></figure>
<h2>About this item</h2>
<p>${it.desc}</p>
<h2>Details</h2>
<dl class="details">
<dt>Type</dt><dd>${it.type}</dd>
<dt>Date</dt><dd>${it.dateText}</dd>
<dt>Place</dt><dd>${it.place}</dd>
<dt>Credit line</dt><dd>${it.credit}</dd>
<dt>Rights statement</dt><dd>${it.rights}</dd>
</dl>
<nav aria-label="More items"><ul class="pager">
<li><a href="${prev.id}.html">Previous item: ${prev.title}</a></li>
<li><a href="${next.id}.html">Next item: ${next.title}</a></li>
<li><a href="../collection.html">Back to the collection</a></li></ul></nav>` });
});

P('volunteer.html', 'Volunteer', 'Volunteer with us', `
<p>Volunteers welcome visitors, help with events and care for the collection. No experience is needed. We will talk through any adjustments you need.</p>
${formWrap('volunteer', 'Volunteer sign-up', `
${nameEmail}
${field({ id:'phone', label:'Phone number', type:'tel', autocomplete:'tel', optional:true, hint:'Only if you would like us to call you.' })}
<fieldset class="field" data-field data-group="interests" aria-describedby="interests-error">
  <legend>Which roles interest you?</legend>
  <p class="hint">Choose at least one.</p>
  <p class="error" id="interests-error" hidden></p>
  <div class="check"><input type="checkbox" id="r-welcome" name="interests" value="Welcome desk"><label for="r-welcome">Welcome desk</label></div>
  <div class="check"><input type="checkbox" id="r-events" name="interests" value="Events"><label for="r-events">Events</label></div>
  <div class="check"><input type="checkbox" id="r-collection" name="interests" value="Collection care"><label for="r-collection">Collection care</label></div>
</fieldset>
${select({ id:'days', label:'When could you help?', options:['Weekdays','Weekends','Either'] })}
${textarea({ id:'about', label:'Anything you would like us to know', optional:true, hint:'This could include access needs or the best way to contact you.', rows:4 })}`, 'Sign up')}`);

P('contact.html', 'Contact', 'Contact us', `
<p>Museum address (invented): 14 Quay Lane, Harbour Town, HT1 2AB. The museum is made up, so there is nobody at that address.</p>
<p>To reach the team that built this demonstration site, email <a href="mailto:hello@cloveci.com">hello@cloveci.com</a>. The form below is part of the demonstration and does not send anything.</p>
${formWrap('contact', 'Send us a message', `
${nameEmail}
${textarea({ id:'message', label:'Your message', rows:6 })}`, 'Send message')}`);

// statement + report from markdown
const statementMd = fs.readFileSync('content/accessibility-statement.md', 'utf8');
P('accessibility-statement.html', 'Accessibility statement', 'Accessibility statement', marked.parse(statementMd));
if (fs.existsSync('ACCESSIBILITY-REPORT.md')) {
  P('accessibility-report.html', 'Accessibility testing report', 'Accessibility testing report', `<div class="report">${marked.parse(fs.readFileSync('ACCESSIBILITY-REPORT.md','utf8').replace(/^# .*\n/, ''))}</div>`);
} else {
  P('accessibility-report.html', 'Accessibility testing report', 'Accessibility testing report', '<p>The report has not been generated yet.</p>');
}

for (const p of pages) write(p.file, layout(p));
fs.writeFileSync('test-output/pages.json', JSON.stringify(pages.map(p => p.file), null, 1));
console.log(`built ${pages.length} pages`);
