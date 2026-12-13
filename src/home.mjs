// Renders the Vow & Verse business page.
import { PACKAGES, STYLES } from './couple.mjs';

// Fill this in when the business inbox exists. While it is empty the order form only copies the details.
const ORDER_EMAIL = '';

const peso = (n) => `₱${n.toLocaleString('en-US')}`;

const INCLUDES = {
  essential: {
    line: 'A beautiful, simple digital wedding invitation.',
    list: ['Your formal invitation', 'Simple RSVP and a guest list', 'Names, date and live countdown', 'Your love story', 'Ceremony and reception with maps', 'Up to 10 photos', 'One revision'],
  },
  signature: {
    line: 'The full invitation, with every detail of the day.',
    list: ['Everything in Essential', 'Notes from guests, and a spreadsheet of replies', 'Entourage, schedule and dress code', 'Gift preferences', 'Up to 30 photos', 'Two revisions'],
  },
  luxury: {
    line: 'A highly personalized digital wedding experience.',
    list: ['Everything in Signature', 'Your own monogram and doors that slide open', 'Guest codes and meal choices', 'Save-the-date and wedding FAQ', 'Larger gallery', 'Three revisions and priority support'],
  },
};

// true = included, false = not included, text = how much
const COMPARE = [
  ['Formal invitation in your design', true, true, true],
  ['Online RSVP and guest list', true, true, true],
  ['Countdown, love story, venues and maps', true, true, true],
  ['Photos', 'Up to 10', 'Up to 30', 'Agreed storage'],
  ['Revisions', '1', '2', '3'],
  ['12 months of hosting', true, true, true],
  ['RSVP notifications', false, true, true],
  ['Guest notes, search and spreadsheet', false, true, true],
  ['Entourage, schedule and dress code', false, true, true],
  ['Gift preferences', false, true, true],
  ['Preview card when the link is shared', false, true, true],
  ['Guest codes and meal choices', false, false, true],
  ['Custom monogram and animations', false, false, true],
  ['Save-the-date and wedding FAQ', false, false, true],
  ['Priority support', false, false, true],
];

const FEATURES = [
  ['invitation', 'Your invitation', 'Your names, your families, the date and the place, with the reply one tap away.', 'rafael-and-ines', 'The invitation of a sample site, a portrait beside the wording in cream on deep red, with buttons to accept or decline'],
  ['rsvp', 'Online RSVP', 'Guests accept or decline on the invitation. In every package.', 'gabriel-and-hana', 'The RSVP form of a sample site, asking for a name, a reply, seats and a note'],
  ['story', 'Your love story', 'How you met, the years between, and the question.', 'theo-and-lia', 'The story section of a sample site, with a four-step timeline beside a lagoon photograph'],
  ['details', 'Wedding details', 'Date, times and both venues on one screen.', 'paolo-and-regina', 'The details section of a sample site, ceremony and reception either side of a garden table'],
  ['gallery', 'Photo gallery', 'Your photographs, large, in the order you choose.', 'rafael-and-ines', 'The gallery of a sample site, with a couple running through a sugarcane field'],
  ['directions', 'Venue and directions', 'One tap opens the venue in Google Maps.', 'marco-and-celine', 'The venue section of a sample site, with map links beside a candlelit table'],
];

const STEPS = [
  ['Choose a package', 'Pick one of three, then any extras.'],
  ['Share your story', 'Send your details and photographs.'],
  ['We build it', '3 to 7 business days once everything is in.'],
  ['You review it', 'Check a private preview and ask for changes.'],
  ['Share your link', 'We publish it and you send it to everyone.'],
];

const REASONS = [
  ['Designed around the two of you', 'Your colors, your photographs, your words.'],
  ['Easy for every guest', 'One link to open, with nothing to install.'],
  ['Made for phones first', 'It looks right in the group chat, where most guests will open it.'],
  ['Personal support', 'A person builds your website and answers you.'],
];

const ADDONS = [
  ['Extra revision', 300], ['20 more photos', 300], ['Wedding video', 300], ['Save-the-date card', 500],
  ['Digital invitation', 500, 'a picture of your invitation to post or print'], ['Guest list upload', 500], ['Custom domain setup', 500, 'plus the domain’s own yearly cost'],
  ['Seating arrangement', 800], ['Rush delivery in 48 hours', 1000, 'once all content and payment are in'],
];

