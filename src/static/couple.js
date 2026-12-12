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

// The door (Luxury). Slide the handle, or drag the doors anywhere, and they swing open with your finger.
const tpl = $('#opening');
const uncover = () => document.documentElement.classList.remove('cover');
if (tpl && !shot && !location.hash) {
  const door = tpl.content.firstElementChild.cloneNode(true);
  const knob = $('button', door);
  const rest = $$('body > :not(script):not(template)');
  const html = document.documentElement;

  // A personal link greets its guest at the door
  const asked = new URLSearchParams(location.search).get('guest')?.trim().toUpperCase();
  const invited = asked && typeof VV !== 'undefined' && VV.guests().find((g) => g.code === asked);
  if (invited) $('.door__for', door).textContent = `For ${invited.name}`;

  if (!calm) {
    $('.petals', door).append(...Array.from({ length: 16 }, (_, i) => {
      const p = document.createElement('i');
      const v = { x: (i * 37) % 100, s: `${10 + (i * 7) % 11}px`, m: 35 + (i * 23) % 60, d: `${8 + (i * 5) % 7}s`, w: `${-((i * 13) % 14)}s` };
      for (const k in v) p.style.setProperty(`--${k}`, v[k]);
      return p;
    }));
  }

  let p = 0, frame = 0, held = null, done = false, moved = false;
  const set = (v) => { p = v; door.style.setProperty('--p', v); };
  const glide = (to, ms, put, from, then) => {
    cancelAnimationFrame(frame);
    const t0 = performance.now();
    const step = (now) => {
      const t = Math.min(1, Math.max(0, (now - t0) / ms));
      put(from + (to - from) * (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2));
      if (t < 1) frame = requestAnimationFrame(step); else then?.();
    };
    frame = requestAnimationFrame(step);
  };
  const leave = () => { door.remove(); document.body.classList.remove('locked'); };
  const enterSite = () => {
    if (done) return;
    done = true;
    rest.forEach((e) => (e.inert = false));
    door.classList.add('is-open');
    if (calm) return leave();
    glide(1, 500 + 900 * (1 - p), set, p, () => glide(1, 900, (z) => door.style.setProperty('--z', z), 0, leave));
  };
  const back = () => glide(0, 450, set, p);

  door.addEventListener('pointerdown', (e) => {
    if (done || held || e.button) return;
    cancelAnimationFrame(frame);
    const onKnob = knob.contains(e.target);
    held = { id: e.pointerId, x: e.clientX, from: p, onKnob, span: onKnob ? knob.parentElement.clientWidth - 64 : Math.min(innerWidth * 0.55, 340) };
    moved = false;
    door.setPointerCapture(e.pointerId);
    door.classList.add('is-held');
  });
  door.addEventListener('pointermove', (e) => {
    if (!held || e.pointerId !== held.id) return;
    const dx = e.clientX - held.x;
    if (Math.abs(dx) > 6) moved = true;
    set(Math.min(1, Math.max(0, held.from + (held.onKnob ? dx : Math.abs(dx)) / held.span)));
  });
  const drop = (e) => {
    if (!held || e.pointerId !== held.id) return;
    const { onKnob } = held;
    held = null;
    door.classList.remove('is-held');
    if (e.type === 'pointercancel') return back();
    if (!moved && onKnob) return enterSite();
    if (moved && p > 0.4) return enterSite();
    // A tap on the doors gives them a small push, to show that they move
    if (!moved && !calm) return glide(0.14, 220, set, p, back);
    back();
  };
  door.addEventListener('pointerup', drop);
  door.addEventListener('pointercancel', drop);
  knob.addEventListener('click', (e) => { if (!e.detail) enterSite(); });
  door.addEventListener('keydown', (e) => e.key === 'Escape' && enterSite());

  const show = () => {
    document.body.append(door);
    document.body.classList.add('locked');
    rest.forEach((e) => (e.inert = true));
    knob.focus({ preventScroll: true });
    html.classList.remove('cover');
  };
  // Wait for the photograph, but never longer than three seconds
  const photo = new Image();
  photo.src = matchMedia('(orientation: portrait)').matches ? door.dataset.tall : door.dataset.wide;
  Promise.race([photo.decode().catch(() => {}), new Promise((r) => setTimeout(r, 3000))]).then(show);
} else uncover();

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
  const note = $('#note');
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
    if (note) note.value = r.note || '';
    sync();
  };
  const thank = (r, focus) => {
    const first = r.name.split(' ')[0] === 'the' ? r.name : r.name.split(' ')[0];
    $('h3', done).textContent = r.going ? `See you there, ${first}.` : `We will miss you, ${first}.`;
    $('p', done).textContent = r.going
      ? `${r.count} ${r.count === 1 ? 'seat is' : 'seats are'} saved${r.meals?.length ? `. Meals: ${[...new Set(r.meals)].map((m) => `${m} (${r.meals.filter((x) => x === m).length})`).join(', ')}` : ''}.`
      : 'Thank you for letting us know.';
    reply.hidden = true; done.hidden = false;
    $('[data-did]').textContent = r.going ? `You accepted, with ${r.count} ${r.count === 1 ? 'seat' : 'seats'}.` : 'You sent your regrets.';
    $('.inv').classList.add('is-replied');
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
    $('[data-to]').textContent = `For ${g.name}`;
    $('.inv').classList.remove('is-replied');
    reply.hidden = false; done.hidden = true;
    seats(g.seats, g.seats);
    const before = VV.replies().find((x) => x.code === g.code);
    if (before) { fill(before); thank(before); } else { editing = null; name.value = g.name; if (note) note.value = ''; drawMeals(); }
    return true;
  };

  // Accept or decline on the invitation carries the answer down to the form
  $$('[data-say]').forEach((a) => a.addEventListener('click', () => { reply.going.value = a.dataset.say; sync(); setTimeout(() => (code && !guest ? $('#code') : name).focus({ preventScroll: true }), calm ? 0 : 700); }));

  if (VV.closed()) {
    $('.inv__act').hidden = true;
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
      meals: going && meals ? $$('select', meals).map((s) => s.value) : [], note: note ? note.value.trim() : '',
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
