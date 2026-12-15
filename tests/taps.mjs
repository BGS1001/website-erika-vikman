// Presses every link and button on one page of each type with a real touch and looks whether it answers.
// node tests/taps.mjs <base> [type,type]
import { devices, launch } from './browser.mjs';
import { TYPES } from './pages.mjs';
const [base = 'http://localhost:4173', some] = process.argv.slice(2), b = await launch(), c = await b.newContext({ ...devices['Pixel 7'], locale: 'en-GB' });
await c.route(/youtube|ytimg|itunes\.apple/, r => r.abort()); let all = 0, bad = 0;
for (const [type, path] of Object.entries(TYPES).filter(([k]) => !some || some.split(',').includes(k))) {
  const t = await c.newPage(); await t.goto(base + path, { waitUntil: 'load' }); await t.waitForTimeout(700); const cdp = await c.newCDPSession(t); const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
  if (type === 'shop') await t.evaluate(() => document.querySelector('[data-plus]').click()); if (type === 'bag') { await t.evaluate(() => { localStorage.ev_bag = JSON.stringify([{ id: '1', name: 'Test', size: 'M', price: 41.9, img: 'p-made-me-gay-mug-1', href: '/shop/made-me-gay-mug', q: 1 }]); }); await t.reload({ waitUntil: 'load' }); await t.waitForTimeout(500); }
  const n = await t.evaluate(() => { const l = [...document.querySelectorAll('a[href],button,label.pick__one')].filter(x => x.offsetParent !== null && !x.disabled && !x.closest('[hidden],dialog,.skip') && !x.classList.contains('skip') && x.getAttribute('aria-hidden') !== 'true' && !x.querySelector('input:disabled')); l.forEach((x, i) => { x.dataset.t = i; }); return l.length; }); const out = [];
  for (let i = 0; i < n; i++) {
    await t.evaluate(i => document.querySelector(`[data-t="${i}"]`).scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' }), i); await t.waitForTimeout(70);   // a folded wing needs a frame to unfold
    const q = await t.evaluate(i => { const x = document.querySelector(`[data-t="${i}"]`); const r = [...x.getClientRects()].sort((a, z) => z.width * z.height - a.width * a.height)[0], X = r.x + r.width / 2, Y = r.y + r.height / 2, h = document.elementFromPoint(X, Y), s = getComputedStyle(x), sc = s.scale === 'none' ? '1' : s.scale; return { X, Y, w: r.width, h: r.height, own: !!h && (x === h || x.contains(h) || h.contains(x) && h.closest('a,button') === null || h.closest('a,button,label') === x), over: h && h.outerHTML.slice(0, 70), words: (x.getAttribute('aria-label') || x.textContent).trim().slice(0, 40), inline: s.display === 'inline', look: sc + ' ' + s.opacity + s.backgroundColor + s.transform }; }, i);
    await touch('touchStart', [{ x: q.X, y: q.Y }]); await t.waitForTimeout(150);
    const p = await t.evaluate(i => { const x = document.querySelector(`[data-t="${i}"]`), s = getComputedStyle(x); return { cls: x.classList.contains('is-pressed'), look: (s.scale === 'none' ? '1' : s.scale) + ' ' + s.opacity + s.backgroundColor + s.transform }; }, i);
    await touch('touchCancel', []); all++; const why = [!q.own && `covered by ${q.over}`, !p.cls && 'script did not answer', p.look === q.look && 'looks the same', !q.inline && (q.w < 43.5 || q.h < 43.5) && `small ${q.w.toFixed(0)}x${q.h.toFixed(0)}`].filter(Boolean); if (why.length) { bad++; out.push(`   ${q.words}: ${why.join(', ')}`); }
  }
  console.log(type.padEnd(9), String(n).padStart(4), 'pressed', out.length ? `${out.length} wrong` : 'all answer'); out.slice(0, 14).forEach(x => console.log(x)); await t.close();
}
await b.close(); console.log(`\n${all} presses, ${bad} wrong`); process.exitCode = bad ? 1 : 0;
