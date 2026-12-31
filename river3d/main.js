// The journey: the page scrolls, the camera goes down the river from the source to the sea. The words stay ordinary HTML on top.
import { T, U, MAT, LOD, plainWater, swell, v3, mix, smooth, clamp, stir, roll, GLASS } from './lib.js';
import { THINGS, players, SCENERY, HARBOUR, bed, hyacinths, pondLife, sail } from './things.js';
import { crowd, settle, shown, forget, weld } from './crowd.js';
import { gather, sow, shadows } from './fields.js';
import { atmosphere, glow } from './air.js';
import { source } from './source.js';
import { life as wildlife } from './life.js';
import { midX, half, ground, PADS, VILLAGE, DAY, land, village, water, sky, dome, mirror, plants, LANDING, extras, gate, paddy, ALONG } from './world.js';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = Math.min(screen.width, screen.height) < 700, fine = !small && !(navigator.deviceMemory < 4);
const bs = { z: null, v: 0, turn: 0, down: true }; let av = 0, lead = null;
let above, clouds, glass, mill, spring, wild, level = 0, tick = 0, R, scene, cam, sun, hemi, tall, stations = [], places = [], raf = 0, tale = null, at = null, view = null, clock = 0, last = 0, ratio, slow = 0, frames = 0, boat, chunks = [], ex, river, weed, more, life, port = [], bandH = 0, over = null, by = [], haze, shine = null, drawn = null;

