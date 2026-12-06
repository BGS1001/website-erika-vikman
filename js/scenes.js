/* ==========================================================================
   Scenes — the homepage stops being a column of sections
   ==========================================================================
   Borrowed in structure from the best sports-brand sites, rebuilt out of her
   own material:

     the numbers   a pinned sheet where five figures from her career are
                   counted up by the scroll, with the plate beside them changing
     the deck      five prints fanned like a hand of cards, in place of a rail
                   that held the page still for a third of its length
     the count     days, hours, minutes, seconds to the next date on the tour
     the iris      every page change goes through the O, the way the site opens

   Every one of them is an enhancement over a page that is complete without
   it: with no JS, or with reduced motion, the numbers are a printed list, the
   deck is simply open, the count is absent and links are plain links.
   ========================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = document.documentElement.classList.contains('calm');
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var all = function (sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); };

  /* ------------------------------------------------------- the numbers */
  /* Runs with reduced motion too: the visitor's own scroll is what steps it,
     and the stylesheet swaps the slide for a fade. */
  var stats = document.querySelector('[data-stats]');
  if (stats) {
    var items = all('.stat', stats);
    var plates = all('.stats-plates img', stats);
    var ticks = all('.stats-ticks i', stats);
    var nums = items.map(function (li) {
      var el = li.querySelector('.stat-num');
      return { el: el, to: parseFloat(li.getAttribute('data-to')), from: parseFloat(li.getAttribute('data-from') || '0'), pre: li.getAttribute('data-pre') || '' };
    });
    stats.style.setProperty('--beats', items.length);
    stats.classList.add('is-live');
    var active = -1, queued = false;
    var paintStats = function () {
      queued = false;
      var r = stats.getBoundingClientRect();
      var p = clamp(-r.top / Math.max(1, r.height - window.innerHeight), 0, 0.9999);
      var f = p * items.length, i = Math.floor(f), t = f - i;
      if (i !== active) {
        active = i;
        items.forEach(function (li, k) { li.classList.toggle('is-on', k === i); });
        plates.forEach(function (im, k) { im.classList.toggle('is-on', k === i); });
        ticks.forEach(function (tk, k) { tk.classList.toggle('is-on', k <= i); });
      }
      /* the figure is counted by the scroll itself, so it runs backwards too */
      var n = nums[i];
      if (!isNaN(n.to)) {
        var e = 1 - Math.pow(1 - clamp(t / 0.5, 0, 1), 3);
        n.el.textContent = n.pre + Math.round(n.from + (n.to - n.from) * e);
      }
    };
    window.addEventListener('scroll', function () {
      if (!queued) { queued = true; requestAnimationFrame(paintStats); }
    }, { passive: true });
    window.addEventListener('resize', paintStats);
    paintStats();
  }

  /* ----------------------------------------------------------- the deck */
  var deck = document.querySelector('[data-deck]');
  /* with reduced motion "shut" means hidden in place: see the stylesheet */
  if (deck && 'IntersectionObserver' in window) {
    deck.classList.add('is-shut');
    new IntersectionObserver(function (entries, io) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { deck.classList.remove('is-shut'); io.disconnect(); hint(); }
      });
    }, { threshold: 0.3 }).observe(deck);
  }

  /* The fan is a hand of cards, so it can be dealt through. It opened once and
     then sat there, and on a phone - where there is no hover to lift a card -
     the owner called it a static picture. Swipe it, tap a print to bring it to
     the front, or use the arrows; the prints change places and the fan keeps
     its shape. Each card's slot is the --i the stylesheet already fans by. */
  if (deck) {
    var cards = all('.deck-card', deck), count = cards.length, half = (count - 1) / 2;
    var front = Math.floor(half), dots = [];
    var deal = function () {
      cards.forEach(function (c, k) {
        var slot = ((k - front) % count + count) % count;
        if (slot > half) slot -= count;
        c.style.setProperty('--i', slot);
      });
      dots.forEach(function (d, k) { d.classList.toggle('is-on', k === front); });
    };
    var turn = function (by) {
      deck.classList.remove('is-shut');
      deck.classList.add('is-live');                 /* no opening stagger on a turn */
      front = ((front + by) % count + count) % count;
      deal();
    };

    /* arrows and a row of marks: the keyboard's way in, and the sign that it moves */
    var ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M14.5 5.5 8 12l6.5 6.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var bar = document.createElement('div'); bar.className = 'deck-ctrl';
    var mk = function (label, by) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'deck-arrow' + (by > 0 ? ' is-next' : '');
      b.setAttribute('aria-label', label); b.innerHTML = ARROW;
      b.addEventListener('click', function () { turn(by); });
      return b;
    };
    var marks = document.createElement('span'); marks.className = 'deck-ticks'; marks.setAttribute('aria-hidden', 'true');
    cards.forEach(function () { var d = document.createElement('i'); marks.appendChild(d); dots.push(d); });
    bar.appendChild(mk('Previous photograph', -1)); bar.appendChild(marks); bar.appendChild(mk('Next photograph', 1));
    deck.parentNode.insertBefore(bar, deck.nextSibling);
    all('img', deck).forEach(function (im) { im.draggable = false; });
    deal();

    /* the hand follows the finger, then settles on the next print */
    var down = null, dealtAt = -1e9;
    /* a print tapped comes to the front; the front print hands over to the next */
    var deal1 = function (card) { var slot = +card.style.getPropertyValue('--i'); turn(slot === 0 ? 1 : slot); };
    deck.addEventListener('pointerdown', function (e) {
      if (e.button) return;
      down = { x: e.clientX, y: e.clientY, id: e.pointerId, card: e.target.closest && e.target.closest('.deck-card'), moved: false };
    });
    deck.addEventListener('pointermove', function (e) {
      if (!down || e.pointerId !== down.id) return;
      var dx = e.clientX - down.x, dy = e.clientY - down.y;
      if (!down.moved) {
        if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) return;
        down.moved = true;
        try { deck.setPointerCapture(down.id); } catch (err) {}
        if (!reduce) deck.classList.add('is-dragging');
      }
      if (!reduce) deck.style.setProperty('--drag', (dx * 0.55).toFixed(1) + 'px');
    });
    var release = function (e) {
      if (!down || e.pointerId !== down.id) return;
      var d = down, dx = e.clientX - d.x; down = null;
      deck.classList.remove('is-dragging');
      deck.style.setProperty('--drag', '0px');
      if (e.type === 'pointercancel') return;       /* the page took the gesture to scroll */
      if (d.moved) { if (Math.abs(dx) > 28) { turn(dx < 0 ? 1 : -1); dealtAt = performance.now(); } return; }
      if (!d.card) return;
      /* a tap: that print comes to the front; the front print hands over to the next */
      dealtAt = performance.now();
      deal1(d.card);
    };
    deck.addEventListener('pointerup', release);
    deck.addEventListener('pointercancel', release);
    /* The click that follows a tap is the fallback: a browser whose synthetic
       or assistive taps skip pointerup still deals, and one that already
       dealt on pointerup is not dealt twice. */
    deck.addEventListener('click', function (e) {
      if (performance.now() - dealtAt < 450) return;
      var card = e.target.closest && e.target.closest('.deck-card');
      if (card) deal1(card);
    });
  }
  /* once, on a touch screen: the hand shifts and comes back, so it is plain that it moves */
  function hint() {
    if (reduce || !deck || !window.matchMedia('(hover: none)').matches) return;
    setTimeout(function () {
      if (deck.classList.contains('is-live')) return;
      deck.style.setProperty('--drag', '-26px');
      setTimeout(function () { if (!deck.classList.contains('is-dragging')) deck.style.setProperty('--drag', '0px'); }, 420);
    }, 950);
  }

  /* ---------------------------------------------------------- the count
     Runs after DOMContentLoaded because js/main.js is what decides which
     date is next, and it is deferred behind this file. */
  document.addEventListener('DOMContentLoaded', function () {
    var slot = document.querySelector('[data-countdown]');
    var next = document.querySelector('.tour-row.next');
    if (!slot || !next) return;
    var time = next.querySelector('time[datetime]');
    var iso = ((time && time.getAttribute('datetime')) || next.getAttribute('data-date') || '').split('-');
    if (iso.length !== 3) return;
    var target = new Date(+iso[0], +iso[1] - 1, +iso[2]).getTime();
    var head = next.querySelector('h3, h4');
    var place = next.querySelector('.tour-info > span');
    var venue = head && head.firstChild ? head.firstChild.textContent.trim() : '';
    var city = place && place.firstChild ? place.firstChild.textContent.trim() : '';
    var when = new Date(target).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

    var label = document.createElement('p');
    label.className = 'cd-label';
    label.textContent = [venue, city, when].filter(Boolean).join(' · ');
    var row = document.createElement('div');
    row.className = 'cd-row';
    row.setAttribute('aria-hidden', 'true');
    var cells = ['days', 'hrs', 'min', 'sec'].map(function (unit) {
      var cell = document.createElement('span'); cell.className = 'cd-cell';
      var num = document.createElement('b'); num.className = 'cd-num';
      var cap = document.createElement('i'); cap.textContent = unit;
      cell.appendChild(num); cell.appendChild(cap); row.appendChild(cell);
      return num;
    });
    slot.appendChild(label); slot.appendChild(row);
    slot.setAttribute('role', 'timer');
    slot.hidden = false;

    var pad = function (v, n) { v = String(v); while (v.length < n) v = '0' + v; return v; };
    var tick = function () {
      var ms = target - Date.now();
      if (ms <= 0) { slot.hidden = true; clearInterval(timer); return; }
      var s = Math.floor(ms / 1000);
      var vals = [pad(Math.floor(s / 86400), 2), pad(Math.floor(s % 86400 / 3600), 2), pad(Math.floor(s % 3600 / 60), 2), pad(s % 60, 2)];
      cells.forEach(function (num, k) {
        if (num.textContent === vals[k]) return;
        num.textContent = vals[k];
        if (reduce) return;
        num.classList.remove('is-tick'); void num.offsetWidth; num.classList.add('is-tick');
      });
      slot.setAttribute('aria-label', 'Next show in ' + (+vals[0]) + ' days: ' + label.textContent);
    };
    tick();
    var timer = setInterval(tick, 1000);
  });

  /* ----------------------------------------------------------- the iris
     A page change closes down to the counter of the O and the next page opens
     out of it - the same shape the site is entered through. Capped at about
     0.3s each way: this runs on every link, so it is a transition, not a film. */
  if (!reduce) {
    var iris = null;
    var HOLE = { hw: 21, hh: 24, r: 16 };           /* the O, as js/portal.js measures it */
    var ring = function (cx, cy, s) {
      var hw = HOLE.hw * s, hh = HOLE.hh * s, r = Math.min(HOLE.r * s, hw, hh);
      var corners = [[cx + hw - r, cy - hh + r, -90], [cx + hw - r, cy + hh - r, 0], [cx - hw + r, cy + hh - r, 90], [cx - hw + r, cy - hh + r, 180]];
      var pts = [];
      for (var c = 0; c < 4; c++) for (var k = 0; k <= 5; k++) {
        var a = (corners[c][2] + 90 * k / 5) * Math.PI / 180;
        pts.push((corners[c][0] + r * Math.cos(a)).toFixed(1) + 'px ' + (corners[c][1] + r * Math.sin(a)).toFixed(1) + 'px');
      }
      pts.push(pts[0]);
      return pts.join(',');
    };
    var cut = function (cx, cy, s) {
      var w = window.innerWidth, h = window.innerHeight;
      var shape = s <= 0.02 ? 'none'
        : 'polygon(evenodd, 0 0,' + w + 'px 0,' + w + 'px ' + h + 'px,0 ' + h + 'px,0 0,' + ring(cx, cy, s) + ')';
      iris.style.webkitClipPath = shape; iris.style.clipPath = shape;
    };
    var cover = function () {
      if (!iris) { iris = document.createElement('div'); iris.className = 'iris'; iris.setAttribute('aria-hidden', 'true'); }
      if (!iris.parentNode) document.body.appendChild(iris);
    };
    var reach = function (cx, cy) {
      var w = window.innerWidth, h = window.innerHeight;
      var d = Math.max(Math.hypot(cx, cy), Math.hypot(w - cx, cy), Math.hypot(cx, h - cy), Math.hypot(w - cx, h - cy));
      return d / (HOLE.hw - HOLE.r * 0.3) * 1.05;
    };
    var run = function (cx, cy, from, to, ms, ease, done) {
      var t0 = performance.now();
      (function step(now) {
        var t = clamp((now - t0) / ms, 0, 1);
        cut(cx, cy, from + (to - from) * ease(t));
        if (t < 1) requestAnimationFrame(step); else done();
      })(t0);
    };
    var lift = function () { if (iris && iris.parentNode) iris.parentNode.removeChild(iris); root.classList.remove('iris-in'); };

    /* arriving: the head script has already drawn the cover, so there is no flash */
    if (root.classList.contains('iris-in')) {
      var open = function () {
        cover(); cut(0, 0, 0);
        root.classList.remove('iris-in');
        var cx = window.innerWidth / 2, cy = window.innerHeight * 0.45;
        requestAnimationFrame(function () {
          run(cx, cy, 0.03, reach(cx, cy), 340, function (t) { return 1 - Math.pow(1 - t, 3); }, lift);
        });
      };
      if (document.body) open(); else document.addEventListener('DOMContentLoaded', open);
    }

    /* leaving */
    document.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target.closest && e.target.closest('a[href]');
      if (!a || a.target || a.hasAttribute('download')) return;
      var url;
      try { url = new URL(a.href, location.href); } catch (err) { return; }
      if (url.origin !== location.origin || !/\.html$|\/$/.test(url.pathname)) return;
      if (url.pathname === location.pathname) return;              /* same page: let anchors be anchors */
      e.preventDefault();
      try { sessionStorage.setItem('ev-iris', '1'); } catch (err) {}
      cover(); iris.classList.add('is-closing');
      var cx = e.clientX || window.innerWidth / 2, cy = e.clientY || window.innerHeight / 2;
      run(cx, cy, reach(cx, cy), 0, 300, function (t) { return t * t * t; }, function () { location.href = url.href; });
      setTimeout(lift, 2500);                                       /* never leave a page behind a cover */
    });
    /* back from the bfcache: the old page must not come back covered */
    window.addEventListener('pageshow', function (e) { if (e.persisted) lift(); });
  }
})();
