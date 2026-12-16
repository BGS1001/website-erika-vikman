// The page shell and the pieces that several pages share.
import { readFileSync } from 'node:fs';
import { site, releases, products, productText, strings, esc, goth, json, pic, external, groundOf } from './lib.mjs';

const svg = n => readFileSync(new URL(`../static/img/${n}.svg`, import.meta.url), 'utf8');
export const HALO = svg('halo').replace('<svg ', '<svg class="halo" aria-hidden="true" ').replace(/ fill="#F1E23C"/i, '');
export const ICON = {
  play: '<svg viewBox="0 0 24 24" aria-hidden="true" class="i-play"><path d="M6 3l15 9-15 9z"/></svg><svg viewBox="0 0 24 24" aria-hidden="true" class="i-pause"><path d="M5 3h5v18H5zM14 3h5v18h-5z"/></svg>',
  flip: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4L2 9l5 5v-3h9V7H7zM17 10v3H8v4h9v3l5-5z"/></svg>',
  flame: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 23c-5 0-8-3-8-7 0-3 2-5 3-8 1 2 2 3 3 3 1-3-1-6 1-10 1 4 8 7 9 13 0 5-3 9-8 9z"/></svg>',
  bag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 8V6a5 5 0 0110 0v2h4l-1 14H4L3 8zm2 0h6V6a3 3 0 00-6 0z"/></svg>'
};

export const NAV = ['tour', 'music', 'video', 'story', 'people', 'shop', 'table', 'contact', 'press'];
const SMALL = ['delivery', 'faq', 'credits', 'privacy'];

/** Main button. `as` is a ready attribute string: href for a link, data-* for a button. */
export const flame = (label, attrs, sub = '') => {
  const tag = /(^|\s)href=/.test(attrs) ? 'a' : 'button';
  return `<${tag} class="flame-btn" ${tag === 'button' && !/type=/.test(attrs) ? 'type="button" ' : ''}${attrs}><i aria-hidden="true"></i><span>${label}</span>${sub ? `<small>${sub}</small>` : ''}<i aria-hidden="true"></i></${tag}>`;
};

export const flames = (cls = '') => `<div class="flames${cls ? ' ' + cls : ''}" aria-hidden="true"><i></i><i></i></div>`;

/** Play button for a 30-second preview. Everything the player needs sits on the button, so play() can run inside the tap. */
export function playBtn(S, r, track = r.tracks.find(t => t.preview), cls = 'play') {
  if (!track?.preview) return '';
  const name = r.tracks.length > 1 ? track.title : r.title;
  return `<button type="button" class="${cls}" data-play="${esc(track.preview)}" data-title="${esc(name)}" data-by="${esc(r.by || site.name)}" data-cover="${r.cover}" data-href="${S.to('/music/' + (track.slug || r.slug))}" aria-label="${esc(S.t('play_x', { x: name }))}">${ICON.play}</button>`;
}

export const releaseCard = (S, r, i = 9, level = 2) => {
  const { ground, text } = groundOf(r.ground);
  return `<li class="cardsin" data-group="${r.group}" style="--g:${ground};--o:${text}">
<a class="cardsin__cover" href="${S.to('/music/' + r.slug)}" data-morph tabindex="-1" aria-hidden="true">${pic(r.cover, { sizes: '(min-width:1100px) 22vw, (min-width:700px) 30vw, 46vw', max: 640, eager: i < 2 })}</a>
${playBtn(S, r)}
<h${level}><a href="${S.to('/music/' + r.slug)}">${goth(r.title)}</a></h${level}>
<p>${r.mean ? `<span>${esc(S.lang === 'en' ? r.mean.en : r.mean.fi || '')}</span> ` : ''}<time datetime="${r.date}">${r.date.slice(0, 4)}</time></p>
</li>`;
};

