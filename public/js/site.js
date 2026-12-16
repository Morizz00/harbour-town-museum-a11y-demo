(function () {
  'use strict';

  /* ---------- Forms: errors beside fields + summary (3.3.1, 3.3.3) ---------- */
  var KEY = 'htm-known-info'; // 3.3.7: remember name and email for this visit only (sessionStorage)

  function getKnown() { try { return JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function setKnown(o) { try { sessionStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }

  function labelText(field) {
    var el = field.querySelector('label, legend');
    if (!el) return '';
    var c = el.cloneNode(true);
    var o = c.querySelector('.opt'); if (o) o.remove();
    return c.textContent.trim();
  }

  function messageFor(input, label) {
    var l = label.toLowerCase();
    if (input.type === 'checkbox') return 'Choose at least one option for “' + label + '”';
    if (input.tagName === 'SELECT') return 'Choose an option for “' + label + '”';
    if (input.type === 'email') return 'Enter your email address, for example name@example.com';
    if (input.type === 'number') return 'Enter a number from ' + input.min + ' to ' + input.max + ' for “' + label + '”';
    return 'Enter ' + (l.indexOf('your ') === 0 ? l : 'your ' + l.replace(/^full /, 'full '));
  }

  function validateField(field) {
    var group = field.getAttribute('data-group');
    var input, bad = false, msg = '';
    if (group) {
      input = field.querySelector('input[type=checkbox]');
      bad = !field.querySelector('input:checked');
      if (bad) msg = 'Choose at least one role';
    } else {
      input = field.querySelector('input, select, textarea');
      var v = input.value.trim();
      if (input.hasAttribute('data-required') && !v) { bad = true; msg = messageFor(input, labelText(field)); }
      else if (v && input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { bad = true; msg = 'Enter an email address in the format name@example.com'; }
      else if (v && input.type === 'number') {
        var n = Number(v);
        if (isNaN(n) || n < Number(input.min) || n > Number(input.max) || Math.floor(n) !== n) { bad = true; msg = 'Enter a whole number from ' + input.min + ' to ' + input.max; }
      }
    }
    var err = field.querySelector('.error');
    if (err) { err.hidden = !bad; err.textContent = bad ? msg : ''; }
    var targets = group ? field.querySelectorAll('input') : [input];
    targets.forEach(function (t) {
      if (bad) { t.setAttribute('aria-invalid', 'true'); } else { t.removeAttribute('aria-invalid'); }
      var ids = [];
      var hint = field.querySelector('.hint'); if (hint && hint.id) ids.push(hint.id);
      if (bad && err) ids.push(err.id);
      if (!group) { if (ids.length) t.setAttribute('aria-describedby', ids.join(' ')); else t.removeAttribute('aria-describedby'); }
    });
    if (group) { if (bad) field.setAttribute('aria-describedby', err.id); }
    return bad ? { input: input, msg: msg } : null;
  }

  document.querySelectorAll('[data-demo-form]').forEach(function (form) {
    var summary = form.querySelector('[data-summary]');
    var success = form.querySelector('[data-success-region]');
    var known = getKnown();
    var filled = false;
    ['name', 'email'].forEach(function (k) {
      var el = form.querySelector('#' + k);
      if (el && !el.value && known[k]) { el.value = known[k]; filled = true; }
    });
    if (filled) form.querySelector('[data-prefill-note]').hidden = false;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      success.innerHTML = '';
      var problems = [];
      form.querySelectorAll('[data-field]').forEach(function (f) { var p = validateField(f); if (p) problems.push(p); });
      if (problems.length) {
        summary.innerHTML = '';
        var h = document.createElement('h3'); h.textContent = 'There is a problem'; summary.appendChild(h);
        var ul = document.createElement('ul');
        problems.forEach(function (p) {
          var li = document.createElement('li'), a = document.createElement('a');
          a.href = '#' + p.input.id; a.textContent = p.msg;
          a.addEventListener('click', function (ev) { ev.preventDefault(); p.input.focus(); });
          li.appendChild(a); ul.appendChild(li);
        });
        summary.appendChild(ul);
        summary.hidden = false;
        summary.focus();
        return;
      }
      summary.hidden = true; summary.innerHTML = '';
      var k = getKnown();
      var n = form.querySelector('#name'), m = form.querySelector('#email');
      if (n) k.name = n.value.trim(); if (m) k.email = m.value.trim();
      setKnown(k);
      var p = document.createElement('p'); p.className = 'success';
      p.textContent = 'Thank you. This is a demonstration site, so nothing has been sent and nobody will reply.';
      success.appendChild(p);
      form.querySelectorAll('input:not([type=checkbox]), textarea').forEach(function (i) { if (i.id !== 'name' && i.id !== 'email') i.value = ''; });
      form.querySelectorAll('select').forEach(function (s) { s.selectedIndex = 0; });
      form.querySelectorAll('input[type=checkbox]').forEach(function (c) { c.checked = false; });
    });

    // clear an error as soon as the person fixes the field
    form.addEventListener('change', function (e) {
      var f = e.target.closest('[data-field]');
      if (f && f.querySelector('[aria-invalid="true"]')) validateField(f);
    });
  });

  /* ---------- Collection search and filters ---------- */
  var list = document.getElementById('item-list');
  if (list) {
    var form = document.getElementById('collection-filter');
    var cards = Array.prototype.slice.call(list.children);
    var count = document.getElementById('result-count');
    var none = document.getElementById('no-results');
    var timer;
    var apply = function () {
      var q = form.q.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
      var type = form.type.value, place = form.place.value;
      var from = form.from.value ? Number(form.from.value) : -Infinity;
      var to = form.to.value ? Number(form.to.value) : Infinity;
      var shown = 0;
      cards.forEach(function (c) {
        var y = Number(c.dataset.year), t = c.dataset.text;
        var ok = (!type || c.dataset.type === type) && (!place || c.dataset.place === place) && y >= from && y <= to &&
          q.every(function (w) { return t.indexOf(w) !== -1; });
        c.hidden = !ok; if (ok) shown++;
      });
      count.textContent = shown === cards.length ? 'Showing all ' + shown + ' items.' : 'Showing ' + shown + ' of ' + cards.length + ' items.';
      none.hidden = shown !== 0;
    };
    form.addEventListener('submit', function (e) { e.preventDefault(); apply(); });
    form.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(apply, 400); });
    form.addEventListener('change', apply);
    form.addEventListener('reset', function () { setTimeout(apply, 0); });
  }
})();
