// One script for the whole site. Everything readable works without it.
const d = document, root = d.documentElement, $ = (s, e = d) => e.querySelector(s), $$ = (s, e = d) => [...e.querySelectorAll(s)];
const W = JSON.parse($('#words').textContent), say = (k, v = {}) => W[k].replace(/\{(\w+)\}/g, (_, x) => v[x] ?? '');
const soft = matchMedia('(prefers-reduced-motion: reduce)'), mouse = matchMedia('(hover: hover) and (pointer: fine)');
const calm = () => root.classList.contains('calm');
const store = { get: k => { try { return localStorage['ev_' + k]; } catch { return undefined; } }, set: (k, v) => { try { localStorage['ev_' + k] = v; } catch { /* private mode: the choice lives until the tab closes */ } } };
const money = n => W.lang === 'en' ? `€${n.toFixed(2)}` : `${n.toFixed(2).replace('.', ',')} €`;
const el = (html) => { const t = d.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const safe = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const PLAY = $('.i-play')?.outerHTML + $('.i-pause')?.outerHTML;

/* ---------- touch answers at once, whatever the browser thinks of :active ---------- */
d.addEventListener('pointerdown', e => {
  const b = e.target.closest?.('a,button,label,select'); if (!b || b.disabled) return;
  const t0 = performance.now(); b.classList.add('is-pressed');
  const off = () => { removeEventListener('pointerup', off, true); removeEventListener('pointercancel', off, true); setTimeout(() => b.classList.remove('is-pressed'), Math.max(0, 140 - (performance.now() - t0))); };
  addEventListener('pointerup', off, true); addEventListener('pointercancel', off, true);
}, { passive: true });

/* ---------- things that start when you reach them ---------- */
root.classList.add('lit');
const seen = new IntersectionObserver(L => L.forEach(x => x.target.classList.toggle('is-seen', x.isIntersecting)), { rootMargin: '80px' });
$$('.flames').forEach(x => seen.observe(x));

// A scene plays once, after it has really been on screen for a moment: jumping past it does not spend it.
const scene = new IntersectionObserver(L => L.forEach(({ target: t, isIntersecting: on, intersectionRatio: r, intersectionRect: q }) => {
  clearTimeout(t._wait);
  if (on && (r > .35 || q.height > innerHeight * .3)) t._wait = setTimeout(() => { t.classList.add('is-in'); scene.unobserve(t); }, 360);
}), { threshold: [0, .1, .2, .36, .5, .75] });
$$('[data-ink],[data-altar]').forEach(x => scene.observe(x));

const quiet = new IntersectionObserver(L => L.forEach(x => { if (x.isIntersecting) { x.target.classList.add('is-in'); quiet.unobserve(x.target); } }), { rootMargin: '0px 0px -5% 0px' });
$$('.cards>li,.wares>li,.films>.film,.souls>li,.reach__list>li,.plain__parts>section,.facts>div,.been__list>li,.seats__list>li,.word__say,.ch__say,.shots>li').forEach(x => {
  if (x.getBoundingClientRect().top < innerHeight || x.parentNode.scrollWidth > x.parentNode.clientWidth + 4) return;
  x.style.transitionDelay = `${[...x.parentNode.children].indexOf(x) % 4 * 60}ms`; x.classList.add('will'); quiet.observe(x);
});

// No pointer to hover with: whatever crosses the middle of the screen wakes up by itself.
const middle = new IntersectionObserver(L => L.forEach(({ target: t, isIntersecting: on }) => {
  t.classList.toggle('is-touched', on); if (t.matches('[data-ware]')) turn(t, on);
}), { rootMargin: '-45% 0px -45% 0px' });
const wake = () => $$('.night,.soul,.cardsin,.ware,.film,.seats__list>li,.menu .map__list>li').forEach(x => mouse.matches ? middle.unobserve(x) : middle.observe(x));
wake(); mouse.addEventListener?.('change', wake);

/* ---------- saint or sinner ---------- */
const side = $('[data-side]'), tint = $('meta[name=theme-color]'), ownGround = root.style.getPropertyValue('--ground');
const showSide = () => { const s = root.classList.contains('sinner'); side.setAttribute('aria-pressed', s); if (!ownGround) tint.content = s ? '#E8451C' : '#3A9FD4'; };
showSide();
let turning = false;
side.addEventListener('click', async () => {
  if (turning) return; turning = true;
  const flip = () => { root.classList.toggle('sinner'); store.set('side', root.classList.contains('sinner') ? 'sinner' : 'saint'); showSide(); };
  const c = el('<div class="curtain" aria-hidden="true"><div class="flames is-seen"><i></i><i></i></div></div>');
  c.style.setProperty('--c', root.classList.contains('sinner') ? '#3A9FD4' : '#E8451C'); d.body.append(c);
  if (soft.matches || calm()) {
    c.style.transform = 'none'; const go = (a, b) => c.animate({ opacity: [a, b] }, { duration: 320, fill: 'forwards' }).finished;
    await go(0, 1); flip(); await go(1, 0);
  } else {
    const go = (a, b, ms, easing) => c.animate({ transform: [`translateY(${a}%)`, `translateY(${b}%)`] }, { duration: ms, easing, fill: 'forwards' }).finished;
    const draw = 'cubic-bezier(.45,0,.2,1)'; await go(130, 0, 520, draw); flip(); await go(0, -135, 620, draw);
  }
  c.remove(); turning = false;
});

/* ---------- header steps aside while reading down ---------- */
const top = $('.top'), icon = $('.icon'); let last = 0, tick = false;
const onScroll = () => {
  tick = false; const y = Math.max(0, scrollY);
  if (Math.abs(y - last) > 8) { top.classList.toggle('is-away', y > last && y > 160 && !d.querySelector('dialog[open]')); last = y; }
  if (icon && y < innerHeight * 1.1) icon.style.setProperty('--p', (Math.min(1, y / innerHeight) * (soft.matches || calm() ? .35 : 1)).toFixed(3));
};
addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });
top.addEventListener('focusin', () => top.classList.remove('is-away'));