/** Quick add: "+" opens the sizes over the picture; a thing with one size goes straight into the bag. */
export function quickAdd(S, p) {
  if (!p.inStock) return '';
  const name = S.pick(p.name), one = p.variants.length === 1 && p.variants[0];
  if (one) return `<button type="button" class="ware__plus" data-add="${one.id}" data-size="${esc(sizeName(S, one.name))}" data-price="${one.price}" aria-label="${esc(S.t('add_x', { x: name }))}"></button>`;
  return `<button type="button" class="ware__plus" data-plus aria-expanded="false" aria-label="${esc(S.t('pick_size', { x: name }))}"></button><div class="sizes" role="group" aria-label="${esc(S.t('pick_size', { x: name }))}" hidden>${p.variants.map(v => { const z = sizeName(S, v.name); return `<button type="button" class="size" data-add="${v.id}" data-size="${esc(z)}" data-price="${v.price}"${v.stock ? '' : ' disabled'} aria-label="${esc(S.t(v.stock ? 'add_size' : 'size_gone', { size: z }))}">${esc(z)}</button>`; }).join('')}</div>`;
}
export const sizeName = (S, n) => /^one size$/i.test(n) ? S.t('one_size') : n;

export function ware(S, p, { eager = false, level = 3 } = {}) {
  const two = p.images > 1, href = S.to('/shop/' + p.handle), name = S.pick(p.name), r = releases.find(x => x.slug === p.release);
  return `<li class="ware${p.inStock ? '' : ' is-gone'}" data-ware data-type="${p.type}" data-release="${p.release || ''}" data-words="${esc([name, p.title, S.pick(productText.types[p.type]), r?.title].join(' ').toLowerCase())}" data-name="${esc(name)}" data-href="${href}" data-img="p-${p.handle}-1">
<div class="ware__look"><a href="${href}" data-morph tabindex="-1" aria-hidden="true">${pic(`p-${p.handle}-1`, { sizes: '(min-width:1100px) 23vw, (min-width:700px) 31vw, 46vw', eager, max: 760 })}${two ? pic(`p-${p.handle}-2`, { sizes: '(min-width:1100px) 23vw, (min-width:700px) 31vw, 46vw', cls: 'ware__back', max: 760 }) : ''}</a>${two ? `<button type="button" class="ware__flip" data-flip aria-pressed="false" aria-label="${esc(S.t('flip_x', { x: name }))}">${ICON.flip}</button>` : ''}${tagOf(S, p)}${quickAdd(S, p)}</div>
<h${level}><a href="${href}">${esc(name)}</a></h${level}>
<p class="price">${S.money(p.price)}</p>
</li>`;
}
/** The one label that helps: gone, loved, or down to the last size. */
export function tagOf(S, p) {
  const left = p.variants.filter(v => v.stock);
  if (!left.length) return `<b class="tag">${S.t('sold_out')}</b>`;
  if (p.badge === 'best') return `<b class="tag tag--hot">${S.t('best_seller')}</b>`;
  return left.length === 1 && p.variants.length > 1 ? `<b class="tag">${S.t('last_size', { size: esc(left[0].name) })}</b>` : '';
}

export const facade = (S, v, { sizes, cls = '', eager = false, level = 3, say = true } = {}) => `<article class="film${cls ? ' ' + cls : ''}">
<a class="film__frame" href="https://www.youtube.com/watch?v=${v.id}" data-film="${v.id}" aria-label="${esc(S.t('watch_x', { x: v.title }))}">${pic('v-' + v.id, { sizes, eager })}<b class="film__play">${ICON.play}</b></a>
${say ? `<h${level}>${goth(v.title)}</h${level}><p>${esc(S.pick(v.where))}${v.sec ? `, ${S.time(v.sec)}` : ''}</p>` : ''}
</article>`;

export const loops = (S, list) => `<div class="loops" data-swipe>${list.map(l => `<figure class="loop"><button type="button" class="loop__frame" aria-label="${esc(S.t('loop_x', { x: S.pick(l.alt) }))}">${pic('loop-' + l.id, { sizes: '(min-width:992px) 30vw, 60vw' })}<video data-loop="/video/${l.id}.mp4" muted playsinline loop preload="none" width="540" height="960" aria-hidden="true"></video></button><figcaption><b>${esc(l.place)}</b> ${esc(S.pick(l.where))} <small>${S.t('film_by')} ${esc(l.by)}</small></figcaption></figure>`).join('')}</div>`;

