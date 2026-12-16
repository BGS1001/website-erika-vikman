// Does every animation really move, on every kind of device? Measures values twice instead of trusting classes.
// node tests/phone.mjs <base> <variant|all> [--only=part]    variants: android android-calm iphone iphone-calm desk desk-webkit android-land iphone-land
import { devices, launch, launchWebkit } from './browser.mjs';
const [base = 'http://localhost:4173', which = 'all', ...rest] = process.argv.slice(2), only = rest.find(a => a.startsWith('--only='))?.slice(7);
const px = devices['Pixel 7'], ip = devices['iPhone 13'], turned = v => ({ ...v, viewport: { width: 780, height: 360 }, screen: { width: 844, height: 390 } });
const V = {
  android: { e: 'chrome', o: px }, 'android-calm': { e: 'chrome', o: { ...px, reducedMotion: 'reduce' } }, iphone: { e: 'webkit', o: ip }, 'iphone-calm': { e: 'webkit', o: { ...ip, reducedMotion: 'reduce' } },
  desk: { e: 'chrome', o: { viewport: { width: 1440, height: 900 } } }, 'desk-webkit': { e: 'webkit', o: { viewport: { width: 1440, height: 900 } } }, 'android-land': { e: 'chrome', o: turned(px) }, 'iphone-land': { e: 'webkit', o: turned(ip) }
};
const table = {};
for (const name of which === 'all' ? Object.keys(V) : which.split(',')) {
  const { e, o } = V[name], b = e === 'webkit' ? await launchWebkit() : await launch(), slow = e === 'webkit' ? 2.6 : 1, touch = !!o.hasTouch, quiet = o.reducedMotion === 'reduce';
  const c = await b.newContext({ ...o, locale: 'en-GB' }), R = table[name] = {}, wait = ms => new Promise(r => setTimeout(r, ms * slow));
  // sound and films from outside are replaced by a clock: the test is about our page, not about somebody's server
  await c.addInitScript(() => {
    const P = HTMLMediaElement.prototype, st = new WeakMap(); window.__played = [];
    const own = m => m.tagName === 'AUDIO' || !(m.canPlayType('video/mp4; codecs="avc1.42E01E"'));
    const real = { play: P.play, pause: P.pause, paused: Object.getOwnPropertyDescriptor(P, 'paused').get };
    P.play = function () { window.__played.push(this.tagName + ' ' + (this.currentSrc || this.src)); if (!own(this)) return real.play.call(this); st.set(this, true); queueMicrotask(() => this.dispatchEvent(new Event('play'))); return Promise.resolve(); };
    P.pause = function () { if (!own(this)) return real.pause.call(this); if (st.get(this)) { st.set(this, false); queueMicrotask(() => this.dispatchEvent(new Event('pause'))); } };
    Object.defineProperty(P, 'paused', { get() { return own(this) ? !st.get(this) : real.paused.call(this); } });
  });
  await c.route(/youtube|ytimg|itunes\.apple/, r => r.fulfill({ status: 200, contentType: 'text/html', body: '<p>film</p>' }));
  const ok = (k, v, why = '') => { R[k] = v === null ? '—' : v ? 'ok' : 'FAIL ' + why; if (v === false) console.log(`   ${name} FAIL ${k} ${why}`); };
  const part = async (k, f) => { if (only && !only.split(',').some(x => k.includes(x))) return; try { await f(); } catch (x) { R[k] = 'FAIL ' + x.message.split('\n')[0].slice(0, 120); console.log(`   ${name} FAIL ${k} ${x.message.split('\n')[0]}`); } };
  const open = async (path, errs = []) => { const t = await c.newPage(); t.on('pageerror', x => errs.push(x.message)); t.setDefaultTimeout(9000 * slow); await t.goto(base + path, { waitUntil: 'load' }); return t; };
  const tr = (t, s) => t.evaluate(q => { const x = document.querySelector(q); return getComputedStyle(x).transform; }, s);
  const mid = (t, s, at = .5) => t.evaluate(([q, a]) => { const x = typeof q === 'string' ? document.querySelector(q) : q, r = x.getBoundingClientRect(); scrollTo({ top: scrollY + r.top + Math.min(r.height, innerHeight) / 2 - innerHeight * a, behavior: 'instant' }); }, [s, at]);
  const tap = async (t, s) => { const l = t.locator(s).first(); await l.scrollIntoViewIfNeeded(); await wait(120); const r = await l.boundingBox(), x = r.x + r.width / 2, y = r.y + r.height / 2; const hit = await t.evaluate(([q, a, d]) => { const el = document.querySelector(q), h = document.elementFromPoint(a, d); return el === h || el.contains(h) || (h && h.closest('a,button') === el); }, [s, x, y]); if (!hit) throw new Error(`something covers ${s}`); if (touch) await t.touchscreen.tap(x, y); else await t.mouse.click(x, y); };
  console.log('==', name);

  await part('hero', async () => {
    const t = await open('/'); const early = await t.evaluate(() => document.getAnimations().filter(a => /rise|halo|climb|fade/.test(a.animationName)).map(a => a.animationName).join()); ok('hero: arrives', early.split(',').filter(Boolean).length >= 3, early || 'nothing is moving');
    await wait(900); const way = await tr(t, '.icon__name'); await wait(600); const still = await tr(t, '.icon__name'); ok('hero: the name is still on its way after 1.5 s', way !== still, `${way} / ${still}`);
    const x = () => t.evaluate(() => new DOMMatrix(getComputedStyle(document.querySelector('.icon__flames i')).transform).m41);
    const a = await x(); await wait(1000); const f = await x(); ok('hero: the tongues travel', Math.abs(a - f) > 8, `${a} / ${f}`);
    await wait(1500);
    const h0 = await tr(t, '.icon .halo'), n0 = await tr(t, '.icon__name'); await t.evaluate(() => scrollTo({ top: innerHeight * .4, behavior: 'instant' })); await wait(250); const h1 = await tr(t, '.icon .halo'), n1 = await tr(t, '.icon__name'); ok('hero: halo and name answer the scroll', h0 !== h1 && n0 !== n1, h0 + ' / ' + h1); await t.close();
  });
  await part('side', async () => {
    const t = await open('/'); await wait(900); const g0 = await t.evaluate(() => getComputedStyle(document.querySelector('.icon')).backgroundColor), m0 = await t.evaluate(() => document.querySelector('meta[name=theme-color]').content);
    await tap(t, '[data-side]'); await wait(160); const way = await t.evaluate(() => { const x = document.querySelector('.curtain'); return x && (getComputedStyle(x).transform + getComputedStyle(x).opacity); }); await wait(1500);
    const g1 = await t.evaluate(() => getComputedStyle(document.querySelector('.icon')).backgroundColor), m1 = await t.evaluate(() => document.querySelector('meta[name=theme-color]').content), gone = await t.evaluate(() => !document.querySelector('.curtain'));
    ok('switch: curtain of fire', !!way && gone, String(way)); ok('switch: sky becomes hell', g0 !== g1 && m0 !== m1, `${g0} ${g1}`);
    await t.reload({ waitUntil: 'load' }); ok('switch: remembered', await t.evaluate(() => document.documentElement.classList.contains('sinner'))); await t.evaluate(() => { localStorage.clear(); }); await t.close();
  });
  await part('menu', async () => {
    const t = await open('/tour'); await wait(300); await tap(t, '[data-menu-open]'); await wait(90); const a = await tr(t, '.menu__in').catch(() => 'none'); await wait(600); const z = await tr(t, '.menu__in'); ok('menu: drops in', z === 'none' || /matrix\(1, 0, 0, 1, 0, 0\)/.test(z), `${a} / ${z}`);
    await tap(t, '.menu [data-shut]'); await wait(600); ok('menu: closes', await t.evaluate(() => !document.querySelector('.menu').open)); await tap(t, '[data-menu-open]'); await wait(500); await tap(t, '.menu .map__list li:nth-child(2) a'); await t.waitForURL('**/music'); ok('menu: leads on', true); await t.close();
  });
  await part('nights', async () => {
    const t = await open('/tour'); await wait(300); const s = '.night:nth-child(2) h3', q = '.nights:last-of-type .night:nth-child(3)'; const n = await t.evaluate(() => { const l = [...document.querySelectorAll('.night:not(.is-next)')]; l[2].id = 'pick'; return l.length; });
    const a = await tr(t, '#pick h3'); await mid(t, '#pick'); if (!touch) await t.hover('#pick'); await wait(700); const z = await tr(t, '#pick h3'); ok('tour: the row in the middle steps forward', a !== z, `${a} / ${z} of ${n}`);
    ok('tour: next night burns', await t.evaluate(() => { const l = document.querySelectorAll('.is-next'); return l.length === 1 && getComputedStyle(l[0]).backgroundColor === 'rgb(241, 226, 60)' && /\d|Ton|Tom/.test(l[0].querySelector('[data-days]').textContent); }));
    const y0 = await tr(t, '.top'); await t.evaluate(() => scrollTo({ top: 900, behavior: 'instant' })); await wait(60); await t.evaluate(() => scrollBy({ top: 400, behavior: 'instant' })); await wait(600); const y1 = await tr(t, '.top'); await t.evaluate(() => scrollBy({ top: -300, behavior: 'instant' })); await wait(600); const y2 = await tr(t, '.top'); ok('header: steps aside and returns', y1 !== y2 && /-5\d|-6\d|-3\d/.test(y1), `${y0} ${y1} ${y2}`); await t.close();
  });
  await part('altar', async () => {
    const t = await open('/'); await wait(300); const wide = await t.evaluate(() => { const a = document.querySelector('[data-altar]'); return a.scrollWidth <= a.clientWidth + 4; }); const w = '.wing:nth-child(2) .wing__in', a = await tr(t, w);
    if (!wide) { const one = () => t.evaluate(() => { const c = getComputedStyle(document.querySelector('.wing .wing__in')); return [+c.opacity, c.transform]; }); const before = await one(); await mid(t, '[data-altar]'); await t.waitForFunction(() => document.querySelector('[data-altar]').classList.contains('is-in')); await wait(500); const during = await one(); await wait(2200); const after = await one(); ok('altar: the cards unfold when you get there', before[0] === 0 && during[1] !== after[1] && after[0] === 1, `${before} / ${during} / ${after}`); }
    await mid(t, '[data-altar]');
    if (wide) { await wait(700); const m = await tr(t, w); await wait(1900); const z = await tr(t, w); ok('altar: wings open', a !== z && (m !== z || slow > 1), `${a} / ${m} / ${z}`); }
    else { await wait(300); await t.evaluate(() => document.querySelector('[data-altar]').scrollBy({ left: 170, behavior: 'instant' })); await wait(350); const m = await tr(t, w); await t.evaluate(() => { const x = document.querySelector('[data-altar]'); x.scrollTo({ left: document.querySelector('.wing:nth-child(2)').offsetLeft - 30, behavior: 'instant' }); }); await wait(600); const z = await tr(t, w); ok('altar: wings open', a !== m && a !== z, `${a} / ${m} / ${z}`); }
    await t.close();
  });
  await part('confess', async () => {
    const t = await open('/'); await mid(t, '.confess__stage', .45); await wait(2600); const live = await t.evaluate(() => document.querySelector('.confess').classList.contains('is-live')); if (!live) { ok('confession: the face assembles', e === 'webkit' ? null : false, 'no WebGL'); }
    const shot = async () => (await t.locator('.confess__stage').screenshot({ type: 'png' })); const diff = (p, q) => { let n = 0; const l = Math.min(p.length, q.length); for (let i = 0; i < l; i += 97) if (p[i] !== q[i]) n++; return n / (l / 97); };
    if (live) { await wait(2400); await shot(); await wait(700); const p = await shot(); await wait(900); const q = await shot(); ok('confession: a whole picture holds still', diff(p, q) === 0, diff(p, q).toFixed(3)); await tap(t, '.confess__stage'); await wait(300); const r = await shot(); await wait(900); const u = await shot(); ok('confession: the face assembles', diff(r, u) > .2 && diff(r, p) > .2, `${diff(r, u).toFixed(3)} ${diff(r, p).toFixed(3)}`); await wait(3500); }
    const net = []; t.on('request', r => net.push(r.url())); await t.locator('#sin').fill('I ate the last cinnamon bun'); await wait(500); const typed = live && await shot(); await t.locator('#who').fill('Test'); await tap(t, '.confess .flame-btn'); await wait(700); if (live) { const burning = await shot(); ok('confession: the words burn', diff(typed, burning) > .02, diff(typed, burning).toFixed(3)); }
    await t.waitForSelector('[data-confess-after]:not([hidden])'); await wait(900); const ink = await t.evaluate(() => { const k = document.querySelector('[data-card]'), d = k.getContext('2d').getImageData(0, 0, k.width, k.height).data, s = new Set(); for (let i = 0; i < d.length; i += 40004) s.add(d[i] + ',' + d[i + 1] + ',' + d[i + 2]); return s.size; }); ok('confession: a card is drawn', ink > 6, ink + ' colours');
    const out = net.filter(u => !u.startsWith(base) && !u.startsWith('blob') && !u.startsWith('data')); ok('confession: nothing leaves the phone', !out.length && !net.some(u => /cinnamon|Test/.test(decodeURIComponent(u))), out.join(' ')); await t.close();
  });
  await part('loops', async () => {
    const t = await open('/video'); await wait(400); await mid(t, '.loop'); await wait(1500); const v = () => t.evaluate(() => { const x = document.querySelector('video[data-loop]'); return [x.currentTime, x.paused, !!x.src, window.__played.filter(p => /VIDEO/.test(p)).length]; }); const a = await v(); await wait(1200); const z = await v(); const can = await t.evaluate(() => !!document.createElement('video').canPlayType('video/mp4; codecs="avc1.42E01E"'));
    ok('live: the loop plays by itself', can ? z[0] !== a[0] && !z[1] : z[3] > 0 && !z[1], `${a} / ${z}`); await tap(t, '.loop__frame'); await wait(400); const p = await v(); ok('live: a tap stops it', p[1], String(p)); await tap(t, '.loop__frame'); await wait(400); ok('live: a tap starts it again', !(await v())[1]);
    await t.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: 'instant' })); await wait(700); ok('live: rests off screen', (await v())[1]);
    await t.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await wait(300); await tap(t, '[data-film]'); await wait(400); ok('film: opens here, after a tap', /youtube-nocookie\.com\/embed\/V3vbVd1ynnk/.test(await t.evaluate(() => document.querySelector('.film__frame iframe')?.src || ''))); await t.close();
  });
  await part('word', async () => {
    const t = await open('/story'); await wait(300); const clip = () => t.evaluate(() => getComputedStyle(document.querySelector('.word__huge>*')).clipPath); const a = await clip(); await mid(t, '.word__huge'); await wait(700); const m = await clip(); await wait(quiet ? 2600 : 1900); const z = await clip(); ok('story: the word writes itself', a !== z && m !== a && !/100%/.test(z), `${a} / ${m} / ${z}`);
    // a jump past a scene must not spend it
    await t.reload({ waitUntil: 'load' }); await wait(200); await t.evaluate(() => scrollTo({ top: document.body.scrollHeight * .8, behavior: 'smooth' })); await wait(1400); const spent = await t.evaluate(() => [...document.querySelectorAll('[data-ink]')].filter(x => { const y = x.getBoundingClientRect(); return x.classList.contains('is-in') && y.bottom < -innerHeight * 1.2 && y.top + scrollY > innerHeight * 1.6; }).length); await mid(t, '.word__huge'); await wait(1200); ok('story: a jump does not spend the scene', spent === 0 && await t.evaluate(() => document.querySelector('[data-ink]').classList.contains('is-in')), spent + ' spent'); await t.close();
  });
  await part('shop', async () => {
    const t = await open('/shop'); await wait(400); const tx = async () => tr(t, '.ticker__btn span'); const a = await tx(); await wait(900); const z = await tx(); ok('shop: the line runs', a !== z, `${a} / ${z}`); await tap(t, '.ticker__btn'); await wait(300); const h1 = await tx(); await wait(700); ok('shop: a tap holds the line', h1 === await tx());
    await t.evaluate(() => { [...document.querySelectorAll('.ware')].find(x => x.querySelector('.ware__back')).id = 'pick'; }); const op = () => t.evaluate(() => getComputedStyle(document.querySelector('#pick .ware__back')).opacity); const o0 = await op(); await mid(t, '#pick .ware__look'); if (!touch) await t.hover('#pick .ware__look'); await wait(900); const o1 = await op(); ok('shop: the flash shows the back', o0 === '0' && o1 === '1', `${o0} ${o1}`);
    await tap(t, '#pick [data-flip]'); await wait(700); ok('shop: the arrows turn it', (await op()) !== o1 || !touch, await op());
    await tap(t, '#pick [data-plus]'); await wait(400); ok('shop: plus opens the sizes', await t.evaluate(() => !document.querySelector('#pick .sizes').hidden)); await tap(t, '#pick .size:not(:disabled)'); await wait(400); ok('shop: in the bag', (await t.evaluate(() => document.querySelector('[data-bag-count]').textContent)) === '1');
    const chip = await t.evaluate(() => { const x = [...document.querySelectorAll('[data-filter=type] button')].find(q => q.dataset.value === 'hoodie'); x.id = 'chip'; return +x.querySelector('sup').textContent; }); await tap(t, '#chip'); await wait(400); ok('shop: filter', chip === await t.evaluate(() => document.querySelectorAll('.ware:not([hidden])').length));
    await t.evaluate(() => document.querySelector('[data-filter=type] button').click()); await t.locator('[data-find]').fill('socks'); await wait(300); ok('shop: search', 1 === await t.evaluate(() => document.querySelectorAll('.ware:not([hidden])').length));
    await t.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await wait(500); await tap(t, '[data-bag-open]'); await wait(700); const s = await tr(t, '.sheet__in'); ok('bag: slides in', s === 'none' || /matrix\(1, 0, 0, 1, 0, 0\)/.test(s), s); const href = await t.evaluate(() => document.querySelector('.sheet [data-checkout]').href); ok('bag: checkout link carries the order', /^https:\/\/sinnersclub\.fi\/en\/cart\/\d+:1$/.test(href), href);
    await tap(t, '.sheet [data-q="1"]'); await wait(200); ok('bag: plus one', /:2$/.test(await t.evaluate(() => document.querySelector('.sheet [data-checkout]').href)));
    if ((o.viewport?.width || 0) > 520) { const y = Math.round(o.viewport.height / 2); if (touch) await t.touchscreen.tap(20, y); else await t.mouse.click(20, y); } else await tap(t, '.sheet__x'); await wait(600); ok('bag: closes by a tap beside it', await t.evaluate(() => !document.querySelector('.sheet').open)); await t.close();
  });
  await part('player', async () => {
    const t = await open('/music'); await wait(400); await t.evaluate(() => { document.querySelectorAll('.cardsin')[3].id = 'pick'; }); await mid(t, '#pick'); if (!touch) await t.hover('#pick'); await wait(600); const lit = await t.evaluate(() => getComputedStyle(document.querySelector('#pick .play')).backgroundColor); ok('songs: the sleeve in the middle lights its button', lit === 'rgb(241, 226, 60)', lit);
    await tap(t, '#pick .play'); await wait(600); const st = await t.evaluate(() => [window.__played.some(p => /^AUDIO https:\/\/audio-ssl/.test(p)), document.querySelector('#pick .play').classList.contains('is-playing'), getComputedStyle(document.querySelector('.player')).transform]); ok('player: sound starts inside the tap', st[0] && st[1], String(st)); ok('player: rises from the bottom', st[2] === 'none' || /, 0\)$/.test(st[2]), st[2]);
    await tap(t, '.player [data-toggle]'); await wait(400); ok('player: pauses', await t.evaluate(() => !document.querySelector('#pick .play').classList.contains('is-playing'))); await t.close();
  });
  await part('reading', async () => {
    const bad = [], errs = [], over = [];
    for (const p of quiet || slow > 1 && name !== 'iphone' ? ['/', '/story', '/people', '/shop', '/music/erika-vikman', '/table'] : ['/', '/tour', '/music', '/music/erika-vikman', '/video', '/story', '/people', '/shop', '/shop/ich-plus-komme-t-shirt-white', '/bag', '/table', '/contact', '/press', '/faq', '/nothing-here']) {
      const t = await open(p, errs); await wait(250); const [H, h] = await t.evaluate(() => [document.documentElement.scrollHeight, innerHeight]);
      for (let y = 0; y < H; y += h / 2) { await t.evaluate(v => scrollTo({ top: v, behavior: 'instant' }), y); await new Promise(r => setTimeout(r, 480)); }          // a reader stays about half a second
      await wait(900);
      const left = await t.evaluate(() => [...document.querySelectorAll('main *')].filter(x => { if (!x.textContent.trim() || x.children.length || x.closest('[hidden],dialog,.sr,script,.ware__back,option')) return false; let o = 1, n = x, clip = false; while (n && n !== document.body) { const s = getComputedStyle(n); o *= +s.opacity; if (/inset\([^)]*100%/.test(s.clipPath)) clip = true; n = n.parentElement; } return o < .5 || clip; }).map(x => x.textContent.trim().slice(0, 30)).slice(0, 4)); if (left.length) bad.push(p + ': ' + left.join(' | '));
      const w = await t.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (w > 0) over.push(p + ' +' + w); await t.close();
    }
    ok('reading: nothing stays hidden', !bad.length, bad.join('; ')); ok('reading: no sideways scroll', !over.length, over.join('; ')); ok('reading: no script errors', !errs.length, [...new Set(errs)].join('; '));
  });
  await b.close();
}
const names = Object.keys(table), keys = [...new Set(names.flatMap(n => Object.keys(table[n])))]; console.log('\n' + ['check'.padEnd(46), ...names.map(n => n.padEnd(13))].join(''));
for (const k of keys) console.log([k.padEnd(46), ...names.map(n => (table[n][k] || '').slice(0, 4).padEnd(13))].join(''));
const fails = names.flatMap(n => Object.entries(table[n]).filter(([, v]) => /^FAIL/.test(v))); console.log(`\n${names.length} variants, ${names.reduce((a, n) => a + Object.keys(table[n]).length, 0)} measurements, ${fails.length} failed`); process.exitCode = fails.length ? 1 : 0;