/* ---------- dialogs: where the browser has none, the links lead to the footer list and the bag page ---------- */
const modal = typeof HTMLDialogElement === 'function' && 'showModal' in HTMLDialogElement.prototype;
function open(dl) {
  if (dl.open || dl._opening) return; dl._opening = true;
  // showModal restyles the whole page (over 100 ms on a slow phone): let the press paint first
  requestAnimationFrame(() => setTimeout(() => { dl._opening = false; root.style.overflow = 'hidden'; dl.showModal(); requestAnimationFrame(() => requestAnimationFrame(() => dl.classList.add('is-open'))); }));
}
function shut(dl) {
  if (!dl.open || dl._shutting) return; dl._shutting = true; dl.classList.remove('is-open');
  setTimeout(() => { dl.close(); dl._shutting = false; root.style.overflow = ''; }, 320);
}
const dialog = (cls, label, inner) => {
  const dl = el(`<dialog class="${cls}" aria-label="${safe(label)}">${inner}</dialog>`); d.body.append(dl);
  dl.addEventListener('cancel', e => { e.preventDefault(); shut(dl); });
  dl.addEventListener('click', e => { if (e.target.closest('[data-shut]')) shut(dl); });
  return dl;
};

let menu;
$('[data-menu-open]').addEventListener('click', e => {
  if (!modal) return; e.preventDefault();
  if (!menu) {
    const lang = $('.top__lang');
    menu = dialog('menu', W.menu, `<div class="menu__in"><div class="menu__bar"><a href="${lang.getAttribute('href')}" hreflang="${lang.hreflang}" lang="${lang.lang}">${lang.lang === 'fi' ? 'Suomeksi' : 'In English'}</a><button type="button" data-shut autofocus>${W.close}</button></div></div>`);
    const list = $('#map .map__list').cloneNode(true); $('.menu__in', menu).append(list); wake();
    list.addEventListener('click', ev => { const a = ev.target.closest('a'); if (a && a.pathname === location.pathname && !a.hash) { ev.preventDefault(); shut(menu); } });
  }
  open(menu);
});

/* ---------- a word at the bottom ---------- */
let sayBox;
function tell(html, ms = 2600) {
  sayBox?.remove(); sayBox = el(`<div class="say" role="status">${html}</div>`); d.body.append(sayBox); const b = sayBox;
  requestAnimationFrame(() => requestAnimationFrame(() => b.classList.add('is-up')));
  if (ms) setTimeout(() => { b.classList.remove('is-up'); setTimeout(() => b.remove(), 400); }, ms);
  return b;
}

