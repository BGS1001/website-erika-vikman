// Without scripts and without a mouse: node tests/bare.mjs <address>
// 1. JavaScript off: every word of every page type must be visible. 2. Keyboard only: each stop of Tab must be on screen and ringed; menu and bag must hold the focus, close on Escape and give it back.
// 3. The confession must never travel, even when its script does not arrive. 4. Weeks later, with no new build, the dates must still be right.
import { readFileSync } from 'node:fs';
import { launch } from './browser.mjs';
import { TYPES } from './pages.mjs';
const base = process.argv[2] || 'http://localhost:4173', b = await launch(), bad = []; let words = 0, stops = 0;
const bare = await b.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false });
for (const [type, path] of Object.entries(TYPES)) {
  const t = await bare.newPage(); await t.goto(base + path, { waitUntil: 'load' });
  const r = await t.evaluate(() => { const w = document.createTreeWalker(document.body, 4), lost = []; let n, all = 0; while (n = w.nextNode()) { const e = n.parentElement; if (!n.textContent.trim() || e.closest('script,style,noscript,.sr,[hidden],[aria-hidden=true]')) continue; all++; let o = 1, why = ''; for (let x = e; x; x = x.parentElement) { const s = getComputedStyle(x); o *= +s.opacity; if (s.visibility === 'hidden' || s.display === 'none' && !x.matches('button,form,nav,.chips,.stall__tools,.top__lang,.write')) why = 'not shown'; if (/inset\([^)]*100%/.test(s.clipPath)) why = 'cut away'; } if (o < .5) why = 'transparent'; if (why) lost.push(`${why}: ${e.closest('[class]')?.className.toString().slice(0, 30)} «${n.textContent.trim().slice(0, 30)}»`); } return { all, lost: [...new Set(lost)] }; });
  words += r.all; r.lost.forEach(x => bad.push(`no scripts, ${type}: ${x}`)); await t.close();
}
const desk = await b.newContext({ viewport: { width: 1280, height: 800 } });
for (const [type, path] of Object.entries(TYPES)) {
  const t = await desk.newPage(); await t.goto(base + path, { waitUntil: 'load' }); await t.waitForTimeout(500); let prev = '', same = 0;
  const all = await t.evaluate(() => { const g = new Set(); return [...document.querySelectorAll('a[href],button,input,select,textarea')].filter(e => !e.disabled && e.tabIndex >= 0 && e.checkVisibility({ visibilityProperty: true }) && !(e.type === 'radio' && (g.has(e.name) || !g.add(e.name)))).length; }), from = stops;
  for (let i = 0; i < 260; i++) {
    await t.keyboard.press('Tab'); if (i < 12 || i % 6 === 0) await t.waitForTimeout(60);
    const s = await t.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return null; const r = e.getBoundingClientRect(), near = e.matches('input[type=radio]') ? getComputedStyle(e.nextElementSibling) : getComputedStyle(e); return { id: [...document.querySelectorAll('*')].indexOf(e), name: (e.getAttribute('aria-label') || e.textContent.trim() || e.name || e.tagName).slice(0, 34), ring: near.outlineStyle !== 'none' && parseFloat(near.outlineWidth) >= 2, seen: r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth && r.width > 0, main: e.tagName === 'MAIN' }; });
    if (!s) break; if (s.id === prev) { if (++same > 2) { bad.push(`keyboard, ${type}: stuck on «${s.name}»`); break; } } else same = 0; prev = s.id; stops++;
    if (!s.ring && !s.main) bad.push(`keyboard, ${type}: no ring on «${s.name}»`); if (!s.seen) { await t.waitForTimeout(1300); /* the page glides there */ if (!await t.evaluate(() => { const r = document.activeElement.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; })) bad.push(`keyboard, ${type}: off screen «${s.name}»`); }
  }
  if (stops - from < all) bad.push(`keyboard, ${type}: ${stops - from} stops for ${all} links and buttons`); await t.close();
}
// the two dialogs
const t = await desk.newPage(); await t.goto(base + '/shop', { waitUntil: 'load' }); await t.waitForTimeout(500);
for (const [name, open, box] of [['menu', '[data-menu-open]', '.menu'], ['bag', '[data-bag-open]', '.sheet']]) {
  await t.focus(open); await t.keyboard.press('Enter'); await t.waitForTimeout(700); const inside = () => t.evaluate(q => !!document.activeElement.closest(q), box); if (!await inside()) bad.push(`${name}: focus stays outside`);
  for (let i = 0; i < 30; i++) { await t.keyboard.press('Tab'); if (!await t.evaluate(q => document.activeElement === document.body || !!document.activeElement.closest(q), box)) { bad.push(`${name}: focus escapes`); break; } }
  await t.keyboard.press('Escape'); await t.waitForTimeout(700); if (await t.evaluate(q => !!document.querySelector(q + '[open]'), box)) bad.push(`${name}: Escape does not close it`); if (!await t.evaluate(q => document.activeElement.matches(q), open)) bad.push(`${name}: focus does not come back`);
}
// the confessional's script is lost on the way: the sin must stay where it was typed
for (const js of [true, false]) {
  const q = await (await b.newContext({ javaScriptEnabled: js })).newPage(), sent = []; q.on('request', r => sent.push(r.url() + (r.postData() || ''))); await q.route(/confess[^/]*\.js/, r => r.abort()); await q.goto(base + '/', { waitUntil: 'load' });
  const f = q.locator('.confess__form'); if (await f.isVisible()) { await f.locator('textarea').fill('cinnamon'); await f.locator('button').click({ force: true }); await q.waitForTimeout(900); }
  if ([...sent, q.url()].some(x => /cinnamon/i.test(x))) bad.push(`confession, scripts ${js ? 'cut off' : 'off'}: the sin left the page`);
}
// weeks later nobody has rebuilt the site: the first screen, the rows, the count and the headings must follow the calendar
const nights = JSON.parse(readFileSync('data/shows.json', 'utf8')).upcoming;
for (const left of [nights.length - 1, 1, 0]) for (const p of ['/', '/tour']) {
  const due = nights[nights.length - left], now = new Date(Date.parse(nights[nights.length - left - 1].date) + 36 * 36e5), q = await (await b.newContext({ locale: 'en-GB' })).newPage(); // noon after the night before
  await q.clock.setFixedTime(now); await q.goto(base + p, { waitUntil: 'load' }); await q.waitForTimeout(300);
  const r = await q.evaluate(() => { const on = s => [...document.querySelectorAll(s)].filter(e => e.checkVisibility()); return { rows: on('.night').length, next: on('.is-next h3')[0]?.firstChild.textContent, line: on('[data-next-line]')[0]?.textContent, all: on('[data-all-nights]')[0]?.textContent, heads: on('.coming h2').length, none: on('[data-none]').length }; }), home = p === '/';
  const want = { rows: home ? Math.min(4, left) : left, next: due?.city.en, line: home && due ? r.line?.includes(`${due.city.en}, ${due.venue.en || due.venue}`) && r.line : undefined, all: home && left > 1 ? `All ${left} nights` : undefined, heads: home ? +!!left : new Set(nights.slice(nights.length - left).map(n => !!n.tour)).size, none: home ? 0 : +!left };
  for (const k of Object.keys(want)) if (r[k] !== want[k]) bad.push(`${now.toISOString().slice(0, 10)}, ${p}: ${k} is ${r[k]}, should be ${want[k]}`);
}
await b.close(); const u = [...new Set(bad)]; console.log(`${words} pieces of text without scripts, ${stops} stops of the Tab key, 2 dialogs, 3 later days: ${u.length} remarks`); u.slice(0, 50).forEach(x => console.log(x)); if (u.length) process.exitCode = 1;
