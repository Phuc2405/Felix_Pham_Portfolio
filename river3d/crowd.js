// Hundreds of small parts that move on their own (limbs, oars, baskets) are drawn together, one call for each material. The parts stay where they are in the scene and only say where they stand; what is drawn is one big shape.
import { T, paint, fringe } from './lib.js';
const twins = new Map(); let now = 0; const all = [], sets = [], flocks = new Map();
const twin = m => { if (!twins.has(m)) twins.set(m, paint(m.userData.o)); return twins.get(m); };
const DEPTH = () => new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking });
// the same shape under another name: a group of plants then keeps its own list of what to read, which is not set up again for each group in each picture
const seen = new Set(); function own(g) { if (!g || g.userData.live) return g; if (!seen.has(g)) { seen.add(g); return g; } if (!g.boundingSphere) g.computeBoundingSphere(); const c = new T.BufferGeometry(); for (const n in g.attributes) c.setAttribute(n, g.attributes[n]); c.setIndex(g.index); c.boundingSphere = g.boundingSphere.clone(); return c; }
export function crowd(scene, small) {
  const by = new Map(), lone = DEPTH();
  scene.traverse(o => {
    if (o.isInstancedMesh) { const u = o.userData; if (u.far) { u.near = own(u.near); u.far = own(u.far); o.geometry = u.near; } else o.geometry = own(o.geometry); if (o.castShadow) o.customDepthMaterial = u.frond ? (sets.fringe ||= fringe(DEPTH())) : lone; if (o.material.userData.o) { const m = o.material; o.material = m.userData.many ||= paint(m.userData.o); } return; }
    const g = o.geometry, m = o.material; if (o.isMesh && m.userData && m.userData.flock) { if (!flocks.has(g)) flocks.set(g, { m, l: [] }); flocks.get(g).l.push(o); return; } if (!o.isMesh || !m.userData || !m.userData.o || m.transparent || !g.index || g.userData.live || o.userData.far || o.userData.z !== undefined || !g.attributes.gp) return;
    if (!g.boundingSphere) g.computeBoundingSphere(); const casts = o.castShadow && !(small && g.boundingSphere.radius < 0.3), names = Object.keys(g.attributes).sort(), key = [m.uuid, casts, o.receiveShadow, ...names.map(n => n + g.attributes[n].itemSize + g.attributes[n].array.constructor.name)].join();
    if (!by.has(key)) by.set(key, { m, casts, takes: o.receiveShadow, l: [] }); by.get(key).l.push(o);
  });
  // wings and birds: 1 small shape many times
  for (const [g, k] of flocks) { const b = k.b = new T.InstancedMesh(g, k.m, k.l.length); b.frustumCulled = false; b.matrixAutoUpdate = false; b.instanceMatrix.setUsage(T.DynamicDrawUsage); k.l.forEach(o => { o.layers.mask = 0; }); scene.add(b); }
  for (const { m, casts, takes, l } of by.values()) {
    if (l.length < 3) continue;
    const shapes = new Map(); let n = 0, ni = 0; l.forEach(o => { const g = o.geometry; if (!shapes.has(g)) { shapes.set(g, 0); n += g.attributes.position.count; ni += g.index.count; } });
    const b = new T.BatchedMesh(l.length, n, ni, twin(m)); b.castShadow = casts; b.receiveShadow = takes; b.colorTexture = null; b.frustumCulled = false; b.matrixAutoUpdate = false; b.boundingSphere = new T.Sphere(); if (casts) b.customDepthMaterial = m.userData.o?.sprig ? (sets.fringe2 ||= fringe(DEPTH())) : (sets.depth ||= DEPTH());
    for (const g of shapes.keys()) { const id = b.addGeometry(g); shapes.set(g, id); b.getBoundingSphereAt(id, new T.Sphere()); }
    b.geometry.boundingSphere = new T.Sphere(); l.forEach(o => { o.layers.mask = 0; all.push({ o, b, id: b.addInstance(shapes.get(o.geometry)), on: true }); }); thrifty(b); sets.push(b); scene.add(b);
  }
}
export const shown = o => o.userData.now === now;
// the shapes live in the big one now
export const forget = () => all.forEach(({ o }) => { o.geometry.attributes = {}; });
// where things stand, worked out only for what is shown: most of the river is out of sight at any moment
// what has not moved since the last picture keeps its place: 10 numbers are looked at instead of a new matrix
function stirred(o) { const p = o.position, q = o.quaternion, s = o.scale, l = o.userData.last ||= new Float64Array(10).fill(NaN); if (l[0] === p.x && l[1] === p.y && l[2] === p.z && l[3] === q.x && l[4] === q.y && l[5] === q.z && l[6] === q.w && l[7] === s.x && l[8] === s.y && l[9] === s.z) return false; l[0] = p.x; l[1] = p.y; l[2] = p.z; l[3] = q.x; l[4] = q.y; l[5] = q.z; l[6] = q.w; l[7] = s.x; l[8] = s.y; l[9] = s.z; return true; }
// the list of what to draw is sent to the graphics chip only when it differs from the one it has
function thrifty(b) { const make = b.onBeforeRender; let n = -1; const had = new Uint32Array(b._indirectTexture.image.data.length); b.onBeforeRender = function (...a) { const t = b._indirectTexture, v = t.version, w = t.source.version; make.apply(b, a); const l = t.image.data, c = b._multiDrawCount; let same = n >= c && w > 0; for (let i = 0; same && i < c; i++) if (l[i] !== had[i]) same = false; if (same) { t.version = v; t.source.version = w; } else { n = c; for (let i = 0; i < c; i++) had[i] = l[i]; } }; }
function walk(o, moved) { if (!o.visible) return; if (o.userData.now !== now - 1) moved = true; o.userData.now = now;      // out of sight until now: what it hangs on may have gone elsewhere
  if (o.matrixAutoUpdate && stirred(o)) o.updateMatrix(); if (o.matrixWorldNeedsUpdate || moved) { o.userData.moved = now; o.parent ? o.matrixWorld.multiplyMatrices(o.parent.matrixWorld, o.matrix) : o.matrixWorld.copy(o.matrix); o.matrixWorldNeedsUpdate = false; moved = true; } const c = o.children; for (let i = 0; i < c.length; i++) walk(c[i], moved); }