const CC = { PL: 'PL', DE: 'DE', NL: 'NL', GB: 'UK', FI: 'FI' };
export function night(S, n, { level = 3, next = false, hidden = false } = {}) {
  const meta = [n.doors && S.t('doors', { t: S.lang === 'fi' ? n.doors.replace(':', '.') : n.doors }), n.age && S.t('age', { n: n.age }), n.price].filter(Boolean);
  return `<li class="night${next ? ' is-next' : ''}" data-date="${n.date}" id="d${n.date}"${hidden ? ' hidden' : ''}>
<time datetime="${n.date}"><span>${S.day(n.date)}</span> <b>${S.short(n.date)}</b></time>
<div class="night__where"><h${level}>${esc(S.pick(n.city))}<sup>${CC[n.country]}</sup></h${level}>
<p><b>${esc(S.pick(n.venue))}</b>${n.place ? `, ${esc(S.pick(n.place))}` : ''}${n.address ? `, ${esc(n.address)}` : ''}</p>${meta.length ? `<p class="night__meta">${meta.map(esc).join(' · ')}</p>` : ''}${n.note ? `<p class="night__note">${esc(S.pick(n.note))}</p>` : ''}</div>
<div class="night__act">${flame(n.cta ? esc(S.pick(n.cta)) : S.t('tickets'), `href="${esc(n.tickets)}"`)}<a class="cal" href="/cal/${S.lang}-${n.date}.ics" download>${S.t('to_calendar')}</a></div>
<p class="night__days" data-days hidden></p>
</li>`;
}

const navList = S => `<ul class="map__list">${NAV.map(k => `<li><a href="${S.to('/' + k)}"><b>${esc(S.t('nav_' + k))}</b><span>${esc(S.t('say_' + k))}</span></a></li>`).join('')}</ul>`;

