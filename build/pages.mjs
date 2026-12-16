// One function per page type. Each returns what shell() needs. Texts come from data/, never from here.
import { site, shows, releases, videos, people, story, contacts, press, pages, products, productText, stockDate, images, esc, goth, pic, preload, groundOf } from './lib.mjs';
import { HALO, flame, flames, playBtn, releaseCard, sizeName, ware, facade, loops, night, tagOf } from './parts.mjs';

const today = new Date().toISOString().slice(0, 10);
const ahead = shows.upcoming.filter(n => n.date >= today), behind = [...shows.upcoming.filter(n => n.date < today).reverse(), ...shows.past];
const rel = slug => { const r = releases.find(x => x.slug === slug); if (!r) throw new Error(`No release "${slug}"`); return r; };
const vid = id => { const v = videos.list.find(x => x.id === id); if (!v) throw new Error(`No video "${id}"`); return v; };
const abs = (S, p) => site.url + (S.to(p) === '/' ? '' : S.to(p));
const iso = s => `PT${Math.floor(s / 60)}M${s % 60}S`;
const ERIKA = S => ({ '@type': ['Person', 'MusicGroup'], '@id': site.url + '/#erika', name: site.name, url: abs(S, '/'), image: `${site.url}/img/eden-1400.webp`, birthDate: '1993-02-20', birthPlace: { '@type': 'Place', name: 'Tampere, Finland' }, jobTitle: S.t('job'), genre: ['Pop', 'Disco', 'Electropop'], sameAs: [...site.socials.map(s => s.url), 'https://en.wikipedia.org/wiki/Erika_Vikman'] });
const BY = { '@type': 'MusicGroup', '@id': site.url + '/#erika', name: site.name };

/* ---------- home ---------- */
const FIG = '(min-width:900px) 62vh, (min-width:600px) 70vw, 112vw';
export function home(S) {
  const three = ['ich-komme', 'father', 'adam-and-steve'].map(rel), n = ahead[0];
  const wares = ['father-color-t-shirt-black', '90-s-t-shirt-washed-grey', 'ich-plus-komme-t-shirt-white', 'father-color-top-black'].map(h => products.find(p => p.handle === h)).filter(Boolean);
  const t1 = story.chapters[0];
  return {
    path: '/', title: S.t('home_title'), desc: S.t('home_desc'), og: '/og/home.jpg', cls: 'is-home',
    preload: preload('cross', FIG),
    schema: [ERIKA(S), { '@type': 'WebSite', '@id': site.url + '/#site', url: abs(S, '/'), name: site.name, inLanguage: S.lang }],
    body: `
<section class="icon">
<div class="icon__stage">${HALO}
<h1 class="icon__name"><span class="sr">${site.name}</span></h1>
${pic('cross', { cls: 'icon__figure', alt: S.t('alt_cross'), sizes: FIG, eager: true })}</div>
${flames('icon__flames')}
<div class="icon__foot"><p class="icon__line"><span>${S.t('hero_1')}</span> <span>${S.t('hero_2')}</span></p>
<div class="icon__act">${flame(S.t('get_tickets'), `href="${S.to('/tour')}"`)}${n ? `<p data-next-line>${S.t('next_show', { d: S.short(n.date), x: esc(S.pick(n.city) + ', ' + S.pick(n.venue)) })}</p>` : ''}</div></div>
</section>

<section class="coming band-fire" aria-labelledby="h-tour" data-leg>
<div class="wrap"><h2 id="h-tour" class="big">${S.t('nav_tour')}</h2>
<p class="lead">${S.t('home_tour_lead')}</p>
<ol class="nights" data-nights="4">${ahead.map((x, i) => night(S, x, { next: !i, hidden: i > 3 })).join('')}</ol>
<p class="more"><a class="ink-btn" data-all-nights href="${S.to('/tour')}">${S.t('all_nights', { n: ahead.length })}</a></p></div>
</section>

<section class="altar band-ink" aria-labelledby="h-three">
<div class="wrap"><h2 id="h-three" class="big">${S.t('home_three')}</h2></div>
<ol class="altar__wings" data-altar>${three.map((r, i) => { const g = groundOf(r.ground); return `<li class="wing" style="--g:${g.ground};--o:${g.text}"><div class="wing__in"><a class="wing__cover" href="${S.to('/music/' + r.slug)}" data-morph tabindex="-1" aria-hidden="true">${pic(r.cover, { sizes: '(min-width:900px) 32vw, 80vw', max: 1200 })}</a>${playBtn(S, r, undefined, 'play play--big')}<h3><a href="${S.to('/music/' + r.slug)}">${goth(r.title)}</a></h3><p>${S.t('three_' + (i + 1))}</p></div></li>`; }).join('')}</ol>
<div class="wrap more"><a class="cream-btn" href="${S.to('/music')}">${S.t('all_sins', { n: releases.length })}</a></div>
</section>

<section class="confess" id="confess" data-confess data-face="/img/father-face-1280.webp" aria-labelledby="h-confess">
<div class="confess__stage" aria-hidden="true">${pic('father-face', { cls: 'confess__still', sizes: '100vw' })}<canvas></canvas></div>
<div class="confess__box">
<h2 id="h-confess">${S.t('confess_title')}</h2>
<form class="confess__form" data-confess-form method="dialog">
<label><span>${S.t('confess_sin')}</span><textarea id="sin" rows="2" maxlength="80" required placeholder="${esc(S.t('confess_hint'))}"></textarea></label>
<label><span>${S.t('confess_name')}</span><input id="who" maxlength="22" autocomplete="off"></label>
${flame(S.t('confess_go'), 'type="submit"')}
<p class="confess__safe">${S.t('confess_safe')}</p></form><noscript><p class="lead">${S.t('nojs_sin')}</p></noscript>
<div class="confess__after" data-confess-after hidden><p class="confess__answer" data-answer role="status"></p><div class="confess__card"><canvas data-card width="1080" height="1920" role="img" aria-label="${esc(S.t('card_alt'))}"></canvas></div>
<div class="confess__acts">${flame(S.t('card_share'), 'data-share')}<button type="button" class="cream-btn" data-save>${S.t('card_save')}</button><button type="button" class="text-btn" data-again>${S.t('confess_again')}</button></div></div>
</div>
</section>

<section class="witness band-flame" aria-labelledby="h-live">
<div class="wrap"><h2 id="h-live" class="big">${S.t('home_live')}</h2></div>
${loops(S, videos.loops)}
<div class="wrap witness__film">${facade(S, vid(videos.first), { sizes: '(min-width:900px) 62vw, 92vw', cls: 'film--lead', say: false })}<div><h3>${S.t('first_film')}</h3><p>${esc(S.pick(vid(videos.first).where))}</p><p class="more"><a class="ink-btn" href="${S.to('/video')}">${S.t('all_films', { n: videos.list.length })}</a></p></div></div>
</section>

<section class="word band-ink" aria-labelledby="h-story">
<div class="wrap"><p class="word__huge" lang="sv" data-ink><span>${t1.word}</span></p>
<div class="word__say"><h2 id="h-story">${S.t('home_story')}</h2><p class="lead">${S.t('home_story_text')}</p><p class="more"><a class="cream-btn" href="${S.to('/story')}">${S.t('home_story_go')}</a></p></div></div>
</section>

<section class="gang band-cream" aria-labelledby="h-gang">
<div class="wrap"><h2 id="h-gang" class="big">${S.t('nav_people')}</h2><p class="lead">${S.t('home_people')}</p></div>
<ul class="gang__row" data-swipe>${[['sing', 0], ['dress', 0], ['see', 1], ['dress', 2]].map(([g, i]) => personCard(S, people.groups.find(x => x.id === g).people[i], 3)).join('')}</ul>
<div class="wrap more"><a class="ink-btn" href="${S.to('/people')}">${S.t('all_people')}</a></div>
</section>

<section class="club band-sky" aria-labelledby="h-club">
<div class="wrap"><h2 id="h-club" class="club__sign">${pic('emblem', { alt: 'Sinners Club', sizes: '(min-width:900px) 46vw, 92vw' })}</h2><p class="lead">${S.t('home_club', { n: products.length })}</p>
<ul class="wares wares--four">${wares.map(p => ware(S, p)).join('')}</ul>
<p class="more"><a class="ink-btn" href="${S.to('/shop')}">${S.t('all_wares', { n: products.length })}</a></p></div>
</section>` };
}