const bank = (z, side, d) => v3(midX(z) + side * (half(z) + d), 0, z);
// built piece by piece, so that a page with words on it stays quick while the river is made behind it
function* build(canvas) {
  LOD.low = LOD.folk = !fine;
  R = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  ratio = small || innerWidth < 700 ? Math.min(2, Math.max(1.5, devicePixelRatio || 1)) : Math.min(devicePixelRatio || 1, 1.75); R.setPixelRatio(ratio);
  R.shadowMap.enabled = true; R.toneMapping = T.NeutralToneMapping; R.shadowMap.autoUpdate = false; const gl = R.getContext(), who = gl.getExtension('WEBGL_debug_renderer_info'), chip = who ? gl.getParameter(who.UNMASKED_RENDERER_WEBGL) : ''; if (/Intel|UHD|Iris|Mali|Adreno|SwiftShader/i.test(chip)) level = 1; LOD.lite = level > 0 || small;
  R.shadowMap.type = T.PCFSoftShadowMap;
  scene = new T.Scene(); scene.fog = new T.FogExp2('#ffffff', 0.0058); cam = new T.PerspectiveCamera(38, 1, 0.3, 900);
  hemi = new T.HemisphereLight('#fff', '#8fa58c', 1.8); sun = new T.DirectionalLight('#fff', 2); sun.castShadow = true; sun.shadow.mapSize.setScalar(fine ? 2048 : 1024); sun.shadow.normalBias = 0.06; sun.shadow.bias = -0.0004; Object.assign(sun.shadow.camera, { near: 1, far: 90 }); scene.add(hemi, sun, sun.target);

  // the places: where it is, what must be seen, and from which side the reader looks
  const S = [['school', 46, 1, 9.5], ['market', 86, 0, 0], ['barn', 124, -1, 8.5], ['landing', 162, 1, 4.6], ['mill', 200, -1, -2.9]];
  const YARD = {
    school: { yard: [[-0.6, 2.2, 0.8, 2.6, 3.1], [5, 2.6, 5.2, 3.2, 2.3], [-2.1, 4.6, -2.1, 4.7, 2.2], [-0.8, 5, -4.2, 9.8, 0.75]], green: [['banana', -4.9, -0.4, 0.95], ['banana', -4.2, -2.6, 1.1], ['bush', 3.7, -1.4, 0.8], ['bush', -4.3, 1.2, 0.6], ['bush', 8.2, 1.6, 0.75], ['bush', 2.9, 6, 0.5], ['bamboo', 1.4, -5.4, 0.7]] },
    barn: { yard: [[-0.6, 2.4, 0.8, 2.6, 3.7], [-3.5, 4.8, 2.6, 5.8, 2], [5, 2.2, 5.1, 2.2, 1.5], [0.6, 6.5, 4.2, 10.6, 0.75]], green: [['banana', -5.2, 0.6, 1.05], ['banana', 5.2, -1.6, 1], ['bush', -4.4, -1.8, 0.8], ['bush', 6.9, 3.6, 0.6], ['bush', -6.2, 3.4, 0.55]] } };
  for (const [n, z, side, d] of S) {
    const p = side ? bank(z, side, d) : v3(midX(z) - 2.8, 0, z);
    if (n === 'school' || n === 'barn') { p.y = 0.95; PADS.push({ x: p.x + side * 1, z, r: 9, y: 0.95, hx: p.x, hz: z, a: -0.95 * side, ...YARD[n] }); }
    if (n === 'landing') PADS.push({ x: p.x + 3.5, z: z - 1, r: 6.5, y: 0.72 });
    places.push({ n, p, side });
  }
  const gp = bank(191, 1, 4.6); gp.y = 0.95; PADS.push({ x: gp.x + 1.6, z: gp.z + 0.6, r: 7.4, y: 0.95, sand: 0.5 });      // the village gate and its banyan
  // a meadow where children fly a kite
  PADS.push({ x: midX(290) + 7.2, z: 268.4, r: 6.8, sx: 1.32, y: 0.8 });      // a point of land with room for the stage
  const mz = 20, mx = midX(mz) + half(mz) + 4.4; PADS.push({ x: mx, z: mz, r: 4.6, y: 0.85, sand: 0.4 });
  const zs = 328, sx = midX(zs) + 1;
  for (const o of places) { yield; const m = LANDING[o.n](o.p); o.m = m; m.g.position.copy(o.p); if (o.n === 'landing') m.g.position.y = 0; o.box = null; }
  yield;
  const [school, market, barn, dock, wheel] = places; mill = wheel;
  school.m.g.rotation.y = -0.95; barn.m.g.rotation.y = 0.95; dock.m.g.rotation.y = 0.0; mill.m.g.rotation.y = ALONG; market.m.g.rotation.y = 0;
  dock.m.g.position.y = 0; 
  const pts = (o, l) => l.map(q => o.m.g.localToWorld(v3(...q)));
  places.forEach(o => { scene.add(o.m.g); o.m.g.updateMatrixWorld(true); });
  const st = (o, l, dir, extra) => stations.push({ pts: pts(o, l), dir: v3(...dir).normalize(), ...extra });

  stations.push({ hero: 1, pts: [], cam: [34, 0, 12.5], look: v3(midX(-30), 6.4, -52) });
  stations.push({ river: 1, z: 47, h: 6.4, ahead: 44 });
  st(school, [[-3.6, 0, 2], [-3, 4.2, 0], [10.2, 8.6, 0], [7, 0, 5], [10, 5, 1]], [-1, 0.32, 0.62], { side: 1, pass: [78, 84] });
  st(market, [[-6.6, 0, 1], [4.4, 0, 1], [-0.6, 4.6, 0], [-0.6, 0, 4.5]], [0.12, 0.42, 1], { side: -1, pass: [113, 120, 0.1, 0.15], from: 0.95 });
  st(barn, [[-4.4, 0, 5.4], [4.3, 0, 6.2], [-3.6, 7.2, 0], [3.6, 7.2, 0]], [1, 0.22, 0.66], { side: -1, pass: [160, 176, 0.35, 0.6] });
  st(dock, [[-9.2, 0, 1], [8.6, 0.8, -2], [6.7, 3.6, -2.7], [-5, 2, 0]], [-0.75, 0.3, 0.9], { side: 1, pass: [192, 200, 0.25] });
  st(mill, [[-3.7, 0, 0], [5, 0, 1.5], [0, 6.8, 0], [-13, 1.2, -6], [-13, 3.6, -40], [-3, 3.6, -40]], [0.75, 0.24, 1], { side: -1, pass: [225, 230, 0.35, 0.3], mid: v3(0, 0, 0),
    // from close by it is seen from above the river, at a slant: the whole wheel, the pipe, and the fields on 5 levels, one above the other. Where to stand, where to look, place in the window, lens
    stand: { tall: [[5, 24, 20], [-7.4, 1, -15], [0, 0.36], 60], wide: [[-3, 16, 22], [-7, 1, -14], [-0.46, 0.04], 44] } });
  stations.push({ river: 1, z: 236, h: 5, ahead: 40 }, { river: 1, z: 262, zt: 252, h: 5.4, ahead: 40 });

  // the project things, set out for a wide and for a tall window
  const hz = 290, hx = midX(hz), pz = 366, px = midX(pz);
  const L = {
    harbour: { keys: ['uph-transit', 'insurance'], o: v3(hx, 0.38, hz), wide: [[8.2, 0.4, -23, -0.2, 1.2], [-5, 0, -7.5, 0.3]], tall: [[3.2, 0.4, -25.6, -0.08, 1.05], [-1.7, 0, -7, 0.2]], dir: [0.03, 0.34, 1], dirT: [0.05, 0.52, 1] },
    shop: { keys: ['processville', 'housing-service', 'haven', 'trend-scan', 'seq-transit-delays'], o: v3(sx, 0.04, zs), wide: [[-10.6, 0, -7.4, 0.2], [-8, 0.52, 4.4, 0.22], [10.6, 0.5, -6.6, -0.3], [-0.9, 0, -7.4, -0.06], [4.6, 0, 5, -0.05]], tall: [[-3.1, 0, -11.4, 0.16], [3.6, 0.5, 0, -0.22], [3.3, 0.48, -11.4, -0.3], [-1.7, 0, 0, 0.04], [0, 0, 8.8, -0.05]], sizeT: 0.72, dir: [-0.04, 0.62, 1], dirT: [0, 0.8, 1] },
    pond: { keys: ['five-beats', 'call-the-seasons-home', 'paws-and-clauses'], o: v3(px, 0.03, pz), wide: [[-6.6, 0, 0.8, 0], [-2.2, 0, -1, 0], [2.3, 0, 0.9, 0]], tall: [[-1.8, 0, -5.4, 0], [1.8, 0, -6.2, 0], [-1.8, 0, 4.8, 0]], more: { wide: [[6.7, -0.8, 1], [-10.4, -8.5, 0.86, 0.6], [-5.2, -11.5, 0.8, 2], [0.4, -9.5, 0.84, 1.1], [5, -12.5, 0.78, 3.4], [10.6, -9, 0.88, 0.3], [-1.8, -17, 0.8, 2.6], [8.2, -18, 0.8, 1.7], [-8.6, -18.5, 0.8, 4], [3.2, -21, 0.78, 0.9]], tall: [[1.8, 4.1, 1], [-3.7, -12.4, 0.8, 0.6], [0.5, -13.6, 0.74, 2], [3.9, -11.8, 0.82, 1.1], [-1.9, -18.4, 0.78, 3.4], [2.6, -19, 0.8, 0.3]] }, dir: [0, 0.42, 1], dirT: [0, 0.72, 1] } };
  for (const [name, q] of Object.entries(L)) { q.name = name; q.items = []; for (const k of q.keys) { yield; const t = THINGS[k](); t.key = k; t.edge = outline(t); t.w = 0; t.since = 0; t.g.traverse(m => { m.userData.key = k; }); scene.add(t.g); q.items.push(t); } stations.push({ shore: q, pts: [], dir: v3(...q.dir).normalize() }); }
  stations.push({ river: 1, z: 478, h: 6.2, ahead: 70, sea: 1 });

  yield; const s = sail(); boat = s; scene.add(s.g);
  yield; chunks = yield* land(fine); chunks.forEach(m => scene.add(m)); yield; river = water(fine); above = sky(); scene.add(river, above); clouds = dome(R); for (const n of ['wide', 'tall']) { yield; village(n, fine).forEach(m => scene.add(m)); } yield; weed = hyacinths(fine ? 70 : 44); weed.mid = midX(366); scene.add(weed.g); life = pondLife(midX(366)); scene.add(life.g); more = bed(); scene.add(more.g);
  aim(16 / 9, 1000); const lines = []; const mark = (asp, tall) => stations.forEach(q => { if (q.eye) lines.push([q.eye.clone(), q.to.clone(), q.shore ? 11 : 6, q.shore]); if (q.near) { const { eye: e, to: o } = q.near, X = (o.z - e.z) * 0.42, Z = (e.x - o.x) * 0.42; lines.push([e.clone(), o.clone(), 6, null], [q.eye.clone(), o.clone(), 6, null], ...(tall ? [] : [-1, 1]).map(k => [{ x: e.x + X * k * 0.35, z: e.z + Z * k * 0.35 }, { x: o.x + X * k, z: o.z + Z * k }, 6, null])); } if (q.shore) q.shore.items.forEach(o => { const h = o.home; const [m, n] = o.size, W = Math.max(m / (tall ? 0.8 : 0.55), n * asp / (tall ? 0.42 : 0.5)), D = W / asp / 0.72 + 3; for (const x of tall ? [-0.45, -0.15, 0.15, 0.45] : [-0.15, 0.1, 0.35, 0.6, 0.85]) lines.push([{ x: h.x + 0.15 * D, z: h.z + D }, { x: h.x + x * W, z: h.z + 1 }, 1.6, null]); }); });      // and nothing big grows before a thing that is looked at from near
  mark(2, 0); aim(0.5, 800); mark(0.5, 1);
  lines.forEach(l => l.push(Math.min(l[0].z, l[1].z) - l[2] - 1.5, Math.max(l[0].z, l[1].z) + l[2] + 1.5));
  const keep = (x, z, r) => paddy(places[4].p, x, z, r > 6 ? 10 : Math.min(r, 3)) || Math.hypot(x - gp.x - 1.6, z - gp.z) < 6.6 + r || lines.some(([a, b, w, sh, lo, hi]) => { if (z < lo - r || z > hi + r) return false; const dx = b.x - a.x, dz = b.z - a.z, t = clamp(((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1), 0, 1), wide = mix(3, Math.max(w, 3), t) + r; return Math.hypot(x - a.x - dx * t, z - a.z - dz * t) < wide; });
  yield; scene.add(yield* plants(keep, fine, (x, z, r) => paddy(places[4].p, x, z, r), places[4].p)); yield;
  ex = extras(); scene.add(ex.g); yield; spring = source(); scene.add(spring.g); haze = atmosphere(); scene.add(haze); if (fine && level < 1) { shine = glow(R); glass = mirror(R, scene, river, [above, haze]); }
  yield;
  // life on the quiet stretch between the water wheel and the harbour
  by = [['ducks', 234, 0.24, 0.35, 0.72], ['hammock', 230, 0.62, -0.5, 0.95]].map(([n, z, off, r, s]) => { const o = SCENERY[n](); o.g.position.set(midX(z) + half(z) * off, 0.04, z); o.g.rotation.y = r; o.g.scale.setScalar(s); o.s = n === 'ducks' ? s : 0; scene.add(o.g); return o; });
  yield; { const o = gate(); o.g.position.copy(gp); o.g.rotation.y = -0.5; scene.add(o.g); by.push(o); }
  yield;
  for (const [x, y, z, o] of [[mx, 0.86, mz, { kite: 1, R: 2.3, seed: 1, S: 1.3 }], [school.p.x - 5, 0.97, school.p.z + 1, { S: 1.1, R: 1.7, seed: 2, coat: '#b9763a' }]]) { yield; const q = players(o); q.g.position.set(x, y, z); q.g.scale.setScalar(o.S); scene.add(q.g); by.push(q); }
  yield; wild = wildlife([[barn.m.g.localToWorld(v3(-3.5, 0.02, 4.9)), 1.2], [dock.m.g.localToWorld(v3(7.6, 0.74, 1.2)), 1.2]]); scene.add(wild.g);
  // the stage and the market boats have company: a landing, 2 ferries, an angler, 2 egrets by the bank and a row of ducks. x, z, turn, size; for a wide and for a tall window
  port = Object.entries({ quay: [[13.6, -11, 0.12, 1], [9.4, -7, 0.12, 0.78]], caster: [[-4.6, -21.4, 0.2, 0.95], [-5, -21.4, 0.2, 0.78]], rower: [[-8.6, -29, 0, 0.9], [-6.4, -27, 0, 0.78]], egrets: [[0, -15, 0, 1.25], [0, -37, 0, 1.5]], ducks: [[4.6, -5.4, 0.16, 0.72], [1.4, -1.6, 0.12, 0.5]], angler: [[-11.4, -17, -0.34, 0.72], [-6, -16, -0.24, 0.55]] }).map(([n, at]) => { const o = HARBOUR[n](); o.n = n; o.at = at; scene.add(o.g); return o; });
  chunks = scene.children.flatMap(c => c.isGroup && !c.userData.key ? c.children : [c]).filter(c => c.userData.z !== undefined); yield; { const l = new Set(); scene.traverse(o => [o.geometry, o.userData.near, o.userData.far].forEach(g => g && l.add(g))); let n = 0; for (const g of l) { n += g.attributes.position ? g.attributes.position.count : 0; weld(g); if (n > 30000) { n = 0; yield; } } } gather(scene); yield;
  scene.matrixWorldAutoUpdate = false; crowd(scene, small); chunks.forEach(c => { c.updateMatrix(); c.matrixAutoUpdate = false; });
}

// some 400 points on a thing, enough to know how much of the window it takes. What reaches far to the side, as the bank beside the sluice, may be cut off
function outline(t) {
  const l = [], v = v3(0, 0, 0), wide = t.crop || 99; let n = 0; t.g.traverseVisible(m => { if (m.isMesh && !m.isInstancedMesh) n += m.geometry.attributes.position.count; });
  for (const e of [2, 9, 16, 23]) { t.act(0, e, t.lifts ? 3 : 0, t.lifts ? 1 : 0); t.g.updateMatrixWorld(true); t.g.traverseVisible(m => { if (!m.isMesh || m.isInstancedMesh) return; const a = m.geometry.attributes.position; for (let i = 0, d = Math.max(1, Math.min(a.count >> 3, Math.ceil(n / 150))); i < a.count; i += d) { v.fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld); if (Math.abs(v.x) < wide) l.push(v.clone()); } }); } return l;
}
const spread = o => { const r = o.g.rotation.y, c = Math.cos(r) * o.big, s = Math.sin(r) * o.big; return o.edge.map(p => v3(p.x * c + p.z * s, p.y * o.big, p.z * c - p.x * s).add(o.home)).filter(p => p.y > -0.05); };
// how far under a thing its card hangs on a phone: some water or ground is to be seen in between, most of it under a boat or a bridge
const below = (o, h) => (h < 700 ? 34 : 46) + ({ insurance: 22, 'seq-transit-delays': 44 }[o.key] || 0);
// the view of 1 thing when its card is open: the whole of it stands in the part of the window that the card leaves free
function fit(o, w, h) {
  const k = [w, h, tall].join(); if (o.fit && o.fit.k === k) return o.fit; const [m, n] = o.size, asp = w / h, half1 = Math.tan((tall ? 44 : 36) * Math.PI / 360), rem = parseFloat(getComputedStyle(document.documentElement).fontSize), to = o.home.clone(), dir = v3(tall ? 0.12 : 0.2, tall ? 0.42 : 0.3, 1).normalize(), P = spread(o); to.y += n * 0.42;
  const L = tall ? 8 : 14, R = tall ? w - 8 : w - (w < 960 ? 19 * rem + 48 : 23 * rem + 64), U = tall ? 96 : h < 480 ? 58 : 80, B = tall ? h - 74 - 10.8 * rem - below(o, h) : h - (h < 480 ? 12 : 60), box = [L / w * 2 - 1, R / w * 2 - 1, 1 - B / h * 2, 1 - U / h * 2], f = new T.PerspectiveCamera(tall ? 44 : 36, asp, 0.1, 500), b = [0, 0, 0, 0];
  let D = Math.max(m / (tall ? 0.8 : asp < 1.45 ? 0.46 : 0.55) / asp, n / (tall ? 0.42 : 0.5)) / (2 * half1) + 1.5;
  for (let i = 0; i < 40; i++) { f.position.copy(to).addScaledVector(dir, D); f.lookAt(to); f.updateMatrixWorld(); b[0] = b[2] = 9; b[1] = b[3] = -9; P.forEach(p => { tmp.copy(p).project(f); b[0] = Math.min(b[0], tmp.x); b[1] = Math.max(b[1], tmp.x); b[2] = Math.min(b[2], tmp.y); b[3] = Math.max(b[3], tmp.y); }); if (b[1] - b[0] <= box[1] - box[0] && b[3] - b[2] <= box[3] - box[2]) break; D *= 1.03; }
  return o.fit = { k, D, dir, to, rx: clamp(tall ? 0 : -0.3, box[0] - b[0], box[1] - b[1]), ry: clamp(tall ? 0.3 : 0.02, box[2] - b[2], box[3] - b[3]) };
}

