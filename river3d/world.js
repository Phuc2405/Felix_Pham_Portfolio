// The country the river runs through: terraces and karst peaks at the source, villages, the delta, the sea.
import { T, Kit, MAT, NOISE, SKY, LOD, U, DAY, waterMat, sheet, rnd, reseed, v3, smooth, mix, clamp, blend, pick } from './lib.js';
import { GATE, TIPS } from './gate.js';
import { streaks, basket, thatch, person, walker, stroll, feeder, hoer, porter, waterer, hull, sack, sampan, hat, leafGeo, WOOD, BAMBOO, STRAW } from './things.js';
export { DAY };

// ---------- the ground ----------
const h2 = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
export const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); return mix(mix(h2(i, j), h2(i + 1, j), f), mix(h2(i, j + 1), h2(i + 1, j + 1), f), g); };
export const midX = q => bend(-q);
// the river winds from bank to bank round the houses: each stands in the hollow of a bend, close to the straight way of the reader, so the view need not turn to show it
const WINDS = [[-60, 0], [-28, 4], [46, -6.5], [124, 8], [162, -6.5], [202, 1], [262, -1.2]];
const bend = q => { const z = -q, low = (6 * Math.sin(q * 0.026 + 0.5) + 2.2 * Math.sin(q * 0.058)) * smooth(-440, -300, q); if (z >= 262) return low; if (z <= -60) return 0; let i = 0; while (z > WINDS[i + 1][0]) i++; const [a, u] = WINDS[i], [b, v] = WINDS[i + 1]; return mix(mix(u, v, smooth(a, b, z)), low, smooth(240, 262, z)); };
export const half = q => { const z = -q, k = [[60, 4.6], [54, 4.2], [42, 2.3], [0, 3.2], [-50, 5], [-84, 11], [-120, 7.5], [-160, 9], [-200, 8.5], [-245, 10], [-285, 18], [-328, 19], [-365, 19], [-404, 25], [-432, 52], [-452, 130], [-470, 330], [-900, 900]]; for (let i = 1; i < k.length; i++) if (z >= k[i][0]) return mix(k[i][1], k[i - 1][1], smooth(k[i][0], k[i - 1][0], z)); return 700; };
export const SMOKE = [];                                  // the roofs with a fire under them
export const PADS = [];                                   // flat ground for the scenes: x, z, r, y, and how sandy
// The village of the self projects: both banks come close together here and the bridge joins them.
// Two shapes, for a wide and for a tall window. line: z, middle and half width of the river; creek: x, z, radius of the side stream from the sluice; yard: trodden earth
// a yard with fields around it: trodden earth only where people walk (x, z, x, z, radius in the turned plane of the house), and small plots of rice with green banks up to the hill
const inYard = (p, x, z) => { const X = x - p.hx, Z = z - p.hz, c = Math.cos(p.a), s = Math.sin(p.a), lx = X * c - Z * s, lz = X * s + Z * c; let e = 9; for (const [ax, az, bx, bz, r] of p.yard) { const ux = bx - ax, uz = bz - az, t = clamp(((lx - ax) * ux + (lz - az) * uz) / (ux * ux + uz * uz || 1), 0, 1); e = Math.min(e, Math.hypot(lx - ax - ux * t, lz - az - uz * t) - r); } return [e + (noise(x * 0.9, z * 0.9) - 0.5) * 0.7, lx, lz]; };
export const VILLAGE = { x: midX(328) + 1, z: 328, now: null,
  wide: { line: [[24, 0, 19], [17, 1.5, 13], [10.5, 3.6, 5.4], [5, 4.6, 3.7], [0, 3.6, 4], [-6, 2.9, 4.6], [-11, 2, 6.5], [-17, 0, 12], [-24, 0, 19]], creek: [[-10.4, -6.2, 2.1], [-9.6, -3.4, 1.9], [-5, -2.2, 1.3], [1, -2, 1.5]], yard: [[-7.6, 5.4, 4], [-2, 5, 2.4], [11, 5, 2.6], [11, -5.4, 4.2], [11.6, 0, 2.2], [-4.6, -7.6, 2.6], [-15, 5, 2.4]] },
  tall: { line: [[24, 0, 19], [18, 0, 12], [13, 0, 5], [8.8, 0, 2.75], [4, -0.4, 2.2], [0, -0.75, 2], [-5, 0, 1.35], [-10, 0.35, 0.95], [-15, 0.3, 2.4], [-20, 0, 9], [-25, 0, 19]], creek: [[-3, -10.4, 1.6], [-2.4, -8.2, 1.4], [0, -6.4, 1.2]], yard: [[-4.4, 8.6, 2], [4.4, 8.6, 2], [3.6, 0.6, 2.8], [3.4, -10.4, 2.6], [-4.6, 0.4, 1.9], [4, 4.4, 1.6], [4.2, -5, 1.6]] } };
