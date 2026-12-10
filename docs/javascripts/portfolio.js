/* Portfolio behaviour: the network of neurons firing behind the page, cards that carry
   you into a page and back, cards that open into a sheet, folds that open in place.
   Works with Material's instant navigation (document$). No dependencies. */
(function () {
  'use strict';
  if (window.__portfolioReady) return;
  window.__portfolioReady = true;

  var root = document.documentElement;
  root.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var EASE = 'cubic-bezier(0.22, 0.8, 0.24, 1)';

  /* ------------------------------------------------------------------
     1. Background: a network of neurons. Each neuron is a small cell
        body with a few short dendrites, joined to its nearest neighbours
        by curved fibres. A neuron that fires sends a signal down some of
        its fibres; a signal that arrives fires the next neuron, a little
        weaker each time, so a burst spreads and dies out.
        The pointer is part of it: neurons near it lean towards it and are
        joined to it by a line, passing close to one fires it, pressing
        fires every neuron in reach, and dragging pulls the net along.
        Letting go lets it spring back.
     ------------------------------------------------------------------ */
  var INK = '236,231,219', BRASS = '201,162,90', PAPER = 'rgb(14,22,32)';
  var SPRING = 70, DAMP = 9, MAX_SIGNALS = 48;
  var canvas = document.createElement('canvas');
  canvas.id = 'bg-flow';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.insertBefore(canvas, document.body.firstChild);
  var ctx = canvas.getContext('2d');
  var W = 0, H = 0, cells = [], fibres = [], signals = [], raf = 0, last = 0, clock = 0, nextSpark = 1;
  var pointer = { x: -9999, y: -9999, down: false, grab: 0 };
  var pullOut = { x: 0, y: 0 };

  function rand(a, b) { return a + Math.random() * (b - a); }

  // how far a point resting at (hx, hy) is drawn towards the pointer
  function pull(hx, hy) {
    var dx = pointer.x - hx, dy = pointer.y - hy;
    var R = 210 + 90 * pointer.grab, d2 = dx * dx + dy * dy;
    if (d2 >= R * R) { pullOut.x = 0; pullOut.y = 0; return 0; }
    var w = 1 - Math.sqrt(d2) / R, k = (0.5 + 0.28 * pointer.grab) * w * w;
    pullOut.x = dx * k; pullOut.y = dy * k;
    return w;
  }

  function build() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cells = []; fibres = []; signals = [];

    // one neuron per cell of a loose grid, so the net covers the page evenly without looking ruled
    var want = Math.max(16, Math.min(90, Math.round(W * H / 24000)));
    var size = Math.sqrt(W * H / want);
    var cols = Math.max(2, Math.round(W / size)), rows = Math.max(2, Math.round(H / size));
    var cw = W / cols, ch = H / rows;
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var cell = {
          hx: (c + 0.5) * cw + rand(-0.38, 0.38) * cw, hy: (r + 0.5) * ch + rand(-0.38, 0.38) * ch,
          x: 0, y: 0, vx: 0, vy: 0, r: rand(2.4, 4.4), hot: 0, rest: 0, fibres: [], twigs: [],
          ph: rand(0, 6.28), f1: rand(0.25, 0.6), f2: rand(0.25, 0.6)
        };
        cell.x = cell.hx; cell.y = cell.hy;
        for (var d = Math.floor(rand(2, 5)); d > 0; d--) cell.twigs.push({ a: rand(0, 6.28), l: rand(7, 15), k: rand(-0.6, 0.6) });
        cells.push(cell);
      }
    }

    // each neuron reaches for its two or three nearest neighbours
    var seen = {};
    for (var i = 0; i < cells.length; i++) {
      var near = [];
      for (var j = 0; j < cells.length; j++) {
        if (j === i) continue;
        var dx = cells[j].hx - cells[i].hx, dy = cells[j].hy - cells[i].hy;
        near.push({ j: j, d: Math.sqrt(dx * dx + dy * dy) });
      }
      near.sort(function (p, q) { return p.d - q.d; });
      var take = Math.random() < 0.55 ? 3 : 2;
      for (var n = 0; n < take && n < near.length; n++) {
        if (near[n].d > Math.max(cw, ch) * 2.1) break;
        var key = Math.min(i, near[n].j) + '-' + Math.max(i, near[n].j);
        if (seen[key]) continue;
        seen[key] = true;
        var fibre = { a: cells[i], b: cells[near[n].j], bend: rand(-0.22, 0.22) };
        fibres.push(fibre); fibre.a.fibres.push(fibre); fibre.b.fibres.push(fibre);
      }
    }
    for (var s = 0; s < 3; s++) fire(cells[Math.floor(Math.random() * cells.length)], 1, null);
  }

  // the control point of a fibre's curve, from where its two ends are now
  function knee(fb, out) {
    var ax = fb.a.x, ay = fb.a.y, bx = fb.b.x, by = fb.b.y;
    out.x = (ax + bx) / 2 - (by - ay) * fb.bend;
    out.y = (ay + by) / 2 + (bx - ax) * fb.bend;
  }
  function along(fb, k, u, out) {
    var m = 1 - u;
    out.x = m * m * fb.a.x + 2 * m * u * k.x + u * u * fb.b.x;
    out.y = m * m * fb.a.y + 2 * m * u * k.y + u * u * fb.b.y;
  }

  // a neuron fires: it lights, rests for a moment, and passes the signal on, weaker, down some of its other fibres
  function fire(cell, energy, via) {
    if (cell.rest > 0) return;
    cell.hot = 1; cell.rest = 1.1;
    for (var i = 0; i < cell.fibres.length; i++) {
      var fb = cell.fibres[i];
      if (fb === via || signals.length >= MAX_SIGNALS) continue;
      if (Math.random() < Math.min(0.8, energy * 0.44)) {
        var dx = fb.b.hx - fb.a.hx, dy = fb.b.hy - fb.a.hy;
        signals.push({ fb: fb, from: cell, t: 0, v: rand(95, 150) / (Math.sqrt(dx * dx + dy * dy) || 1), energy: energy * 0.82 });
      }
    }
  }

  function step(dt) {
    clock += dt;
    pointer.grab += ((pointer.down ? 1 : 0) - pointer.grab) * Math.min(1, dt * 8);
    var live = pointer.x > -999;
    for (var i = 0; i < cells.length; i++) {
      var c = cells[i];
      // a slow drift around the resting place, plus the pointer's pull, followed on a spring
      var tx = c.hx + Math.sin(clock * c.f1 + c.ph) * 5, ty = c.hy + Math.cos(clock * c.f2 + c.ph) * 5;
      if (live) { pull(c.hx, c.hy); tx += pullOut.x; ty += pullOut.y; }
      c.vx += ((tx - c.x) * SPRING - c.vx * DAMP) * dt;
      c.vy += ((ty - c.y) * SPRING - c.vy * DAMP) * dt;
      c.x += c.vx * dt; c.y += c.vy * dt;
      c.hot = Math.max(0, c.hot - dt * 1.3);
      c.rest = Math.max(0, c.rest - dt);
      if (live && c.rest <= 0) {                 // passing close to a neuron fires it
        var dx = c.x - pointer.x, dy = c.y - pointer.y;
        if (dx * dx + dy * dy < 46 * 46) fire(c, 1, null);
      }
    }
    for (var s = signals.length - 1; s >= 0; s--) {
      var sg = signals[s];
      sg.t += sg.v * dt;
      if (sg.t >= 1) {
        signals.splice(s, 1);
        fire(sg.from === sg.fb.a ? sg.fb.b : sg.fb.a, sg.energy, sg.fb);
      }
    }
    nextSpark -= dt;
    if (nextSpark <= 0 && cells.length) {         // the net is never quite silent
      nextSpark = rand(1.1, 2.4);
      fire(cells[Math.floor(Math.random() * cells.length)], 1, null);
    }
  }

  var K = { x: 0, y: 0 }, P1 = { x: 0, y: 0 }, P2 = { x: 0, y: 0 };

  function draw(dt) {
    ctx.clearRect(0, 0, W, H);
    if (dt > 0) step(dt);
    var live = dt > 0 && pointer.x > -999;
    var i, c;
    ctx.lineCap = 'round';
    ctx.lineWidth = 1;

    // fibres
    ctx.strokeStyle = 'rgba(' + INK + ',0.13)';
    ctx.beginPath();
    for (i = 0; i < fibres.length; i++) {
      var fb = fibres[i];
      knee(fb, K);
      ctx.moveTo(fb.a.x, fb.a.y);
      ctx.quadraticCurveTo(K.x, K.y, fb.b.x, fb.b.y);
    }
    ctx.stroke();

    // dendrites: a few short curved twigs on every cell body
    ctx.strokeStyle = 'rgba(' + INK + ',0.16)';
    ctx.beginPath();
    for (i = 0; i < cells.length; i++) {
      c = cells[i];
      for (var t = 0; t < c.twigs.length; t++) {
        var tw = c.twigs[t], ex = c.x + Math.cos(tw.a) * tw.l, ey = c.y + Math.sin(tw.a) * tw.l;
        ctx.moveTo(c.x, c.y);
        ctx.quadraticCurveTo(c.x + Math.cos(tw.a + tw.k) * tw.l * 0.6, c.y + Math.sin(tw.a + tw.k) * tw.l * 0.6, ex, ey);
      }
    }
    ctx.stroke();

    // lines from the pointer to the neurons in reach
    var linked = false;
    if (live) {
      var reach = 190 + 80 * pointer.grab;
      for (i = 0; i < cells.length; i++) {
        c = cells[i];
        var cd = Math.sqrt((c.x - pointer.x) * (c.x - pointer.x) + (c.y - pointer.y) * (c.y - pointer.y));
        if (cd >= reach) continue;
        linked = true;
        ctx.strokeStyle = 'rgba(' + BRASS + ',' + ((0.34 + 0.3 * pointer.grab) * (1 - cd / reach) + 0.06) + ')';
        ctx.beginPath(); ctx.moveTo(pointer.x, pointer.y); ctx.lineTo(c.x, c.y); ctx.stroke();
      }
    }

    // signals: a bright head with a fading tail, running along the fibre's curve
    ctx.lineWidth = 1.4;
    for (i = 0; i < signals.length; i++) {
      var sg = signals[i], back = sg.from === sg.fb.b, TAIL = 0.22, STEPS = 7;
      knee(sg.fb, K);
      var u0 = Math.max(0, sg.t - TAIL);
      along(sg.fb, K, back ? 1 - u0 : u0, P1);
      for (var q = 1; q <= STEPS; q++) {
        var u = u0 + (sg.t - u0) * q / STEPS;
        along(sg.fb, K, back ? 1 - u : u, P2);
        ctx.strokeStyle = 'rgba(' + BRASS + ',' + (0.75 * q / STEPS) + ')';
        ctx.beginPath(); ctx.moveTo(P1.x, P1.y); ctx.lineTo(P2.x, P2.y); ctx.stroke();
        P1.x = P2.x; P1.y = P2.y;
      }
      ctx.fillStyle = 'rgba(' + BRASS + ',0.95)';
      ctx.beginPath(); ctx.arc(P2.x, P2.y, 2.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.lineWidth = 1;

    // cell bodies; one that has just fired fills with brass and sends out a ring
    for (i = 0; i < cells.length; i++) {
      c = cells[i];
      var dx = c.x - pointer.x, dy = c.y - pointer.y;
      var near = live ? Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) / 190) : 0;
      ctx.fillStyle = PAPER;
      ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2); ctx.fill();
      if (c.hot > 0.02) {
        ctx.fillStyle = 'rgba(' + BRASS + ',' + Math.min(1, c.hot) + ')';
        ctx.fill();
        ctx.strokeStyle = 'rgba(' + BRASS + ',' + (c.hot * 0.5) + ')';
        ctx.beginPath(); ctx.arc(c.x, c.y, c.r + (1 - c.hot) * 14, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
      }
      ctx.strokeStyle = near > 0.05 || c.hot > 0.02
        ? 'rgba(' + BRASS + ',' + Math.min(1, 0.35 + near * 0.5 + c.hot * 0.5) + ')'
        : 'rgba(' + INK + ',0.36)';
      ctx.stroke();
    }

    if (linked) {                                  // the pointer becomes a neuron of its own
      ctx.strokeStyle = 'rgba(' + BRASS + ',0.8)';
      ctx.fillStyle = PAPER;
      ctx.beginPath(); ctx.arc(pointer.x, pointer.y, 3 + 2 * pointer.grab, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  }

  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    draw(dt);
    raf = requestAnimationFrame(frame);
  }
  function start() {
    cancelAnimationFrame(raf);
    if (reduce.matches || document.hidden) { draw(0); return; }
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }
  function away() { pointer.x = -9999; pointer.y = -9999; pointer.down = false; }
  // pressing fires every neuron in reach at once
  function burst() {
    for (var i = 0; i < cells.length; i++) {
      var dx = cells[i].x - pointer.x, dy = cells[i].y - pointer.y;
      if (dx * dx + dy * dy < 150 * 150) { cells[i].rest = 0; fire(cells[i], 1.2, null); }
    }
  }
  var resizeTimer = 0;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () { build(); start(); }, 160);
  });
  window.addEventListener('pointermove', function (e) { pointer.x = e.clientX; pointer.y = e.clientY; }, { passive: true });
  window.addEventListener('pointerdown', function (e) {
    if (e.button !== 0) return;
    pointer.down = true; pointer.x = e.clientX; pointer.y = e.clientY;
    if (!reduce.matches) burst();
  }, { passive: true });
  window.addEventListener('pointerup', function (e) {
    pointer.down = false;
    if (e.pointerType !== 'mouse') away();         // a finger that lifts leaves nothing behind
  }, { passive: true });
  window.addEventListener('pointercancel', away, { passive: true });
  window.addEventListener('blur', away);
  document.documentElement.addEventListener('mouseleave', away);
  document.addEventListener('visibilitychange', start);
  if (reduce.addEventListener) reduce.addEventListener('change', start);
  build(); start();

  /* ------------------------------------------------------------------
     2. Moving between pages. A clicked card grows into the page it
        opens; going back, the page shrinks into its card again.
     ------------------------------------------------------------------ */
  var morph = null, leaveTimer = 0, prevUrl = cleanUrl(location.href), firstArrival = true;

  function cleanUrl(href) {
    var u = new URL(href, location.href);
    return u.origin + u.pathname.replace(/index\.html$/, '');
  }
  function contentRect() {
    var el = document.querySelector('.md-content__inner') || document.querySelector('.md-content');
    var r = el ? el.getBoundingClientRect() : { left: 0, width: window.innerWidth, top: 0 };
    var header = document.querySelector('.md-header');
    var tabs = document.querySelector('.md-tabs');
    var topEdge = (header ? header.getBoundingClientRect().bottom : 0);
    if (tabs) topEdge = Math.max(topEdge, tabs.getBoundingClientRect().bottom);
    var y = Math.max(r.top, topEdge + 8);
    return { left: r.left, top: y, width: r.width, height: Math.max(120, window.innerHeight - y - 8) };
  }
  function box(r) {
    return { transform: 'translate(' + r.left + 'px,' + r.top + 'px)', width: r.width + 'px', height: r.height + 'px' };
  }
  function dropMorph() { if (morph) { morph.remove(); morph = null; } }
  function settle() {
    clearTimeout(leaveTimer);
    root.classList.remove('is-leaving');
  }

  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest ? e.target.closest('a[href]') : null;
    if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
    if (a.origin !== location.origin) return;
    if (cleanUrl(a.href) === cleanUrl(location.href)) return;          // a jump inside this page
    if (/\.[a-z0-9]+$/i.test(a.pathname) && !/\.html$/i.test(a.pathname)) return; // a file
    if (!document.querySelector('.md-content')) return;

    closeSheet(true);
    if (a.classList.contains('card') && !reduce.matches) {
      dropMorph();
      var from = a.getBoundingClientRect();
      morph = document.createElement('div');
      morph.className = 'morph';
      document.body.appendChild(morph);
      var f = box(from), t = box(contentRect());
      f.opacity = 0.9; t.opacity = 1;
      morph.animate([f, t], { duration: 420, easing: EASE, fill: 'forwards' });
    }
    root.classList.add('is-leaving');
    clearTimeout(leaveTimer);
    leaveTimer = setTimeout(function () { settle(); dropMorph(); }, 2400);
  }, true);

  window.addEventListener('popstate', function () {
    closeSheet(true);
    root.classList.add('is-leaving');
    clearTimeout(leaveTimer);
    leaveTimer = setTimeout(settle, 1200);
  });

  function arrive() {
    settle();
    wrapFolds();
    openFoldForHash();
    var here = cleanUrl(location.href), came = prevUrl;
    prevUrl = here;
    if (firstArrival) { firstArrival = false; return; }
    if (reduce.matches) { dropMorph(); return; }

    if (morph) {                              // arrived through a card: let the page show through
      var m = morph; morph = null;
      var out = m.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 360, delay: 60, easing: 'ease-out', fill: 'forwards' });
      out.onfinish = function () { m.remove(); };
      return;
    }
    if (came === here) return;
    // came back to a page that holds the card of the page just left: fold it back in
    requestAnimationFrame(function () {
      var cards = document.querySelectorAll('.md-content a.card[href]');
      for (var i = 0; i < cards.length; i++) {
        if (cleanUrl(cards[i].href) !== came) continue;
        var to = cards[i].getBoundingClientRect();
        if (to.bottom < 0 || to.top > window.innerHeight) return;
        var back = document.createElement('div');
        back.className = 'morph';
        document.body.appendChild(back);
        var f = box(contentRect()), t = box(to);
        f.opacity = 0.85; t.opacity = 0;
        var anim = back.animate([f, t], { duration: 460, easing: EASE, fill: 'forwards' });
        anim.onfinish = function () { back.remove(); };
        return;
      }
    });
  }

  /* ------------------------------------------------------------------
     3. Sheets: a card with more to say opens from where it sits and
        goes back there when closed.
     ------------------------------------------------------------------ */
  var sheet = null, veil = null, opener = null, sheetId = 0;

  function sheetFrames(card) {
    var c = card.getBoundingClientRect(), s = sheet.getBoundingClientRect();
    var dx = (c.left + c.width / 2) - (s.left + s.width / 2);
    var dy = (c.top + c.height / 2) - (s.top + s.height / 2);
    var ix = Math.max(0, (s.width - c.width) / 2), iy = Math.max(0, (s.height - c.height) / 2);
    return [
      { transform: 'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + dy + 'px))', clipPath: 'inset(' + iy + 'px ' + ix + 'px round 6px)', opacity: 0.6 },
      { transform: 'translate(-50%, -50%)', clipPath: 'inset(0px 0px round 8px)', opacity: 1 }
    ];
  }

  function openSheet(card) {
    var detail = card.querySelector('.card__detail');
    if (!detail) return;
    closeSheet(true);
    opener = card;
    var title = card.querySelector('.card__title');
    var text = card.querySelector('.card__text');
    var id = 'sheet-title-' + (++sheetId);

    veil = document.createElement('div');
    veil.className = 'sheet-veil';
    sheet = document.createElement('div');
    sheet.className = 'sheet md-typeset';
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-modal', 'true');
    sheet.setAttribute('aria-labelledby', id);
    sheet.innerHTML =
      '<div class="sheet__head"><div><div class="sheet__title" id="' + id + '"></div><div class="sheet__sub"></div></div>' +
      '<button class="sheet__close" type="button">Close</button></div><div class="sheet__body"></div>';
    sheet.querySelector('.sheet__title').textContent = title ? title.textContent : '';
    sheet.querySelector('.sheet__sub').textContent = text ? text.textContent : '';
    sheet.querySelector('.sheet__body').innerHTML = detail.innerHTML;
    document.body.appendChild(veil);
    document.body.appendChild(sheet);

    veil.addEventListener('click', function () { closeSheet(false); });
    sheet.querySelector('.sheet__close').addEventListener('click', function () { closeSheet(false); });
    card.setAttribute('aria-expanded', 'true');

    if (!reduce.matches) {
      sheet.animate(sheetFrames(card), { duration: 440, easing: EASE });
      card.style.opacity = '0';
    }
    requestAnimationFrame(function () { if (veil) veil.classList.add('is-open'); });
    sheet.querySelector('.sheet__close').focus({ preventScroll: true });
  }

  function closeSheet(now) {
    if (!sheet) return;
    var s = sheet, v = veil, card = opener;
    sheet = null; veil = null; opener = null;
    function done() {
      s.remove(); v.remove();
      if (card) { card.style.opacity = ''; card.setAttribute('aria-expanded', 'false'); }
    }
    v.classList.remove('is-open');
    if (now || reduce.matches || !card || !document.body.contains(card)) { done(); return; }
    sheet = s;                                   // measure against the live sheet
    var frames = sheetFrames(card).reverse();
    sheet = null;
    frames[1].opacity = 0.2;
    var anim = s.animate(frames, { duration: 340, easing: EASE, fill: 'forwards' });
    anim.onfinish = function () { done(); card.focus({ preventScroll: true }); };
  }

  document.addEventListener('click', function (e) {
    var card = e.target.closest ? e.target.closest('.card--open') : null;
    if (card && !e.target.closest('a[href]')) openSheet(card);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && sheet) { closeSheet(false); return; }
    if (sheet && e.key === 'Tab') {              // keep focus inside the open sheet
      var items = sheet.querySelectorAll('button, a[href], [tabindex]:not([tabindex="-1"])');
      if (!items.length) return;
      var first = items[0], lastItem = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastItem.focus(); }
      else if (!e.shiftKey && document.activeElement === lastItem) { e.preventDefault(); first.focus(); }
      return;
    }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('card--open')) {
      e.preventDefault();
      openSheet(e.target);
    }
  });

  /* ------------------------------------------------------------------
     4. Folds: <details class="fold"> opens and closes with its height.
     ------------------------------------------------------------------ */
  function wrapFolds() {
    var folds = document.querySelectorAll('details.fold');
    for (var i = 0; i < folds.length; i++) {
      var d = folds[i];
      if (d.querySelector(':scope > .fold__body')) continue;
      var body = document.createElement('div');
      body.className = 'fold__body';
      var kids = Array.prototype.slice.call(d.childNodes);
      for (var k = 0; k < kids.length; k++) {
        if (kids[k].nodeType === 1 && kids[k].tagName === 'SUMMARY') continue;
        body.appendChild(kids[k]);
      }
      d.appendChild(body);
    }
    var cards = document.querySelectorAll('.card--open');
    for (var c = 0; c < cards.length; c++) {
      cards[c].setAttribute('tabindex', '0');
      cards[c].setAttribute('role', 'button');
      cards[c].setAttribute('aria-expanded', 'false');
    }
  }
  function openFoldForHash() {
    if (!location.hash || location.hash.length < 2) return;
    var target;
    try { target = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (err) { return; }
    var d = target && target.closest ? target.closest('details.fold') : null;
    if (d && !d.open) { d.open = true; target.scrollIntoView(); }
  }
  window.addEventListener('hashchange', openFoldForHash);

  document.addEventListener('click', function (e) {
    var summary = e.target.closest ? e.target.closest('details.fold > summary') : null;
    if (!summary) return;
    var d = summary.parentElement, body = d.querySelector(':scope > .fold__body');
    if (!body || reduce.matches) return;        // the browser's own toggle
    e.preventDefault();
    if (d._anim) d._anim.cancel();
    var h;
    body.style.overflow = 'hidden';
    if (!d.open) {
      d.open = true;
      h = body.offsetHeight;
      d._anim = body.animate(
        [{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }],
        { duration: Math.min(560, 240 + h * 0.3), easing: EASE });
      d._anim.onfinish = function () { body.style.overflow = ''; d._anim = null; };
    } else {
      h = body.offsetHeight;
      d._anim = body.animate(
        [{ height: h + 'px', opacity: 1 }, { height: '0px', opacity: 0 }],
        { duration: Math.min(420, 200 + h * 0.2), easing: EASE });
      d._anim.onfinish = function () { d.open = false; body.style.overflow = ''; d._anim = null; };
    }
  });

  /* ------------------------------------------------------------------ */
  if (window.document$ && typeof window.document$.subscribe === 'function') {
    window.document$.subscribe(arrive);
  } else if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', arrive);
  } else {
    arrive();
  }
})();
