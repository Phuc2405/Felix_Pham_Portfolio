// Hundreds of small parts that move on their own (limbs, oars, baskets) are drawn together, one call for each material. The parts stay where they are in the scene and only say where they stand; what is drawn is one big shape.
import { T, paint } from './lib.js';
const twins = new Map(); let now = 0; const all = [], sets = [], flocks = new Map();
const twin = m => { if (!twins.has(m)) twins.set(m, paint(m.userData.o)); return twins.get(m); };
const DEPTH = () => new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking });
// the same shape under another name: a group of plants then keeps its own list of what to read, which is not set up again for each group in each picture
const seen = new Set(); function own(g) { if (!g || g.userData.live) return g; if (!seen.has(g)) { seen.add(g); return g; } if (!g.boundingSphere) g.computeBoundingSphere(); const c = new T.BufferGeometry(); for (const n in g.attributes) c.setAttribute(n, g.attributes[n]); c.setIndex(g.index); c.boundingSphere = g.boundingSphere.clone(); return c; }
export function crowd(scene, small) {
  const by = new Map(), lone = DEPTH();
  scene.traverse(o => {
    if (o.isInstancedMesh) { const u = o.userData; if (u.far) { u.near = own(u.near); u.far = own(u.far); o.geometry = u.near; } else o.geometry = own(o.geometry); if (o.castShadow) o.customDepthMaterial = lone; if (o.material.userData.o) { const m = o.material; o.material = m.userData.many ||= paint(m.userData.o); } return; }
    const g = o.geometry, m = o.material; if (o.isMesh && m.userData && m.userData.flock) { if (!flocks.has(g)) flocks.set(g, { m, l: [] }); flocks.get(g).l.push(o); return; } if (!o.isMesh || !m.userData || !m.userData.o || m.transparent || g.index || g.userData.live || o.userData.far || o.userData.z !== undefined || !g.attributes.gp) return;
    if (!g.boundingSphere) g.computeBoundingSphere(); const casts = o.castShadow && !(small && g.boundingSphere.radius < 0.3), names = Object.keys(g.attributes).sort(), key = [m.uuid, casts, o.receiveShadow, ...names.map(n => n + g.attributes[n].itemSize + g.attributes[n].array.constructor.name)].join();
    if (!by.has(key)) by.set(key, { m, casts, takes: o.receiveShadow, l: [] }); by.get(key).l.push(o);
  });
  // wings and birds: 1 small shape many times
  for (const [g, k] of flocks) { const b = k.b = new T.InstancedMesh(g, k.m, k.l.length); b.frustumCulled = false; b.matrixAutoUpdate = false; b.instanceMatrix.setUsage(T.DynamicDrawUsage); k.l.forEach(o => { o.layers.mask = 0; }); scene.add(b); }
  for (const { m, casts, takes, l } of by.values()) {
    if (l.length < 3) continue;
    const shapes = new Map(); let n = 0; l.forEach(o => { if (!shapes.has(o.geometry)) { shapes.set(o.geometry, 0); n += o.geometry.attributes.position.count; } });
    const b = new T.BatchedMesh(l.length, n, 0, twin(m)); b.castShadow = casts; b.receiveShadow = takes; b.colorTexture = null; b.frustumCulled = false; b.matrixAutoUpdate = false; b.boundingSphere = new T.Sphere(); if (casts) b.customDepthMaterial = (sets.depth ||= DEPTH());
    for (const g of shapes.keys()) { const id = b.addGeometry(g); shapes.set(g, id); b.getBoundingSphereAt(id, new T.Sphere()); }
    b.geometry.boundingSphere = new T.Sphere(); l.forEach(o => { o.layers.mask = 0; all.push({ o, b, id: b.addInstance(shapes.get(o.geometry)), on: true }); }); sets.push(b); scene.add(b);
  }
}
export const shown = o => o.userData.now === now;
// the shapes live in the big one now
export const forget = () => all.forEach(({ o }) => { o.geometry.attributes = {}; });
// where things stand, worked out only for what is shown: most of the river is out of sight at any moment
function walk(o, moved) { if (!o.visible) return; o.userData.now = now; if (o.matrixAutoUpdate) o.updateMatrix(); if (o.matrixWorldNeedsUpdate || moved) { o.parent ? o.matrixWorld.multiplyMatrices(o.parent.matrixWorld, o.matrix) : o.matrixWorld.copy(o.matrix); o.matrixWorldNeedsUpdate = false; moved = true; } const c = o.children; for (let i = 0; i < c.length; i++) walk(c[i], moved); }
export function settle(scene) { now++; walk(scene, false); for (const e of all) { const on = e.o.userData.now === now; if (on !== e.on) { e.on = on; e.b.setVisibleAt(e.id, on); } if (on) e.b.setMatrixAt(e.id, e.o.matrixWorld); } for (const { b, l } of flocks.values()) { let n = 0; for (const o of l) if (o.userData.now === now) b.setMatrixAt(n++, o.matrixWorld); b.count = n; b.visible = n > 0; b.instanceMatrix.needsUpdate = true; } for (const b of sets) b.visible = true; }
