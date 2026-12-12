const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const shot = document.documentElement.classList.contains('shot');

// Countdown, always to the wedding time in Manila (the date carries +08:00)
$$('[data-count]').forEach((el) => {
  const to = new Date(el.dataset.count).getTime();
  const tick = () => {
    const s = Math.max(0, Math.floor((to - Date.now()) / 1000));
    const v = { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
    for (const k in v) $(`[data-u="${k}"]`, el).textContent = String(v[k]).padStart(2, '0');
  };
  tick();
  setInterval(tick, 1000);
});

// Opening screen (Luxury)
const tpl = $('#opening');
if (tpl && !shot && !location.hash && !location.search.includes('guest=')) {
  const open = tpl.content.firstElementChild.cloneNode(true);
  document.body.append(open);
  document.body.classList.add('locked');
  const rest = $$('body > :not(.open):not(script):not(template)');
  rest.forEach((e) => (e.inert = true));
  const btn = $('button', open);
  btn.focus({ preventScroll: true });
  const go = () => {
    rest.forEach((e) => (e.inert = false));
    document.body.classList.remove('locked');
    open.classList.add('is-open');
    setTimeout(() => open.remove(), calm ? 0 : 1500);
  };
  btn.addEventListener('click', go);
  open.addEventListener('keydown', (e) => e.key === 'Escape' && go());
}

// Gallery lightbox, with arrows, arrow keys and swipe
const lb = $('.lb');
const pics = $$('.g');
let at = 0;
const turn = (i) => {
  at = (i + pics.length) % pics.length;
  const im = $('img', lb);
  im.src = pics[at].dataset.full;
  im.alt = $('img', pics[at]).alt;
  $('[data-n]', lb).textContent = `${at + 1} of ${pics.length}`;
};
pics.forEach((b, i) => b.addEventListener('click', () => { turn(i); lb.showModal(); }));
lb.addEventListener('click', (e) => {
  if (e.target === lb || e.target.closest('[data-x]')) return lb.close();
  const s = e.target.closest('[data-step]');
  if (s) turn(at + +s.dataset.step);
});
lb.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') turn(at + 1); if (e.key === 'ArrowLeft') turn(at - 1); });
let x0 = null;
lb.addEventListener('touchstart', (e) => (x0 = e.touches[0].clientX), { passive: true });
lb.addEventListener('touchend', (e) => { const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) turn(at + (dx < 0 ? 1 : -1)); });
lb.addEventListener('close', () => pics[at].focus({ preventScroll: true }));

// Share button
$$('[data-share]').forEach((b) => b.addEventListener('click', async () => {
  const url = location.origin + location.pathname;
  const said = $('[data-shared]');
  if (navigator.share && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ title: document.title, url }); } catch {} return; }
  try { await navigator.clipboard.writeText(url); said.textContent = 'Link copied.'; } catch { said.textContent = url; }
}));

// The map loads only when someone asks for it
$$('.map').forEach((m) => m.addEventListener('toggle', () => { const f = $('iframe', m); if (m.open && !f.src) f.src = f.dataset.src; }));

// Phone menu
const menu = $('.menu');
$$('a', menu).forEach((a) => a.addEventListener('click', () => (menu.open = false)));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.open) { menu.open = false; $('summary', menu).focus(); } });

