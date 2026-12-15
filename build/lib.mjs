// Shared helpers of the generator: data, language, pictures, dates, links.
import { readFileSync } from 'node:fs';

const read = f => JSON.parse(readFileSync(new URL(`../data/${f}.json`, import.meta.url), 'utf8'));
export const site = read('site');
export const shows = read('shows');
export const releases = read('releases');
export const videos = read('videos');
export const people = read('people');
export const story = read('story');
export const contacts = read('contacts');
export const press = read('press');
export const pages = read('pages');
export const strings = read('strings');
export const images = read('images');
export const productText = read('products-text');
const stock = read('products');
export const stockDate = stock.taken;
export const LANGS = ['en', 'fi'];

export const products = productText.order.filter(h => stock.items.some(i => i.handle === h))
  .concat(stock.items.map(i => i.handle).filter(h => !productText.order.includes(h)))
  .map(h => {
    const i = stock.items.find(x => x.handle === h), own = productText.items[h] || {};
    const price = Math.min(...i.variants.map(v => v.price));
    return { ...i, name: own.name || { en: i.title, fi: i.title }, type: own.type || 'thing', fit: own.fit, print: own.print, release: own.release, badge: own.badge, text: own.text || { en: '', fi: '' }, price, inStock: i.variants.some(v => v.stock) };
  });

export const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** Titles set in blackletter: ICH KOMME becomes Ich Komme, because capitals are unreadable there. */
export const goth = s => esc(String(s).replace(/\b[A-Z]{3,}\b/g, w => w === 'OMG' || w === 'UMK' ? w : w[0] + w.slice(1).toLowerCase()));
export const json = o => JSON.stringify(o).replace(/</g, '\\u003c');

/** Everything a template needs to speak one language. */
export function speak(lang) {
  const pick = v => {
    if (v == null || typeof v === 'string' || typeof v === 'number') return v ?? '';
    if (!(lang in v)) throw new Error(`No ${lang} text in ${JSON.stringify(v).slice(0, 120)}`);
    return v[lang];
  };
  const t = (key, vars = {}) => {
    const s = strings[key]; if (!s) throw new Error(`No string "${key}" in data/strings.json`);
    return pick(s).replace(/\{(\w+)\}/g, (_, k) => { if (!(k in vars)) throw new Error(`String "${key}" needs {${k}}`); return vars[k]; });
  };
  const to = path => lang === 'en' ? path : path === '/' ? '/fi' : path.startsWith('/#') ? '/fi' + path.slice(1) : '/fi' + path;
  const loc = lang === 'en' ? 'en-GB' : 'fi-FI';
  const at = d => new Date(d + 'T12:00:00Z');
  const fmt = (d, o) => new Intl.DateTimeFormat(loc, { timeZone: 'UTC', ...o }).format(at(d));
  return {
    lang, pick, t, to, other: lang === 'en' ? 'fi' : 'en',
    day: d => fmt(d, { weekday: 'short' }),
    short: d => lang === 'en' ? fmt(d, { day: 'numeric', month: 'short' }) : `${+d.slice(8)}.${+d.slice(5, 7)}.`,
    date: d => lang === 'en' ? fmt(d, { day: 'numeric', month: 'long', year: 'numeric' }) : `${+d.slice(8)}.${+d.slice(5, 7)}.${d.slice(0, 4)}`,
    long: d => fmt(d, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
    month: d => fmt(d, { month: 'long', year: 'numeric' }),
    money: n => lang === 'en' ? `€${n.toFixed(2)}` : `${n.toFixed(2).replace('.', ',')} €`,
    country: c => new Intl.DisplayNames([loc], { type: 'region' }).of(c),
    time: s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
  };
}

/** A phone packs about three dots into a CSS pixel and the eye makes out two: there a picture asks for three quarters of its width. */
const capped = sizes => sizes.replace(/(\d+)vw$/, (all, w) => `(max-width:600px) ${Math.round(w * .75)}vw, ${all}`);

/** Responsive picture from data/images.json. `sizes` is required so nobody ships a full-width guess. */
export function pic(id, { alt = '', sizes, cls = '', eager = false, max = 9999, attrs = '' }) {
  const m = images[id]; if (!m) throw new Error(`No picture "${id}". Run npm run images.`);
  if (!sizes) throw new Error(`Picture "${id}" has no sizes`);
  sizes = capped(sizes);
  const ws = m.widths.filter(w => w <= max || w === m.widths[0]);
  const set = x => ws.map(w => `/img/${id}-${w}.${x} ${w}w`).join(', ');
  const mid = ws[Math.min(1, ws.length - 1)];
  const load = eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"';
  return `<picture${cls ? ` class="${cls}"` : ''}><source type="image/avif" srcset="${set('avif')}" sizes="${sizes}"><img src="/img/${id}-${mid}.webp" srcset="${set('webp')}" sizes="${sizes}" width="${m.w}" height="${m.h}" alt="${esc(alt)}" ${load}${m.avg ? ` style="background:${m.avg}"` : ''}${attrs ? ' ' + attrs : ''}></picture>`;
}
export const preload = (id, sizes, max = 9999) => {
  const m = images[id];
  return `<link rel="preload" as="image" type="image/avif" imagesrcset="${m.widths.filter(w => w <= max).map(w => `/img/${id}-${w}.avif ${w}w`).join(', ')}" imagesizes="${capped(sizes)}" fetchpriority="high">`;
};

/** Every link to somebody else's site opens in a new tab and says so. Done here, never by hand. */
export function external(html, newTab) {
  return html.replace(/<a\b([^>]*?)href="(https?:\/\/[^"]+)"([^>]*)>([\s\S]*?)<\/a>/g, (all, a, href, b, inner) => {
    if (href.startsWith(site.url)) return all;
    const rest = (a + b).replace(/\s*(target|rel)="[^"]*"/g, '');
    return `<a${rest.trimEnd() ? ' ' + rest.trim() : ''} href="${href}" target="_blank" rel="noopener">${inner}<span class="sr"> (${newTab})</span></a>`;
  });
}

// Colour of a release page: the ground comes from its sleeve, the text is whichever of ink and cream reads best.
const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
export const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
export const INK = '#16130F', CREAM = '#F3EEE2';
export function groundOf(hex) {
  let g = hex;
  for (let k = 0; k < 40; k++) {
    if (ratio(g, INK) >= 4.6) return { ground: g, text: INK };
    if (ratio(g, CREAM) >= 4.6) return { ground: g, text: CREAM };
    g = '#' + [1, 3, 5].map(i => Math.min(255, parseInt(g.substr(i, 2), 16) + 4).toString(16).padStart(2, '0')).join('');
  }
  return { ground: INK, text: CREAM };
}
