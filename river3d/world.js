// The country the river runs through: terraces and karst peaks at the source, villages, the delta, the sea.
import { T, Kit, MAT, NOISE, SKY, LOD, U, DAY, GLASS, stirrer, waterMat, sheet, rnd, reseed, v3, smooth, mix, clamp, blend, pick, crown } from './lib.js';
import { GATE, TIPS } from './gate.js';
import { tube, streaks, basket, thatch, person, walker, stroll, feeder, hoer, planter, egret, porter, hull, sack, sampan, hat, leafGeo, WOOD, BAMBOO, STRAW } from './things.js';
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
function shore(v, x, z) { x -= VILLAGE.x; z -= VILLAGE.z; if (Math.abs(z) > 24) return -9; let d = Math.abs(x - row(v.line, z, 1)) - row(v.line, z, 2) + (noise(x * 0.5 + 20, z * 0.5) - 0.5) * 0.7, q = 99; const c = v.creek; for (let i = 1; i < c.length; i++) { const [ax, az, ar] = c[i - 1], [bx, bz, br] = c[i], ux = bx - ax, uz = bz - az, t = clamp(((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz)); q = Math.min(q, Math.hypot(x - ax - ux * t, z - az - uz * t) - mix(ar, br, t)); }
  // where the creek meets the river the tip of the bank is round, worn by the water
  const k = Math.max(0, 2.6 - Math.abs(d - q)) / 2.6; d = Math.min(d, q) - k * k * 0.65; return d - 16 * smooth(14, 23, Math.abs(z)); }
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
  if (i.terr >= 0 && i.pad < 0.3) { const gold = h2(i.terr, Math.floor(m * 5)) > 0.42; c = i.fr > 0.72 ? blend('#8a7a45', '#6f8a4a', Math.max(n, moist(x, z))) : gold ? blend(blend('#e2bf5e', '#cfa646', n), '#a3bf55', 0.78 * moist(x, z)) : blend('#a5bd58', '#86a84f', n); if (i.fr < 0.1) c = blend(c, '#6f9048', 0.5); }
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
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals(); const m = new T.Mesh(g, MAT.land); m.receiveShadow = true; m.renderOrder = 2;
  // green around the houses: tall plants behind and beside them, reeds along the water
  const out = [m], put = {}; reseed(name === 'wide' ? 611 : 612); const add = (n, X, Z, s) => { const x = X + VILLAGE.x, z = Z + VILLAGE.z; (put[n] ||= []).push([x, ground(x, z) - 0.05, z, s, rnd(6.283)]); };
  for (const [n, ...q] of GREEN[name]) add(n, ...q);
  const far = (X, Z, r) => v.yard.every(([a, b, q]) => Math.hypot(X - a, Z - b) > q * r) && Math.hypot(X - v.creek[0][0], Z - v.creek[0][1]) > (name === 'wide' ? 4.6 : 3.4);
  for (let i = 0; i < (fine ? 2600 : 1500); i++) { const X = rnd(-20, 20), Z = rnd(-20, 20), s = shore(v, X + VILLAGE.x, Z + VILLAGE.z); if (s > -0.45 && s < 0.35 && far(X, Z, 0.9)) add('reed', X, Z, rnd(0.35, 0.72)); else if (s > 1.4 && i % 9 === 0 && far(X, Z, 1.25)) add('bush', X, Z, rnd(0.35, 0.8)); else if (s > -0.3 && s < 0.5 && i % 5 === 0) add('rock', X, Z, rnd(0.3, 0.8)); }
  const M = new T.Matrix4(), Q = new T.Quaternion(), UP = v3(0, 1, 0), C = new T.Color();
  for (const [n, l] of Object.entries(put)) { const k = new T.InstancedMesh(n === 'stack' ? stack() : PLANT[n](n === 'bush' ? 0.6 : 1), n === 'rock' || n === 'stack' ? MAT.solid : n === 'bush' || n === 'tree' || n === 'palm' ? MAT.sprig : MAT.leaf, l.length); l.forEach(([x, y, z, s, a], i) => { M.compose(v3(x, y, z), Q.setFromAxisAngle(UP, a), v3(s, s, s)); k.setMatrixAt(i, M); k.setColorAt(i, C.set('#ffffff').multiplyScalar(0.88 + h2(i, 8) * 0.22)); }); k.computeBoundingSphere(); k.castShadow = n !== 'reed' && n !== 'rock'; k.receiveShadow = n === 'stack'; k.userData.reach = 110; k.userData.frond = n === 'palm'; out.push(k); }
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
    const m = new T.Mesh(g, MAT.land); m.receiveShadow = true; m.renderOrder = 2; m.userData.z = z0 - per * dz / 2; out.push(m); yield;
  }
  return out;
}