// for each place, how far back the camera stands so that everything fits in the free part of the window
const tmp = v3(0, 0, 0);
function aim(aspect, H) {
  tall = aspect < 0.95; cam.aspect = aspect; cam.fov = tall ? 44 : 36; cam.clearViewOffset(); cam.updateProjectionMatrix();
  if (VILLAGE.now !== (tall ? 'tall' : 'wide')) { VILLAGE.now = tall ? 'tall' : 'wide'; river.sound(); }
  port.forEach(o => { const [x, z, r, s] = o.at[+tall], X = midX(290) + x, Z = 290 + z; o.g.position.set(X, 0, Z); o.x = X; o.span = tall ? 2.4 : 5; o.g.rotation.y = r; o.big = s; o.g.scale.setScalar(s); if (o.birds) o.birds.forEach((b, i) => { const q = Z - i * 2.6, y = midX(q) - half(q) + 0.8 + i * 0.3; b.position.set((y - X) / s, Math.max(-0.24, ground(y, q)) / s, (q - Z) / s); }); });
  const half1 = Math.tan(cam.fov * Math.PI / 360), roomy = Math.tan(WIDE * Math.PI / 360);
  stations.forEach(s => {
    s.rect = tall ? [0, 0] : [0, 0];
    if (s.hero) { s.eye = v3(midX(s.cam[0]), tall ? 15 : s.cam[2], s.cam[0]); s.to = s.look.clone(); if (tall) { s.to.y = 7.5; s.to.x += 4; } s.rect = tall ? [0.3, -0.5] : [aspect > 1.2 ? 0.34 : 0.1, -0.12]; }
    else if (s.river) { const z = tall && s.zt || s.z; s.eye = v3(midX(z), s.h, z); s.to = s.sea ? v3(0, tall ? 5.5 : 4.2, z - s.ahead) : v3(s.eye.x, 1.4, z - s.ahead); }
    else {
      let P = s.pts, d = s.dir, w = tall ? 0.94 : 0.5, h = tall ? 0.5 : 0.72; s.rect = tall ? [0, 0.26] : [0.42 * s.side, 0.0];
      if (s.shore) { const q = s.shore, l = tall ? q.tall : q.wide; d = v3(...(tall ? q.dirT : q.dir)).normalize(); P = [];
        q.items.forEach((t, i) => { const [x, y, z, r, own = 1] = l[i]; t.g.position.set(q.o.x + x, q.o.y + y, q.o.z + z); t.g.rotation.y = r; t.home = t.g.position.clone(); const big = (tall && q.sizeT || 1) * own; t.g.scale.setScalar(big); t.full ||= t.size; t.big = big; t.size = t.full.map(m => m * big); const [a, b] = t.size; P.push(...[[-a / 2, 0], [a / 2, 0], [-a / 2, b], [a / 2, b], [0, -0.5]].map(([m, n]) => t.home.clone().add(v3(m, n, 0)))); });
        if (q.more) { const m = q.more[tall ? 'tall' : 'wide']; more.lay(q.o.x, q.o.z, m); const [x, z] = m[0]; P.push(...[[-1.9, 0], [1.9, 0], [-1.9, 2.7], [1.9, 2.7], [0, -0.5]].map(([a, b]) => v3(q.o.x + x + a, q.o.y + b, q.o.z + z))); }
        w = tall ? (s.shore.name === 'pond' ? 1 : 0.93) : 0.92; h = tall ? 0.7 : s.shore.name === 'shop' ? 0.57 : 0.6; s.rect = tall ? [0, s.shore.name === 'shop' ? -0.1 : -0.16] : [0, s.shore.name === 'shop' ? -0.13 : -0.14]; }
      const c = P.reduce((a, p) => a.add(p), v3(0, 0, 0)).divideScalar(P.length); let D = 4;
      for (let it = 0; it < 60; it++) { cam.position.copy(c).addScaledVector(d, D); cam.lookAt(c); cam.updateMatrixWorld(); if (P.every(p => { tmp.copy(p).applyMatrix4(cam.matrixWorldInverse); return tmp.z < -0.5 && Math.abs(tmp.x / -tmp.z / (half1 * aspect)) < w && Math.abs(tmp.y / -tmp.z / half1) < h; })) break; D *= 1.06; }
      // on a phone the things stand between the title card and the bottom of the screen, with room for the last name
      if (s.shore && tall) { const card = 104, top = 1 - 2 * card / H, low = -1 + 2 * 66 / H; D = 4; let lo, hi; s.shore.items.forEach(t => P.push(t.home.clone().add(v3(0, -0.5, s.shore.name === 'pond' ? 1.5 : 1.3))));
        for (let it = 0; it < 80; it++) { cam.position.copy(c).addScaledVector(d, D); cam.lookAt(c); cam.updateMatrixWorld(); lo = 9; hi = -9; let ok = true; P.forEach(p => { tmp.copy(p).applyMatrix4(cam.matrixWorldInverse); if (tmp.z > -0.5) { ok = false; return; } const y = tmp.y / -tmp.z / half1; lo = Math.min(lo, y); hi = Math.max(hi, y); if (Math.abs(tmp.x / -tmp.z / (half1 * aspect)) > w) ok = false; }); if (ok && hi - lo < top - low) break; D *= 1.04; }
        s.rect = [0, (top + low) / 2 - (hi + lo) / 2]; }
      s.eye = c.clone().addScaledVector(d, D); s.to = c; s.eye.y = Math.max(s.eye.y, ground(s.eye.x, s.eye.z) + 1.6);
      // a house on the bank is seen in passing: the reader stays on the river and goes on looking up it. The view from close by is kept for the one who taps the house
      if (!s.shore) { s.near = { eye: s.pass ? s.eye : c.clone().addScaledVector(d, D * (s.from || 0.7)), to: c, rect: s.rect }; if (s.stand) { const [a, b, rect, fov] = s.stand[tall ? 'tall' : 'wide'], at = q => mill.m.g.localToWorld(v3(...q)); s.near = { eye: at(a), to: at(b), rect, fov }; } if (s.pass) {
        const m = s.mid ? mill.m.g.localToWorld(s.mid.clone()) : c, z = s.pass[+tall], g = Math.abs(m.x - midX(m.z)) < 3 ? s.side : Math.sign(m.x - midX(m.z)); s.hot = v3(m.x, Math.max(m.y, 2.5), m.z); const y = tall ? 8.4 : 6.2, wideness = Math.atan((tall ? roomy : half1) * aspect), x = clamp(m.x - g * (z - m.z) * Math.tan((tall ? s.pass[2] ?? 0.35 : s.pass[3] ?? 0.55) * wideness), -2.6, 2.6);
        s.eye = v3(x, y, z); s.to = v3(x, 2, z - 40); s.rect = tall ? [0, 0.07] : [0, 0]; } }
    }
    s.d = s.to.clone().sub(s.eye);
  });
  // the way of the camera: 1 calm line that passes near the places on the river and exactly through those with the projects, with no corners and no swinging from side to side
  const calmly = (f, soft) => ease(stations.map(f), stations.map(s => s.near && s.pass ? soft : s.river && !s.sea ? soft * 2 : 60));
  track = { x: calmly(s => s.eye.x, 1.5), y: calmly(s => s.eye.y, 1), z: calmly(s => s.eye.z, 2), yaw: calmly(s => Math.atan2(s.d.x, -s.d.z), 3), tilt: calmly(s => Math.atan2(s.d.y, Math.hypot(s.d.x, s.d.z)), 1), far: calmly(s => s.d.length(), 1), rx: calmly(s => s.rect[0], 4), ry: calmly(s => s.rect[1], 4), fov: calmly(s => tall && (s.pass || s.river && !s.sea) ? WIDE : tall ? 44 : 36, 4) };
}
const FINE = 24, WIDE = 74;      // on a phone the river part is seen through a wider lens: more of both banks
let track = null;
// the smoothest line through or near a row of values, FINE steps from one to the next: least bending against distance from each value (w: how near)
function ease(v, w) {
  const n = (v.length - 1) * FINE + 1, k = 0.01 * FINE ** 3, a = new Float64Array(n), b = new Float64Array(n), c = new Float64Array(n), q = new Float64Array(n);
  for (let i = 0; i + 2 < n; i++) { a[i] += k; a[i + 1] += 4 * k; a[i + 2] += k; b[i] -= 2 * k; b[i + 1] -= 2 * k; c[i] += k; } v.forEach((x, i) => { a[i * FINE] += w[i]; q[i * FINE] = w[i] * x; });
  for (let i = 0; i < n; i++) { const e = i + 1 < n ? b[i] / a[i] : 0, f = i + 2 < n ? c[i] / a[i] : 0; if (i + 1 < n) { a[i + 1] -= e * b[i]; b[i + 1] -= e * c[i]; q[i + 1] -= e * q[i]; } if (i + 2 < n) { a[i + 2] -= f * c[i]; q[i + 2] -= f * q[i]; } }
  for (let i = n - 1; i >= 0; i--) q[i] = (q[i] - (i + 1 < n ? b[i] * q[i + 1] : 0) - (i + 2 < n ? c[i] * q[i + 2] : 0)) / a[i];
  return q;
}
// the course of the boat, as a share of half the river: long bends round the market, the landing, the wheel and the island, never a quick turn
const COURSE = [[-40, 0], [30, 0], [86, 0.56], [124, -0.4], [160, 0.12], [194, 0.4], [230, -0.5], [252, -0.54], [290, 0.24], [345, -0.26], [405, 0.24], [460, 0]];
const course = z => { let i = 0; while (i < COURSE.length - 2 && z > COURSE[i + 1][0]) i++; const [a, u] = COURSE[i], [b, v] = COURSE[i + 1]; return mix(u, v, smooth(a, b, z)); };
const on1 = (l, p) => { const x = clamp(p * FINE, 0, l.length - 1), i = Math.min(l.length - 2, Math.floor(x)); return l[i] + (l[i + 1] - l[i]) * (x - i); };

