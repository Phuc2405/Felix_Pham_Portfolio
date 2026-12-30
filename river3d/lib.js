// Shapes, colours and the painted surface that every model is made with.
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
// The grade of the picture, on every device: a little more depth, cooler shade, warmer light, richer colour. It is part of the last step
// of each surface, so a phone needs no second pass over the picture for it
T.ShaderChunk.tonemapping_fragment = `#if defined( TONE_MAPPING )
  gl_FragColor.rgb=toneMapping(gl_FragColor.rgb);
  { vec3 g=sqrt(clamp(gl_FragColor.rgb,0.,1.)); g=mix(g,g*g*(3.-2.*g),.2); float l=dot(g,vec3(.3,.59,.11)); g=mix(vec3(l),g,1.09)+mix(vec3(-.012,.002,.014),vec3(.014,.003,-.014),smoothstep(.25,.85,l)); g=clamp(g,0.,1.); gl_FragColor.rgb=g*g; }
#endif`;
import ROCK from './rock.webp';      // a normal map of weathered limestone that repeats; its blue channel is the height
export { T };
let seed = 7;
export const reseed = n => { seed = n; }, getSeed = () => seed;
export const rnd = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const v = (seed - 1) / 2147483646; return b === undefined ? v * a : a + v * (b - a); };
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const smooth = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
export const mix = (a, b, t) => a + (b - a) * t;
const V = (x, y, z) => new T.Vector3(x, y, z), c1 = new T.Color(), c2 = new T.Color();
export const v3 = V;

// one uniform set for the whole world: time, and the hour of the day
// a phone gets models with fewer triangles
export const LOD = { low: false, lite: false, folk: false };      // low: fewer triangles; lite: shorter work for each pixel; folk: simpler people
export const U = { time: { value: 0 }, wind: { value: 1 } };
{ const t = new T.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1); t.needsUpdate = true; U.rock = { value: t }; if (typeof document !== 'undefined') new T.TextureLoader().load(ROCK, m => { m.wrapS = m.wrapT = T.RepeatWrapping; m.anisotropy = 4; U.rock.value = m; }); }

// noise read from one small picture, a single look-up for each value: much lighter than working it out for every pixel
function speckle() { const n = 256, d = new Uint8Array(n * n * 4), r = new Uint8Array(n * n); for (let i = 0; i < r.length; i++) r[i] = Math.floor(rnd() * 256); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4; d[i] = r[y * n + x]; d[i + 1] = r[((y + 239) % n) * n + (x + 37) % n]; d[i + 3] = 255; } const t = new T.DataTexture(d, n, n); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; return t; }
U.noise = { value: speckle() };
const NOISE = `uniform sampler2D uNoise;
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 q=i.xy+vec2(37.,239.)*i.z+f.xy;vec2 g=texture2D(uNoise,(q+.5)/256.).xy;return mix(g.x,g.y,f.z);}`;
export { NOISE };

// ---------- the hour of the day, shared by every surface ----------
export const DAY = { sun: { value: new T.Vector3(0, 0.1, -1) }, sunC: { value: new T.Color() }, top: { value: new T.Color() }, low: { value: new T.Color() }, haze: { value: new T.Color() }, deep: { value: new T.Color() }, warm: { value: 0 }, far: { value: 0.0075 } };
// the sky as a light source: what a surface mirrors in one direction, sharp when it is smooth and blurred when it is rough
export const SKY = `uniform vec3 sun,sunC,top,low,haze; uniform float warm;
vec3 skyAt(vec3 d,float ro){ float y=d.y; vec3 c=mix(mix(haze,low,.5),top,smoothstep(-.1*ro,.55+.3*ro,y)); c=mix(vec3(.36,.37,.25)*(.55+.45*low),c,smoothstep(-.12-.5*ro,.06+.3*ro,y)); return c+sunC*pow(max(dot(d,sun),0.),mix(420.,5.,sqrt(ro)))*mix(5.,.35,sqrt(ro))*(.35+.65*warm); }
// air: thicker far away and low over the water, and it glows on the side of the sun
vec3 air(vec3 c,vec3 at,float k){ vec3 v=at-cameraPosition; float d=length(v); v/=d; float s=max(dot(v,sun),0.); float f=1.-exp(-d*d*k*k); f=max(f,(1.-exp(-d*.0065))*exp(-max(at.y,0.)*.22)*.75); return mix(c,mix(haze,mix(haze,sunC,.6)*1.12,pow(s,6.)*(.25+.55*warm)),clamp(f,0.,1.)); }`;

// what a thing is made of: how its pattern runs (along and across the grain), how deep the relief is, how rough it is, how strong the pattern shows
export const KIND = { wood: 0, straw: 1, bamboo: 2, cloth: 3, skin: 4, leaf: 5, stone: 6, clay: 7, metal: 8, petal: 9, hair: 10, paint: 11, fruit: 12, earth: 13 };
const TABLE = [[1.6, 26, 0.011, 0.62, 0.42], [2.6, 44, 0.016, 0.9, 0.5], [2.2, 30, 0.004, 0.42, 0.24], [16, 16, 0.006, 0.93, 0.16], [30, 30, 0.0012, 0.5, 0.07], [9, 9, 0.003, 0.5, 0.2], [4.6, 4.6, 0.04, 0.88, 0.42], [15, 15, 0.006, 0.7, 0.28], [9, 9, 0.003, 0.32, 0.16], [5, 26, 0.002, 0.62, 0.06], [5, 90, 0.004, 0.48, 0.3], [2, 22, 0.004, 0.36, 0.2], [18, 18, 0.0016, 0.34, 0.14], [2.4, 2.4, 0.05, 0.95, 0.3]];
const vec4s = `const vec4 KS[14]=vec4[14](${TABLE.map(k => `vec4(${k.slice(0, 4).map(v => v.toFixed(4)).join(',')})`).join(',')}); const float KC[14]=float[14](${TABLE.map(k => k[4].toFixed(3)).join(',')});`;

