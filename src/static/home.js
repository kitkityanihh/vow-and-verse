// Names typed in the hero appear in every design and carry into the order form.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const peso = (n) => '₱' + n.toLocaleString('en-US');

const typed = { a: $('#na'), b: $('#nb') };
const order = { a: $('#oa'), b: $('#ob') };
const fallback = { a: 'Sofia', b: 'Daniel' };
const form = $('#orderform');
const touched = {};

function showNames() {
  const names = ['a', 'b'].map((k) => typed[k].value.trim() || fallback[k]);
  ['a', 'b'].forEach((k, i) => $$(`[data-name="${k}"]`).forEach((e) => (e.textContent = names[i])));
  // The covers size their lettering from the longer name
  $('#covers').style.setProperty('--len', Math.max(4, ...names.map((n) => n.length)));
}

const slugOf = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
function showSlug() {
  const a = slugOf(order.a.value), b = slugOf(order.b.value);
  $('#slug').textContent = a && b ? `/${a}-and-${b}` : '/your-names';
}

function check(input, quiet) {
  const ok = !!input.value.trim();
  if (quiet && !ok) return ok;
  input.setAttribute('aria-invalid', !ok);
  $(`#${input.id}-e`).hidden = ok;
  return ok;
}

for (const k of ['a', 'b']) {
  typed[k].addEventListener('focus', () => typed[k].select());
  typed[k].addEventListener('input', () => {
    showNames();
    if (!touched[k]) { order[k].value = typed[k].value.trim(); showSlug(); }
  });
  order[k].addEventListener('input', () => { touched[k] = true; check(order[k], true); showSlug(); });
}
$('#try').addEventListener('submit', (e) => e.preventDefault());

// The feature list swaps the screen beside it
$$('[data-part]').forEach((b) => b.addEventListener('click', () => {
  $$('[data-part]').forEach((x) => x.setAttribute('aria-pressed', x === b));
  $$('[data-view]').forEach((v) => (v.hidden = v.dataset.view !== b.dataset.part));
}));

// The mobile menu closes after a choice or on Escape
const menu = $('.menu');
$$('a', menu).forEach((a) => a.addEventListener('click', () => (menu.open = false)));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.open) { menu.open = false; $('summary', menu).focus(); } });

function picked() {
  const p = $('[name="pkg"]:checked');
  return [[p.value, +p.dataset.price], ...$$('[name="add"]:checked').map((x) => [x.value, +x.dataset.price])];
}
function sum() {
  const items = picked(), total = items.reduce((n, x) => n + x[1], 0);
  $('#total').textContent = peso(total);
  $('#half').textContent = peso(Math.ceil(total / 2));
  $('#lines').replaceChildren(...items.map(([name, price]) => {
    const li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('span');
    a.textContent = name; b.textContent = peso(price); li.append(a, b); return li;
  }));
  return total;
}
$$('[data-pick]').forEach((a) => a.addEventListener('click', () => { $(`[data-key="${a.dataset.pick}"]`).checked = true; sum(); }));
form.addEventListener('change', sum);

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const bad = [order.a, order.b].filter((i) => !check(i));
  if (bad.length) return bad[0].focus();
  const total = sum();
  const text = ['Vow & Verse order', `Couple: ${order.a.value.trim()} and ${order.b.value.trim()}`,
    `Wedding date: ${$('#od').value || 'not set yet'}`, `Design: ${$('#os').value}`, '',
    ...picked().map(([n, p]) => `${n}: ${peso(p)}`), `Total: ${peso(total)}`, `To begin: ${peso(Math.ceil(total / 2))}`].join('\n');
  if (form.dataset.email) {
    location.href = `mailto:${form.dataset.email}?subject=${encodeURIComponent('Wedding website order')}&body=${encodeURIComponent(text)}`;
    return;
  }
  const note = $('#note');
  try {
    await navigator.clipboard.writeText(text);
    note.textContent = 'Copied. Paste it into a message to us. Nothing has been sent yet.';
  } catch {
    note.textContent = 'Your browser blocked copying. Select the text below and copy it.';
    const pre = $('#fallback') || document.createElement('pre');
    pre.id = 'fallback'; pre.textContent = text; pre.tabIndex = 0; note.after(pre);
  }
});

showNames(); sum(); showSlug();