// ---------- the hour ----------
const HOUR = [[0, '#f6e6bd', '#fbe0b0', '#f7e2c0', '#ee8268', '#ffdcae', '#6fb2c4', 1, 0.115], [0.16, '#cfe6e4', '#fbecc8', '#eee9cf', '#ffd9a0', '#ffeccb', '#5ea9c2', 0.25, 0.4], [0.5, '#b4dbe6', '#f3f0d6', '#e4ecdc', '#ffe9b8', '#fff3da', '#539fbd', 0.06, 0.75], [0.8, '#c9dfdc', '#fae6bd', '#f2e6cb', '#ffcf8f', '#ffe6bd', '#5aa3bb', 0.2, 0.35], [0.925, '#bfdadd', '#fbe3ba', '#f1e2c4', '#ffc98a', '#ffe3b8', '#59a1ba', 0.3, 0.3], [1, '#8f8bab', '#eeb088', '#d3a596', '#e2663f', '#ffb184', '#4c7288', 1, 0.06]].map(h => h.map(v => typeof v === 'string' ? new T.Color(v) : v));
const A = new T.Color(), B = new T.Color();
function hour(t) {
  let i = 1; while (i < HOUR.length - 1 && t > HOUR[i][0]) i++; const a = HOUR[i - 1], b = HOUR[i], f = smooth(a[0], b[0], t), c = (n, o) => o.copy(a[n]).lerp(b[n], f);
  c(1, DAY.top.value); c(2, DAY.low.value); c(3, DAY.haze.value); c(4, DAY.sunC.value); c(5, A); c(6, DAY.deep.value); DAY.warm.value = mix(a[7], b[7], f); const e = mix(a[8], b[8], f);
  DAY.sun.value.set(t < 0.5 ? 0.1 : 0.02, Math.sin(e), -Math.cos(e)).normalize(); scene.fog.color.copy(DAY.haze.value); sun.color.copy(A); sun.intensity = mix(2.75, 2.3, DAY.warm.value); hemi.color.copy(DAY.low.value).lerp(B.set('#ffffff'), 0.5); hemi.groundColor.set('#b3a784'); const end = DAY.dusk.value = smooth(0.925, 1, t); hemi.intensity = 1.95 - 0.6 * end; sun.intensity -= 0.85 * end;
}

