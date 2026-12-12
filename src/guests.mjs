// The couple's side of a wedding website: who replied, how many seats, which meals.

// Example replies so the list is not empty. Names come from the couple's own entourage.
export function examples(c) {
  const people = (c.rsvp.examples || c.entourage.flatMap(([, n]) => n)).filter((n) => !/,| and /.test(n)).slice(0, 5);
  const notes = c.pkg === 'essential' ? Array(5).fill('') : ['', 'No shellfish for me, please.', '', 'Save me a dance.', ''];
  return people.map((name, i) => {
    const going = i !== 2;
    const count = going ? (i % 2 ? 1 : Math.min(2, c.rsvp.max)) : 0;
    return { id: `example-${i + 1}`, name, going, count, meals: c.meals ? Array.from({ length: count }, (_, k) => c.meals[(i + k) % c.meals.length]) : [], note: notes[i], code: '', at: '', example: true };
  });
}

export const config = (c) => JSON.stringify({
  slug: c.slug, couple: `${c.a} and ${c.b}`, rsvpBy: c.rsvp.by, max: c.rsvp.max, meals: c.meals || null, notes: c.pkg !== 'essential', guests: c.guests || [], examples: examples(c),
}).replace(/</g, '\\u003c');

export function renderGuests(c, { head, plain }) {
  const lux = c.pkg === 'luxury';
  const sig = c.pkg !== 'essential'; // Essential has the plain list: who, reply, seats
  return `${head}
<link rel="stylesheet" href="../../assets/guests.css">
</head>
<body class="s-${c.style} p-${c.pkg} c-${c.slug} desk">
<a class="skip" href="#main">Skip to content</a>
<header class="nav"><a class="nav__n" href="../" aria-label="${plain}, back to the website">${c.a[0]}<span>&amp;</span>${c.b[0]}</a><a class="lnk" href="../#rsvp">Back to the website</a></header>
<main id="main" class="wrap">
  <h1>Guest list</h1>
  <p class="desk__lead">Only ${plain} would see this page, behind a password. It starts with a few example replies, and any reply you send from this browser joins them.</p>
  <dl class="tally" id="tally"></dl>
  ${lux ? `<section class="block"><h2>Invitations</h2>
    <form class="add" id="add" novalidate><div><label for="gname">Guest or family</label><input id="gname" autocomplete="off" aria-describedby="gname-e"></div><div><label for="gseats">Seats</label><input id="gseats" type="number" min="1" max="12" value="2"></div><button class="btn" type="submit">Create invitation</button><p class="help" id="gname-e" role="status"></p></form>
    <div class="scroll"><table><thead><tr><th scope="col">Guest</th><th scope="col">Code</th><th scope="col">Seats</th><th scope="col">Status</th><th scope="col"><span class="vh">Link</span></th></tr></thead><tbody id="invites"></tbody></table></div></section>` : ''}
  <section class="block"><h2>Replies</h2>
    ${sig ? `<div class="tools"><div><label for="q">Search by name</label><input id="q" type="search" autocomplete="off"></div><div><label for="show">Show</label><select id="show"><option value="all">Everyone</option><option value="yes">Coming</option><option value="no">Not coming</option></select></div><button class="btn" type="button" id="csv">Download as spreadsheet</button></div>` : ''}
    <div class="scroll"><table><thead><tr><th scope="col">Name</th><th scope="col">Reply</th><th scope="col">Seats</th>${lux ? '<th scope="col">Meals</th>' : ''}${sig ? '<th scope="col">Note</th>' : ''}<th scope="col"><span class="vh">Remove</span></th></tr></thead><tbody id="rows"></tbody></table></div>
    <p class="help" id="none" role="status"></p></section>
  <p class="desk__end">Replies are kept in this browser only. <button type="button" class="plain" id="reset">Start again with the examples</button></p>
</main>
<script type="application/json" id="wedding">${config(c)}</script>
<script src="../../assets/store.js" defer></script><script src="../../assets/guests.js" defer></script>
</body></html>
`;
}