// One surface for everything: pattern, relief and roughness from noise, light that shines through leaves, petals and skin,
// a highlight from the sun and a mirror of the sky. kind: one material for the whole mesh; without it each part brings its own
export function paint(o = {}) {
  const m = new T.MeshLambertMaterial({ vertexColors: true, side: o.side ?? T.DoubleSide, transparent: !!o.alpha, opacity: o.alpha || 1, depthWrite: !o.alpha, fog: false }), one = o.kind !== undefined, own = { uKind: { value: o.kind || 0 }, uGrain: { value: o.grain || 1 }, uDeep: { value: o.deep || 1 }, uSoft: { value: o.soft || 0 }, uAir: { value: o.air || 0.0056 } };      // plain numbers, so that all these surfaces share a few programs
  const relief = o.peak || o.rock || o.soil; m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uRock: U.rock, uTime: U.time, uNoise: U.noise, uWind: U.wind }, own, DAY);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      varying vec3 vG,vWp; varying vec2 vK; ${o.sprig ? 'varying vec4 vU;' : ''} uniform float uTime,uWind,uKind,uGrain; ${o.sway ? 'attribute float sway;' : ''} ${one ? '' : 'attribute vec4 gp,mt;'}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      ${o.sway ? `
      #ifdef USE_INSTANCING
        vec3 at=instanceMatrix[3].xyz;
      #else
        vec3 at=vec3(0.);
      #endif
      ${o.sway === 2 ? 'float g=sin(uTime*3.1+position.x*2.6+position.y*1.7+position.z*1.4)+.5*sin(uTime*5.3+position.x*4.1-position.y*2.3); transformed+=vec3(g*.35,g*.3,g+.6)*sway*uWind;' : 'float g=sin(uTime*1.1+at.x*.35+at.z*.22)+.5*sin(uTime*2.3+at.x*.9+position.y*.8)+.22*sin(uTime*6.1+position.x*3.7+position.z*4.3+at.z); float gu=.7+.95*smoothstep(-.1,1.,sin(at.x*.12-at.z*.14+uTime*.85)); transformed.x+=(g*1.25+.5*gu)*sway*uWind*gu; transformed.z+=(g*.6+.22*gu)*sway*uWind*gu;\n      #ifdef USE_INSTANCING\n        { float bh=max(position.y,0.), bb=(.45+.55*sin(uTime*.75+at.x*.3+at.z*.2))*bh*bh*.0078*gu*uWind; transformed.x+=bb; transformed.z+=bb*.45; }\n      #endif\n'}` : ''}
      ${one ? `vG=position*uGrain; vK=vec2(uKind,255.);` : `vG=gp.xyz/200.; ${o.sprig ? 'vU=vec4(gp.xy/200.,gp.w>20000.?1.:0.,gp.z);' : ''} vK=mt.xy; if(mt.z>0.){ float q=mt.w*.21, w=mt.z/255.; transformed+=vec3(sin(uTime*.9+q)*.022,sin(uTime*1.7+q)*.007,sin(uTime*1.25+q*1.7)*.03)*w*w; }`}
      #ifdef USE_INSTANCING
        vG+=instanceMatrix[3].xyz*.37;
      #endif`)
      .replace('#include <project_vertex>', `#include <project_vertex>
      vec4 wq=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        wq=instanceMatrix*wq;
      #endif
      #ifdef USE_BATCHING
        wq=batchingMatrix*wq;
      #endif
      vWp=(modelMatrix*wq).xyz;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vG,vWp; varying vec2 vK; ${o.sprig ? 'varying vec4 vU;' : ''} uniform float uTime,uDeep,uSoft,uAir; ${NOISE}${SKY}${vec4s} ${relief ? `uniform sampler2D uRock;
      // the normal map laid on from 3 sides, so that steep walls are not stretched; h: how high the stone stands there
      vec3 stone(vec3 w,vec3 n,float s,out float h){ vec3 b=max(abs(n)-.2,0.); b/=b.x+b.y+b.z+1e-4; vec3 A=texture2D(uRock,w.zy*s).xyz, B=texture2D(uRock,w.xz*s).xyz, C=texture2D(uRock,w.xy*s).xyz; h=A.z*b.x+B.z*b.y+C.z*b.z; A=A*2.-1.; B=B*2.-1.; C=C*2.-1.; return vec3(0.,A.y,A.x)*b.x+vec3(B.x,0.,B.y)*b.y+vec3(C.xy,0.)*b.z; }` : ''}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        ${o.sprig ? `// a card shows a twig with leaves on both sides: each leaf has its own shade and a light rib, and what lies between them is cut away
        float edge=1.; if(vU.z>.5){ vec2 u=vU.xy; float x=abs(u.x), side=u.x>0.?.5:0., t=(u.y-x*.5+1.)*2.1+side, c=floor(t), f=fract(t)-.5, j=fract(sin(c*12.9+side*7.+vU.w)*437.5), y=(c-side+.5)/2.1-1., len=.95*sqrt(max(0.,1.-y*y*.85))*(.78+.3*j), k=clamp(x/max(len,.01),0.,1.), wide=.44*pow(max(0.,sin(3.1416*pow(k,.86))),.62), fw=max(fwidth(u.y)*2.1,.001), a=(wide-abs(f))/fw+.5;
          float tip=(.3*sqrt(max(0.,1.-pow((u.y-.66)/.34,2.)))-x)/max(fwidth(u.x),.001)+.5, stem=(.018-x)/max(fwidth(u.x),.001)+.5; if(y<-1.02||y>.8) a=0.; edge=clamp(max(max(a,tip),u.y<.7?stem:0.),0.,1.); edge=mix(edge,1.-smoothstep(.75,1.,dot(u,u)),smoothstep(.45,1.1,fw));      // far away the leaves run together, so the twig is a soft patch
          if(edge<.35) discard; diffuseColor.a=edge;
          diffuseColor.rgb*=(.8+.36*mix(j,.5,smoothstep(.15,.6,fw)))*(1.+.3*(1.-smoothstep(.0,.07,abs(f)))*step(fw,.25))*(.78+.34*k); }` : ''}
        int K=int(vK.x+.5); vec4 ks=KS[K]; float ao=vK.y/255.; vec3 q=vG*ks.xyy; float fw=max(length(dFdx(q)),length(dFdy(q))), near=1.-smoothstep(.4,1.7,fw);
        float h1=n3(q), h2=${LOD.lite ? 'fract(h1*3.7)' : 'n3(q*2.7+11.)'}, soil=n3(vG*1.3+5.), hh=mix(.5,${LOD.lite ? 'h1' : 'h1*.6+h2*.4'},near), ro=ks.w, tone=0.;
        if(K==0){ float r=sin((h1*1.7+vG.y*7.+vG.z*4.)*6.); hh=mix(hh,.5+.5*r,.28*near); tone=-smoothstep(.62,.8,h2)*.22*near; }
        else if(K==1){ diffuseColor.rgb*=vec3(1.16,1.06,.98); }
        else if(K==2){ float nd=smoothstep(.9,.96,abs(fract(vG.x*1.9)*2.-1.)); tone=-nd*.3*near; hh+=nd*.8*near; }
        else if(K==3){ float f=n3(vG*vec3(5.,9.,5.)+vK.x); hh=hh*.35+f*1.5; tone=(f-.5)*.2; }
        else if(K==6||K==13){ float f=n3(vG*.9+2.); hh=hh*.75+f*1.2; tone=(f-.5)*.26; }
        diffuseColor.rgb*=(1.+(hh-.5)*KC[K]+tone)*(.9+.2*soil);
        ${relief ? 'vec3 gn=normalize(inverseTransformDirection(normalize(vNormal),viewMatrix))*(gl_FrontFacing?1.:-1.), rn=vec3(0.); float hs=.5,hb=.5;' : ''}
        ${o.peak ? `// limestone: pale faces, dark clefts, stains where the rain runs, and green on every ledge and on the top
          rn=stone(vWp*vec3(1.,.8,1.),gn,.062,hb)*1.25; rn+=stone(vWp,gn,.24,hs)*.7; float H=hb*.6+hs*.4, run=n3(vec3(vWp.x*.8,vWp.y*.07,vWp.z*.8)), bed=.5+.5*sin(vWp.y*.9+soil*6.), grow=smoothstep(.3,.56,gn.y+rn.y*.4+(soil-.5)*.85+(bed-.5)*.2-(hs-.45)*.5);
          vec3 lime=mix(vec3(.17,.145,.10),vec3(.64,.55,.39),smoothstep(.22,.72,H))*(.84+.2*bed); lime=mix(lime,lime*vec3(.5,.52,.5),smoothstep(.52,.74,run)*.75); diffuseColor.rgb=mix(lime,mix(vec3(.09,.17,.045),vec3(.33,.42,.12),clamp(hs*.75+soil*.4,0.,1.)),grow); ao*=mix(.62,1.,smoothstep(.15,.5,H)); hh=.5; ro=.9;` : ''}
        ${o.rock ? 'rn=stone(vWp,gn,.12,hb)*.9+stone(vWp,gn,.42,hs)*.55; diffuseColor.rgb*=.62+.76*(hb*.5+hs*.5); hh=mix(.5,hh,.4);' : ''}
        ${o.soil ? 'vec3 e1=texture2D(uRock,vWp.xz*.085).xyz, e2=texture2D(uRock,vWp.zx*.37).xyz; hs=e1.z*.5+e2.z*.5; rn=vec3(e1.x-.5,0.,e1.y-.5)*.7+vec3(e2.y-.5,0.,e2.x-.5)*.55; diffuseColor.rgb*=.8+.42*hs;' : ''}        float wet=(K==5||K==9||K==4)?0.:smoothstep(.5,.02,vWp.y+(soil-.5)*.3); diffuseColor.rgb*=1.-.34*wet; ro=clamp(ro+(hh-.5)*.3-(soil-.5)*.16-wet*.42,.12,1.);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        if(!(dot(normal,normal)>.2)) normal=vec3(0.,0.,1.);
        { vec3 px=dFdx(-vViewPosition), py=dFdy(-vViewPosition), r1=cross(py,normal), r2=cross(normal,px); float dt=dot(px,r1)*faceDirection; vec3 gr=sign(dt)*(dFdx(hh)*r1+dFdy(hh)*r2)*ks.z*uDeep; vec3 nn=abs(dt)*normal-gr; if(dot(nn,nn)>1e-24) normal=normalize(nn); }
        ${relief ? 'normal=normalize((viewMatrix*vec4(inverseTransformDirection(normal,viewMatrix)+rn,0.)).xyz);' : ''}`)
      .replace('#include <opaque_fragment>', `
        #if NUM_DIR_LIGHTS > 0
        { vec3 L=directionalLights[0].direction, lc=directionalLights[0].color, V=normalize(vViewPosition), base=diffuseColor.rgb; float nl=dot(normal,L), nv=max(dot(normal,V),.02);
          float lit=clamp(dot(reflectedLight.directDiffuse,vec3(1.))/max(dot(base*lc,vec3(1.))*RECIPROCAL_PI,1e-4),0.,1.), sh=nl>.06?clamp(lit/nl,0.,1.):1.;
          float cl=${LOD.lite ? '1.' : 'mix(.66,1.06,smoothstep(.36,.6,n3(vec3(vWp.x*.028-uTime*.045,vWp.z*.028-uTime*.02,uTime*.01))))'}; lit*=cl; outgoingLight=reflectedLight.directDiffuse*cl*mix(1.,ao,.4)+reflectedLight.indirectDiffuse*ao+totalEmissiveRadiance;
          // light that goes through: thin leaves and petals against the sun, a warm edge on skin where the shadow begins
          float thru=max(-nl,0.)*.75+pow(max(dot(-V,L),0.),3.)*.5;
          if(K==5) outgoingLight+=base*vec3(1.15,1.2,.5)*lc*thru*.3*ao;
          else if(K==9) outgoingLight+=base*lc*thru*.22;
          else if(K==4) outgoingLight+=base*vec3(1.,.34,.2)*lc*(smoothstep(-.45,.15,nl)-smoothstep(.05,.7,nl))*.16;
          else if(K==3) outgoingLight+=base*lc*pow(1.-nv,3.)*.12*ao;
          outgoingLight=mix(outgoingLight,base*(.86+.14*dot(outgoingLight,vec3(.3,.59,.11))),uSoft);
          vec3 H=normalize(L+V); float nh=max(dot(normal,H),0.), lh=max(dot(L,H),0.), a=ro*ro, a2=a*a, dn=nh*nh*(a2-1.)+1.; vec3 F0=K==8?base:vec3(.04);
          vec3 F=F0+(1.-F0)*pow(1.-lh,5.); outgoingLight+=min(a2/(dn*dn)*F/(4.*max(lh*lh*(ro+.5),.12)),vec3(4.))*lc*RECIPROCAL_PI*lit*ao;
          vec3 Nw=inverseTransformDirection(normal,viewMatrix), Rw=reflect(normalize(vWp-cameraPosition),Nw); outgoingLight+=skyAt(Rw,ro)*(F0+(max(vec3(1.-ro),F0)-F0)*pow(1.-nv,5.))*ao*(1.-ro*.45)*(K==5?.22:1.);
        }
        #endif
        if(!(dot(outgoingLight,vec3(1.))<1e4)) outgoingLight=diffuseColor.rgb*.8;
        outgoingLight=air(outgoingLight,vWp,uAir);
        #include <opaque_fragment>`);
  };
  m.userData.o = o; if (o.sprig) Object.assign(m, { alphaToCoverage: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.ZeroFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneFactor });      // soft edges of the leaves, but the canvas stays solid: else the page shines through as white dots
  m.customProgramCacheKey = () => [o.sway || 0, one, o.peak || 0, o.sprig || 0, o.rock || 0, o.soil || 0].join();
  return m;
}
export const MAT = { solid: paint(), leaf: paint({ sway: 1 }), sprig: paint({ sway: 1, sprig: 1 }), land: paint({ kind: KIND.earth, deep: 1.2, soil: 1 }), rock: paint({ kind: KIND.stone, grain: 0.22, deep: 1, peak: 1, air: 0.005 }), petal: paint({ soft: 0.5 }), thing: paint({ soft: 0.2 }), sway: paint({ sway: 2 }) };