/* ---------- tour ---------- */
const place = (S, n) => ({ '@type': 'Place', name: S.pick(n.venue), address: { '@type': 'PostalAddress', ...(n.address ? { streetAddress: n.address } : {}), ...(n.postal ? { postalCode: n.postal } : {}), addressLocality: S.pick(n.place || n.city), addressCountry: n.country } });
export const eventOf = (S, n) => ({ '@type': 'MusicEvent', name: `${site.name}${n.tour ? ': ' + shows.tour.name : ''}, ${S.pick(n.city)}`, startDate: n.date + (n.start || n.doors ? 'T' + (n.start || n.doors) : ''), ...(n.doors ? { doorTime: n.date + 'T' + n.doors } : {}), eventStatus: 'https://schema.org/EventScheduled', eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode', location: place(S, n), performer: BY, image: `${site.url}/img/poster-1440.webp`, description: S.t('event_desc', { v: S.pick(n.venue), c: S.pick(n.city) }), url: `${abs(S, '/tour')}#d${n.date}`, offers: { '@type': 'Offer', url: n.tickets, availability: 'https://schema.org/InStock' }, ...(n.age ? { typicalAgeRange: n.age + '-' } : {}) });
export function tour(S) {
  const homeGround = ahead.filter(n => !n.tour), eu = ahead.filter(n => n.tour);
  const rows = (l, first) => `<ol class="nights" data-nights>${l.map((n, i) => night(S, n, { next: first && !i })).join('')}</ol>`;
  return {
    path: '/tour', title: S.t('tour_title'), desc: S.t('tour_desc'), og: '/og/tour.jpg', cls: 'is-tour', preload: preload('live-arm', '100vw'),
    schema: ahead.map(n => eventOf(S, n)),
    body: `
<section class="saint saint--tour">${pic('live-arm', { alt: S.t('alt_arm'), sizes: '100vw', cls: 'saint__pic', eager: true })}<div class="saint__say wrap"><h1 class="huge">${S.t('nav_tour')}</h1><p class="lead">${S.t('tour_lead')}</p></div></section>
<section class="coming coming--page band-fire">
<div class="wrap">
${homeGround.length ? `<div data-leg><h2 class="nights__head">${S.t('tour_home')}</h2>${rows(homeGround, true)}</div>` : ''}
${eu.length ? `<div class="euro" data-leg>${pic('poster', { cls: 'euro__pic', alt: S.t('alt_poster'), sizes: '(min-width:992px) 26vw, 92vw' })}<div><h2 class="nights__head">${shows.tour.name} <span>${esc(S.pick(shows.tour.season))}</span></h2>${rows(eu, !homeGround.length)}</div></div>` : ''}
<p class="lead" data-none${ahead.length ? ' hidden' : ''}>${S.t('tour_none')}</p></div>
</section>
<section class="bring band-ink"><div class="wrap bring__in"><div><h2>${S.t('tour_book')}</h2><p class="lead">${S.t('tour_book_text')}</p><p class="more"><a class="cream-btn" href="${S.to('/contact')}">${S.t('tour_book_go')}</a></p></div>${pic('live-sit', { alt: S.t('alt_sit'), sizes: '(min-width:992px) 40vw, 92vw' })}</div></section>
<section class="been band-flame" aria-labelledby="h-been"><div class="wrap"><h2 id="h-been">${S.t('tour_been')}</h2></div>${loops(S, videos.loops)}<div class="wrap"><ol class="been__list">${behind.map(n => `<li><time datetime="${n.date}">${S.date(n.date)}</time> <b>${esc(S.pick(n.city))}</b> <span>${esc(S.pick(n.venue))}${n.note ? `. ${esc(S.pick(n.note))}` : ''}</span></li>`).join('')}</ol></div></section>` };
}

/* ---------- music ---------- */
export function music(S) {
  const groups = ['own', 'with', 'tv', 'before'];
  return {
    path: '/music', title: S.t('music_title'), desc: S.t('music_desc', { n: releases.length }), og: '/og/music.jpg', cls: 'is-music', preload: preload(releases[1].cover, '(min-width:1100px) 22vw, (min-width:700px) 30vw, 46vw', 640),
    schema: [{ '@type': 'ItemList', name: S.t('music_title'), numberOfItems: releases.length, itemListElement: releases.map((r, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(S, '/music/' + r.slug), name: r.title })) }],
    body: `
<section class="sins band-ink"><div class="wrap"><h1 class="huge">${S.t('nav_music')}</h1><p class="lead">${S.t('music_lead', { n: releases.length })}</p>
<div class="chips" role="group" aria-label="${esc(S.t('filter'))}" data-filter="group"><button type="button" aria-pressed="true" data-value="">${S.t('all')} <sup>${releases.length}</sup></button>${groups.map(g => `<button type="button" aria-pressed="false" data-value="${g}">${S.t('g_' + g)} <sup>${releases.filter(r => r.group === g).length}</sup></button>`).join('')}</div>
<ul class="cards" data-list>${releases.map((r, i) => releaseCard(S, r, i)).join('')}</ul></div></section>` };
}

const ROLE = ['write', 'produce', 'mix', 'master', 'video', 'choreo', 'costume', 'makeup', 'photo'];
export function release(S, r, i) {
  const { ground, text } = groundOf(r.ground), many = r.tracks.length > 1, name = r.title;
  const films = r.videos.map(vid), things = products.filter(p => p.release === r.slug), prev = releases[i + 1], next = releases[i - 1];
  const mean = r.mean && (S.lang === 'en' ? r.mean.en : r.mean.fi), src = r.tracks.find(t => t.preview);
  const links = Object.entries(r.links), NAMES = { apple: 'Apple Music', spotify: 'Spotify', deezer: 'Deezer', youtube: 'YouTube Music' };
  const total = r.tracks.reduce((a, t) => a + (t.sec || 0), 0);
  return {
    path: '/music/' + r.slug, title: r.by ? `${name}, ${r.by}` : name, desc: cut(S.pick(r.text)), og: `/og/${r.slug}.jpg`, ogType: many ? 'music.album' : 'music.song', cls: 'is-sin', ground, text, up: [S.t('nav_music'), '/music'],
    preload: preload(r.cover, '(min-width:900px) 44vw, 92vw'),
    schema: [{ '@type': many ? 'MusicAlbum' : 'MusicRecording', name, url: abs(S, '/music/' + r.slug), image: `${site.url}/img/${r.cover}-${images[r.cover].widths.at(-1)}.webp`, datePublished: r.date, byArtist: r.by ? { '@type': 'MusicGroup', name: r.by } : BY, ...(many ? { numTracks: r.tracks.length, albumProductionType: 'https://schema.org/StudioAlbum', track: r.tracks.map((t, k) => ({ '@type': 'MusicRecording', position: k + 1, name: t.title, ...(t.sec ? { duration: iso(t.sec) } : {}) })) } : { duration: iso(r.tracks[0].sec) }), recordLabel: { '@type': 'Organization', name: r.label }, ...(links.length ? { sameAs: links.filter(([, u]) => !/search/.test(u)).map(([, u]) => u) } : {}) }],
    body: `
<article class="sin">
<header class="sin__head wrap"><div class="sin__cover">${pic(r.cover, { alt: S.t('alt_cover', { x: name }), sizes: '(min-width:900px) 44vw, 92vw', eager: true, attrs: 'data-cover-here' })}${playBtn(S, r, src, 'play play--big')}</div>
<div class="sin__say"><h1>${goth(name)}</h1>${mean ? `<p class="sin__mean">${esc(mean)}</p>` : ''}<p class="sin__by">${esc(r.by || site.name)}</p>
<p class="lead">${esc(S.pick(r.text))}</p>
<dl class="sin__facts"><div><dt>${S.t('out')}</dt><dd><time datetime="${r.date}">${S.date(r.date)}</time></dd></div><div><dt>${S.t('kind')}</dt><dd>${S.t('kind_' + r.kind)}${total ? `, ${S.time(total)}` : ''}</dd></div>${r.peak ? `<div><dt>${S.t('peak')}</dt><dd>${S.t('nth', { n: r.peak })}</dd></div>` : ''}<div><dt>${S.t('label')}</dt><dd>${esc(r.label)}</dd></div></dl>
${links.length ? `<div class="sin__full"><h2>${S.t('full_song_on')}</h2><ul>${links.map(([k, u]) => `<li><a class="on-btn" href="${esc(u)}">${NAMES[k]}</a></li>`).join('')}</ul></div>` : `<p class="sin__phys">${S.t('physical_only')}</p>`}</div></header>
${many ? `<section class="sin__tracks wrap" aria-labelledby="h-tracks"><h2 id="h-tracks">${S.t('tracks')}</h2><ol>${r.tracks.map(t => `<li>${playBtn(S, r, t) || '<i class="play play--none"></i>'}<span>${t.slug ? `<a href="${S.to('/music/' + t.slug)}">${esc(t.title)}</a>` : esc(t.title)}</span><time>${t.sec ? S.time(t.sec) : ''}</time></li>`).join('')}</ol></section>` : ''}
${films.length ? `<section class="sin__films wrap" aria-labelledby="h-films"><h2 id="h-films">${S.t('films')}</h2><div class="films films--${Math.min(films.length, 3)}">${films.map(v => facade(S, v, { sizes: films.length > 1 ? '(min-width:900px) 45vw, 92vw' : '(min-width:900px) 70vw, 92vw' })).join('')}</div></section>` : ''}
${ROLE.some(k => r.credits[k]) ? `<section class="sin__who wrap" aria-labelledby="h-who"><h2 id="h-who">${S.t('who')}</h2><dl>${ROLE.filter(k => r.credits[k]).map(k => `<div><dt>${S.t('c_' + k)}</dt><dd>${r.credits[k].map(esc).join(', ')}${k === 'write' && r.credits.more ? ` ${S.t('and_others')}` : ''}</dd></div>`).join('')}</dl><p><a href="${S.to('/people')}">${S.t('meet_people')}</a></p></section>` : ''}
${r.lyrics?.length ? `<section class="sin__words wrap" aria-labelledby="h-words"><h2 id="h-words">${S.t('lyrics')}</h2>${r.lyrics.map(v => `<p>${esc(v).replace(/\n/g, '<br>')}</p>`).join('')}</section>` : site.accepted ? '' : `<section class="sin__words sin__words--empty wrap" aria-labelledby="h-words"><h2 id="h-words">${S.t('lyrics')}</h2><p>${S.t('lyrics_empty')}</p></section>`}
</article>
${things.length ? `<section class="sin__wear band-cream" aria-labelledby="h-wear"><div class="wrap"><h2 id="h-wear">${S.t('wear_it')}</h2><ul class="wares">${things.map(p => ware(S, p)).join('')}</ul></div></section>` : ''}
<nav class="pager band-ink" aria-label="${esc(S.t('pager'))}">${[[prev, 'older'], [next, 'newer']].map(([x, k]) => x ? `<a class="pager__${k}" href="${S.to('/music/' + x.slug)}"><small>${S.t(k)}</small><b>${goth(x.title)}</b></a>` : `<a class="pager__${k}" href="${S.to('/music')}"><small>${S.t('back_to')}</small><b>${S.t('nav_music')}</b></a>`).join('')}</nav>` };
}
const cut = s => { if (s.length <= 158) return s; const c = s.slice(0, 157); const dot = Math.max(c.lastIndexOf('. '), c.lastIndexOf('? ')); return dot > 70 ? c.slice(0, dot + 1) : c.slice(0, c.lastIndexOf(' ')) + '…'; };

/* ---------- video ---------- */
export function video(S) {
  const lead = vid(videos.first), by = k => videos.list.filter(v => v.kind === k && v !== lead);
  return {
    path: '/video', title: S.t('video_title'), desc: S.t('video_desc'), og: '/og/video.jpg', cls: 'is-video',
    preload: preload('v-' + lead.id, '(min-width:1100px) 84vw, 100vw'),
    schema: videos.list.map(v => ({ '@type': 'VideoObject', name: `${v.title}, ${site.name}`, description: S.pick(v.where), thumbnailUrl: `${site.url}/img/v-${v.id}-${images['v-' + v.id].widths.at(-1)}.webp`, uploadDate: v.date, ...(v.sec ? { duration: iso(v.sec) } : {}), embedUrl: 'https://www.youtube-nocookie.com/embed/' + v.id })),
    body: `
<section class="reel band-ink"><div class="wrap"><h1 class="huge">${S.t('nav_video')}</h1><p class="lead">${S.t('video_lead')}</p></div>
<div class="reel__lead">${facade(S, lead, { sizes: '(min-width:1100px) 84vw, 100vw', cls: 'film--lead', eager: true, level: 2 })}</div></section>
<section class="witness band-flame" aria-labelledby="h-front"><div class="wrap"><h2 id="h-front">${S.t('video_front')}</h2></div>${loops(S, videos.loops)}</section>
${[['live', 'sky'], ['video', 'ink'], ['audio', 'cream']].map(([k, b]) => `<section class="reel band-${b}" aria-labelledby="h-${k}"><div class="wrap"><h2 id="h-${k}">${S.t('v_' + k)}</h2><div class="films${k === 'audio' ? ' films--small' : ''}">${by(k).map(v => facade(S, v, { sizes: '(min-width:1100px) 30vw, (min-width:700px) 45vw, 92vw' })).join('')}</div></div></section>`).join('')}` };
}

/* ---------- story ---------- */
export function storyPage(S) {
  const q = c => c.quote ? `<blockquote><p>${S.lang === 'fi' ? '”' : '“'}${esc(S.pick(c.quote))}”</p><cite>${esc(c.quote.who)}</cite></blockquote>` : '';
  const img = (c, sizes) => `<figure class="ch__pic">${pic(c.image, { alt: S.pick(c.alt), sizes })}${c.caption ? `<figcaption>${esc(S.pick(c.caption))}</figcaption>` : ''}</figure>`;
  const ch = (c, i) => {
    const yr = S.lang === 'fi' && c.yearFi || c.year, band = ['ink', 'fire', 'ink', 'sky', 'fire', 'ink', 'ink', 'sky', 'flame'][i];
    const say = `<div class="ch__say"><h2 id="ch-${c.id}"><small>${yr}</small> ${esc(S.pick(c.title))}</h2>${S.pick(c.text).map(p => `<p>${esc(p)}</p>`).join('')}${q(c)}${c.release ? `<p class="ch__hear">${playBtn(S, rel(c.release))}<a href="${S.to('/music/' + c.release)}">${esc(rel(c.release).title)}</a></p>` : ''}</div>`;
    const mark = c.mark ? `<p class="ch__mark ch__mark--${c.mark}" data-ink><img src="/img/ink-${c.mark}.svg" alt="${esc(S.t('mark_' + c.mark))}" width="1600" height="${c.mark === 'god' ? 232 : 438}" loading="lazy"></p>` : '';
    return `<section class="ch ch--${c.shape} band-${band}" aria-labelledby="ch-${c.id}">${c.shape === 'word' ? `<div class="wrap"><p class="word__huge" lang="sv" data-ink><span>${c.word}</span></p>${say}</div>` : `<div class="${c.shape === 'full' || c.shape === 'wide' ? 'ch__full' : 'wrap ch__two'}">${img(c, c.shape === 'full' || c.shape === 'wide' ? '100vw' : '(min-width:900px) 46vw, 92vw')}<div>${mark}${say}</div></div>`}</section>`;
  };
  return {
    path: '/story', title: S.t('story_title'), desc: S.t('story_desc'), og: '/og/story.jpg', ogType: 'profile', cls: 'is-story',
    preload: preload('live-back', '100vw'),
    schema: [{ '@type': 'ProfilePage', url: abs(S, '/story'), mainEntity: ERIKA(S) }],
    body: `
<section class="saint">${pic('live-back', { alt: S.t('alt_back'), sizes: '100vw', cls: 'saint__pic', eager: true })}<div class="saint__say wrap"><h1 class="huge">${S.t('nav_story')}</h1><p class="lead">${S.t('story_lead')}</p></div></section>
${story.chapters.map(ch).join('\n')}
<section class="after band-fire"><div class="wrap"><p class="after__mark" data-ink><img src="/img/ink-flames.svg" alt="${esc(S.t('mark_flames'))}" width="1631" height="619" loading="lazy"></p><h2 class="big">${S.t('story_end')}</h2><p class="more">${flame(S.t('get_tickets'), `href="${S.to('/tour')}"`)}</p></div></section>` };
}

/* ---------- people ---------- */
function personCard(S, p, level = 3) {
  const made = (p.made || []).map(rel), name = S.pick(p.name);
  return `<li class="soul${p.image ? '' : made.length ? ' soul--made' : ' soul--bare'}">${p.image ? `<div class="soul__pic">${pic(p.image, { alt: S.pick(p.alt), sizes: '(min-width:1100px) 30vw, (min-width:700px) 45vw, 78vw', max: 1100 })}</div>` : made.length ? `<div class="soul__covers" aria-hidden="true">${made.slice(0, 6).map(r => pic(r.cover, { sizes: '140px', max: 320 })).join('')}</div>` : ''}
<h${level}>${goth(name)}</h${level}><p class="soul__role">${esc(S.pick(p.role))}</p><p>${esc(S.pick(p.text))}</p>${made.length ? `<ul class="soul__made">${made.map(r => `<li><a href="${S.to('/music/' + r.slug)}">${esc(r.title)}</a></li>`).join('')}</ul>` : ''}</li>`;
}
export function peoplePage(S) {
  const bands = ['ink', 'fire', 'sky', 'ink', 'flame', 'fire'], all = people.groups.flatMap(g => g.people);
  return {
    path: '/people', title: S.t('people_title'), desc: S.t('people_desc'), og: '/og/people.jpg', cls: 'is-people',
    schema: [{ '@type': 'ItemList', name: S.t('people_title'), numberOfItems: all.length, itemListElement: all.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: S.pick(p.name) })) }],
    body: `
<section class="gang gang--head band-sky"><div class="wrap"><h1 class="huge">${S.t('nav_people')}</h1><p class="lead">${S.t('people_lead')}</p></div></section>
${people.groups.map((g, i) => `<section class="gang band-${bands[i]}" aria-labelledby="g-${g.id}"><div class="wrap"><h2 id="g-${g.id}" class="big">${esc(S.pick(g.title))}</h2><ul class="souls" data-swipe>${g.people.map(p => personCard(S, p)).join('')}</ul></div></section>`).join('\n')}` };
}