/* ---------- bag ---------- */
let bag = []; try { bag = JSON.parse(store.get('bag') || '[]').filter(i => i && /^\d+$/.test(i.id) && i.q > 0); } catch { /* unreadable bag: start empty */ }
let live;                                                             // today's prices and stock
const check = () => live ??= fetch('/shop.json').then(r => r.json()).then(j => j.v).catch(() => { live = undefined; return {}; });
const count = $('[data-bag-count]');
const save = () => { store.set('bag', JSON.stringify(bag)); paint(); };
function add(b) {
  const host = b.closest('[data-ware]'), id = b.dataset.add, i = bag.find(x => x.id === id);
  if (i) i.q = Math.min(20, i.q + 1); else bag.push({ id, name: host.dataset.name, size: b.dataset.size, price: +b.dataset.price, img: host.dataset.img, href: host.dataset.href, q: 1 });
  save(); b.classList.add('is-in-bag'); setTimeout(() => b.classList.remove('is-in-bag'), 900);
  const s = tell(`<span>${safe(say('added_x', { x: `${host.dataset.name}, ${b.dataset.size}` }))}</span><button type="button">${W.bag}</button>`, 4200); $('button', s).onclick = () => { s.remove(); openBag(); };
}
const url = () => `${W.u_checkout}${W.lang === 'en' ? '/en' : ''}/cart/${bag.map(i => `${i.id}:${i.q}`).join(',')}`;
function bagHtml(head) {
  if (!bag.length) return `<p class="lead">${W.bag_empty}</p><p class="more"><a class="ink-btn" href="${W.u_shop}">${W.bag_go}</a></p>`;
  const sum = bag.reduce((a, i) => a + i.price * i.q, 0), left = Math.max(0, W.free - sum);
  return `<ul class="bag__list">${bag.map((i, n) => { const t = `${i.name}, ${i.size}`; return `<li class="bag__row"><img src="/img/${safe(i.img)}-420.webp" alt="" width="420" height="420"><div><${head}><a href="${safe(i.href)}">${safe(i.name)}</a></${head}><p>${safe(i.size)}${i.note ? `. <b>${W[i.note]}</b>` : ''}</p></div><p class="price">${money(i.price * i.q)}</p><div class="bag__q"><button type="button" data-q="-1" data-n="${n}" aria-label="${safe(say('less_x', { x: t }))}">−</button><b>${i.q}</b><button type="button" data-q="1" data-n="${n}" aria-label="${safe(say('more_x', { x: t }))}">+</button><button type="button" data-q="0" data-n="${n}" aria-label="${safe(say('remove_x', { x: t }))}">${safe(say('remove_x', { x: '' }).trim())}</button></div></li>`; }).join('')}</ul>
<div class="bag__free"><p>${left ? say('free_left', { x: money(left) }) : W.free_done}</p><div class="bag__bar" aria-hidden="true"><i style="transform:scaleX(${Math.min(1, sum / W.free)})"></i></div></div>
<p class="bag__sum"><span>${W.subtotal}</span><b>${money(sum)}</b></p>
<a class="flame-btn" data-checkout href="${url()}" target="_blank" rel="noopener"><i aria-hidden="true"></i><span>${W.checkout}</span><i aria-hidden="true"></i></a><p class="bag__note">${W.checkout_note}</p>`;
}
let sheet; const spots = () => [[$('[data-bag-page]'), 'h2'], [sheet && $('[data-bag-body]', sheet), 'h3']];
function paint() {
  const n = bag.reduce((a, i) => a + i.q, 0); count.hidden = !n; count.textContent = n;
  for (const [x, h] of spots()) if (x) x.innerHTML = bagHtml(h);
}
async function refresh() {
  const v = await check(); let changed = false;
  for (const i of bag) { const n = v[i.id]; if (!n) continue; const note = !n[1] ? 'changed_gone' : n[0] !== i.price ? 'changed_price' : i.note === 'changed_price' ? i.note : ''; if (n[0] !== i.price || note !== (i.note || '')) changed = true; i.price = n[0]; i.note = note; }
  if (changed) save();
}
function openBag() {
  sheet ??= dialog('sheet', W.bag, `<button type="button" class="sheet__scrim" data-shut tabindex="-1" aria-label="${W.close}"></button><div class="sheet__in"><div class="sheet__top"><h2>${W.bag}</h2><button type="button" class="sheet__x" data-shut autofocus>${W.close}</button></div><div data-bag-body></div></div>`);
  paint(); open(sheet); refresh();
}
$('[data-bag-open]').addEventListener('click', e => { if ($('[data-bag-page]') || !modal) return; e.preventDefault(); openBag(); });
d.addEventListener('click', e => {
  const q = e.target.closest('[data-q]'); if (q) { const i = bag[+q.dataset.n]; if (!i) return; i.q = q.dataset.q === '0' ? 0 : Math.min(20, i.q + +q.dataset.q); bag = bag.filter(x => x.q > 0); save(); return; }
  const p = e.target.closest('[data-add-picked]'); if (p) { pickThenAdd(p); return; }
  const a = e.target.closest('[data-add]'); if (a) add(a);
});
function pickThenAdd(p) {
  const host = p.closest('[data-ware]'), on = $('input[name=size]:checked', host), note = $('[data-pick-say]', host);
  if (!on) { note.textContent = W.pick_first; $('input[name=size]:not(:disabled)', host)?.focus(); return; }
  note.textContent = ''; Object.assign(p.dataset, { add: on.value, size: on.dataset.size, price: on.dataset.price }); add(p);
}
addEventListener('storage', e => { if (e.key === 'ev_bag') { try { bag = JSON.parse(e.newValue || '[]'); } catch { bag = []; } paint(); } });
paint(); if ($('[data-bag-page]') && bag.length) refresh();

