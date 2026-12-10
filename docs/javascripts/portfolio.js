/* Portfolio behaviour: the BPMN process diagrams running behind the page, cards that carry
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
     1. Background: BPMN process diagrams. Each band holds one process:
        start event, tasks, exclusive gateways that split and join, an
        end event, joined by sequence flows with arrowheads. Tokens run
        the process and light each element they pass.
     ------------------------------------------------------------------ */
  var GRID = 48, INK = '236,231,219', BRASS = '201,162,90', PAPER = 'rgb(14,22,32)';
  var TASK_W = 46, TASK_H = 28, EVENT_R = 8, GATE_R = 12;
  var canvas = document.createElement('canvas');
  canvas.id = 'bg-flow';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.insertBefore(canvas, document.body.firstChild);
  var ctx = canvas.getContext('2d');
  var W = 0, H = 0, procs = [], tokens = [], raf = 0, last = 0;
  var pointer = { x: -9999, y: -9999 };

  function rand(a, b) { return a + Math.random() * (b - a); }
  function halfWidth(kind) { return kind === 'task' ? TASK_W / 2 : kind === 'gate' ? GATE_R : EVENT_R; }

  function mkPath(pts) {
    var L = [0];
    for (var k = 1; k < pts.length; k++) {
      L.push(L[k - 1] + Math.abs(pts[k][0] - pts[k - 1][0]) + Math.abs(pts[k][1] - pts[k - 1][1]));
    }
    return { P: pts, L: L, len: L[L.length - 1] };
  }

  function makeProcess(y, band) {
    var nodes = [], flows = [], main = [], alt = [], branched = false;
    var STEP = W < 700 ? 92 : 124;
    var x0 = Math.round(rand(26, 70)), endX = W - Math.round(rand(26, 70));
    function node(kind, nx, ny) { var nd = { kind: kind, x: nx, y: ny, hot: 0 }; nodes.push(nd); return nd; }
    function link(a, b) { flows.push([[a.x + halfWidth(a.kind), a.y], [b.x - halfWidth(b.kind), b.y]]); }
    function both(p) { main.push(p); alt.push(p); }

    var prev = node('start', x0, y), sinceGate = 0;
    both([x0, y]);
    for (;;) {
      var room = endX - prev.x;
      if (room < STEP * 1.7) break;
      if (sinceGate >= 1 && room > STEP * 3.9 && Math.random() < 0.6) {
        // exclusive gateway: one path goes straight on, the other drops or rises a row, then they join
        var dir = Math.random() < 0.5 ? -1 : 1;
        var drop = Math.min(GRID * 1.1, band * 0.3);
        if (y - drop < 84) dir = 1;            // keep a branch clear of the page header
        var by = y + dir * drop;
        var g1 = node('gate', prev.x + STEP * 0.8, y);
        var t1 = node('task', g1.x + STEP * 0.95, y);
        var t2 = node('task', g1.x + STEP * 0.95, by);
        var g2 = node('gate', t1.x + STEP * 0.95, y);
        link(prev, g1); link(g1, t1); link(t1, g2);
        flows.push([[g1.x, y + dir * GATE_R], [g1.x, by], [t2.x - TASK_W / 2, by]]);
        flows.push([[t2.x + TASK_W / 2, by], [g2.x, by], [g2.x, y + dir * GATE_R]]);
        main.push([g1.x, y], [t1.x, y], [g2.x, y]);
        alt.push([g1.x, y], [g1.x, by], [g2.x, by], [g2.x, y]);
        prev = g2; sinceGate = 0; branched = true;
      } else {
        var kind = sinceGate >= 1 && Math.random() < 0.14 ? 'mid' : 'task';
        var t = node(kind, prev.x + STEP * (prev.kind === 'task' ? 1 : 0.86), y);
        link(prev, t); both([t.x, y]);
        prev = t; sinceGate++;
      }
    }
    var end = node('end', prev.x + STEP * 0.86, y);
    link(prev, end); both([end.x, y]);
    var paths = [mkPath(main)];
    if (branched) paths.push(mkPath(alt));
    return { y: y, band: band, nodes: nodes, flows: flows, paths: paths };
  }

  function build() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    procs = []; tokens = [];
    var n = Math.max(2, Math.floor(H / 172));
    var band = H / n;
    for (var i = 0; i < n; i++) {
      var p = makeProcess(Math.round(band * (i + 0.5)), band);
      procs.push(p);
      var count = Math.random() < 0.4 ? 2 : 1;
      for (var t = 0; t < count; t++) {
        var path = p.paths[Math.floor(Math.random() * p.paths.length)];
        tokens.push({ proc: p, path: path, d: rand(0, path.len), v: rand(22, 42) });
      }
    }
  }

  function pointAt(route, d) {
    var P = route.P, L = route.L;
    if (d <= 0) return P[0];
    for (var k = 1; k < P.length; k++) {
      if (d <= L[k]) {
        var f = (d - L[k - 1]) / ((L[k] - L[k - 1]) || 1);
        return [P[k - 1][0] + (P[k][0] - P[k - 1][0]) * f, P[k - 1][1] + (P[k][1] - P[k - 1][1]) * f];
      }
    }
    return P[P.length - 1];
  }

  function roundedRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawNode(nd, stroke) {
    var x = nd.x, y = nd.y;
    ctx.fillStyle = PAPER;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1;
    if (nd.kind === 'task') {
      roundedRect(x - TASK_W / 2, y - TASK_H / 2, TASK_W, TASK_H, 6);
      ctx.fill(); ctx.stroke();
    } else if (nd.kind === 'gate') {
      ctx.beginPath();
      ctx.moveTo(x, y - GATE_R); ctx.lineTo(x + GATE_R, y); ctx.lineTo(x, y + GATE_R); ctx.lineTo(x - GATE_R, y);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath();                      // the X of an exclusive gateway
      ctx.moveTo(x - 3.5, y - 3.5); ctx.lineTo(x + 3.5, y + 3.5);
      ctx.moveTo(x + 3.5, y - 3.5); ctx.lineTo(x - 3.5, y + 3.5);
      ctx.stroke();
    } else {
      if (nd.kind === 'end') ctx.lineWidth = 2.6;   // an end event has a thick ring
      ctx.beginPath(); ctx.arc(x, y, EVENT_R, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (nd.kind === 'mid') {                      // an intermediate event has a double ring
        ctx.beginPath(); ctx.arc(x, y, EVENT_R - 3, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.lineWidth = 1;
    }
  }

  function draw(dt) {
    ctx.clearRect(0, 0, W, H);

    // dot grid of a modelling canvas, drifting a little with the scroll
    var oy = -((window.scrollY || 0) * 0.12) % GRID;
    ctx.fillStyle = 'rgba(' + INK + ',0.10)';
    for (var gx = GRID; gx < W; gx += GRID) {
      for (var gy = oy; gy < H + GRID; gy += GRID) ctx.fillRect(gx - 0.5, gy - 0.5, 1.2, 1.2);
    }

    ctx.lineJoin = 'round';
    for (var i = 0; i < procs.length; i++) {
      var p = procs[i];

      // the pool around the process, with its header strip on the left
      var top = p.y - p.band * 0.43, ph = p.band * 0.86;
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(' + INK + ',0.07)';
      ctx.strokeRect(8.5, Math.round(top) + 0.5, W - 17, Math.round(ph));
      ctx.beginPath(); ctx.moveTo(26.5, top); ctx.lineTo(26.5, top + ph); ctx.stroke();

      // sequence flows, each ending in an arrowhead
      for (var f = 0; f < p.flows.length; f++) {
        var pts = p.flows[f];
        ctx.strokeStyle = 'rgba(' + INK + ',0.17)';
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (var k = 1; k < pts.length; k++) ctx.lineTo(pts[k][0], pts[k][1]);
        ctx.stroke();
        var a = pts[pts.length - 2], b = pts[pts.length - 1];
        var ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
        ctx.fillStyle = 'rgba(' + INK + ',0.34)';
        ctx.beginPath();
        ctx.moveTo(b[0], b[1]);
        ctx.lineTo(b[0] - 6 * Math.cos(ang - 0.42), b[1] - 6 * Math.sin(ang - 0.42));
        ctx.lineTo(b[0] - 6 * Math.cos(ang + 0.42), b[1] - 6 * Math.sin(ang + 0.42));
        ctx.closePath(); ctx.fill();
      }

      for (var j = 0; j < p.nodes.length; j++) {
        var nd = p.nodes[j];
        nd.hot = Math.max(0, nd.hot - dt * 0.8);
        var dx = nd.x - pointer.x, dy = nd.y - pointer.y;
        var near = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) / 180);
        drawNode(nd, nd.hot > 0.02
          ? 'rgba(' + BRASS + ',' + Math.min(1, 0.35 + nd.hot * 0.65) + ')'
          : 'rgba(' + INK + ',' + (0.30 + near * 0.45) + ')');
      }
    }

    // tokens with a short tail; at a gateway a token takes one of the two paths
    for (var t = 0; t < tokens.length; t++) {
      var tk = tokens[t];
      tk.d += tk.v * dt;
      if (tk.d > tk.path.len + 60) {
        tk.path = tk.proc.paths[Math.floor(Math.random() * tk.proc.paths.length)];
        tk.d = -rand(30, 220);
      }
      if (tk.d < 0 || tk.d > tk.path.len) continue;
      var pos = pointAt(tk.path, tk.d), nodes = tk.proc.nodes;
      for (var m = 0; m < nodes.length; m++) {
        if (Math.abs(nodes[m].x - pos[0]) < 6 && Math.abs(nodes[m].y - pos[1]) < 6) nodes[m].hot = 1;
      }
      var TAIL = 60, STEPS = 10, prev = pointAt(tk.path, tk.d - TAIL);
      ctx.lineWidth = 1.2;
      for (var q = 1; q <= STEPS; q++) {
        var pt = pointAt(tk.path, tk.d - TAIL + (TAIL * q) / STEPS);
        ctx.strokeStyle = 'rgba(' + BRASS + ',' + (0.55 * q / STEPS) + ')';
        ctx.beginPath(); ctx.moveTo(prev[0], prev[1]); ctx.lineTo(pt[0], pt[1]); ctx.stroke();
        prev = pt;
      }
      ctx.fillStyle = 'rgba(' + BRASS + ',0.95)';
      ctx.beginPath(); ctx.arc(pos[0], pos[1], 2.6, 0, Math.PI * 2); ctx.fill();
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
  var resizeTimer = 0;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () { build(); start(); }, 160);
  });
  window.addEventListener('pointermove', function (e) { pointer.x = e.clientX; pointer.y = e.clientY; }, { passive: true });
  window.addEventListener('scroll', function () { if (reduce.matches) draw(0); }, { passive: true });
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