/* ---------- shop ---------- */
const OPEN = 'https://schema.org/InStock', GONE = 'https://schema.org/SoldOut';
export function shop(S) {
  const types = Object.keys(productText.types), rels = [...new Set(products.map(p => p.release).filter(Boolean))];
  const chip = (v, l, n) => `<button type="button" aria-pressed="${v === '' ? 'true' : 'false'}" data-value="${v}">${esc(l)} <sup>${n}</sup></button>`;
  return {
    path: '/shop', title: S.t('shop_title'), desc: S.t('shop_desc', { n: products.length }), og: '/og/shop.jpg', cls: 'is-shop', preload: preload('emblem', '(min-width:900px) 60vw, 96vw'),
    schema: [{ '@type': 'CollectionPage', name: S.t('shop_title'), url: abs(S, '/shop'), mainEntity: { '@type': 'ItemList', numberOfItems: products.length, itemListElement: products.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(S, '/shop/' + p.handle), name: S.pick(p.name) })) } }],
    body: `
<section class="club club--head band-sky"><div class="wrap"><h1 class="club__sign">${pic('emblem', { alt: 'Sinners Club', sizes: '(min-width:900px) 60vw, 96vw', eager: true })}</h1><p class="lead">${S.t('shop_lead')}</p></div>
<div class="ticker" data-ticker><button type="button" class="ticker__btn" aria-label="${esc(S.t('ticker_stop'))}"><span>${[1, 2, 3].map(k => `<b${k > 1 ? ' aria-hidden="true"' : ''}>${['tick_1', 'tick_2', 'tick_3', 'tick_4'].map(x => S.t(x)).join(' <i></i> ')} <i></i> </b>`).join('')}</span></button></div></section>
<section class="stall band-sky"><div class="wrap">
<div class="stall__tools"><label class="find"><span class="sr">${S.t('find')}</span><input type="search" data-find placeholder="${esc(S.t('find'))}" autocomplete="off"></label>
<div class="chips" role="group" aria-label="${esc(S.t('by_type'))}" data-filter="type">${chip('', S.t('all'), products.length)}${types.map(k => chip(k, S.pick(productText.types[k]), products.filter(p => p.type === k).length)).join('')}</div>
<div class="chips" role="group" aria-label="${esc(S.t('by_release'))}" data-filter="release">${chip('', S.t('any_sin'), products.length)}${rels.map(k => chip(k, rel(k).title.replace(/ \(.*/, ''), products.filter(p => p.release === k).length)).join('')}</div></div>
<p class="stall__n" data-n role="status">${S.t('wares_n', { n: products.length })}</p>
<ul class="wares" data-list>${products.map((p, i) => ware(S, p, { level: 2, eager: i < 2 })).join('')}</ul>
<p class="stall__none" data-none hidden>${S.t('no_wares')}</p>
<p class="stall__note">${S.t('shop_note', { d: S.date(stockDate) })} <a href="${S.to('/delivery')}">${S.t('nav_delivery')}</a></p></div></section>` };
}

