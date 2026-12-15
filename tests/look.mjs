// Pictures of any page, screen by screen: node tests/look.mjs <outdir> <base> <phone|desk|land> <home|tour|fi/shop…> [--side=sinner] [--one]
import { chromium, devices, launch } from './browser.mjs';
import { mkdirSync } from 'node:fs';
const [out, base, kind, ...rest] = process.argv.slice(2), paths = rest.filter(a => !a.startsWith('--')).map(a => a === 'home' ? '/' : '/' + a), sinner = rest.includes('--side=sinner'), one = rest.includes('--one');
mkdirSync(out, { recursive: true });
const V = { phone: { viewport: { width: 390, height: 780 }, deviceScaleFactor: 1.5, isMobile: true, hasTouch: true }, desk: { viewport: { width: 1440, height: 900 } }, land: { viewport: { width: 780, height: 360 }, deviceScaleFactor: 1.5, isMobile: true, hasTouch: true } }[kind];
const b = await launch(), c = await b.newContext({ ...V, locale: 'en-GB' }); if (sinner) await c.addInitScript(() => { localStorage.ev_side = 'sinner'; });
for (const p of paths) {
  const t = await c.newPage(), log = []; t.on('console', m => { if (m.type() === 'error') log.push(m.text()); }); t.on('pageerror', e => log.push('PAGE ' + e.message)); t.on('response', r => { if (r.status() >= 400) log.push(r.status() + ' ' + r.url()); });
  await t.goto(base + p, { waitUntil: 'load' }); await t.waitForTimeout(1900);
  const H = await t.evaluate(() => document.documentElement.scrollHeight), vh = V.viewport.height, n = one ? 1 : Math.min(26, Math.ceil(H / vh)), name = (p.replace(/[^\w]+/g, '-').replace(/^-|-$/g, '') || 'home') + '-' + kind + (sinner ? '-sinner' : '');
  for (let i = 0; i < n; i++) { await t.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), i * (vh - 56)); await t.waitForTimeout(i ? 1300 : 200); await t.screenshot({ path: `${out}/${name}-${String(i).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 72 }); }
  console.log(name, 'height', H, (H / vh).toFixed(1) + ' screens', 'overflow', await t.evaluate(() => document.documentElement.scrollWidth - innerWidth), log.length ? 'ERRORS ' + [...new Set(log)].slice(0, 6).join(' | ') : 'clean'); await t.close();
}
await b.close();