const FAQ = [
  ['What is an invitation website?', 'Your wedding invitation as a link. Guests open it on their phones, read the invitation, find the venues and accept or decline right there. Your love story and photographs are in it too.'],
  ['How long does it take?', '3 to 7 business days after we have your complete answers, your photographs and your first payment. Rush delivery takes 48 hours and depends on availability.'],
  ['How do I pay?', 'Half to begin and half before your website is published. You can also pay in full at the start.'],
  ['How much can I customize?', 'You choose a design direction, then we set it in your colors with your own words and photographs. Luxury goes furthest, with your own monogram and animations.'],
  ['How does the RSVP work?', 'Guests enter their name, whether they are coming and how many seats they need, and you see every reply in your guest list. Signature adds notes from guests and a spreadsheet of replies. Luxury adds personal guest codes and meal choices.'],
  ['How many photographs can I use?', 'Up to 10 with Essential and up to 30 with Signature. Luxury has a larger gallery within a storage limit we agree together. You can add 20 more for ₱300.'],
  ['How long does the website stay online?', 'Hosting is included for 12 months. After that you can renew for ₱499 a year.'],
  ['Can we have our own web address?', 'Yes. Setup is ₱500, and the domain itself is paid for separately. Without one, your website sits at our address with your names at the end.'],
];

const cell = (v) => (v === true ? '<span class="yes"></span><span class="visually-hidden">Included</span>' : v === false ? '<span class="no"></span><span class="visually-hidden">Not included</span>' : v);

