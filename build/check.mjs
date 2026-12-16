// npm run check: walks every built page without a browser or a network and stops the build on any problem.
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
const OUT = process.argv[2] || 'dist', site = JSON.parse(readFileSync('data/site.json', 'utf8')), shop = JSON.parse(readFileSync('data/products.json', 'utf8')), releases = JSON.parse(readFileSync('data/releases.json', 'utf8')), conf = JSON.parse(readFileSync('vercel.json', 'utf8'));
const walk = d => readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]);
const files = walk(OUT).map(f => '/' + relative(OUT, f).replace(/\\/g, '/')), has = new Set(files), html = files.filter(f => f.endsWith('.html'));
const bad = [], err = (f, m) => bad.push(`${f}: ${m}`), count = { pages: html.length, links: 0, outside: 0, pictures: 0, schema: 0, redirects: 0 };
const addr = f => f === '/index.html' ? '/' : f.replace(/\/index\.html$/, '').replace(/\.html$/, '');
const pages = new Map(html.map(f => [addr(f), readFileSync(join(OUT, f), 'utf8')])), ids = new Map();
const attr = (tag, n) => { const m = tag.match(new RegExp(`\\s${n}(?:="([^"]*)")?(?=[\\s>/])`)); return m ? m[1] ?? '' : null; }, un = s => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"');
for (const [p, h] of pages) { const l = [...h.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]); ids.set(p, new Set(l)); for (const x of new Set(l)) if (l.filter(y => y === x).length > 1) err(p, `id "${x}" is used twice`); }
const file = (p, u, what) => { const f = un(u).split(/[?#]/)[0]; if (!has.has(decodeURI(f))) err(p, `${what} is missing: ${f}`); };

for (const [p, h] of pages) {
  const body = h.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, ''), text = body.replace(/<[^>]+>/g, ' '), lang = p === '/fi' || p.startsWith('/fi/') ? 'fi' : 'en', lost = p === '/404';
  if (attr(h.match(/<html[^>]*>/)[0], 'lang') !== lang) err(p, 'wrong language on <html>');
  const h1 = body.match(/<h1[\s>]/g)?.length || 0; if (h1 !== 1) err(p, `${h1} h1`);
  let lv = 0; for (const m of body.matchAll(/<h([1-6])[\s>]/g)) { if (+m[1] > lv + 1) err(p, `heading jumps from h${lv} to h${m[1]}`); lv = +m[1]; }
  const title = h.match(/<title>([^<]*)/)?.[1] || '', desc = h.match(/<meta name="description" content="([^"]*)"/)?.[1] || '';
  if (title.length < 8) err(p, 'no title'); if (desc.length < 30) err(p, 'description too short');
  if (/undefined|NaN|\[object|\{\w+\}/.test(text)) err(p, `unfilled text: ${text.match(/.{0,30}(undefined|NaN|\[object|\{\w+\}).{0,20}/)[0]}`);
  const closed = /<meta name="robots" content="noindex/.test(h); if (closed === (site.accepted && !lost)) err(p, 'indexing does not follow data/site.json');
  if (!lost) { for (const l of ['en', 'fi']) { const u = h.match(new RegExp(`hreflang="${l}" href="([^"]+)"`))?.[1]; if (!u || !pages.has(u.replace(site.url, '') || '/')) err(p, `no ${l} twin`); } if (!/<link rel="canonical"/.test(h)) err(p, 'no canonical'); }
  const og = h.match(/property="og:image" content="([^"]+)"/)?.[1] || ''; if (!has.has(og.replace(site.url, ''))) err(p, `social card is missing: ${og}`);
  for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { try { const g = JSON.parse(m[1])['@graph']; count.schema += g.length; for (const x of g) { if (x['@type'] === 'MusicEvent' && !(x.startDate && x.location?.name && x.offers?.url)) err(p, 'MusicEvent without date, place or ticket'); if (x['@type'] === 'Product' && !x.offers?.length) err(p, 'Product without offers'); } } catch (e) { err(p, 'broken schema: ' + e.message); } }
  for (const m of body.matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/g)) {
    const tag = m[0].slice(0, m[0].indexOf('>') + 1), u = attr(tag, 'href'); count.links++; if (!u) { err(p, 'link without an address'); continue; }
    if (!m[1].replace(/<[^>]+>/g, '').trim() && attr(tag, 'aria-label') === null && attr(tag, 'aria-hidden') === null && !/alt="[^"]+"/.test(m[1])) err(p, `link without words: ${u}`);
    if (/^https?:/.test(u)) { if (u.startsWith(site.url)) continue; count.outside++; if (attr(tag, 'target') !== '_blank' || !/noopener/.test(attr(tag, 'rel') || '')) err(p, `outside link in the same tab: ${u}`); if (/sinnersclub\.fi/.test(u)) err(p, `link to the old site: ${u}`); if (/^http:/.test(u)) err(p, `not https: ${u}`); continue; }
    if (/^(mailto|tel):/.test(u)) continue; if (attr(tag, 'target')) err(p, `own page in a new tab: ${u}`);
    const [path, hash] = u.split('#'), to = path.split('?')[0] || p; if (has.has(to) && !to.endsWith('.html')) continue; if (!pages.has(to)) err(p, `dead link: ${u}`); else if (hash && !ids.get(to).has(hash)) err(p, `dead anchor: ${u}`);
  }
  for (const [t] of body.matchAll(/<img\b[^>]*>/g)) { count.pictures++; if (attr(t, 'alt') === null) err(p, `picture without alt: ${attr(t, 'src')}`); if (!attr(t, 'width') || !attr(t, 'height')) err(p, `picture without size: ${attr(t, 'src')}`); file(p, attr(t, 'src'), 'picture'); }
  for (const m of h.matchAll(/(?:image)?srcset="([^"]+)"/g)) for (const s of m[1].split(', ')) file(p, s.split(' ')[0], 'picture');
  for (const m of h.matchAll(/(?:poster|data-loop|data-face)="([^"]+)"/g)) file(p, m[1], 'video');
  for (const m of h.matchAll(/<(?:link|script)[^>]+(?:href|src)="(\/[^"]+)"/g)) if (!pages.has(m[1])) file(p, m[1], 'file');
  for (const m of h.matchAll(/url\((\/[^)]+)\)/g)) file(p, m[1], 'style file');
  for (const m of h.matchAll(/data-play="([^"]+)"/g)) if (!/^https:\/\/audio-ssl\.itunes\.apple\.com\//.test(m[1])) err(p, `odd preview: ${m[1]}`);
  for (const m of body.matchAll(/<(input|textarea|select)\b[^>]*>/g)) if (!/type="hidden"/.test(m[0]) && attr(m[0], 'aria-label') === null && !body.slice(0, m.index).match(/<label[^>]*>(?:(?!<\/label>)[\s\S])*$/)) err(p, `field without a label: ${m[0].slice(0, 60)}`);
  for (const m of body.matchAll(/<button\b[^>]*>([\s\S]*?)<\/button>/g)) if (!m[1].replace(/<[^>]+>/g, '').trim() && !/aria-label="[^"]+"/.test(m[0])) err(p, `button without words: ${m[0].slice(0, 80)}`);
}
// as many things and songs here as there are out there, in both languages
for (const l of ['', '/fi']) { const n = [...pages.keys()].filter(p => p.startsWith(l + '/shop/')).length; if (n !== shop.items.length) err(l || '/', `${n} product pages for ${shop.items.length} products`); const m = [...pages.keys()].filter(p => p.startsWith(l + '/music/')).length; if (m !== releases.length) err(l || '/', `${m} release pages for ${releases.length} releases`); }
// every address of the old shop must land on a page that exists
const rules = conf.redirects.map(r => ({ ...r, re: new RegExp('^' + r.source.replace(/\/:(\w+)\*/g, '(?:/(?<$1>.*))?').replace(/:(\w+)/g, '(?<$1>[^/]+)') + '$') }));
export const land = u => { for (const r of rules) { const m = u.match(r.re); if (m) return Object.entries(m.groups || {}).reduce((s, [k, v]) => s.replace(new RegExp(`:${k}\\*?`), v || ''), r.destination); } return u; };
const old = ['/', '/collections', '/collections/all', '/collections/all-products', '/collections/tops', '/collections/bottoms', '/collections/accessories', '/pages/contact', '/pages/faq', '/pages/shipping-and-returns', '/blogs/uutiset', '/policies/privacy-policy', '/policies/refund-policy', '/search', '/cart', ...shop.items.map(i => '/products/' + i.handle), '/collections/all-products/products/' + shop.items[0].handle].flatMap(u => [u, u === '/' ? '/en' : '/en' + u]).concat(['/en/blogs/news', '/about', '/gallery', '/merch', '/about.html', '/gallery.html', '/merch.html', '/music', '/tour', '/contact']);
for (const u of old) { count.redirects++; const to = land(u).split('?')[0]; if (!pages.has(to)) err('vercel.json', `${u} lands on ${to}, which does not exist`); }
for (const m of readFileSync(join(OUT, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)/g)) if (!pages.has(m[1].replace(site.url, '') || '/')) err('sitemap.xml', `unknown page ${m[1]}`);
const robots = readFileSync(join(OUT, 'robots.txt'), 'utf8'); if (/^Sitemap:/m.test(robots) !== site.accepted || /Disallow: \/$/m.test(robots)) err('robots.txt', 'does not follow data/site.json');
// the styles keep to DESIGN.md: a new value goes into the contract first, then into these lists
const css = readFileSync('src/site.css', 'utf8').replace(/url\([^)]*\)|:root\{[^}]*\}/g, ''), off = (what, v) => err('site.css', `${what} outside DESIGN.md: ${v}`);
const STEPS = new Set([0, 1, 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128]), TIMES = new Set([1, 90, 110, 240, 320, 420, 600, 2600]), DRAWN = /top__name|icon__line|menu \.map__list b|word__huge|lost__n/;
for (const [, who, what] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) if (!/@font-face/.test(who)) {
  for (const [, k, v] of what.matchAll(/(?:^|;)\s*([\w-]+):([^;]+)/g)) {
    if (/#[0-9a-f]{3,8}\b|\b(rgb|hsl)a?\(/i.test(v)) off('colour', `${who.trim()} ${k}:${v}`);
    if (/^(margin|padding|gap|row-gap|column-gap)/.test(k)) for (const [, n, u] of v.matchAll(/(\d*\.?\d+)(rem|px)\b/g)) if (!STEPS.has(n * (u === 'rem' ? 16 : 1))) off('spacing', `${who.trim()} ${k}:${v}`);
    if (/^font(-size)?$/.test(k) && !/var\(--t-|inherit/.test(v) && !DRAWN.test(who)) off('type size', `${who.trim()} ${k}:${v}`);
    if (k === 'font-weight' && !/^(400|500|900)$/.test(v)) off('weight', `${who.trim()} ${v}`);
    if (k === 'border-radius' && !/^(0|50%|99px)$/.test(v)) off('radius', `${who.trim()} ${v}`);
    if (/cubic-bezier|steps\(/.test(v)) off('curve', `${who.trim()} ${v}`);
    for (const [, n] of v.matchAll(/(?<![\w.-])(\d+)ms\b/g)) if (!TIMES.has(+n) && (n < 900 || n > 1400)) off('duration', `${who.trim()} ${k}:${v}`);
  }
}
console.log(`${count.pages} pages, ${count.links} links (${count.outside} of them outside), ${count.pictures} pictures, ${count.schema} schema blocks, ${count.redirects} old addresses`);
if (bad.length) { console.log(`\n${bad.length} problems:\n` + [...new Set(bad)].slice(0, 60).join('\n')); process.exitCode = 1; } else console.log('0 problems');