// the material of a part when nobody names it, read from its colour
function guess(c) { const R = Math.sqrt(c.r), G = Math.sqrt(c.g), B = Math.sqrt(c.b), a = Math.max(R, G, B), b = Math.min(R, G, B), d = a - b, l = (a + b) / 2, s = d ? d / (1 - Math.abs(2 * l - 1) || 1) : 0; if (s < 0.13) return l < 0.22 ? KIND.paint : KIND.stone; const h = 60 * (a === R ? ((G - B) / d + 6) % 6 : a === G ? (B - R) / d + 2 : (R - G) / d + 4); if (h > 66 && h < 165) return KIND.leaf; if (h >= 165 && h < 330) return KIND.paint; if (h < 17 || h >= 330) return s > 0.42 ? KIND.paint : KIND.wood; if (h > 33 && l > 0.52) return KIND.straw; return l > 0.74 ? KIND.cloth : KIND.wood; }
const FIXED = new Map(); export const material = (list, kind) => list.forEach(c => FIXED.set(c, KIND[kind]));

// how much sky each point sees: the model is filled into small cells and each point looks around it
function shade(g, mt) {
  const P = g.attributes.position.array, N = g.attributes.normal.array, n = P.length / 3; g.computeBoundingBox(); const b = g.boundingBox, X = b.max.x - b.min.x, Y = b.max.y - b.min.y, Z = b.max.z - b.min.z, s = clamp(Math.max(X, Y, Z) / (LOD.low ? 40 : 56), 0.055, 0.45), nx = Math.ceil(X / s) + 3, ny = Math.ceil(Y / s) + 3, nz = Math.ceil(Z / s) + 3; if (nx * ny * nz > 6e5) return;
  const cell = new Uint8Array(nx * ny * nz), ox = b.min.x - s, oy = b.min.y - s, oz = b.min.z - s, at = (x, y, z) => { x = ((x - ox) / s) | 0; y = ((y - oy) / s) | 0; z = ((z - oz) / s) | 0; return x < 0 || y < 0 || z < 0 || x >= nx || y >= ny || z >= nz ? -1 : (y * nz + z) * nx + x; };
  for (let i = 0; i < P.length; i += 9) { const e = Math.max(Math.hypot(P[i] - P[i + 3], P[i + 1] - P[i + 4], P[i + 2] - P[i + 5]), Math.hypot(P[i] - P[i + 6], P[i + 1] - P[i + 7], P[i + 2] - P[i + 8]), Math.hypot(P[i + 3] - P[i + 6], P[i + 4] - P[i + 7], P[i + 5] - P[i + 8])), k = Math.min(30, Math.ceil(e / s)); for (let u = 0; u <= k; u++) for (let v = 0; v <= k - u; v++) { const A = u / k, B = v / k, C = 1 - A - B, q = at(P[i] * A + P[i + 3] * B + P[i + 6] * C, P[i + 1] * A + P[i + 4] * B + P[i + 7] * C, P[i + 2] * A + P[i + 5] * B + P[i + 8] * C); if (q >= 0) cell[q] = 1; } }
  const D = [[0, 1, 0], [0.8, 0.5, 0], [-0.8, 0.5, 0], [0, 0.5, 0.8], [0, 0.5, -0.8], [0.6, -0.2, 0.6], [-0.6, -0.2, -0.6]];
  const done = new Uint8Array(cell.length * 6);
  for (let i = 0; i < n; i++) { const j = i * 3, a = N[j], c = N[j + 1], d = N[j + 2], aa = Math.abs(a), ac = Math.abs(c), ad = Math.abs(d), me = at(P[j], P[j + 1], P[j + 2]), side = me * 6 + (ac >= aa && ac >= ad ? (c > 0 ? 0 : 1) : aa > ad ? (a > 0 ? 2 : 3) : d > 0 ? 4 : 5); if (me >= 0 && done[side]) { mt[i * 4 + 1] = done[side]; continue; } let hit = 0; for (const [x, y, z] of D) { let X = a * 1.1 + x, Y = c * 1.1 + y, Z = d * 1.1 + z; const l = s / (Math.hypot(X, Y, Z) || 1); X *= l; Y *= l; Z *= l; for (const r of [1.75, 3.1]) { const q = at(P[j] + X * r, P[j + 1] + Y * r, P[j + 2] + Z * r); if (q >= 0 && cell[q]) { hit += r < 2 ? 1 : 0.6; break; } } } const v = Math.round(255 * (1 - 0.62 * Math.pow(hit / 7, 0.9))); mt[i * 4 + 1] = v; if (me >= 0) done[side] = v; }
}

