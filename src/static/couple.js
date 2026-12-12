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

// Gallery lightbox
const lb = $('.lb');
$$('.g').forEach((b) => b.addEventListener('click', () => {
  const im = $('img', lb);
  im.src = b.dataset.full;
  im.alt = $('img', b).alt;
  lb.showModal();
}));
lb.addEventListener('click', (e) => { if (e.target === lb || e.target.closest('[data-x]')) lb.close(); });

// Invitation codes (Luxury). On a real site the list lives on the server, never in the page.
const code = $('.code');
const name = $('#rname');
const count = $('#rcount');
if (code) {
  const guests = JSON.parse(code.dataset.guests);
  const help = $('#code-help');
  const input = $('#code');
  const find = () => {
    const g = guests.find((x) => x.code === input.value.trim().toUpperCase());
    input.toggleAttribute('aria-invalid', !g);
    if (!g) { help.textContent = `We could not find that code. Try ${guests.map((x) => x.code).join(' or ')}.`; return; }
    help.textContent = `Welcome, ${g.name}. We have saved ${g.seats} ${g.seats === 1 ? 'seat' : 'seats'} for you.`;
    count.innerHTML = Array.from({ length: g.seats }, (_, i) => `<option value="${i + 1}">${i + 1}</option>`).join('');
    count.value = g.seats;
    if (!name.value) name.value = g.name;
  };
  code.addEventListener('submit', (e) => { e.preventDefault(); find(); });
  const q = new URLSearchParams(location.search).get('guest');
  if (q) { input.value = q; find(); }
}

// Reply form. Samples validate like the real thing but send nothing.
const reply = $('.reply');
if (reply) {
  const out = $('[data-out]', reply);
  reply.addEventListener('change', () => {
    const no = reply.going.value === 'no';
    $$('.going', reply).forEach((f) => (f.hidden = no));
  });
  reply.addEventListener('submit', (e) => {
    e.preventDefault();
    const ok = name.value.trim().length > 1;
    name.toggleAttribute('aria-invalid', !ok);
    $('#rname-e').textContent = ok ? '' : 'Write the name on your invitation.';
    if (!ok) { out.textContent = ''; name.focus(); return; }
    out.textContent = 'This is a sample, so nothing was sent. On your own website, this reply goes to your guest list.';
  });
}

// One quiet reveal, Luxury only
if (document.body.classList.contains('p-luxury') && !calm && !shot && 'IntersectionObserver' in window) {
  const els = $$('.story__pic, .band, .details__pic, .chapters li, .sched li, .g');
  els.forEach((e) => { if (e.getBoundingClientRect().top > innerHeight) e.classList.add('rv'); });
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rv').forEach((e) => io.observe(e));
}