export function renderHome({ couples, SITE_URL }) {
  const by = (pkg) => couples.filter((c) => c.pkg === pkg);
  const nm = (c) => `${c.a} and ${c.b}`;
  const title = 'Vow &amp; Verse | Wedding Invitation Websites with RSVP';
  const desc = 'Send your wedding invitation as a beautiful website. Guests read it, find the venue and RSVP from one elegant link.';
  const pair = (amp = '&amp;') => `<span class="pair"><span data-name="a">Sofia</span> <span class="amp">${amp}</span> <span data-name="b">Daniel</span></span>`;
  // A photographed card. The front is cut from the scene itself, so it swings open without a seam. Positions are in % of the picture.
  const card = (front, inside) => `<span class="card"><span class="card__in">${inside}</span><span class="leaf"><span class="leaf__f">${front}</span><span class="leaf__b"><span data-initial="a">S</span><span class="amp">&amp;</span><span data-initial="b">D</span></span></span></span>`;
  const pic = (slug, n) => `<img src="assets/photos/${slug}/${n}-sm.webp" alt="" loading="lazy">`;
  const suites = [
    ['classic', 'paolo-and-regina', `<span class="say">Together with their families</span>${pair()}<span class="say">request the honor of your presence</span>`, `${pic('paolo-and-regina', 'hero')}<span class="say">Three in the afternoon, under the old trees</span>`],
    ['minimal', 'kai-and-bea', `${pair()}<span class="say">are getting married.<br>Come hungry.</span>`, `${pic('kai-and-bea', 'close')}<span class="say">One rooftop. Forty chairs.</span>`],
    ['floral', 'gabriel-and-hana', `<span class="say">You are invited to the wedding of</span>${pair()}`, `${pic('gabriel-and-hana', 'hero')}<span class="say">In the garden, at two</span>`],
    ['editorial', 'sebastian-and-noelle', `${pair()}<span class="say">At the last island before the sea</span>`, `${pic('sebastian-and-noelle', 'hero')}<span class="say">Will you come?</span>`],
  ];

  const band = (pkg) => `<section class="pack pack--${pkg}" aria-labelledby="p-${pkg}"><div class="container pack__in">
      <div class="pack__text">
        <h3 id="p-${pkg}">${PACKAGES[pkg].name}</h3>
        <p class="pack__price">₱${PACKAGES[pkg].price}</p>
        <p class="pack__line">${INCLUDES[pkg].line}</p>
        <ul class="ticks">${INCLUDES[pkg].list.map((x) => `<li>${x}</li>`).join('')}</ul>
        <a class="btn btn--line" href="#order" data-pick="${pkg}">Choose ${PACKAGES[pkg].name}</a>
      </div>
      <ul class="shots">${by(pkg).map((c) => `<li><a class="shot" href="${c.slug}/"><span class="shot__img"><img src="assets/shots/${c.slug}.webp" width="1280" height="800" loading="lazy" alt="First screen of the ${nm(c)} sample website"></span><span class="shot__name">${nm(c)}</span><span class="shot__style">${STYLES[c.style]}</span></a></li>`).join('')}</ul>
    </div></section>`;

  const links = '<a href="#samples">Our designs</a><a href="#packages">Packages</a><a href="#how">How it works</a><a href="#faq">FAQ</a>';

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${SITE_URL}/">
<meta property="og:type" content="website">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${SITE_URL}/">
<meta property="og:image" content="${SITE_URL}/assets/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#FFFFFF">
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=Montserrat:wght@400;500;600&family=Marcellus&family=Familjen+Grotesk:wght@600&family=Pinyon+Script&family=Antonio:wght@500&display=swap">
<link rel="preload" as="image" href="assets/suites/wide.webp" media="(min-aspect-ratio: 1001/1000)"><link rel="preload" as="image" href="assets/suites/tall.webp" media="(max-aspect-ratio: 1/1)">
<link rel="stylesheet" href="assets/home.css">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="nav" id="nav"><div class="container nav__in">
  <a class="mark" href="#top" aria-label="Vow and Verse, home">Vow &amp; Verse</a>
  <nav class="links" aria-label="Main">${links}</nav>
  <a class="btn btn--small" href="#order">Create<span class="long">&nbsp;your invitation</span></a>
  <details class="menu"><summary>Menu</summary><nav aria-label="Main">${links}</nav></details>
</div></header>
<script>document.getElementById('nav').classList.toggle('is-top', scrollY < 40)</script>

<main id="main">
<section class="hero" id="top">
  <div class="frame hero__frame"><div class="hero__pic"></div><div class="flames" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
    <button type="button" class="open" id="opener" aria-label="Open or close the sample invitation">${card(`<span class="say">You are invited to the wedding of</span>${pair()}<span class="say">Dinner and dancing to follow</span>`, `<img src="assets/photos/paolo-and-regina/hero.webp" alt="" fetchpriority="low"><span class="in__t">${pair()}<span class="say">We saved you a seat.</span></span>`)}</button></div>
  <div class="container hero__text">
    <h1>Your Love Story Deserves a Beautiful Beginning.</h1>
    <p class="lead">Wedding invitations your guests open on their phones and answer with one tap, with your love story and every detail in the same link.</p>
    <div class="acts"><a class="btn btn--light" href="#order">Create Your Invitation</a><a class="btn btn--ghost" href="#samples">Explore Our Designs</a></div>
  </div>
</section>

<section class="suites" id="designs">
  <div class="container suites__head"><h2>See your names on the card</h2>
    <form class="try" id="try" aria-label="See your names in each design">
      <label for="na" class="visually-hidden">First name</label><input id="na" maxlength="14" value="Sofia" autocomplete="off" spellcheck="false">
      <span class="amp" aria-hidden="true">&amp;</span>
      <label for="nb" class="visually-hidden">Second name</label><input id="nb" maxlength="14" value="Daniel" autocomplete="off" spellcheck="false">
    </form></div>
  <ul class="suites__row" id="suites">${suites.map(([st, slug, front, inside]) => `<li class="suite suite--${st}"><a href="${slug}/" aria-label="${STYLES[st]}, open the ${slug.split('-and-').map((x) => x[0].toUpperCase() + x.slice(1)).join(' and ')} sample"><span class="suite__stage" aria-hidden="true"><span class="suite__clip"><span class="frame"><img src="assets/suites/${st}.webp" width="1120" height="1500" alt=""></span></span><span class="frame">${card(front, inside)}</span></span><span class="suite__cap"><span class="suite__n">${STYLES[st]}</span><span class="suite__go">See the full sample</span></span></a></li>`).join('')}</ul>
</section>

<section class="parts" id="features"><div class="container">
  <div class="parts__head"><h2>More Than an Invitation. A Celebration of Your Love.</h2>
  <p>Your invitation and your RSVP come first. Your story, your photographs and the way there follow, all behind one link.</p></div>
  <div class="parts__in">
    <ul class="parts__list">${FEATURES.map(([k, t, d], i) => `<li><button type="button" data-part="${k}" aria-pressed="${!i}"><span class="parts__t">${t}</span><span class="parts__d">${d}</span></button></li>`).join('')}</ul>
    <div class="parts__view">${FEATURES.map(([k, , , s, alt], i) => `<a href="${s}/" data-view="${k}"${i ? ' hidden' : ''}><img src="assets/shots/part-${k}.webp" width="1120" height="700" loading="lazy" alt="${alt}"></a>`).join('')}</div>
  </div>
</div></section>

<div id="samples" class="samples">
  <div class="container samples__head"><h2>Twelve sample invitations, four for every package</h2>
  <p>Open any of them and read the invitation. Accept or decline as a guest, then see your reply in the couple’s guest list. The couples are invented and the photographs were made with AI, so no real wedding is on show.</p></div>
  ${['essential', 'signature', 'luxury'].map(band).join('\n  ')}
</div>

<section class="compare" id="packages"><div class="container">
  <h2>Compare the packages</h2>
  <p class="compare__sub">Prices are in Philippine pesos. Signature is the one we recommend for most weddings, because it adds the schedule, dress code, entourage and gifts your guests will ask about.</p>
  <table><thead><tr><th scope="col"><span class="visually-hidden">What you get</span></th>${['essential', 'signature', 'luxury'].map((p) => `<th scope="col"${p === 'signature' ? ' class="rec"' : ''}><span class="th__n">${PACKAGES[p].name}</span><span class="th__p">₱${PACKAGES[p].price}</span>${p === 'signature' ? '<span class="th__r">Recommended</span>' : ''}</th>`).join('')}</tr></thead>
  <tbody>${COMPARE.map(([t, a, b, c]) => `<tr><th scope="row">${t}</th><td>${cell(a)}</td><td class="rec">${cell(b)}</td><td>${cell(c)}</td></tr>`).join('')}</tbody></table>
</div></section>

<section class="how" id="how"><div class="container how__in">
  <div class="how__pic"><img src="assets/photos/andres-and-sofia/rings.webp" loading="lazy" alt="Two wedding rings"></div>
  <div><h2>From your story to a link in five steps</h2>
  <ol class="steps">${STEPS.map(([t, d]) => `<li><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol></div>
</div></section>

<section class="why"><div class="container">
  <h2>Why Vow &amp; Verse</h2>
  <dl>${REASONS.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl>
</div></section>

<section class="order" id="order"><div class="container">
  <h2>Create your invitation</h2>
  <form class="order__in" id="orderform" data-email="${ORDER_EMAIL}" novalidate>
    <div class="order__form">
      <fieldset class="pick"><legend>Package</legend>${Object.entries(PACKAGES).map(([k, p]) => `<label><input type="radio" name="pkg" value="${p.name}" data-price="${p.price.replace(',', '')}" data-key="${k}"${k === 'signature' ? ' checked' : ''}><span class="pick__n">${p.name}</span><span class="pick__p">₱${p.price}</span></label>`).join('')}</fieldset>
      <fieldset class="adds"><legend>Extras</legend>${ADDONS.map(([t, p, n]) => `<label><input type="checkbox" name="add" value="${t}" data-price="${p}"><span>${t}${n ? `<small>${n}</small>` : ''}</span><span class="adds__p">${peso(p)}</span></label>`).join('')}</fieldset>
      <div class="two">
        <div class="f"><label for="oa">Your name</label><input id="oa" name="a" autocomplete="given-name" required aria-describedby="oa-e"><p class="err" id="oa-e" hidden>Enter your name.</p></div>
        <div class="f"><label for="ob">Your partner’s name</label><input id="ob" name="b" autocomplete="off" required aria-describedby="ob-e"><p class="err" id="ob-e" hidden>Enter your partner’s name.</p></div>
        <div class="f"><label for="od">Wedding date</label><input id="od" name="date" type="date"></div>
        <div class="f"><label for="os">Design</label><select id="os" name="style">${Object.values(STYLES).map((s) => `<option>${s}</option>`).join('')}<option>Help me choose</option></select></div>
      </div>
    </div>
    <div class="sum">
      <p>Your total</p>
      <p class="sum__t" id="total" aria-live="polite">₱2,999</p>
      <p class="sum__h">Half to begin, <span id="half">₱1,500</span>. The rest before it goes live.</p>
      <ul class="sum__list" id="lines"><li><span>Signature</span><span>₱2,999</span></li></ul>
      <p class="sum__url">Your link would end in <strong id="slug">/your-names</strong></p>
      <button class="btn btn--light" type="submit">${ORDER_EMAIL ? 'Email my order' : 'Copy my order details'}</button>
      <p class="sum__note" id="note" role="status">${ORDER_EMAIL ? 'This opens your email app with everything filled in.' : 'Online ordering opens soon. For now this copies your order as text, and nothing is sent or charged.'}</p>
    </div>
  </form>
</div></section>

<section class="faq" id="faq"><div class="container faq__in">
  <h2>Questions couples ask first</h2>
  <div>${FAQ.map(([q, a], i) => `<details${i ? '' : ' open'}><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>
</div></section>

<section class="end"><img src="assets/photos/theo-and-lia/water.webp" loading="lazy" alt=""><div class="container">
  <h2>Let’s Make Your Forever a Little More Beautiful.</h2>
  <a class="btn btn--light" href="#order">Create Your Invitation</a>
</div></section>
</main>

<footer class="foot"><div class="container">
  <p class="foot__line">Your Love Story, Beautifully Told.</p>
  <div class="foot__row"><nav aria-label="Footer">${links}<a href="#order">Create your invitation</a></nav>
  <p>© ${new Date().getFullYear()} Vow &amp; Verse. Sample couples are fictional and their photographs are AI-generated.</p></div>
</div></footer>
<script src="assets/home.js" defer></script>
</body>
</html>
`;
}