// RSVP
const reply = $('.reply');
if (reply) {
  const code = $('.code');
  const name = $('#rname');
  const count = $('#rcount');
  const out = $('[data-out]', reply);
  const done = $('.done');
  const meals = $('.meals');
  let guest = null;
  let editing = null;

  const seats = (n, keep) => {
    count.replaceChildren(...Array.from({ length: n }, (_, i) => new Option(i + 1, i + 1)));
    count.value = Math.min(keep || 1, n);
  };
  const drawMeals = (picked = []) => {
    if (!meals) return;
    const n = +count.value;
    const had = picked.length ? picked : $$('select', meals).map((s) => s.value);
    $('div', meals).replaceChildren(...Array.from({ length: n }, (_, i) => {
      const s = document.createElement('select');
      s.setAttribute('aria-label', n > 1 ? `Meal for seat ${i + 1}` : 'Meal');
      s.append(...VV.cfg.meals.map((m) => new Option(n > 1 ? `Seat ${i + 1}: ${m}` : m, m)));
      if (had[i]) s.value = had[i];
      return s;
    }));
  };
  const sync = () => $$('.going', reply).forEach((f) => (f.hidden = reply.going.value === 'no'));

  const fill = (r) => {
    editing = r.id;
    name.value = r.name;
    reply.going.value = r.going ? 'yes' : 'no';
    count.value = Math.max(1, r.count);
    drawMeals(r.meals);
    $('#note').value = r.note || '';
    sync();
  };
  const thank = (r, focus) => {
    const first = r.name.split(' ')[0] === 'the' ? r.name : r.name.split(' ')[0];
    $('h3', done).textContent = r.going ? `See you there, ${first}.` : `We will miss you, ${first}.`;
    $('p', done).textContent = r.going
      ? `${r.count} ${r.count === 1 ? 'seat is' : 'seats are'} saved${r.meals?.length ? `. Meals: ${[...new Set(r.meals)].map((m) => `${m} (${r.meals.filter((x) => x === m).length})`).join(', ')}` : ''}.`
      : 'Thank you for letting us know.';
    reply.hidden = true; done.hidden = false;
    if (focus) done.focus();
  };

  const enter = (value, quiet) => {
    const help = $('#code-help');
    const input = $('#code');
    const all = VV.guests();
    const g = all.find((x) => x.code === value.trim().toUpperCase());
    input.toggleAttribute('aria-invalid', !g);
    if (!g) { if (!quiet) help.textContent = `We could not find that code. Try ${VV.cfg.guests.map((x) => x.code).join(' or ')}.`; return false; }
    guest = g; input.value = g.code; out.textContent = '';
    help.textContent = `Welcome, ${g.name}. We have saved ${g.seats} ${g.seats === 1 ? 'seat' : 'seats'} for you.`;
    reply.hidden = false; done.hidden = true;
    seats(g.seats, g.seats);
    const before = VV.replies().find((x) => x.code === g.code);
    if (before) { fill(before); thank(before); } else { editing = null; name.value = g.name; $('#note').value = ''; drawMeals(); }
    return true;
  };

  if (VV.closed()) {
    reply.hidden = true; if (code) code.hidden = true;
    $('.rsvp__a > p').textContent = `Replies closed on ${VV.cfg.rsvpBy}. Please message us directly.`;
  } else {
    if (!code) seats(VV.cfg.max);
    drawMeals();
    const last = VV.replies().find((x) => x.id === VV.mine());
    if (code) {
      code.addEventListener('submit', (e) => { e.preventDefault(); enter($('#code').value); });
      const q = new URLSearchParams(location.search).get('guest');
      if (q) enter(q); else if (last?.code) enter(last.code, true);
    } else if (last) { fill(last); thank(last); }
  }

  count.addEventListener('change', () => drawMeals());
  reply.addEventListener('change', sync);
  $('[data-edit]', done).addEventListener('click', () => { done.hidden = true; reply.hidden = false; name.focus(); });

  reply.addEventListener('submit', (e) => {
    e.preventDefault();
    if (code && !guest && !enter($('#code').value, true)) {
      out.textContent = 'Enter your invitation code first.'; $('#code').setAttribute('aria-invalid', ''); $('#code').focus(); return;
    }
    const ok = name.value.trim().length > 1;
    name.toggleAttribute('aria-invalid', !ok);
    $('#rname-e').textContent = ok ? '' : 'Write the name on your invitation.';
    if (!ok) { out.textContent = ''; name.focus(); return; }
    const going = reply.going.value === 'yes';
    const r = {
      id: editing || VV.newId(), name: name.value.trim(), going, count: going ? +count.value : 0,
      meals: going && meals ? $$('select', meals).map((s) => s.value) : [], note: $('#note').value.trim(),
      code: guest?.code || '', at: new Date().toISOString(),
    };
    if (!VV.saveReply(r)) { out.textContent = 'This browser is blocking storage, so the reply was not saved. Turn off private browsing and try again.'; return; }
    editing = r.id;
    thank(r, true);
  });
}

// One quiet reveal, Luxury only
if (document.body.classList.contains('p-luxury') && !calm && !shot && 'IntersectionObserver' in window) {
  const els = $$('.story__pic, .band, .details__pic, .chapters li, .sched li, .g');
  els.forEach((e) => { if (e.getBoundingClientRect().top > innerHeight) e.classList.add('rv'); });
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rv').forEach((e) => io.observe(e));
}