// moves a shape: the same as applyMatrix4, straight on the numbers, because the river has some 10 000 parts to place
const n3 = new T.Matrix3();
function turn(g, m) {
  const P = g.attributes.position.array, N = g.attributes.normal && g.attributes.normal.array, e = m.elements; if (!(P instanceof Float32Array) || N && !(N instanceof Float32Array)) return g.applyMatrix4(m);
  const [a, b, c, , d, f, h, , i, j, k, , x, y, z] = e; for (let q = 0; q < P.length; q += 3) { const X = P[q], Y = P[q + 1], Z = P[q + 2]; P[q] = a * X + d * Y + i * Z + x; P[q + 1] = b * X + f * Y + j * Z + y; P[q + 2] = c * X + h * Y + k * Z + z; }
  if (N) { const [r, s, t, u, v, w, l, o, p] = n3.getNormalMatrix(m).elements; for (let q = 0; q < N.length; q += 3) { const X = N[q], Y = N[q + 1], Z = N[q + 2], A = r * X + u * Y + l * Z, B = s * X + v * Y + o * Z, C = t * X + w * Y + p * Z, L = 1 / (Math.sqrt(A * A + B * B + C * C) || 1); N[q] = A * L; N[q + 1] = B * L; N[q + 2] = C * L; } }
  g.boundingBox = g.boundingSphere = null; return g;
}