export function product(S, p) {
  const name = S.pick(p.name), r = p.release && rel(p.release), shots = Array.from({ length: p.images }, (_, i) => `p-${p.handle}-${i + 1}`);
  const near = products.filter(x => x !== p && x.inStock && (p.release ? x.release === p.release : x.type === p.type)).concat(products.filter(x => x !== p && x.inStock)).filter((x, i, a) => a.indexOf(x) === i).slice(0, 4);
  const facts = [p.fit && S.pick(productText.fits[p.fit]), p.print && S.t('print_' + p.print), p.fit !== 'mug' && S.t('printed_fi')].filter(Boolean);
  return {
    path: '/shop/' + p.handle, title: `${name}, Sinners Club`, desc: cut(`${S.pick(p.text)} ${facts.join('. ')}. ${S.money(p.price)}.`), og: `/og/p-${p.handle}.jpg`, ogType: 'product', cls: 'is-ware', up: [S.t('nav_shop'), '/shop'],
    preload: preload(shots[0], '(min-width:900px) 52vw, 96vw'),
    schema: [{ '@type': 'Product', name, description: S.pick(p.text), image: shots.map(s => `${site.url}/img/${s}-${images[s].widths.at(-1)}.webp`), sku: p.handle, brand: { '@type': 'Brand', name: 'Sinners Club' }, category: S.pick(productText.types[p.type]), offers: p.variants.map(v => ({ '@type': 'Offer', name: sizeName(S, v.name), sku: String(v.id), price: v.price.toFixed(2), priceCurrency: 'EUR', availability: v.stock ? OPEN : GONE, url: abs(S, '/shop/' + p.handle), seller: { '@type': 'Organization', name: 'TOBO Oy' } })) }],
    body: `
<section class="thing band-sky" data-ware data-name="${esc(name)}" data-href="${S.to('/shop/' + p.handle)}" data-img="${shots[0]}">
<div class="thing__shots${shots.length > 1 ? ' thing__shots--many' : ''}" data-swipe>${shots.map((s, i) => `<div class="thing__shot${images[s].alpha ? '' : ' thing__shot--photo'}">${pic(s, { alt: S.t(i ? (images[s].alpha ? 'alt_back_of' : 'alt_worn') : 'alt_front_of', { x: name }), sizes: '(min-width:900px) 52vw, 96vw', eager: !i, attrs: i ? '' : 'data-cover-here' })}</div>`).join('')}</div>
<div class="thing__say"><h1>${esc(name)}</h1><p class="price">${S.money(p.price)} ${tagOf(S, p)}</p>
<p class="lead">${esc(S.pick(p.text))}</p>
${p.inStock ? `<fieldset class="pick" data-pick><legend>${S.t('size')}</legend>${p.variants.map(v => `<label class="pick__one"><input type="radio" name="size" value="${v.id}" data-size="${esc(sizeName(S, v.name))}" data-price="${v.price}"${v.stock ? '' : ' disabled'}${p.variants.length === 1 ? ' checked' : ''}><span>${esc(sizeName(S, v.name))}</span></label>`).join('')}</fieldset>
<p class="pick__say" data-pick-say role="status"></p>${flame(S.t('add'), 'data-add-picked')}<noscript><p>${S.t('nojs_bag')}</p></noscript>` : `<p class="thing__gone">${S.t('gone_text')}</p>`}
<ul class="thing__facts">${facts.map(f => `<li>${esc(f)}</li>`).join('')}</ul>
<p class="thing__post">${S.t('post_short')} <a href="${S.to('/delivery')}">${S.t('nav_delivery')}</a></p>
${r ? `<p class="thing__song">${playBtn(S, r)}<span>${S.t('goes_with')} <a href="${S.to('/music/' + r.slug)}">${esc(r.title)}</a></span></p>` : ''}</div>
</section>
<section class="more-wares band-cream" aria-labelledby="h-near"><div class="wrap"><h2 id="h-near">${S.t('near')}</h2><ul class="wares wares--four">${near.map(x => ware(S, x)).join('')}</ul></div></section>` };
}