// ---------- the water ----------
export function water(fine) {
  const p = [], ix = [], cols = fine ? 44 : 32, zs = []; for (let z = 1100; z > 560; z -= 24) zs.push(z); for (let z = 560; z > -66; z -= z < 356 && z > 300 ? 0.9 : z > 420 ? 2.6 : 1.8) zs.push(z);
  for (const z of zs) for (let i = 0; i <= cols; i++) { const s = i / cols * 2 - 1, w = half(z) + 2.2; p.push(midX(z) + s * w, 0, z); }
  for (let r = 0; r < zs.length - 1; r++) for (let i = 0; i < cols; i++) { const a = r * (cols + 1) + i, b = a + cols + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new T.BufferGeometry(), q = new T.Float32BufferAttribute(new Float32Array(p.length / 3), 1); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('aSound', q); g.setIndex(ix); g.computeBoundingSphere();
  const mesh = new T.Mesh(g, waterMat()); mesh.frustumCulled = false; mesh.renderOrder = 4;
  // how deep it is at each point: read again when the village changes its shape for a tall window
  mesh.geometry.userData.live = 1; mesh.sound = all => { for (let i = 0; i < p.length; i += 3) { const z = p[i + 2]; if (all || Math.abs(z - VILLAGE.z) < 28) q.setX(i / 3, z > 470 ? 1.5 : Math.max(-0.4, -ground(p[i], z))); } q.needsUpdate = true; }; mesh.sound(true);
  // the camera always looks up the river: the water behind it need not be drawn
  mesh.reach = z => { let r = 0; while (r < zs.length - 2 && zs[r + 1] > z) r++; g.setDrawRange(r * cols * 6, Infinity); }; return mesh;
}
// a sky with real brightness: the sun is far above white, clouds are thick and lit from the side of the sun
let clear; const air3 = () => clear || (clear = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { uTime: U.time, uNoise: U.noise, ...DAY },
    vertexShader: 'varying vec3 vP; void main(){vP=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
    fragmentShader: `uniform float uTime; varying vec3 vP; ${NOISE}${SKY}
    float fbm(vec3 p){return n3(p)*.5+n3(p*2.03)*.26+n3(p*4.1)*.14+n3(p*8.3)*.1;}
    void main(){ vec3 d=normalize(vP); float y=max(d.y,0.), s=dot(d,sun), r=acos(clamp(s,-1.,1.));
      vec3 c=mix(haze,low,smoothstep(.0,.08,y)); c=mix(c,top,smoothstep(.04,.5,y)); c=mix(c,top*vec3(.72,.86,1.02),smoothstep(.35,1.,y));
      c+=sunC*(exp(-r*4.2)*.42+exp(-r*14.)*.5)*(.25+.75*warm)*(1.-.5*dusk); c=mix(c,mix(vec3(1.,.9,.7)*1.7,vec3(1.,.66,.40)*1.12,dusk),(1.-smoothstep(.036,.052,r))*smoothstep(.05,.4,warm));
      // clouds: thickness here and a little nearer to the sun; the difference is their lit edge
      vec2 w=d.xz/(y+.16); vec3 q=vec3(w*1.05+vec2(uTime*.006,0.),.3+uTime*.002), st=vec3(normalize(sun.xz-d.xz*.2)*.16,.05); q.xy+=(vec2(n3(q*1.7+3.),n3(q*1.7+9.))-.5)*.55; float k=fbm(q);
      float den0=smoothstep(.485,.625,k), den=den0*smoothstep(.015,.14,y)*(1.-smoothstep(.62,.95,y)); if(den>0.){ float lit=clamp(.6+(k-fbm(q+st))*4.6,0.,1.); vec3 cc=mix(mix(low,top,.45)*vec3(.8,.82,.88),mix(vec3(1.02,1.,.97),sunC*1.12,.25+.5*warm),lit); cc+=sunC*pow(max(s,0.),10.)*(1.-den0)*.9;
      c=mix(c,cc,den*.92); }
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }));
export function sky() {
  const s = new T.Mesh(new T.SphereGeometry(400, 32, 20), air3()); s.frustumCulled = false; s.renderOrder = 5; return s;
}
// the same sky with its clouds and its sun as 1 small round picture with real brightness: this is what the water mirrors. The clouds go slowly, so it is drawn anew only now and then
export function dome(R) {
  const S = 128, to = new T.WebGLRenderTarget(S, S, { type: R.extensions.has('EXT_color_buffer_float') || R.extensions.has('EXT_color_buffer_half_float') ? T.HalfFloatType : T.UnsignedByteType, depthBuffer: false, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter }), src = air3(), m = new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: src.uniforms, vertexShader: 'varying vec3 vP; void main(){ vP=position; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: src.fragmentShader.replace('normalize(vP)', 'vec3(2.*vP.x,max(1.-dot(vP.xy,vP.xy),0.),2.*vP.y)/(1.+dot(vP.xy,vP.xy))') });
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), m), s = new T.Scene(), c = new T.Camera(); quad.frustumCulled = false; s.add(quad); GLASS.uDome.value = to.texture;
  return () => { const was = R.getRenderTarget(), up = R.shadowMap.needsUpdate; R.shadowMap.needsUpdate = false; R.setRenderTarget(to); R.render(s, c); R.setRenderTarget(was); R.shadowMap.needsUpdate = up; };
}
// the banks, the boats and the peaks upside down in the water: the scene once more from under the surface, small and without what is too fine to be seen there. For a strong chip only
export function mirror(R, scene, river, hide) {
  const to = new T.WebGLRenderTarget(2, 2, { type: T.HalfFloatType, samples: 0 }), v = new T.PerspectiveCamera(), size = new T.Vector2(), look = v3(0, 0, 0), up = v3(0, 0, 0), plane = new T.Plane(), q = new T.Vector4(), k = new T.Vector4(), tone = new T.Color(); GLASS.uMir.value = to.texture; let on = [];
  return cam => {
    R.getDrawingBufferSize(size); const w = Math.ceil(size.x * 0.4), h = Math.ceil(size.y * 0.4); if (to.width !== w || to.height !== h) to.setSize(w, h); cam.updateMatrixWorld();
    cam.getWorldDirection(look); up.set(0, 1, 0).applyQuaternion(cam.quaternion); v.position.set(cam.position.x, -cam.position.y, cam.position.z); v.up.set(-up.x, up.y, -up.z); look.y *= -1; look.add(v.position); v.lookAt(look); v.projectionMatrix.copy(cam.projectionMatrix); v.updateMatrixWorld(); GLASS.uMirM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(v.projectionMatrix).multiply(v.matrixWorldInverse);
    // nothing under the water may come into the picture: the near plane of the camera is laid on the water
    plane.setComponents(0, 1, 0, 0.02).applyMatrix4(v.matrixWorldInverse); k.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant); const P = v.projectionMatrix, E = P.elements; q.set((Math.sign(k.x) + E[8]) / E[0], (Math.sign(k.y) + E[9]) / E[5], -1, (1 + E[10]) / E[14]); k.multiplyScalar(2 / k.dot(q)); E[2] = k.x; E[6] = k.y; E[10] = k.z + 1; E[14] = k.w; v.projectionMatrixInverse.copy(P).invert();
    on = [river, ...hide].filter(o => o && o.visible); on.forEach(o => { o.visible = false; }); const was = R.getRenderTarget(), sh = R.shadowMap.needsUpdate, a = R.getClearAlpha(); R.getClearColor(tone); R.shadowMap.needsUpdate = false; R.setClearColor(0, 0); R.setRenderTarget(to); R.clear(); R.render(scene, v); R.setRenderTarget(was); R.setClearColor(tone, a); R.shadowMap.needsUpdate = sh; on.forEach(o => { o.visible = true; }); GLASS.uMirOn.value = 1;
  };
}

// ---------- peaks and plants ----------
// a limestone tower: steep walls in buttresses and ledges, a wide foot, and a broken top with more than one summit
function peakGeo(n, R, H) {
  reseed(200 + n); const a0 = rnd(6), k = LOD.low ? 46 : LOD.lite ? 56 : 80, j = LOD.low ? 30 : LOD.lite ? 38 : 54;
  return sheet((u, w) => { const v = 1 - Math.pow(1 - w, 1.35), a = u * 6.283185, x = Math.cos(a), z = Math.sin(a), wide = noise(x * 1.5 + n * 9, z * 1.5 + 5), rib = 1 - Math.abs(noise(x * 3.4 + n * 3, z * 3.4 + v * 1.1) * 2 - 1), step = v * 6 + noise(x * 1.3 + n, z * 1.3) * 1.6, f = step - Math.floor(step), ledge = v < 0.93 ? 0.05 * (1 - f) : 0;
    const r = R * Math.sqrt(Math.max(0, 1 - Math.pow(v, 3.4))) * (0.7 + wide * 0.5 + rib * 0.17 - 0.08) * (1 + 0.34 * Math.pow(1 - v, 5)) * (0.94 + ledge) * (0.96 + 0.08 * noise(x * 9 + n, v * 15 + z * 9)), X = x * r + v * R * 0.16 * Math.sin(a0), Z = z * r;
    return [X, H * v * (0.76 + 0.4 * noise(X / R * 1.7 + n * 4 + 3, Z / R * 1.7 + 7)) - 1, Z]; }, k, j, () => WHITE);
}
const WHITE = new T.Color(1, 1, 1);
// one leaf: 2 halves that meet at a folded middle line
const leaf = (l, w) => { const g = new T.BufferGeometry(), f = w * 0.35, P = LOD.low ? [[0, 0, -l], [w, f, 0], [0, 0, l], [0, 0, -l], [0, 0, l], [-w, f, 0]] : [[0, 0, -l], [w, f, -l * 0.15], [0, 0, l * 0.1], [w, f, -l * 0.15], [0, -f * 0.6, l], [0, 0, l * 0.1], [0, 0, -l], [0, 0, l * 0.1], [-w, f, -l * 0.15], [-w, f, -l * 0.15], [0, 0, l * 0.1], [0, -f * 0.6, l]]; g.setAttribute('position', new T.Float32BufferAttribute(P.flat(), 3)); g.setAttribute('normal', new T.Float32BufferAttribute(P.flatMap(() => [0, 1, 0]), 3)); return g; };
// A crown as a tree carries it: clumps [x, y, z, radius, height, shade] at the ends of its limbs, each a soft dark heart with sprays of leaves laid across it.
// The sprays are spread evenly, none is hidden inside another clump, and all are lit as one round volume: deep and cool below, warm on top.
const SUNNY = new T.Color('#dfe487'), SHADY = new T.Color('#1f4a3a');
const canopy = (k, puffs, q, long, per, cs, sw = 0.05) => {
  const was = k.kind; k.as('leaf'); if (LOD.low) { long *= 1.05; per *= 0.85; } long /= Math.sqrt(q); per *= q; const low = Math.min(...puffs.map(p => p[1] - p[3] * p[4])), high = Math.max(...puffs.map(p => p[1] + p[3] * p[4]));
  const tone = (base, y, j) => { const h = clamp((y - low) / (high - low)); return new T.Color(base).multiplyScalar(0.62 + 0.5 * h).lerp(SHADY, 0.42 * (1 - h) * (1 - h)).lerp(SUNNY, 0.34 * h * h * (0.4 + j)).multiplyScalar(0.86 + 0.28 * j); };
  puffs.forEach(([X, Y, Z, R, f, c], m) => { const base = cs[c || 0], g = new T.IcosahedronGeometry(1, q < 0.4 ? 0 : q < 1 || LOD.low ? 1 : 2), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), s = R * (0.7 + 0.16 * noise(x * 2.1 + m * 3, z * 2.1 + y * 1.7)); P.setXYZ(i, x * s, y * s * f, z * s); g.attributes.normal.setXYZ(i, x * 0.8, y * 0.8 + 0.2, z * 0.8); }
    k.add(g, (x, y) => tone(base, (Y + y) * 0.55 + low * 0.45, 0).multiplyScalar(0.5), [X, Y, Z], null, null, (x, y) => sw * (0.5 + y * 0.12));
    const n = Math.round(4 * Math.PI * R * R * (1 + 2 * f) / 3 * per); for (let i = 0; i < n; i++) { const h = 1 - 2 * (i + 0.5) / n, a = i * 2.39996 + m, e = Math.sqrt(1 - h * h), d = v3(Math.cos(a) * e, h, Math.sin(a) * e), l = R * rnd(0.86, 1.04), p = [X + d.x * l, Y + d.y * l * f, Z + d.z * l]; if (puffs.some((o, w) => w !== m && Math.hypot(p[0] - o[0], (p[1] - o[1]) / o[4], p[2] - o[2]) < o[3] * 0.8)) continue;
      const N = v3(d.x, d.y / f, d.z).normalize(), side = v3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).cross(N).normalize(), up = N.clone().cross(side).addScaledVector(N, rnd(0.1, 0.6)); up.y -= 0.3; up.normalize(); const s = long * rnd(0.8, 1.25), w = s * 0.64, A = [], U = [], seed = Math.floor(rnd(900));
      for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { const v = (y + 0.35) * s, b = y > 0 ? -0.16 * s : 0; A.push(p[0] + side.x * w * x + up.x * v + N.x * b, p[1] + side.y * w * x + up.y * v + N.y * b, p[2] + side.z * w * x + up.z * v + N.z * b); U.push(x * 200, y * 200, seed, 30000); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(A, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(Array(6).fill([N.x * 0.85, N.y * 0.85 + 0.25, N.z * 0.85]).flat(), 3)); g.setAttribute('gp', new T.BufferAttribute(new Int16Array(U), 4)); k.add(g, tone(base, p[1] * 0.8 + (Y + N.y * R * f) * 0.2, rnd()), null, null, null, sw * (0.5 + p[1] * 0.12)); } }); k.kind = was; };
// a blade of grass or rice: narrow, widest below its middle, bent over to a fine point
const blade = (k, x0, z0, a, b, L, w, n, c, sw) => { const X = Math.cos(a), Z = Math.sin(a), p = v => [x0 + X * b * v * v, L * v * (1 - 0.2 * v * v) - (v ? 0 : 0.04), z0 + Z * b * v * v], P = [], s = (v, e) => { const q = p(v), u = w * (n < 2 ? 1 : v ? 1 : 0.55) * e; return [q[0] - Z * u, q[1], q[2] + X * u]; }; if (n > 1) P.push(...s(0, 1), ...s(0.5, 1), ...s(0, -1), ...s(0, -1), ...s(0.5, 1), ...s(0.5, -1), ...s(0.5, 1), ...p(1), ...s(0.5, -1)); else P.push(...s(0, 1), ...p(1), ...s(0, -1)); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(Array(P.length / 3).fill([X * 0.3, 0.92, Z * 0.3]).flat(), 3)); k.add(g, c, null, null, null, (x, y) => Math.max(0, y) * sw); };
// q: how full the plant is, 1 near the reader and less far away
export const PLANT = {
  // a round broadleaf tree: the trunk forks into limbs, and each limb ends in a clump of the crown
  tree(q = 1) { reseed(301); const k = new Kit().as('wood'), B = '#6d5140', L = '#7f6249', C = [[0, 4.35, 0, 1.3, 0.95, 0], [1.1, 3.65, 0.4, 0.95, 0.85, 1], [-1.05, 3.85, 0.5, 1, 0.85, 0], [0.2, 3.7, -1.1, 0.98, 0.85, 1], [0.05, 3.4, 1.15, 0.8, 0.8, 0], [0.28, 5.35, 0.12, 0.92, 0.9, 2]]; tube(k, [[0, -0.3, 0], [0.03, 0.35, 0], [0.1, 1.2, 0.03], [-0.04, 2.2, 0.08]], [0.34, 0.2, 0.17, 0.15], B, 8, 8); for (const [x, y, z] of C.slice(0, 5)) tube(k, [[-0.02, 1.9, 0.06], [x * 0.45, 2.7, z * 0.45], [x * 0.92, y - 0.1, z * 0.92]], [0.11, 0.085, 0.05], L, 5, 4); canopy(k, C, q, 0.4, 5, ['#6f9f41', '#5f9443', '#86b24e']); return k.geo(); },
  // the tree of village yards that grows in layers: limbs reach out to flat clumps, the lowest reach furthest
  tier(q = 1) { reseed(303); const k = new Kit().as('wood'), B = '#6d5140', L = '#7f6249', C = [[0, 5.3, 0, 1.15, 0.5, 2]]; for (let i = 0; i < 7; i++) { const u = i / 6, a = i * 2.4 + 0.6, d = 1.75 - 0.85 * u; C.push([Math.cos(a) * d, 2.7 + 2.1 * u, Math.sin(a) * d, 1.2 - 0.2 * u, 0.4, i % 3]); } tube(k, [[0, -0.3, 0], [0.02, 0.4, 0], [0.09, 2.2, 0.04], [0, 5.2, 0]], [0.36, 0.22, 0.18, 0.13, 0.07], B, 8, 10); for (const [x, y, z] of C.slice(1)) tube(k, [[0.05, y - 0.75, 0.02], [x * 0.5, y - 0.4, z * 0.5], [x * 0.95, y - 0.08, z * 0.95]], [0.09, 0.065, 0.035], L, 5, 4); canopy(k, C, q, 0.4, 5, ['#7dab48', '#6a9d45', '#92bb55']); return k.geo(); },
  bush(q = 1) { reseed(302); const k = new Kit(); canopy(k, [[0, 0.62, 0, 0.62, 0.85, 1], [0.5, 0.42, 0.14, 0.46, 0.85, 0], [-0.46, 0.46, 0.2, 0.48, 0.85, 1], [0.05, 0.4, -0.48, 0.46, 0.85, 0], [0.02, 0.34, 0.52, 0.38, 0.8, 0]], q, 0.24, 13, ['#6b9c3d', '#86b04a'], 0.04); return k.geo(); },
  // a low bush in flower: white, yellow or pink by the colour it is planted with
  bloom() { reseed(312); const k = new Kit(); canopy(k, [[0.12, 0.3, 0.05, 0.46, 0.8, 0], [-0.3, 0.24, 0.12, 0.36, 0.8, 1], [0.02, 0.24, -0.3, 0.36, 0.8, 0]], 0.8, 0.19, 17, ['#6b9c3d', '#86b04a'], 0.03); k.as('petal'); for (let i = 0; i < 30; i++) { const a = rnd(6.283), t = Math.acos(rnd(0.05, 1)), x = Math.sin(t) * Math.cos(a) * 0.68, y = 0.3 + Math.cos(t) * 0.46, z = Math.sin(t) * Math.sin(a) * 0.68, c = pick(['#fff6e2', '#f6d65a', '#f0a0b4', '#fff6e2']); for (let p = 0; p < 5; p++) { const b = p * 1.257, g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([x, y, z, x + Math.cos(b - 0.5) * 0.05, y + 0.03, z + Math.sin(b - 0.5) * 0.05, x + Math.cos(b + 0.5) * 0.05, y + 0.03, z + Math.sin(b + 0.5) * 0.05], 3)); g.setAttribute('normal', new T.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); k.add(g, c, null, null, null, 0.03); } } return k.geo(); },
  // young rice in a field under water: dark at the foot, light at the tips, the blades fall outwards
  paddy() { reseed(313); const k = new Kit().as('leaf'), n = LOD.low ? 12 : 15; for (let i = 0; i < n; i++) { const a = i * 2.4, r = 0.02 + 0.05 * rnd(); blade(k, Math.cos(a) * r, Math.sin(a) * r, a, rnd(0.1, 0.32), rnd(0.42, 0.72), LOD.low ? 0.019 : 0.015, 2, (x, y) => blend('#6f8a4c', '#ffffff', clamp(y * 2.4)), 0.1); } return k.geo(true); },
  bamboo(q = 1) { reseed(303); const k = new Kit(), wide = 1 / Math.sqrt(q); for (let i = 0; i < 10 * Math.sqrt(q); i++) { const a = rnd(6.28), r = rnd(0.15, 0.7), L = rnd(5.6, 8.6), b = rnd(0.8, 2.3), x = Math.cos(a), z = Math.sin(a), P = v => [x * (r + b * v * v), L * (v - 0.1 * v * v * v), z * (r + b * v * v)]; const pts = [0, 0.25, 0.5, 0.75, 1].map(P); const c = pick(['#8fa950', '#a9b85f', '#7f9d4c']); const g = new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => v3(...p))), q < 1 ? 5 : 8, 0.06, q < 1 ? 3 : 4); k.add(g, (x, y) => (y * 1.6) % 1 < 0.14 ? '#d9d59a' : c, null, null, null, (x, y) => y * y * 0.006);
      for (let j = 0; j < 28 * Math.sqrt(q); j++) { const v = rnd(0.32, 1), p = P(v), s = rnd(0.45, 0.85) * wide, g = new T.BufferGeometry(), q = rnd(6.28), dx = Math.cos(q), dz = Math.sin(q), dr = -rnd(0.2, 0.7) * s; g.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, dx * s * 0.5 - dz * 0.09, dr * 0.35, dz * s * 0.5 + dx * 0.09, dx * s, dr, dz * s, 0, 0, 0, dx * s, dr, dz * s, dx * s * 0.5 + dz * 0.09, dr * 0.35, dz * s * 0.5 - dx * 0.09], 3)); g.setAttribute('normal', new T.Float32BufferAttribute(Array(6).fill([dx * 0.4, 0.9, dz * 0.4]).flat(), 3)); k.add(g, blend(pick(['#6f9a48', '#8bb04f', '#a5c262']), '#4c7c42', 1 - v), p.map((o, i) => o + rnd(-0.25, 0.25)), null, null, p[1] * p[1] * 0.0065); } } return k.geo(); },
  palm(q = 1) { reseed(304); const N = q < 1 ? 9 : 15; const k = new Kit(), H = 6.6, P = v => [Math.sin(v * 1.3) * 1.1, H * v, 0]; k.add(new T.TubeGeometry(new T.CatmullRomCurve3([0, 0.3, 0.6, 1].map(v => v3(...P(v)))), q < 1 ? 6 : 14, 0.15, q < 1 ? 4 : 7), (x, y) => (y * 3) % 1 < 0.2 ? '#8d6f4c' : '#b0926a', null, null, null, (x, y) => y * y * 0.004); const t = P(1), sw = H * H * 0.004;
    crown(k, t, 3.2, 0.95, q < 1 ? 11 : 17, q < 1 ? 4 : LOD.low ? 7 : 10, ['#4f8848', '#6ba04e', '#83b058'], (x, y, z) => sw + Math.hypot(x - t[0], z - t[2]) * 0.03);
    for (let i = 0; i < 5; i++) k.ball(0.17, '#a98a3c', [t[0] + Math.cos(i * 1.3) * 0.24, t[1] - 0.2, t[2] + Math.sin(i * 1.3) * 0.24], null, q < 1 ? 4 : 7); return k.geo(); },
  banana(q = 1) { reseed(305); const k = new Kit(); for (const [x, z, s] of [[0, 0, 1], [0.8, 0.5, 0.75]]) { k.rod([x, -0.1, z], [x + 0.08, 1.9 * s, z], 0.15 * s, '#a9b06a', 0.09 * s, q < 1 ? 5 : 8); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + rnd(0.3), L = rnd(1.8, 2.4) * s, X = Math.cos(a), Z = Math.sin(a); k.add(sheet((u, v) => { const w = (u * 2 - 1) * 0.36 * s * Math.pow(Math.sin(Math.PI * (v * 0.94 + 0.05)), 0.6), y = 1.9 * s + 1.5 * s * v - 2.0 * s * v * v - Math.abs(w) * 0.35 + (i % 2) * 0.1; return [x + X * L * v - Z * w, y, z + Z * L * v + X * w]; }, q < 1 ? 2 : 4, q < 1 ? 5 : 9, (u, v) => blend(blend('#5c9a4a', '#9cc163', v * 0.8 + (Math.floor(v * 22) % 2) * 0.16), '#dfe2a0', Math.abs(u - 0.5) < 0.05 ? 0.6 : 0)), null, null, null, null, (x, y) => Math.max(0, y) * 0.018); } } return k.geo(); },
  reed() { reseed(306); const k = new Kit(); for (let i = 0; i < 22; i++) { const a = rnd(6.28), r = rnd(0.5), L = rnd(0.9, 1.9), b = rnd(0.2, 0.75), X = Math.cos(a), Z = Math.sin(a), g = new T.BufferGeometry(), w = 0.021, q = v => [X * (r + b * v * v), L * v - b * 0.4 * v * v, Z * (r + b * v * v)], A = q(0), B = q(0.55), C = q(1), s = [-Z * w, 0, X * w]; g.setAttribute('position', new T.Float32BufferAttribute([A[0] - s[0], A[1] - 0.2, A[2] - s[2], A[0] + s[0], A[1] - 0.2, A[2] + s[2], B[0] - s[0], B[1], B[2] - s[2], A[0] + s[0], A[1] - 0.2, A[2] + s[2], B[0] + s[0], B[1], B[2] + s[2], B[0] - s[0], B[1], B[2] - s[2], B[0] - s[0], B[1], B[2] - s[2], B[0] + s[0], B[1], B[2] + s[2], ...C], 3)); g.setAttribute('normal', new T.Float32BufferAttribute(Array(9).fill([X * 0.3, 0.95, Z * 0.3]).flat(), 3)); k.add(g, pick(['#7fa350', '#96b35a', '#6a9148', '#b9bd6a']), null, null, null, (x, y) => Math.max(0, y) * 0.05); if (i % 6 === 0) k.add(new T.SphereGeometry(0.06, 5, 5), '#dcc490', C, [0, 0, 0], [1, 4, 1], 0.09); } return k.geo(); },
  grass() { reseed(311); const k = new Kit().as('leaf'), n = LOD.low ? 10 : 16; for (let i = 0; i < n; i++) { const a = rnd(6.28), r = rnd(0.32); blade(k, Math.cos(a) * r, Math.sin(a) * r, a, rnd(0.08, 0.28), rnd(0.2, 0.46), 0.011, 2, (x, y) => blend('#8f9a62', '#ffffff', clamp(y * 3.4)), 0.09); } return k.geo(true); },
  rice(q = 1) { reseed(307); const k = new Kit().as('leaf'), n = q < 1 ? 5 : LOD.low ? 8 : 12; for (let i = 0; i < n; i++) { const a = i * 2.4, r = 0.03 + (i % 4) * 0.1; blade(k, Math.cos(a) * r, Math.sin(a) * r, a + rnd(-0.5, 0.5), rnd(0.12, 0.34), rnd(0.42, 0.74), q < 1 ? 0.034 : 0.017, q < 1 ? 1 : 2, (x, y) => blend('#9aa76a', '#ffffff', clamp(y * 2.6)), 0.09); } return k.geo(true); },
  pad() { return new Kit().add(leafGeo(0.62, 0.03, 0.1), null).geo(); },
  rock() { reseed(308); const g = new T.IcosahedronGeometry(0.5, 2), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const s = 0.75 + noise(P.getX(i) * 3 + 5, P.getZ(i) * 3 + P.getY(i)) * 0.5; P.setXYZ(i, P.getX(i) * s * 1.3, P.getY(i) * s * 0.7, P.getZ(i) * s); } g.computeVertexNormals(); return new Kit().add(g, (x, y) => blend('#8d8a7c', '#c5bfa6', y * 1.5 + 0.4)).geo(); },
  hut() { reseed(309); const k = new Kit(); k.box(3.6, 1.7, 2.4, '#c79f62', [0, 1.05, 0]); for (let i = 0; i < 13; i++) k.rod([-1.8 + i * 0.3, 0.2, 1.23], [-1.8 + i * 0.3, 1.9, 1.23], 0.03, BAMBOO[1], 0.03, 4); k.box(0.8, 1.3, 0.05, '#5b3b24', [-0.5, 0.85, 1.24]); k.box(0.7, 0.55, 0.05, '#6b4a2e', [0.95, 1.25, 1.24]); for (const x of [-1.9, 1.9]) for (const z of [-1.9, 1.9]) k.rod([x, -0.8, z], [x, 1.9, z], 0.07, WOOD[0]); k.box(4.2, 0.16, 4, '#a9805a', [0, 0.18, 0]); thatch(k, 4.7, 2.2, 1.5, 1.8, { rows: 3, fine: 4, ties: 0 }); return k.geo(); },
};
// where everything grows; keep() says no for the places the reader looks through
export function* plants(keep, fine, wet, mill) {
  const group = new T.Group(), put = {}, info = {}, C = new T.Color(); reseed(999);
  const add = (n, x, z, s, y, tint) => { if (n === 'tree' && h2(Math.round(x * 7), Math.round(z * 7)) < 0.36) n = 'tier'; (put[n] ||= {}); const k = Math.floor((60 - z) / 30); (put[n][k] ||= []).push([x, y ?? ground(x, z) - 0.05, z, s, rnd(6.283), tint]); };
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
  for (let i = 0; i < 20000 * f; i++) { const z = i < 9000 * f ? -rnd(-215, 34) : i > 15000 * f ? -rnd(-246, -164) : -rnd(-30, 50), s = i > 15000 * f ? -1 : rnd() < 0.5 ? -1 : 1, x = midX(z) + s * (half(z) + rnd(6, 38)), y = ground(x, z, info); if (info.terr < 0 || info.fr > 0.68 || info.pad > 0.1 || (moist(x, z) > 0.4 ? wet(x, z, 0.2) : keep(x, z, 0.4))) continue; add('rice', x, z, rnd(0.9, 1.5), y - 0.02, landColor(x, z, y, info)); }
  // green at the ends and corners of the fields under the water wheel
  for (const [n, X, Z, k] of [['banana', 17, -13, 1.1], ['banana', 18.4, -15, 0.95], ['bush', 16.8, -20, 0.9], ['bush', 17.4, -30, 1.1], ['bush', 16.4, -39, 0.9], ['bush', -8.5, -45.6, 0.7], ['bush', 3.8, -43, 0.8], ['banana', -33.6, -14, 1.05], ['banana', -34.4, -17, 1.2], ['bush', -33.4, -22.5, 0.9], ['bush', -33, -33, 1], ['bush', -23.6, -45, 1.1], ['palm', -34.5, -8, 1], ['palm', 18.6, -24, 1.05], ['bush', -16.5, -4, 0.5], ['bush', -29.5, -4.2, 0.7], ['banana', -27.6, -4, 0.75], 
    // groves at the foot of the rocks and up the slope beside the fields
    ['bamboo', -24, -53, 0.9], ['bamboo', -20.5, -55, 1.05], ['tree', -14, -52, 0.95], ['palm', -9.5, -53, 1], ['banana', -12, -49.5, 1], ['banana', -4.4, -51, 1.1], ['tree', 1.5, -52, 0.8], ['bamboo', 6.5, -53, 1], ['palm', 10, -49, 1.1], ['banana', 13.4, -46, 1.15], ['tree', 18, -47, 1], ['bamboo', 22, -43, 1.05], ['bamboo', 25, -39, 0.95], ['tree', 22.5, -33, 1], ['banana', 20.5, -29, 1.15], ['palm', 25.5, -27, 1.15], ['banana', 23.2, -22.5, 1], ['tree', 27, -18, 0.9], ['bamboo', 29.5, -31, 1.1], ['palm', 22.6, -14.5, 0.95], ['tree', -36.5, -26, 1], ['bamboo', -37, -36, 1], ['banana', -34.8, -40, 1.1], ['tree', -29, -50, 0.9],
    ...[[-22, -50.5], [-17, -50], [-8, -48.5], [-1.5, -48], [4.4, -47], [9, -46], [17.2, -42], [19.6, -37], [18.4, -33], [20.4, -24.6], [18.6, -20.6], [20.8, -18], [24.6, -15.6], [-33.6, -29], [-34.6, -20], [16.8, -9.6]].map(([X, Z], i) => ['bush', X, Z, 0.7 + (i % 4) * 0.16]),
    ...[[-19, -49.6], [-12.6, -47.8], [-5.8, -47.4], [1.6, -45.6], [7, -44.6], [12.4, -44], [17.8, -36], [17.6, -26.4], [18.2, -17], [17.4, -12.2], [20, -12.6], [-33.4, -18.6], [-33.2, -26], [-23.6, -3.6], [-12.8, -3.9], [12.8, -8.6], [14.6, -9.4], [-28.6, -3.4]].map(([X, Z], i) => ['bloom', X, Z, 0.7 + (i % 3) * 0.2]),
    ...[-26, -24.6, -22.8, -17, -15.8, -14.6, -9.6, -8.4, -7.6, -5.4, 5.2, 6].map((X, i) => ['reed', X, -1.7 - Math.max(0, X - 1) * 0.5 - (i % 3) * 0.3, 0.6 + (i % 4) * 0.13])]) { const [x, z] = turned(mill, X, Z); add(n, x, z, k); }
  // the plots beside the school and the store: rice in rows, bushes and bananas on the corner of the yard
  for (const p of PADS) if (p.yard) { const c = Math.cos(p.a), s = Math.sin(p.a), st = fine ? 0.46 : 0.62; for (let a = -14; a < 14; a += st) for (let b = -14; b < 14; b += st) { const X = a + rnd(-0.07, 0.07), Z = b + rnd(-0.07, 0.07), x = p.hx + X * c + Z * s, z = p.hz - X * s + Z * c, y = ground(x, z, info); if (info.terr >= 60 && info.fr < 0.5 && info.flat > 0.45) add('rice', x, z, rnd(0.85, 1.15), y - 0.02, landColor(x, z, y, info)); } for (const [n, X, Z, k] of p.green) add(n, p.hx + X * c + Z * s, p.hz - X * s + Z * c, k); }
  for (let i = 0; i < 260; i++) { const z = -rnd(-392, -338), s = rnd() < 0.5 ? -1 : 1, x = midX(z) + s * (half(z) - rnd(0.5, 9)); if (z > 354 && ground(x, z) < -0.2 && !keep(x, z, 0.4)) add('pad', x, z, rnd(0.6, 1.5), 0.02); }
  (put.hut ? Object.values(put.hut).flat() : []).filter(h => Math.abs(h[0] - midX(h[2])) < half(h[2]) + 17).forEach((h, i) => { if (i % 2 === 0) SMOKE.push([h[0], h[1] + 3.3 * h[3], h[2]]); });
  reseed(77); const M = new T.Matrix4(), Q = new T.Quaternion(), UP = v3(0, 1, 0);
  for (const [n, by] of Object.entries(put)) { yield; const many = ['tree', 'tier', 'bush', 'bamboo', 'rice', 'palm', 'banana'].includes(n), geo = PLANT[n](), far = many ? PLANT[n](0.3) : null, mat = ['rock', 'hut', 'pad'].includes(n) ? MAT.solid : ['tree', 'tier', 'bush', 'bloom', 'palm'].includes(n) ? MAT.sprig : MAT.leaf;
    for (const [k, l] of Object.entries(by)) { const m = new T.InstancedMesh(geo, mat, l.length); l.forEach(([x, y, z, s, a, tint], i) => { if (n === 'hut') a = Math.atan2(midX(z) - x, 0.0001 + 3) + 0; M.compose(v3(x, y + (n === 'hut' ? 0.25 : 0), z), Q.setFromAxisAngle(UP, a), v3(s, s * (n === 'hut' ? 1 : 0.9 + h2(i, 3) * 0.25), s)); m.setMatrixAt(i, M); C.set(tint || '#ffffff'); if (!tint) C.multiplyScalar(0.88 + h2(i, 8) * 0.22); m.setColorAt(i, C); });
      m.computeBoundingSphere(); m.receiveShadow = false; m.castShadow = ['tree', 'tier', 'palm', 'bamboo', 'hut', 'banana'].includes(n); m.userData.z = 45 - k * 30; m.userData.r = 15; m.userData.reach = n === 'grass' ? 42 : n === 'rice' || n === 'reed' || n === 'pad' || n === 'bloom' ? 70 : n === 'bush' ? 120 : 175; if (far) { m.userData.near = geo; m.userData.far = far; } m.userData.leafy = 1; m.userData.frond = n === 'palm'; group.add(m); } }
  yield;
  // the peaks
  const list = [[-34, -72, 0, 1.0], [37, -86, 1, 1.12], [-52, -40, 2, 0.95], [56, -46, 0, 0.9], [-27, -128, 1, 0.8], [30, -140, 2, 0.95], [-66, -108, 0, 1.3], [70, -120, 1, 1.35], [-46, -168, 2, 1.05], [52, -188, 0, 1.0], [-84, -160, 1, 1.5], [90, -170, 2, 1.5], [-60, -214, 0, 1.1], [66, -240, 1, 0.95], [-95, -236, 2, 1.4], [105, -262, 0, 1.3], [-76, -280, 1, 0.8], [88, -318, 2, 0.8], [-100, -340, 0, 0.9], [-70, 4, 1, 1.0], [74, 0, 2, 1.1], [-52, 30, 0, 1.15], [33, 40, 2, 1.1], [-62, 84, 1, 1.7], [50, 88, 0, 1.65], [-88, 60, 2, 1.7], [92, 52, 1, 1.6], [-20, 128, 2, 2.1], [26, 138, 0, 2.2], [-80, 130, 1, 2.2], [84, 140, 2, 2.1]];
  const tuftGeo = (() => { reseed(314); const k = new Kit(); canopy(k, [[0, 0.55, 0, 0.72, 0.85, 1], [0.55, 0.36, 0.2, 0.52, 0.85, 0], [-0.5, 0.4, -0.15, 0.5, 0.85, 0]], 0.3, 0.25, 12, ['#6b9c3d', '#86b04a'], 0.04); return k.geo(); })();
  [0, 1, 2].forEach(v => { const g = peakGeo(v, [13, 15, 11][v], [35, 31, 38][v]), l = list.filter(p => p[2] === v), at = l.map(() => new T.Mesh(g, MAT.rock)); at.forEach(o => { o.userData.field = 1; }); l.forEach(([x, oz, , s], i) => { const z = -oz, far = Math.sign(x), r = [13, 15, 11][v] * s * 1.7; let X = midX(z) + far * Math.max(Math.abs(x), half(z) + 16 + r); for (let q = 0; q < 12 && keep(X, z, r); q++) X += far * 6; M.compose(v3(X, 0, z), Q.setFromAxisAngle(UP, x), v3(s, s * (0.9 + h2(i, 1) * 0.3), s)); M.decompose(at[i].position, at[i].quaternion, at[i].scale); }); group.add(...at);
    // bushes and small trees hold on to the tops and the ledges
    const P = g.attributes.position, N = g.attributes.normal, spots = []; for (let q = 0; q < 4000 && spots.length < (fine ? 60 : 26); q++) { const e = Math.floor(rnd(P.count)); if (Math.abs(N.getY(e)) > 0.3 && P.getY(e) > 7 && spots.every(o => Math.hypot(o.x - P.getX(e), o.y - P.getY(e), o.z - P.getZ(e)) > 1.7)) spots.push(v3(P.getX(e), P.getY(e), P.getZ(e))); }
    at.forEach((o, i) => { o.updateMatrix(); const m = new T.InstancedMesh(tuftGeo, MAT.sprig, spots.length); spots.forEach((p, e) => { const s = (1.3 + h2(e, i) * 1.5) / o.scale.x; M.compose(v3(p.x, p.y - 0.3 * s, p.z), Q.setFromAxisAngle(UP, e), v3(s, s * (1 + h2(i, e) * 0.5), s)); m.setMatrixAt(e, M); m.setColorAt(e, C.set('#ffffff').multiplyScalar(0.8 + h2(e, 4) * 0.25)); }); m.computeBoundingSphere(); m.userData.field = 1; o.add(m); }); });      // one by one, so that only those in view are drawn
  return group;
}

// ---------- the 5 landings ----------
const G = () => new T.Group();
const fruit = (k, x, y, z, w, n) => { for (let i = 0; i < n; i++) { const c = pick(['#e39a33', '#f0c23f', '#7fa744', '#c94b32', '#4f8a45', '#e8b04a']); k.ball(rnd(0.1, 0.17), c, [x + rnd(-w, w), y + rnd(0.16), z + rnd(-0.22, 0.22)], [1, 0.9, 1], 8); } };
// the rice fields that the water wheel feeds, in the plane of the wheel: from the bank of the river up the first steps of the hill, where the other terraces go on. The highest gets the water, each lets it out into the next one below, the last into the river. All lie lower than the mouth of the trough
// the banks follow the steps of the hill: for each, where it runs, from the right end to the left; between 2 of them lies 1 level
const BANKS = [[-10.6, -8, -6.1, -6, -6.1, -6.2, -6.3, -6.6], [-15.4, -12.6, -11.5, -11.5, -11.6, -11.8, -12, -12.4], [-20.8, -18.6, -17.8, -17.8, -17.9, -18, -18.4, -19], [-28.2, -25.7, -24.9, -25, -25.4, -25.9, -27, -29.2], [-36, -34.8, -34, -35.4, -37.4, -40, -42.4, -44], [-41.6, -41.2, -41.6, -44, -45.6, -47.6, -49, -50]], RX = 16, STEPX = 7;
const edge = (b, X) => { const u = clamp((RX - X) / STEPX, 0, 6.999), i = Math.floor(u), q = u - i, B = BANKS[b]; return mix(B[i], B[i + 1], q * q * (3 - 2 * q)) + (b > 2 ? 0.75 : 0) + (b ? 0.75 : 0.35) * Math.sin(X * 0.3 + b * 1.9) + 0.3 * Math.sin(X * 0.71 + b); };      // above the third bank it may only swing down the hill, or the step of the hill would stand in the water
const bow = (X, Z) => X + 1.15 * Math.sin(Z * 0.2 + 0.6) + 0.45 * Math.sin(Z * 0.47 + X * 0.15);      // and no bank across them is straight either
// the fields: left and right end, the bank in front, height of the water, where the front bank is open, how old the rice is, does the water also come in from a neighbour (-1 left, 1 right)
export const FIELDS = [[-21, -8.9, 4, 3.58, -15.2, 0.8, 1], [-8.1, 3.6, 4, 3.58, -6.9, 0.95, 0], [4.4, 15, 4, 3.58, 9, 0.7, -1],
  [-31, -17.9, 3, 2.36, -24, 0.9, 0], [-17.1, -1.2, 3, 2.36, -9.6, 1, 0], [-0.4, 14.4, 3, 2.36, 6, 0.85, 0],
  [-32, -20.2, 2, 1.84, -27, 0.7, 0], [-19.4, -5.4, 2, 1.84, -12.6, 0.8, 0], [-4.6, 13.8, 2, 1.84, 3, 0.95, 0],
  [-30.5, -14.2, 1, 1.46, -21, 0.85, 0], [-13.4, 1.4, 1, 1.46, -6.2, 0.45, 0], [2.2, 15, 1, 1.46, 7, 0.75, 0],
  [-31.5, -18.4, 0, 1.1, -25.5, 0.6, 0], [-17.6, -3.9, 0, 1.1, -11, 0.75, 0], [-3.1, 11, 0, 1.1, 7, 0.65, 0]];
const NEW = 10;      // the field that is being planted
// is this spot kept free for the fields and their pipe
export const paddy = (p, x, z, r) => { const c = Math.cos(ALONG), s = Math.sin(ALONG), X = (x - p.x) * c - (z - p.z) * s, Z = (x - p.x) * s + (z - p.z) * c; return X > -33.8 - r && X < 17 + r && Z < -3 + r && Z > edge(5, X) - 0.8 - r; };
// the hill round the fields: its rice is of the same year, so mostly green
export const moist = (x, z) => x < midX(z) ? smooth(158, 178, z) * (1 - smooth(236, 258, z)) : 0;
// how the water wheel stands: along the current, so that the water pushes the paddles straight on
export const ALONG = 1.5;
export const turned = (p, X, Z) => [p.x + X * Math.cos(ALONG) + Z * Math.sin(ALONG), p.z - X * Math.sin(ALONG) + Z * Math.cos(ALONG)];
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
    person(k, [4.8, 0, 2.1], { shirt: '#d8c7a0', hat: false, hold: 'pen' });
    for (const [x, z, t, c] of [[3.7, 3.4, 1.4, '#b5533c'], [6.2, 3.3, -1.4, '#2f6b74'], [4.3, 4.3, 2.9, '#40618f'], [5.5, 4.35, 3.4, '#6d4a7c']]) { k.box(0.6, 0.3, 0.5, WOOD[1], [x, 0.15, z]); person(k, [x, 0.28, z], { sit: 1, shirt: c, turn: t, size: 0.86, hold: 'pen' }); }
    const w = '#7d5c3e'; k.curve([[6.6, -0.4, 0.2], [6.4, 1.5, 0.3], [6.8, 3.3, 0], [6.5, 5, 0.2]], 0.5, w, 16, 9); for (const [x, y, z] of [[9, 6, 1], [4.2, 6.2, 1.2], [6.4, 7.4, -1.6], [8.4, 5.6, -1.8], [5, 5.6, -1.6]]) k.curve([[6.65, 3, 0.1], [(6.6 + x) / 2, y - 1.7, z / 2], [x, y, z]], 0.2, w, 10, 7); for (const s of [-1, 0.2, 1.1]) k.rod([6.6, 0.5, 0.2], [6.6 + s * 1.3, -0.1, 1.1 - s * 0.4], 0.24, w, 0.08);
    g.add(k.mesh(MAT.sway)); const l = new Kit(); canopy(l, [[6.6, 7.7, 0, 2.3, 0.8, 0], [9.2, 6.6, 1, 1.8, 0.75, 1], [4, 6.7, 1.1, 1.8, 0.75, 0], [6.2, 7, -2, 1.75, 0.75, 1], [8.3, 6.2, -2, 1.55, 0.75, 0], [6.9, 6.3, 2, 1.5, 0.75, 1], [5, 5.9, -1.7, 1.3, 0.7, 1], [7.2, 9, 0.3, 1.5, 0.75, 2]], 1, 0.46, 4.4, ['#6f9f41', '#5f9443', '#86b24e'], 0.035); g.add(l.mesh(MAT.sprig));
    return { g, act() { } }; },
  market() { reseed(402); const g = G(), list = [];
    const boat = (x, z, r, o) => { const k = sampan({ L: o.L || 2.2, W: 0.62, bands: o.b }); for (const f of o.f || []) { k.add(new T.CylinderGeometry(0.42, 0.32, 0.26, 14, 1), '#b98d49', [f, 0.02, 0]); fruit(k, f, 0.16, 0, 0.3, 13); } for (const [q, s, t, a, c] of o.p) person(k, [q, s ? -0.05 : -0.1, 0], { sit: s, turn: t, hold: s ? 'offer' : 'oar', shirt: c });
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
    for (const h of [0.7, 1.6]) k.rod([-2.85, y + h, 1.9], [2.85, y + h, 1.9], 0.05, WOOD[2]); k.box(1.05, 1.6, 0.1, '#4a3020', [0.9, y + 0.95, 1.86]); person(k, [0.9, y + 0.15, 1.95], { hold: 'hip', shirt: '#8b3d46' });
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
    person(k, [-2.5, 0.77, 0.1], { hold: 'basket', turn: -1.57, shirt: '#d8c7a0' });
    const floor = x => mix(0.77, 0.71, smooth(3.3, 3.7, x)), folk = [['#40618f', 'pole', 0], ['#b5533c', '', 2.3], ['#84568f', '', 4.2]].map(([shirt, load, at], i) => { const w = walker({ shirt, load, woman: i === 2 }); g.add(w.g); return Object.assign(w, { at, o: [2.0, 0, 0.1], floor }); }), go = stroll(folk, 3.7, 0.42, 21);
    g.add(k.mesh()); const b = new Kit(); hull(b, 2.9, 0.85, 0.6, 0.5, ['#7a4d2c', '#2f7d74', '#d8b878'], false);
    // its floor lies above the water outside, also when it rolls; under the roof the fruit waits to be carried ashore
    b.sheet((u, v) => { u = u * 1.8 - 0.9; const w = 0.85 * Math.pow(1 - Math.pow(Math.abs(u), 2.4), 0.75); return [u * 2.9, 0.5 * Math.pow(Math.abs(u), 2.6) - 0.04, (v * 2 - 1) * w * 0.97]; }, 26, 5, (u, v) => blend('#b98a56', '#94683d', (Math.floor(v * 5) % 2) * 0.6 + (Math.floor(u * 26) % 7 ? 0 : 0.35)));
    for (const [x, z, r] of [[0.05, -0.28, 0.27], [0.1, 0.32, 0.25], [0.72, 0.02, 0.3]]) { basket(b, [x, -0.03, z], r, 0.26); fruit(b, x, 0.2, z, r * 0.62, 12); } b.as(); sack(b, [1.35, 0.13, -0.24], 0.3, 0.8); sack(b, [1.38, 0.13, 0.26], -0.2, 0.8); sack(b, [1.36, 0.36, 0.02], 0.9, 0.78); for (const x of [-0.4, 1.5]) for (const s of [-0.6, 0.6]) b.rod([x, 0, s], [x, 1.5, s], 0.045, BAMBOO[1]); const at = b.parts.length; thatch(b, 2.7, 0.95, 0.5, 1.45, { rows: 4, n: 14, ties: 0 }); b.parts.slice(at).forEach(p => p.translate(0.55, 0, 0)); person(b, [-1.3, -0.03, 0], { hold: 'oar', turn: 1.57, shirt: '#40618f' });
    const m = b.mesh(); m.rotation.y = -Math.PI * 0.06; m.position.set(-5.6, 0.3, 0.7); g.add(m); return { g, act(e) { go(e); m.position.y = 0.3 + Math.sin(e) * 0.05; m.rotation.x = Math.sin(e * 0.95) * 0.07; m.rotation.z = Math.sin(e * 1.2) * 0.03; } }; },
  // The river comes from +x and leaves to -x, the bank is at -z. The current takes the paddles along at the bottom, so the tubes fill there, ride up on the -x side with the mouth
  // ahead of them (that is, up), tip over just past the top into the trough and go down empty.
  mill(home) { reseed(405); const there = (X, Z) => turned(home, X, Z);
    const g = G(), k = new Kit(), R = 3.7, w = 0.62, hub = R - 0.75, SPIN = 0.24;
    for (const z of [-w, w]) { k.add(new T.TorusGeometry(R, 0.07, 6, 64), BAMBOO[0], [0, 0, z]); k.add(new T.TorusGeometry(R * 0.86, 0.05, 6, 64), BAMBOO[2], [0, 0, z]); k.add(new T.TorusGeometry(R * 0.4, 0.05, 6, 40), BAMBOO[1], [0, 0, z]); }
    for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283, b = a + 0.32; for (const z of [-w, w]) k.rod([Math.cos(a) * 0.18, Math.sin(a) * 0.18, z * 0.6], [Math.cos(b) * R, Math.sin(b) * R, z], 0.045, BAMBOO[i % 3], 0.035, 5); k.rod([Math.cos(b) * R, Math.sin(b) * R, -w - 0.12], [Math.cos(b) * R, Math.sin(b) * R, w + 0.12], 0.04, WOOD[1], 0.04, 5); k.box(0.62, 0.05, w * 1.7, '#b08a50', [Math.cos(b) * R * 0.93, Math.sin(b) * R * 0.93, 0], [0, 0, b]);
      const c = b + 0.14, q = 1.03 * R, foot = [Math.cos(c) * q, Math.sin(c) * q, -w + 0.18], mouth = [Math.cos(c - 0.2) * q, Math.sin(c - 0.2) * q, -w - 0.34]; k.rod(foot, mouth, 0.105, '#d4ab68', 0.105, 8); k.rod(mouth.map((v, n) => v + (foot[n] - v) * 0.02), mouth.map((v, n) => v - (foot[n] - v) * 0.015), 0.085, '#5b3f22', 0.085, 8); }
    k.rod([0, 0, -1.3], [0, 0, 1.3], 0.17, WOOD[0], 0.17, 10); const wheel = k.mesh(); wheel.position.y = hub; g.add(wheel);
    const f = new Kit(); for (const z of [-1.15, 1.15]) for (const s of [-1.5, 1.5]) f.rod([s, -1.6, z * 1.25], [0, hub + 0.25, z], 0.12, WOOD[0]); for (const z of [-1.4, 1.4]) f.rod([-1.1, 0.5, z], [1.1, 0.5, z], 0.07, WOOD[1]);
    // the trough under the mouths, then a long bamboo pipe on legs that goes down gently to the highest field
    const lift = (X, Z) => { const [x, z] = there(X, Z); return ground(x, z); }, zt = -w - 0.62, A = [2.5, hub + 2.42, zt], B = [-1.6, hub + 2.18, zt], C = [-4.7, 4.2, -38.2], flume = (p, q, r) => { f.rod(p, q, r, BAMBOO[2], r, 8); const up = a => [a[0], a[1] + r * 0.62, a[2]]; f.rod(up(p), up(q), r * 0.72, '#a9d8e4', r * 0.72, 6); };
    flume(A, B, 0.2); const way = [[B[0] + 0.15, B[1] - 0.14, B[2] + 0.1], [-1.9, 4.86, -11.6], [-3.9, 4.52, -25.2], C]; for (let i = 0; i < 3; i++) flume(way[i], way[i + 1], 0.17 - i * 0.008);      // 3 lengths, each a little lower and turned a little, as they are tied together
    for (let q = 0; q < 12; q++) { const w0 = 0.21 + q * 0.248, i = Math.min(2, Math.floor(w0)), [x, h1, z] = [0, 1, 2].map(n => mix(way[i][n], way[i + 1][n], w0 - i)), h = h1 - 0.2; for (const s of [-0.5, 0.5]) f.rod([x + s, Math.max(-1, lift(x + s, z + s * 0.3) - 0.3), z + s * 0.3], [x - s * 0.2, h + 0.35, z], 0.06, BAMBOO[1]); f.rod([x - 0.3, h, z], [x + 0.3, h, z], 0.045, BAMBOO[0]); } for (const s of [-0.4, 0.4]) f.rod([2.0 + s, -1.4, zt - 0.5], [2.0 - s * 0.2, hub + 2.5, zt], 0.07, BAMBOO[1]); f.rod([1.7, hub + 2.2, zt], [2.3, hub + 2.2, zt], 0.05, BAMBOO[0]);
    // the fields: a bank of earth with grass on its face, water, young rice. Where the bank is open the water goes down to the next one
    const falls = [], step = LOD.low ? 0.52 : LOD.lite ? 0.48 : 0.42, clump = PLANT.paddy(), M0 = new T.Matrix4(), Q0 = new T.Quaternion(), UP = v3(0, 1, 0), C0 = new T.Color(), old = [], rim = ([l, r, b], n, e) => { const c = Math.cos(n), s = Math.sin(n), q = 1 / Math.pow(Math.pow(Math.abs(c), 8) + Math.pow(Math.abs(s), 8), 1 / 8), X = (l + r) / 2 + c * q * ((r - l) / 2 + e), a = edge(b, X), d = edge(b + 1, X) + 0.75; const Z = (a + d) / 2 + s * q * ((a - d) / 2 + e); return [bow(X, Z), Z, X]; };
    FIELDS.forEach((F, i) => { const [l, r, b, y, gap, age, from] = F, cx = (l + r) / 2, mid = X => (edge(b, X) + edge(b + 1, X) + 0.75) / 2, cz = mid(cx), side = from ? (from > 0 ? r : l) : 0, foot = b ? FIELDS.find(q => q[2] === b - 1)[3] : 0;
      const open = (X, Z) => Math.max(Z > mid(X) + 1 ? 1 - smooth(0.2, 0.55, Math.abs(X - gap)) : 0, b === 4 && ((i > 0 && Math.abs(X - l) < 1) || (i < 2 && Math.abs(X - r) < 1)) ? 1 - smooth(0.2, 0.55, Math.abs(Z - mid(X))) : 0);
      f.as('earth').sheet((u, v) => { const k = Math.round(v * 5), n = u * 6.283, [X, Z, X0] = rim(F, n, [-0.16, 0, 0.12, 0.34, 0.46, 0.72][k]), o = open(X0, Z), top = y + 0.17 - o * 0.2 + 0.05 * Math.sin(X0 * 1.9 + Z); return [X, [y - 0.2, top - 0.02, top, top - 0.02, Math.min(top, y - 0.12), Math.min(y - 0.3, lift(X, Z) - 0.25)][k], Z]; }, LOD.low ? 110 : 200, 5, (u, v) => blend(v < 0.3 ? '#6f5a3a' : v > 0.9 ? '#7d9c4c' : v > 0.5 ? '#8c7449' : '#a38c5c', v < 0.3 ? '#83693f' : v > 0.9 ? '#6d9046' : v > 0.5 ? '#6f8a44' : '#8a9450', smooth(0.35, 0.75, noise(u * 48 + i * 7, v * 3))));
      f.as('fruit').sheet((u, v) => { const [, Z, X] = rim(F, u * 6.283, 0.05), x = mix(cx, X, v), z = mix(mid(x), Z, v); return [bow(x, z), y, z]; }, 90, 5, (u, v) => blend(blend('#a9d8e0', '#8fbfa6', age * 0.9), '#93a279', v * v * (0.3 + 0.25 * Math.sin(u * 40 + i))));      // muddy along the bank, greener under old rice
      if (side) f.sheet((u, v) => { const X = side + from * mix(-0.3, 1.1, v); return [bow(X, mid(X)), y + 0.012, mid(X) + from * (u - 0.5) * 0.6]; }, 2, 3, () => '#a5cdbd');
      const front = edge(b, gap), out = bow(gap, front), low = b ? foot : lift(out, front + 0.95) + 0.07, long = 0.95;
      falls.push([out, y, front + 0.1, low, front + long]); f.sheet((u, v) => [out - (u - 0.5) * (0.62 - 0.12 * v) + 0.05 * Math.sin(v * 9), y + 0.015 - (y + 0.015 - low) * Math.pow(smooth(0.35, 1, v), 1.4), mix(front - 0.15, front + long, v)], 4, 10, (u, v) => blend('#93c3bd', '#d9ebe6', smooth(0.35, 0.9, v) * (0.5 + 0.5 * Math.sin(u * 14))));
      f.as('stone'); for (let n = 0; n < 6; n++) { const s = n % 2 ? 1 : -1; f.add(new T.IcosahedronGeometry(1, 1), pick(['#8b8a78', '#a09a83', '#757766']), [out + s * rnd(0.36, 0.62), mix(y, low, n / 5) + 0.02, mix(front + 0.3, front + long + 0.15, n / 5)], [rnd(3), rnd(3), 0], [rnd(0.12, 0.24), rnd(0.09, 0.15), rnd(0.12, 0.2)]); } f.as();
      if (!b) f.as('paint').sheet((u, v) => { const z = mix(front + 0.8, -1.9 - Math.max(0, (gap - 2) * 0.55), v), x = out + 0.5 * Math.sin(v * 4 + i) * v - (u - 0.5) * (0.5 + 0.3 * v); return [x, Math.max(lift(x, z) + 0.07, 0.03), z]; }, 3, 22, (u, v) => blend('#b9dfe4', '#8cc6d4', Math.abs(Math.sin(v * 30 + u * 5)))); f.as();      // the last water runs back to the river in small ditches
      // rice in rows along the banks, older and greener in one field than in the next; in 1 field a part still waits for its plants
      const L = []; for (let X = l + 0.4; X < r - 0.3; X += step) { const a = edge(b, X) - 0.4, d = edge(b + 1, X) + 1.15, rows = Math.floor((a - d) / step); for (let q = 0; q <= rows; q++) { const z = mix(d, a, q / rows) + rnd(-0.06, 0.06), x = bow(X, z) + rnd(-0.06, 0.06); if (i === NEW && X > -8.6 && X < -1.5 || Math.pow(Math.abs((X - cx) / (r - l) * 2), 8) + Math.pow(Math.abs(q / rows * 2 - 1) * 0.93, 8) > 0.85 || Math.hypot(x - C[0], z - C[2]) < 0.8) continue; L.push([x, z]); } } if (LOD.low) L.sort((p, q) => h2(p[0] * 9, p[1] * 7) - h2(q[0] * 9, q[1] * 7));      // mixed, so that half of them is still a full field
      const m = new T.InstancedMesh(clump, MAT.leaf, L.length); L.forEach(([x, z], n) => { const s = (0.45 + age * 0.55) * rnd(0.88, 1.12); M0.compose(v3(x, y - 0.05, z), Q0.setFromAxisAngle(UP, rnd(6.283)), v3(s * 1.05, s, s * 1.05)); m.setMatrixAt(n, M0); m.setColorAt(n, C0.set(blend('#8cc24a', '#b4d060', noise(x * 0.4, z * 0.4))).multiplyScalar(rnd(0.9, 1.08) * (1.08 - age * 0.16))); }); m.computeBoundingSphere(); m.receiveShadow = true; g.add(m); old.push([m, L.length]); });
    // one opens the bank with a hoe for the water, one sets out the young plants
    const crew = [hoer(2.7, true), planter()], P = falls[7]; crew[0].g.position.set(P[0] + 1.9, FIELDS[7][3] + 0.15, edge(2, -12.6 + 1.9) + 0.14); crew[0].g.rotation.y = 0.05; crew[1].g.position.set(-8, FIELDS[NEW][3] - 0.13, -13.2); crew[1].g.rotation.y = 1.15; crew.forEach(m => g.add(m.g));
    // a straw stack by the river, a hut to rest in on the bank, white egrets in the rice
    { const m = new T.Mesh(stack(), MAT.solid); m.position.set(-20.6, lift(-20.6, -4) - 0.05, -4); m.scale.setScalar(0.72); m.castShadow = true; g.add(m); }
    { const Z = edge(3, -17.5) + 0.2, X = bow(-17.5, Z), y = 2.45; for (const a of [-0.8, 0.8]) for (const c of [-0.65, 0.65]) f.rod([X + a, 0.8, Z + c], [X + a, y + 1.75, Z + c], 0.05, BAMBOO[1]); f.box(1.9, 0.07, 1.55, WOOD[3], [X, y + 0.32, Z]); const top = (u, v) => { const s = v * 2 - 1; return [X + (u - 0.5) * 2.5, y + 2.45 - Math.abs(s) * 0.85, Z + s * 1.15]; }; f.as('straw').sheet(top, 10, 6, u => STRAW[Math.floor(u * 10) % 5]); f.sheet((u, v) => { const p = top(1 - u, v); p[1] -= 0.09; return p; }, 4, 6, () => '#8d6a35'); f.as(); }
    for (const [X, Z, i, a] of [[-11.5, -30, 4, 0.6], [-13.4, -31.2, 4, 2.4], [2.5, -29, 5, 1], [-22, -14.4, 9, 3.5], [-14, -8.6, 13, 0.3], [-24, -34, 3, 5]]) { const q = new Kit(); egret(q); const m = q.mesh(MAT.thing); m.position.set(X, FIELDS[i][3] - 0.02, Z); m.rotation.y = a; g.add(m); }
    // stones that hold the feet of the frame and the first legs of the pipe, and lie along the water
    f.as('stone'); for (let i = 0; i < (LOD.low ? 30 : 46); i++) { const foot = i < 18, X = foot ? [-1.5, 1.5, 2][i % 3] + rnd(-0.5, 0.5) : rnd(-19, 9), Z = foot ? [-1.45, -1.7][i % 2] + rnd(-0.4, 0.3) : -2.2 - Math.max(0, X - 1) * 0.5 + rnd(-0.5, 0.5), s = foot ? rnd(0.16, 0.36) : rnd(0.1, 0.3); f.add(new T.IcosahedronGeometry(1, 1), pick(['#8b8a78', '#a09a83', '#757766', '#7f8a6c']), [X, foot ? Math.max(lift(X, Z), -0.15) + s * 0.3 : lift(X, Z) + s * 0.2, Z], [rnd(3), rnd(3), 0], [s * 1.2, s * 0.75, s]); } f.as();
    // stakes that turn the current towards the paddles
    { const at = u => [1.75 + u * 4.5, 1.5 + u * 1.35]; for (let i = 0; i < 13; i++) { const [x, z] = at(i / 12); f.rod([x, -1.7, z], [x + rnd(-0.05, 0.05), 0.5 + rnd(0.22), z], 0.05, BAMBOO[i % 3], 0.042, 5); } const [a, c] = at(0), [b, d] = at(1); f.rod([a, 0.36, c - 0.05], [b, 0.36, d - 0.05], 0.035, BAMBOO[0]); for (const s of [0, 1]) f.sheet((u, v) => { const [x, z] = at(s ? 1 - u : u); return [x, -0.35 + v * 0.62, z + 0.05 * Math.sin((s ? 1 - u : u) * 37.7)]; }, 48, 5, (u, v) => (Math.floor(u * 48) + Math.floor(v * 5)) % 2 ? '#c99f5a' : '#9d7840'); }
    g.add(f.mesh()); const n = 190, drops = new T.InstancedMesh(new T.IcosahedronGeometry(0.075), new T.MeshBasicMaterial({ color: '#f1fafa', transparent: true, opacity: 0.85 }), n), at = [], M = new T.Matrix4(); for (let i = 0; i < n; i++) at.push([rnd(-1, 1), rnd(), rnd(-1, 1), i % 14]); drops.frustumCulled = false; g.add(drops); const foot = stirrer(g, 1.1, 0.5, 1.3); foot.position.set(-1, 0, 0); const secs = h => Math.sqrt(Math.max(h, 0.05) / 4.9);      // how long a fall of h metres takes
    return { g, act(e, close = 1) { if (LOD.low) old.forEach(([m, n]) => { m.count = Math.round(n * mix(0.5, 1, close)); }); wheel.rotation.z = -e * SPIN; crew.forEach(m => m.act(e)); at.forEach(([a, q, c, m], i) => { const F = falls[i % falls.length], T0 = m < 5 ? 0.5 : m < 8 ? secs(C[1] - FIELDS[1][3]) : m < 11 ? secs(hub + Math.sin(3.4 - a * 0.35) * R) : m === 13 || m === 8 ? secs(F[1] - F[3]) : 0.5, t = (q + e / T0) % 1; let s = 1.2 - t * 0.5;
      if (m < 5) { const o = 1.2 + a * 0.36, x = Math.cos(o) * R * 1.03, y = hub + Math.sin(o) * R * 1.03; M.makeTranslation(x + t * 0.12, mix(y, hub + 2.55, t * t), -w - 0.34 - t * 0.28 + c * 0.05); }      // out of the mouths into the trough
      else if (m < 8) M.makeTranslation(C[0] + a * 0.09 - t * 0.02, C[1] - t * t * (C[1] - FIELDS[1][3]), C[2] - t * 0.4 + c * 0.09);      // out of the pipe into the highest field
      else if (m < 11) { const o = 3.4 - a * 0.35; M.makeTranslation(Math.cos(o) * R * 1.02, mix(hub + Math.sin(o) * R, 0, t * t), c * w); s *= 0.7; }      // what drips from the paddles that have just left the water
      else if (m === 13 || m === 8) { const [X, y0, z0, y1, z1] = F, q = 0.35 + 0.65 * t; M.makeTranslation(X + a * 0.2, y0 + 0.03 - (y0 - y1) * t * t, mix(z0, z1, q) + c * 0.05); s *= 0.5; }      // and from field to field
      else { M.makeTranslation(-2.3 - t * 0.7 + a * 0.3, 0.02 + 1.2 * t * (1 - t), c * 0.75); s *= 0.9; }
      M.scale(v3(s, s * (m < 9 ? 1.7 : 1), s)); drops.setMatrixAt(i, M); }); drops.instanceMatrix.needsUpdate = true; } }; },
};
export function extras() {
  const g = G(), k = new Kit(); reseed(501);
  // a footbridge near the source and 3 farmers in the rice
  const z = -8, x = midX(z), w = half(z) + 1.6; for (let i = 0; i <= 26; i++) { const u = i / 13 - 1; k.box(w * 2 / 25, 0.09, 1.3, pick(WOOD), [x + u * w, 0.95 + 0.75 * (1 - u * u), z], [0, 0, -u * 0.32]); } for (const s of [-0.6, 0.6]) { const p = []; for (let i = 0; i <= 8; i++) { const u = i / 4 - 1; p.push([x + u * w, 1.75 + 0.75 * (1 - u * u), z + s]); k.rod([x + u * w, i % 2 ? 1 : -0.6, z + s], [x + u * w, 1.75 + 0.75 * (1 - u * u), z + s], 0.06, WOOD[0]); } k.curve(p, 0.05, BAMBOO[1], 20, 5); }
  for (const [px, pz] of [[-13, -4], [-15.5, -1.5], [14, 6]]) { const X = midX(pz) + px; person(k, [X, ground(X, pz), pz], { arms: 0.7, turn: px, step: 1 }); } g.add(k.mesh());
  const wing = new T.BufferGeometry(); wing.setAttribute('position', new T.Float32BufferAttribute([0, 0, -0.16, 0, 0, 0.2, 1, 0.1, 0.1], 3)); const bm = Object.assign(new T.MeshBasicMaterial({ color: '#fffaf0', side: T.DoubleSide }), { userData: { flock: 1 } }), trunk = new T.SphereGeometry(0.12, 8, 6), birds = [...Array(9)].map((_, i) => { const b = G(), L = new T.Mesh(wing, bm), R = new T.Mesh(wing, bm); R.scale.x = -1; const body = new T.Mesh(trunk, bm); body.scale.set(0.8, 0.7, 3.4); b.add(L, R, body); g.add(b); return { b, L, R, p: rnd(6.28), r: rnd(6, 13), h: rnd(6, 11), o: i }; });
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
  const l = new Kit(); canopy(l, TIPS.map(([x, y, z], i) => [x, y + 0.35, z, 1.35, 0.68, i % 3]), 1, 0.42, 4.4, ['#5f9443', '#6f9f41', '#82b04c'], 0.03); g.add(l.mesh(MAT.sprig));
  // a stall for tea in the shade: a low table, 2 benches, a pot and cups
  const k = new Kit(), X = 3.9, Z = 1.6; k.box(1.1, 0.06, 0.6, WOOD[3], [X, 0.5, Z]); for (const a of [-0.45, 0.45]) for (const b of [-0.22, 0.22]) k.rod([X + a, 0, Z + b], [X + a, 0.48, Z + b], 0.028, WOOD[0]); for (const s of [-1, 1]) { k.box(0.34, 0.05, 0.8, WOOD[2], [X + s * 0.98, 0.29, Z]); for (const b of [-0.3, 0.3]) k.box(0.28, 0.27, 0.05, WOOD[0], [X + s * 0.98, 0.13, Z + b]); }
  k.as('paint'); k.lathe([[0, 0], [0.09, 0], [0.13, 0.08], [0.1, 0.17], [0.03, 0.2], [0, 0.23]], '#efe9da', [X - 0.05, 0.53, Z], 12); k.rod([X + 0.07, 0.6, Z], [X + 0.19, 0.69, Z], 0.018, '#efe9da', 0.012); for (const [a, b] of [[-0.35, 0.1], [0.36, -0.08], [0.2, 0.18]]) k.lathe([[0, 0], [0.028, 0], [0.042, 0.06], [0.036, 0.055], [0, 0.02]], '#dfe8ea', [X + a, 0.53, Z + b], 9); k.as();
  person(k, [X - 0.98, 0.28, Z], { sit: 1, shirt: '#7c5a3a', turn: 1.571, hold: 'cup' }); person(k, [X + 0.98, 0.28, Z], { sit: 1, shirt: '#3f6f78', turn: -1.571, hold: 'cup' }); basket(k, [X - 1.5, 0.16, Z + 0.7], 0.2, 0.17); g.add(k.mesh(MAT.sway));
  const w = walker({ shirt: '#a8472f', load: 'pole', woman: 1 }), L = 6.4, V = 0.75, S = 2.2, T1 = L / V; g.add(w.g);      // someone goes out through the gate with 2 baskets, and comes home again
  return { g, act(t, e) { const all = 2 * (T1 + S), c = e % all, back = c > T1 + S, u = back ? c - T1 - S : c, d = Math.min(u * V, L), z = back ? L / 2 - d : d - L / 2, go = u < T1 ? 1 : 0, turn = smooth(T1 + 0.4, T1 + 1.8, u) * 3.1416; w.g.rotation.y = (back ? 3.1416 : 0) + turn; w.g.position.set(0, w.step(d, go * smooth(0, 0.4, u) * (1 - smooth(T1 - 0.4, T1, u))), z); } };
}