// ---------- the page ----------
let anchors = [], labels = [];
function measure() {
  const stage = stageBox; if (!stage || !page && (!tale || !tale.isConnected)) return; const w = innerWidth, h = stage.clientHeight || innerHeight; if (bandH !== w + 'x' + h) { bandH = w + 'x' + h; all().forEach(o => { o.wide = 0; }); if (crisp > 0) crisp = 0; R.setPixelRatio(ratio); R.setSize(w, h, false); aim(w / h, h); }
  if (page) return;
  anchors = [...tale.querySelectorAll('[data-at]')].map(n => { const b = n.getBoundingClientRect(), y = b.top + scrollY; return { i: +n.dataset.at, a: y + Math.min(b.height / 2, h / 2) - h / 2, b: y + b.height - Math.min(b.height / 2, h / 2) - h / 2 }; }).sort((p, q) => p.a - q.a);
}
// back from a project: the page may need a moment to find its old height, so until then the river stays where the project is
function from() { const g = where(); if (!leave || leave.met) return g; if (Math.abs(g - leave.i) < 0.45 || performance.now() > leave.end) { leave.met = true; return g; } return leave.i; }
let rows = null;      // the page tells which place belongs to a height, so that the wheel and the page agree
function where() { const y = scrollY; if (rows) return rows(y); if (y <= anchors[0].b) return anchors[0].i; for (let i = 1; i < anchors.length; i++) { const p = anchors[i - 1], q = anchors[i]; if (y < q.a) return mix(p.i, q.i, smooth(0.04, 0.96, (y - p.b) / Math.max(1, q.a - p.b))); if (y <= q.b) return q.i; } return anchors[anchors.length - 1].i; }
const eye = v3(0, 0, 0), to = v3(0, 0, 0);
function pose(p) {
  const w = R.domElement.clientWidth || innerWidth, h = R.domElement.clientHeight || innerHeight, yaw = on1(track.yaw, p), tilt = on1(track.tilt, p), far = on1(track.far, p); let rx = on1(track.rx, p), ry = on1(track.ry, p); cam.fov = mix(on1(track.fov, p), stations[seen] && stations[seen].near && stations[seen].near.fov || (tall ? 44 : 36), tall || stations[seen] && stations[seen].near && stations[seen].near.fov ? gaze * gaze * (3 - 2 * gaze) : 0);
  eye.set(on1(track.x, p), on1(track.y, p), on1(track.z, p)); eye.y = Math.max(eye.y, ground(eye.x, eye.z) + 1.7); to.set(eye.x + Math.sin(yaw) * Math.cos(tilt) * far, eye.y + Math.sin(tilt) * far, eye.z - Math.cos(yaw) * Math.cos(tilt) * far);
  if (focus > 0.001 && target) { const k = focus * focus * (3 - 2 * focus), v = fit(target, w, h); e2.copy(v.to).addScaledVector(v.dir, v.D); eye.lerp(e2, k); to.lerp(v.to, k); rx = mix(rx, v.rx, k); ry = mix(ry, v.ry, k); }
  if (gaze > 0.001 && stations[seen] && stations[seen].near) { const k = gaze * gaze * (3 - 2 * gaze), n = stations[seen].near; eye.lerp(n.eye, k); eye.y = Math.max(eye.y, ground(eye.x, eye.z) + 1.6); to.lerp(n.to, k); rx = mix(rx, n.rect[0], k); ry = mix(ry, n.rect[1], k); }
  if ((page || leave) && !reduce) { eye.x += Math.sin(clock * 0.13) * 0.45 * focus; eye.y += Math.sin(clock * 0.17 + 1) * 0.16 * focus; }      // a slow drift, as if the reader sat in a boat too
  cam.position.copy(eye); cam.lookAt(to);
 cam.setViewOffset(w, h, -rx * w / 2, ry * h / 2, w, h); cam.updateMatrixWorld();
  return { w, h };
}
// a card stands beside the thing it is about: under it where there is room, else next to it. Its spot is found once for each state, so it does not run along with the river
let cards = {};
function roomOf(l, set) {
  const was = [gaze, seen, focus, target], w = R.domElement.clientWidth || innerWidth, h = R.domElement.clientHeight || innerHeight, b = [1e9, -1e9, 1e9, -1e9];
  set(); l().forEach(q => { tmp.copy(q).project(cam); const x = (tmp.x + 1) / 2 * w, y = (1 - tmp.y) / 2 * h; b[0] = Math.min(b[0], x); b[1] = Math.max(b[1], x); b[2] = Math.min(b[2], y); b[3] = Math.max(b[3], y); });
  [gaze, seen, focus, target] = was; pose(at); return b;
}
function put(n, b, foot, g, side, off = 0) {
  const w = innerWidth, h = innerHeight, m = w < 960 ? 12 : 28, W = n.offsetWidth, H = n.offsetHeight, top = 62, end = h - foot, inX = x => clamp(x, m, Math.max(m, w - W - m)), inY = y => clamp(y, top, Math.max(top, end - H)), cx = (Math.max(b[0], 0) + Math.min(b[1], w)) / 2, cy = (b[2] + b[3]) / 2;
  let x = W > w - 60 ? (w - W) / 2 : inX(cx - W / 2), y = b[3] + g; const right = Math.min(b[1], w) + g + 10, left = Math.max(b[0], 0) - g - 10 - W;
  if (side || y + H > end) { if (right + W <= w - m + 1) { x = Math.min(right + off, w - W - m); y = inY(cy - H / 2); } else if (left >= m) { x = left; y = inY(cy - H / 2); } else if (w > h) { x = cx < w / 2 ? w - W - m : m; y = inY(cy - H / 2); } else y = inY(y); }
  n.style.left = Math.round(x) + 'px'; n.style.top = Math.round(Math.max(top, y)) + 'px'; n.style.right = n.style.bottom = 'auto';
}
function beside() {
  const i = Math.round(at), s = stations[i];
  if (s && s.near) { const c = cards[i] ||= tale.querySelector(`[data-at="${i}"] details.stop__text`); if (c) { const k = [looks, c.open, innerWidth, innerHeight, c.offsetHeight].join(); if (c.stood !== k) { c.stood = k; put(c, roomOf(() => s.pts, () => { gaze = looks ? 1 : 0; seen = i; focus = 0; pose(i); }), innerWidth < 960 ? 58 : 34, 14); } } }
  const o = all().find(q => q.on), n = o && tale.querySelector('.sheet3d'); if (n) { const k = [o.key, innerWidth, innerHeight, n.offsetHeight].join(); if (n.stood !== k) { n.stood = k; put(n, roomOf(() => spread(o), () => { gaze = 0; focus = 1; target = o; pose(at); }), innerWidth < 960 ? 74 : 62, tall ? below(o, innerHeight) : 26, !tall, 34); } }
}
// ?fps in the address shows how fast this device draws: pictures per second and the slowest one of the last 2 seconds, and the sharpness it chose
const METER = /[?&]fps\b/.test(location.search), took2 = []; let board = null, sum2 = 0;
function meter(ms) { if (!(ms > 0) || ms > 1000) return; took2.push(ms); sum2 += ms; if (!board) { board = document.createElement('output'); board.style.cssText = 'position:fixed;left:8px;top:64px;z-index:99;padding:4px 9px;border-radius:8px;background:#201a14d9;color:#fff;font:600 13px/1.4 Inter,sans-serif;pointer-events:none'; document.body.appendChild(board); } if (sum2 < 2000) return; board.textContent = `${Math.round(took2.length / sum2 * 1000)} fps · slowest ${Math.round(Math.max(...took2))} ms · sharpness ${R.getPixelRatio().toFixed(1)} · step ${level}${flows === 'full' ? '' : ' · water ' + flows}`; took2.length = 0; sum2 = 0; }
// 1 step coarser or finer
let floor = 1; const tries = [];
// a coarser picture is kept only if it helps: the mean time before and after are compared at the same place, and if nothing is won the sharpness comes back
const SHARP = [2, 2, 1.7, 1.5, 1.35, 1.2], trial = { sum: 0, n: 0, was: 0, at: 0, open: false }; let hold = 5, again = 0;
function judge(w, h) {
  const mean = trial.sum / trial.n; trial.open = false; if (Math.abs(at - trial.at) > 0.12 || mean < 17.4 || mean < trial.was * 0.95) return;
  hold = level - 1; trial.at = at; ratio = SHARP[Math.min(level, hold)]; frames = 0; slow = 16; trial.sum = trial.n = 0; calm = performance.now() + 400; R.setPixelRatio(ratio); R.setSize(w, h, false); if (shine) shine.draw(scene, cam); else R.render(scene, cam);
}
function step(to, w, h) {
  const down = to > level, dull = devicePixelRatio >= 2 && small; if (dull) { if (to === 5 && down && hold < 5 && again < 2 && Math.abs(at - trial.at) > 1) { hold = 5; again++; } trial.open = down && SHARP[Math.min(to, hold)] < SHARP[Math.min(level, hold)] && trial.n > 20; trial.was = trial.sum / (trial.n || 1); trial.at = trial.open ? at : trial.at; trial.sum = trial.n = 0; } level = to; frames = 0; slow = 16; if (small) calm = performance.now() + 400; if (level === 4 && down) shadows(false); else if (level === 3 && !down) shadows(true); if (shine) shine.calm(level); if (!(level > (shine ? 0 : 1) || small)) return;
  ratio = dull ? SHARP[Math.min(level, hold)] : Math.max(0.75, ratio * (level > 3 ? 0.88 : 0.85));      // on a sharp small screen steps on the edges are seen at once
  R.setPixelRatio(ratio); R.setSize(w, h, false); if (shine) shine.draw(scene, cam); else R.render(scene, cam);      // a new size empties the canvas, so it is filled again at once, and by the same way: the other way needs all shaders anew, seconds of standing still
}
// a phone screen that shows 120 pictures a second gets 60, evenly: a pace that changes between 120 and 60 looks jerky. How quick the screen is, is read from the shortest gaps
let raw = 0, twice = false; const gaps = [];
function pace(now) { if (gaps.length < 40) { if (raw && now > raw) gaps.push(now - raw); raw = now; if (gaps.length === 40) { gaps.sort((a, b) => a - b); if (gaps[6] < 9.5) twice = true; } } return twice && now - last < 13; }
const wet = (x, z) => ground(x, z) < -0.12;
function frame(now) {
  raf = 0; if (!page && (!tale || !tale.isConnected)) return;
  if (page && now - last < (small ? 31 : 15)) { raf = requestAnimationFrame(frame); return; }      // behind the words it may be calmer
  if (small && !page && pace(now)) { raf = requestAnimationFrame(frame); return; }
  // on a slow machine the camera and the boat take several small steps for one picture
  const gap = clamp((now - last) / 1000 || 0.016, 0, 0.3), dt = Math.min(gap, 0.05), steps = Math.ceil(gap / 0.03) || 1, ds = gap / steps; last = now; if (!reduce) clock += dt; U.time.value = clock;
  const led = !page && lead !== null, goal = page ? page.i : led ? lead : from();
  // the camera goes with the hand, a little behind it: a wheel's steps and a finger's jerks come out as 1 even movement
  if (at === null || reduce || Math.abs(goal - at) > 6) { at = goal; av = 0; } else if (led) { const was = at; at += (goal - at) * (1 - Math.exp(-gap * 16)); av = gap ? (at - was) / gap : 0; } else for (let i = 0; i < steps; i++) { const d = goal - at, top = 0.6 + Math.abs(d) * 0.9; av += (clamp(d * 3.4, -top, top) - av) * (1 - Math.exp(-ds * 11)); at += av * ds; if (Math.abs(d) < 0.0004 && Math.abs(av) < 0.001) { at = goal; break; } }
  at = Math.max(0, Math.min(stations.length - 1, at));      // a little too far at either end of the way would be a place that does not exist
 
  const on = page ? page.o : all().find(o => o.on); if (page) { page.o.on = true; target = on; focus = Math.max(focus, page.near); } else if (on) { target = on; if (Math.abs(goal - stations.findIndex(s => s.shore && s.shore.items.includes(on))) > 0.3) wake(null); } if (!page || focus < 1) focus = reduce ? +!!on : clamp(focus + (on ? gap * 1.5 : leave ? -Math.min(gap, 0.05) * 0.62 : -gap * 1.5)); if (leave && (on || !focus)) leave = null;
  if (looks && (Math.abs(goal - seat) > 0.12 || gaze > 0.4 && cards[seen] && !cards[seen].open)) look(null); gaze = reduce ? +looks : clamp(gaze + (looks ? gap : -gap) / 1.6);
  const { w, h } = pose(at); if (!page) beside(); const t = clamp(at / (stations.length - 1), 0, 1); hour(t);
  const cz = cam.position.z, ahead = (z, back, far) => cz - z > back && cz - z < far; river.reach(cz + 40); chunks.forEach(c => { const d = cz - c.userData.z; const u = c.userData; c.visible = (!u.lay || u.lay === VILLAGE.now) && d > -(u.r ? 32 : 60) && d < (u.reach ? u.reach * (u.reach < 100 ? 1 : level > 2 ? 0.7 : level || small ? 0.8 : 1) : small ? 170 : 215); if (u.far && c.visible) c.geometry = d < (level > 2 ? 20 : level || small ? 32 : 52) ? u.near : u.far; });
  // seen from the case studies the ducks by the island would sit on the roof of the stage, so they are gone by then
  places.forEach(o => { const on = ahead(o.p.z, -14, small ? 72 : 95); o.m.g.visible = on; if (on) o.m.act(clock, o === mill && stations[seen] && stations[seen].stand ? gaze : 0); }); ex.act(clock, cz); spring.g.visible = cz < 135; wild.act(clock, cz); by.forEach(o => { o.g.visible = Math.abs(cz - 26 - o.g.position.z) < (level ? 34 : 60); if (o.s) { const k = 1 - smooth(8.4, 8.75, at); if (k < 0.01) o.g.visible = false; else o.g.scale.setScalar(o.s * k); } if (o.g.visible) o.act(0, clock, 0, 0); }); port.forEach(o => { const near = Math.abs(at - 9) < 1.4 && ahead(o.g.position.z, -9, 90), gone = target && target.key in { 'uph-transit': 1, insurance: 1 } && o.n !== 'egrets' && !(o.n === 'quay' && !(tall && target.key === 'uph-transit')) ? smooth(0, 0.75, focus) : 0; o.g.visible = near && gone < 0.99; if (!o.g.visible) return; o.g.scale.setScalar(o.big * (1 - gone) + 0.0001); o.act(o.n === 'ducks' ? clock * 0.5 : clock, clock, 0, 0); if (o.n === 'ducks') o.g.position.y = swell(o.g.position.x, o.g.position.z, clock) + 0.03; }); U.wind.value = 1.1 + 0.45 * Math.sin(clock * 0.31) + 0.25 * Math.sin(clock * 0.83) + (over || on ? 0.35 : 0);
  // the red sail comes down the river with the reader, at the speed of a boat, and lies still at the case studies. It turns before it sails up the river again, and not for a few metres. Where a place needs the water it stays far behind.
  // Past the projects it already lies out on the open water: the reader comes by it, it never chases the reader through the bridge and the lotuses
  { const away = smooth(8.25, 8.85, at), out = at > 10.6, back = mix(tall ? 27 : 23, 27, smooth(390, 440, cz)) + away * (tall ? 52 : 46), quay = Math.max(stations[8].eye.z - 21, stations[9].eye.z - 45 - (tall ? 58 : 48)), aimZ = at > 8.85 && at < 10.6 ? quay : Math.max(at < 1 ? 18 : 6, at > 7.5 && at < 10.6 ? Math.min(quay, cz - back) : cz - back), d = aimZ - bs.z, hid = at > 9.7;
    if (bs.z === null || reduce || hid || Math.abs(d) > 95) { bs.z = aimZ; bs.v = 0; bs.turn = 0; bs.down = true; } else for (let i = 0; i < steps; i++) { const d = aimZ - bs.z, top = 4.5 + Math.abs(d) * 0.42; const way = d < 0 && d > -9 && bs.down ? 0 : clamp(d * 0.8, -top, top), t1 = bs.turn; if (way && Math.abs(d) > 1.5) bs.down = d > 0; bs.turn = clamp(t1 + (bs.down ? -ds : ds) * 0.7); bs.v += (way * (way < 0 ? smooth(0.35, 1, t1) : 1 - smooth(0, 0.65, t1)) - bs.v) * (1 - Math.exp(-ds * 1.4)); bs.z += bs.v * ds; if (bs.z > cz - 12) bs.z = cz - 12; }
    const lane = z => midX(z) + course(z) * half(z), bz = bs.z, x = lane(bz), slope = (lane(bz + 1.5) - lane(bz - 1.5)) / 3;
    boat.g.position.set(out ? tall ? 3.4 : 10 : x, 0.3, out ? 425 : bz); boat.g.rotation.set(0, -Math.atan2(1, slope) + 0.42 + Math.PI * smooth(0, 1, bs.turn), 0); boat.g.visible = out ? cz > 420 : !hid && cz - bz < 110; if (boat.g.visible) boat.act(clock, Math.abs(bs.v), U.wind.value, dt); }
  stations.forEach((s, i) => { if (!s.shore) return; const near = Math.abs(at - i) < (level ? 1.15 : 1.4), see = clamp((0.45 - Math.abs(at - i)) / 0.3); s.shore.items.forEach((o, n) => { o.g.visible = near && ahead(o.g.position.z, -9, small ? 78 : 95); if (!o.g.visible) return; if (o.on) o.w += reduce ? 9 : dt; else o.w = 0; o.h = mix(o.h || 0, +(over === o.key || o.on), 1 - Math.exp(-dt * 3)); o.act(0, clock + n, o.w, o.h); const gone = target && target !== o && !o.stays && s.shore.items.includes(target) ? smooth(0, 0.75, focus) : 0; o.g.scale.setScalar(o.big * (1 - gone) + 0.0001); if (gone > 0.99) o.g.visible = false; }); if (Math.abs(at - i) < 0.7 || s.shore.shown) { s.shore.shown = Math.abs(at - i) < 0.7; label(s.shore, see, w, h); } if (s.shore.name === 'pond') { weed.g.visible = near; life.g.visible = near; more.g.visible = near; if (near) { weed.act(clock, [...s.shore.items, ...more.lots.filter(o => o.on)], tall, focus, wet); more.act(clock, focus); life.act(clock, tall, h * ratio / 150); } } });
  sun.target.position.set(to.x, 0, to.z); const q = sun.shadow.camera, r = tall ? 17 : 21; if (q.right !== r) { Object.assign(q, { left: -r, right: r, top: r, bottom: -r }); q.updateProjectionMatrix(); } const g = 1.5; sun.target.position.x = Math.round(to.x / g) * g; sun.target.position.z = Math.round(to.z / g) * g; sun.position.copy(sun.target.position).add(tmp.set(-16, 30, 20)); 
  R.shadowMap.needsUpdate = tick++ % (level > 2 ? 6 : level || small ? 4 : 1) === 0; sow(cam, sun); settle(scene); stir(cam, shown); roll(R);
  if (tick % 12 === 1) clouds(); if (glass) { if (level < 1 && !reduce) glass(cam); else GLASS.uMirOn.value = 0; }
  haze.act(cam, h * ratio / 900, cz - 26);
  if (shine) drawn = shine.draw(scene, cam); else { R.render(scene, cam); drawn = null; }
  // on a phone the picture gets as sharp as the screen when the view has come to rest at a house or a project, and is quick again on the way
  if (small && !page && devicePixelRatio > 2 && crisp >= 0) { const rest = level < 3 && (gaze === 1 || focus === 1), late = crisp && now > calm && slow > 18.2 && frames > 36; if (rest && !late ? !crisp : crisp) { crisp = late ? -1 : +!crisp; frames = 0; slow = 16; calm = now + 500; R.setPixelRatio(crisp > 0 ? Math.min(devicePixelRatio, 2.6) : ratio); R.setSize(w, h, false); R.render(scene, cam); } }
  // a slow machine gets a coarser picture, not a slower page; and the sharp one comes back when there is room again
  if (now - (frame.t || now) > 0 && document.visibilityState === 'visible') { const ms = now - frame.t; if (ms < 200 && now > calm) { slow = slow * 0.96 + Math.min(ms, 50) * 0.04; frames++; if (frames > 6) { trial.sum += Math.min(ms, 50); trial.n++; } }
    if (trial.open && trial.n >= 40) judge(w, h);
    if (!trial.open && frames > (small ? 36 : 60) && slow > (small ? 18.2 : 20) && level < 5 && !(crisp > 0)) step(level + 1, w, h);
    else if (small && level > floor && frames > 300 && slow < 17.4 && Math.abs(av) < 0.01 && !(crisp > 0)) { floor = Math.max(floor, (tries[level - 1] = (tries[level - 1] || 0) + 1) > 2 ? level : floor); if (level > floor) step(level - 1, w, h); } }
  if (METER) meter(now - frame.t);
  frame.t = now;
  if (!document.hidden) raf = requestAnimationFrame(frame);
}
// a name belongs to its thing: it goes with the thing, and is seen the more, the nearer the reader is to that place
function label(q, see, w, h) {
  const here = see > 0; if (q.box && q.boxOn !== here) { q.boxOn = here; q.box.classList.toggle('is-here', here); }
  const at = q.items.map(o => { const l = labels[o.key]; if (!l) return null; const near = see > 0.5, much = (see * see * (3 - 2 * see)).toFixed(2); if (l.isNear !== near) { l.isNear = near; l.classList.toggle('is-near', near); } if (l.seen !== much) { l.seen = much; l.style.setProperty('--see', much); } tmp.copy(o.home); tmp.y -= 0.5; tmp.z += o.front ? o.front * o.big : q.name === 'pond' ? 1.5 : q.name === 'shop' ? 1.3 : 0.7; tmp.project(cam); if (here && !o.wide) { o.wide = l.offsetWidth; o.high = l.offsetHeight; } return { l, x: (tmp.x + 1) / 2 * w, y: (1 - tmp.y) / 2 * h, w: o.wide || 0, h: o.high || 0 }; }).filter(Boolean);
  // names side by side make room for each other
  if (here) at.forEach((a, i) => at.slice(i + 1).forEach(b => { const need = (a.w + b.w) / 2 + 10 - Math.abs(a.x - b.x); if (need > 0 && Math.abs(a.y - b.y) < (a.h + b.h) / 2 + 3) { const s = a.x < b.x ? -1 : 1; a.x += s * need / 2; b.x -= s * need / 2; } }));
  if (here && w < 700) { at.forEach(a => { const m = a.w / 2 + 6; a.x = clamp(a.x, m, w - m); }); at.forEach((a, i) => at.slice(i + 1).forEach(b => { const up = a.y < b.y ? a : b, low = up === a ? b : a; if (Math.abs(a.x - b.x) < (a.w + b.w) / 2 + 4 && low.y - up.y < up.h + 3) low.y = up.y + up.h + 3; })); const end = h - 90; at.forEach(a => { a.y = Math.min(a.y, end - a.h); }); }      // the foot of the screen belongs to the name of the place and the arrow
  at.forEach(a => { const to = `translate(-50%,0) translate(${a.x.toFixed(1)}px,${a.y.toFixed(1)}px)`; if (a.l.stands !== to) { a.l.stands = to; a.l.style.transform = to; } });
}
const all = () => stations.filter(s => s.shore).flatMap(s => s.shore.items);
function wake(key) {
  if (!tale) return;
  const was = all().find(o => o.on); all().forEach(o => { o.on = false; }); tale.querySelectorAll('.sheet3d').forEach(n => n.remove()); Object.values(labels).forEach(l => l.querySelector('button').setAttribute('aria-expanded', 'false')); document.documentElement.classList.remove('is-told');
  if (!key || (was && was.key === key)) return;
  const o = all().find(q => q.key === key), l = labels[key]; o.on = true; o.w = 0.001; l.querySelector('button').setAttribute('aria-expanded', 'true');
  const c = document.createElement('div'); c.className = 'sheet3d'; const b = document.createElement('strong'); b.textContent = l.querySelector('button').textContent; c.appendChild(b); [...l.querySelector('.item__more').children].forEach(n => c.appendChild(n.cloneNode(true)));
  const x = document.createElement('button'); x.type = 'button'; x.className = 'sheet3d__x'; x.setAttribute('aria-label', 'Close'); x.textContent = '×'; x.onclick = () => { wake(null); l.querySelector('button').focus({ preventScroll: true }); }; c.appendChild(x); l.closest('.shore').querySelector('.shore__in').appendChild(c); document.documentElement.classList.add('is-told');
  new Image().src = `images/river/places/${key}${innerWidth >= 1200 ? '-wide' : ''}.webp`;      // the same place waits behind its page
}
// a tap on a house by the river: the reader turns to it and comes closer, and its card opens. Another tap, Esc or going on turns back
let looks = false, seen = 0, gaze = 0, seat = 0;
function look(i, own) {      // own: the card opens and shuts by itself, only the view is asked for
  const card = n => tale && tale.querySelector(`[data-at="${n}"] details`); if (i === null || looks && i === seen) { if (looks) { looks = false; const c = card(seen); if (c && !own) c.open = false; } return; }
  looks = true; if (seen !== i) gaze = 0; seen = i; seat = lead !== null ? lead : where(); const c = card(i); if (c && !own) setTimeout(() => { if (looks && seen === i) c.open = true; }, 320);
}
function house(e) { const i = Math.round(at || 0), s = stations[i]; if (!s || !s.near || Math.abs(at - i) > 0.45) return null; const b = R.domElement.getBoundingClientRect(); mouse.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); ray.setFromCamera(mouse, cam); return ray.ray.distanceToPoint(s.near.to) < 5.5 || s.hot && ray.ray.distanceToPoint(s.hot) < 5 ? i : null; }
const ray = new T.Raycaster(), mouse = new T.Vector2();
function hit(e) { const b = R.domElement.getBoundingClientRect(); mouse.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); ray.setFromCamera(mouse, cam); const i = Math.round(at || 0), s = stations[i]; if (!s || !s.shore || Math.abs(at - i) > 0.3) return null; let best = null, bd = 1e9; s.shore.items.forEach(o => { const c = o.home.clone(); c.y += o.size[1] * 0.45; const d = ray.ray.distanceToPoint(c), r = Math.max(o.size[0], o.size[1]) * 0.5; if (d < r && d / r < bd) { bd = d / r; best = o.key; } }); return best; }