// "+" opens the sizes over the picture; only one thing is open at a time
d.addEventListener('click', e => {
  const p = e.target.closest('[data-plus]'), shown = $('[data-plus][aria-expanded=true]'); if (!p && e.target.closest('.sizes')) return;
  if (shown && shown !== p) fold(shown, false); if (p) fold(p, p.getAttribute('aria-expanded') !== 'true');
});
const fold = (p, on) => { p.setAttribute('aria-expanded', on); p.nextElementSibling.hidden = !on; };

/* ---------- the flash: a thing shows its other side ---------- */
function turn(w, on) {
  if (!$('.ware__back', w) || w.classList.contains('is-turned') === on) return;
  w.classList.remove('is-flash'); void w.offsetWidth; w.classList.add('is-flash'); w.classList.toggle('is-turned', on);
  $('[data-flip]', w)?.setAttribute('aria-pressed', on);
}
$$('.ware').forEach(w => {
  $('[data-flip]', w)?.addEventListener('click', () => turn(w, !w.classList.contains('is-turned')));
  const look = $('.ware__look', w); look.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') turn(w, true); }); look.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') turn(w, false); });
});

/* ---------- player ---------- */
let audio, bar, now;
const mark = () => $$('[data-play]').forEach(b => { const on = now && !audio.paused && b.dataset.play === now.play; b.classList.toggle('is-playing', !!on); b.setAttribute('aria-label', say(on ? 'pause_x' : 'play_x', { x: b.dataset.title })); });
function playFrom(b) {
  if (!audio) {
    audio = new Audio(); audio.preload = 'none';
    bar = el(`<div class="player" role="region" aria-label="${W.preview}"><i class="player__line"></i><img alt="" width="56" height="56"><button type="button" class="play" data-toggle>${PLAY}</button><p><b></b><span></span></p><a href="">${W.full_song}</a><button type="button" class="x" data-x aria-label="${W.close}">×</button></div>`); d.body.append(bar);
    const t = $('[data-toggle]', bar), line = $('.player__line', bar);
    t.onclick = () => audio.paused ? audio.play().catch(() => {}) : audio.pause();
    $('[data-x]', bar).onclick = () => { audio.pause(); bar.classList.remove('is-up'); root.classList.remove('has-player'); };
    for (const ev of ['play', 'pause', 'ended']) audio.addEventListener(ev, () => { t.classList.toggle('is-playing', !audio.paused); t.setAttribute('aria-label', say(audio.paused ? 'play_x' : 'pause_x', { x: now.title })); mark(); });
    audio.addEventListener('timeupdate', () => { line.style.transform = `scaleX(${audio.duration ? audio.currentTime / audio.duration : 0})`; });
    if ('mediaSession' in navigator) { navigator.mediaSession.setActionHandler('play', () => audio.play()); navigator.mediaSession.setActionHandler('pause', () => audio.pause()); }
  }
  const s = b.dataset;
  if (now?.play === s.play && !audio.paused) { audio.pause(); return; }
  stopFilm();
  if (now?.play !== s.play) audio.src = s.play;
  now = { ...s }; audio.play().catch(() => mark());                    // in the same tap, or iOS refuses
  $('img', bar).src = `/img/${s.cover}-320.webp`; $('p b', bar).textContent = s.title; $('p span', bar).textContent = s.by; $('a', bar).href = s.href;
  bar.classList.add('is-up'); root.classList.add('has-player');
  if ('mediaSession' in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: s.title, artist: s.by, artwork: [{ src: `${location.origin}/img/${s.cover}-640.webp`, sizes: '640x640', type: 'image/webp' }] });
}
d.addEventListener('click', e => { const b = e.target.closest('[data-play]'); if (b) playFrom(b); });

