// Renders one couple's website from its JSON file.
// The package decides which sections exist; the style and theme decide how they look.

export const PACKAGES = {
  essential: { name: 'Essential', price: '1,499' },
  signature: { name: 'Signature', price: '2,999' },
  luxury: { name: 'Luxury', price: '4,999' },
};

export const STYLES = {
  classic: 'Classic Elegance',
  minimal: 'Modern Minimalist',
  floral: 'Romantic Floral',
  editorial: 'Luxury Editorial',
};

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const font = (f, w) => `family=${f.replace(/ /g, '+')}${w ? `:wght@${w}` : ''}`;

const WEIGHTS = {
  'EB Garamond': '400;500', 'Familjen Grotesk': '400;600', Karla: '400;600', Newsreader: '300;400',
  'Hanken Grotesk': '400;600', 'Libre Caslon Text': '400;700', 'Bricolage Grotesque': '400;700',
  Spectral: '300;400;500', 'Bodoni Moda': '400;500', Jost: '400;500', Mulish: '400;600', Figtree: '400;600', Antonio: '400;600',
};

export function dateParts(iso) {
  const d = new Date(`${iso}:00+08:00`);
  const f = (o) => new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Manila', ...o }).format(d);
  return {
    iso: `${iso}:00+08:00`,
    long: f({ month: 'long', day: 'numeric', year: 'numeric' }),
    weekday: f({ weekday: 'long' }),
    day: f({ day: 'numeric' }),
    month: f({ month: 'long' }),
    year: f({ year: 'numeric' }),
    num: [f({ day: '2-digit' }), f({ month: '2-digit' }), f({ year: '2-digit' })],
    ics: d.toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z',
    icsEnd: new Date(+d + 8 * 36e5).toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z',
  };
}

export function ics(c) {
  const d = dateParts(c.date);
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Vow and Verse//Sample//EN', 'BEGIN:VEVENT',
    `UID:${c.slug}@vow-and-verse-sample`, `DTSTAMP:${d.ics}`, `DTSTART:${d.ics}`, `DTEND:${d.icsEnd}`,
    `SUMMARY:${c.a} and ${c.b}'s wedding (sample)`, `LOCATION:${c.place.replace(/,/g, '\\,')}`, 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
}