export function bag(S) {
  return {
    path: '/bag', title: S.t('bag'), desc: S.t('bag_desc'), og: '/og/shop.jpg', cls: 'is-bag',
    body: `<section class="bag band-sky"><div class="wrap"><h1 class="huge">${S.t('bag')}</h1><div data-bag-page><p class="lead">${S.t('bag_empty')}</p><p class="more"><a class="ink-btn" href="${S.to('/shop')}">${S.t('bag_go')}</a></p></div></div></section>` };
}

/* ---------- the table: join and follow ---------- */
export function table(S) {
  return {
    path: '/table', title: S.t('table_title'), desc: S.t('table_desc'), og: '/og/table.jpg', cls: 'is-table', preload: preload('v-6aLb6vJ_TkI', '100vw'),
    body: `
<section class="saint saint--table">${pic('v-6aLb6vJ_TkI', { alt: S.t('alt_table'), sizes: '100vw', cls: 'saint__pic', eager: true })}<div class="saint__say wrap"><h1 class="huge">${S.t('nav_table')}</h1><p class="lead">${S.t('table_lead')}</p></div></section>
<section class="seats band-fire"><div class="wrap"><h2 class="big">${S.t('table_seats')}</h2><ul class="seats__list">${site.socials.map(s => `<li><a href="${s.url}"><b>${s.name}</b><span>${esc(S.t('seat_' + s.id))}</span><small>${esc(s.handle)}</small></a></li>`).join('')}</ul>
${site.newsletter.action ? `<form class="letter" action="${esc(site.newsletter.action)}" method="post" target="_blank"><label><span>${S.t('letter')}</span><input type="email" name="${esc(site.newsletter.field)}" required autocomplete="email"></label>${flame(S.t('letter_go'), 'type="submit"')}</form>` : ''}</div></section>
<section class="oath band-sky"><div class="wrap oath__in"><div><h2 class="big">${S.t('table_card')}</h2><p class="lead">${S.t('table_card_text')}</p><p class="more">${flame(S.t('table_card_go'), `href="${S.to('/#confess')}"`)}</p></div>${pic('card-' + S.lang, { alt: S.t('card_alt'), sizes: '(min-width:992px) 24vw, 62vw', cls: 'oath__card' })}</div></section>
<section class="crowd band-ink"><div class="wrap crowd__in">${pic('fans', { alt: S.t('alt_fans'), sizes: '(min-width:900px) 46vw, 92vw' })}<div><blockquote><p>${S.lang === 'fi' ? '”' : '“'}${S.t('table_quote')}”</p><cite>${S.t('table_quote_who')}</cite></blockquote></div></div></section>` };
}

