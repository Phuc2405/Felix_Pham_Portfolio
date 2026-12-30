/* The sound of the river, made in the browser: a zither, a bamboo flute, a low drone, water, birds and, at the end, the sea.
   Nothing is played until the button is pressed. No recordings, no library. The page sets where on the river the reader is. */
(function () {
  'use strict';
  if (window.RiverMusic) return;
  // 5 notes to the octave: G A C D E. A number is a step of this scale, 0 is the G below middle C
  var STEP = [0, 2, 5, 7, 9], BEAT = 0.46;
  function hz(n) { var o = Math.floor(n / 5); return 196 * Math.pow(2, o + STEP[n - o * 5] / 12); }
  // phrases: [step, beats]; step null is a rest. Each ends at rest on G, C or D
  var CALL = [[[5, 2], [4, 1], [3, 1], [4, 4], [null, 2]], [[2, 1], [3, 1], [4, 2], [5, 2], [3, 4], [null, 2]], [[7, 2], [6, 1], [5, 1], [6, 2], [4, 4], [null, 2]], [[3, 1], [4, 1], [5, 3], [6, 1], [5, 4], [null, 2]], [[5, 1], [6, 1], [8, 2], [7, 1], [6, 1], [5, 4], [null, 2]]];
  var REPLY = [[[4, 1], [3, 1], [2, 2], [1, 1], [2, 1], [0, 5], [null, 3]], [[3, 2], [2, 1], [1, 1], [2, 5], [null, 3]], [[5, 1], [4, 1], [3, 2], [2, 1], [3, 5], [null, 3]], [[1, 1], [2, 1], [3, 2], [4, 1], [3, 1], [2, 5], [null, 3]]];
  var AIR = [[[7, 3], [8, 1], [7, 4], [5, 4], [null, 4]], [[5, 3], [6, 1], [8, 5], [7, 3], [null, 4]], [[8, 4], [7, 2], [6, 2], [5, 6], [null, 2]]];
  var LOW = [[-5, -2, 2], [-3, 0, 4], [-2, 1, 3], [-5, 0, 3]];

  function Score(ctx, out) {
    var rate = ctx.sampleRate, strings = {}, where = 0, turn = 0, seed = 11;
    function chance(a, b) { seed = (seed * 16807) % 2147483647; var v = seed / 2147483647; return b === undefined ? v * (a === undefined ? 1 : a) : a + v * (b - a); }
    function gain(v, to) { var g = ctx.createGain(); g.gain.value = v; if (to) g.connect(to); return g; }
    function filter(type, f, q, to) { var n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; if (to) n.connect(to); return n; }
    var press = ctx.createDynamicsCompressor(); press.threshold.value = -16; press.ratio.value = 3; press.attack.value = 0.02; press.release.value = 0.4; press.connect(out);
    var main = gain(0.95, press), hall = ctx.createConvolver(), wet = gain(0.55, main); hall.connect(wet);
    (function () { var n = Math.floor(rate * 3.2), b = ctx.createBuffer(2, n, rate); for (var c = 0; c < 2; c++) { var d = b.getChannelData(c), low = 0; for (var i = 0; i < n; i++) { var t = i / n, k = 0.55 - 0.47 * t; low += ((Math.random() * 2 - 1) - low) * k; d[i] = low * Math.pow(1 - t, 3.4) * Math.min(1, i / (rate * 0.012)); } } hall.buffer = b; })();
    function place(pan, dry, send) { var g = gain(dry, main), s = gain(send, hall), i = gain(1); if (ctx.createStereoPanner) { var p = ctx.createStereoPanner(); p.pan.value = pan; i.connect(p); p.connect(g); p.connect(s); } else { i.connect(g); i.connect(s); } return i; }
    var zither = place(-0.22, 1.15, 0.75), flute = place(0.28, 0.42, 0.8), drone = place(0, 0.3, 0.3), far = place(0.1, 0.16, 0.6);

    // a plucked steel string: a burst of noise that goes round a delay and gets darker
    function string(f) {
      var k = f.toFixed(1); if (strings[k]) return strings[k];
      var len = Math.floor(rate * Math.min(4.2, 2.2 + 260 / f)), b = ctx.createBuffer(1, len, rate), d = b.getChannelData(0), P = rate / f, n = Math.floor(P - 0.38), part = P - 0.38 - n, line = new Float32Array(n + 1), last = 0, lp = 0, warm = 0, soft = 1 - Math.exp(-6.283 * f * 1.6 / rate), i;
      for (i = 0; i <= n; i++) { lp += ((Math.random() * 2 - 1) - lp) * 0.5; line[i] = lp; }
      var pluck = Math.floor(n * 0.17); var copy = line.slice(); for (i = 0; i <= n; i++) line[i] = copy[i] - 0.75 * copy[(i + n + 1 - pluck) % (n + 1)];
      var loss = Math.pow(0.001, 1 / (f * (2.4 + 700 / f))), p = 0, ap = 0, x1 = 0, c = (1 - part) / (1 + part);
      for (i = 0; i < len; i++) { var x = line[p], y = (x * 0.62 + last * 0.38) * loss; last = x; var a = c * y + x1 - c * ap; x1 = y; ap = a; line[p] = a; p = (p + 1) % n; warm += (x - warm) * soft; d[i] = (x * 0.45 + warm * 1.3) * Math.min(1, (len - i) / (rate * 0.4)); }
      var top = 0; for (i = 0; i < len; i++) top = Math.max(top, Math.abs(d[i])); for (i = 0; i < len; i++) d[i] *= 0.8 / (top || 1);
      return (strings[k] = b);
    }
    // the left hand presses the string behind the bridge: the note leans up and shakes
    function pluck(n, t, v, lean) {
      var s = ctx.createBufferSource(), g = gain(v, zither), r = s.playbackRate; s.buffer = string(hz(n)); s.connect(g);
      if (lean) { r.setValueAtTime(0.944, t); r.linearRampToValueAtTime(1, t + 0.13); }
      if (lean !== null) for (var i = 0; i < 9; i++) r.linearRampToValueAtTime(1 + (i % 2 ? -1 : 1) * 0.0055 * Math.min(1, i / 3), t + 0.42 + i * 0.09);
      s.start(t);
    }
    function blow(n, t, len, v, from) {
      var f = hz(n), g = gain(0, flute), o = [1, 2, 3].map(function (h, i) { var x = ctx.createOscillator(), a = gain([1, 0.22, 0.07][i], g); x.type = 'sine'; x.connect(a); x.frequency.setValueAtTime((from ? hz(from) : f * 0.975) * h, t); x.frequency.exponentialRampToValueAtTime(f * h, t + (from ? 0.14 : 0.09)); return x; });
      var shake = ctx.createOscillator(), depth = gain(0); shake.frequency.value = 4.9; depth.gain.setValueAtTime(0, t + 0.35); depth.gain.linearRampToValueAtTime(f * 0.0085, t + Math.min(len, 1.3)); shake.connect(depth); o.forEach(function (x) { depth.connect(x.frequency); });
      var air = ctx.createBufferSource(), band = filter('bandpass', f * 2, 2.2, gain(0.13, g)); air.buffer = noise; air.loop = true; air.connect(band);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.12); g.gain.linearRampToValueAtTime(v * 0.72, t + len * 0.6); g.gain.linearRampToValueAtTime(0, t + len + 0.18);
      o.concat(shake, air).forEach(function (x) { x.start(t); x.stop(t + len + 0.3); });
    }
    function hum(chord, t, len) { chord.forEach(function (n, i) { [-3, 3].forEach(function (c) { var o = ctx.createOscillator(), g = gain(0), l = filter('lowpass', 520, 0.3, drone); o.type = 'triangle'; o.frequency.value = hz(n); o.detune.value = c; o.connect(g); g.connect(l); var v = [0.11, 0.07, 0.045][i]; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 2.6); g.gain.setValueAtTime(v, t + Math.max(2.6, len - 1.5)); g.gain.linearRampToValueAtTime(0, t + len + 2.5); o.start(t); o.stop(t + len + 2.6); }); }); }
    function bird(t) { var f = chance(2300, 3700), n = 2 + Math.floor(chance(4)), s = chance(0.09, 0.17), up = chance() < 0.5 ? 1.22 : 0.8; for (var i = 0; i < n; i++) { var o = ctx.createOscillator(), g = gain(0, far), a = t + i * s; o.frequency.setValueAtTime(f, a); o.frequency.exponentialRampToValueAtTime(f * up, a + s * 0.6); g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(0.16, a + 0.015); g.gain.exponentialRampToValueAtTime(0.001, a + s * 0.8); o.start(a); o.stop(a + s); } }

    // ---------- water: always there, a fall at the source, a stream, waves at the sea ----------
    var noise = (function () { var n = rate * 6, b = ctx.createBuffer(1, n, rate), d = b.getChannelData(0), a = 0, c = 0, e = 0; for (var i = 0; i < n; i++) { var w = Math.random() * 2 - 1; a = 0.997 * a + w * 0.03; c = 0.96 * c + w * 0.09; e = 0.6 * e + w * 0.12; d[i] = (a * 1.6 + c + e) * 0.55; } for (i = 0; i < 4000; i++) { var k = i / 4000; d[i] = d[i] * k + d[n - 4000 + i] * (1 - k); } return b; })();
    function flow(type, f, q, at) { var s = ctx.createBufferSource(), g = gain(0, main), l = filter(type, f, q, g); s.buffer = noise; s.loop = true; s.playbackRate.value = at; s.connect(l); s.start(0, at); return { g: g.gain, f: l.frequency, s: s }; }
    var fall = flow('lowpass', 900, 0.2, 0.9), brook = flow('bandpass', 1150, 0.9, 1.1), waves = flow('lowpass', 620, 0.3, 0.7);
    var slow = ctx.createOscillator(), swell = gain(0); slow.frequency.value = 0.115; slow.connect(swell); swell.connect(waves.g); slow.start();
    var drip = ctx.createOscillator(), wander = gain(260); drip.frequency.value = 0.37; drip.connect(wander); wander.connect(brook.f); drip.start();
    function water(t, quick) { var k = quick ? 0.05 : 1.6, src = Math.max(0, 1 - where / 1.6), sea = Math.max(0, Math.min(1, (where - 10.6) / 1.3)); fall.g.setTargetAtTime(0.012 + 0.07 * src, t, k); brook.g.setTargetAtTime(0.05 * (1 - sea * 0.85), t, k); waves.g.setTargetAtTime(0.075 * sea, t, k); swell.gain.setTargetAtTime(0.05 * sea, t, k); }
    water(0, true);

    // one turn: a phrase on the zither, its answer, now and then the flute over it. Gives back how long it lasts
    function play(t) {
      var i = turn++, dusk = where > 9.5, down = dusk ? -5 : 0, call = CALL[Math.floor(chance(CALL.length))], reply = REPLY[Math.floor(chance(REPLY.length))], beat = BEAT * (dusk ? 1.12 : 1), at = t, start = t;
      if (i % 4 === 0) { for (var k = 0; k < 7; k++) pluck(2 + k + down, at + k * 0.062, 0.12 + k * 0.018, null); at += 0.62; }
      function line(p, v) { p.forEach(function (n) { if (n[0] !== null) { var late = chance(-0.012, 0.02); pluck(n[0] + down, at + late + 0.013, v * chance(0.85, 1.08), n[1] >= 2 && chance() < 0.4 ? 1 : 0); if (n[1] >= 4) pluck(n[0] + down - 5, at + beat * 0.5, v * 0.42, null); if (n[1] >= 4 && chance() < 0.6) pluck(n[0] + down + (chance() < 0.5 ? 5 : 2), at + beat * 2, v * 0.3, null); } at += n[1] * beat; }); }
      line(call, 0.42); var mid = at; line(reply, 0.38);
      if (i % 2 === 1) { var u = start + beat * 2, was = null; AIR[Math.floor(i / 2) % AIR.length].forEach(function (n) { if (n[0] !== null) blow(n[0] + (dusk ? 0 : 0), u, n[1] * beat * 0.96, 0.2, was); was = n[0]; u += n[1] * beat; }); }
      hum(LOW[i % LOW.length], start, mid - start); hum(LOW[(i + 3) % LOW.length], mid, at - mid);
      if (!dusk) for (var b = 0; b < 3; b++) if (chance() < (where < 4 ? 0.75 : 0.4)) bird(start + chance(at - start));
      return at - t;
    }
    this.play = play; this.at = function (p) { where = p; water(ctx.currentTime); }; this.stop = function () { [fall.s, brook.s, waves.s, slow, drip].forEach(function (s) { s.stop(); }); };
  }

  var ctx = null, vol, score, timer = 0, next = 0, on = false;
  function go() { if (!on) return; while (next < ctx.currentTime + 2.5) next += score.play(Math.max(next, ctx.currentTime + 0.12)); timer = setTimeout(go, 900); }
  window.RiverMusic = {
    Score: Score,
    get on() { return on; },
    start: function () { if (on) return; on = true; if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); vol = ctx.createGain(); vol.gain.value = 0; vol.connect(ctx.destination); score = new Score(ctx, vol); } ctx.resume(); var t = ctx.currentTime; vol.gain.cancelScheduledValues(t); vol.gain.setValueAtTime(vol.gain.value, t); vol.gain.linearRampToValueAtTime(0.7, t + 2.2); clearTimeout(timer); go(); },
    stop: function () { if (!on) return; on = false; clearTimeout(timer); var t = ctx.currentTime; vol.gain.cancelScheduledValues(t); vol.gain.setValueAtTime(vol.gain.value, t); vol.gain.linearRampToValueAtTime(0, t + 0.7); setTimeout(function () { if (!on) ctx.suspend(); }, 800); },
    at: function (p) { if (score) score.at(p); }
  };
})();
