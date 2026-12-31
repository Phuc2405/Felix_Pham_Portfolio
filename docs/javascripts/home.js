/* The first page: the river that runs down it, the boat that goes with the reader, and the projects as things that wake when tapped.
   Works with Material's instant navigation (document$). No dependencies; without it the page is complete and every text is open. */
(function () {
  'use strict';
  if (window.__homeReady) return;
  window.__homeReady = true;
  // The river in 3D is drawn by river3d.js. Where the browser cannot draw it, the painted page below takes its place.
  var root = document.documentElement, here = (document.currentScript || {}).src || '', deep = false;
  function flat() { deep = false; root.classList.remove('is-3d', 'is-drawn'); cards.forEach(function (c) { ['opacity', 'visibility', 'transform'].forEach(function (k) { c.n.style[k] = ''; }); c.o = c.on = null; }); if (duo) duo.remove(); duo = null; if (groups) groups.remove(); groups = null; free(); arrive(); }
  deep = !!window.WebGL2RenderingContext && !!here;                 // where it cannot start after all, river3d.js says so and the painted page comes back
  window.addEventListener('river3d:off', flat);
  function load() {
    if (window.__river) return;
    root.classList.add('is-3d'); if (root.dataset.river) return; root.dataset.river = 'asked';
    var s = document.createElement('script'); s.src = here.replace(/home\.js/, 'river3d.js'); s.onerror = flat; document.head.appendChild(s);
  }
  var NS = 'http://www.w3.org/2000/svg';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)'), wide = window.matchMedia('(min-width: 60em)');
  var tale = null, svg, boat, marks = [], shores = [], top = 0, end = 0, port = 0, at = null, raf = 0, grown = null, near = null, size = '';

  function rem() { return parseFloat(getComputedStyle(document.documentElement).fontSize); }
  function smooth(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }
  // the same 'chance' every time, so the river does not change when the window does
  function chance(n) { var v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); }

  // ---------- the river ----------
  // where its middle is at a height, and how wide the water is there
  function middle(y) {
    var a = marks[0], b = marks[marks.length - 1];
    if (y <= a.y) return a.x;
    for (var i = 1; i < marks.length; i++) if (y <= marks[i].y) { a = marks[i - 1]; b = marks[i]; break; }
    var t = b.y > a.y ? smooth((y - a.y) / (b.y - a.y)) : 1, sway = a.sway + (b.sway - a.sway) * t;
    return a.x + (b.x - a.x) * t + sway * (Math.sin(y / (sway * 9 + 50)) * 0.75 + Math.sin(y / (sway * 5 + 34) + 1.3) * 0.25);
  }
  function width(y) {
    var t = Math.max(0, (y - top) / (end - top)), r = rem();
    return wide.matches ? r * (0.9 + 2.6 * Math.pow(t, 0.55)) : r * (0.5 + 1 * Math.pow(t, 0.5));
  }
  function band(k, plus) {
    var l = [], r = [], n = 0;
    for (var y = top; y <= end; y += 16, n++) {
      var x = middle(y), w = width(y) * k / 2 + plus * (1 + 0.5 * Math.sin(n * 0.5) + 0.35 * Math.sin(n * 0.23 + 2));
      l.push((x - w).toFixed(1) + ' ' + y.toFixed(0)); r.push((x + w).toFixed(1) + ' ' + y.toFixed(0));
    }
    return 'M' + l.join('L') + 'L' + r.reverse().join('L') + 'Z';
  }
  function draw() {
    if (!tale || !tale.isConnected) return;
    var box = tale.getBoundingClientRect(), r = rem(), W = tale.clientWidth, H = tale.offsetHeight, k = W + 'x' + H;
    if (k === size) return;
    size = k;
    if (!tale.querySelector('.tell')) tale.querySelectorAll('.shore').forEach(function (s) { s.style.setProperty('--h', s.offsetHeight + 'px'); });
    function y(el, p) { var b = el.getBoundingClientRect(); return b.top - box.top + b.height * (p || 0); }
    var gate = tale.querySelector('.gate'), sea = tale.querySelector('.dusk__pic'), first = tale.querySelector('.shore'), stops = tale.querySelector('.road__stops');
    top = y(gate, 1) - 1.6 * r; end = y(first) + 7 * r;
    var side = wide.matches ? 1.9 * r : 0.95 * r, sway = wide.matches ? 0.8 * r : 0.34 * r;
    marks = [{ y: top, x: W * 0.5, sway: 0 }];
    if (!wide.matches) marks.push({ y: top + 5 * r, x: side, sway: sway });
    else marks.push({ y: top + 8 * r, x: W * 0.5, sway: sway }, { y: y(stops, 1) - 3 * r, x: W * 0.5, sway: sway }, { y: y(stops, 1) + 6 * r, x: side, sway: sway });
    shores = [[y(first) + 3 * r, y(sea, 0.6)]]; sea = y(sea, 0.74);                    // it comes out again on the sea
    marks.push({ y: end, x: side, sway: sway }, { y: sea, x: W * 0.42, sway: 0 }); port = sea;
    svg.setAttribute('width', W); svg.setAttribute('height', H);
    var p = svg.querySelectorAll('path'), ripples = '', n = 1;
    p[0].setAttribute('d', band(1, wide.matches ? 0.3 * r : 0.2 * r)); p[1].setAttribute('d', band(1, 0)); p[2].setAttribute('d', band(0.45, 0));
    for (var h = top + 4 * r; h < end - 2 * r; h += 20 + chance(n) * 44, n++) {
      var l = width(h) * (0.14 + 0.2 * chance(n + 50)), m = middle(h) + (chance(n + 90) - 0.5) * width(h) * 0.5;
      ripples += 'M' + (m - l).toFixed(1) + ' ' + h.toFixed(1) + 'q' + (l * 0.5).toFixed(1) + ' -3 ' + l.toFixed(1) + ' 0t' + l.toFixed(1) + ' 0';
    }
    p[3].setAttribute('d', ripples);
    sail(true);
  }

  // the boat stays a little below the middle of the window, and lags behind the hand
  function sail(now) {
    cancelAnimationFrame(raf); raf = 0;
    if (!tale || !tale.isConnected) return;
    var to = Math.max(top + 5 * rem(), Math.min(port, window.innerHeight * 0.56 - tale.getBoundingClientRect().top));
    if (at === null || now === true || reduce.matches || Math.abs(to - at) > 2500) at = to; else at += (to - at) * 0.14;
    var lean = Math.atan2(middle(at + 14) - middle(at - 14), 28) * 24;
    boat.style.transform = 'translate3d(' + middle(at).toFixed(1) + 'px,' + at.toFixed(1) + 'px,0) rotate(' + (-lean).toFixed(1) + 'deg)';
    boat.classList.toggle('is-away', shores.some(function (s) { return at > s[0] && at < s[1]; }));   // it does not sail over the projects
    if (Math.abs(to - at) > 0.5) raf = requestAnimationFrame(sail);
  }

  // ---------- the projects ----------
  function tell(list, item) {
    var old = list.querySelector('.tell'), was = list.querySelector('.item.is-on');
    if (old) old.remove();
    if (was) { was.classList.remove('is-on'); was.querySelector('button').setAttribute('aria-expanded', 'false'); }
    if (!item || item === was) return;
    item.classList.add('is-on'); item.querySelector('button').setAttribute('aria-expanded', 'true');
    var card = document.createElement('li'), name = document.createElement('strong');
    card.className = 'tell'; name.textContent = item.querySelector('.item__name').textContent; card.appendChild(name);
    [].forEach.call(item.querySelector('.item__more').children, function (c) { card.appendChild(c.cloneNode(true)); });
    var row = item.offsetTop + item.offsetHeight, after = item, n = item.nextElementSibling;       // it opens under the row that was tapped
    while (n && Math.abs(n.offsetTop + n.offsetHeight - row) < 4) { after = n; n = n.nextElementSibling; }
    list.insertBefore(card, after.nextSibling);
    var a = item.getBoundingClientRect(), b = card.getBoundingClientRect();
    card.style.setProperty('--at', (a.left + a.width / 2 - b.left).toFixed(0) + 'px');
    if (!reduce.matches) card.animate([{ opacity: 0, transform: 'translateY(-10px)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: 260, easing: 'cubic-bezier(0.2, 0.8, 0.3, 1)', fill: 'backwards' });
    if (b.bottom > window.innerHeight - 12) window.scrollBy({ top: b.bottom - window.innerHeight + 24, behavior: reduce.matches ? 'auto' : 'smooth' });
  }
  function setUpItems() {
    tale.querySelectorAll('.items').forEach(function (list) {
      list.classList.add('is-live');
      list.querySelectorAll('.item').forEach(function (item) {
        var host = item.querySelector('.item__name'), b = document.createElement('button'), old = host.querySelector('button');
        if (old) { while (old.firstChild) host.insertBefore(old.firstChild, old); old.remove(); }      // left by the 3D view when it had to stop
        b.type = 'button'; b.setAttribute('aria-expanded', 'false');
        while (host.firstChild) b.appendChild(host.firstChild);
        host.appendChild(b);
        b.addEventListener('click', function () { tell(list, item); });
        item.querySelector('.thing').addEventListener('click', function () { tell(list, item); });
      });
    });
  }

  // ---------- a name first, the rest of it when it is pointed at or tapped ----------
  var peeks = [];
  function shut(but) { peeks.forEach(function (d) { if (d !== but) d.open = false; }); }
  function setUpPeeks() {
    peeks = tale ? [].slice.call(tale.querySelectorAll('details.peek')) : [];
    peeks.forEach(function (d) {
      if (d.dataset.set) return;
      d.dataset.set = '1';
      var wait = 0, pointed = false;                               // pointed: open only while the mouse is on it; a click keeps it
      d.addEventListener('pointerenter', function (e) {
        if (e.pointerType !== 'mouse') return;
        clearTimeout(wait);
        wait = setTimeout(function () { if (!d.open) { shut(d); d.open = pointed = true; } }, 110);
      });
      d.addEventListener('pointerleave', function (e) {
        if (e.pointerType !== 'mouse') return;
        clearTimeout(wait);
        wait = setTimeout(function () { if (pointed) d.open = pointed = false; }, 240);
      });
      d.querySelector('summary').addEventListener('click', function (e) {
        clearTimeout(wait);
        var stays = d.open && pointed; if (stays) e.preventDefault(); else if (!d.open) shut(d);
        pointed = false; setTimeout(deal);
        // the card of a house by the river: the view goes close to the house while it is open
        if (d.matches('.stop__text') && ready() && window.__river.look) window.__river.look(stays || !d.open ? +d.closest('[data-at]').dataset.at : null, true);
      });
    });
    show();
  }
  function show() { var d = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1))); d = d && d.closest('details.peek'); if (!d) return; shut(d); bring(d); if (deep && d.matches('.shore__head')) told = +d.closest('[data-at]').dataset.at; else d.open = true; }
  window.addEventListener('hashchange', show); window.addEventListener('hashchange', function () { still(location.hash); });
  document.addEventListener('click', function (e) { if (!e.target.closest('details.peek')) shut(); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var d = document.activeElement && document.activeElement.closest('details.peek[open]');
    shut(); if (d) d.querySelector('summary').focus({ preventScroll: true });
  });
  window.addEventListener('beforeprint', function () { peeks.forEach(function (d) { d.removeAttribute('name'); d.open = true; }); });

  // ---------- the cards stay where they are: the one of the last place fades, then the one of the next place comes ----------
  var cards = [];
  function setUpCards() {
    cards = tale ? [].map.call(tale.querySelectorAll('.gate__words, .scene__in, .stop__text, .dusk__words'), function (n) {
      var part = n.closest('[data-at]'); n.classList.add('card3d'); return { n: n, part: part, at: +part.dataset.at, face: n.querySelector('.peeks') || n, on: null };
    }) : [];
    if (tale) tale.querySelectorAll('.ch__head').forEach(function (h) {      // the name of the part stands in small letters at the top of each of its cards
      var name = h.querySelector('h2').textContent;
      h.parentNode.querySelectorAll('.stop__text > summary').forEach(function (s) {
        if (s.querySelector('.kick')) return;
        var k = document.createElement('span'); k.className = 'kick'; k.textContent = name + ' '; s.insertBefore(k, s.firstChild);
      });
    });
    front = null; if (tale) deal();
  }
  // the 2 arrows keep their place for the whole way: up in the middle under the top bar, down in the middle at the foot
  var front = null, duo = null, foot = -1;
  function pin(live) {
    if (!duo) return; duo.classList.add('is-in'); duo.classList.toggle('is-first', live < 0.35); duo.classList.toggle('is-last', live > 11.65);
    var f = document.querySelector('.md-footer'), up = f && live > 11 ? Math.max(0, Math.round(window.innerHeight - f.getBoundingClientRect().top)) : 0; if (up !== foot) { foot = up; duo.lastChild.style.bottom = up ? up + 'px' : ''; }
  }
  // the 3 groups of projects stand in 1 row for as long as the reader is among them. The one the river is at, or is on its way to, is lit;
  // another one leads there, and the lit one says in a line what it is
  var groups = null, lit = null, told = null;
  function setUpGroups() {
    lit = null; if (groups) groups.remove(); groups = null; if (!tale || !deep) return;
    groups = document.createElement('nav'); groups.className = 'groups'; groups.setAttribute('aria-label', 'Projects');
    groups.innerHTML = '<p class="groups__say" id="groups-say" hidden></p><div class="groups__row"><i aria-hidden="true"></i></div>';
    tale.querySelectorAll('.shore').forEach(function (s) {
      var b = document.createElement('button'), at = +s.dataset.at; b.type = 'button'; b.textContent = s.querySelector('h3').textContent; b.dataset.to = at; b.dataset.say = s.querySelector('.shore__head p').textContent;
      b.addEventListener('click', function () {
        if (b === lit) { say(groups.firstChild.hidden); return; }
        if (!ready()) return; say(false); if (reduce.matches) { free(); window.scrollTo(0, rowOf(places(), at)); } else sailTo(at);
      });
      groups.lastChild.appendChild(b);
    });
    document.body.appendChild(groups);
  }
  function say(yes) { if (!groups || !lit) return; groups.firstChild.textContent = lit.dataset.say; groups.firstChild.hidden = !yes; lit.setAttribute('aria-expanded', yes ? 'true' : 'false'); }
  function slide() { if (!lit) return; var i = groups.querySelector('i'); i.style.width = lit.offsetWidth + 'px'; i.style.transform = 'translateX(' + lit.offsetLeft + 'px)'; }
  function mark(live) {
    if (!groups) return; var far = Math.max(0, 9 - live, live - 11), k = Math.max(0, Math.min(1, (0.45 - far) / 0.3)), o = Math.round(k * k * (3 - 2 * k) * 100) / 100, n = Math.max(9, Math.min(11, Math.round(glide ? glide.to : live))); if (o > 0.5 && !groups.firstChild.hidden) o = 1;
    if (groups.o !== o) { groups.o = o; groups.style.opacity = o; groups.style.visibility = o ? 'visible' : 'hidden'; if (o < 0.5) say(false); }
    if (!lit || +lit.dataset.to !== n) {
      say(false); groups.querySelectorAll('button').forEach(function (b) { var on = +b.dataset.to === n; if (on) { lit = b; b.setAttribute('aria-current', 'true'); b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', 'groups-say'); } else ['aria-current', 'aria-expanded', 'aria-controls'].forEach(function (a) { b.removeAttribute(a); }); }); slide();
    }
    if (told === n && o > 0.9) { told = null; say(true); }
  }
  window.addEventListener('resize', slide); if (document.fonts && document.fonts.ready) document.fonts.ready.then(slide);
  document.addEventListener('click', function (e) { if (!e.target.closest('.groups')) say(false); }); document.addEventListener('keydown', function (e) { if (e.key === 'Escape') say(false); });
  // how far the reader has come decides how much of a card is seen: it leaves with the first part of the way, the next one comes with the last
  var tied = false;
  function deal() {
    if (!root.classList.contains('is-3d')) return;
    if (window.__river && !tied) { tied = true; window.__river.rows = placeOf; }
    var live = window.__river && window.__river.at, best = null, most = 0; if (typeof live !== 'number') live = placeOf(window.scrollY);
    cards.forEach(function (c) {
      var k = Math.max(0, Math.min(1, (0.45 - Math.abs(live - c.at)) / 0.3)), o = Math.round(k * k * (3 - 2 * k) * 100) / 100; if (o > most && c.at > 0) { most = o; best = c; }
      // a card that is open is there to be read: solid until the reader goes on
      var part = o; if (Math.abs(live - c.at) < 0.5 && (c.n.open || c.n.querySelector('details[open]'))) o = 1;
      if (o === c.o) return; if (part !== 1 && c.o !== null && Math.abs(o - c.o) > 0.12) { c.n.classList.add('is-easing'); clearTimeout(c.ease); c.ease = setTimeout(function () { c.n.classList.remove('is-easing'); }, 260); } c.o = o; c.n.style.opacity = o; c.n.style.visibility = o ? 'visible' : 'hidden'; c.n.style.transform = o < 1 ? 'translateY(' + ((1 - o) * (live < c.at ? 16 : -16)).toFixed(1) + 'px)' : 'none';
      var on = o > 0.5; if (on === c.on) return; var was = c.on; c.on = on; c.n.classList.toggle('is-in', on);
      if (!on && was) { [].forEach.call(c.n.querySelectorAll('details[open]'), function (d) { d.open = false; }); if (c.n.open) c.n.open = false; }
    });
    front = best; pin(live); mark(live);
  }
  var seenAt = null;
  setInterval(function () { if (!document.hidden) deal(); }, 200);
  (function follow() { var q = window.__river && window.__river.at; if (tale && q !== seenAt) { seenAt = q; deal(); } requestAnimationFrame(follow); })();
  document.addEventListener('focusin', function (e) {               // the Tab key brings the reader to the card
    if (cards.some(function (c) { return !c.on && c.n.contains(e.target); })) bring(e.target);
  });
  function bring(n) {
    var part = n.closest('[data-at]'); if (part && root.classList.contains('is-3d')) window.scrollTo({ top: rowOf(places(), +part.dataset.at), behavior: 'instant' });
  }

  // a link into the page lands beside its place: from there to the place itself. A reader who has gone elsewhere is left alone
  function land(hash) {
    if (!ready()) return; hash = typeof hash === 'string' ? hash : location.hash; var n = hash.length > 1 && document.getElementById(decodeURIComponent(hash.slice(1))); n = n && (n.closest('[data-at]') || n.querySelector('[data-at]'));
    if (n && Math.abs(placeOf(window.scrollY) - n.dataset.at) < 0.7) { free(); bring(n); }
  }
  window.__placeTop = function (n) { n = ready() && (n.closest('[data-at]') || n.querySelector('[data-at]')); return n ? rowOf(places(), +n.dataset.at) : null; };      // for the links that portfolio.js follows
  // the browser may take a moment to get there: wait until the page stands still
  function still(hash) { var y = -1, n = 0, t = setInterval(function () { if (sea || glide || ++n > 40) { clearInterval(t); return; } if (n > 1 && Math.abs(window.scrollY - y) < 1) { clearInterval(t); land(hash); } y = window.scrollY; }, 110); }
  window.addEventListener('river3d:load', function (e) { if (e.detail >= 0.7) setTimeout(land, 50); });

  // the ring round a name is for those who use the keys, not for a finger or a mouse
  document.addEventListener('keydown', function () { root.classList.add('is-keyed'); }, true); document.addEventListener('pointerdown', function () { root.classList.remove('is-keyed'); }, true);

  // ---------- the wheel and the finger move the reader as far as they go; 1 arrow or 1 key: 1 place further along the river ----------
  var glide = null, sea = null;
  var known = null, size3 = '';
  function places() {                                              // [number of the place, its scroll position], from the top of the page down
    var H = window.innerHeight, up = window.scrollY, all = root.scrollHeight, end = all - H, now = [H, all, window.innerWidth].join(); if (known && now === size3 && tale === known.tale) return known;
    size3 = now; known = [].map.call(document.querySelectorAll('[data-at]'), function (n) { var b = n.getBoundingClientRect(), i = +n.dataset.at; return [i, i === 0 ? 0 : i === 12 ? end : Math.max(0, Math.min(end, up + b.top + b.height / 2 - H / 2))]; }).sort(function (a, b) { return a[0] - b[0]; }); known.tale = tale; return known;
  }
  function ready() { return tale && root.classList.contains('is-3d') && window.__river && typeof window.__river.at === 'number'; }
  function placeOf(y) { var P = places(); for (var i = 1; i < P.length; i++) if (y <= P[i][1]) return P[i - 1][0] + (P[i][0] - P[i - 1][0]) * Math.max(0, (y - P[i - 1][1]) / Math.max(1, P[i][1] - P[i - 1][1])); return 12; }
  function rowOf(P, s) { for (var i = 1; i < P.length; i++) if (s <= P[i][0]) { var a = P[i - 1], b = P[i]; return a[1] + (b[1] - a[1]) * Math.max(0, (s - a[0]) / (b[0] - a[0])); } return P[P.length - 1][1]; }
  function free() { glide = sea = null; if (window.__river) window.__river.want = null; }
  // from the place and the speed of this moment to the next place, with no jerk at either end
  function sailTo(to) {
    var S = window.__river.stations, s = (glide || sea || { s: window.__river.at }).s, v = (glide || sea || { v: 0 }).v, way = 0; sea = null;
    for (var i = Math.max(0, Math.floor(Math.min(s, to))); i < Math.ceil(Math.max(s, to)); i++) way += Math.abs(S[i + 1].eye.z - S[i].eye.z) * Math.min(1, Math.abs(to - s));
    var T = Math.max(1.5, Math.min(3.4, 1.25 + way / 42)), run = !!glide, d = to - s - v * T;
    glide = { from: s, v0: v, c: d, T: T, t: 0, to: to, s: s, v: v, P: places(), last: run ? glide.last : performance.now(), put: window.scrollY };
    if (!run) requestAnimationFrame(step);
  }
  function step(now) {
    var g = glide; if (!g) return; if (!ready() || Math.abs(window.scrollY - g.put) > 60) { free(); return; }      // a link, the scroll bar or the Back button moved the page: it stays there
    g.t = Math.min(g.T, g.t + Math.max(0, Math.min(0.05, (now - g.last) / 1000))); g.last = now; var k = g.t / g.T, e = k * k * k * (10 - 15 * k + 6 * k * k), de = 30 * k * k * (1 - k) * (1 - k) / g.T;
    var h = k - (6 * k * k * k - 8 * k * k * k * k + 3 * k * k * k * k * k), s0 = g.s, dt = 1 / 120; g.s = g.from + g.v0 * g.T * h + (g.to - g.from) * e; if (k < 1) { var k2 = Math.min(1, k + dt / g.T), e2 = k2 * k2 * k2 * (10 - 15 * k2 + 6 * k2 * k2), h2 = k2 - (6 * Math.pow(k2, 3) - 8 * Math.pow(k2, 4) + 3 * Math.pow(k2, 5)); g.v = (g.v0 * g.T * (h2 - h) + (g.to - g.from) * (e2 - e)) / dt; }
    g.s = Math.max(0, Math.min(12, g.s)); window.__river.want = g.s; window.scrollTo({ top: rowOf(g.P, g.s), behavior: 'instant' }); g.put = window.scrollY;
    if (k >= 1) { window.scrollTo({ top: rowOf(g.P, g.to), behavior: 'instant' }); free(); return; } requestAnimationFrame(step);
  }
  function next(dir) {
    if (!ready()) return; var P = places(), from = glide && (glide.to - glide.s) * dir > 0 ? (glide.t / glide.T > 0.3 ? glide.to : null) : window.__river.at, to = null; if (from === null) return;
    P.forEach(function (p) { if ((p[0] - from) * dir > 0.12 && (to === null || (p[0] - to) * dir < 0)) to = p[0]; }); if (to === null) return;
    if (reduce.matches) { free(); window.scrollTo(0, rowOf(P, to)); return; }
    sailTo(to);
  }
  function inside(n, dir) {                                        // words that scroll by themselves keep the wheel and the finger
    for (; n && n !== document.body && n.nodeType === 1; n = n.parentElement) { if (n.closest('.md-search, .md-sidebar, .zoom')) return true; if (n.scrollHeight > n.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(n).overflowY)) return true; }
    return false;
  }
  function mine(e) { return ready() && !e.defaultPrevented && !reduce.matches && !root.classList.contains('zoom-open') && !(window.visualViewport && window.visualViewport.scale > 1.05) && !inside(e.target); }
  // the reader's own hand: the river goes as far as the wheel or the finger says, evenly, and stops where it stops
  function take(touch) {
    if (!sea) { var g = glide || { s: window.__river.at, v: 0 }; sea = { s: g.s, v: g.v, to: g.s, w: 5, last: performance.now(), P: places() }; glide = null; requestAnimationFrame(drift); }
    sea.rest = false; sea.hand = touch; sea.heard = performance.now(); sea.put = window.scrollY; return sea;
  }
  function drift(now) {
    var q = sea; if (!q) return; if (!ready() || !q.hand && Math.abs(window.scrollY - q.put) > 60) { free(); return; }
    var dt = Math.max(0, Math.min(0.05, (now - q.last) / 1000)), t = performance.now(), n = Math.max(1, Math.ceil(dt * 120)), h = dt / n, top = q.hand ? 5 : 1.3; q.last = now;
    if (held && !q.hand) { q.to = Math.max(0, Math.min(12, q.to + held * dt / 3)); q.heard = t; }      // an arrow kept down: 3 seconds from place to place
    if (q.hand) { var y = placeOf(window.scrollY); if (Math.abs(y - q.to) > 1e-4) { q.to = y; q.heard = t; } }
    if (!q.rest && !touching && t - q.heard > 160) { q.rest = true; q.hand = false; q.put = window.scrollY; }
    var W = q.hand ? 13 : 5.5; q.w += (W - q.w) * Math.min(1, dt * 7);
    for (var i = 0; i < n; i++) { q.v += (q.w * q.w * (q.to - q.s) - 2 * q.w * q.v) * h; q.v = Math.max(-top, Math.min(top, q.v)); q.s += q.v * h; }
    if (q.s < 0 || q.s > 12) { q.s = q.s < 0 ? 0 : 12; q.v = 0; }
    var there = q.rest && Math.abs(q.to - q.s) < 0.0015 && Math.abs(q.v) < 0.01; if (there) q.s = q.to; window.__river.want = q.s;
    if (!q.hand) { window.scrollTo({ top: rowOf(q.P, q.s), behavior: 'instant' }); q.put = window.scrollY; } if (there) { free(); return; } requestAnimationFrame(drift);
  }
  // a wheel turns in notches: they only move the goal, the river follows it evenly. 1 notch is about 1/8 of the way to the next place
  window.addEventListener('wheel', function (e) {
    if (e.ctrlKey || e.metaKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !mine(e)) return; e.preventDefault(); if (!e.deltaY) return;
    var d = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? 400 : 1), q = take(false), dir = d > 0 ? 1 : -1;
    if ((q.to - q.s) * dir < 0) q.to = q.s; q.to = Math.max(0, Math.min(12, Math.max(q.s - 1.5, Math.min(q.s + 1.5, q.to + Math.max(-0.4, Math.min(0.4, d / 800))))));
  }, { passive: false });
  // a finger moves the page itself, the river keeps up with it
  var touching = false, own = false;
  window.addEventListener('touchstart', function (e) { touching = true; own = e.touches.length === 1 && mine(e) && !e.target.closest('.duo'); }, { passive: true });
  window.addEventListener('touchmove', function (e) { if (!own || e.touches.length > 1 || !ready()) return; if (!sea || !sea.hand) take(true); sea.heard = performance.now(); }, { passive: true });
  ['touchend', 'touchcancel'].forEach(function (n) { window.addEventListener(n, function (e) { touching = e.touches.length > 0; if (sea && sea.hand) sea.heard = performance.now(); }, { passive: true }); });
  var held = 0, since = 0; function cruise(dir) { if (!ready() || reduce.matches) return; held = dir; since = performance.now(); take(false); }
  ['pointerup', 'pointercancel', 'blur', 'keyup'].forEach(function (n) { window.addEventListener(n, function () { held = 0; }); });
  function arrow(dir) {
    var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', dir < 0 ? 'Go slowly up the river' : 'Go slowly down the river');
    b.innerHTML = '<svg viewBox="0 0 24 12" aria-hidden="true" focusable="false"><path d="' + (dir < 0 ? 'M3 10l9-8 9 8' : 'M3 2l9 8 9-8') + '"/></svg>';
    // 1 press = 1 place; kept down it sails on slowly and stops where it is let go
    b.addEventListener('pointerdown', function (e) { if (e.button) return; cruise(dir); });
    b.addEventListener('click', function (e) { if (!e.detail || performance.now() - since < 300) next(dir); }); b.addEventListener('contextmenu', function (e) { e.preventDefault(); }); return b;
  }
  // a small picture that did not arrive is asked for again, up to 4 times
  function again(m) { var n = +(m.dataset.tries || 0); if (n > 3) return; m.dataset.tries = n + 1; setTimeout(function () { if (m.isConnected && !m.naturalWidth) m.src = m.src.split('?')[0] + '?' + (n + 1); }, 500 + n * 900); }
  document.addEventListener('error', function (e) { if (e.target.tagName === 'IMG' && e.target.closest('.tale')) again(e.target); }, true);
  // until the river can be seen: a small line that says so, and how far it is
  var wait = null, part = 0;
  function waiting() {
    var on = tale && root.classList.contains('is-3d') && !root.classList.contains('is-drawn'); if (!on) { if (wait) { wait.remove(); if (tale) tale.querySelectorAll('.peeks img').forEach(function (m) { m.loading = 'eager'; if (m.complete && m.currentSrc && !m.naturalWidth) again(m); }); } wait = null; return; }
    if (!wait) { wait = document.createElement('div'); wait.className = 'wait'; wait.setAttribute('role', 'status'); wait.innerHTML = '<strong>Felix Pham</strong><i><b></b></i><span>Loading portfolio</span>'; document.body.appendChild(wait); }
    wait.querySelector('b').style.transform = 'scaleX(' + Math.max(0.04, part).toFixed(3) + ')';
  }
  window.addEventListener('river3d:load', function (e) { part = e.detail; waiting(); });
  new MutationObserver(function () { if (wait || tale) waiting(); }).observe(root, { attributes: true, attributeFilter: ['class'] });
  function setUpArrows() {
    free(); touching = own = false;
    if (!tale || !deep) { if (duo) duo.remove(); duo = null; return; }
    if (duo && duo.isConnected) return; foot = -1;
    duo = document.createElement('div'); duo.className = 'duo'; duo.appendChild(arrow(-1)); duo.appendChild(arrow(1));
    document.body.appendChild(duo);
  }
  document.addEventListener('keydown', function (e) {
    if (!tale || !root.classList.contains('is-3d') || e.ctrlKey || e.altKey || e.metaKey || e.defaultPrevented || document.querySelector('.md-search__input:focus')) return;
    var on = e.target, press = e.key === ' ', dir = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1, ' ': e.shiftKey ? -1 : 1 }[e.key];
    if (!dir) return;
    if (on && on.closest && (on.closest('input,textarea,select,[contenteditable]') || press && on.closest('a,button,summary'))) return;
    e.preventDefault(); if (e.repeat) { if (!held) cruise(dir); return; } next(dir);
  });

  // ---------- music: only when it is asked for ----------
  var horn = null, tuned = 0, asked = false;
  function icon() { return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 17.5V6l10-2v11.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="6.6" cy="17.6" rx="2.6" ry="2.1" fill="currentColor"/><ellipse cx="16.6" cy="15.6" rx="2.6" ry="2.1" fill="currentColor"/></svg>'; }
  function far() { return window.__river && window.__river.at !== null ? window.__river.at : 12 * window.scrollY / Math.max(1, root.scrollHeight - window.innerHeight); }
  function shine() { if (horn) { horn.setAttribute('aria-pressed', asked ? 'true' : 'false'); horn.title = asked ? 'Turn the music off' : 'Play river music'; } }
  function sound(yes) {
    clearInterval(tuned);
    if (!yes) { if (window.RiverMusic) window.RiverMusic.stop(); return; }
    window.RiverMusic.start(); window.RiverMusic.at(far());
    tuned = setInterval(function () { window.RiverMusic.at(far()); }, 700);
  }
  function setUpMusic() {
    horn = document.querySelector('.horn');
    if (!tale) { sound(false); if (horn) horn.remove(); horn = null; return; }              // a project page is read in quiet; back on the river it goes on
    if (!here || !(window.AudioContext || window.webkitAudioContext) || (horn && horn.isConnected)) { shine(); return; }
    var bar = document.querySelector('.md-header__inner'), find = bar && (bar.querySelector('label[for="__search"]') || bar.querySelector('.md-search'));
    if (!find) return;
    horn = document.createElement('button'); horn.type = 'button'; horn.className = 'horn'; horn.innerHTML = icon() + '<span>Music</span>';
    horn.addEventListener('click', function () {
      asked = !asked; shine();
      if (!asked || window.RiverMusic) { sound(asked); return; }
      var s = document.createElement('script'); s.src = here.replace(/home\.js/, 'music.js');
      s.onload = function () { sound(asked && !!tale); }; s.onerror = function () { asked = false; shine(); }; document.head.appendChild(s);
    });
    bar.insertBefore(horn, find); shine();
    if (asked && window.RiverMusic) sound(true);
  }
  document.addEventListener('visibilitychange', function () { if (asked && tale && window.RiverMusic) sound(!document.hidden); });

  function arrive() {
    if (grown) { grown.disconnect(); near.disconnect(); grown = near = null; }
    tale = document.querySelector('.tale');
    setUpPeeks(); setUpMusic(); setUpArrows(); setUpGroups(); setUpCards();
    if (deep) { if (tale) { load(); show(); } return; }
    if (!tale || tale.querySelector('.river')) return;
    at = null; size = '';
    svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'river'); svg.setAttribute('aria-hidden', 'true');
    ['bank', 'water', 'light', 'ripple'].forEach(function (c) { var p = document.createElementNS(NS, 'path'); p.setAttribute('class', 'river__' + c); svg.appendChild(p); });
    tale.appendChild(svg);
    boat = document.createElement('div'); boat.className = 'boat'; boat.setAttribute('aria-hidden', 'true');
    boat.innerHTML = '<img src="' + tale.dataset.boat + '" alt="">';
    tale.appendChild(boat);
    setUpItems(); draw();
    grown = new ResizeObserver(draw); grown.observe(tale);
    // a place comes in when it is reached, and rests when it is out of sight
    near = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('is-asleep', !e.isIntersecting); if (e.isIntersecting) e.target.classList.add('is-here'); }); }, { rootMargin: '0px 0px -12% 0px' });
    tale.querySelectorAll('.shore').forEach(function (s) { s.classList.add('is-asleep', 'is-waiting'); near.observe(s); });
  }
  window.addEventListener('scroll', function () { if (!raf && tale && !deep) raf = requestAnimationFrame(sail); }, { passive: true });
  if (window.document$ && typeof window.document$.subscribe === 'function') window.document$.subscribe(arrive);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrive);
  else arrive();
})();