/* ---------- contact ---------- */
export function contact(S) {
  const all = contacts.groups.flatMap(g => g.people).filter(p => p.email);
  return {
    path: '/contact', title: S.t('contact_title'), desc: S.t('contact_desc'), og: '/og/contact.jpg', cls: 'is-contact', preload: preload('elevator', '100vw'),
    schema: [{ '@type': 'ContactPage', url: abs(S, '/contact'), mainEntity: { '@type': 'Organization', name: 'Manage Me', contactPoint: all.map(p => ({ '@type': 'ContactPoint', contactType: S.pick(p.what), name: p.name, email: p.email, ...(p.phone ? { telephone: p.phone } : {}), areaServed: S.pick(p.where) })) } }],
    body: `
<section class="saint saint--contact">${pic('elevator', { alt: S.t('alt_lift'), sizes: '100vw', cls: 'saint__pic', eager: true })}<div class="saint__say wrap"><h1 class="huge">${S.t('nav_contact')}</h1><p class="lead">${S.t('contact_lead')}</p></div></section>
<section class="reach band-flame"><div class="wrap">
${contacts.groups.map(g => `<section aria-labelledby="k-${g.id}"><h2 id="k-${g.id}">${esc(S.pick(g.title))}</h2><ul class="reach__list">${g.people.map(p => `<li><h3>${goth(S.pick(p.what))}</h3><p>${esc(S.pick(p.where))}</p><p><b>${esc(p.name)}</b>${p.company ? `, ${esc(p.company)}` : ''}</p>${p.email ? `<a class="reach__mail" href="mailto:${p.email}">${p.email.replace('@', '@<wbr>')}</a>` : ''}${p.phone ? `<a href="tel:${p.phone.replace(/\s/g, '')}">${p.phone}</a>` : ''}${p.url ? `<a href="${p.url}">${p.url.replace(/https?:\/\/(www\.)?|\/$/g, '')}</a>` : ''}</li>`).join('')}</ul></section>`).join('')}</div></section>
<section class="write band-ink" aria-labelledby="h-write"><div class="wrap write__in"><div><h2 id="h-write" class="big">${S.t('write')}</h2><p class="lead">${S.t('write_text')}</p>${pic('tiger', { cls: 'write__pic', alt: S.t('alt_tiger'), sizes: '(min-width:992px) 36vw, 92vw' })}</div>
<form class="form" data-write action="mailto:${all[0].email}" method="get"><label><span>${S.t('f_topic')}</span><select name="topic">${all.map(p => `<option value="${p.email}" data-who="${esc(p.name)}">${esc(S.pick(p.what))}</option>`).join('')}</select></label><label><span>${S.t('f_name')}</span><input name="name" autocomplete="name"></label><label><span>${S.t('f_phone')}</span><input name="phone" type="tel" autocomplete="tel"></label><label class="form__wide"><span>${S.t('f_text')}</span><textarea name="body" rows="5" required></textarea></label><p class="form__to" data-to role="status"></p><div class="form__act">${flame(S.t('f_send'), 'type="submit"')}<button type="button" class="cream-btn" data-copy-mail>${S.t('f_copy')}</button></div></form></div></section>` };
}

