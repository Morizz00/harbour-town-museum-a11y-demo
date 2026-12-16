const fs = require('fs'), path = require('path');
function walk(d, base = '') { return fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name), base + e.name + '/') : e.name.endsWith('.html') ? [base + e.name] : []); }
module.exports = { pages: walk('public').sort() };
