// Draws the social cards (1200x630) and the icons from the site's own type, flames and pictures. Local only.
// Needs the local server: npm run serve, then node tools/og.mjs [filter]
import { mkdirSync, readFileSync } from 'node:fs';
import { launch } from '../tests/browser.mjs';
import { releases, products, images, speak, goth, esc, groundOf } from '../build/lib.mjs';
const BASE = process.env.BASE || 'http://localhost:4173', only = process.argv[2], S = speak('en');
mkdirSync('static/og', { recursive: true });
const halo = readFileSync('static/img/halo.svg', 'utf8').match(/ d="([^"]+)"/)[1], big = id => `/img/${id}-${images[id].widths.at(-1)}.webp`;
const CSS = `@font-face{font-family:Consent;src:url(/fonts/consent.woff2)}@font-face{font-family:Archivo;src:url(/fonts/archivo.woff2);font-weight:500 900;font-stretch:62% 100%}
*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;overflow:hidden;position:relative;font-family:Archivo;color:#16130F;background:var(--g)}
h1{font:400 var(--s,112px)/.86 Consent;text-wrap:balance}p{font-weight:900;font-stretch:62%;text-transform:uppercase;font-size:38px;line-height:1}
.halo{position:absolute;fill:#F1E23C}.fl{position:absolute;left:0;right:0;bottom:0;height:200px;background:var(--f);-webkit-mask:url(/img/flames-a.svg) repeat-x 0 100%/auto 200px;mask:url(/img/flames-a.svg) repeat-x 0 100%/auto 200px}
.name{position:absolute;background:var(--n);-webkit-mask:url(/img/logo-1600.webp) center/100% 100%;mask:url(/img/logo-1600.webp) center/100% 100%;aspect-ratio:3201/978}`;
const H = st => `<svg class="halo" style="${st}" viewBox="-2360 -660 4720 1320"><path fill-rule="evenodd" d="${halo}"/></svg>`;
const icon = `<body style="--g:#3A9FD4;--f:#E8451C;--n:#E8451C">${H('width:1500px;left:-150px;top:40px')}<div class="name" style="width:860px;left:170px;top:26px"></div><img src="/img/cross-1024.webp" style="position:absolute;width:640px;left:280px;top:176px"><div class="fl"></div></body>`;
const fit = (t, a, b) => { const w = Math.max(...t.split(' ').map(x => x.length)); return w > 12 ? 70 : w > 10 ? 88 : t.length > 22 ? b : a; };
const photo = (img, t, sub, g = '#E8451C', pos = '50% 35%') => `<body style="--g:${g}"><img src="${img}" style="position:absolute;right:0;top:0;width:620px;height:630px;object-fit:cover;object-position:${pos}"><div style="position:absolute;left:56px;top:56px;bottom:52px;width:500px;display:flex;flex-direction:column;justify-content:space-between"><h1 style="--s:${fit(t, 112, 84)}px">${esc(t)}</h1><p>Erika Vikman<br>${esc(sub)}</p></div></body>`;
const J = {
  home: icon,
  tour: photo(big('poster'), S.t('nav_tour'), 'ICH KOMME EUROPE, March 2027', '#E8451C', '50% 12%'),
  music: photo(big('c-2026-02-20_1876217371'), S.t('nav_music'), '38 releases', '#F1E23C'),
  video: photo(big('loop-ilosaarirock'), S.t('nav_video'), 'Videos and live', '#F1E23C', '50% 20%'),
  story: photo(big('live-back'), S.t('nav_story'), 'A life in nine chapters', '#E8451C', '50% 45%'),
  people: photo(big('kaarija'), S.t('nav_people'), 'The people around her', '#3A9FD4', '50% 20%'),
  table: photo(big('v-6aLb6vJ_TkI'), S.t('nav_table'), 'Join and follow', '#F1E23C', '40% 50%'),
  contact: photo(big('elevator'), S.t('nav_contact'), 'Booking and contact', '#F1E23C', '50% 22%'),
  press: photo(big('eden'), S.t('nav_press'), 'Press kit', '#F3EEE2', '50% 25%'),
  shop: `<body style="--g:#3A9FD4;--f:#E8451C"><img src="${big('emblem')}" style="position:absolute;width:1120px;left:40px;top:96px"><div class="fl"></div></body>`
};
for (const r of releases) { const { ground, text } = groundOf(r.ground), t = goth(r.title); J[r.slug] = `<body style="--g:${ground};color:${text}"><img src="${big(r.cover)}" style="position:absolute;right:0;top:0;height:630px;width:630px"><div style="position:absolute;left:48px;top:48px;bottom:44px;width:480px;display:flex;flex-direction:column;justify-content:space-between"><h1 style="--s:${fit(t, 100, 76)}px">${t}</h1><p style="font-size:32px">${esc(r.by || 'Erika Vikman')}<br>${r.date.slice(0, 4)}</p></div></body>`; }
for (const p of products) J['p-' + p.handle] = `<body style="--g:#3A9FD4">${H('width:1180px;right:-250px;top:150px')}<img src="${big(`p-${p.handle}-1`)}" style="position:absolute;right:20px;top:15px;width:600px;height:600px;object-fit:contain"><div style="position:absolute;left:48px;top:48px;bottom:44px;width:520px;display:flex;flex-direction:column;justify-content:space-between"><h1 style="--s:${S.pick(p.name).length > 16 ? 88 : 108}px">${esc(S.pick(p.name))}</h1><p>Sinners Club<br>€${p.price.toFixed(2)}</p></div></body>`;
const b = await launch(), t = await b.newPage({ viewport: { width: 1200, height: 630 } }); await t.goto(BASE + '/robots.txt');
const draw = async (html, file, o = {}) => { await t.setContent(`<!doctype html><base href="${BASE}/"><style>${CSS}</style>${html}`, { waitUntil: 'load' }); await t.evaluate(() => Promise.all([document.fonts.load('90px Consent'), document.fonts.load('900 30px Archivo'), ...[...document.images].map(i => i.decode().catch(() => {}))])); await t.waitForTimeout(60); await t.screenshot({ path: file, ...o }); };
let n = 0; for (const [k, h] of Object.entries(J)) if (!only || k.includes(only)) { await draw(h, `static/og/${k}.jpg`, { type: 'jpeg', quality: 82 }); n++; }
if (!only || only === 'icon') for (const s of [96, 180, 192, 512]) { await t.setViewportSize({ width: s, height: s }); await draw(`<body style="width:${s}px;height:${s}px;--g:#3A9FD4">${H(`width:${s * 1.9}px;left:${-s * .45}px;top:${s * .234}px`)}<h1 style="position:absolute;inset:0;display:grid;place-items:center;font-size:${s * .92}px;line-height:1;color:#16130F;padding-top:${s * .02}px">E</h1></body>`, `static/icon-${s}.png`); }
await b.close(); console.log(n, 'cards');