const row = (l, z, i) => { let k = 1; while (k < l.length - 1 && z < l[k][0]) k++; return mix(l[k][i], l[k - 1][i], smooth(l[k][0], l[k - 1][0], z)); };
// how far a point is from the water of the village, above 0 on land
function shore(v, x, z) { x -= VILLAGE.x; z -= VILLAGE.z; if (Math.abs(z) > 24) return -9; let d = Math.abs(x - row(v.line, z, 1)) - row(v.line, z, 2) + (noise(x * 0.5 + 20, z * 0.5) - 0.5) * 0.7; const c = v.creek; for (let i = 1; i < c.length; i++) { const [ax, az, ar] = c[i - 1], [bx, bz, br] = c[i], ux = bx - ax, uz = bz - az, t = clamp(((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz)); d = Math.min(d, Math.hypot(x - ax - ux * t, z - az - uz * t) - mix(ar, br, t)); } return d - 16 * smooth(14, 23, Math.abs(z)); }
const STEP = 1.25;
export function ground(x, z, info) {
  const o = x - midX(z), d = Math.abs(o) - half(z);
  let h, terr = -1, fr = 0;
  if (d < 0) h = -(0.1 + 1.5 * smooth(0, 3.4, -d));
  else {
    const H = mix(1.6, 19, smooth(250, 0, z)), t = smooth(6, 46, d) * (0.62 + 0.75 * noise(x * 0.035 + 4, z * 0.035)), raw = H * t;
    h = 0.5 * smooth(0, 1.5, d) + 0.3 * smooth(2, 8, d) + noise(x * 0.3, z * 0.3) * 0.16 * smooth(0.5, 3, d);
    if (z < 262 && raw > 0.4) { const f = raw / STEP; terr = Math.floor(f); fr = f - terr; h += (terr + smooth(0.74, 0.98, fr)) * STEP; } else h += raw;
  }
  if (z < -56) { const c = smooth(-66, -78, z + noise(x * 0.16, 3) * 5); h = mix(h, 17 + noise(x * 0.12, z * 0.12) * 6, c); if (c > 0.02) terr = -1; }
  let pad = 0, flat = 0;
  for (const p of PADS) { const q = 1 - smooth(p.r * 0.85, p.r * 1.45, Math.hypot((x - p.x) / (p.sx || 1), z - p.z)); if (q <= 0) continue; h = mix(h, p.y, q); flat = Math.max(flat, q * (p.sand ?? 1)); if (!p.yard) { pad = Math.max(pad, q * (p.sand ?? 1)); continue; }
    const [e, lx, lz] = inYard(p, x, z); pad = Math.max(pad, 1 - smooth(-0.3, 0.7, e)); if (q < 0.45 || d < 1.5) continue;
    if (e < 0.9) { terr = -1; continue; } const u = lx / 4.4 + 40.3, v = lz / 3.1 + 40.45 + Math.floor(u) * 0.37, b = Math.min((u % 1) * 4.4, (1 - u % 1) * 4.4, (v % 1) * 3.1, (1 - v % 1) * 3.1); terr = 60 + Math.floor(u) * 7 + Math.floor(v); fr = b < 0.24 ? 0.85 : 0.4; h += (1 - smooth(0.1, 0.34, b)) * 0.16 * q; }
  if (VILLAGE.now && Math.abs(z - VILLAGE.z) < 24 && d < 1.6) { const s = shore(VILLAGE[VILLAGE.now], x, z), v = s < 0 ? -(0.05 + 1.5 * smooth(0, 2.2, -s)) : 0.5 * smooth(0, 0.9, s) + 0.1 * smooth(1, 4, s) + noise(x * 0.4, z * 0.4) * 0.08 * smooth(0.5, 2, s); if (s > -5.5) h = Math.max(h, d > 0 ? mix(v, h, smooth(0, 1.6, d)) : v); if (info) { info.shore = s; } }
  if (info) { info.d = d; info.terr = terr; info.fr = fr; info.pad = pad; info.flat = flat; }
  return h;
}
function landColor(x, z, h, i) {
  const n = noise(x * 0.22, z * 0.22), m = noise(x * 0.05 + 9, z * 0.05 + 3);
  if (h < 0.02) return blend('#cbb98a', '#8fb2a4', -h * 0.8);
  let c;
  if (i.terr >= 0 && i.pad < 0.3) { const gold = h2(i.terr, Math.floor(m * 5)) > 0.42; c = i.fr > 0.72 ? blend('#8a7a45', '#6f8a4a', n) : gold ? blend('#e2bf5e', '#cfa646', n) : blend('#a5bd58', '#86a84f', n); if (i.fr < 0.1) c = blend(c, '#6f9048', 0.5); }
  else c = blend(blend('#98b166', '#7d9d5a', n), '#c2bf7e', m * 0.65);
  if (z < -61) return blend('#7d9d5a', '#a3b565', n);
  if (i.d < 1.3) c = blend('#d2b27c', c, smooth(0.2, 1.3, i.d + n * 0.5 - 0.3));
  if (i.pad > 0.02) c = blend(c, blend('#e6c78f', '#d8b67a', n), smooth(0.1, 0.8, i.pad + (n - 0.5) * 0.4));
  return c;
}
const Z0 = 474, Z1 = -118;
// the land of the village, a finer piece laid over the river bed
export function village(name, fine) {
  const v = VILLAGE[name], st = fine ? 0.5 : 0.66, nx = Math.ceil(43 / st), nz = Math.ceil(47 / st), p = [], c = [], ix = [], ok = [], col = new T.Color(), info = {}; VILLAGE.now = name;
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = midX(VILLAGE.z + 23.5 - j * st) - 21.5 + i * st, z = VILLAGE.z + 23.5 - j * st; info.shore = -9; const h = ground(x, z, info), s = info.shore, X = x - VILLAGE.x, Z = z - VILLAGE.z; p.push(x, h + 0.012, z); ok.push((s > -5 || info.d > -2.5) && info.d < 1.7);
    let pad = 0; for (const [a, b, r] of v.yard) pad = Math.max(pad, 1 - smooth(r * 0.6, r * 1.25, Math.hypot(X - a, Z - b))); col.set(landColor(x, z, h, { d: Math.max(s, 0), terr: -1, fr: 0, pad })); c.push(col.r, col.g, col.b); }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; if (ok[a] && ok[a + 1] && ok[b] && ok[b + 1]) ix.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals(); const m = new T.Mesh(g, MAT.land); m.receiveShadow = true;
  // green around the houses: tall plants behind and beside them, reeds along the water
  const out = [m], put = {}; reseed(name === 'wide' ? 611 : 612); const add = (n, X, Z, s) => { const x = X + VILLAGE.x, z = Z + VILLAGE.z; (put[n] ||= []).push([x, ground(x, z) - 0.05, z, s, rnd(6.283)]); };
  for (const [n, ...q] of GREEN[name]) add(n, ...q);
  const far = (X, Z, r) => v.yard.every(([a, b, q]) => Math.hypot(X - a, Z - b) > q * r) && Math.hypot(X - v.creek[0][0], Z - v.creek[0][1]) > (name === 'wide' ? 4.6 : 3.4);
  for (let i = 0; i < (fine ? 2600 : 1500); i++) { const X = rnd(-20, 20), Z = rnd(-20, 20), s = shore(v, X + VILLAGE.x, Z + VILLAGE.z); if (s > -0.45 && s < 0.35 && far(X, Z, 0.9)) add('reed', X, Z, rnd(0.35, 0.72)); else if (s > 1.4 && i % 9 === 0 && far(X, Z, 1.25)) add('bush', X, Z, rnd(0.35, 0.8)); else if (s > -0.3 && s < 0.5 && i % 5 === 0) add('rock', X, Z, rnd(0.3, 0.8)); }
  const M = new T.Matrix4(), Q = new T.Quaternion(), UP = v3(0, 1, 0), C = new T.Color();
  for (const [n, l] of Object.entries(put)) { const k = new T.InstancedMesh(n === 'stack' ? stack() : PLANT[n](n === 'bush' ? 0.6 : 1), n === 'rock' || n === 'stack' ? MAT.solid : MAT.leaf, l.length); l.forEach(([x, y, z, s, a], i) => { M.compose(v3(x, y, z), Q.setFromAxisAngle(UP, a), v3(s, s, s)); k.setMatrixAt(i, M); k.setColorAt(i, C.set('#ffffff').multiplyScalar(0.88 + h2(i, 8) * 0.22)); }); k.computeBoundingSphere(); k.castShadow = n !== 'reed' && n !== 'rock'; k.receiveShadow = n === 'stack'; k.userData.reach = 110; out.push(k); }
  VILLAGE.now = null; out.forEach(o => { o.userData.z = VILLAGE.z; o.userData.lay = name; }); return out;
}
// a straw stack around its pole
function stack() { reseed(620); const k = new Kit(); k.rod([0, 0, 0], [0, 3.1, 0], 0.05, WOOD[0]); for (let r = 0; r < 7; r++) { const y = r * 0.36, R = [1.0, 1.12, 1.12, 1.0, 0.8, 0.55, 0.3][r]; k.sheet((u, v) => { const a = u * 6.283, q = R * (1.04 - v * 0.24) * (1 + 0.05 * Math.sin(a * 23 + r) + 0.03 * Math.sin(a * 41)); return [Math.cos(a) * q, y - 0.12 + v * 0.56, Math.sin(a) * q]; }, 44, 2, (u, v) => blend(STRAW[Math.floor(u * 44 + r) % 5], '#a87c3c', (1 - v) * 0.4)); } k.add(new T.ConeGeometry(0.3, 0.5, 14), STRAW[0], [0, 2.75, 0]); return k.geo(); }
const GREEN = {
  wide: [['palm', -17.5, -1.5, 1.0], ['palm', -15.8, 9.5, 0.8], ['palm', 16.5, -10, 1.05], ['palm', 14.6, -12.5, 0.85], ['banana', -13.2, 2.4, 1], ['banana', -14.4, 4.2, 1.1], ['banana', 15.6, -5.5, 1.1], ['tree', -7.4, -13.4, 0.85], ['tree', 19, -8.5, 0.95], ['tree', -17.4, -10.5, 1], ['bamboo', 13.6, -14.4, 0.75], ['stack', -12.6, 6.6, 0.95], ['stack', 17.2, 6.4, 0.85], ['banana', 13.8, 8.2, 0.9], ['bush', -3.4, 8.4, 0.7], ['bush', 9.4, 1.6, 0.6]],
  tall: [['palm', 10.4, -12.5, 0.9], ['palm', -7.6, -5, 0.85], ['palm', 8, 3.4, 0.8], ['banana', 6.6, -2.8, 0.8], ['banana', -6.9, 3.8, 0.8], ['tree', -7.4, -15.5, 0.9], ['bamboo', 4.6, -15.5, 0.65], ['stack', -6.4, 4.2, 0.6], ['banana', 6.4, -7.6, 0.75], ['bush', 2.6, 5.4, 0.5], ['tree', 9, -8, 0.8]] };