let started = false, calm = 0, crisp = 0, resize, stageBox = null, page = null, making = null, cold = 0;
let focus = 0, target = null, leave = null; const e2 = v3(0, 0, 0), t2 = v3(0, 0, 0);

const quit = err => { console.warn('3D view is not available', err); document.documentElement.classList.remove('is-3d', 'is-live'); tale = null; page = null; making = null; window.dispatchEvent(new Event('river3d:off')); };
// the project of a page is read from the picture of its place, which waits there until the river itself is ready
const keyOf = () => { const i = document.querySelector('.file > .place img, body > .place img'); return document.querySelector('.scroll') && i ? i.getAttribute('src').split('/').pop().replace(/(-wide)?\.webp.*/, '') : null; };
function stageFor(host) { if (!stageBox) { stageBox = document.createElement('div'); stageBox.className = 'stage3d'; stageBox.setAttribute('aria-hidden', 'true'); stageBox.appendChild(document.createElement('canvas')); } if (stageBox.parentNode !== host) host.prepend(stageBox); return stageBox; }
function go() { bandH = 0; measure(); if (resize) resize.disconnect(); resize = new ResizeObserver(measure); if (tale) resize.observe(tale); resize.observe(stageBox); frames = 0; frame.t = 0; last = performance.now(); calm = last + 4000; if (raf) cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); }
// once a shape is on the graphics chip its copy in the page's memory is let go; shapes that change every moment keep theirs
let light = false;
function lighten() { if (light) return; light = true; forget(); const drop = function () { this.array = null; }, short = function () { this.array = this.array.subarray(0, 0).slice(); }, f = g => { if (!g || g.userData.live) return; if (!g.boundingSphere) g.computeBoundingSphere(); for (const a of [...Object.values(g.attributes), g.index]) if (a && a.onUpload) a.onUpload(a === g.index ? short : drop); }; scene.traverse(o => { f(o.geometry); f(o.userData.near); f(o.userData.far); }); R.domElement.addEventListener('webglcontextlost', () => { gone = true; quit('the graphics chip was reset'); }); }
let gone = false, working = false; const took = [], STEPS = 62;
const soon = f => setTimeout(f, 0), idle = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 400 }) : f => setTimeout(f, 60), tell = part => window.dispatchEvent(new CustomEvent('river3d:load', { detail: part }));
function work() {
  if (working || started) return; working = true; making = build(stageBox.firstChild); let n = 0; const t0 = performance.now();
  const tick = () => { if (gone) return; if (!tale && !want) { setTimeout(tick, 400); return; }
    try { const t = performance.now(); let s, m = t; do { s = making.next(); const q = performance.now(); took.push(Math.round(q - m)); m = q; n++; } while (!s.done && m - t < (tale ? 40 : 10)); tell(0.6 * Math.min(1, n / STEPS)); if (!s.done) { (tale ? soon : idle)(tick); return; }
      making = null; const t1 = performance.now(); lighten(); hour(tale ? 0 : Math.max(0, stations.findIndex(q => q.shore && q.shore.keys.includes(want))) / (stations.length - 1));
      // all shaders are handed over at once: the browser makes them side by side while the page stays free
      const go2 = () => { proof(); took.unshift('build ' + Math.round(t1 - t0), 'shaders ' + Math.round(performance.now() - t1), 'steps ' + n); started = true; cold = 1; working = false; after(); }; settle(scene); (R.compileAsync ? shine ? shine.ready(scene, cam) : R.compileAsync(scene, cam) : Promise.resolve()).then(go2, go2); tell(0.7); } catch (err) { quit(err); } };
  (tale ? soon : idle)(tick);
}
// some phones cannot draw the water and say nothing: 1 small picture with it and 1 without must differ, else a simpler water takes its place
let flows = 'full';
function proof() {
  if (shine) return;      // a big graphics chip draws by another way and has not this fault
  const gl = R.getContext(), shot = on => { river.visible = on; R.render(scene, cam); const d = new Uint8Array(64 * 48 * 4); gl.readPixels(0, 0, 64, 48, gl.RGBA, gl.UNSIGNED_BYTE, d); return d; }, same = () => { const a = shot(false), b = shot(true); let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 24) n++; return n < 150; };
  const tone = scene.fog, was = at, veil = R.shadowMap.needsUpdate; try { R.setPixelRatio(1); R.setSize(64, 48, false); aim(64 / 48, 48); river.reach(1e4); pose(9); river.reach(cam.position.z + 40); if (same()) { flows = 'plain'; river.material = plainWater(); if (same()) flows = 'none'; } } finally { river.visible = true; bandH = 0; at = was; scene.fog = tone; R.shadowMap.needsUpdate = veil; } took.unshift('water ' + flows);
}
function after() { if (tale) heat(); else if (want) behind(want); }
// each place is drawn once, very small, so that nothing stutters on the way down
function heat() { if (!cold) { open(); return; } if (working) return; working = true; const w = warm(), t0 = performance.now(); let n = 0; const tick = () => { if (gone) return; if (!tale) { working = false; after(); return; } try { const s = w.next(); tell(0.7 + 0.3 * n++ / stations.length); if (!s.done) { soon(tick); return; } } catch (err) { quit(err); return; } took.unshift('warm ' + Math.round(performance.now() - t0)); working = false; cold = 0; open(); }; tick(); }
// the river stays alive behind the scroll of a project
function behind(key, seen) {
  if (reduce || gone) return false; const root = document.documentElement;
  const show = () => { const s = stations.findIndex(q => q.shore && q.shore.keys.includes(key)); if (s < 0) return; const o = stations[s].shore.items.find(q => q.key === key), same = page && page.o === o; if (page && !same) page.o.on = false; page = { key, i: s, o, near: seen ? 0 : 1 }; if (!same && !seen) { focus = 1; at = s; } o.on = true; stageBox.classList.add('is-behind'); go(); requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('is-live'))); };
  if (started) { stageFor(document.body); show(); return true; }
  if (seen) return false;
  // opened from a link: made in small steps between the reader's own moves
  want = key; stageFor(document.body); work(); return true;
}
let want = null;