export function renderCouple(c, photos, siteUrl, next) {
  const P = photos[c.slug];
  const d = dateParts(c.date);
  const sig = c.pkg !== 'essential';
  const lux = c.pkg === 'luxury';
  const base = `../assets/photos/${c.slug}`;
  const names = `${c.a} &amp; ${c.b}`;
  const plain = `${c.a} and ${c.b}`;

  const ALT = {
    hero: `${plain} on their wedding day in ${c.place}`, close: `${plain}, close together`, wide: `${plain} seen from a distance`,
    walk: `${plain} walking together`, portrait: `A portrait of ${plain}`, table: 'The wedding table, set and lit', venue: 'The ceremony space before guests arrive',
    church: 'The cathedral aisle lined with white flowers', rings: 'The wedding rings', bouquet: 'The bridal bouquet', kalesa: `${plain} riding in a kalesa`,
    boards: `${plain} sitting on surfboards under the palms`, aerial: 'The shoreline from above, with a row of chairs', pines: `${plain} walking between pine trees in fog`,
    run: `${plain} running past the old columns at sunset`, stairs: `${plain} on the grand staircase`, boat: `${plain} at the bow of a bangka`,
    water: `${plain} walking into the shallows`, dance: `${plain} dancing in the glasshouse`, flowers: 'Peonies, roses and ranunculus against a dark wall',
    house: `${plain} in the doorway of a stone house`, road: `${plain} walking a winding coastal road`,
  };
  const img = (n, { sizes = '(min-width: 60rem) 50vw, 100vw', eager = false } = {}) => {
    const m = P[n];
    return `<img src="${base}/${n}.webp" srcset="${base}/${n}-sm.webp ${m.sm}w, ${base}/${n}.webp ${m.w}w" sizes="${sizes}" width="${m.w}" height="${m.h}" alt="${esc(ALT[n] || plain)}"${eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}>`;
  };
  const map = (v) => `https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(v.q)}`;
  const mono = `<span class="mono" aria-hidden="true"><span>${c.a[0]}</span><i></i><span>${c.b[0]}</span></span>`;

  const links = [['story', 'Our story'], ['details', 'Details'], sig && ['schedule', 'Schedule'], ['gallery', 'Gallery'], lux && ['faq', 'Questions']].filter(Boolean);

  const countdown = `<dl class="count" data-count="${d.iso}" aria-label="Time until the wedding">
        <div><dt>days</dt><dd data-u="d">00</dd></div><div><dt>hours</dt><dd data-u="h">00</dd></div><div><dt>minutes</dt><dd data-u="m">00</dd></div><div><dt>seconds</dt><dd data-u="s">00</dd></div>
      </dl>`;

  const hero = `<section class="hero hero--${c.hero}" id="top">
    ${c.hero === 'dusk' ? `<div class="hero__bg">${img('flowers', { sizes: '100vw', eager: true })}</div>` : ''}
    <div class="hero__media">${img('hero', { sizes: ['full', 'horizon', 'ballroom', 'quiet', 'film'].includes(c.hero) ? '100vw' : '(min-width: 60rem) 50vw, 100vw', eager: true })}</div>
    ${c.flora ? `<img class="flora flora--a" src="../assets/flora/${c.flora}.webp" alt="" aria-hidden="true"><img class="flora flora--b" src="../assets/flora/${c.flora}.webp" alt="" aria-hidden="true">` : ''}
    <div class="hero__text">
      ${lux ? mono : ''}
      <h1 class="names"><span class="n n1">${c.a}</span> <span class="amp">&amp;</span> <span class="n n2">${c.b}</span></h1>
      <p class="hero__when"><time datetime="${d.iso}"><span>${d.weekday}, </span>${d.long}</time><span class="hero__where">${c.place}</span></p>
      ${countdown}
    </div>
  </section>`;

  const welcome = sig ? `<section class="sec welcome"><div class="wrap"><p class="welcome__big">${c.welcome}</p><p class="welcome__sign names-small">${names}</p></div></section>`
    : `<section class="sec welcome"><div class="wrap"><p class="welcome__big">${c.intro}</p></div></section>`;

  const story = `<section class="sec story${lux ? ' story--time' : ''}" id="story"><div class="wrap story__in">
    <figure class="story__pic">${img(c.storyImg)}</figure>
    <div class="story__txt"><h2>Our story</h2>
      <ol class="chapters">${c.story.map((s) => `<li>${s.y ? `<span class="yr">${s.y}</span>` : ''}<div><h3>${s.t}</h3><p>${s.x}</p></div></li>`).join('')}</ol>
    </div></div></section>`;

  const band = `<figure class="band">${img(c.band, { sizes: '100vw' })}</figure>`;

  const venue = (v, label) => `<article class="venue"><h3>${label}</h3><p class="venue__t">${v.time}</p><p class="venue__n">${v.venue}</p><p>${v.address}</p><a class="lnk" href="${map(v)}" target="_blank" rel="noopener">Open in Google Maps</a></article>`;
  const details = `<section class="sec details" id="details"><div class="wrap">
    <h2>${d.weekday}, ${d.month} ${d.day}</h2>
    <div class="details__in"><figure class="details__pic">${img(c.details)}</figure>${venue(c.ceremony, 'Ceremony')}${venue(c.reception, 'Reception')}</div></div></section>`;

  const save = lux ? `<section class="sec save"><div class="wrap save__in"><p class="save__date" aria-hidden="true">${d.num.map((n) => `<span>${n}</span>`).join('')}</p>
    <div><h2>Save the date</h2><p>${c.intro}</p><a class="btn" href="save-the-date.ics" download>Add to my calendar</a></div></div></section>` : '';

  const schedule = sig ? `<section class="sec schedule field" id="schedule"><div class="wrap"><h2>The day, hour by hour</h2>
    <ol class="sched">${c.schedule.map(([t, w, p]) => `<li><time>${t}</time><h3>${w}</h3><p>${p}</p></li>`).join('')}</ol></div></section>` : '';

  const entourage = sig ? `<section class="sec entourage"><div class="wrap"><h2>Standing with us</h2>
    <dl class="ent">${c.entourage.map(([r, n]) => `<div><dt>${r}</dt>${n.map((x) => `<dd>${x}</dd>`).join('')}</div>`).join('')}</dl></div></section>` : '';

  const dress = sig ? `<section class="sec dress"><div class="wrap dress__in">
    <div class="dress__a"><h2>What to wear</h2><p>${c.dress.x}</p><ul class="sw">${c.dress.colors.map(([n, h], i) => `<li><span class="sw__c sw__${i + 1}"></span>${n}</li>`).join('')}</ul></div>
    <div class="dress__b"><h2>Gifts</h2><p>${c.registry.x}</p><ul class="gifts">${c.registry.items.map((x) => `<li>${x}</li>`).join('')}</ul></div></div></section>` : '';

  const gal = `<section class="sec gallery" id="gallery"><div class="wrap"><h2>Photographs</h2></div>
    <div class="gal gal--${c.gallery.length}">${c.gallery.map((n, i) => `<button type="button" class="g g${i + 1}" data-full="${base}/${n}.webp" aria-label="Enlarge: ${esc(ALT[n])}">${img(n, { sizes: '(min-width: 60rem) 40vw, 80vw' })}</button>`).join('')}</div></section>`;

  const faq = lux ? `<section class="sec faq" id="faq"><div class="wrap faq__in"><h2>Good to know</h2><div>${c.faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></div></section>` : '';

  const seats = Array.from({ length: sig ? c.rsvp.max : 0 }, (_, i) => `<option value="${i + 1}">${i + 1}</option>`).join('');
  const rsvp = sig ? `<section class="sec rsvp field" id="rsvp"><div class="wrap rsvp__in">
    <div class="rsvp__a"><h2>Will you be there?</h2><p>Please reply by ${c.rsvp.by}.</p>
    ${lux ? `<form class="code" data-guests='${esc(JSON.stringify(c.guests))}' novalidate><label for="code">Your invitation code</label><div class="row"><input id="code" name="code" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-describedby="code-help"><button class="btn btn--q" type="submit">Find my seats</button></div><p class="help" id="code-help" role="status">Try the sample codes ${c.guests.map((g) => g.code).join(' or ')}.</p></form>` : ''}</div>
    <form class="reply" novalidate>
      <div class="f"><label for="rname">Full name</label><input id="rname" name="name" autocomplete="name" required aria-describedby="rname-e"><p class="help err" id="rname-e"></p></div>
      <fieldset class="f seg"><legend>Your reply</legend><input type="radio" name="going" id="y" value="yes" checked><label for="y">Joyfully accepts</label><input type="radio" name="going" id="n" value="no"><label for="n">Regretfully declines</label></fieldset>
      <div class="f going"><label for="rcount">Seats</label><select id="rcount" name="count">${seats}</select></div>
      ${lux ? `<div class="f going"><label for="meal">Meal</label><select id="meal" name="meal">${c.meals.map((m) => `<option>${m}</option>`).join('')}</select></div>` : ''}
      <div class="f f--w"><label for="note">${lux ? 'Allergies, or a note to us' : 'A note to us'} (optional)</label><textarea id="note" name="note" rows="3"></textarea></div>
      <div class="f f--w"><button class="btn" type="submit">Send reply</button><p class="help" data-out role="status"></p></div>
    </form></div></section>` : '';

  const t = c.theme;
  const fams = [...new Set([t.display, t.body, t.names].filter(Boolean))].map((f) => font(f, WEIGHTS[f])).join('&amp;');
  const serif = (f) => (/Grotesk|Grotesque|Karla|Jost|Mulish|Figtree|Antonio|Tenor/.test(f) ? 'ui-sans-serif, system-ui, sans-serif' : 'Georgia, serif');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${names} | ${d.long}</title>
<meta name="description" content="${esc(c.intro)} ${d.long}, ${c.place}. A sample wedding website by Vow &amp; Verse.">
<meta name="robots" content="noindex">
<meta name="theme-color" content="${t.paper}">
<meta property="og:title" content="${names}, ${d.long}">
<meta property="og:description" content="${esc(c.intro)}">
<meta property="og:image" content="${siteUrl}/assets/photos/${c.slug}/${c.band}.webp">
<meta property="og:type" content="website">
<link rel="icon" href="../assets/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${fams}&amp;display=swap">
<link rel="stylesheet" href="../assets/couple.css">
<style>:root{--color-paper:${t.paper};--color-paper-2:${t.paper2};--color-ink:${t.ink};--color-ink-2:${t.ink2};--color-accent:${t.accent};--color-accent-ink:${t.accentInk};--color-rule:${t.rule};--color-field:${t.field};--color-field-ink:${t.fieldInk};--font-display:"${t.display}",${serif(t.display)};--font-body:"${t.body}",${serif(t.body)};--font-names:${t.names ? `"${t.names}",cursive` : 'var(--font-display)'};--body-size:${t.bodySize};${sig ? c.dress.colors.map(([, h], i) => `--sw-${i + 1}:${h}`).join(';') : ''}}</style>
<script>document.documentElement.classList.add('js');if(/[?&]shot/.test(location.search))document.documentElement.classList.add('shot');</script>
</head>
<body class="s-${c.style} p-${c.pkg} c-${c.slug}">
<a class="skip" href="#main">Skip to content</a>
<aside class="vv" aria-label="About this sample"><p>Sample website. ${PACKAGES[c.pkg].name} package, ${STYLES[c.style]} design.</p><a href="../#samples">Back to Vow &amp; Verse</a></aside>
<header class="nav"><a class="nav__n" href="#top" aria-label="${plain}, back to top">${c.a[0]}<span>&amp;</span>${c.b[0]}</a>
  <nav aria-label="Main">${links.map(([h, l]) => `<a href="#${h}">${l}</a>`).join('')}</nav>
  ${sig ? '<a class="btn btn--s" href="#rsvp">RSVP</a>' : '<a class="btn btn--s" href="#details">Get directions</a>'}</header>
${lux ? `<template id="opening"><div class="open open--${c.opening}" role="dialog" aria-modal="true" aria-label="Invitation"><div class="open__p open__p1"></div><div class="open__p open__p2"></div><div class="open__c">${mono}<p class="names">${c.a} <span class="amp">&amp;</span> ${c.b}</p><button class="btn" type="button">Open the invitation</button></div></div></template>` : ''}
<main id="main">
${[hero, welcome, story, band, details, save, schedule, entourage, dress, gal, faq, rsvp].filter(Boolean).join('\n')}
</main>
<footer class="foot"><p class="names">${c.a} <span class="amp">&amp;</span> ${c.b}</p><p>${d.long}, ${c.place}</p>
  <p class="foot__v">${plain} are a fictional couple and their photographs were made with AI. <a href="../#samples">See all 12 samples</a> or <a href="../${next.slug}/">open the next one, ${next.a} and ${next.b}</a>.</p></footer>
<dialog class="lb" aria-label="Photograph"><img alt=""><button type="button" class="btn" data-x>Close</button></dialog>
<script src="../assets/couple.js" defer></script>
</body></html>
`;
}
