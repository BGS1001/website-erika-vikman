/* ==========================================================================
   Erika Vikman — site behaviour
   Two tiers. When GSAP + ScrollTrigger load (CDN, deferred just before this
   file), they choreograph the page: hero intro, scroll parallax, word
   reveals, velocity-reactive marquee, custom cursor. When they don't —
   blocked CDN, save-data, reduced motion — the site falls back to the
   lightweight IntersectionObserver reveal and stays fully usable.
   ========================================================================== */

(function () {
  'use strict';

  var reduceMotion = document.documentElement.classList.contains('calm');
  /* A finger gets the press a mouse gets. iOS applies :active only on pages
     that listen for touches, and Chrome did not apply it to a finger at all
     in testing, so the pressed control is also marked by pointer events.
     A scroll that starts on a control cancels the pointer, and the mark. */
  document.addEventListener('touchstart', function () {}, { passive: true });
  var PRESSABLE = 'a[href], button, .embed-facade';
  var pressed = null;
  var unpress = function () { if (pressed) { pressed.classList.remove('is-pressed'); pressed = null; } };
  document.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse') return;
    unpress();
    pressed = e.target.closest && e.target.closest(PRESSABLE);
    if (pressed) pressed.classList.add('is-pressed');
  }, { passive: true });
  ['pointerup', 'pointercancel'].forEach(function (t) {
    document.addEventListener(t, function () { setTimeout(unpress, 90); }, { passive: true });   /* long enough to be seen on a quick tap */
  });
  window.addEventListener('scroll', unpress, { passive: true });   /* the visitor's switch, see "motion" below */

  /* ================= motion ==============================================
     Animation used to follow the device: a phone with "Reduce Motion" on got
     the still version of everything. The owner's own phone was one of those,
     and most of the site's motion never reached it. So the site now moves by
     default, on every device, and the switch belongs to the visitor: a line
     in the footer turns the animations off (html.calm, kept in localStorage
     and applied by the script in each page's head before anything paints).
     A visitor whose device does ask for less motion is told so once, with
     the off switch under their thumb. */
  (function () {
    var KEY = 'ev-motion', rootEl = document.documentElement, calm = rootEl.classList.contains('calm');
    var stored = null;
    try { stored = localStorage.getItem(KEY); } catch (e) {}
    var choose = function (v) {
      try { localStorage.setItem(KEY, v); } catch (e) {
        /* shortcut: with storage blocked the choice cannot outlive the page,
           so apply what the stylesheet can and leave the scripts as they are */
        rootEl.classList.toggle('calm', v === 'off'); return false;
      }
      return true;
    };
    var foot = document.querySelector('.footer-bottom');
    if (foot) {
      var sw = document.createElement('button');
      sw.type = 'button'; sw.className = 'motion-toggle';
      sw.setAttribute('aria-pressed', calm ? 'false' : 'true');
      sw.textContent = calm ? 'Animations are off. Turn them on' : 'Animations are on. Turn them off';
      sw.addEventListener('click', function () { if (choose(calm ? 'on' : 'off')) location.reload(); });
      foot.appendChild(sw);
    }
    if (stored || !window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var note = document.createElement('div');
    note.className = 'motion-note'; note.setAttribute('role', 'region'); note.setAttribute('aria-label', 'Animations');
    var say = document.createElement('p'); say.textContent = 'Your device asks for less motion, so the animations here are gentler.';
    var mkBtn = function (text, fn) { var b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.addEventListener('click', fn); return b; };
    note.appendChild(say);
    note.appendChild(mkBtn('Turn animations off', function () { if (choose('off')) location.reload(); else note.remove(); }));
    note.appendChild(mkBtn('Keep them', function () { choose('on'); note.remove(); }));
    document.body.appendChild(note);
  })();

  /* ---- elements ---- */
  var progressBar = document.querySelector('.scroll-progress');
  var nav = document.querySelector('.nav');
  var navLinks = document.querySelector('.nav-links');

  /* ================= shared scroll pass (progress bar + nav) ============= */
  var lastY = 0;
  var ticking = false;

  function scrollPass() {
    ticking = false;
    var doc = document.documentElement;
    var y = doc.scrollTop;
    var max = doc.scrollHeight - doc.clientHeight;

    if (progressBar) {
      progressBar.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';
    }
    if (nav) {
      nav.classList.toggle('is-scrolled', y > 40);
      var menuOpen = navLinks && navLinks.classList.contains('open');
      if (!menuOpen) {
        if (y > lastY + 6 && y > 320) nav.classList.add('nav-hidden');
        else if (y < lastY - 6 || y <= 320) nav.classList.remove('nav-hidden');
      }
    }
    lastY = y;
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(scrollPass);
  }
  document.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });

  /* ================= no entrance animations ============================
     There used to be a float-in for every block on the page, in two tiers —
     GSAP when it loaded, an IntersectionObserver copy when it did not. Both
     are gone: content is simply there. Motion on this site is spent on things
     that do work (the opening, the archive rail, the microphone) and on one
     authored moment, and a page where every paragraph drifts up to meet you
     has spent it on nothing. */

  /* ================= background video slot ==============================
     A section marked data-video="path/without/extension" upgrades its still
     to a muted looping video. Placement note: this deliberately is not the
     hero. The hero still is the LCP image, and a video that swaps in "once
     scrolling starts" would begin downloading at the exact moment the
     visitor first interacts — the worst moment on a phone, and phones are
     the primary surface here. The full-bleed banner sits below the fold,
     has no copy competing with it, and can buffer with runway to spare.

     Nothing is requested until the section is near the viewport, and the
     still remains underneath: if the file is missing or the browser refuses
     to play it, the page keeps the photograph and no one sees a gap. */
  document.querySelectorAll('[data-video]').forEach(function (host) {
    var base = host.getAttribute('data-video');
    var still = host.querySelector('img');
    if (!base || reduceMotion) return;
    var c = navigator.connection || {};
    if (c.saveData === true || /2g/.test(c.effectiveType || '')) return;

    var vid = document.createElement('video');
    vid.className = 'bg-video';
    vid.muted = true;
    vid.loop = true;
    vid.playsInline = true;
    vid.setAttribute('muted', '');
    vid.setAttribute('playsinline', '');
    vid.preload = 'none';
    vid.setAttribute('aria-hidden', 'true');
    vid.tabIndex = -1;
    if (still) vid.poster = still.currentSrc || still.src;

    vid.addEventListener('error', function () { vid.remove(); }, { once: true });
    // only reveal it once there are real frames to show, never on the poster
    vid.addEventListener('playing', function () { host.classList.add('video-on'); });

    ['webm', 'mp4'].forEach(function (ext) {
      var s = document.createElement('source');
      s.src = base + '.' + ext;
      s.type = ext === 'webm' ? 'video/webm' : 'video/mp4';
      vid.appendChild(s);
    });
    host.appendChild(vid);

    // a paused offscreen video still costs decode and battery
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          if (vid.preload === 'none') { vid.preload = 'auto'; vid.load(); }
          var p = vid.play();
          if (p && p.catch) p.catch(function () { /* autoplay refused; keep the still */ });
        } else {
          vid.pause();
        }
      });
    }, { rootMargin: '200px 0px' });
    seen.observe(host);
  });
  /* ================= mobile nav ========================================= */
  var navToggle = document.querySelector('.nav-toggle');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', function () {
      var open = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    navLinks.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        navLinks.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ================= active nav link ==================================== */
  var current = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(function (a) {
    var href = a.getAttribute('href');
    if (href === current || (current === '' && href === 'index.html')) {
      a.classList.add('active');
      a.setAttribute('aria-current', 'page');
    }
  });

  /* ================= tour dates =========================================
     Every row carries its date; which one is next is worked out here, on the
     visitor's own calendar. The badge used to be typed into the markup, and
     twice it sat on a show that had already happened - once for three months.
     The markup is still written true for the day it was edited, so nothing is
     wrong without JS; this only keeps it true afterwards. ISO dates compare
     correctly as plain strings, so there is no date arithmetic to get wrong. */
  (function () {
    var rows = Array.prototype.slice.call(document.querySelectorAll('.tour-row[data-date]'));
    if (!rows.length) return;
    var n = new Date();
    var today = n.getFullYear() + '-' + ('0' + (n.getMonth() + 1)).slice(-2) + '-' + ('0' + n.getDate()).slice(-2);
    var teaser = document.querySelector('[data-tour-teaser]');
    var tag = function (row, cls, text) {
      var head = row.querySelector('h3, h4');
      if (!head || head.querySelector('.' + cls)) return;
      var s = document.createElement('span');
      s.className = cls;
      s.textContent = text;
      head.appendChild(document.createTextNode(' '));
      head.appendChild(s);
    };
    var drop = function (row, cls) { var t = row.querySelector('.' + cls); if (t) t.remove(); };
    var next = null;
    rows.forEach(function (row) {
      var past = row.getAttribute('data-date') < today;
      row.classList.toggle('is-past', past);
      row.classList.remove('next');
      drop(row, 'tag-next');
      if (past && !teaser) tag(row, 'tag-past', 'Played'); else drop(row, 'tag-past');
      if (!past && (!next || row.getAttribute('data-date') < next.getAttribute('data-date'))) next = row;
    });
    if (next) { next.classList.add('next'); tag(next, 'tag-next', 'Next show'); }
    // the homepage teaser shows the one row that is next, and nothing stale
    if (teaser) rows.forEach(function (row) { row.hidden = row !== next; });
  })();

  /* ================= streaming embed facades ============================ */
  document.querySelectorAll('[data-embed]').forEach(function (facade) {
    facade.addEventListener('click', function () {
      var frame = document.createElement('iframe');
      frame.src = facade.getAttribute('data-embed');
      frame.title = facade.getAttribute('data-embed-title') || 'Embedded player';
      frame.loading = 'lazy';
      frame.allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
      frame.setAttribute('allowfullscreen', '');
      frame.style.cssText = 'width:100%;height:100%;border:0;display:block;';
      facade.replaceWith(frame);
    });
  });

  /* ================= gallery lightbox ===================================
     Moves through the whole archive: arrows, keyboard, caption and count.
     Opening a photo used to be a dead end — you had to close and reopen to
     reach the next one. */
  var lightbox = document.querySelector('.lightbox');
  if (lightbox) {
    var tiles = Array.prototype.slice.call(document.querySelectorAll('.gallery-item'));
    var lightboxImg = lightbox.querySelector('img');
    var closeBtn = lightbox.querySelector('.lightbox-close');
    var prevBtn = lightbox.querySelector('.lightbox-prev');
    var nextBtn = lightbox.querySelector('.lightbox-next');
    var capEl = lightbox.querySelector('.lightbox-cap');
    var countEl = lightbox.querySelector('.lightbox-count');
    var lastFocused = null;
    var index = 0;
    var clearTimer = 0;

    function render(i) {
      index = (i + tiles.length) % tiles.length;
      var tile = tiles[index];
      var img = tile.querySelector('img');
      if (!img) return;
      /* Assigning src straight away empties the frame while the new file
         decodes, so every arrow press flashed the backdrop and then popped.
         Decode first, swap second: a cached photograph is instant and an
         uncached one holds the picture you were looking at until the next
         one can actually be drawn. */
      var src = img.currentSrc || img.src;
      var alt = img.alt;
      var swap = function () { lightboxImg.src = src; lightboxImg.alt = alt; };
      var pre = new Image();
      pre.src = src;
      if (pre.decode) pre.decode().then(swap, swap);
      else swap();
      var cap = tile.querySelector('.gallery-caption');
      if (capEl) capEl.textContent = cap ? cap.textContent : '';
      if (countEl) countEl.textContent = (index + 1) + ' / ' + tiles.length;
    }

    function openAt(i, origin) {
      lastFocused = origin || null;
      render(i);
      lightbox.classList.add('open');
      lightbox.setAttribute('aria-hidden', 'false');
      if (closeBtn) closeBtn.focus();
    }

    function closeLb() {
      lightbox.classList.remove('open');
      lightbox.setAttribute('aria-hidden', 'true');
      // emptying it now would fade out an empty frame
      clearTimeout(clearTimer);
      clearTimer = setTimeout(function () {
        if (!lightbox.classList.contains('open')) lightboxImg.src = '';
      }, 320);
      if (lastFocused) lastFocused.focus();
    }

    tiles.forEach(function (tile, i) {
      tile.addEventListener('click', function () { openAt(i, tile); });
    });

    if (closeBtn) closeBtn.addEventListener('click', closeLb);
    if (prevBtn) prevBtn.addEventListener('click', function () { render(index - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { render(index + 1); });

    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLb();
    });

    document.addEventListener('keydown', function (e) {
      if (!lightbox.classList.contains('open')) return;
      if (e.key === 'Escape') { closeLb(); return; }
      if (e.key === 'ArrowLeft') { e.preventDefault(); render(index - 1); return; }
      if (e.key === 'ArrowRight') { e.preventDefault(); render(index + 1); return; }
      if (e.key === 'Tab') {
        // keep focus inside the dialog
        var focusables = [prevBtn, nextBtn, closeBtn].filter(Boolean);
        if (!focusables.length) return;
        var at = focusables.indexOf(document.activeElement);
        e.preventDefault();
        var step = e.shiftKey ? -1 : 1;
        focusables[(at + step + focusables.length) % focusables.length].focus();
      }
    });

    // swipe on touch
    var touchX = null, touchT = 0;
    lightbox.addEventListener('touchstart', function (e) {
      touchX = e.changedTouches[0].clientX;
      touchT = e.timeStamp;
    }, { passive: true });
    lightbox.addEventListener('touchend', function (e) {
      if (touchX === null) return;
      var dx = e.changedTouches[0].clientX - touchX;
      /* Distance alone meant a quick flick across 40px did nothing while a
         slow drag across 50px worked, which is the opposite of how a flick
         feels. Either a deliberate drag or a fast one turns the page. */
      var v = Math.abs(dx) / Math.max(1, e.timeStamp - touchT);
      if (Math.abs(dx) > 45 || (v > 0.35 && Math.abs(dx) > 14)) {
        render(index + (dx < 0 ? 1 : -1));
      }
      touchX = null;
    }, { passive: true });
  }

  /* The Spotify panel lived here. It is replaced by js/media.js: the site's
     own jukebox and video player, so nothing sends a visitor elsewhere to
     listen or watch. */

  /* ================= marquee leans with the scroll ======================
     GSAP and ScrollTrigger were loaded from a CDN on every page for this one
     effect, and it never showed: the skew was written to the same element the
     CSS keyframes move, and a running animation outranks an inline transform.
     The lean now sits on a wrapper of its own, in plain script. */
  var mTrack = document.querySelector('.marquee-track');
  if (mTrack && !reduceMotion) {
    var lean = document.createElement('div');
    lean.className = 'marquee-lean';
    mTrack.parentNode.insertBefore(lean, mTrack);
    lean.appendChild(mTrack);
    var mLastY = window.scrollY, mLastT = performance.now(), skew = 0, target = 0, mRaf = 0;
    var mStep = function () {
      target *= 0.9;                                   /* the push dies away */
      skew += (target - skew) * 0.18;
      lean.style.transform = 'skewX(' + skew.toFixed(2) + 'deg)';
      mRaf = Math.abs(skew) > 0.02 || Math.abs(target) > 0.02 ? requestAnimationFrame(mStep) : 0;
      if (!mRaf) lean.style.transform = '';
    };
    window.addEventListener('scroll', function () {
      var now = performance.now(), v = (window.scrollY - mLastY) / Math.max(1, now - mLastT) * 1000;
      mLastY = window.scrollY; mLastT = now;
      var push = Math.max(-8, Math.min(8, v / -280));
      if (Math.abs(push) > Math.abs(target)) target = push;            /* the strongest push of the frame wins, then dies away */
      if (!mRaf) mRaf = requestAnimationFrame(mStep);
    }, { passive: true });
  }
  /* WCAG 2.2.2: moving text can be stopped. A tap or click holds it. */
  var marquee = document.querySelector('.marquee');
  if (marquee) marquee.addEventListener('click', function () { marquee.classList.toggle('is-paused'); });
})();
