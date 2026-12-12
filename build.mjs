// Builds the whole site into docs/. Run: npm run build
import fs from 'node:fs';
import path from 'node:path';
import { renderCouple, renderGuestList, ics, PACKAGES, STYLES, dateParts } from './src/couple.mjs';
import { renderHome } from './src/home.mjs';

const SITE_URL = 'https://kitkityanihh.github.io/vow-and-verse';
const out = 'docs';
const photos = JSON.parse(fs.readFileSync('src/photos.json', 'utf8'));
const order = ['essential', 'signature', 'luxury'];
const styles = ['classic', 'minimal', 'floral', 'editorial'];

const couples = fs.readdirSync('src/couples').filter((f) => f.endsWith('.json'))
  .map((f) => ({ file: f, ...JSON.parse(fs.readFileSync(path.join('src/couples', f), 'utf8')) }))
  .sort((a, b) => order.indexOf(a.pkg) - order.indexOf(b.pkg) || styles.indexOf(a.style) - styles.indexOf(b.style));

// Every slug must be unique, url-safe and clear of the site's own folders
const seen = new Set(['assets']);
for (const c of couples) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(c.slug)) throw new Error(`Bad slug "${c.slug}" in ${c.file}`);
  if (seen.has(c.slug)) throw new Error(`Slug "${c.slug}" is already taken (${c.file})`);
  if (!PACKAGES[c.pkg] || !STYLES[c.style]) throw new Error(`Unknown package or style in ${c.file}`);
  seen.add(c.slug);
}

const write = (p, s) => { const f = path.join(out, p); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };

couples.forEach((c, i) => {
  write(`${c.slug}/index.html`, renderCouple(c, photos, SITE_URL, couples[(i + 1) % couples.length]));
  if (c.pkg !== 'essential') write(`${c.slug}/guests/index.html`, renderGuestList(c));
  if (c.pkg === 'luxury') write(`${c.slug}/save-the-date.ics`, ics(c));
});

write('index.html', renderHome({ couples, SITE_URL, dateParts }));
fs.cpSync('src/static', path.join(out, 'assets'), { recursive: true });
write('.nojekyll', '');
const home = new URL(SITE_URL).pathname;
write('404.html', `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Page not found | Vow &amp; Verse</title><link rel="icon" href="${home}/assets/favicon.svg"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=Montserrat:wght@400;500&display=swap"><link rel="stylesheet" href="${home}/assets/home.css"></head><body><main class="container lost"><a class="mark" href="${home}/">Vow &amp; Verse</a><h1>This wedding website is not here.</h1><p class="lead">Check the spelling of the names in the link, or ask the couple to send it again.</p><a class="btn" href="${home}/">Go to Vow &amp; Verse</a></main></body></html>`);
console.log(`Built the home page and ${couples.length} couple sites.`);