export function settle(scene) { now++; walk(scene, false); for (const e of all) { const on = e.o.userData.now === now; if (on !== e.on) { e.on = on; e.b.setVisibleAt(e.id, on); } if (on && (e.o.userData.moved === now || !e.set)) { e.set = true; e.b.setMatrixAt(e.id, e.o.matrixWorld); } } for (const { b, l } of flocks.values()) { let n = 0; for (const o of l) if (o.userData.now === now) b.setMatrixAt(n++, o.matrixWorld); b.count = n; b.visible = n > 0; b.instanceMatrix.needsUpdate = true; } for (const b of sets) b.visible = true; }
// Corners that 2 or more triangles share are kept once, so the graphics chip works each of them out once and not up to 6 times. Nothing is rounded: only corners that are equal in everything become 1.
let table = new Int32Array(1 << 16);
export function weld(g) {
  if (!g || g.index || g.userData.live || !g.attributes.gp || g.drawRange.count !== Infinity) return 0;
  const names = Object.keys(g.attributes), n = g.attributes.position.count, views = names.map(k => { const a = g.attributes[k]; return { a, w: a.itemSize * a.array.BYTES_PER_ELEMENT / 4, v: new Uint32Array(a.array.buffer, a.array.byteOffset, a.array.byteLength >> 2) }; }); if (views.some(q => q.w % 1 || q.v.length !== q.w * n)) return 0;
  let size = 1 << 12; while (size < n * 2) size *= 2; if (table.length < size) table = new Int32Array(size); const mask = size - 1, keep = new Uint32Array(n), index = n > 65535 ? new Uint32Array(n) : new Uint16Array(n); table.fill(0, 0, size); let m = 0;
  for (let i = 0; i < n; i++) { let h = 17; for (const { v, w } of views) for (let j = i * w, e = j + w; j < e; j++) { h = Math.imul(h ^ v[j], 0x9E3779B1); h ^= h >>> 15; } h = (h ^ h >>> 13) & mask;
    for (;;) { const s = table[h]; if (!s) { table[h] = m + 1; keep[m] = i; index[i] = m++; break; } const o = keep[s - 1]; let same = true; for (let q = 0; same && q < views.length; q++) { const { v, w } = views[q]; for (let j = 0; j < w; j++) if (v[o * w + j] !== v[i * w + j]) { same = false; break; } } if (same) { index[i] = s - 1; break; } h = h + 1 & mask; } }
  for (const { a, w, v } of views) { const out = new Uint32Array(m * w); for (let i = 0; i < m; i++) { const o = keep[i] * w; for (let j = 0; j < w; j++) out[i * w + j] = v[o + j]; } a.array = new a.array.constructor(out.buffer); a.count = m; }
  g.setIndex(new T.BufferAttribute(index, 1)); return n - m;
}