/* ---------- films: YouTube loads only when asked ---------- */
let film;
function stopFilm() { if (film) { film.box.innerHTML = film.was; film = null; } }
d.addEventListener('click', e => {
  const a = e.target.closest('[data-film]'); if (!a || e.metaKey || e.ctrlKey) return; e.preventDefault();
  if (film?.box === a) return; audio?.pause(); stopFilm(); film = { box: a, was: a.innerHTML };
  const f = d.createElement('iframe'); f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; f.title = a.getAttribute('aria-label');
  f.src = `https://www.youtube-nocookie.com/embed/${a.dataset.film}?autoplay=1&playsinline=1&rel=0&hl=${W.lang}`; a.append(f);
});

/* ---------- silent loops: only what is on screen plays, a tap stops it ---------- */
const loops = $$('video[data-loop]');
if (loops.length) {
  const run = v => { if (!v.src) v.src = v.dataset.loop; v.muted = true; v.playbackRate = soft.matches ? .6 : 1; v.play().catch(() => {}); };
  const io = new IntersectionObserver(L => L.forEach(({ target: v, intersectionRatio: r }) => { v._on = r > .45; if (v._on && !v._held && !calm()) run(v); else v.pause(); }), { threshold: [0, .46, .8] });
  // some WebKit builds pause a looping video after its first round
  loops.forEach(v => v.addEventListener('pause', () => setTimeout(() => { if (v._on && v.paused && !v._held && !calm() && !d.hidden) run(v); }, 60)));
  loops.forEach(v => { io.observe(v); v.closest('button').addEventListener('click', () => { v._held = !v.paused; v.paused ? run(v) : v.pause(); }); });
  // Low Power Mode refuses to start video by itself: the first touch anywhere lets it
  d.addEventListener('touchend', () => loops.forEach(v => { if (v._on && v.paused && !v._held && !calm()) run(v); }), { once: true, passive: true });
}

/* ---------- filters ---------- */
const list = $('[data-list]');
if (list) {
  const items = [...list.children], want = {}, find = $('[data-find]'), n = $('[data-n]'), none = $('[data-none]');
  const apply = () => {
    const q = (find?.value || '').trim().toLowerCase().split(/\s+/).filter(Boolean); let k = 0;
    for (const i of items) { const ok = Object.entries(want).every(([a, v]) => !v || i.dataset[a] === v) && q.every(w => (i.dataset.words || '').includes(w)); i.hidden = !ok; if (ok) { k++; i.classList.add('is-in'); } }
    if (n) n.textContent = say('wares_n', { n: k }); if (none) none.hidden = !!k;
  };
  $$('[data-filter]').forEach(g => g.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; want[g.dataset.filter] = b.dataset.value; $$('button', g).forEach(x => x.setAttribute('aria-pressed', x === b)); apply(); }));
  find?.addEventListener('input', apply);
  const p = new URLSearchParams(location.search);
  if (find && p.get('q')) { find.value = p.get('q'); apply(); }
  for (const k of ['type', 'release', 'group']) if (p.get(k)) $(`[data-filter=${k}] [data-value="${CSS.escape(p.get(k))}"]`)?.click();
}

/* ---------- nights: the calendar moves on without a new build ---------- */
const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Helsinki' }).format(new Date()), nights = $$('.night');
if (nights.length) {
  const ahead = nights.filter(x => x.dataset.date >= today); nights.forEach(x => { if (x.dataset.date < today) x.classList.add('is-over'); });
  nights.forEach(x => x.classList.toggle('is-next', x === ahead[0]));
  const max = +$('[data-nights]').dataset.nights; if (max) ahead.forEach((x, i) => { x.hidden = i >= max; });
  for (const x of ahead) { const k = Math.round((Date.parse(x.dataset.date) - Date.parse(today)) / 864e5), s = $('[data-days]', x); if (x === ahead[0] || k < 2) { s.textContent = k < 2 ? W['days_' + k] : say('days_n', { n: k }); s.hidden = false; } }
  // a leg whose last night is over leaves with its heading; the first screen names the night that is next today, not on the day of the build
  const n = ahead[0], none = $('[data-none]'), line = $('[data-next-line]'), all = $('[data-all-nights]');
  $$('[data-leg]').forEach(l => { l.hidden = !$('.night:not(.is-over)', l); });
  if (none) none.hidden = !!n;
  if (line) { line.hidden = !n; if (n) line.textContent = say('next_show', { d: $('time b', n).textContent, x: `${$('h3', n).firstChild.textContent}, ${$('p b', n).textContent}` }); }
  if (all) { all.textContent = say('all_nights', { n: ahead.length }); all.parentNode.hidden = ahead.length < 2; }
}

