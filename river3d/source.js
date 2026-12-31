// The source of the river: a wall of rock in 4 steps, green on its ledges, and the water that falls over it.
import { T, Kit, MAT, KIND, NOISE, SKY, LOD, U, DAY, paint, blend, clamp, mix, smooth, rnd, reseed, v3, stirrer, drops } from './lib.js';
import { midX, noise, ground, PLANT } from './world.js';
const STEP = 4.3, n2 = (hi, lo) => LOD.low ? lo : hi;

export function source() {
  reseed(930); const g = new T.Group(), fx = midX(-60), n = (x, y) => noise(x + 70, y + 40);
  const top = x => 17.4 + (n(x * 0.11, 9) - 0.5) * 5 + Math.min(4, Math.abs(x) * 0.07) - 1.9 * (1 - smooth(2.2, 4.0, Math.abs(x)));
  const wavy = x => n(x * 0.1, 3) * 2.2 + (n(x * 0.55, 6) - 0.5) * 0.9;
  // how far back the rock stands at x (from the fall) and height y
  const face = (x, y) => { const a = Math.abs(x), s = (y + wavy(x)) / STEP, i = Math.floor(s), f = s - i, gully = 1 - smooth(2.3, 4.2, a);
    const col = Math.abs(n(x * 0.36 + i * 5.3, y * 0.05 + i) - 0.5) * 2, big = n(x * 0.12 + 4, y * 0.07);
    return -61.4 + Math.min(11, a * a * 0.0125) - (i + smooth(0.76, 0.98, f)) * 1.25 + (0.5 - f) * 0.35 + (big - 0.5) * 3.2 * smooth(2, 7, a) - Math.pow(col, 0.55) * 1.9 * smooth(1.6, 4, a) + Math.abs(n(x * 0.95 + i * 3.1, y * 0.3) - 0.5) * 1.7 + (n(x * 2.6, y * 1.3) - 0.5) * 0.5 - gully * 1.3; };
  { const nu = n2(210, 90), nv = n2(84, 40), W = 37, tint = v => blend('#6f9a4c', '#96b45a', v);
    const P = (u, v) => { const x = (u * 2 - 1) * W, t = top(x); if (v > 0.93) { const q = (v - 0.93) / 0.07; return [x, t + q * 0.7 + (n(x * 0.5, q * 3) - 0.5) * 0.8 * q, face(x, t) - q * 9]; } const y = mix(-1.2, t, v / 0.93); return [x, y, face(x, y)]; };
    const geo = new T.BufferGeometry(), p = [], c = [], ix = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const [x, y, z] = P(i / nu, j / nv), a = Math.abs(x), f = (((y + wavy(x)) / STEP) % 1 + 1) % 1, s = n(x * 0.5, y * 1.5), m = n(x * 0.24 + 11, y * 0.28); let k = blend(blend('#8d8576', '#cbbd9c', s), '#a88f6c', smooth(0.55, 0.8, n(x * 0.17, y * 0.5 + 9)) * 0.6); k = blend(k, '#5c5549', (1 - smooth(0.0, 0.16, f)) * 0.75 + smooth(0.62, 0.9, n(x * 1.6, y * 0.22)) * 0.45);
      { const i = Math.floor((y + wavy(x)) / STEP); k = blend(k, '#4b4339', (1 - smooth(0.0, 0.1, Math.abs(n(x * 0.95 + i * 3.1, y * 0.3) - 0.5))) * 0.6); } k = blend(k, tint(s), Math.max(smooth(0.74, 0.92, f) * 0.95, smooth(0.6, 0.74, m) * 0.7)); if (j / nv > 0.92) k = tint(s); k = blend(k, '#4d5450', (1 - smooth(2.2, 5, a + (s - 0.5) * 2)) * 0.7); p.push(fx + x, y, z); c.push(k.r, k.g, k.b); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; ix.push(a, a + 1, b + 1, a, b + 1, b); }
    geo.setAttribute('position', new T.Float32BufferAttribute(p, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(c, 3)); geo.setIndex(ix); geo.computeVertexNormals(); const m = new T.Mesh(geo, paint({ kind: KIND.stone, grain: 0.5, deep: 1.6, air: 0.0036, rock: 1 })); m.receiveShadow = true; g.add(m); }

  const leaf = paint({ sway: 1, air: 0.0036 }), sprig = paint({ sway: 1, sprig: 1, air: 0.0036 });
  // green: bushes and hanging plants on the ledges, trees along the edge
  { const put = { tree: [], bush: [], bamboo: [], vine: [] }, side = x => Math.abs(x - 5.7) < 1.7; let x, y;      // side: where the small stream comes down, nothing grows
    for (let i = 0; i < n2(150, 70); i++) { x = rnd(-34, 34); const s = 1 + Math.floor(rnd(4)); y = s * STEP - wavy(x) - 0.12; if (Math.abs(x) < 3.6 || side(x) || y < 1 || y > top(x) - 1) continue; const z = face(x, y); if (i % 3) put.bush.push([x, y - 0.1, z + 0.35, rnd(0.35, 0.95)]); else put.vine.push([x, y + 0.1, z + 0.55, rnd(0.7, 1.35)]); }
    for (let i = 0; i < n2(64, 32); i++) { x = rnd(-36, 36); if (Math.abs(x) < 4 || side(x)) continue; const t = top(x); put[i % 5 === 0 ? 'bamboo' : 'tree'].push([x, t - 0.1, face(x, t) - rnd(0.4, 6.5), rnd(0.65, 1.35)]); }
    for (let i = 0; i < n2(46, 22); i++) { x = rnd(-35, 35); if (Math.abs(x) < 3.4 || side(x)) continue; const t = top(x); put.bush.push([x, t - 0.15, face(x, t) - rnd(-0.3, 1.4), rnd(0.6, 1.3)]); }
    PLANT.vine ||= () => { reseed(931); const k = new Kit(); for (let i = 0; i < n2(5, 3); i++) { const X = rnd(-0.55, 0.55), L = rnd(1.1, 2.6); k.as('leaf').sheet((u, v) => [X + (u - 0.5) * 0.3 * (1 - v * 0.6) * (1 + 0.5 * Math.sin(v * 29 + i)), -v * L, 0.12 * Math.sin(v * 5 + i) + Math.abs(u - 0.5) * -0.12], 4, n2(16, 9), (u, v) => blend(blend('#47783e', '#8fb653', v), '#c3cc72', Math.floor(v * 24 + u * 3) % 3 === 0 ? 0.35 : 0), (X, Y) => -Y * 0.03); } return k.geo(true); };
    const M = new T.Matrix4(), Q = new T.Quaternion(), UP = v3(0, 1, 0), C = new T.Color(); for (const [name, l] of Object.entries(put)) { const m = new T.InstancedMesh(PLANT[name](0.5), name === 'tree' || name === 'bush' ? sprig : leaf, l.length); l.forEach(([a, b, z, s], i) => { M.compose(v3(fx + a, b, z), Q.setFromAxisAngle(UP, name === 'vine' ? 0 : rnd(6.283)), v3(s, s, s)); m.setMatrixAt(i, M); m.setColorAt(i, C.set('#ffffff').multiplyScalar(rnd(0.82, 1.08))); }); m.computeBoundingSphere(); m.castShadow = name === 'tree' || name === 'bush'; g.add(m); } }

  // broken rock at the foot, with moss on top and dark where it is wet
  { const k = new Kit().as('stone'); for (const [x, z, r, h] of [[-4.6, -58.6, 2.1, 1], [4.7, -58.4, 2.3, 0.95], [-3.1, -56.2, 1.0, 0.7], [3.5, -55.9, 1.15, 0.75], [-7.4, -56.6, 1.7, 0.9], [7.6, -56.2, 1.6, 0.8], [-1.6, -59.3, 0.8, 0.8], [1.9, -59.0, 0.65, 0.8], [-9.9, -55.2, 1.2, 0.8], [10.3, -54.8, 1.4, 0.9], [-2.4, -53.6, 0.5, 0.7], [2.9, -52.6, 0.55, 0.7]]) { const q = new T.IcosahedronGeometry(r, n2(5, 3)), P = q.attributes.position, D = v3(0, 0, 0); for (let i = 0; i < P.count; i++) { D.fromBufferAttribute(P, i).divideScalar(r); const cut = Math.max(Math.abs(D.x * 0.92 + D.y * 0.3), Math.abs(D.y * 0.86 - D.z * 0.36), Math.abs(D.z * 0.94 + D.x * 0.28)), s = r * (0.62 + 0.24 / cut) * (0.88 + n(D.x * 2.2 + x, D.y * 2.2 + D.z * 1.7) * 0.3 + (n(D.x * 7 + x, D.z * 7 + D.y * 5) - 0.5) * 0.1); P.setXYZ(i, D.x * s * 1.15, D.y * s * h, D.z * s); } q.computeVertexNormals(); const N = q.attributes.normal; k.add(q, (X, Y, Z, i) => { const w = Y - 0.2; return blend(blend(blend('#7c776c', '#bdb399', n(X * 1.6, Y * 2 + Z)), '#7b9d52', smooth(0.55, 0.85, N.getY(i)) * smooth(0.1, 0.5, w) * 0.85), '#4c524e', 1 - smooth(-0.1, 0.5, w)); }, [fx + x, 0.25, z]); } g.add(k.mesh()); }

  // the water: it leaves the rock where it is thrown out, and lies on it again lower down
  const mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uTime: U.time, uNoise: U.noise, ...DAY }, vertexShader: 'attribute vec4 fl; varying vec4 vF; varying vec3 vW; void main(){ vF=fl; vW=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }',
    fragmentShader: `uniform float uTime; varying vec4 vF; varying vec3 vW; ${NOISE}${SKY} void main(){ float x=vF.x,s=vF.y,t=uTime,w=abs(vF.z);
      // f: how long this water has been falling, in seconds; whatever is drawn at f-t goes down quicker and quicker and stretches on the way
      float f=(sqrt(s+.35)-.59)*.62, y=f-t+n3(vec3(x*2.3,2.,4.))*1.6+n3(vec3(x*7.1,5.,4.))*.7; float n=n3(vec3(x*2.6,y*2.3,1.))*.36+n3(vec3(x*7.4,y*4.4,5.))*.36+n3(vec3(x*18.,y*8.5,9.))*.28;
      float lump=smoothstep(.56,.8,n3(vec3(x*1.6+3.,y*3.1,17.))*.7+n*.3);
      float a=(1.-smoothstep(.6,1.,w+(n-.5)*.7))*mix(.66,1.,smoothstep(.3,.56,n)); float foam=clamp(smoothstep(.36,.62,n)*.6+lump*.72+vF.w*.12,0.,1.);
      vec3 c=mix(vec3(.40,.66,.76),vec3(.97,1.,1.),foam*.86+.1); c*=mix(low,vec3(1.),.55)*1.04; c+=sunC*.1*foam; if(a<.01) discard; gl_FragColor=vec4(air(c,vW,.0030),a*.96);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
  const fall = (x0, w0, w1, y0, y1, nu, throwOut = 0.55) => { const nv = n2(90, 48), p = [], f = [], ix = [], z = [], hit = []; for (let i = 0; i <= nu; i++) { let last = -999, v = 0, run = 0; z.push([]); hit.push([]); for (let j = 0; j <= nv; j++) { const q = j / nv, y = mix(y0, y1, q), X = x0 + (i / nu * 2 - 1) * mix(w0, w1, q) * 0.8, r = face(X, y) + 0.3; v += (y0 - y1) / nv; if (r >= last) { hit[i].push(clamp((r - last) * 5 - 0.1) * (j ? 1 : 0)); last = r; run = throwOut * 0.05; } else { hit[i].push(0); last += run; run *= 0.97; } z[i].push(last); } }
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = j / nv, U = i / nu * 2 - 1, w = mix(w0, w1, smooth(0, 1, q)); let Z = 0, h = 0; for (let d = -1; d <= 1; d++) { const I = clamp(i + d, 0, nu); Z += z[I][j] / 3; for (let e = -2; e <= 1; e++) h = Math.max(h, hit[I][clamp(j + e, 0, nv)]); } p.push(fx + x0 + U * w + 0.22 * Math.sin(q * 6 + x0), mix(y0, y1, q) + (j < 2 ? 0.15 : 0), Z); f.push(x0 + U * w, (y0 - y1) * q, U, h + smooth(0.93, 1, q)); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); }
    const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(p, 3)); q.setAttribute('fl', new T.Float32BufferAttribute(f, 4)); q.setIndex(ix); const m = new T.Mesh(q, mat); m.renderOrder = 2; g.add(m); };
  fall(0, 2.5, 3.9, top(0) + 0.1, -0.1, 16); fall(-0.7, 1.3, 2.1, top(0) + 0.15, -0.1, 8, 1.1); fall(1.1, 0.8, 1.5, top(0) + 0.12, -0.1, 6, 0.9); fall(5.7, 0.34, 0.85, top(5.7) + 0.08, -0.2, 5);      // a small stream beside it: it too comes over the edge at the top and ends among the rocks
  stirrer(g, 3, 0.6, 1.6).position.set(fx, 0, -57.4);
  // it breaks into drops on the way down and at the foot, and the foam goes down the river
  { const l = [], N = LOD.low ? 1 : 2; for (let i = 0; i < 170 * N; i++) { const s = rnd(-1, 1), up = rnd(2.4, 6.8); l.push([fx + s * 3.6, 0.1, -57 + rnd(-0.5, 0.9), s * rnd(0.4, 2.2), up, rnd(0.3, 2.6), up / 4.9 + 0.1, rnd(0.09, 0.27), 0, 0]); }; for (let i = 0; i < 60 * N; i++) { const y = rnd(2.5, 12), x = rnd(-3, 3); l.push([fx + x, y, face(x, y) + rnd(0.5, 1.1), rnd(-0.3, 0.3), 0.3, rnd(0.4, 1.4), Math.sqrt(y / 4.9), rnd(0.09, 0.22), 0, 0]); } for (let i = 0; i < 120 * N; i++) l.push([fx + rnd(-4, 4), 0.05, -57 + rnd(-0.5, 1.2), rnd(-0.3, 0.3), 0, rnd(0.7, 1.7), rnd(3, 7), rnd(0.12, 0.34), 0, 1]);
    for (const [x, y] of [[5.7, 0.6]]) for (let i = 0; i < 14 * N; i++) l.push([fx + x + rnd(-0.5, 0.5), y, face(x, y) + 0.5, rnd(-0.8, 0.8), rnd(1.4, 3.2), rnd(0.2, 1.4), rnd(0.6, 0.9), rnd(0.05, 0.12), 0, 0]); g.add(drops(l, [1, 1, 1])); }
  return { g };
}
