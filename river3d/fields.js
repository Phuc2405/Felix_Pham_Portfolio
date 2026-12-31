// Plants and peaks stand in strips along the river. What is alike is drawn in 1 call: the strips in view are written behind each other into 1 list, the near ones first, and only when another strip comes into view.
import { T } from './lib.js';
const kinds = [], eye = new T.Frustum(), M = new T.Matrix4(), D = new T.Vector3(), Q = new T.Vector3();
export function gather(scene) {
  const by = new Map(), found = []; scene.traverse(o => { if (o.isMesh && (o.userData.leafy || o.userData.field)) found.push(o); });
  for (const o of found) {
    o.updateWorldMatrix(true, false); const geo = o.userData.near || o.geometry, key = [geo.uuid, o.material.uuid, o.castShadow].join(); if (!by.has(key)) by.set(key, { geo, far: o.userData.far || null, mat: o.material, casts: o.castShadow, parts: [], total: 0, now: '' });
    const k = by.get(key), n = o.isInstancedMesh ? o.count : 1, at = new Float32Array(n * 16); for (let i = 0; i < n; i++) { if (o.isInstancedMesh) { o.getMatrixAt(i, M); M.premultiply(o.matrixWorld); } else M.copy(o.matrixWorld); M.toArray(at, i * 16); }
    const b = o.isInstancedMesh ? o.boundingSphere : (geo.boundingSphere || geo.computeBoundingSphere(), geo.boundingSphere); k.parts.push({ o, n, at, tint: o.instanceColor ? o.instanceColor.array : null, ball: b.clone().applyMatrix4(o.matrixWorld), id: k.parts.length, d: 0, lit: false }); k.total += n;
  }
  for (const o of found) o.removeFromParent();
  for (const k of by.values()) {
    const make = geo => { const m = new T.InstancedMesh(geo, k.mat, k.total); m.frustumCulled = false; m.matrixAutoUpdate = false; m.castShadow = k.casts; m.instanceMatrix.setUsage(T.DynamicDrawUsage); if (k.parts[0].tint) m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(k.total * 3), 3).setUsage(T.DynamicDrawUsage); m.renderOrder = k.mat.userData.o.peak ? 3 : k.mat.userData.o.sway ? 1 : 0;
      // the shadow needs only the strips near the reader: they stand first in the list
      let all = 0; m.lit = 0; m.onBeforeShadow = () => { all = m.count; m.count = m.lit; }; m.onAfterShadow = () => { m.count = all; }; m.now = null; fill(m, k.parts.slice(0, 1), 0); m.now = null; scene.add(m); return m; };
    k.near = make(k.geo); k.wide = k.far ? make(k.far) : null; kinds.push(k);
  }
}
function fill(m, l, lit) {
  let now = lit + ':'; for (const p of l) now += p.id + ','; m.lit = 0; for (let i = 0; i < lit; i++) m.lit += l[i].n; if (m.now === now) return; m.now = now; let n = 0; const A = m.instanceMatrix, C = m.instanceColor;
  for (const p of l) { A.array.set(p.at, n * 16); if (C) C.array.set(p.tint, n * 3); n += p.n; } m.count = n; m.visible = n > 0; if (!n) return;
  A.clearUpdateRanges(); A.addUpdateRange(0, n * 16); A.needsUpdate = true; if (C) { C.clearUpdateRanges(); C.addUpdateRange(0, n * 3); C.needsUpdate = true; }
}
// which strips are to be drawn now: those the reader sees, and those whose shadow falls into the picture
const near = [], wide = [], order = (a, b) => b.lit - a.lit || a.d - b.d, count = l => { let n = 0; while (n < l.length && l[n].lit) n++; return n; };
export function sow(cam, sun) {
  cam.updateMatrixWorld(); eye.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); D.subVectors(sun.position, sun.target.position).normalize(); const r = sun.shadow.camera.right * 1.42;
  for (const k of kinds) { near.length = wide.length = 0;
    for (const p of k.parts) { const c = p.ball.center; if (!p.o.visible) continue; p.lit = false; if (k.near.castShadow) { Q.subVectors(c, sun.target.position); p.lit = Q.lengthSq() - Q.dot(D) ** 2 < (r + p.ball.radius) ** 2; } if (!p.lit && !eye.intersectsSphere(p.ball)) continue; p.d = c.distanceToSquared(cam.position); (k.wide && p.o.geometry === k.far ? wide : near).push(p); }
    near.sort(order); fill(k.near, near, count(near)); if (k.wide) { wide.sort(order); fill(k.wide, wide, count(wide)); } }
}
export const shadows = on => kinds.forEach(k => { for (const m of [k.near, k.wide]) if (m) m.castShadow = on && k.casts; });