export function shell(S, p) {
  const path = p.path, here = site.url + (S.to(path) === '/' ? '' : S.to(path)), there = { en: site.url + (path === '/' ? '' : path), fi: site.url + (path === '/' ? '/fi' : '/fi' + path) };
  const title = path === '/' ? p.title : `${p.title} | ${site.name}`;
  if (!p.desc || p.desc.length > 165) throw new Error(`${here}: description is ${p.desc ? p.desc.length + ' characters' : 'missing'}`);
  const og = p.og || '/og/home.jpg';
  const schema = [...(p.schema || []), ...(path !== '/' && !p.noindex ? [{ '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: site.name, item: site.url + (S.lang === 'fi' ? '/fi' : '') }, ...(p.up ? [{ '@type': 'ListItem', position: 2, name: p.up[0], item: site.url + S.to(p.up[1]) }] : []), { '@type': 'ListItem', position: p.up ? 3 : 2, name: p.title, item: here }] }] : [])];
  const closed = !site.accepted || p.noindex;
  const twin = p.noindex ? (S.lang === 'en' ? '/fi' : '/') : speakPath(S, path); // the same page in the other language
  const html = `<!doctype html>
<html lang="${S.lang}" class="${p.cls || ''}"${p.ground ? ` style="--ground:${p.ground};--on:${p.text}"` : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(p.desc)}">
${closed ? '<meta name="robots" content="noindex, nofollow">' : ''}
${p.noindex ? '' : `<link rel="canonical" href="${here}">
<link rel="alternate" hreflang="en" href="${there.en}"><link rel="alternate" hreflang="fi" href="${there.fi}"><link rel="alternate" hreflang="x-default" href="${there.en}">`}
<meta property="og:type" content="${p.ogType || 'website'}"><meta property="og:site_name" content="${site.name}"><meta property="og:locale" content="${S.lang === 'en' ? 'en_GB' : 'fi_FI'}">
<meta property="og:title" content="${esc(p.title)}"><meta property="og:description" content="${esc(p.desc)}"><meta property="og:url" content="${here}"><meta property="og:image" content="${site.url}${og}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="${p.ground || '#3A9FD4'}">
<link rel="icon" href="/icon.svg" type="image/svg+xml"><link rel="icon" href="/icon-96.png" sizes="96x96"><link rel="apple-touch-icon" href="/icon-180.png"><link rel="manifest" href="/site.webmanifest">
${p.preload || ''}
<script>(function(d){var c=d.classList;c.add('js');try{if(localStorage.ev_side==='sinner')c.add('sinner');if(localStorage.ev_calm==='1')c.add('calm')}catch(e){}})(document.documentElement)</script>
<style>__CSS__</style>
<script type="module" src="__JS__"></script>
${schema.length ? `<script type="application/ld+json">${json({ '@context': 'https://schema.org', '@graph': schema })}</script>` : ''}
</head>
<body>
<a class="skip" href="#main">${S.t('skip')}</a>
<header class="top" id="top">
<a class="top__name" href="${S.to('/')}"${path === '/' ? ' aria-current="page"' : ''}>${site.name}</a>
<nav class="top__nav" aria-label="${esc(S.t('main_nav'))}">${['tour', 'music', 'shop'].map(k => `<a href="${S.to('/' + k)}"${path === '/' + k ? ' aria-current="page"' : path.startsWith(`/${k}/`) ? ' aria-current="true"' : ''}>${S.t('short_' + k)}</a>`).join('')}</nav>
<button type="button" class="side" data-side aria-pressed="false" aria-label="${esc(S.t('side_label'))}"><span class="side__saint">${S.t('saint')}</span><i aria-hidden="true">${ICON.flame}</i><span class="side__sinner">${S.t('sinner')}</span></button>
<a class="top__lang" href="${twin}" hreflang="${S.other}" lang="${S.other}" aria-label="${S.other === 'fi' ? 'Suomeksi' : 'In English'}">${S.other.toUpperCase()}</a>
<a class="top__bag" href="${S.to('/bag')}" data-bag-open aria-label="${esc(S.t('bag'))}">${ICON.bag}<b data-bag-count hidden></b></a>
<a class="top__menu" href="#map" data-menu-open>${S.t('menu')}</a>
</header>
<main id="main" tabindex="-1">
${p.body}
</main>
<footer class="hell">
${flames()}
<div class="hell__in">
<p class="hell__word">${S.t('hell_word')}</p>
<nav id="map" class="map" aria-label="${esc(S.t('all_pages'))}">${navList(S)}</nav>
<div class="hell__row">
<ul class="hell__soc" aria-label="${esc(S.t('follow'))}">${site.socials.map(s => `<li><a href="${s.url}">${s.name}</a></li>`).join('')}</ul>
<ul class="hell__small"><li><a href="${twin}" hreflang="${S.other}" lang="${S.other}">${S.other === 'fi' ? 'Suomeksi' : 'In English'}</a></li>${SMALL.map(k => `<li><a href="${S.to('/' + k)}">${esc(S.t('nav_' + k))}</a></li>`).join('')}<li><button type="button" class="calm-btn" data-calm aria-pressed="false" data-on="${esc(S.t('motion_on'))}" data-off="${esc(S.t('motion_off'))}">${S.t('motion_on')}</button></li></ul>
</div>
<p class="hell__note">© ${site.sources.snapshot.slice(0, 4)} Erika Vikman, Warner Music Finland. ${site.accepted ? '' : S.t('proposal')}</p>
<p class="hell__up"><a href="#top">${S.t('back_up')}</a></p>
</div>
</footer>
<script type="application/json" id="words">${json(words(S))}</script>
</body>
</html>`;
  return external(html.replace(/\n{2,}/g, '\n'), S.t('new_tab'));
}
const speakPath = (S, path) => S.other === 'fi' ? (path === '/' ? '/fi' : '/fi' + path) : path;

// The few words the script needs, in the page's language.
const words = S => ({
  lang: S.lang, u_shop: S.to('/shop'), u_checkout: site.checkout, free: site.freeShippingFrom,
  ...Object.fromEntries(['bag', 'bag_empty', 'bag_go', 'checkout', 'checkout_note', 'subtotal', 'remove_x', 'more_x', 'less_x', 'added_x', 'free_left', 'free_done', 'close', 'play_x', 'pause_x', 'preview', 'full_song', 'days_0', 'days_1', 'days_n', 'next_show', 'all_nights', 'menu', 'copied', 'card_done', 'answers', 'sinner', 'no_wares', 'wares_n', 'to_fi', 'to_fi_yes', 'to_fi_no', 'changed_price', 'changed_gone', 'mail_copied', 'pick_first'].map(k => [k, strip(S, k)]))
});
// Placeholders stay in: the script fills them.
const strip = (S, k) => { if (!strings[k]) throw new Error(`No string "${k}" in data/strings.json`); return S.pick(strings[k]); };