/* ---------- the altar folds under a finger ---------- */
const altar = $('[data-altar]');
if (altar) {
  const wings = [...altar.children]; let t = false;
  const bend = () => { t = false; if (altar.scrollWidth <= altar.clientWidth + 4) { wings.forEach(w => { w.style.removeProperty('--f'); w.style.removeProperty('--a'); }); return; } const m = altar.scrollLeft + altar.clientWidth / 2, k = soft.matches || calm() ? .25 : 1; for (const w of wings) { const f = Math.max(-1, Math.min(1, (w.offsetLeft + w.offsetWidth / 2 - m) / w.offsetWidth)); w.style.setProperty('--f', (f * k).toFixed(3)); w.style.setProperty('--a', Math.abs(f * k).toFixed(3)); } };
  altar.addEventListener('scroll', () => { if (!t) { t = true; requestAnimationFrame(bend); } }, { passive: true }); addEventListener('resize', bend); bend();
}

/* ---------- the confessional arrives just before you do ---------- */
const box = $('[data-confess]');
if (box) { const io = new IntersectionObserver(([x]) => { if (x.isIntersecting) { io.disconnect(); import('__CONFESS__').then(m => m.default(box, { W, say, tell, soft, calm })).catch(() => {}); } }, { rootMargin: '700px' }); io.observe(box); }

/* ---------- small things ---------- */
const calmBtn = $('[data-calm]'), showCalm = () => { calmBtn.setAttribute('aria-pressed', calm()); calmBtn.textContent = calm() ? calmBtn.dataset.off : calmBtn.dataset.on; };
showCalm(); calmBtn.addEventListener('click', () => { root.classList.toggle('calm'); store.set('calm', calm() ? '1' : '0'); showCalm(); loops.forEach(v => { if (calm()) v.pause(); }); });
$$('[data-ticker] button').forEach(b => b.addEventListener('click', () => b.parentNode.classList.toggle('is-held')));
const copy = async t => { try { await navigator.clipboard.writeText(t); return true; } catch { const x = d.createElement('textarea'); x.value = t; d.body.append(x); x.select(); const ok = d.execCommand('copy'); x.remove(); return ok; } };
$$('[data-copy]').forEach(b => b.addEventListener('click', async () => { if (await copy($(b.dataset.copy).textContent)) tell(W.copied); }));

const write = $('[data-write]');
if (write) {
  const F = write.elements, who = () => F.topic.selectedOptions[0], show = () => { $('[data-to]').textContent = `${who().dataset.who}, ${F.topic.value}`; };
  const letter = () => [F.body.value.trim(), [F.name.value, F.phone.value].filter(Boolean).join(', ')].filter(Boolean).join('\n\n');
  F.topic.addEventListener('change', show); show();
  write.addEventListener('submit', e => { e.preventDefault(); location.href = `mailto:${F.topic.value}?subject=${encodeURIComponent('Erika Vikman: ' + who().textContent)}&body=${encodeURIComponent(letter())}`; });
  $('[data-copy-mail]').addEventListener('click', async () => { if (await copy(letter())) tell(safe(say('mail_copied', { x: F.topic.value })), 5000); });
}

// The picture you tapped travels to the next page where the browser can do it.
d.addEventListener('click', e => { const a = e.target.closest('a[href]'); if (!a || a.target) return; const m = a.matches('[data-morph]') ? a : $(`[data-morph][href="${a.getAttribute('href')}"]`, a.closest('li') || a); const i = m && $('img', m); if (i) i.style.viewTransitionName = 'cover'; });

if (W.lang === 'en' && /^fi\b/i.test(navigator.language) && !store.get('lang')) {
  const s = tell(`<span>${W.to_fi}</span><a href="${$('.top__lang').getAttribute('href')}">${W.to_fi_yes}</a><button type="button">${W.to_fi_no}</button>`, 0);
  s.addEventListener('click', e => { if (e.target.closest('a,button')) { store.set('lang', 'asked'); if (e.target.closest('button')) s.remove(); } });
}