function arrive() {
  const next = document.querySelector('.tale'), root = document.documentElement; if (next === tale && next) return; if (gone) { if (next) quit('the graphics chip was reset'); return; } const key = next ? null : keyOf(); want = key;
  if (key) { root.classList.remove('is-3d', 'is-told'); if (resize) resize.disconnect(); tale = null; labels = {}; behind(key, page && page.key === key && focus < 1); return; }
  if (raf) cancelAnimationFrame(raf); raf = 0; tale = next; cards = {}; const back = next && page && started && focus > 0.5 && !reduce ? page : null; page = null; root.classList.toggle('is-3d', !!tale); root.classList.remove('is-told', 'is-live'); leave = back && { i: back.i, end: performance.now() + 1500 }; if (back) target = back.o; else { focus = 0; target = null; } over = null; if (resize) resize.disconnect(); if (!tale) { if (stageBox && stageBox.parentNode === document.body) stageBox.remove(); return; }
  // going to a project and back replaces the page, so the canvas is kept here and put back
  stageFor(tale).classList.remove('is-behind'); labels = {}; if (back) cold = 0; if (!started) work(); else heat();
}
// the river is ready: the painted picture goes, the names and the things can be tapped
function open() {
  const root = document.documentElement;
  tale.querySelectorAll('.item').forEach(l => { const k = l.querySelector('.item__more a').getAttribute('href').split('/').filter(Boolean).pop(), n = l.querySelector('.item__name'); labels[k] = l; const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-expanded', 'false'); while (n.firstChild) b.appendChild(n.firstChild); n.appendChild(b); b.addEventListener('click', e => { e.stopPropagation(); wake(k); }); });
  tale.querySelectorAll('.shore').forEach(s => { const i = s.querySelector('.shore__in'), a = i.querySelector('.item__more a'), k0 = a && a.getAttribute('href').split('/').filter(Boolean).pop(), q0 = stations.find(q => q.shore && q.shore.keys.includes(k0)); if (q0) { q0.shore.box = i; q0.shore.boxOn = null; } i.addEventListener('click', e => { if (e.target.closest('a,button,.peek,.sheet3d')) return; const k = hit(e); wake(k); }); i.addEventListener('pointermove', e => { over = e.pointerType === 'mouse' ? hit(e) : null; i.style.cursor = over ? 'pointer' : ''; }); i.addEventListener('pointerleave', () => { over = null; }); });
  const river3 = e => !e.target.closest('a,button,details,.shore__in,.gate__words,.dusk__words'); tale.addEventListener('click', e => { if (!river3(e)) return; const i = house(e); if (i !== null) look(i); else if (looks) look(null); }); tale.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { const c = river3(e) && house(e) !== null ? 'pointer' : ''; if (tale.style.cursor !== c) tale.style.cursor = c; } });
  looks = false; gaze = 0; all().forEach(o => { o.on = false; }); at = leave ? leave.i : null; go(); root.classList.add('is-drawn');
}
// everything goes to the graphics chip before the page is shown, so that nothing stutters on the way down
function* warm() { roll(R); R.setPixelRatio(1); R.setSize(96, 64, false); scene.traverse(o => { o.visible = true; }); hour(0); aim(1.5, 64); for (let i = 0; i < stations.length; i += 1) { pose(i); R.shadowMap.needsUpdate = i % 4 === 0; scene.traverse(o => { if (o.userData.far) o.geometry = i % 2 ? o.userData.near : o.userData.far; }); settle(scene); shine ? shine.draw(scene, cam) : R.render(scene, cam); yield; } }
document.addEventListener('visibilitychange', () => { if (!document.hidden && started && (page || tale && !cold) && !raf) { last = performance.now(); frame.t = 0; raf = requestAnimationFrame(frame); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && tale && started && !cold) { wake(null); look(null); } });
window.__river = { get at() { return at; }, get R() { return R; }, get river() { return river; }, get scene() { return scene; }, get cam() { return cam; }, get boat() { return boat && boat.g; }, get by() { return [...by.map(o => o.g), ...places.map(o => o.m.g)]; }, stations, info: () => drawn || R.info.render, wake, get ratio() { return ratio; }, get level() { return level; }, set rows(f) { rows = f; }, get want() { return lead; }, set want(v) { lead = v; }, jump(p) { at = p; }, look, behind, took, get flows() { return flows; }, get focus() { return focus; }, get gaze() { return gaze; } };
if (window.document$ && window.document$.subscribe) window.document$.subscribe(arrive); else arrive();