/* ---------- press ---------- */
export function pressPage(S) {
  const copy = id => `<button type="button" class="ink-btn" data-copy="#${id}">${S.t('copy')}</button>`;
  return {
    path: '/press', title: S.t('press_title'), desc: S.t('press_desc'), og: '/og/press.jpg', cls: 'is-press', preload: preload(press.photos[0].id, '(min-width:992px) 24vw, 70vw'),
    schema: [{ '@type': 'AboutPage', url: abs(S, '/press'), about: ERIKA(S) }],
    body: `
<section class="proof band-cream"><div class="wrap"><h1 class="huge">${S.t('nav_press')}</h1><p class="lead">${S.t('press_lead')}</p>
<h2>${S.t('press_photos')}</h2><ul class="shots">${press.photos.map((f, i) => `<li>${pic(f.id, { alt: S.pick(f.alt), sizes: '(min-width:992px) 24vw, 70vw', eager: !i })}<p><b>${esc(f.title)}</b> ${S.t('photo_by')} ${esc(f.credit)}</p><a class="ink-btn" href="/files/${f.file}" download>${S.t('download')} <small>${f.px || ''}</small></a></li>`).join('')}<li class="shots__logo"><img src="/img/logo-orange-1000.webp" alt="${esc(S.t('alt_logo'))}" width="1000" height="306" loading="lazy"><p><b>${S.t('logo')}</b> PNG</p><a class="ink-btn" href="/files/${press.logo.file}" download>${S.t('download')} <small>1600×489</small></a></li></ul></div></section>
<section class="proof band-ink"><div class="wrap"><h2>${S.t('press_bio')}</h2><div class="bios"><div><h3>${S.t('bio_short')}</h3><p id="bio-s">${esc(S.pick(press.bio.short))}</p>${copy('bio-s').replace('ink-btn', 'cream-btn')}</div><div><h3>${S.t('bio_long')}</h3><p id="bio-l">${esc(S.pick(press.bio.long))}</p>${copy('bio-l').replace('ink-btn', 'cream-btn')}</div></div></div></section>
<section class="proof band-flame"><div class="wrap">${pic('umk-win', { cls: 'proof__pic', alt: S.t('alt_win'), sizes: '(min-width:992px) 30vw, 92vw' })}<h2>${S.t('press_facts')}</h2><dl class="facts">${press.facts.map(f => `<div><dt>${esc(f.n)}</dt><dd>${esc(S.pick(f.t))} <small>${esc(f.src)}</small></dd></div>`).join('')}</dl></div></section>
<section class="proof band-sky"><div class="wrap"><h2>${S.t('press_more')}</h2><p class="lead">${S.t('press_more_text')}</p><p class="more"><a class="ink-btn" href="${S.to('/contact')}">${S.t('nav_contact')}</a> <a class="ink-btn" href="${S.to('/video')}">${S.t('nav_video')}</a> <a class="ink-btn" href="${S.to('/story')}">${S.t('nav_story')}</a></p></div></section>` };
}

