/* Portfolio behaviour: a living network behind the page that fires and grows new links, cards that carry
   you into a page and back, cards that open into a sheet, folds that open in place, diagrams that open
   over the page to zoom and drag.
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
     1. Background: a living network. Many small bright points, each
        joined to its nearest neighbours by fine straight lines; the
        points cover the whole page, denser in some places, and a
        short line is brighter than a long one. Behind them two finer,
        dimmer nets further away drift slowly for depth, the deepest least.
        A point that fires sends a signal down some of its lines; a
        signal that arrives fires the next point, weaker each time.
        Learning: now and then a point grows a new line towards a
        neighbour; when it arrives the two link and flash. The oldest new
        links fade, so the net keeps changing without filling up.
        The page opens with every point in place but few lines between
        them, as a grown brain has its neurons and goes on making
        connections. The other lines are drawn one by one over the first
        minute, each reaching from one point to its neighbour.
        The pointer is part of it: points near it lean towards it,
        passing close fires them, moving through the net makes points
        grow towards it, pressing fires every point in reach and starts
        new growth there, and dragging pulls the net along.
     ------------------------------------------------------------------ */
  // deep blue page; the net is honey amber, and what fires, travels or grows is a brighter, paler amber
  var INK = '240,166,36', BRASS = '255,206,110', PAPER = 'rgb(6,18,43)';
  var SPRING = 70, DAMP = 9, MAX_SIGNALS = 12, MAX_GROWTHS = 2, MAX_GROWN = 14;
  var RIBBON = 8;                                    // samples along one growing line
  var LINE_A = [0.46, 0.32, 0.19];                   // line strength: short, middling, long
  var canvas = document.createElement('canvas');
  canvas.id = 'bg-flow';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.insertBefore(canvas, document.body.firstChild);
  var ctx = canvas.getContext('2d');
  var far = document.createElement('canvas'), deep = document.createElement('canvas'), FAR_PAD = 40;
  var farDots = document.createElement('canvas'), farLines = document.createElement('canvas');
  var deepDots = document.createElement('canvas'), deepLines = document.createElement('canvas'), composedAt = -1;
  var W = 0, H = 0, SIZE = 100, cells = [], fibres = [], signals = [], growths = [], raf = 0, last = 0, clock = 0;
  var nextSpark = 1, nextGrowth = 2;
  var waiting = [], sprouts = [], total = 0, nextBirth = 0, birthGap = 0.15;   // the points are all there; the lines fill in
  var pointer = { x: -9999, y: -9999, down: false, grab: 0, travel: 0 };
  var pullOut = { x: 0, y: 0 };
  var RX = new Float32Array(RIBBON + 1), RY = new Float32Array(RIBBON + 1);
  var P1 = { x: 0, y: 0 }, P2 = { x: 0, y: 0 };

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

  // a line between two points; dim says how long it is against the usual spacing (0 short, 2 long)
  function makeFibre(a, b, grown, scale) {
    var dx = b.hx - a.hx, dy = b.hy - a.hy, d = Math.sqrt(dx * dx + dy * dy) / scale;
    return { a: a, b: b, dim: d < 0.6 ? 0 : d < 1.05 ? 1 : 2, grown: grown, born: clock, dying: 0 };
  }
  function along(fb, u, out) {
    out.x = fb.a.x + (fb.b.x - fb.a.x) * u;
    out.y = fb.a.y + (fb.b.y - fb.a.y) * u;
  }
  // add a fibre's outline to the current path: wide near each body, fine in the middle
  function ribbon(g, fb, upto, wEnd, wMid) {
    var n = Math.max(3, Math.ceil(RIBBON * upto)), i;
    for (i = 0; i <= n; i++) { along(fb, upto * i / n, P1); RX[i] = P1.x; RY[i] = P1.y; }
    var lx = [], ly = [];
    for (i = 0; i <= n; i++) {
      var i0 = Math.max(0, i - 1), i1 = Math.min(n, i + 1);
      var tx = RX[i1] - RX[i0], ty = RY[i1] - RY[i0], tl = Math.sqrt(tx * tx + ty * ty) || 1;
      var u = upto * i / n, e = Math.min(u, 1 - u), k = Math.max(0, 1 - e / 0.22);
      var hw = (wMid + (wEnd - wMid) * k * k) / 2;
      var nx = -ty / tl * hw, ny = tx / tl * hw;
      if (i === 0) g.moveTo(RX[i] + nx, RY[i] + ny); else g.lineTo(RX[i] + nx, RY[i] + ny);
      lx.push(RX[i] - nx); ly.push(RY[i] - ny);
    }
    for (i = n; i >= 0; i--) g.lineTo(lx[i], ly[i]);
    g.closePath();
  }
  function link(fb, list) { (list || fibres).push(fb); fb.a.fibres.push(fb); fb.b.fibres.push(fb); }

  // scatter points: first a loose grid over the whole area, so every corner has its share; then the rest
  // gather round centres, one in each sixth of the area, so the net is denser in places but empty nowhere
  function scatter(n, w, h, make) {
    var out = [], hubs = [], i, x, y;
    var base = Math.round(n * 0.55), size = Math.sqrt(w * h / base);
    var cols = Math.max(2, Math.round(w / size)), rows = Math.max(2, Math.round(h / size)), cw = w / cols, ch = h / rows;
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) out.push(make((c + 0.5 + rand(-0.48, 0.48)) * cw, (r + 0.5 + rand(-0.48, 0.48)) * ch));
    }
    var hc = w >= h ? 3 : 2, hr = w >= h ? 2 : 3;
    for (r = 0; r < hr; r++) {
      for (c = 0; c < hc; c++) hubs.push({ x: (c + rand(0.2, 0.8)) * w / hc, y: (r + rand(0.2, 0.8)) * h / hr, r: rand(0.1, 0.2) * Math.max(w, h) });
    }
    var gap = Math.sqrt(w * h / n) * 0.3, tries = n * 30;
    while (out.length < n && tries-- > 0) {
      var hb = hubs[Math.floor(Math.random() * hubs.length)], ang = rand(0, 6.2832), rr = hb.r * (Math.random() + Math.random()) / 2;
      x = hb.x + Math.cos(ang) * rr * 1.2; y = hb.y + Math.sin(ang) * rr * 0.85;
      if (x < 0 || y < 0 || x > w || y > h) continue;
      var clear = true;
      for (i = 0; i < out.length && clear; i++) {
        var dx = out[i].hx - x, dy = out[i].hy - y;
        if (dx * dx + dy * dy < gap * gap) clear = false;
      }
      if (clear) out.push(make(x, y));
    }
    return out;
  }
  // join every point to its nearest few, the way a mesh is: short lines inside a cluster, long ones between
  function connect(nodes, scale, list) {
    for (var i = 0; i < nodes.length; i++) {
      var near = [];
      for (var j = 0; j < nodes.length; j++) {
        if (j === i) continue;
        var dx = nodes[j].hx - nodes[i].hx, dy = nodes[j].hy - nodes[i].hy;
        near.push({ n: nodes[j], d: Math.sqrt(dx * dx + dy * dy) });
      }
      near.sort(function (p, q) { return p.d - q.d; });
      var take = 3 + Math.floor(Math.random() * 3);
      for (var k = 0; k < take && k < near.length; k++) {
        if (near[k].d > scale * (k === 0 ? 2.6 : 1.7)) break;
        if (!joined(nodes[i], near[k].n)) link(makeFibre(nodes[i], near[k].n, false, scale), list);
      }
    }
  }

  // a layer further away, drawn once: smaller points and fainter lines the further back it sits.
  // Points and lines go on separate sheets, so the lines can come in as the net makes its connections.
  function buildLayer(cv, cvLines, n, rMin, rMax, lineA, lineW, dotA) {
    var g = cv.getContext('2d'), gl = cvLines.getContext('2d'), links = [], i;
    cv.width = cvLines.width = W + FAR_PAD * 2; cv.height = cvLines.height = H + FAR_PAD * 2;
    var pts = scatter(n, cv.width, cv.height, function (x, y) { return { x: x, y: y, hx: x, hy: y, r: rand(rMin, rMax), fibres: [] }; });
    connect(pts, Math.sqrt(cv.width * cv.height / n), links);
    gl.lineWidth = lineW;
    gl.strokeStyle = 'rgba(' + INK + ',' + lineA + ')';
    gl.beginPath();
    for (i = 0; i < links.length; i++) { gl.moveTo(links[i].a.x, links[i].a.y); gl.lineTo(links[i].b.x, links[i].b.y); }
    gl.stroke();
    g.fillStyle = 'rgba(' + INK + ',' + dotA + ')';
    g.beginPath();
    for (i = 0; i < pts.length; i++) { g.moveTo(pts[i].x + pts[i].r, pts[i].y); g.arc(pts[i].x, pts[i].y, pts[i].r, 0, Math.PI * 2); }
    g.fill();
  }

  // put a distant layer together: its points in full, its lines as strong as the net is connected so far.
  // Done only when that has changed, so a frame still draws just two sheets.
  function compose() {
    var k = total ? 1 - (waiting.length + sprouts.length) / total : 1, pairs = [[far, farDots, farLines], [deep, deepDots, deepLines]];
    composedAt = k;
    for (var i = 0; i < pairs.length; i++) {
      var cv = pairs[i][0], g = cv.getContext('2d');
      cv.width = pairs[i][1].width; cv.height = pairs[i][1].height;
      g.drawImage(pairs[i][1], 0, 0);
      g.globalAlpha = 0.25 + 0.75 * k;
      g.drawImage(pairs[i][2], 0, 0);
    }
  }

  function unlink(fb) {
    fibres.splice(fibres.indexOf(fb), 1);
    fb.a.fibres.splice(fb.a.fibres.indexOf(fb), 1);
    fb.b.fibres.splice(fb.b.fibres.indexOf(fb), 1);
    for (var s = signals.length - 1; s >= 0; s--) if (signals[s].fb === fb) signals.splice(s, 1);
  }
  function joined(a, b) {
    for (var i = 0; i < a.fibres.length; i++) if (a.fibres[i].a === b || a.fibres[i].b === b) return true;
    for (i = 0; i < growths.length; i++) {
      var g = growths[i].fb;
      if ((g.a === a && g.b === b) || (g.a === b && g.b === a)) return true;
    }
    for (i = 0; i < sprouts.length; i++) {
      g = sprouts[i].fb;
      if ((g.a === a && g.b === b) || (g.a === b && g.b === a)) return true;
    }
    return false;
  }

  function build() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // how far the net had grown before this rebuild (a resize must not start it over)
    var grownSoFar = reduce.matches ? 1 : total ? 1 - (waiting.length + sprouts.length) / total : 0;
    cells = []; fibres = []; signals = []; growths = []; waiting = []; sprouts = [];

    // many small points, a few larger ones: all of them are there from the start
    var want = Math.max(38, Math.min(190, Math.round(W * H / 7500)));
    SIZE = Math.sqrt(W * H / want);
    cells = scatter(want, W, H, function (x, y) {
      return { hx: x, hy: y, x: x, y: y, vx: 0, vy: 0, r: Math.random() < 0.14 ? rand(3, 4.2) : rand(1.5, 2.6), hot: 0, rest: 0, fibres: [],
        ph: rand(0, 6.28), f1: rand(0.25, 0.6), f2: rand(0.25, 0.6) };
    });
    var links = [], i;
    // depth: a net in the middle distance, and a deeper one of many tiny points behind it
    buildLayer(farDots, farLines, Math.round(want * 0.9), 0.8, 1.5, 0.15, 0.6, 0.36);
    buildLayer(deepDots, deepLines, Math.round(want * 1.7), 0.4, 0.9, 0.07, 0.5, 0.24);
    connect(cells, SIZE, links);
    total = links.length;

    // the page opens with few lines; the others wait their turn, in no particular order
    var keep = Math.max(0.25, grownSoFar);
    for (i = 0; i < links.length; i++) {
      var fb = links[i];
      if (Math.random() < keep) { fibres.push(fb); continue; }
      fb.a.fibres.splice(fb.a.fibres.indexOf(fb), 1);
      fb.b.fibres.splice(fb.b.fibres.indexOf(fb), 1);
      waiting.push(fb);
    }
    for (i = waiting.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), sw = waiting[i]; waiting[i] = waiting[j]; waiting[j] = sw; }
    birthGap = waiting.length ? 50 / waiting.length : 1;
    nextBirth = 1.5;
    compose();
    for (var s = 0; s < 3; s++) fire(cells[Math.floor(Math.random() * cells.length)], 1, null);
  }

  // a new connection: one point lights up and starts a line towards its neighbour
  function birth() {
    var fb = waiting.pop(), from = Math.random() < 0.5 ? fb.a : fb.b;
    from.hot = Math.max(from.hot, 0.35);
    sprouts.push({ fb: fb, from: from, t: 0 });
  }

  // a neuron fires: it lights, rests for a moment, and passes the signal on, weaker, down some of its other fibres
  function fire(cell, energy, via) {
    if (cell.rest > 0) return;
    cell.hot = 1; cell.rest = 1.1;
    for (var i = 0; i < cell.fibres.length; i++) {
      var fb = cell.fibres[i];
      if (fb === via || fb.dying || signals.length >= MAX_SIGNALS) continue;
      if (Math.random() < Math.min(0.5, energy * 0.22)) {
        var dx = fb.b.hx - fb.a.hx, dy = fb.b.hy - fb.a.hy;
        signals.push({ fb: fb, from: cell, t: 0, v: rand(95, 150) / (Math.sqrt(dx * dx + dy * dy) || 1), energy: energy * 0.7 });
      }
    }
  }

  // learning: a neuron sends out a growth cone towards a neighbour it is not joined to yet
  function grow(from, to) {
    if (!from || !to || from === to || growths.length >= MAX_GROWTHS || joined(from, to)) return false;
    var dx = to.hx - from.hx, dy = to.hy - from.hy;
    var nf = makeFibre(from, to, true, SIZE);
    nf.flash = 8;
    growths.push({ fb: nf, t: 0, v: rand(35, 50) / (Math.sqrt(dx * dx + dy * dy) || 1) });
    from.hot = Math.max(from.hot, 0.6);
    return true;
  }
  function candidates(from, nearX, nearY) {
    var list = [];
    for (var i = 0; i < cells.length; i++) {
      var c = cells[i];
      if (c === from) continue;
      var dx = c.hx - from.hx, dy = c.hy - from.hy, d = Math.sqrt(dx * dx + dy * dy);
      if (d > SIZE * 1.9 || joined(from, c)) continue;
      var px = c.x - nearX, py = c.y - nearY;
      list.push({ c: c, score: nearX === undefined ? Math.random() : px * px + py * py });
    }
    list.sort(function (p, q) { return p.score - q.score; });
    return list.length ? list[0].c : null;
  }
  function nearestCell(x, y) {
    var best = null, bd = Infinity;
    for (var i = 0; i < cells.length; i++) {
      var dx = cells[i].x - x, dy = cells[i].y - y, d = dx * dx + dy * dy;
      if (d < bd) { bd = d; best = cells[i]; }
    }
    return best;
  }
  function growNear(x, y) {
    var from = nearestCell(x, y);
    if (from) grow(from, candidates(from, x, y));
  }

  function step(dt) {
    clock += dt;
    pointer.grab += ((pointer.down ? 1 : 0) - pointer.grab) * Math.min(1, dt * 8);
    var live = pointer.x > -999, i;
    for (i = 0; i < cells.length; i++) {
      var c = cells[i];
      // a slow drift around the resting place, plus the pointer's pull, followed on a spring
      var tx = c.hx + Math.sin(clock * c.f1 + c.ph) * 3, ty = c.hy + Math.cos(clock * c.f2 + c.ph) * 3;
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

    // growth cones creep on; one that arrives becomes a fibre and both ends flash
    for (var g = growths.length - 1; g >= 0; g--) {
      var gr = growths[g];
      gr.t += gr.v * dt;
      if (gr.t < 1) continue;
      growths.splice(g, 1);
      gr.fb.born = clock;
      link(gr.fb);
      gr.fb.b.rest = 0;
      gr.fb.a.hot = 1;
      fire(gr.fb.b, 1.1, null);
    }
    // the net keeps only so many new links: the oldest fade away
    var grown = 0, oldest = null;
    for (i = fibres.length - 1; i >= 0; i--) {
      var fb = fibres[i];
      if (fb.dying) {
        fb.dying += dt * 0.5;
        if (fb.dying >= 1) unlink(fb);
        continue;
      }
      if (!fb.grown) continue;
      grown++;
      if (!oldest || fb.born < oldest.born) oldest = fb;
    }
    if (grown > MAX_GROWN && oldest) oldest.dying = 0.001;

    nextBirth -= dt;
    if (nextBirth <= 0 && waiting.length) { nextBirth = birthGap * rand(0.5, 1.5); birth(); }
    for (i = sprouts.length - 1; i >= 0; i--) {
      var sp = sprouts[i];
      sp.t += dt / 0.9;
      if (sp.t < 1) continue;
      sprouts.splice(i, 1);
      sp.fb.born = clock; sp.fb.flash = 1.5;
      link(sp.fb);
    }
    if (total && 1 - (waiting.length + sprouts.length) / total - composedAt > 0.05 || (!waiting.length && !sprouts.length && composedAt < 1)) compose();

    nextSpark -= dt;
    if (nextSpark <= 0 && cells.length) {         // the net is never quite silent
      nextSpark = rand(3.5, 7);
      fire(cells[Math.floor(Math.random() * cells.length)], 1, null);
    }
    nextGrowth -= dt;
    if (nextGrowth <= 0 && cells.length) {        // and it keeps learning on its own
      nextGrowth = rand(9, 15);
      var from = cells[Math.floor(Math.random() * cells.length)];
      grow(from, candidates(from));
    }
    if (live && pointer.travel > 900) {           // moving through the net teaches it
      pointer.travel = 0;
      growNear(pointer.x, pointer.y);
    }
  }

  function draw(dt) {
    ctx.clearRect(0, 0, W, H);
    if (dt > 0) step(dt);
    var live = dt > 0 && pointer.x > -999;
    var i, c, fb;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';

    // the layers behind drift slowly, and a little against the pointer; the deeper one moves less
    var ox = Math.sin(clock * 0.07) * 16, oy = Math.cos(clock * 0.05) * 12;
    if (live) { ox -= (pointer.x - W / 2) * 0.02; oy -= (pointer.y - H / 2) * 0.02; }
    ctx.drawImage(deep, -FAR_PAD + ox * 0.4, -FAR_PAD + oy * 0.4);
    ctx.drawImage(far, -FAR_PAD + ox, -FAR_PAD + oy);

    // lines: settled ones in three strokes, the shorter the brighter; new or fading ones on their own
    ctx.lineWidth = 0.8;
    for (var bk = 0; bk < 3; bk++) {
      ctx.strokeStyle = 'rgba(' + INK + ',' + LINE_A[bk] + ')';
      ctx.beginPath();
      for (i = 0; i < fibres.length; i++) {
        fb = fibres[i];
        if (fb.dim !== bk || fb.dying || (fb.flash && clock - fb.born < fb.flash)) continue;
        ctx.moveTo(fb.a.x, fb.a.y); ctx.lineTo(fb.b.x, fb.b.y);
      }
      ctx.stroke();
    }
    for (i = 0; i < fibres.length; i++) {
      fb = fibres[i];
      var fresh = fb.flash && !fb.dying ? Math.max(0, 1 - (clock - fb.born) / fb.flash) : 0;
      if (!fb.dying && !fresh) continue;
      ctx.strokeStyle = fb.dying ? 'rgba(' + INK + ',' + LINE_A[fb.dim] * (1 - fb.dying) + ')' : 'rgba(' + BRASS + ',' + (LINE_A[fb.dim] + fresh * 0.5) + ')';
      ctx.lineWidth = 0.8 + fresh * 0.7;
      ctx.beginPath(); ctx.moveTo(fb.a.x, fb.a.y); ctx.lineTo(fb.b.x, fb.b.y); ctx.stroke();
    }

    // connections being made
    ctx.lineWidth = 1.1;
    ctx.strokeStyle = 'rgba(' + BRASS + ',0.45)';
    ctx.beginPath();
    for (i = 0; i < sprouts.length; i++) {
      var sp = sprouts[i], to = sp.fb.a === sp.from ? sp.fb.b : sp.fb.a;
      ctx.moveTo(sp.from.x, sp.from.y);
      ctx.lineTo(sp.from.x + (to.x - sp.from.x) * sp.t, sp.from.y + (to.y - sp.from.y) * sp.t);
    }
    ctx.stroke();

    // growth cones: the new projection so far, and a feeling tip at its end
    for (i = 0; i < growths.length; i++) {
      var gr = growths[i];
      ctx.fillStyle = 'rgba(' + BRASS + ',0.75)';
      ctx.beginPath(); ribbon(ctx, gr.fb, gr.t, 1.8, 1); ctx.fill();
      along(gr.fb, gr.t, P2);
      along(gr.fb, Math.max(0, gr.t - 0.03), P1);
      var dir = Math.atan2(P2.y - P1.y, P2.x - P1.x);
      ctx.lineWidth = 0.8;
      ctx.strokeStyle = 'rgba(' + BRASS + ',0.8)';
      ctx.beginPath();
      for (var f = -1; f <= 1; f++) {
        var fa = dir + f * 0.75 + Math.sin(clock * 7 + f * 2 + i) * 0.3, fl = 5 + 2 * Math.sin(clock * 5 + f + i);
        ctx.moveTo(P2.x, P2.y);
        ctx.quadraticCurveTo(P2.x + Math.cos(fa - 0.3) * fl * 0.6, P2.y + Math.sin(fa - 0.3) * fl * 0.6, P2.x + Math.cos(fa) * fl, P2.y + Math.sin(fa) * fl);
      }
      ctx.stroke();
      ctx.fillStyle = 'rgba(' + BRASS + ',0.18)';
      ctx.beginPath(); ctx.arc(P2.x, P2.y, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(' + BRASS + ',0.95)';
      ctx.beginPath(); ctx.arc(P2.x, P2.y, 2.2, 0, Math.PI * 2); ctx.fill();
    }

    // lines from the pointer to the neurons in reach
    var linked = false;
    ctx.lineWidth = 1;
    if (live) {
      var reach = 140 + 80 * pointer.grab;
      for (i = 0; i < cells.length; i++) {
        c = cells[i];
        var cd = Math.sqrt((c.x - pointer.x) * (c.x - pointer.x) + (c.y - pointer.y) * (c.y - pointer.y));
        if (cd >= reach) continue;
        linked = true;
        ctx.strokeStyle = 'rgba(' + BRASS + ',' + ((0.12 + 0.3 * pointer.grab) * (1 - cd / reach) + 0.04) + ')';
        ctx.beginPath(); ctx.moveTo(pointer.x, pointer.y); ctx.lineTo(c.x, c.y); ctx.stroke();
      }
    }

    // signals: a bright head with a fading tail, running along the fibre
    ctx.lineWidth = 1.4;
    for (i = 0; i < signals.length; i++) {
      var sg = signals[i], back = sg.from === sg.fb.b, TAIL = 0.22, STEPS = 7;
      var u0 = Math.max(0, sg.t - TAIL);
      along(sg.fb, back ? 1 - u0 : u0, P1);
      for (var s = 1; s <= STEPS; s++) {
        var u = u0 + (sg.t - u0) * s / STEPS;
        along(sg.fb, back ? 1 - u : u, P2);
        ctx.strokeStyle = 'rgba(' + BRASS + ',' + (0.75 * s / STEPS) + ')';
        ctx.beginPath(); ctx.moveTo(P1.x, P1.y); ctx.lineTo(P2.x, P2.y); ctx.stroke();
        P1.x = P2.x; P1.y = P2.y;
      }
      ctx.fillStyle = 'rgba(' + BRASS + ',0.95)';
      ctx.beginPath(); ctx.arc(P2.x, P2.y, 2.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.lineWidth = 1;

    // cell bodies: the brightest part of a neuron; one that has just fired turns brass, with a soft halo and a ring
    for (i = 0; i < cells.length; i++) {
      c = cells[i];
      var dx = c.x - pointer.x, dy = c.y - pointer.y;
      var near = live ? Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) / 190) : 0;
      if (c.hot > 0.02) {
        ctx.fillStyle = 'rgba(' + BRASS + ',' + (0.12 * c.hot) + ')';
        ctx.beginPath(); ctx.arc(c.x, c.y, c.r + 10 * c.hot, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(' + BRASS + ',' + (c.hot * 0.45) + ')';
        ctx.beginPath(); ctx.arc(c.x, c.y, c.r + (1 - c.hot) * 16, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.fillStyle = PAPER;
      ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = c.hot > 0.02
        ? 'rgba(' + BRASS + ',' + Math.min(1, 0.5 + c.hot) + ')'
        : 'rgba(' + INK + ',' + (0.95 + near * 0.05) + ')';
      ctx.fill();
      if (near > 0.05) {
        ctx.strokeStyle = 'rgba(' + BRASS + ',' + Math.min(1, 0.3 + near * 0.5) + ')';
        ctx.stroke();
      }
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
  function away() { pointer.x = -9999; pointer.y = -9999; pointer.down = false; pointer.travel = 0; }
  // pressing fires every neuron in reach at once, and sets new growth going there
  function burst() {
    for (var i = 0; i < cells.length; i++) {
      var dx = cells[i].x - pointer.x, dy = cells[i].y - pointer.y;
      if (dx * dx + dy * dy < 150 * 150) { cells[i].rest = 0; fire(cells[i], 1.2, null); }
    }
    growNear(pointer.x, pointer.y);
  }
  var resizeTimer = 0;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () { build(); start(); }, 160);
  });
  window.addEventListener('pointermove', function (e) {
    if (pointer.x > -999) pointer.travel += Math.abs(e.clientX - pointer.x) + Math.abs(e.clientY - pointer.y);
    pointer.x = e.clientX; pointer.y = e.clientY;
  }, { passive: true });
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

  // The name in the header goes to the first page (the theme only links the logo, which is hidden).
  function linkName() {
    var name = document.querySelector('.md-header__title .md-header__topic .md-ellipsis');
    var logo = document.querySelector('.md-header a.md-logo');
    if (!name || !logo) return;
    var a = name.querySelector('a.md-header__home');
    if (!a) {
      a = document.createElement('a');
      a.className = 'md-header__home';
      a.textContent = name.textContent.trim();
      name.textContent = '';
      name.appendChild(a);
    }
    a.href = logo.href;
  }

  // The lines of "Table of contents" come in one after another, with the page (order read by the stylesheet).
  function orderToc() {
    var lines = document.querySelectorAll('.md-sidebar--secondary .md-nav--secondary .md-nav__list .md-nav__link');
    for (var i = 0; i < lines.length; i++) lines[i].style.setProperty('--i', i);
  }

  // Phone: a table wider than the screen reads as one block per row, each cell under its column's name
  // The names
  // come from the header row; the layout itself is in portfolio.css, under 600 px.
  function labelTables() {
    var tables = document.querySelectorAll('.md-content table');
    for (var t = 0; t < tables.length; t++) {
      var table = tables[t], heads = table.querySelectorAll('thead th');
      if (!heads.length || (table.querySelector('img.ex') && !table.closest('.stackpics'))) continue;   // a table of pictures keeps its columns, unless it sits in .stackpics
      var names = [];
      for (var h = 0; h < heads.length; h++) names.push(heads[h].textContent.replace(/\s+/g, ' ').trim());
      if (table.classList.contains('matrix')) continue;
      table.setAttribute('data-stack', '');
      var rows = table.querySelectorAll('tbody tr');
      for (var r = 0; r < rows.length; r++) {
        var cells = rows[r].children;
        if (cells.length !== names.length) continue;                 // a group row or a merged cell
        for (var c = 0; c < cells.length; c++) {
          cells[c].setAttribute('data-label', names[c]);
          if (!cells[c].textContent.trim() && !cells[c].querySelector('img, svg')) cells[c].setAttribute('data-empty', '');
        }
      }
    }
  }
  // ---------- Game page: one person per tab, that person's skills as short silent clips ----------
  // <div class="moves" data-src="data.json" data-clips="folder/" data-faces="sheet.png">: nothing is fetched until it comes near the screen,
  // and then only the clip that is shown. data: [{ id, name, job, moves: [[file, name, what it does, the custom], ...] }]
  function setUpMoves() {
    document.querySelectorAll('.md-content .moves[data-src]').forEach(function (box) {
      if (box.dataset.ready) return;
      box.dataset.ready = '1';
      var clips = box.dataset.clips, near = false, wanted = '', people = [], who = 0, kept = [];
      var tabs = document.createElement('div'), pane = document.createElement('div');
      tabs.className = 'moves__who'; tabs.setAttribute('role', 'tablist'); tabs.setAttribute('aria-label', 'People');
      pane.className = 'moves__pane'; pane.id = 'moves-pane'; pane.setAttribute('role', 'tabpanel');
      pane.innerHTML = '<div class="moves__stage"></div><div class="moves__side"><p class="moves__job"></p><div class="moves__list"></div><div class="moves__say" aria-live="polite"></div></div>';
      var stage = pane.querySelector('.moves__stage'), job = pane.querySelector('.moves__job'), list = pane.querySelector('.moves__list'), say = pane.querySelector('.moves__say');

      // the new clip lies over the old one until it can be shown, so the picture never goes black in between
      function show(file, label) {
        if (!near || (wanted === file && stage.children.length)) return;                 // the same button twice: the clip is there or on its way
        wanted = file;
        var v = document.createElement('video');
        v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.controls = reduce.matches;
        v.setAttribute('aria-label', label); v.width = 640; v.height = 360;
        v.addEventListener('loadeddata', function () {
          if (wanted !== file || !v.isConnected) { v.remove(); return; }
          [].slice.call(stage.children).forEach(function (o) { if (o !== v) o.remove(); });
          v.classList.add('is-on');
          if (!reduce.matches) { var p = v.play(); if (p && p.catch) p.catch(function () { v.controls = true; }); }
        });
        v.src = clips + file + '.mp4';
        stage.appendChild(v);
      }
      function pick(m) {
        var one = people[who], mv = one.moves[m];
        kept[who] = m;
        [].forEach.call(list.children, function (b, i) { b.setAttribute('aria-pressed', i === m ? 'true' : 'false'); });
        say.innerHTML = '<p></p><p class="moves__tale"></p>';
        say.children[0].textContent = mv[2]; say.children[1].textContent = mv[3] || '';
        show(mv[0], one.name + ': ' + mv[1]);
      }
      function open(n, focus) {
        who = n;
        [].forEach.call(tabs.children, function (b, i) { b.setAttribute('aria-selected', i === n ? 'true' : 'false'); b.tabIndex = i === n ? 0 : -1; });
        if (focus) tabs.children[n].focus();
        pane.setAttribute('aria-labelledby', 'moves-' + people[n].id);
        job.innerHTML = '<b></b> <span></span>'; job.children[0].textContent = people[n].name; job.children[1].textContent = people[n].job;
        list.textContent = '';
        people[n].moves.forEach(function (mv, i) {
          var b = document.createElement('button');
          b.type = 'button'; b.textContent = mv[1];
          b.addEventListener('click', function () { pick(i); });
          list.appendChild(b);
        });
        pick(kept[n] || 0);
      }
      tabs.addEventListener('keydown', function (e) {
        var k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key], n = people.length;
        if (e.key === 'Home') open(0, true); else if (e.key === 'End') open(n - 1, true); else if (k) open((who + k + n) % n, true); else return;
        e.preventDefault();
      });

      function begin() {
        fetch(box.dataset.src).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (data) {
          people = data;
          people.forEach(function (p, i) {
            var b = document.createElement('button'), f = document.createElement('i');
            b.type = 'button'; b.id = 'moves-' + p.id; b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 'moves-pane');
            f.style.backgroundImage = 'url("' + box.dataset.faces + '")'; f.style.backgroundPosition = (100 * i / (people.length - 1)) + '% 0'; f.style.backgroundSize = (100 * people.length) + '% 100%';
            b.appendChild(f); b.appendChild(document.createTextNode(p.name));
            b.addEventListener('click', function () { open(i); });
            tabs.appendChild(b);
          });
          box.textContent = ''; box.classList.add('is-open'); box.appendChild(tabs); box.appendChild(pane);
          open(0);
        }).catch(function () { box.textContent = 'The clips could not be loaded.'; });
      }
      if (!window.IntersectionObserver) { near = true; begin(); return; }
      new IntersectionObserver(function (seen, me) { if (seen.some(function (s) { return s.isIntersecting; })) { me.disconnect(); near = true; begin(); } }, { rootMargin: '400px 0px' }).observe(box);
      // out of sight it rests
      new IntersectionObserver(function (seen) {
        var on = seen[seen.length - 1].isIntersecting, v = stage.querySelector('video.is-on');
        if (v && !reduce.matches) { if (on) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); }
      }).observe(stage);
    });
  }

  // ---------- Projects page: a search box, and cards or a short table ----------
  function fold(t) { return (t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase(); }
  function setUpFinder() {
    var strips = document.querySelectorAll('.md-content .strip');
    if (!strips.length || document.querySelector('.finder')) return;
    var items = [];
    strips.forEach(function (strip) {
      var group = (strip.querySelector('.strip__head h2') || {}).textContent || '';
      strip.querySelectorAll('a.card').forEach(function (card) {
        var t = card.querySelector('.card__title'), x = card.querySelector('.card__text');
        items.push({ card: card, strip: strip, href: card.getAttribute('href'), title: t ? t.textContent : '', text: x ? x.textContent : '', group: group });
      });
    });
    var bar = document.createElement('div');
    bar.className = 'finder';
    bar.innerHTML = '<input type="search" class="finder__q" placeholder="Search project(s)" aria-label="Search project(s)">' +
      '<div class="finder__view" role="group" aria-label="View"><button type="button" data-view="cards">Cards</button><button type="button" data-view="table">Table</button></div>' +
      '<span class="finder__none" hidden>No project matches.</span>';
    strips[0].parentNode.insertBefore(bar, strips[0]);
    var table = document.createElement('table'), body = document.createElement('tbody');
    table.innerHTML = '<thead><tr><th>Project</th><th>What it is about</th><th>Group</th></tr></thead>';
    table.setAttribute('data-stack', '');
    items.forEach(function (it) {
      var tr = document.createElement('tr'), a = document.createElement('a');
      a.href = it.href; a.textContent = it.title;
      var c1 = document.createElement('td'), c2 = document.createElement('td'), c3 = document.createElement('td');
      c1.appendChild(a); c2.textContent = it.text; c3.textContent = it.group;
      c1.setAttribute('data-label', 'Project'); c2.setAttribute('data-label', 'What it is about'); c3.setAttribute('data-label', 'Group');
      tr.appendChild(c1); tr.appendChild(c2); tr.appendChild(c3); body.appendChild(tr); it.row = tr;
      it.key = fold(it.title + ' ' + it.text + ' ' + it.group);
    });
    table.appendChild(body);
    var wrap = document.createElement('div');
    wrap.className = 'finder__table';
    wrap.appendChild(table);
    strips[strips.length - 1].parentNode.insertBefore(wrap, strips[strips.length - 1].nextSibling);
    var q = bar.querySelector('.finder__q'), none = bar.querySelector('.finder__none'), view;
    function show(v) {
      view = v === 'table' ? 'table' : 'cards';
      try { localStorage.setItem('projectsView', view); } catch (e) {}
      bar.querySelectorAll('[data-view]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-view') === view)); });
      wrap.hidden = view !== 'table';
      filter();
    }
    function filter() {
      var words = fold(q.value).split(/\s+/).filter(Boolean), hits = 0, seen = new Set();
      items.forEach(function (it) {
        var ok = words.every(function (w) { return it.key.indexOf(w) >= 0; });
        it.card.style.display = ok ? '' : 'none';
        it.row.style.display = ok ? '' : 'none';
        if (ok) { hits++; seen.add(it.strip); }
      });
      strips.forEach(function (s) { s.hidden = view === 'table' || !seen.has(s); });
      none.hidden = hits > 0;
    }
    q.addEventListener('input', filter);
    bar.querySelectorAll('[data-view]').forEach(function (b) { b.addEventListener('click', function () { show(b.getAttribute('data-view')); }); });
    var saved = 'cards';
    try { saved = localStorage.getItem('projectsView') || 'cards'; } catch (e) {}
    show(saved);
  }

  // A table with filter buttons above it: <div class="tfilter" data-cols="Area,Priority"> before a table.
  // One row of buttons per named column; a row shows when it matches every pick.
  function setUpTableFilters() {
    document.querySelectorAll('.md-content .tfilter[data-cols]').forEach(function (box) {
      if (box.dataset.ready) return;
      var next = box.nextElementSibling, table = next && (next.matches('table') ? next : next.querySelector('table'));
      if (!table) return;
      box.dataset.ready = '1';
      var heads = [].map.call(table.querySelectorAll('thead th'), function (th) { return th.textContent.trim(); });
      var rows = [].slice.call(table.querySelectorAll('tbody tr'));
      var picks = {}, count = document.createElement('span');
      count.className = 'tfilter__n';
      function apply() {
        var shown = 0;
        rows.forEach(function (r) {
          var ok = Object.keys(picks).every(function (c) { return picks[c] === null || r.children[c].textContent.trim() === picks[c]; });
          r.hidden = !ok; if (ok) shown++;
        });
        count.textContent = shown === rows.length ? 'All ' + rows.length + ' shown' : shown + ' of ' + rows.length + ' shown';
      }
      box.dataset.cols.split(',').forEach(function (name) {
        var c = heads.indexOf(name.trim()); if (c < 0) return;
        picks[c] = null;
        var seen = [];
        rows.forEach(function (r) { var v = r.children[c].textContent.trim(); if (seen.indexOf(v) < 0) seen.push(v); });
        var group = document.createElement('div');
        group.className = 'tfilter__group';
        group.setAttribute('role', 'group'); group.setAttribute('aria-label', name.trim());
        var label = document.createElement('span'); label.className = 'tfilter__label'; label.textContent = name.trim();
        group.appendChild(label);
        [null].concat(seen).forEach(function (v) {
          var b = document.createElement('button');
          b.type = 'button'; b.textContent = v === null ? 'All' : v;
          b.setAttribute('aria-pressed', String(v === null));
          b.addEventListener('click', function () {
            picks[c] = v;
            group.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
            apply();
          });
          group.appendChild(b);
        });
        box.appendChild(group);
      });
      box.appendChild(count);
      apply();
    });
  }

  /* Buttons to pages this reader has opened before are shown darker. The list of opened pages stays in this browser. */
  function seenPages() {
    var clean = function (path) { return path.replace(/index\.html$/, ''); };
    var seen = [];
    try { seen = JSON.parse(localStorage.getItem('seenPages')) || []; } catch (e) {}
    if (!Array.isArray(seen)) seen = [];
    var here = clean(location.pathname);
    if (seen.indexOf(here) < 0) {
      seen.push(here);
      try { localStorage.setItem('seenPages', JSON.stringify(seen)); } catch (e) {}
    }
    document.querySelectorAll('.others a, .links-row .btn:not(.btn--solid):not([download])').forEach(function (a) {
      a.classList.toggle('is-seen', a.origin === location.origin && seen.indexOf(clean(a.pathname)) >= 0);
    });
  }

  function arrive() {
    seenPages();
    settle();
    linkName();
    orderToc();
    labelTables();
    closeZoom();
    wrapFolds();
    setUpStrips();
    setUpFinder();
    setUpTableFilters();
    setUpMoves();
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

  // A link to a place on the same page scrolls there, so the reader sees where it went.
  // The target is measured on every frame: a fold that opens or a picture that loads on the way moves it.
  var glide = 0;
  function stopGlide() { if (glide) { cancelAnimationFrame(glide); glide = 0; } }
  ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (t) {
    window.addEventListener(t, stopGlide, { passive: true });      // the reader takes over
  });
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('.md-content a[href*="#"]') : null;
    if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || reduce.matches) return;
    if (a.pathname !== location.pathname || a.host !== location.host || a.hash.length < 2) return;
    var target;
    try { target = document.getElementById(decodeURIComponent(a.hash.slice(1))); } catch (err) { return; }
    if (!target || target.matches('input')) return;                // tab labels keep their own behaviour
    e.preventDefault();
    e.stopPropagation();
    stopGlide();
    var fold = target.closest('details.fold');
    if (fold) fold.open = true;
    var from = window.scrollY, start = 0;
    function goal() {
      var margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
      var max = root.scrollHeight - window.innerHeight;
      return Math.max(0, Math.min(max, target.getBoundingClientRect().top + window.scrollY - margin));
    }
    var time = Math.min(1400, 600 + Math.abs(goal() - from) * 0.25);
    function step(now) {
      if (!start) start = now;
      var p = Math.min(1, (now - start) / time);
      var eased = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      window.scrollTo(0, from + (goal() - from) * eased);
      if (p < 1) { glide = requestAnimationFrame(step); return; }
      glide = 0;
      // The address follows without a hashchange: Material answers that by loading the page again, which shuts open folds.
      if (location.hash !== a.hash) history.replaceState(history.state, '', a.hash);
      var mark = fold === target ? target.querySelector('summary') : target;
      mark.animate([{ backgroundColor: 'rgba(230, 163, 46, 0.28)' }, { backgroundColor: 'rgba(230, 163, 46, 0)' }], { duration: 1400, easing: 'ease-out' });
    }
    glide = requestAnimationFrame(step);
  }, true);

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

  /* ------------------------------------------------------------------
     5. Diagrams open in place. A link that wraps a picture of a diagram
        (href to .svg / .png / .jpg) opens it over the page instead of
        leaving it: zoom with the buttons, the wheel, a pinch or a double
        tap; drag to look around; Esc, Close or a click on the dark
        background closes it. Without JavaScript the link still opens
        the picture on its own.
     ------------------------------------------------------------------ */
  var IMAGE_LINK = /\.(svg|png|jpe?g|webp|gif)$/i;
  var zoom = null;

  function zoomLink(target) {
    var a = target.closest ? target.closest('.md-typeset a[href]') : null;
    if (!a || a.hasAttribute('download') || !IMAGE_LINK.test(a.pathname)) return null;
    return a.querySelector('img') ? a : null;
  }

  function openZoom(a) {
    closeZoom();
    closeSheet(true);
    var thumb = a.querySelector('img');
    var z = zoom = {
      link: a, scale: 1, fit: 1, x: 0, y: 0, w: 0, h: 0,
      pointers: {}, moved: false, pinch: null, lastTap: 0
    };
    z.el = document.createElement('div');
    z.el.className = 'zoom';
    z.el.setAttribute('role', 'dialog');
    z.el.setAttribute('aria-modal', 'true');
    z.el.setAttribute('aria-label', thumb.alt || 'Diagram');
    z.el.innerHTML =
      '<div class="zoom__bar"><span class="zoom__title"></span>' +
      '<span class="zoom__tools"><button type="button" data-z="out" aria-label="Zoom out">&minus;</button>' +
      '<span class="zoom__pct" aria-live="polite"></span>' +
      '<button type="button" data-z="in" aria-label="Zoom in">+</button>' +
      '<button type="button" data-z="fit">Fit</button>' +
      '<button type="button" data-z="close" class="zoom__close">Close</button></span></div>' +
      '<div class="zoom__stage"><img alt="" draggable="false"></div>' +
      '<p class="zoom__hint">Drag to move. Pinch, scroll or double-tap to zoom.</p>';
    z.el.querySelector('.zoom__title').textContent = thumb.alt || '';
    z.stage = z.el.querySelector('.zoom__stage');
    z.img = z.el.querySelector('.zoom__stage img');
    z.pct = z.el.querySelector('.zoom__pct');
    z.img.alt = thumb.alt || '';
    root.classList.add('zoom-open');
    document.body.appendChild(z.el);

    function ready() {
      if (zoom !== z) return;
      // an SVG without a drawn size reports 0: fall back to its box on the page
      z.w = z.img.naturalWidth || thumb.naturalWidth || thumb.getBoundingClientRect().width || 1000;
      z.h = z.img.naturalHeight || thumb.naturalHeight || thumb.getBoundingClientRect().height || 700;
      fitZoom();
      z.el.classList.add('is-ready');
    }
    z.img.addEventListener('load', ready);
    z.img.addEventListener('error', function () { if (zoom === z) { closeZoom(); location.href = a.href; } });
    z.img.src = a.href;
    if (z.img.complete && z.img.naturalWidth) ready();

    z.stage.addEventListener('pointerdown', zoomDown);
    z.stage.addEventListener('pointermove', zoomMove);
    z.stage.addEventListener('pointerup', zoomUp);
    z.stage.addEventListener('pointercancel', zoomUp);
    z.stage.addEventListener('wheel', zoomWheel, { passive: false });
    z.stage.addEventListener('dblclick', function (e) { zoomToggle(e.clientX, e.clientY); });
    z.el.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-z]');
      if (b) {
        var r = z.stage.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        var k = b.getAttribute('data-z');
        if (k === 'in') zoomBy(1.4, cx, cy);
        else if (k === 'out') zoomBy(1 / 1.4, cx, cy);
        else if (k === 'fit') fitZoom();
        else closeZoom();
        return;
      }
      // a click on the dark background, not on the picture and not the end of a drag, closes it
      if ((e.target === z.stage || e.target === z.el) && !z.moved) closeZoom();
    });
    if (!reduce.matches) z.el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'ease-out' });
    z.el.querySelector('.zoom__close').focus({ preventScroll: true });
  }

  function closeZoom() {
    if (!zoom) return;
    var z = zoom;
    zoom = null;
    root.classList.remove('zoom-open');
    z.el.remove();
    if (document.body.contains(z.link)) z.link.focus({ preventScroll: true });
  }

  function zoomLimits() {
    var z = zoom;
    return { min: Math.min(z.fit, 1) * 0.5, max: Math.max(4, z.fit * 4) };
  }

  function placeZoom() {
    var z = zoom;
    var r = z.stage.getBoundingClientRect(), w = z.w * z.scale, h = z.h * z.scale;
    // keep part of the picture on screen; centre it on an axis where it fits
    if (w <= r.width) z.x = (r.width - w) / 2;
    else z.x = Math.min(0, Math.max(r.width - w, z.x));
    if (h <= r.height) z.y = (r.height - h) / 2;
    else z.y = Math.min(0, Math.max(r.height - h, z.y));
    // size, not a scale transform, so an SVG redraws sharp at every zoom
    z.img.style.width = w + 'px';
    z.img.style.height = h + 'px';
    z.img.style.transform = 'translate(' + z.x + 'px,' + z.y + 'px)';
    z.pct.textContent = Math.round(z.scale * 100) + '%';
  }

  function fitZoom() {
    var z = zoom;
    if (!z || !z.w) return;
    var r = z.stage.getBoundingClientRect();
    z.fit = Math.min(r.width / z.w, r.height / z.h, 2);
    z.scale = z.fit;
    placeZoom();
  }

  // zoom about a point on the screen, so what is under the finger stays under it
  function zoomBy(f, cx, cy) {
    var z = zoom;
    if (!z || !z.w) return;
    var lim = zoomLimits(), next = Math.min(lim.max, Math.max(lim.min, z.scale * f));
    var r = z.stage.getBoundingClientRect(), px = cx - r.left, py = cy - r.top;
    z.x = px - (px - z.x) * next / z.scale;
    z.y = py - (py - z.y) * next / z.scale;
    z.scale = next;
    placeZoom();
  }

  function zoomToggle(cx, cy) {
    var z = zoom;
    if (!z) return;
    if (z.scale > z.fit * 1.2) fitZoom();
    else zoomBy(Math.max(2, 1 / z.fit) * z.fit / z.scale, cx, cy);
  }

  function zoomWheel(e) {
    e.preventDefault();
    zoomBy(Math.pow(1.0018, -e.deltaY * (e.deltaMode === 1 ? 16 : 1)), e.clientX, e.clientY);
  }

  function pinchInfo(z) {
    var ids = Object.keys(z.pointers);
    if (ids.length < 2) return null;
    var a = z.pointers[ids[0]], b = z.pointers[ids[1]];
    return { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  }

  function zoomDown(e) {
    var z = zoom;
    if (!z || (e.pointerType === 'mouse' && e.button !== 0)) return;
    try { z.stage.setPointerCapture(e.pointerId); } catch (err) { /* a pointer the browser no longer tracks */ }
    z.pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
    z.moved = false;
    z.start = { x: e.clientX, y: e.clientY };
    z.pinch = pinchInfo(z);
    if (e.pointerType !== 'mouse' && !z.pinch) {     // a double tap zooms, like a double click
      var now = Date.now();
      if (now - z.lastTap < 300) { zoomToggle(e.clientX, e.clientY); z.lastTap = 0; z.moved = true; }
      else z.lastTap = now;
    }
    z.stage.classList.add('is-dragging');
  }

  function zoomMove(e) {
    var z = zoom;
    if (!z || !z.pointers[e.pointerId]) return;
    var p = z.pointers[e.pointerId], dx = e.clientX - p.x, dy = e.clientY - p.y;
    p.x = e.clientX; p.y = e.clientY;
    if (Math.abs(e.clientX - z.start.x) + Math.abs(e.clientY - z.start.y) > 6) z.moved = true;
    var now = pinchInfo(z);
    if (now && z.pinch) {
      z.x += now.x - z.pinch.x; z.y += now.y - z.pinch.y;
      zoomBy(now.d / z.pinch.d, now.x, now.y);
      z.pinch = now;
      return;
    }
    z.x += dx; z.y += dy;
    placeZoom();
  }

  function zoomUp(e) {
    var z = zoom;
    if (!z) return;
    delete z.pointers[e.pointerId];
    z.pinch = pinchInfo(z);
    if (!Object.keys(z.pointers).length) z.stage.classList.remove('is-dragging');
  }

  // runs before Material's instant navigation and the page-change animation
  window.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = zoomLink(e.target);
    if (!a) return;
    e.preventDefault();
    e.stopPropagation();
    openZoom(a);
  }, true);

  document.addEventListener('keydown', function (e) {
    if (!zoom) return;
    var r = zoom.stage.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeZoom(); }
    else if (e.key === '+' || e.key === '=') zoomBy(1.4, cx, cy);
    else if (e.key === '-' || e.key === '_') zoomBy(1 / 1.4, cx, cy);
    else if (e.key === '0') fitZoom();
    else if (/^Arrow/.test(e.key)) {
      e.preventDefault();
      zoom.x += e.key === 'ArrowLeft' ? 80 : e.key === 'ArrowRight' ? -80 : 0;
      zoom.y += e.key === 'ArrowUp' ? 80 : e.key === 'ArrowDown' ? -80 : 0;
      placeZoom();
    } else if (e.key === 'Tab') {                // keep focus on the buttons while it is open
      var items = zoom.el.querySelectorAll('button');
      var first = items[0], lastItem = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastItem.focus(); }
      else if (!e.shiftKey && document.activeElement === lastItem) { e.preventDefault(); first.focus(); }
      else if (!zoom.el.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
    }
  }, true);

  window.addEventListener('resize', function () { if (zoom) fitZoom(); });
  window.addEventListener('popstate', closeZoom);

  /* ------------------------------------------------------------------ */
  /* ------------------------------------------------------------------
     Strips: a framed row of cards that slides sideways. Touch, the wheel
     and the scrollbar are the browser's own; this adds dragging with the
     mouse, two arrows, and the place where the reader left the row.
     ------------------------------------------------------------------ */
  var stripAt = {}, dragged = false;
  function setUpStrips() {
    document.querySelectorAll('.strip:not([data-ready])').forEach(function (strip, at) {
      strip.setAttribute('data-ready', '');
      var track = strip.querySelector('.strip__track'), key = location.pathname + '#' + at, drag = null;
      var nav = document.createElement('div');
      nav.className = 'strip__nav';
      nav.innerHTML = '<button type="button" aria-label="Previous projects">\u2190</button><button type="button" aria-label="Next projects">\u2192</button>';
      (strip.querySelector('.strip__head') || strip).appendChild(nav);
      var prev = nav.firstChild, next = nav.lastChild;
      function state() {
        if (!track.isConnected) return;
        var room = track.scrollWidth - track.clientWidth;
        nav.hidden = room < 4;
        strip.classList.toggle('can-drag', room >= 4);
        prev.disabled = track.scrollLeft < 4;
        next.disabled = track.scrollLeft > room - 4;
        stripAt[key] = track.scrollLeft;
      }
      function stepWidth() {
        var c = track.children;
        return c.length > 1 ? c[1].offsetLeft - c[0].offsetLeft : track.clientWidth;
      }
      function slide(to) { track.scrollTo({ left: to, behavior: reduce.matches ? 'auto' : 'smooth' }); }
      function by(dir) {
        var w = stepWidth(), n = Math.max(1, Math.floor(track.clientWidth / w));
        slide((Math.round(track.scrollLeft / w) + dir * n) * w);
      }
      prev.addEventListener('click', function () { by(-1); });
      next.addEventListener('click', function () { by(1); });
      track.addEventListener('scroll', state, { passive: true });
      track.addEventListener('dragstart', function (e) { e.preventDefault(); });
      track.addEventListener('pointerdown', function (e) {
        dragged = false;
        if (e.pointerType !== 'mouse' || e.button !== 0 || track.scrollWidth - track.clientWidth < 4) return;
        if (e.clientY > track.getBoundingClientRect().top + track.clientHeight) return;   // the scrollbar itself
        drag = { x: e.clientX, left: track.scrollLeft, last: e.clientX, t: e.timeStamp, v: 0 };
      });
      function move(e) {
        if (!track.isConnected) { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); return; }
        if (!drag) return;
        var dx = e.clientX - drag.x;
        if (!dragged && Math.abs(dx) < 6) return;                  // a small shake is still a click
        dragged = true;
        strip.classList.add('is-dragging');
        track.scrollLeft = drag.left - dx;
        var dt = e.timeStamp - drag.t;
        if (dt > 0) { drag.v = 0.6 * drag.v + 0.4 * (drag.last - e.clientX) / dt; drag.last = e.clientX; drag.t = e.timeStamp; }
      }
      function up(e) {
        if (!drag) return;
        var v = e.timeStamp - drag.t > 80 ? 0 : drag.v, w = stepWidth();
        drag = null;
        if (!dragged) return;
        strip.classList.remove('is-dragging');
        slide(Math.round((track.scrollLeft + v * 260) / w) * w);   // glide on a little, then rest on a card
        setTimeout(function () { dragged = false; }, 0);
      }
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
      window.addEventListener('pointercancel', up);
      window.addEventListener('resize', state);
      if (stripAt[key]) { track.style.scrollSnapType = 'none'; track.scrollLeft = stripAt[key]; track.style.scrollSnapType = ''; }
      state();
    });
  }
  window.addEventListener('click', function (e) {                  // letting go after a drag does not open a card
    if (dragged && e.target.closest && e.target.closest('.strip')) { e.preventDefault(); e.stopImmediatePropagation(); dragged = false; }
  }, true);

  if (window.document$ && typeof window.document$.subscribe === 'function') {
    window.document$.subscribe(arrive);
  } else if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', arrive);
  } else {
    arrive();
  }
})();
