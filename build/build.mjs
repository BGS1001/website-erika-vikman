// npm run build: data/ + templates + static/ -> dist/. No dependencies.
import { mkdirSync, rmSync, writeFileSync, readFileSync, cpSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname } from 'node:path';
import { LANGS, speak, site, shows, releases, products, strings, people, story, stockDate } from './lib.mjs';
import { shell } from './parts.mjs';
import * as P from './pages.mjs';

const OUT = 'dist', t0 = Date.now();
const put = (file, data) => { const f = `${OUT}/${file}`; mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, data); };
const hash = s => createHash('sha256').update(s).digest('hex').slice(0, 10);

// Every text exists in both languages, or the build stops here.
(function both(v, at) {
  if (!v || typeof v !== 'object') return;
  if ('en' in v !== 'fi' in v && !Array.isArray(v) && !at.endsWith('mean')) throw new Error(`Only one language at ${at}`);
  for (const [k, x] of Object.entries(v)) both(x, `${at}.${k}`);
})({ strings, shows, releases, people, story }, 'data');

rmSync(OUT, { recursive: true, force: true });
cpSync('static', OUT, { recursive: true });

const css = readFileSync('src/site.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, '').replace(/\s*([{};,>])\s*/g, '$1').replace(/;}/g, '}').replace(/:\s+/g, ':');
const confess = readFileSync('src/confess.js', 'utf8'), confessName = `/assets/confess.${hash(confess)}.js`;
const js = readFileSync('src/site.js', 'utf8').replace('__CONFESS__', confessName), jsName = `/assets/site.${hash(js)}.js`;
put(confessName.slice(1), confess); put(jsName.slice(1), js);

const made = [];
const page = (S, p) => {
  const html = shell(S, p).replace('__CSS__', () => css).replace('__JS__', jsName);
  const path = S.to(p.path), file = path === '/' ? 'index.html' : path === '/fi' ? 'fi/index.html' : path.slice(1) + '.html';
  put(file, html); if (!p.noindex) made.push({ path: p.path, lang: S.lang });
};
for (const lang of LANGS) {
  const S = speak(lang);
  for (const f of [P.home, P.tour, P.music, P.video, P.storyPage, P.peoplePage, P.shop, P.bag, P.table, P.contact, P.pressPage]) page(S, f(S));
  releases.forEach((r, i) => page(S, P.release(S, r, i)));
  products.forEach(p => page(S, P.product(S, p)));
  ['delivery', 'faq', 'credits', 'privacy'].forEach(k => page(S, P.plain(S, k)));
  if (lang === 'en') page(S, P.lost(S, speak('fi')));
  // one calendar file per night
  for (const n of shows.upcoming) {
    const d = n.date.replace(/-/g, ''), time = n.doors || n.start, next = new Date(Date.parse(n.date) + 864e5).toISOString().slice(0, 10).replace(/-/g, ''), e = s => String(s).replace(/([,;\\])/g, '\\$1');
    put(`cal/${lang}-${n.date}.ics`, ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Erika Vikman//Tour//EN', 'BEGIN:VEVENT', `UID:${d}@erika-vikman-tour`, `DTSTAMP:${stockDate.replace(/-/g, '')}T000000Z`, time ? `DTSTART:${d}T${time.replace(':', '')}00` : `DTSTART;VALUE=DATE:${d}`, time ? `DURATION:PT3H` : `DTEND;VALUE=DATE:${next}`, `SUMMARY:${e(`Erika Vikman, ${S.pick(n.city)}`)}`, `LOCATION:${e([S.pick(n.venue), n.address, n.postal, S.pick(n.place || n.city)].filter(Boolean).join(', '))}`, `URL:${n.tickets}`, 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n'));
  }
}

// The bag checks prices and stock against this before it goes to the checkout.
put('shop.json', JSON.stringify({ taken: stockDate, v: Object.fromEntries(products.flatMap(p => p.variants.map(v => [v.id, [v.price, v.stock ? 1 : 0]]))) }));

const paths = [...new Set(made.map(m => m.path))];
const full = (p, l) => site.url + speak(l).to(p).replace(/^\/$/, '');
put('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${paths.filter(p => p !== '/bag').flatMap(p => LANGS.map(l => `<url><loc>${full(p, l)}</loc>${LANGS.map(a => `<xhtml:link rel="alternate" hreflang="${a}" href="${full(p, a)}"/>`).join('')}</url>`)).join('\n')}\n</urlset>\n`);
put('robots.txt', site.accepted ? `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n` : '# Every page says noindex until the artist accepts the site (data/site.json, "accepted").\n# Crawling stays open on purpose: a robot that may not enter never reads the noindex.\nUser-agent: *\nAllow: /\n');
put('site.webmanifest', JSON.stringify({ name: site.name, short_name: 'Erika', start_url: '/', display: 'minimal-ui', background_color: '#3A9FD4', theme_color: '#3A9FD4', icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }] }));
if (!existsSync(`${OUT}/img/cross-420.avif`)) throw new Error('Pictures are missing. Run npm run images.');
console.log(`${made.length + 1} pages, css ${(css.length / 1024).toFixed(1)} KB, js ${(js.length / 1024).toFixed(1)} KB + ${(confess.length / 1024).toFixed(1)} KB, ${Date.now() - t0} ms`);