/* ---------- plain pages ---------- */
export function plain(S, key) {
  const p = pages[key], fill = s => s.replace('{stock}', S.date(stockDate)), mail = s => esc(s).replace(/([\w.]+@[\w.]+\w)/g, '<a href="mailto:$1">$1</a>');
  const text = x => mail(fill(S.pick(x)));
  return {
    path: '/' + key, title: S.pick(p.title), desc: S.pick(p.lead) + ' ' + S.t('plain_' + key), og: key === 'delivery' || key === 'faq' ? '/og/shop.jpg' : '/og/home.jpg', cls: 'is-plain',
    schema: key === 'faq' ? [{ '@type': 'FAQPage', mainEntity: p.parts.map(x => ({ '@type': 'Question', name: S.pick(x.h), acceptedAnswer: { '@type': 'Answer', text: fill(S.pick(x.p)) } })) }] : [{ '@type': 'WebPage', name: S.pick(p.title), url: abs(S, '/' + key) }],
    body: `<section class="plain band-cream"><div class="wrap"><img class="plain__mark" src="/img/ink-butterfly.svg" alt="${esc(S.t('mark_butterfly'))}" width="1065" height="760"><h1 class="huge">${esc(S.pick(p.title))}</h1><p class="lead">${esc(S.pick(p.lead))}</p><div class="plain__parts">${p.parts.map(x => `<section><h2>${esc(S.pick(x.h))}</h2><p>${text(x.p)}</p></section>`).join('')}</div>${key === 'delivery' || key === 'faq' ? `<p class="more"><a class="ink-btn" href="${S.to('/shop')}">${S.t('back_to_shop')}</a></p>` : ''}</div></section>` };
}

export function lost(S, F) {
  return {
    path: '/404', title: S.t('lost_title'), desc: S.t('lost_desc'), noindex: true, cls: 'is-lost',
    body: `<section class="lost band-fire"><div class="wrap"><p class="lost__n" aria-hidden="true">404</p><h1 class="huge">${S.t('lost_title')}</h1><p class="lead">${S.t('lost_text')}</p><p class="more">${flame(S.t('lost_go'), `href="${S.to('/')}"`)}</p><p class="lead" lang="fi">${F.t('lost_text')} <a href="/fi">${F.t('lost_go')}</a></p></div></section>` };
}
