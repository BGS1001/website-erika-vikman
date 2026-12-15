// The look in numbers: node tests/measure.mjs <base>
import { launch } from './browser.mjs';
import { TYPES } from './pages.mjs';
const base = process.argv[2] || 'http://localhost:4173', b = await launch(), bad = [], rows = [];
for (const side of ['saint', 'sinner']) for (const w of [375, 768, 1440]) {
  const c = await b.newContext({ viewport: { width: w, height: w === 1440 ? 900 : w === 768 ? 1024 : 700 }, locale: 'en-GB' }); await c.addInitScript(s => { localStorage.ev_side = s; }, side); await c.route(/youtube|itunes/, r => r.abort());
  for (const [type, path] of Object.entries(TYPES)) {
    const t = await c.newPage(); await t.goto(base + path, { waitUntil: 'load' }); await t.waitForTimeout(450);
    const m = await t.evaluate(() => {
      document.querySelectorAll('.will').forEach(x => x.classList.remove('will')); document.getAnimations().forEach(a => { try { a.finish(); } catch { a.cancel(); } });
      const lin = v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, lum = c => .2126 * lin(c[0] / 255) + .7152 * lin(c[1] / 255) + .0722 * lin(c[2] / 255), rgb = s => { const m = s.match(/[\d.]+/g).map(Number); return m.length < 4 ? [...m, 1] : m; }, mix = (a, z, k) => a.map((v, i) => v * k + z[i] * (1 - k));
      const under = x => { for (let n = x; n; n = n.parentElement) { const c = rgb(getComputedStyle(n).backgroundColor); if (c[3] > .95) return c.slice(0, 3); } return [255, 255, 255]; }, fade = x => { let o = 1; for (let n = x; n; n = n.parentElement) o *= +getComputedStyle(n).opacity; return o; };
      const sizes = {}, weights = new Set(), fams = new Set(), low = [], long = []; let images = 0;
      for (const x of document.querySelectorAll('body *')) {
        if (x.closest('script,style,[hidden],.sr,.skip,option,dialog,template') || !x.getClientRects().length) continue; if (x.matches('img,video,canvas')) images++;
        const own = [...x.childNodes].filter(n => n.nodeType === 3 && n.data.trim()).map(n => n.data.trim()).join(' '); if (!own) continue; const s = getComputedStyle(x), f = parseFloat(s.fontSize); if (parseFloat(s.width) < 2) continue;
        const k = Math.round(f * 2) / 2; sizes[k] = (sizes[k] || 0) + 1; weights.add(s.fontWeight); fams.add(s.fontFamily.split(',')[0].replace(/"/g, ''));
        if (x.closest(':disabled') || x.closest('.is-gone') && x.tagName === 'IMG') continue; const bg = under(x), fg = mix(rgb(s.color).slice(0, 3), bg, rgb(s.color)[3] * fade(x)), a = lum(fg), z = lum(bg), r = (Math.max(a, z) + .05) / (Math.min(a, z) + .05), big = f >= 24 || f >= 18.66 && +s.fontWeight >= 700; if (r < (big ? 3 : 4.5) - .02) low.push(`${own.slice(0, 26)} ${r.toFixed(2)}`);
        if (x.matches('p') && own.length > 140) { const l = document.createRange(); l.selectNodeContents(x); const lines = new Set([...l.getClientRects()].map(q => Math.round(q.top))).size; const cpl = x.textContent.trim().length / lines; if (lines > 2 && cpl > 82) long.push(`${own.slice(0, 24)} ${cpl.toFixed(0)}`); }
      }
      const vis = [...document.querySelectorAll('main img,main video,main canvas')].filter(x => x.getClientRects().length && !x.closest('[hidden]')), y = Math.min(...vis.map(x => x.getBoundingClientRect().top)) / innerHeight, rad = new Set([...document.querySelectorAll('body *')].map(x => getComputedStyle(x).borderTopLeftRadius).filter(v => v !== '0px'));
      const shapes = [...document.querySelectorAll('main>section,main>article,main>article>section,main>article>header')].map(x => (x.className.split(' ')[0])); let run = 0, worst = 0; const H = document.documentElement.scrollHeight - document.querySelector('.hell').offsetHeight; for (let p = 0; p < H; p += innerHeight / 4) { const any = vis.some(v => { const r = v.getBoundingClientRect(), T = r.top + scrollY; return T < p + innerHeight && T + r.height > p; }); run = any ? 0 : run + .25; worst = Math.max(worst, run); }
      return { sizes, weights: [...weights], fams: [...fams], low: [...new Set(low)], long, rad: [...rad], y, images, screens: document.documentElement.scrollHeight / innerHeight, worst, kinds: new Set(shapes).size, over: document.documentElement.scrollWidth - innerWidth };
    });
    const s = Object.keys(m.sizes).map(Number).sort((a, z) => a - z), near = s.filter((v, i) => i && v / s[i - 1] < 1.1).length; if (side === 'saint') rows.push([type, w, s.join(' '), m.fams.join('+'), m.weights.join('/'), m.rad.join(' '), m.y.toFixed(2), `${m.images}/${m.screens.toFixed(1)}`, m.worst.toFixed(2)]);
    for (const x of m.low) bad.push(`${side} ${w} ${type}: contrast ${x}`); for (const x of m.long) bad.push(`${side} ${w} ${type}: long line ${x}`); if (m.over > 0) bad.push(`${side} ${w} ${type}: sideways +${m.over}`); if (m.fams.length > 2) bad.push(`${w} ${type}: families ${m.fams}`); await t.close();
  }
  await c.close();
}
await b.close(); console.log(['type', 'width', 'font sizes', 'families', 'weights', 'radii', 'first picture, screens', 'media/screens', 'screens without media'].join(' | ')); rows.forEach(r => console.log(r.join(' | '))); const u = [...new Set(bad)]; console.log(`\n${rows.length * 2} views, ${u.length} remarks`); u.slice(0, 70).forEach(x => console.log(x));