export function* land(fine) {
  const off = []; for (let i = 1; i <= 5; i++) off.push([i / 5, 0]);
  for (let d = 0.5; d < 8; d += 0.9) off.push([1, d]); for (let d = 8; d < 52; d += fine ? 0.85 : 1.35) off.push([1, d]); for (let d = 52; d <= 150; d += 12) off.push([1, d]);
  const both = l => [...l.slice().reverse().map(o => [-1, ...o]), [0, 0, 0], ...l.map(o => [1, ...o])], wide = both(off), close = both(off.flatMap((o, i) => i > 4 && o[1] > 5 && o[1] < 44 && off[i + 1] ? [o, [1, (o[1] + off[i + 1][1]) / 2]] : [o])), out = [], info = {}, dz0 = fine ? 1.5 : 2.2;
  for (let z0 = Z0; z0 > Z1; z0 -= 44) {
    const near = z0 < 80 && z0 > -60, dz = 44 / Math.round(44 / (near ? dz0 * 0.5 : dz0)), per = Math.round(44 / dz), p = [], c = [], ix = [], col = new T.Color(), all = near ? close : wide, n = all.length;
    for (let r = 0; r <= per; r++) for (const [s, k, d] of all) { const z = z0 - r * dz, x = midX(z) + s * (half(z) * k + d), h = ground(x, z, info); p.push(x, h, z); col.set(landColor(x, z, h, info)); c.push(col.r, col.g, col.b); }
    for (let r = 0; r < per; r++) for (let i = 0; i < n - 1; i++) { const a = r * n + i, b = a + n; ix.push(a, a + 1, b, a + 1, b + 1, b); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals();
    const m = new T.Mesh(g, MAT.land); m.receiveShadow = true; m.userData.z = z0 - per * dz / 2; out.push(m); yield;
  }
  return out;
}

// ---------- the water ----------
export function water(fine) {
  const p = [], ix = [], cols = fine ? 44 : 32, zs = []; for (let z = 1100; z > 560; z -= 24) zs.push(z); for (let z = 560; z > -66; z -= z < 356 && z > 300 ? 0.9 : z > 420 ? 2.6 : 1.8) zs.push(z);
  for (const z of zs) for (let i = 0; i <= cols; i++) { const s = i / cols * 2 - 1, w = half(z) + 2.2; p.push(midX(z) + s * w, 0, z); }
  for (let r = 0; r < zs.length - 1; r++) for (let i = 0; i < cols; i++) { const a = r * (cols + 1) + i, b = a + cols + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new T.BufferGeometry(), q = new T.Float32BufferAttribute(new Float32Array(p.length / 3), 1); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('deep', q); g.setIndex(ix); g.computeBoundingSphere();
  const mesh = new T.Mesh(g, waterMat()); mesh.frustumCulled = false;
  // how deep it is at each point: read again when the village changes its shape for a tall window
  mesh.geometry.userData.live = 1; mesh.sound = all => { for (let i = 0; i < p.length; i += 3) { const z = p[i + 2]; if (all || Math.abs(z - VILLAGE.z) < 28) q.setX(i / 3, z > 470 ? 1.5 : Math.max(-0.4, -ground(p[i], z))); } q.needsUpdate = true; }; mesh.sound(true);
  // the camera always looks up the river: the water behind it need not be drawn
  mesh.reach = z => { let r = 0; while (r < zs.length - 2 && zs[r + 1] > z) r++; g.setDrawRange(r * cols * 6, Infinity); }; return mesh;
}
// a sky with real brightness: the sun is far above white, clouds are thick and lit from the side of the sun
export function sky() {
  const m = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { uTime: U.time, uNoise: U.noise, ...DAY },
    vertexShader: 'varying vec3 vP; void main(){vP=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
    fragmentShader: `uniform float uTime; varying vec3 vP; ${NOISE}${SKY}
    float fbm(vec3 p){return n3(p)*.5+n3(p*2.03)*.26+n3(p*4.1)*.14+n3(p*8.3)*.1;}
    void main(){ vec3 d=normalize(vP); float y=max(d.y,0.), s=dot(d,sun), r=acos(clamp(s,-1.,1.));
      vec3 c=mix(haze,low,smoothstep(.0,.08,y)); c=mix(c,top,smoothstep(.04,.5,y)); c=mix(c,top*vec3(.72,.86,1.02),smoothstep(.35,1.,y));
      c+=sunC*(exp(-r*4.2)*.42+exp(-r*14.)*.5)*(.25+.75*warm); c=mix(c,mix(vec3(1.,.86,.62),sunC,smoothstep(.0,.06,r)*.55)*1.5,(1.-smoothstep(.05,.0555,r))*smoothstep(.05,.4,warm));
      // clouds: thickness here and a little nearer to the sun; the difference is their lit edge
      vec2 w=d.xz/(y+.16); vec3 q=vec3(w*1.05+vec2(uTime*.006,0.),.3+uTime*.002), st=vec3(normalize(sun.xz-d.xz*.2)*.16,.05); float k=fbm(q), k2=fbm(q+st);
      float den=smoothstep(.47,.68,k), lit=clamp(.62+(k-k2)*3.6,0.,1.); vec3 cc=mix(mix(low,top,.45)*vec3(.8,.82,.88),mix(vec3(1.02,1.,.97),sunC*1.12,.25+.5*warm),lit); cc+=sunC*pow(max(s,0.),10.)*(1.-den)*.9;
      c=mix(c,cc,den*smoothstep(.015,.14,y)*(1.-smoothstep(.62,.95,y))*.92);
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
  const s = new T.Mesh(new T.SphereGeometry(400, 32, 20), m); s.frustumCulled = false; s.renderOrder = -1; return s;
}

// ---------- peaks and plants ----------
function peakGeo(n, R, H) {
  reseed(200 + n); const a0 = rnd(6), k = LOD.low ? 40 : LOD.lite ? 52 : 72, j = LOD.low ? 26 : LOD.lite ? 34 : 48;
  const g = sheet((u, v) => { const a = u * 6.283185, x = Math.cos(a), z = Math.sin(a), lump = noise(x * 1.6 + n * 9, z * 1.6 + 5) * 0.55 + noise(x * 3.6 + n, z * 3.6 + v * 3) * 0.28, r = R * Math.pow(1 - Math.pow(v, 2.6), 0.62) * (0.72 + lump * 0.62) * (1 + 0.32 * Math.pow(1 - v, 5)) * (1 - 0.2 * Math.pow(1 - Math.abs(noise(u * 17 + n * 5, v * 2.4 + 3) - 0.5) * 2, 3) * (1 - v * 0.5)) * (0.97 + 0.07 * noise(u * 40, v * 14)); return [x * r + v * R * 0.18 * Math.sin(a0), H * v * (0.93 + 0.14 * noise(x * 2 + n, z * 2)) - 1, z * r]; }, k, j, (u, v) => {
    const s = noise(u * 26 + n * 3, v * 2.2), t = noise(u * 9 + n, v * 8), rock = smooth(0.12, 0.3, v + t * 0.12) * (1 - smooth(0.55, 0.85, v + (t - 0.5) * 0.5)) * smooth(0.35, 0.6, s * 0.6 + t * 0.5);
    return blend(blend('#4f7f5b', '#7ba067', t), blend('#8fa3a0', '#c9c6b0', s), rock * 0.92); });
  return g;
}
// one leaf: 2 halves that meet at a folded middle line
const leaf = (l, w) => { const g = new T.BufferGeometry(), f = w * 0.35, P = LOD.low ? [[0, 0, -l], [w, f, 0], [0, 0, l], [0, 0, -l], [0, 0, l], [-w, f, 0]] : [[0, 0, -l], [w, f, -l * 0.15], [0, 0, l * 0.1], [w, f, -l * 0.15], [0, -f * 0.6, l], [0, 0, l * 0.1], [0, 0, -l], [0, 0, l * 0.1], [-w, f, -l * 0.15], [-w, f, -l * 0.15], [0, 0, l * 0.1], [0, -f * 0.6, l]]; g.setAttribute('position', new T.Float32BufferAttribute(P.flat(), 3)); g.setAttribute('normal', new T.Float32BufferAttribute(P.flatMap(() => [0, 1, 0]), 3)); return g; };
const leafSet = (k, n, R, c, size, y0, cs, sw = 0.05) => { for (let i = 0; i < n; i++) { const a = rnd(6.283), t = Math.acos(rnd(-0.75, 1)), r = Math.pow(rnd(), 0.34), d = v3(Math.sin(t) * Math.cos(a), Math.cos(t), Math.sin(t) * Math.sin(a)), p = [c[0] + d.x * R[0] * r, c[1] + d.y * R[1] * r, c[2] + d.z * R[2] * r], s = size * rnd(0.7, 1.35);
  const g = leaf(s * 1.45, s * 0.62); g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rnd(-1.4, 1.4), rnd(6.28), rnd(3)))); g.translate(...p); const N = g.attributes.normal; for (let q = 0; q < N.count; q++) N.setXYZ(q, d.x * 0.8, d.y * 0.8 + 0.35, d.z * 0.8);
  k.add(g, blend(blend(cs[0], cs[1], clamp((d.y * r + 0.6) / 1.5 + rnd(-0.12, 0.12))), cs[2], rnd() < 0.12 ? 0.7 : 0), null, null, null, sw * (0.5 + p[1] * 0.12)); } };
// q: how full the plant is, 1 near the reader and less far away
export const PLANT = {
  tree(q = 1) { reseed(301); const k = new Kit(); k.curve([[0, -0.3, 0], [0.12, 1.1, 0], [-0.08, 2.3, 0.1], [0.15, 3.4, 0]], 0.2, '#7a5a3c', 10, 7); k.rod([0, 2, 0], [1.1, 3.4, 0.4], 0.11, '#7a5a3c', 0.05); k.rod([0, 2.1, 0], [-1, 3.3, -0.4], 0.11, '#7a5a3c', 0.05); for (const [x, y, z, r] of [[0, 4.6, 0, 1.6], [1.25, 3.8, 0.4, 1.15], [-1.2, 3.8, -0.3, 1.2], [0.1, 3.8, 1, 1.05]]) leafSet(k, (LOD.low ? 190 : 270) * q, [r, r * 0.82, r], [x, y, z], (LOD.low ? 0.22 : 0.185) / Math.sqrt(q), 0, ['#4d8050', '#9bbb62', '#cbd07c']); return k.geo(); },
  bush(q = 1) { reseed(302); const k = new Kit(); leafSet(k, (LOD.low ? 150 : 240) * q, [1, 0.8, 1], [0, 0.55, 0], (LOD.low ? 0.19 : 0.155) / Math.sqrt(q), 0, ['#53854f', '#9cba62', '#d0cc78'], 0.04); return k.geo(); },
  bamboo(q = 1) { reseed(303); const k = new Kit(), wide = 1 / Math.sqrt(q); for (let i = 0; i < 10 * Math.sqrt(q); i++) { const a = rnd(6.28), r = rnd(0.15, 0.7), L = rnd(5.6, 8.6), b = rnd(0.8, 2.3), x = Math.cos(a), z = Math.sin(a), P = v => [x * (r + b * v * v), L * (v - 0.1 * v * v * v), z * (r + b * v * v)]; const pts = [0, 0.25, 0.5, 0.75, 1].map(P); const c = pick(['#8fa950', '#a9b85f', '#7f9d4c']); const g = new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => v3(...p))), q < 1 ? 5 : 8, 0.06, q < 1 ? 3 : 4); k.add(g, (x, y) => (y * 1.6) % 1 < 0.14 ? '#d9d59a' : c, null, null, null, (x, y) => y * y * 0.006);
      for (let j = 0; j < 28 * Math.sqrt(q); j++) { const v = rnd(0.32, 1), p = P(v), s = rnd(0.45, 0.85) * wide, g = new T.BufferGeometry(), q = rnd(6.28), dx = Math.cos(q), dz = Math.sin(q), dr = -rnd(0.2, 0.7) * s; g.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, dx * s * 0.5 - dz * 0.09, dr * 0.35, dz * s * 0.5 + dx * 0.09, dx * s, dr, dz * s, 0, 0, 0, dx * s, dr, dz * s, dx * s * 0.5 + dz * 0.09, dr * 0.35, dz * s * 0.5 - dx * 0.09], 3)); g.setAttribute('normal', new T.Float32BufferAttribute(Array(6).fill([dx * 0.4, 0.9, dz * 0.4]).flat(), 3)); k.add(g, blend(pick(['#6f9a48', '#8bb04f', '#a5c262']), '#4c7c42', 1 - v), p.map((o, i) => o + rnd(-0.25, 0.25)), null, null, p[1] * p[1] * 0.0065); } } return k.geo(); },
  palm() { reseed(304); const k = new Kit(), H = 6.6, P = v => [Math.sin(v * 1.3) * 1.1, H * v, 0]; k.add(new T.TubeGeometry(new T.CatmullRomCurve3([0, 0.3, 0.6, 1].map(v => v3(...P(v)))), 14, 0.15, 7), (x, y) => (y * 3) % 1 < 0.2 ? '#8d6f4c' : '#b0926a', null, null, null, (x, y) => y * y * 0.004); const t = P(1), sw = H * H * 0.004;
    for (let i = 0; i < 13; i++) { const a = i / 13 * 6.283 + rnd(-0.15, 0.15), L = rnd(2.7, 3.4), up = i % 3 ? rnd(0.5, 0.9) : 1.5, c = pick(['#4f8848', '#6ba04e', '#83b058']), X = Math.cos(a), Z = Math.sin(a), Q = v => [t[0] + X * L * v * (1 - 0.12 * v), t[1] + up * v * 1.3 - 2.5 * v * v, t[2] + Z * L * v * (1 - 0.12 * v)];
      const pos = [], nor = []; for (let j = 1; j <= 15; j++) { const v = j / 15, p = Q(v), p2 = Q(Math.max(0, v - 0.055)), w = 0.85 * Math.sin(Math.PI * Math.pow(v, 0.7) * 0.93) + 0.1; for (const s of [-1, 1]) { pos.push(...p2, ...p, p[0] - Z * s * w + X * 0.38 * w, p[1] - 0.42 * w, p[2] + X * s * w + Z * 0.38 * w); for (let q = 0; q < 3; q++) nor.push(-Z * s * 0.35, 0.9, X * s * 0.35); } }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); k.add(g, (x, y) => blend(c, '#c2b862', clamp((t[1] - y - 0.6) * 0.3)), null, null, null, (x, y, z) => sw + Math.hypot(x - t[0], z - t[2]) * 0.03); }
    for (let i = 0; i < 5; i++) k.ball(0.17, '#a98a3c', [t[0] + Math.cos(i * 1.3) * 0.24, t[1] - 0.2, t[2] + Math.sin(i * 1.3) * 0.24], null, 7); return k.geo(); },
  banana() { reseed(305); const k = new Kit(); for (const [x, z, s] of [[0, 0, 1], [0.8, 0.5, 0.75]]) { k.rod([x, -0.1, z], [x + 0.08, 1.9 * s, z], 0.15 * s, '#a9b06a', 0.09 * s, 8); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + rnd(0.3), L = rnd(1.8, 2.4) * s, X = Math.cos(a), Z = Math.sin(a); k.add(sheet((u, v) => { const w = (u * 2 - 1) * 0.36 * s * Math.pow(Math.sin(Math.PI * (v * 0.94 + 0.05)), 0.6), y = 1.9 * s + 1.5 * s * v - 2.0 * s * v * v - Math.abs(w) * 0.35 + (i % 2) * 0.1; return [x + X * L * v - Z * w, y, z + Z * L * v + X * w]; }, 4, 9, (u, v) => blend(blend('#5c9a4a', '#9cc163', v * 0.8 + (Math.floor(v * 22) % 2) * 0.16), '#dfe2a0', Math.abs(u - 0.5) < 0.05 ? 0.6 : 0)), null, null, null, null, (x, y) => Math.max(0, y) * 0.018); } } return k.geo(); },
  reed() { reseed(306); const k = new Kit(); for (let i = 0; i < 22; i++) { const a = rnd(6.28), r = rnd(0.5), L = rnd(0.9, 1.9), b = rnd(0.2, 0.75), X = Math.cos(a), Z = Math.sin(a), g = new T.BufferGeometry(), w = 0.045, q = v => [X * (r + b * v * v), L * v - b * 0.4 * v * v, Z * (r + b * v * v)], A = q(0), B = q(0.55), C = q(1), s = [-Z * w, 0, X * w]; g.setAttribute('position', new T.Float32BufferAttribute([A[0] - s[0], A[1] - 0.2, A[2] - s[2], A[0] + s[0], A[1] - 0.2, A[2] + s[2], B[0] - s[0], B[1], B[2] - s[2], A[0] + s[0], A[1] - 0.2, A[2] + s[2], B[0] + s[0], B[1], B[2] + s[2], B[0] - s[0], B[1], B[2] - s[2], B[0] - s[0], B[1], B[2] - s[2], B[0] + s[0], B[1], B[2] + s[2], ...C], 3)); g.setAttribute('normal', new T.Float32BufferAttribute(Array(9).fill([X * 0.3, 0.95, Z * 0.3]).flat(), 3)); k.add(g, pick(['#7fa350', '#96b35a', '#6a9148', '#b9bd6a']), null, null, null, (x, y) => Math.max(0, y) * 0.05); if (i % 6 === 0) k.add(new T.SphereGeometry(0.06, 5, 5), '#dcc490', C, [0, 0, 0], [1, 4, 1], 0.09); } return k.geo(); },
  grass() { reseed(311); const k = new Kit().as('leaf'), n = LOD.low ? 9 : 16; for (let i = 0; i < n; i++) { const a = rnd(6.28), r = rnd(0.32), L = rnd(0.2, 0.46), b = rnd(0.08, 0.26), X = Math.cos(a), Z = Math.sin(a), w = 0.016, p = v => [X * (r + b * v * v), L * v * (1 - 0.18 * v), Z * (r + b * v * v)], A = p(0), B = p(0.6), C = p(1), g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([A[0] + Z * w, -0.05, A[2] - X * w, A[0] - Z * w, -0.05, A[2] + X * w, B[0], B[1], B[2] - 0, B[0] + Z * w * 0.7, B[1], B[2] - X * w * 0.7, B[0] - Z * w * 0.7, B[1], B[2] + X * w * 0.7, ...C], 3)); g.setAttribute('normal', new T.Float32BufferAttribute(Array(6).fill([X * 0.25, 0.95, Z * 0.25]).flat(), 3)); k.add(g, (x, y) => blend('#8f9a62', '#ffffff', clamp(y * 3.4)), null, null, null, (x, y) => Math.max(0, y) * 0.09); } return k.geo(true); },
  rice() { reseed(307); const k = new Kit(); for (let i = 0; i < 9; i++) { const a = i * 0.7, r = 0.1 + (i % 3) * 0.13, b = 0.22, L = rnd(0.42, 0.7), X = Math.cos(a), Z = Math.sin(a), g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([X * r - Z * 0.05, 0, Z * r + X * 0.05, X * r + Z * 0.05, 0, Z * r - X * 0.05, X * (r + b), L, Z * (r + b)], 3)); g.setAttribute('normal', new T.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); k.add(g, '#ffffff', null, null, null, (x, y) => y * 0.09); } return k.geo(); },
  pad() { return new Kit().add(leafGeo(0.62, 0.03, 0.1), null).geo(); },
  rock() { reseed(308); const g = new T.IcosahedronGeometry(0.5, 2), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const s = 0.75 + noise(P.getX(i) * 3 + 5, P.getZ(i) * 3 + P.getY(i)) * 0.5; P.setXYZ(i, P.getX(i) * s * 1.3, P.getY(i) * s * 0.7, P.getZ(i) * s); } g.computeVertexNormals(); return new Kit().add(g, (x, y) => blend('#8d8a7c', '#c5bfa6', y * 1.5 + 0.4)).geo(); },
  hut() { reseed(309); const k = new Kit(); k.box(3.6, 1.7, 2.4, '#c79f62', [0, 1.05, 0]); for (let i = 0; i < 13; i++) k.rod([-1.8 + i * 0.3, 0.2, 1.23], [-1.8 + i * 0.3, 1.9, 1.23], 0.03, BAMBOO[1], 0.03, 4); k.box(0.8, 1.3, 0.05, '#5b3b24', [-0.5, 0.85, 1.24]); k.box(0.7, 0.55, 0.05, '#6b4a2e', [0.95, 1.25, 1.24]); for (const x of [-1.9, 1.9]) for (const z of [-1.9, 1.9]) k.rod([x, -0.8, z], [x, 1.9, z], 0.07, WOOD[0]); k.box(4.2, 0.16, 4, '#a9805a', [0, 0.18, 0]); thatch(k, 4.7, 2.2, 1.5, 1.8, { rows: 3, fine: 4, ties: 0 }); return k.geo(); },
};
// where everything grows; keep() says no for the places the reader looks through
export function* plants(keep, fine) {
  const group = new T.Group(), put = {}, info = {}, C = new T.Color(); reseed(999);
  const add = (n, x, z, s, y, tint) => { (put[n] ||= {}); const k = Math.floor((60 - z) / 30); (put[n][k] ||= []).push([x, y ?? ground(x, z) - 0.05, z, s, rnd(6.283), tint]); };
  const scatter = (n, count, z0, z1, d0, d1, s0, s1, tall, rule) => { for (let i = 0; i < count; i++) { const z = -rnd(z1, z0), side = rnd() < 0.5 ? -1 : 1, d = d0 + (d1 - d0) * Math.pow(rnd(), 1.3), x = midX(z) + side * (half(z) + d); const y = ground(x, z, info); if (info.flat > 0.12 || Math.abs(z - VILLAGE.z) < 24 && d < 2 || keep(x, z, tall) || (rule && !rule(info, y))) continue; add(n, x, z, rnd(s0, s1), y - 0.06); } };
  const f = fine ? 1 : 0.6, tuft = new T.Color();
  scatter('bamboo', 26 * f, 24, -40, 3, 34, 0.6, 0.95, 3); scatter('bamboo', 105 * f, -40, -300, 2, 30, 0.75, 1.25, 3); scatter('bamboo', 60 * f, -270, -430, 2.5, 20, 0.8, 1.2, 3);
  yield; scatter('tree', 34 * f, 25, -40, 5, 48, 0.6, 1.0, 3); scatter('tree', 110 * f, -40, -430, 4, 48, 0.8, 1.4, 3); scatter('palm', 26 * f, -60, -250, 1.5, 16, 0.85, 1.2, 2); scatter('palm', 130 * f, -240, -445, 1.5, 26, 0.85, 1.35, 2);
  scatter('banana', 110 * f, -30, -435, 1.8, 16, 0.8, 1.25, 1.5); scatter('bush', 420 * f, 40, -440, 1.2, 42, 0.6, 1.5, 1); scatter('reed', 900 * f, 50, -440, -0.7, 2, 0.6, 1.15, 0.6); scatter('rock', 130, 50, -430, -0.9, 1.2, 0.4, 1.4, 0.4);
  scatter('hut', 40, -10, -440, 5, 24, 0.95, 1.25, 7, i => i.terr < 1);
  yield;
  // short grass where the reader comes close, in the colour of the ground it stands on
  for (let i = 0; i < (fine ? 15000 : 4200); i++) { const z = -rnd(-442, 46), s = rnd() < 0.5 ? -1 : 1, x = midX(z) + s * (half(z) + 0.7 + 17 * Math.pow(rnd(), 1.7)), y = ground(x, z, info); if (info.pad > 0.35 || info.terr > 0 && info.fr < 0.7 || Math.abs(z - VILLAGE.z) < 22 && info.d < 1.7) continue; add('grass', x, z, rnd(0.6, 1.35), y - 0.02, '#' + tuft.set(landColor(x, z, y, info)).lerp(C.set('#8fae52'), 0.45).multiplyScalar(1.12).getHexString()); }
  yield;
  for (let i = 0; i < 15000 * f; i++) { const z = i < 9000 * f ? -rnd(-215, 34) : -rnd(-30, 50), s = rnd() < 0.5 ? -1 : 1, x = midX(z) + s * (half(z) + rnd(6, 38)), y = ground(x, z, info); if (info.terr < 0 || info.fr > 0.68 || info.pad > 0.1 || keep(x, z, 0.4)) continue; add('rice', x, z, rnd(0.9, 1.5), y - 0.02, landColor(x, z, y, info)); }
  // the plots beside the school and the store: rice in rows, bushes and bananas on the corner of the yard
  for (const p of PADS) if (p.yard) { const c = Math.cos(p.a), s = Math.sin(p.a), st = fine ? 0.46 : 0.62; for (let a = -14; a < 14; a += st) for (let b = -14; b < 14; b += st) { const X = a + rnd(-0.07, 0.07), Z = b + rnd(-0.07, 0.07), x = p.hx + X * c + Z * s, z = p.hz - X * s + Z * c, y = ground(x, z, info); if (info.terr >= 60 && info.fr < 0.5 && info.flat > 0.45) add('rice', x, z, rnd(0.85, 1.15), y - 0.02, landColor(x, z, y, info)); } for (const [n, X, Z, k] of p.green) add(n, p.hx + X * c + Z * s, p.hz - X * s + Z * c, k); }
  for (let i = 0; i < 260; i++) { const z = -rnd(-392, -338), s = rnd() < 0.5 ? -1 : 1, x = midX(z) + s * (half(z) - rnd(0.5, 9)); if (z > 354 && ground(x, z) < -0.2 && !keep(x, z, 0.4)) add('pad', x, z, rnd(0.6, 1.5), 0.02); }
  (put.hut ? Object.values(put.hut).flat() : []).filter(h => Math.abs(h[0] - midX(h[2])) < half(h[2]) + 17).forEach((h, i) => { if (i % 2 === 0) SMOKE.push([h[0], h[1] + 3.3 * h[3], h[2]]); });
  reseed(77); const M = new T.Matrix4(), Q = new T.Quaternion(), UP = v3(0, 1, 0);
  for (const [n, by] of Object.entries(put)) { yield; const many = ['tree', 'bush', 'bamboo'].includes(n), geo = PLANT[n](), far = many ? PLANT[n](0.3) : null, mat = ['rock', 'hut', 'pad'].includes(n) ? MAT.solid : MAT.leaf;
    for (const [k, l] of Object.entries(by)) { const m = new T.InstancedMesh(geo, mat, l.length); l.forEach(([x, y, z, s, a, tint], i) => { if (n === 'hut') a = Math.atan2(midX(z) - x, 0.0001 + 3) + 0; M.compose(v3(x, y + (n === 'hut' ? 0.25 : 0), z), Q.setFromAxisAngle(UP, a), v3(s, s * (n === 'hut' ? 1 : 0.9 + h2(i, 3) * 0.25), s)); m.setMatrixAt(i, M); C.set(tint || '#ffffff'); if (!tint) C.multiplyScalar(0.88 + h2(i, 8) * 0.22); m.setColorAt(i, C); });
      m.computeBoundingSphere(); m.receiveShadow = false; m.castShadow = ['tree', 'palm', 'bamboo', 'hut', 'banana'].includes(n); m.userData.z = 45 - k * 30; m.userData.r = 15; m.userData.reach = n === 'grass' ? 42 : n === 'rice' || n === 'reed' || n === 'pad' ? 70 : n === 'bush' ? 120 : 175; if (far) { m.userData.near = geo; m.userData.far = far; } m.userData.leafy = 1; group.add(m); } }
  yield;
  // the peaks
  const list = [[-34, -72, 0, 1.0], [37, -86, 1, 1.12], [-52, -40, 2, 0.95], [56, -46, 0, 0.9], [-27, -128, 1, 0.8], [30, -140, 2, 0.95], [-66, -108, 0, 1.3], [70, -120, 1, 1.35], [-46, -168, 2, 1.05], [52, -188, 0, 1.0], [-84, -160, 1, 1.5], [90, -170, 2, 1.5], [-60, -214, 0, 1.1], [66, -240, 1, 0.95], [-95, -236, 2, 1.4], [105, -262, 0, 1.3], [-76, -280, 1, 0.8], [88, -318, 2, 0.8], [-100, -340, 0, 0.9], [-70, 4, 1, 1.0], [74, 0, 2, 1.1], [-52, 30, 0, 1.15], [33, 40, 2, 1.1], [-62, 84, 1, 1.7], [50, 88, 0, 1.65], [-88, 60, 2, 1.7], [92, 52, 1, 1.6], [-20, 128, 2, 2.1], [26, 138, 0, 2.2], [-80, 130, 1, 2.2], [84, 140, 2, 2.1]];
  [0, 1, 2].forEach(v => { const g = peakGeo(v, [13, 15, 11][v], [35, 31, 38][v]), l = list.filter(p => p[2] === v), at = l.map(() => new T.Mesh(g, MAT.rock)); l.forEach(([x, oz, , s], i) => { const z = -oz, far = Math.sign(x), r = [13, 15, 11][v] * s * 1.7; let X = midX(z) + far * Math.max(Math.abs(x), half(z) + 16 + r); for (let q = 0; q < 12 && keep(X, z, r); q++) X += far * 6; M.compose(v3(X, 0, z), Q.setFromAxisAngle(UP, x), v3(s, s * (0.9 + h2(i, 1) * 0.3), s)); M.decompose(at[i].position, at[i].quaternion, at[i].scale); }); group.add(...at); });      // one by one, so that only those in view are drawn
  return group;
}

// ---------- the 5 landings ----------
const G = () => new T.Group();
const fruit = (k, x, y, z, w, n) => { for (let i = 0; i < n; i++) { const c = pick(['#e39a33', '#f0c23f', '#7fa744', '#c94b32', '#4f8a45', '#e8b04a']); k.ball(rnd(0.1, 0.17), c, [x + rnd(-w, w), y + rnd(0.16), z + rnd(-0.22, 0.22)], [1, 0.9, 1], 8); } };
// the walk of the people who carry water, in the plane of the wheel: it starts and ends at the tank
const LOOP = [[-1.35, -7.9], [-1.0, -10.2], [-1.7, -13], [-2.7, -17], [-3.6, -21.2], [-4.6, -24.4], [-6.4, -25.9], [-9.4, -25.4], [-12.4, -24.2], [-14.0, -21.8], [-14.0, -18], [-12.7, -14], [-11.2, -10.4], [-10.3, -6.4], [-8.0, -4.9], [-4.6, -5.2], [-2.3, -6.2]];
// how the water wheel stands: along the current, so that the water pushes the paddles straight on
export const ALONG = 1.5;
export const turned = (p, X, Z) => [p.x + X * Math.cos(ALONG) + Z * Math.sin(ALONG), p.z - X * Math.sin(ALONG) + Z * Math.cos(ALONG)];
export const walkway = p => new T.CatmullRomCurve3(LOOP.map(([X, Z]) => { const [x, z] = turned(p, X, Z); return v3(x, 0, z); }), true, 'centripetal').getSpacedPoints(80);
export const LANDING = {
  school() { reseed(401); const g = G(), k = new Kit();
    k.box(6.2, 0.3, 4.2, '#a98a62', [0, 0.1, 0]); for (const x of [-2.8, -0.95, 0.95, 2.8]) for (const z of [-1.8, 1.8]) k.rod([x, 0, z], [x, 2.3, z], 0.09, WOOD[0]);
    k.box(5.7, 1.9, 0.1, '#c9a467', [0, 1.2, -1.75]); for (const x of [-2.85, 2.85]) k.box(0.1, 1.9, 3.5, '#bf9759', [x, 1.2, 0]); for (let i = 0; i < 24; i++) k.rod([-2.8 + i * 0.245, 0.25, -1.69], [-2.8 + i * 0.245, 2.1, -1.69], 0.035, BAMBOO[i % 3], 0.035, 4);
    k.box(2, 0.95, 0.07, '#2f4a40', [0, 1.45, -1.62]); k.box(2.1, 0.06, 0.09, WOOD[0], [0, 0.96, -1.6]); k.rod([-0.6, 1.6, -1.57], [0.5, 1.6, -1.57], 0.018, '#efe9d6'); k.rod([-0.6, 1.4, -1.57], [0.15, 1.4, -1.57], 0.018, '#efe9d6');
    for (const x of [-2.8, 2.8]) k.box(1.6, 0.75, 0.08, '#bf9759', [x * 0.71, 0.62, 1.78]);
    thatch(k, 7.2, 3, 1.9, 2.15, { rows: 6, n: 26 });
    for (const [x, z] of [[-1.4, 0.2], [1.3, 0.3]]) { k.box(1.3, 0.07, 0.5, WOOD[3], [x, 0.86, z]); for (const s of [-0.5, 0.5]) k.box(0.08, 0.6, 0.4, WOOD[0], [x + s, 0.55, z]); }
    // the class under the tree
    k.box(1.5, 0.08, 0.7, WOOD[3], [4.9, 0.75, 3.1]); for (const s of [-0.6, 0.6]) k.box(0.1, 0.72, 0.55, WOOD[0], [4.9 + s, 0.36, 3.1]); for (const x of [-0.3, 0.25]) k.box(0.34, 0.04, 0.24, '#f4ead0', [4.9 + x, 0.81, 3.1], [0, x, 0]);
    person(k, [4.8, 0, 2.1], { shirt: '#d8c7a0', hat: false, arms: 0.6 });
    for (const [x, z, t, c] of [[3.7, 3.4, 1.4, '#b5533c'], [6.2, 3.3, -1.4, '#2f6b74'], [4.3, 4.3, 2.9, '#40618f'], [5.5, 4.35, 3.4, '#6d4a7c']]) { k.box(0.6, 0.3, 0.5, WOOD[1], [x, 0.15, z]); person(k, [x, 0.28, z], { sit: 1, shirt: c, turn: t, size: 0.86, arms: 0.4 }); }
    const w = '#7d5c3e'; k.curve([[6.6, -0.4, 0.2], [6.4, 1.5, 0.3], [6.8, 3.3, 0], [6.5, 5, 0.2]], 0.5, w, 16, 9); for (const [x, y, z] of [[9, 6, 1], [4.2, 6.2, 1.2], [6.4, 7.4, -1.6], [8.4, 5.6, -1.8], [5, 5.6, -1.6]]) k.curve([[6.65, 3, 0.1], [(6.6 + x) / 2, y - 1.7, z / 2], [x, y, z]], 0.2, w, 10, 7); for (const s of [-1, 0.2, 1.1]) k.rod([6.6, 0.5, 0.2], [6.6 + s * 1.3, -0.1, 1.1 - s * 0.4], 0.24, w, 0.08);
    g.add(k.mesh(MAT.sway)); const l = new Kit(); for (const [x, y, z, r] of [[6.6, 7.6, 0, 2.7], [9.3, 6.6, 1, 2.2], [4, 6.7, 1.1, 2.2], [6.2, 7.1, -2, 2.1], [8.2, 6.2, -2, 1.9], [6.9, 6.4, 2, 1.8]]) leafSet(l, LOD.low ? 520 : 900, [r, r * 0.72, r], [x, y, z], LOD.low ? 0.25 : 0.2, 0, ['#4a7c4c', '#97b85e', '#cbd078'], 0.035); g.add(l.mesh(MAT.leaf));
    return { g, act() { } }; },
  market() { reseed(402); const g = G(), list = [];
    const boat = (x, z, r, o) => { const k = sampan({ L: o.L || 2.2, W: 0.62, bands: o.b }); for (const f of o.f || []) { k.add(new T.CylinderGeometry(0.42, 0.32, 0.26, 14, 1), '#b98d49', [f, 0.02, 0]); fruit(k, f, 0.16, 0, 0.3, 13); } for (const [q, s, t, a, c] of o.p) person(k, [q, s ? -0.05 : -0.1, 0], { sit: s, turn: t, arms: a, shirt: c });
      if (o.roof) { k.sheet((u, v) => { const a = Math.PI * v; return [-0.9 + u * 1.8, 0.05 + Math.sin(a) * 1.05, -Math.cos(a) * 0.62]; }, 16, 16, (u, v) => (Math.floor(u * 16) + Math.floor(v * 16)) % 2 ? '#d6ac62' : '#b88d47'); }
      if (o.pole) { k.rod([1.1, 0, 0], [1.35, 4.4, 0], 0.05, BAMBOO[0], 0.03); for (let i = 0; i < 6; i++) { const y = 4 - i * 0.36; k.rod([1.32, y, 0], [1.32, y - 0.2, 0.2 * (i % 2 ? 1 : -1)], 0.012, '#8a6a3c', 0.012, 3); k.ball(0.15, ['#e8a92f', '#7fa744', '#d86b34'][i % 3], [1.32, y - 0.28, 0.2 * (i % 2 ? 1 : -1)], [1, i % 2 ? 1 : 1.4, 1], 9); } }
      const m = k.mesh(); m.position.set(x, 0.28, z); m.rotation.y = r; g.add(m); list.push([m, rnd(6)]); };
    boat(-2.4, 2.4, 0.25, { f: [0.55, 1.3], p: [[-1.1, 1, 1.2, 0.6, '#b5533c']], b: ['#b23b2a', '#2f7d74', '#e0c48a'] }); boat(2.6, 2.9, -0.4, { f: [-0.4, 0.4, 1.2], p: [[-1.3, 0, 1.4, 0.8, '#3f7a52']] });
    boat(0.2, -0.6, 0.1, { L: 2.7, f: [-0.9, 0, 0.8], p: [[-1.8, 0, 1.3, 0.9, '#b5533c'], [1.7, 1, -1.4, 0.7, '#d8c7a0']], pole: 1, b: ['#2f7d74', '#b23b2a', '#e0c48a'] }); boat(-5.6, -0.8, 0.6, { p: [[-1.4, 0, 1.2, 0.7, '#40618f']], roof: 1 });
    boat(-3.4, -4.6, -0.2, { f: [0.4], p: [[-1.2, 1, 1.4, 0.6, '#3f7a52']] });
    return { g, act(e) { list.forEach(([m, p]) => { m.position.y = 0.28 + Math.sin(e * 1.1 + p) * 0.05; m.rotation.x = Math.sin(e * 1.1 + p) * 0.08; m.rotation.z = Math.sin(e * 1.35 + p) * 0.035; }); } }; },
  barn() { reseed(403); const g = G(), k = new Kit(), y = 2.3;
    for (const x of [-2.6, -0.9, 0.9, 2.6]) for (const z of [-1.7, 0, 1.7]) { k.rod([x, 0, z], [x, y, z], 0.13, WOOD[0]); k.add(new T.CylinderGeometry(0.24, 0.24, 0.07, 10), '#8d7a5a', [x, y - 0.35, z]); }
    k.box(6.4, 0.2, 4.4, '#a47a4c', [0, y + 0.05, 0]); k.box(5.6, 2.2, 3.6, '#c39a5c', [0, y + 1.2, 0]); for (let i = 0; i < 27; i++) k.rod([-2.75 + i * 0.212, y + 0.15, 1.83], [-2.75 + i * 0.212, y + 2.25, 1.83], 0.045, BAMBOO[i % 3], 0.045, 4); for (let i = 0; i < 16; i++) for (const s of [-2.83, 2.83]) k.rod([s, y + 0.15, -1.7 + i * 0.227], [s, y + 2.25, -1.7 + i * 0.227], 0.045, BAMBOO[i % 3], 0.045, 4);
    for (const h of [0.7, 1.6]) k.rod([-2.85, y + h, 1.9], [2.85, y + h, 1.9], 0.05, WOOD[2]); k.box(1.05, 1.6, 0.1, '#4a3020', [0.9, y + 0.95, 1.86]); person(k, [0.9, y + 0.15, 1.95], { arms: 0.8, shirt: '#8b3d46' });
    thatch(k, 7.4, 3.1, 2.7, y + 2.1, { rows: 8, n: 26 });
    for (const s of [-0.33, 0.33]) k.rod([0.9 + s, 0, 3.7], [0.9 + s, y + 0.1, 2.15], 0.06, BAMBOO[1]); for (let i = 1; i < 7; i++) { const t = i / 7; k.rod([0.55, y * t, 3.7 - 1.55 * t], [1.25, y * t, 3.7 - 1.55 * t], 0.04, BAMBOO[0]); }
    for (const [x, z, n] of [[5.2, 2.0, 2]]) for (let r = 0; r < n; r++) for (let i = 0; i < n - r; i++) sack(k, [x + (i - (n - r - 1) / 2) * 0.82, 0.18 + r * 0.32, z], rnd(-0.2, 0.2), 1.15);
    k.add(new T.CylinderGeometry(0.5, 0.42, 0.55, 16), '#b98d49', [-3.5, 0.27, 2.2]); k.add(new T.SphereGeometry(0.47, 14, 6, 0, 6.3, 0, 1.2), '#ecd08a', [-3.5, 0.36, 2.2], null, [1, 0.6, 1]);
    // one feeds the hens, one hoes the bed, one takes the sacks from the loose heap to the stack
    const hens = feeder(), bed = hoer(3.2), rice = porter([[-1.5, 3.95], [-0.3, 4.4], [1.7, 4.4], [3.2, 3.75]], [[-2.1, 0.17, 2.9, 0.3], [-1.35, 0.17, 2.65, -0.5], [-1.0, 0.17, 3.2, 0.9], [-1.6, 0.46, 2.85, -0.2], [-1.35, 0.74, 2.95, 0.5]], [[2.8, 0.17, 2.75, 0], [3.6, 0.17, 2.75, 0], [2.8, 0.48, 2.75, 0], [3.6, 0.48, 2.75, 0], [3.2, 0.79, 2.75, 0]], () => 0.01);
    hens.g.position.set(-3.5, 0, 4.9); bed.g.position.set(2.6, 0, 6.0); g.add(hens.g, bed.g, rice.g);
    g.add(k.mesh(MAT.sway)); return { g, act(e) { hens.act(e); bed.act(e); rice.act(e); } }; },
  landing() { reseed(404); const g = G(), k = new Kit();
    // land lies to +x, water to -x
    for (let i = 0; i < 24; i++) k.box(0.27, 0.09, 1.7, pick(WOOD), [3.4 - i * 0.3, 0.72, rnd(-0.05, 0.05)], [0, rnd(-0.03, 0.03), 0]); for (const x of [3, 1.2, -0.6, -2.4, -3.5]) for (const z of [-0.8, 0.8]) k.rod([x, -1.6, z], [x, x < -2 ? 1.35 : 0.8, z], 0.1, WOOD[0]);
    const yard = k.parts.length; for (const x of [5.2, 8.2]) for (const z of [-3.8, -1.6]) k.rod([x, 0, z], [x, 2.2, z], 0.08, WOOD[0]); { const at = k.parts.length; thatch(k, 4.2, 1.9, 1.2, 2.1, { rows: 4 }); k.parts.slice(at).forEach(p => p.translate(6.7, 0, -2.7)); } k.box(2.6, 0.1, 0.5, WOOD[3], [6.7, 0.5, -3.2]); for (const s of [-1, 1]) k.box(0.1, 0.5, 0.4, WOOD[0], [6.7 + s, 0.25, -3.2]); person(k, [6.2, 0.45, -3.1], { sit: 1, shirt: '#6d4a7c', turn: -0.4 }); person(k, [7.2, 0.45, -3.1], { sit: 1, shirt: '#b5533c' }); person(k, [4.5, 0, -1.7], { turn: -0.7, shirt: '#3f7a52' }); k.parts.slice(yard).forEach(p => p.translate(0, 0.7, 0));
    person(k, [-2.5, 0.77, 0.1], { arms: 1, turn: -1.57, shirt: '#d8c7a0' });
    const floor = x => mix(0.77, 0.71, smooth(3.3, 3.7, x)), folk = [['#40618f', 'pole', 0], ['#b5533c', '', 2.3], ['#84568f', '', 4.2]].map(([shirt, load, at], i) => { const w = walker({ shirt, load, woman: i === 2 }); g.add(w.g); return Object.assign(w, { at, o: [2.0, 0, 0.1], floor }); }), go = stroll(folk, 3.7, 0.42, 21);
    g.add(k.mesh()); const b = new Kit(); hull(b, 2.9, 0.85, 0.6, 0.5, ['#7a4d2c', '#2f7d74', '#d8b878']); for (const x of [-0.4, 1.5]) for (const s of [-0.6, 0.6]) b.rod([x, 0, s], [x, 1.5, s], 0.045, BAMBOO[1]); const at = b.parts.length; thatch(b, 2.7, 0.95, 0.5, 1.45, { rows: 4, n: 14, ties: 0 }); b.parts.slice(at).forEach(p => p.translate(0.55, 0, 0)); person(b, [-1.3, -0.12, 0], { arms: 1, turn: 1.57, shirt: '#40618f' }); person(b, [0.8, -0.1, 0.1], { sit: 1, shirt: '#8b3d46', turn: 0.6 });
    const m = b.mesh(); m.rotation.y = Math.PI * 0.94; m.position.set(-5.6, 0.3, 0.7); m.scale.x = -1; g.add(m); return { g, act(e) { go(e); m.position.y = 0.3 + Math.sin(e) * 0.05; m.rotation.x = Math.sin(e * 0.95) * 0.07; m.rotation.z = Math.sin(e * 1.2) * 0.03; } }; },
  // The river comes from +x and leaves to -x, the bank is at -z. The current takes the paddles along at the bottom, so the tubes fill there, ride up on the -x side with the mouth
  // ahead of them (that is, up), tip over just past the top into the trough and go down empty.
  mill(home) { reseed(405); const there = (X, Z) => turned(home, X, Z);
    const g = G(), k = new Kit(), R = 3.7, w = 0.62, hub = R - 0.75, SPIN = 0.24;
    for (const z of [-w, w]) { k.add(new T.TorusGeometry(R, 0.07, 6, 64), BAMBOO[0], [0, 0, z]); k.add(new T.TorusGeometry(R * 0.86, 0.05, 6, 64), BAMBOO[2], [0, 0, z]); k.add(new T.TorusGeometry(R * 0.4, 0.05, 6, 40), BAMBOO[1], [0, 0, z]); }
    for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283, b = a + 0.32; for (const z of [-w, w]) k.rod([Math.cos(a) * 0.18, Math.sin(a) * 0.18, z * 0.6], [Math.cos(b) * R, Math.sin(b) * R, z], 0.045, BAMBOO[i % 3], 0.035, 5); k.rod([Math.cos(b) * R, Math.sin(b) * R, -w - 0.12], [Math.cos(b) * R, Math.sin(b) * R, w + 0.12], 0.04, WOOD[1], 0.04, 5); k.box(0.62, 0.05, w * 1.7, '#b08a50', [Math.cos(b) * R * 0.93, Math.sin(b) * R * 0.93, 0], [0, 0, b]);
      const c = b + 0.14, q = 1.03 * R, foot = [Math.cos(c) * q, Math.sin(c) * q, -w + 0.18], mouth = [Math.cos(c - 0.2) * q, Math.sin(c - 0.2) * q, -w - 0.34]; k.rod(foot, mouth, 0.105, '#d4ab68', 0.105, 8); k.rod(mouth.map((v, n) => v + (foot[n] - v) * 0.02), mouth.map((v, n) => v - (foot[n] - v) * 0.015), 0.085, '#5b3f22', 0.085, 8); }
    k.rod([0, 0, -1.3], [0, 0, 1.3], 0.17, WOOD[0], 0.17, 10); const wheel = k.mesh(); wheel.position.y = hub; g.add(wheel);
    const f = new Kit(); for (const z of [-1.15, 1.15]) for (const s of [-1.5, 1.5]) f.rod([s, -1.6, z * 1.25], [0, hub + 0.25, z], 0.12, WOOD[0]); for (const z of [-1.4, 1.4]) f.rod([-1.1, 0.5, z], [1.1, 0.5, z], 0.07, WOOD[1]);
    // the trough under the mouths, then down to the tank on the bank
    const zt = -w - 0.62, A = [2.5, hub + 2.42, zt], B = [-1.6, hub + 2.18, zt], C = [-2.3, 2.5, -7.6], flume = (p, q, r) => { f.rod(p, q, r, BAMBOO[2], r, 8); const up = a => [a[0], a[1] + r * 0.62, a[2]]; f.rod(up(p), up(q), r * 0.72, '#a9d8e4', r * 0.72, 6); };
    flume(A, B, 0.2); flume([B[0] + 0.15, B[1] - 0.14, B[2] + 0.1], C, 0.17);
    for (const t of [0.24, 0.55, 0.9]) { const x = mix(B[0], C[0], t), h = mix(B[1], C[1], t) - 0.2, z = mix(B[2], C[2], t); for (const s of [-0.5, 0.5]) f.rod([x + s, -1, z + s * 0.3], [x - s * 0.2, h + 0.35, z], 0.07, BAMBOO[1]); f.rod([x - 0.3, h, z], [x + 0.3, h, z], 0.05, BAMBOO[0]); } for (const s of [-0.4, 0.4]) f.rod([2.0 + s, -1.4, zt - 0.5], [2.0 - s * 0.2, hub + 2.5, zt], 0.07, BAMBOO[1]); f.rod([1.7, hub + 2.2, zt], [2.3, hub + 2.2, zt], 0.05, BAMBOO[0]);
    const tx = -2.35, tz = -8.2; for (const s of [-1, 1]) { f.box(2.1, 0.75, 0.1, WOOD[1], [tx, 1.0, tz + s * 0.7]); f.box(0.1, 0.75, 1.4, WOOD[0], [tx + s * 1.0, 1.0, tz]); } f.box(1.95, 0.05, 1.35, '#8cc9d8', [tx, 1.22, tz]);
    // from the tank a spout fills the field below it: a low bank of earth, water, rows of young rice
    flume([tx - 0.95, 1.2, tz + 0.1], [tx - 1.75, 1.12, tz + 0.1], 0.09); const fx = -6.6, fz = -8.6, fw = 2.6, fd = 2.3;
    f.as('earth').sheet((u, v) => { const n = u * 6.283, q = 1 / Math.pow(Math.pow(Math.abs(Math.cos(n)), 6) + Math.pow(Math.abs(Math.sin(n)), 6), 1 / 6), e = mix(-0.28, 0.34, v); return [fx + Math.cos(n) * q * (fw + e), 0.92 + Math.sin(v * 3.1416) * 0.26, fz + Math.sin(n) * q * (fd + e)]; }, 72, 8, (u, v) => blend('#8a7a45', '#6f8a4a', Math.abs(Math.sin(u * 40 + v * 5)))); f.as('paint').box(fw * 2, 0.04, fd * 2, '#9ccfdb', [fx, 1.02, fz]); f.as();
    const rice = new Kit(); rice.as('leaf'); for (let a = 0; a < 11; a++) for (let b = 0; b < 9; b++) { const x = fx + (a - 5) * 0.44 + rnd(-0.04, 0.04), z = fz + (b - 4) * 0.47 + rnd(-0.04, 0.04); if (a > 8 && b > 3 && b < 7) continue; for (let c = 0; c < 4; c++) { const o = c * 1.57 + a + b * 2, h = rnd(0.3, 0.46); rice.sheet((u, v) => [x + Math.cos(o) * v * v * 0.16 - Math.sin(o) * (u - 0.5) * 0.06 * (1 - v), 1.03 + v * h, z + Math.sin(o) * v * v * 0.16 + Math.cos(o) * (u - 0.5) * 0.06 * (1 - v)], 1, 3, (u, v) => blend('#5d9a3c', '#b4d468', v), (x, y) => Math.max(0, y - 1.05) * 0.5); } }
    // from the tank a path of flat stones goes round the field and up to the first terrace, along the plants there, and home again. 2 people walk it, one half a round behind the other
    const lift = (X, Z) => { const [x, z] = there(X, Z); return ground(x, z); }, way = new T.CatmullRomCurve3(LOOP.map(([X, Z]) => v3(X, 0, Z)), true, 'centripetal').getSpacedPoints(260), high = way.map(q => lift(q.x, q.z)), path = way.map((q, i) => { let s = 0; for (let j = -2; j <= 2; j++) s += high[(i + j + 260) % 260]; return [q.x, s / 5 + 0.03, q.z]; });
    let gone = 0, a0 = 0, b0 = 0, last = -1; f.as('stone'); path.forEach((p, i) => { if (!i) return; const o = path[i - 1], step = Math.hypot(p[0] - o[0], p[2] - o[2]), steep = Math.abs(p[1] - o[1]) / step > 0.25; gone += step; if (!a0 && p[2] < -25.2 && p[0] < -6.2) a0 = gone; if (a0 && !b0 && p[0] < -12.4) b0 = gone; if (gone - last < (steep ? 0.34 : 0.62)) return; last = gone; const y = Math.atan2(p[0] - o[0], p[2] - o[2]); if (steep) f.box(0.95, 0.16, 0.4, '#b3a98f', [p[0], p[1] - 0.09, p[2]], [0, y, 0]); else f.add(new T.CylinderGeometry(rnd(0.2, 0.27), 0.3, 0.09, 7), pick(['#b9b09a', '#a79f8c', '#c4bba2']), [p[0] + rnd(-0.08, 0.08), p[1] - 0.05, p[2] + rnd(-0.08, 0.08)], [0, rnd(3), 0], [rnd(0.9, 1.25), 1, 1]); }); f.as();
    // the young plants that get the water, in 2 rows beside the path
    rice.as('leaf'); let run = 0; path.forEach((p, i) => { if (!i) return; const o = path[i - 1], step = Math.hypot(p[0] - o[0], p[2] - o[2]), ux = (p[0] - o[0]) / step, uz = (p[2] - o[2]) / step; run += step; if (run < a0 || run > b0 || i % 2) return; for (const c of [0.85, 1.2]) { const X = p[0] + uz * c, Z = p[2] - ux * c, y = lift(X, Z); for (let j = 0; j < 6; j++) { const r = j * 1.047 + i, s = 0.24 + 0.05 * Math.sin(i * 5 + j); rice.sheet((u, v) => { const q = Math.sin(3.1416 * Math.pow(v, 0.8)) * 0.07, w = (u - 0.5) * 2; return [X + Math.cos(r) * v * s - Math.sin(r) * w * q, y + 0.02 + Math.sin(v * 2.2) * s * 0.9, Z + Math.sin(r) * v * s + Math.cos(r) * w * q]; }, 2, 3, (u, v) => blend('#4f8a35', '#b4d868', v)); } } });
    const crew = [{ tank: -1.35 }, { tank: -1.35, ahead: 0.5, shirt: '#40618f', woman: 0 }].map(o => { const m = waterer(path, a0, b0, o); g.add(m.g); return m; });
    // stakes that turn the current towards the paddles
    for (let i = 0; i < 7; i++) { const u = i / 6; f.rod([3.6 + u * 2.4, -1.7, 1.1 + u * 1.5], [3.6 + u * 2.4, 0.42 + (i % 2) * 0.12, 1.1 + u * 1.5], 0.055, BAMBOO[i % 3], 0.045, 5); } f.rod([3.5, 0.2, 1.05], [6.1, 0.2, 2.68], 0.04, BAMBOO[0]);
    g.add(f.mesh(), rice.mesh(MAT.sway)); const n = 130, drops = new T.InstancedMesh(new T.IcosahedronGeometry(0.075), new T.MeshBasicMaterial({ color: '#f1fafa', transparent: true, opacity: 0.85 }), n), at = [], M = new T.Matrix4(); for (let i = 0; i < n; i++) at.push([rnd(-1, 1), rnd(), rnd(-1, 1), i % 14]); drops.frustumCulled = false; g.add(drops);
    return { g, act(e) { wheel.rotation.z = -e * SPIN; crew.forEach(m => m.act(e)); at.forEach(([a, q, c, m], i) => { const t = (q + e * (m < 5 ? 1.5 : m < 9 ? 1.25 : 0.8)) % 1; let s = 1.2 - t * 0.5;
      if (m < 5) { const o = 1.2 + a * 0.36, x = Math.cos(o) * R * 1.03, y = hub + Math.sin(o) * R * 1.03; M.makeTranslation(x + t * 0.12, mix(y, hub + 2.55, t * t), -w - 0.34 - t * 0.28 + c * 0.05); }      // out of the mouths into the trough
      else if (m < 9) M.makeTranslation(C[0] + a * 0.09 - t * 0.02, C[1] - t * t * (C[1] - 1.24), C[2] - t * 0.5 + c * 0.09);      // out of the trough into the tank
      else if (m < 11) { const o = 3.4 - a * 0.35; M.makeTranslation(Math.cos(o) * R * 1.02, mix(hub + Math.sin(o) * R, 0, t * t), c * w); s *= 0.7; }      // what drips from the paddles that have just left the water
      else if (m === 13) { M.makeTranslation(tx - 1.8 - t * 0.12 + a * 0.04, 1.14 - t * t * 0.12, tz + 0.1 + c * 0.05); s *= 0.55; }      // and out of the tank into the field
      else { M.makeTranslation(-2.3 - t * 0.7 + a * 0.3, 0.05 + Math.sin(t * 3.14) * 0.3, c * 0.75); s *= 0.9; }
      M.scale(v3(s, s * (m < 9 ? 1.7 : 1), s)); drops.setMatrixAt(i, M); }); drops.instanceMatrix.needsUpdate = true; } }; },
};
export function extras() {
  const g = G(), k = new Kit(); reseed(501);
  // a footbridge near the source and 3 farmers in the rice
  const z = -8, x = midX(z), w = half(z) + 1.6; for (let i = 0; i <= 26; i++) { const u = i / 13 - 1; k.box(w * 2 / 25, 0.09, 1.3, pick(WOOD), [x + u * w, 0.95 + 0.75 * (1 - u * u), z], [0, 0, -u * 0.32]); } for (const s of [-0.6, 0.6]) { const p = []; for (let i = 0; i <= 8; i++) { const u = i / 4 - 1; p.push([x + u * w, 1.75 + 0.75 * (1 - u * u), z + s]); k.rod([x + u * w, i % 2 ? 1 : -0.6, z + s], [x + u * w, 1.75 + 0.75 * (1 - u * u), z + s], 0.06, WOOD[0]); } k.curve(p, 0.05, BAMBOO[1], 20, 5); }
  for (const [px, pz] of [[-13, -4], [-15.5, -1.5], [14, 6]]) { const X = midX(pz) + px; person(k, [X, ground(X, pz), pz], { arms: 0.7, turn: px, step: 1 }); } g.add(k.mesh());
  const wing = new T.BufferGeometry(); wing.setAttribute('position', new T.Float32BufferAttribute([0, 0, -0.16, 0, 0, 0.2, 1, 0.1, 0.1], 3)); const bm = new T.MeshBasicMaterial({ color: '#fffaf0', side: T.DoubleSide }), birds = [...Array(9)].map((_, i) => { const b = G(), L = new T.Mesh(wing, bm), R = new T.Mesh(wing, bm); R.scale.x = -1; const body = new T.Mesh(new T.SphereGeometry(0.12, 8, 6), bm); body.scale.set(0.8, 0.7, 3.4); b.add(L, R, body); g.add(b); return { b, L, R, p: rnd(6.28), r: rnd(6, 13), h: rnd(6, 11), o: i }; });
  return { g, act(e, cz) { birds.forEach(q => { const a = e * 0.16 + q.p + q.o * 0.12; q.b.position.set(midX(cz - 45) + Math.cos(a) * q.r * 1.8, q.h + 3 + Math.sin(e * 0.5 + q.p), cz - 45 - (q.o % 3) * 8 + Math.sin(a) * q.r); q.b.rotation.y = -a; const f = Math.sin(e * 5.5 + q.p) * 0.65; q.L.rotation.z = f; q.R.rotation.z = -f; }); } };
}

// ---------- the village gate under its banyan: the shape comes from Blender with its corners already dark (gate.py), leaves and people are added here ----------
function carved(b64) {
  const s = atob(b64), b = new Uint8Array(s.length); for (let i = 0; i < b.length; i++) b[i] = s.charCodeAt(i); const [n, m] = new Uint32Array(b.buffer, 0, 2), P = new Int16Array(b.buffer, 8, n * 3), I = new Uint16Array(b.buffer.slice(8 + n * 6, 8 + n * 6 + m * 2)), A = b.subarray(8 + n * 6 + m * 2);
  const pos = new Float32Array(m * 3), nor = new Float32Array(m * 3), col = new Float32Array(m * 3), mt = new Uint8Array(m * 4), F = new Float32Array(m), sum = [new Float32Array(n * 3)], a = v3(0, 0, 0), c = v3(0, 0, 0), d = v3(0, 0, 0);
  for (let i = 0; i < m; i++) { const q = I[i], k = A[q * 5 + 4]; for (let j = 0; j < 3; j++) { pos[i * 3 + j] = P[q * 3 + j] / 1000; col[i * 3 + j] = Math.pow(A[q * 5 + j] / 255, 2); } mt[i * 4] = k; mt[i * 4 + 1] = 95 + A[q * 5 + 3] * 0.627; }
  // round where the shape is round, sharp at its edges
  const fn = []; for (let i = 0; i < m; i += 3) { a.fromArray(pos, i * 3); c.fromArray(pos, i * 3 + 3).sub(a); d.fromArray(pos, i * 3 + 6).sub(a); c.cross(d); fn.push(c.clone()); for (let j = 0; j < 3; j++) { const q = I[i + j] * 3; sum[0][q] += c.x; sum[0][q + 1] += c.y; sum[0][q + 2] += c.z; } }
  for (let i = 0; i < m; i++) { a.fromArray(sum[0], I[i] * 3).normalize(); c.copy(fn[(i / 3) | 0]).normalize(); (a.dot(c) > 0.72 ? a : c).toArray(nor, i * 3); }
  const g = new T.BufferGeometry(); for (const [k, v, z] of [['position', pos, 3], ['normal', nor, 3], ['color', col, 3]]) g.setAttribute(k, new T.BufferAttribute(v, z)); g.setAttribute('mt', new T.BufferAttribute(mt, 4)); return g;
}
export function gate() {
  reseed(733); const g = G(), stone = new Kit().add(carved(GATE), null), m = new T.Mesh(stone.geo(true), MAT.solid); m.castShadow = m.receiveShadow = true; g.add(m);
  const l = new Kit(), q = LOD.low ? 0.42 : 1; for (const [x, y, z] of TIPS) leafSet(l, 210 * q, [1.5, 0.95, 1.5], [x, y + 0.35, z], (LOD.low ? 0.29 : 0.19), 0, ['#3f7346', '#86ad58', '#bfc874'], 0.03); g.add(l.mesh(MAT.leaf));
  // a stall for tea in the shade: a low table, 2 benches, a pot and cups
  const k = new Kit(), X = 3.9, Z = 1.6; k.box(1.1, 0.06, 0.6, WOOD[3], [X, 0.5, Z]); for (const a of [-0.45, 0.45]) for (const b of [-0.22, 0.22]) k.rod([X + a, 0, Z + b], [X + a, 0.48, Z + b], 0.028, WOOD[0]); for (const s of [-1, 1]) { k.box(0.34, 0.05, 0.8, WOOD[2], [X + s * 0.98, 0.29, Z]); for (const b of [-0.3, 0.3]) k.box(0.28, 0.27, 0.05, WOOD[0], [X + s * 0.98, 0.13, Z + b]); }
  k.as('paint'); k.lathe([[0, 0], [0.09, 0], [0.13, 0.08], [0.1, 0.17], [0.03, 0.2], [0, 0.23]], '#efe9da', [X - 0.05, 0.53, Z], 12); k.rod([X + 0.07, 0.6, Z], [X + 0.19, 0.69, Z], 0.018, '#efe9da', 0.012); for (const [a, b] of [[-0.35, 0.1], [0.36, -0.08], [0.2, 0.18]]) k.lathe([[0, 0], [0.028, 0], [0.042, 0.06], [0.036, 0.055], [0, 0.02]], '#dfe8ea', [X + a, 0.53, Z + b], 9); k.as();
  person(k, [X - 0.98, 0.28, Z], { sit: 1, shirt: '#7c5a3a', turn: 1.571, arms: 0.5 }); person(k, [X + 0.98, 0.28, Z], { sit: 1, shirt: '#3f6f78', turn: -1.571, arms: 0.4 }); basket(k, [X - 1.5, 0.16, Z + 0.7], 0.2, 0.17); g.add(k.mesh(MAT.sway));
  const w = walker({ shirt: '#a8472f', load: 'pole', woman: 1 }), L = 6.4, V = 0.75, S = 2.2, T1 = L / V; g.add(w.g);      // someone goes out through the gate with 2 baskets, and comes home again
  return { g, act(t, e) { const all = 2 * (T1 + S), c = e % all, back = c > T1 + S, u = back ? c - T1 - S : c, d = Math.min(u * V, L), z = back ? L / 2 - d : d - L / 2, go = u < T1 ? 1 : 0, turn = smooth(T1 + 0.4, T1 + 1.8, u) * 3.1416; w.g.rotation.y = (back ? 3.1416 : 0) + turn; w.g.position.set(0, w.step(d, go * smooth(0, 0.4, u) * (1 - smooth(T1 - 0.4, T1, u))), z); } };
}