// a group of coloured parts that ends as one mesh
export class Kit {
  constructor() { this.parts = []; this.kind = null; this.live = null; }
  // the material of the parts that follow; no name: read it from the colour again
  as(name) { this.kind = name === undefined ? null : KIND[name]; return this; }
  add(g, color, p, r, s, sway = 0) {
    g = g.index ? g.toNonIndexed() : g; const n = g.attributes.position.count, own = g.attributes.gp;
    // where the pattern lies: along the longest side of the part, at a different place for each part
    if (!own) { g.computeBoundingBox(); const b = g.boundingBox, e = [b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z], l = e[1] >= e[0] && e[1] >= e[2] ? 1 : e[2] > e[0] ? 2 : 0; grain(g, l, typeof s === 'number' ? s : 1); }
    const m = new T.Matrix4().compose(V(...(p || [0, 0, 0])), new T.Quaternion().setFromEuler(new T.Euler(...(r || [0, 0, 0]))), typeof s === 'number' ? V(s, s, s) : V(...(s || [1, 1, 1])));
    turn(g, m);
    const f = typeof color === 'function', C = g.attributes.color; let kind = this.kind;
    if (color !== null) {
      const a = new Float32Array(n * 3), P = g.attributes.position;
      if (!f) { if (kind === null) kind = FIXED.get(color) ?? null; c1.set(color); if (kind === null) kind = guess(c1); const k = rnd(0.92, 1.08); c1.multiplyScalar(k); }
      for (let i = 0; i < n; i++) { if (f) c1.copy(tone(color(P.getX(i), P.getY(i), P.getZ(i), i))); c1.toArray(a, i * 3); }
      g.setAttribute('color', new T.BufferAttribute(a, 3));
    }
    if (!g.attributes.mt && g.attributes.color) { const mt = new Uint8Array(n * 4), A = g.attributes.color.array, L = this.live; for (let i = 0; i < n; i++) { if (kind === null && i % 3 === 0 || i === 0) { const j = i * 3; c2.setRGB((A[j] + A[j + 3] + A[j + 6]) / 3, (A[j + 1] + A[j + 4] + A[j + 7]) / 3, (A[j + 2] + A[j + 5] + A[j + 8]) / 3); mt[i * 4] = kind ?? guess(c2); } else mt[i * 4] = kind ?? mt[(i - i % 3) * 4]; mt[i * 4 + 1] = 255; if (L) { mt[i * 4 + 2] = clamp(L[0](g.attributes.position.getY(i))) * 255; mt[i * 4 + 3] = L[1]; } } g.setAttribute('mt', new T.BufferAttribute(mt, 4)); }
    if (!g.attributes.sway || sway) { const w = new Float32Array(n); if (sway) { const P = g.attributes.position; for (let i = 0; i < n; i++) w[i] = typeof sway === 'function' ? sway(P.getX(i), P.getY(i), P.getZ(i)) : sway; } g.setAttribute('sway', new T.BufferAttribute(w, 1)); }
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color', 'sway', 'gp', 'mt'].includes(k)) g.deleteAttribute(k);
    this.parts.push(g); return this;
  }
  box(w, h, d, c, p, r) { return this.add(LOD.low ? new T.BoxGeometry(w, h, d) : worn(w, h, d), c, p, r); }
  rod(a, b, r1, c, r2 = r1, n = 6) {
    const A = V(...a), B = V(...b), L = A.distanceTo(B), g = new T.CylinderGeometry(r2, r1, L, LOD.low ? n : n + 2, 1).toNonIndexed(); g.translate(0, L / 2, 0); grain(g, 1, 1);
    turn(g, new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), B.clone().sub(A).normalize())).setPosition(A));
    return this.add(g, c);
  }
  curve(pts, r, c, seg = 20, n = 6, closed = false) { return this.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => V(...p)), closed), seg, r, n, closed), c); }
  ball(r, c, p, s, d = 10) { return this.add(new T.SphereGeometry(r, d, Math.ceil(d * 0.7)), c, p, null, s); }
  lathe(pts, c, p, n = 20) { return this.add(new T.LatheGeometry(pts.map(q => new T.Vector2(...q)), n), c, p); }
  sheet(f, nu, nv, color, sway) { return this.add(sheet(f, nu, nv, color), null, null, null, null, sway); }
  put(k, p, r, s) { for (const g of k.parts) { const q = g.clone(); q.applyMatrix4(new T.Matrix4().compose(V(...(p || [0, 0, 0])), new T.Quaternion().setFromEuler(new T.Euler(...(r || [0, 0, 0]))), typeof s === 'number' ? V(s, s, s) : V(...(s || [1, 1, 1])))); this.parts.push(q); } return this; }
  geo(open) { const g = mergeGeometries(this.parts, false), mt = g.attributes.mt; if (!open) shade(g, mt.array); this.parts = []; return g; }
  mesh(mat = MAT.solid) { const m = new T.Mesh(this.geo(), mat); m.castShadow = m.receiveShadow = true; return m; }
}
// the place of the pattern on a part; l: the axis that the grain follows
let cutNo = 0;
export function grain(g, l, k = 1) { const P = g.attributes.position.array, n = P.length / 3, a = new Int16Array(n * 4), q = cutNo = (cutNo * 73 + 41) % 997, f = v => Math.max(-32000, Math.min(32000, Math.round(v * k * 200))), m = (l + 1) % 3, o = (l + 2) % 3; for (let i = 0; i < n; i++) { a[i * 4] = f(P[i * 3 + l]) + q * 3; a[i * 4 + 1] = f(P[i * 3 + m]) + (q % 31) * 57; a[i * 4 + 2] = f(P[i * 3 + o]) + (q % 17) * 91; } g.setAttribute('gp', new T.BufferAttribute(a, 4)); return g; }
// a board with worn edges: 6 faces, 12 narrow edges and 8 corners
function worn(w, h, d) {
  const e = Math.min(w, h, d) * 0.16, H = [w / 2, h / 2, d / 2], p = [], push = (...v) => v.forEach(q => p.push(...q)), at = (a, s, b, t, c, u) => { const r = [0, 0, 0]; r[a] = s; r[b] = t; r[c] = u; return r; }, quad = (A, B, C, D, out) => { const n = tri3(A, B, C); n[0] * out[0] + n[1] * out[1] + n[2] * out[2] > 0 ? push(A, B, C, A, C, D) : push(A, C, B, A, D, C); };
  for (let a = 0; a < 3; a++) { const b = (a + 1) % 3, c = (a + 2) % 3, y = H[b] - e, z = H[c] - e; for (const s of [-1, 1]) { const x = s * H[a], o = [0, 0, 0]; o[a] = s; quad(at(a, x, b, -y, c, -z), at(a, x, b, y, c, -z), at(a, x, b, y, c, z), at(a, x, b, -y, c, z), o);
    for (const u of [-1, 1]) { const x2 = H[a] - e, q = [0, 0, 0]; q[b] = s; q[c] = u; quad(at(a, -x2, b, s * H[b], c, u * z), at(a, x2, b, s * H[b], c, u * z), at(a, x2, b, s * y, c, u * H[c]), at(a, -x2, b, s * y, c, u * H[c]), q); } } }
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) { const A = [x * H[0], y * (H[1] - e), z * (H[2] - e)], B = [x * (H[0] - e), y * H[1], z * (H[2] - e)], C = [x * (H[0] - e), y * (H[1] - e), z * H[2]]; x * y * z > 0 ? push(A, B, C) : push(A, C, B); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g;
}
const tri3 = (A, B, C) => { const u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], v = [C[0] - A[0], C[1] - A[1], C[2] - A[2]]; return [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; };
// a surface from a formula, u and v from 0 to 1, with a colour for each point
export function sheet(f, nu, nv, color) {
  const p = [], c = [], ix = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { p.push(...f(i / nu, j / nv)); const k = tone(color(i / nu, j / nv)); c.push(k.r, k.g, k.b); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals();
  return g;
}
// colours are kept as numbers once they are read, so that mixing them for each point costs almost nothing
const READ = new Map(), tone = c => { if (c.isColor) return c; let v = READ.get(c); if (!v) READ.set(c, v = new T.Color(c)); return v; };
export const blend = (a, b, t) => new T.Color().copy(tone(a)).lerp(tone(b), clamp(t));
export const pick = a => a[Math.floor(rnd() * a.length)];

// ---------- the water, shared by the river and by the canal of the sluice ----------
// the swell: strongest where the 2 boats lie; the same sum lifts the water and the boats
export const SWELL = { z: 290, r: 24, a: 0.12 };
export const swell = (x, z, t) => { const q = (z - SWELL.z) / SWELL.r; return SWELL.a * Math.exp(-q * q) * (0.6 * Math.sin(x * 0.5 + z * 0.34 + t * 1.25) + 0.4 * Math.sin(-x * 0.36 + z * 0.66 + t * 1.75)); };
// clear water: the bottom shows where it is shallow, the sky lies on it at a low angle, the sun breaks on the small waves, and boats throw a shadow on it
// the water. No name may stand for 2 things in the 2 halves of a shader (an attribute here, a uniform there): some phones then leave the whole river out
let wet; export const waterMat = () => wet || (wet = new T.ShaderMaterial({  side: T.DoubleSide, lights: true, uniforms: { ...T.UniformsUtils.clone(T.UniformsLib.lights), uTime: U.time, uNoise: U.noise, ...DAY },
  vertexShader: `#include <common>
    #include <shadowmap_pars_vertex>
    attribute float aSound; uniform float uTime; varying float vD,vH; varying vec3 vW; void main(){vD=aSound; vec4 w=modelMatrix*vec4(position,1.); float q=(w.z-${SWELL.z}.)/${SWELL.r}.; float s=exp(-q*q)*smoothstep(.1,1.,aSound)*(.6*sin(w.x*.5+w.z*.34+uTime*1.25)+.4*sin(-w.x*.36+w.z*.66+uTime*1.75)); vH=s; w.y+=s*${SWELL.a}; vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w;
      vec4 worldPosition=w; vec3 transformedNormal=(viewMatrix*vec4(0.,1.,0.,0.)).xyz;
      #include <shadowmap_vertex>
    }`,
  fragmentShader: `#include <common>
    #include <packing>
    #include <bsdfs>
    #include <lights_pars_begin>
    #include <shadowmap_pars_fragment>
    #include <shadowmask_pars_fragment>
    uniform float uTime; uniform vec3 deep; varying float vD,vH; varying vec3 vW; ${NOISE}${SKY}
    float wave(vec2 p,float t){ return n3(vec3(p.x*.42,p.y*1.15-t*.72,t*.26))*.62+n3(vec3(p.x*1.15+3.,p.y*2.7-t*1.25,t*.4))*.28; }
    void main(){
      vec3 e=cameraPosition-vW; float dist=length(e), t=uTime; vec3 V=e/dist; vec2 p=vW.xz; p+=(vec2(n3(vec3(p*.16,t*.12)),n3(vec3(p*.16+7.,t*.12)))-.5)*2.2;
      float a=wave(p,t); ${LOD.lite ? 'vec2 ux=dFdx(p), uy=dFdy(p); float ux0=dFdx(a), uy0=dFdy(a), dt=ux.x*uy.y-ux.y*uy.x; dt=abs(dt)<1e-7?1e-7:dt; vec2 gd=clamp(vec2(ux0*uy.y-uy0*ux.y,uy0*ux.x-ux0*uy.x)/dt,-1.4,1.4)*.16; float ax=a+gd.x, az=a+gd.y;' : 'float ax=wave(p+vec2(.16,0.),t), az=wave(p+vec2(0.,.16),t);'} float fine=n3(vec3(p*vec2(3.1,6.3)-vec2(0.,t*1.6),t*.7)), calm=1./(1.+dist*.018);
      vec3 N=normalize(vec3((a-ax)*2.1*calm+(fine-.5)*.16*calm,1.,(a-az)*2.1*calm+(fine-.5)*.2*calm));
      float sh=mix(.62,1.,getShadowMask()), d=max(vD+(a-.45)*.35,0.);
      // the bed seen through the water, with the bright net of light that waves draw on it
      float net=1.-abs(n3(vec3(p*1.5+N.xz*3.,t*.5))*2.-1.); vec3 bed=vec3(.70,.70,.55)*(.86+.24*n3(vec3(vW.xz*2.2,1.)))+vec3(.22,.24,.18)*pow(net,7.)*sh;
      vec3 body=mix(vec3(.60,.86,.88),deep,smoothstep(.1,1.35,d)); vec3 c=mix(body,bed*vec3(.78,.95,.92),exp(-d*2.9)*.8); c*=mix(.72,1.,sh)*(.94+.12*a);
      vec3 R=reflect(-V,N); R.y=abs(R.y); float fr=.03+.8*pow(1.-max(dot(N,V),0.),4.2); vec3 mir=skyAt(R,.1); mir=mix(mir,vec3(.33,.45,.27)*(.5+.6*low),(1.-smoothstep(.1,1.5,vD))*(1.-smoothstep(.05,.45,R.y))*.7); c=mix(c,mir,clamp(fr,0.,.85));
      vec3 K=normalize(vec3(-16.,30.,20.)); float gl=pow(max(dot(reflect(-V,normalize(N+vec3((fine-.5)*.5,0.,(a-.5)*.55))),normalize(K+vec3(0.,.1,-1.7))),0.),130.); c+=sunC*gl*(.9-.4*warm)*sh*calm;
      vec3 flatV=normalize(vec3(-V.x,0.,-V.z)); float lane=pow(max(dot(flatV,normalize(vec3(sun.x,0.,sun.z))),0.),70.); c+=sunC*lane*warm*smoothstep(.5,.72,a*.75+fine*.35)*1.15;
      { vec2 g0=vW.xz/4.4, id=floor(g0); float h=fract(sin(dot(id,vec2(127.1,311.7)))*43758.5453), ph=t*.17+h*7., q=fract(ph); vec2 o=(fract(vec2(h*13.3,h*37.7)+floor(ph)*vec2(.37,.61))-.5)*.36; float r=length(fract(g0)-.5-o)*4.4, w=r-q*1.25; c+=vec3(.9,1.,1.)*sin(w*17.)*exp(-abs(w)*6.5)*(1.-q)*smoothstep(0.,.06,q)*step(.42,fract(h*91.7+floor(ph)*.29))*.17*smoothstep(.15,.5,vD)*(1.-smoothstep(16.,42.,dist)); }
      c*=1.+clamp(vH,-1.,1.)*.12; c=mix(c,vec3(.95,.985,.98),smoothstep(.72,1.05,vH+(fine-.5)*.8)*.3);
      float lip=smoothstep(.1,.0,vD+(fine-.5)*.12+.05*sin(t*.9+vW.x*.7+vW.z*.6)); c=mix(c,vec3(.96,.97,.93)*mix(.75,1.,sh),lip*smoothstep(.3,.62,fine+lip*.35)*.8);
      c=air(c,vec3(vW.x,max(vW.y,.0),vW.z),.0056);
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }));
// the same river in few and simple words, for a graphics chip that cannot draw the one above: no shadows, no light table, no derivatives
export const plainWater = () => new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { uTime: U.time, uNoise: U.noise, ...DAY },
  vertexShader: 'attribute float aSound; varying float vD; varying vec3 vW; void main(){ vD=aSound; vW=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }',
  fragmentShader: `uniform float uTime; uniform vec3 deep; varying float vD; varying vec3 vW; ${NOISE}${SKY}
    float wave(vec2 p,float t){ return n3(vec3(p.x*.42,p.y*1.15-t*.72,t*.26))*.62+n3(vec3(p.x*1.15+3.,p.y*2.7-t*1.25,t*.4))*.28; }
    void main(){ vec3 e=cameraPosition-vW; float dist=length(e), t=uTime, calm=1./(1.+dist*.018); vec3 V=e/dist; vec2 p=vW.xz; float a=wave(p,t), b=wave(p+vec2(.2,.14),t), f=n3(vec3(p*vec2(3.1,6.3)-vec2(0.,t*1.6),t*.7));
      vec3 N=normalize(vec3((a-b)*2.*calm+(f-.5)*.16*calm,1.,(a-b)*2.4*calm+(f-.5)*.2*calm)); float d=max(vD+(a-.45)*.35,0.);
      vec3 c=mix(vec3(.60,.86,.88),deep,smoothstep(.1,1.35,d)); c=mix(c,vec3(.66,.76,.64),exp(-d*2.9)*.7); c*=.94+.12*a;
      vec3 R=reflect(-V,N); R.y=abs(R.y); c=mix(c,skyAt(R,.1),clamp(.03+.8*pow(1.-max(dot(N,V),0.),4.2),0.,.85));
      c+=vec3(.8)*smoothstep(.62,.78,a*.6+f*.45)*calm*.4; c=mix(c,vec3(.96,.97,.93),smoothstep(.1,.0,vD+(f-.5)*.12)*smoothstep(.3,.62,f)*.8);
      gl_FragColor=vec4(air(c,vec3(vW.x,max(vW.y,.0),vW.z),.0056),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
