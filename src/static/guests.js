const $ = (s) => document.querySelector(s);
const el = (tag, text, label) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (label) e.dataset.label = label; return e; };
const button = (text, name, fn) => { const b = el('button', text); b.type = 'button'; b.className = 'plain'; b.setAttribute('aria-label', name); b.addEventListener('click', () => fn(b)); return b; };
const { cfg } = VV;

function tally(list) {
  const yes = list.filter((r) => r.going);
  const items = [['Seats taken', yes.reduce((n, r) => n + r.count, 0)], ['Coming', yes.length], ['Not coming', list.length - yes.length]];
  if (cfg.meals) cfg.meals.forEach((m) => items.push([m, yes.flatMap((r) => r.meals || []).filter((x) => x === m).length]));
  $('#tally').replaceChildren(...items.map(([t, n]) => { const d = el('div'); d.append(el('dt', t), el('dd', n)); return d; }));
}

function visible() {
  if (!$('#q')) return VV.replies();
  const q = $('#q').value.trim().toLowerCase(), show = $('#show').value;
  return VV.replies().filter((r) => r.name.toLowerCase().includes(q) && (show === 'all' || r.going === (show === 'yes')));
}

function draw() {
  const all = VV.replies(), list = visible();
  tally(all);
  $('#rows').replaceChildren(...list.map((r) => {
    const tr = el('tr');
    tr.append(el('td', r.name, 'Name'), el('td', r.going ? 'Coming' : 'Not coming', 'Reply'), el('td', r.count || '0', 'Seats'));
    if (cfg.meals) tr.append(el('td', (r.meals || []).join(', ') || 'None', 'Meals'));
    if (cfg.notes) tr.append(el('td', r.note || '', 'Note'));
    const last = el('td'); last.append(button('Remove', `Remove ${r.name}`, () => { VV.saveReplies(VV.replies().filter((x) => x.id !== r.id)); draw(); })); tr.append(last);
    return tr;
  }));
  $('#none').textContent = list.length ? '' : all.length ? 'No one matches that search.' : 'No replies yet. They will appear here as guests answer.';
  if ($('#invites')) drawInvites(all);
}

function drawInvites(replies) {
  $('#invites').replaceChildren(...VV.guests().map((g) => {
    const r = replies.find((x) => x.code === g.code);
    const tr = el('tr');
    tr.append(el('td', g.name, 'Guest'), el('td', g.code, 'Code'), el('td', g.seats, 'Seats'), el('td', r ? (r.going ? 'Coming' : 'Not coming') : 'Waiting for a reply', 'Status'));
    const last = el('td');
    last.append(button('Copy link', `Copy the link for ${g.name}`, async (b) => {
      const url = new URL(`../?guest=${encodeURIComponent(g.code)}`, location.href).href;
      try { await navigator.clipboard.writeText(url); b.textContent = 'Copied'; setTimeout(() => (b.textContent = 'Copy link'), 2000); } catch { prompt('Copy this link', url); }
    }));
    tr.append(last); return tr;
  }));
}

$('#q')?.addEventListener('input', draw);
$('#show')?.addEventListener('change', draw);
$('#reset').addEventListener('click', () => { VV.reset(); draw(); });

$('#add')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = $('#gname'), seats = Math.min(12, Math.max(1, parseInt($('#gseats').value, 10) || 1)), help = $('#gname-e');
  const who = name.value.trim();
  name.toggleAttribute('aria-invalid', !who);
  if (!who) { help.textContent = 'Write who the invitation is for.'; name.focus(); return; }
  const list = VV.guests();
  const stem = who.normalize('NFD').replace(/[^a-zA-Z]/g, '').toUpperCase().replace(/^THE/, '').slice(0, 6) || 'GUEST';
  let code; do code = stem + (10 + Math.floor(Math.random() * 90)); while (list.some((g) => g.code === code));
  list.push({ code, name: who, seats });
  help.textContent = VV.saveGuests(list) ? `Invitation ready for ${who}. The code is ${code}.` : 'This browser is blocking storage, so the invitation was not saved.';
  name.value = ''; draw();
});

$('#csv')?.addEventListener('click', () => {
  // A leading quote stops spreadsheets from running a name or note as a formula
  const safe = (v) => { let s = String(v ?? ''); if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; return `"${s.replace(/"/g, '""')}"`; };
  const head = ['Name', 'Reply', 'Seats', ...(cfg.meals ? ['Meals', 'Code'] : []), 'Note'];
  const rows = visible().map((r) => [r.name, r.going ? 'Coming' : 'Not coming', r.count, ...(cfg.meals ? [(r.meals || []).join('; '), r.code] : []), r.note]);
  const a = el('a');
  a.href = URL.createObjectURL(new Blob(['﻿' + [head, ...rows].map((r) => r.map(safe).join(',')).join('\r\n')], { type: 'text/csv' }));
  a.download = `${cfg.slug}-guests.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});
draw();
