// Shapes, colours and the painted surface that every model is made with.
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
// The grade of the picture, on every device: a little more depth, cooler shade, warmer light, richer colour. It is part of the last step
// of each surface, so a phone needs no second pass over the picture for it
// shadows: none is looked up where the light does not fall, and 6 points say first if the place lies wholly in the light or in the shadow; only on an edge the other 10 are read
{ const C = T.ShaderChunk, swap = (n, a, b) => { if (C[n].includes(a)) C[n] = C[n].replace(a, b); else console.warn('three.js has changed: ' + n); };
  swap('shadowmap_pars_fragment', 'uv -= f * texelSize;', `uv -= f * texelSize;
			float few = texture2DCompare( shadowMap, uv, shadowCoord.z ) + texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) + texture2DCompare( shadowMap, uv - texelSize, shadowCoord.z ) + texture2DCompare( shadowMap, uv + 2.0 * texelSize, shadowCoord.z ) + texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ) + texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z );
			if ( few < 0.5 ) shadow = 0.0; else if ( few < 5.5 )`);
  swap('lights_fragment_begin', '( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap', '( directLight.visible && receiveShadow && dot( geometryNormal, directLight.direction ) > 0.0 ) ? getShadow( directionalShadowMap'); }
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
export const DAY = { sun: { value: new T.Vector3(0, 0.1, -1) }, sunC: { value: new T.Color() }, top: { value: new T.Color() }, low: { value: new T.Color() }, haze: { value: new T.Color() }, deep: { value: new T.Color() }, warm: { value: 0 }, dusk: { value: 0 }, far: { value: 0.0075 } };
// the sky as a light source: what a surface mirrors in one direction, sharp when it is smooth and blurred when it is rough
export const SKY = `uniform vec3 sun,sunC,top,low,haze; uniform float warm,dusk;
vec3 skyAt(vec3 d,float ro){ float y=d.y; vec3 c=mix(mix(haze,low,.5),top,smoothstep(-.1*ro,.55+.3*ro,y)); c=mix(vec3(.36,.37,.25)*(.55+.45*low),c,smoothstep(-.12-.5*ro,.06+.3*ro,y)); return c+sunC*pow(max(dot(d,sun),0.),mix(420.,5.,sqrt(ro)))*mix(5.,.35,sqrt(ro))*(.35+.65*warm)*(1.-.55*dusk); }
// air: thicker far away and low over the water, and it glows on the side of the sun
vec3 air(vec3 c,vec3 at,float k){ vec3 v=at-cameraPosition; float d=length(v); v/=d; float s=max(dot(v,sun),0.); float f=1.-exp(-d*d*k*k); f=max(f,(1.-exp(-d*.0065))*exp(-max(at.y,0.)*.22)*.75); return mix(c,mix(haze,mix(haze,sunC,.6)*1.12,pow(s,6.)*(.25+.55*warm)*(1.-.5*dusk)),clamp(f,0.,1.)); }`;

// what a thing is made of: how its pattern runs (along and across the grain), how deep the relief is, how rough it is, how strong the pattern shows
export const KIND = { wood: 0, straw: 1, bamboo: 2, cloth: 3, skin: 4, leaf: 5, stone: 6, clay: 7, metal: 8, petal: 9, hair: 10, paint: 11, fruit: 12, earth: 13 };
const TABLE = [[1.6, 26, 0.011, 0.62, 0.42], [2.6, 44, 0.016, 0.9, 0.5], [2.2, 30, 0.004, 0.42, 0.24], [16, 16, 0.006, 0.93, 0.16], [30, 30, 0.0012, 0.5, 0.07], [9, 9, 0.003, 0.5, 0.2], [4.6, 4.6, 0.04, 0.88, 0.42], [15, 15, 0.006, 0.7, 0.28], [9, 9, 0.003, 0.32, 0.16], [5, 26, 0.002, 0.62, 0.06], [5, 90, 0.004, 0.48, 0.3], [2, 22, 0.004, 0.36, 0.2], [18, 18, 0.0016, 0.34, 0.14], [2.4, 2.4, 0.05, 0.95, 0.3]];
const vec4s = `const vec4 KS[14]=vec4[14](${TABLE.map(k => `vec4(${k.slice(0, 4).map(v => v.toFixed(4)).join(',')})`).join(',')}); const float KC[14]=float[14](${TABLE.map(k => k[4].toFixed(3)).join(',')});`;

// One surface for everything: pattern, relief and roughness from noise, light that shines through leaves, petals and skin,
// a highlight from the sun and a mirror of the sky. kind: one material for the whole mesh; without it each part brings its own
// the leaf of a palm on a strip: narrow leaflets in 2 rows beside a rib, pointing to the tip. x: how much of the pixel is leaf, y: a number of its own for each leaflet, z: how far out from the rib
const FROND = `vec3 frond(vec2 u,float seed,float n){ float x=abs(u.x), s=u.x>0.?.5:0., t=(u.y-x*.17)*n+s, c=floor(t), f=fract(t)-.5, v0=(c-s+.5)/n, j=fract(sin(c*12.9+s*7.+seed)*437.5), len=min(.8+.2*j,(1.02-v0)/.17), k=x/max(len,.01), wide=.41*min(1.,.4+k*2.6)*(1.-pow(min(k,1.),2.4)), fw=max(fwidth(u.y)*n*1.3,.001), a=clamp((wide-abs(f)*(1.+.1*j))/fw+.5,0.,1.); if(v0<.05||k>1.) a=0.; a=mix(a,.78*(1.-smoothstep(.55,1.,k))*step(.05,u.y),smoothstep(.5,1.2,fw)); return vec3(max(a,step(x,.02+.03*(1.-u.y))),j,min(k,1.)); }`;
// where a leaf of a palm lets the sun through, its shadow does too
export function fringe(m) { m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 gp; varying vec4 vU;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvU=vec4(gp.xy/200.,gp.w<-20000.?1.:0.,gp.z);'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vU; ' + FROND).replace('#include <map_fragment>', '#include <map_fragment>\nif(vU.z>.5&&frond(vU.xy,vU.w,30.).x<.5) discard;'); }; m.customProgramCacheKey = () => 'fringe'; return m; }
export function paint(o = {}) {
  const m = new T.MeshLambertMaterial({ vertexColors: true, side: o.side ?? T.DoubleSide, transparent: !!o.alpha, opacity: o.alpha || 1, depthWrite: !o.alpha, fog: false }), one = o.kind !== undefined, own = { uKind: { value: o.kind || 0 }, uGrain: { value: o.grain || 1 }, uDeep: { value: o.deep || 1 }, uSoft: { value: o.soft || 0 }, uAir: { value: o.air || 0.0056 } };      // plain numbers, so that all these surfaces share a few programs
  const relief = o.peak || o.rock || o.soil; m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uRock: U.rock, uTime: U.time, uNoise: U.noise, uWind: U.wind }, own, DAY);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      varying vec3 vG,vWp; varying vec2 vK; varying vec4 vS; varying float vC; ${vec4s} ${o.sprig ? 'varying vec4 vU;' : ''} uniform float uTime,uWind,uKind,uGrain; ${o.sway ? 'attribute float sway;' : ''} ${one ? '' : 'attribute vec4 gp,mt;'}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      ${o.sway ? `
      #ifdef USE_INSTANCING
        vec3 at=instanceMatrix[3].xyz;
      #else
        vec3 at=vec3(0.);
      #endif
      ${o.sway === 2 ? 'float g=sin(uTime*3.1+position.x*2.6+position.y*1.7+position.z*1.4)+.5*sin(uTime*5.3+position.x*4.1-position.y*2.3); transformed+=vec3(g*.35,g*.3,g+.6)*sway*uWind;' : 'float g=sin(uTime*1.1+at.x*.35+at.z*.22)+.5*sin(uTime*2.3+at.x*.9+position.y*.8)+.22*sin(uTime*6.1+position.x*3.7+position.z*4.3+at.z); float gu=.7+.95*smoothstep(-.1,1.,sin(at.x*.12-at.z*.14+uTime*.85)); transformed.x+=(g*1.25+.5*gu)*sway*uWind*gu; transformed.z+=(g*.6+.22*gu)*sway*uWind*gu;\n      #ifdef USE_INSTANCING\n        { float bh=max(position.y,0.), bb=(.45+.55*sin(uTime*.75+at.x*.3+at.z*.2))*bh*bh*.0078*gu*uWind; transformed.x+=bb; transformed.z+=bb*.45; }\n      #endif\n'}` : ''}
      ${one ? `vG=position*uGrain; vK=vec2(uKind,255.);` : `vG=gp.xyz/200.; ${o.sprig ? 'vU=vec4(gp.xy/200.,gp.w>20000.?1.:gp.w<-20000.?2.:0.,gp.z);' : ''} vK=mt.xy; if(mt.z>0.){ float q=mt.w*.21, w=mt.z/255.; transformed+=vec3(sin(uTime*.9+q)*.022,sin(uTime*1.7+q)*.007,sin(uTime*1.25+q*1.7)*.03)*w*w; }`}
      vS=KS[int(vK.x+.5)]; vC=KC[int(vK.x+.5)];      // the table is read for each corner, not for each pixel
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
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vG,vWp; varying vec2 vK; varying vec4 vS; varying float vC; ${o.sprig ? 'varying vec4 vU; ' + FROND : ''} uniform float uTime,uDeep,uSoft,uAir; ${NOISE}${SKY} ${relief ? `uniform sampler2D uRock;
      // the normal map laid on from 3 sides, so that steep walls are not stretched; h: how high the stone stands there
      vec3 stone(vec3 w,vec3 n,float s,out float h){ vec3 b=max(abs(n)-.2,0.); b/=b.x+b.y+b.z+1e-4; vec3 A=texture2D(uRock,w.zy*s).xyz, B=texture2D(uRock,w.xz*s).xyz, C=texture2D(uRock,w.xy*s).xyz; h=A.z*b.x+B.z*b.y+C.z*b.z; A=A*2.-1.; B=B*2.-1.; C=C*2.-1.; return vec3(0.,A.y,A.x)*b.x+vec3(B.x,0.,B.y)*b.y+vec3(C.xy,0.)*b.z; }` : ''}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        ${o.sprig ? `// a card shows a twig with leaves on both sides: each leaf has its own shade and a light rib, and what lies between them is cut away
        float edge=1.; if(vU.z>1.5){ vec3 q=frond(vU.xy,vU.w,30.); edge=q.x; if(edge<.35) discard; diffuseColor.a=edge; float rib=1.-smoothstep(.02,.07,abs(vU.x)); diffuseColor.rgb*=(.74+.42*q.y)*(.72+.42*q.z); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.46,.16),rib*.7); }
        else if(vU.z>.5){ vec2 u=vU.xy; float x=abs(u.x), side=u.x>0.?.5:0., t=(u.y-x*.5+1.)*2.1+side, c=floor(t), f=fract(t)-.5, j=fract(sin(c*12.9+side*7.+vU.w)*437.5), y=(c-side+.5)/2.1-1., len=.95*sqrt(max(0.,1.-y*y*.85))*(.78+.3*j), k=clamp(x/max(len,.01),0.,1.), wide=.44*pow(max(0.,sin(3.1416*pow(k,.86))),.62), fw=max(fwidth(u.y)*2.1,.001), a=(wide-abs(f))/fw+.5;
          float tip=(.3*sqrt(max(0.,1.-pow((u.y-.66)/.34,2.)))-x)/max(fwidth(u.x),.001)+.5, stem=(.018-x)/max(fwidth(u.x),.001)+.5; if(y<-1.02||y>.8) a=0.; edge=clamp(max(max(a,tip),u.y<.7?stem:0.),0.,1.); edge=mix(edge,1.-smoothstep(.75,1.,dot(u,u)),smoothstep(.45,1.1,fw));      // far away the leaves run together, so the twig is a soft patch
          if(edge<.35) discard; diffuseColor.a=edge;
          diffuseColor.rgb*=(.8+.36*mix(j,.5,smoothstep(.15,.6,fw)))*(1.+.3*(1.-smoothstep(.0,.07,abs(f)))*step(fw,.25))*(.78+.34*k); }` : ''}
        int K=int(vK.x+.5); vec4 ks=vS; float ao=vK.y/255.; vec3 q=vG*ks.xyy; float fw=max(length(dFdx(q)),length(dFdy(q))), near=1.-smoothstep(.4,1.7,fw);
        float h1=near>0.?n3(q):.5, h2=${LOD.lite ? 'fract(h1*3.7)' : 'n3(q*2.7+11.)'}, soil=n3(vG*1.3+5.), hh=mix(.5,${LOD.lite ? 'h1' : 'h1*.6+h2*.4'},near), ro=ks.w, tone=0.;
        if(K==0){ float r=sin((h1*1.7+vG.y*7.+vG.z*4.)*6.); hh=mix(hh,.5+.5*r,.28*near); tone=-smoothstep(.62,.8,h2)*.22*near; }
        else if(K==1){ diffuseColor.rgb*=vec3(1.16,1.06,.98); }
        else if(K==2){ float nd=smoothstep(.9,.96,abs(fract(vG.x*1.9)*2.-1.)); tone=-nd*.3*near; hh+=nd*.8*near; }
        else if(K==3){ float f=n3(vG*vec3(5.,9.,5.)+vK.x); hh=hh*.35+f*1.5; tone=(f-.5)*.2; }
        else if(K==6||K==13){ float f=n3(vG*.9+2.); hh=hh*.75+f*1.2; tone=(f-.5)*.26; }
        diffuseColor.rgb*=(1.+(hh-.5)*vC+tone)*(.9+.2*soil);
        ${relief ? 'vec3 gn=normalize(inverseTransformDirection(normalize(vNormal),viewMatrix))*(gl_FrontFacing?1.:-1.), rn=vec3(0.); float hs=.5,hb=.5;' : ''}
        ${o.peak ? `// limestone: pale faces, dark clefts, stains where the rain runs, and green on every ledge and on the top
          rn=stone(vWp*vec3(1.,.8,1.),gn,.062,hb)*1.25; rn+=stone(vWp,gn,.24,hs)*.7; float H=hb*.6+hs*.4, run=n3(vec3(vWp.x*.8,vWp.y*.07,vWp.z*.8)), bed=.5+.5*sin(vWp.y*.9+soil*6.), grow=smoothstep(.3,.56,gn.y+rn.y*.4+(soil-.5)*.85+(bed-.5)*.2-(hs-.45)*.5);
          vec3 lime=mix(vec3(.17,.145,.10),vec3(.64,.55,.39),smoothstep(.22,.72,H))*(.84+.2*bed); lime=mix(lime,lime*vec3(.5,.52,.5),smoothstep(.52,.74,run)*.75); diffuseColor.rgb=mix(lime,mix(vec3(.09,.17,.045),vec3(.33,.42,.12),clamp(hs*.75+soil*.4,0.,1.)),grow); ao*=mix(.62,1.,smoothstep(.15,.5,H)); hh=.5; ro=.9;` : ''}
        ${o.rock ? 'rn=stone(vWp,gn,.12,hb)*.9+stone(vWp,gn,.42,hs)*.55; diffuseColor.rgb*=.62+.76*(hb*.5+hs*.5); hh=mix(.5,hh,.4);' : ''}
        ${o.soil ? 'vec3 e1=texture2D(uRock,vWp.xz*.085).xyz, e2=texture2D(uRock,vWp.zx*.37).xyz; hs=e1.z*.5+e2.z*.5; rn=vec3(e1.x-.5,0.,e1.y-.5)*.7+vec3(e2.y-.5,0.,e2.x-.5)*.55; diffuseColor.rgb*=.8+.42*hs;' : ''}        float wet=(K==5||K==9||K==4)?0.:${o.soil ? 'smoothstep(.17,.07,vWp.y+(soil-.5)*.07)' : 'smoothstep(.5,.02,vWp.y+(soil-.5)*.3)'}; diffuseColor.rgb*=1.-${o.soil ? '.24' : '.34'}*wet; ro=clamp(ro+(hh-.5)*.3-(soil-.5)*.16-wet*.42,.12,1.);`)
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
          vec3 F=F0+(1.-F0)*pow(1.-lh,5.); if(lit>0.) outgoingLight+=min(a2/(dn*dn)*F/(4.*max(lh*lh*(ro+.5),.12)),vec3(4.))*lc*RECIPROCAL_PI*lit*ao;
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
// ---------- what moves the water ----------
// a hull, a duck, a drop that falls in: each says where it touches the water, and the water itself bends there, so that sky and sun move on the ring. Nothing is painted on top.
// half: half the length of a hull, r: how far the edge is from that line, power: how strong. age: seconds since something fell in (-1: it rocks and makes waves all the time)
const stirs = [], N_STIR = 8, sv = new T.Vector3(); export const STIR = { uA: { value: [...Array(N_STIR)].map(() => new T.Vector4()) }, uB: { value: [...Array(N_STIR)].map(() => new T.Vector4()) }, uN: { value: 0 } };
export const stirrer = (host, half = 0, r = 0.1, power = 1) => { const o = new T.Object3D(); Object.assign(o.userData, { half, r, power, age: -1 }); host.add(o); stirs.push(o); return o; };
export function stir(cam, seen) {
  const l = []; for (const o of stirs) { const q = o.userData; if (!seen(o) || q.age > 4.5 || q.power < 0.02) continue; sv.setFromMatrixPosition(o.matrixWorld); q.d = Math.hypot(sv.x - cam.position.x, sv.z - cam.position.z); if (q.d < 44) l.push(o); } l.sort((a, b) => a.userData.d - b.userData.d); const n = STIR.uN.value = Math.min(l.length, N_STIR);
  for (let i = 0; i < n; i++) { const m = l[i].matrixWorld.elements, q = l[i].userData, s = Math.hypot(m[0], m[2]); STIR.uA.value[i].set(m[12], m[14], m[0] * q.half, m[2] * q.half); STIR.uB.value[i].set(q.age, q.power * (1 - smooth(30, 44, q.d)), q.r * s, i * 1.7); }
}
// the small waves as a normal map that repeats: many waves of all lengths that run mostly down the river, the short ones low, as wind makes them. Red and green lean, blue is the height
function ripples() {
  const n = 256, sin = Float32Array.from({ length: n }, (_, i) => Math.sin(i / n * 6.28318)), H = new Float32Array(n * n), X = new Float32Array(n * n), Y = new Float32Array(n * n); let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let w = 0; w < 46; w++) { const k = 2 + 15 * Math.pow(r(), 1.5), a = (r() - 0.5) * 2.5, fx = Math.round(Math.sin(a) * k), fy = Math.round(Math.cos(a) * k) || 1, L = Math.hypot(fx, fy), A = Math.pow(L, -1.45), ph = Math.floor(r() * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const p = (fx * x + fy * y + ph) & 255, c = sin[(p + 64) & 255] * A, i = y * n + x; H[i] += sin[p] * A; X[i] += c * fx; Y[i] += c * fy; } }
  let m = 0, h = 0; for (let i = 0; i < H.length; i++) { m += X[i] * X[i] + Y[i] * Y[i]; h += H[i] * H[i]; } m = Math.sqrt(m / H.length); h = Math.sqrt(h / H.length); const d = new Uint8Array(n * n * 4), b = v => clamp(v * 127 + 128, 0, 255); for (let i = 0; i < H.length; i++) { d[i * 4] = b(X[i] / m / 3); d[i * 4 + 1] = b(Y[i] / m / 3); d[i * 4 + 2] = b(H[i] / h / 3); d[i * 4 + 3] = 255; }
  const t = new T.DataTexture(d, n, n); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
// the picture of the sky that lies on the water (dome in world.js), and on a strong chip the picture of the banks upside down (mirror in world.js)
export const GLASS = { uDome: { value: null }, uMir: { value: null }, uMirM: { value: new T.Matrix4() }, uMirOn: { value: 0 } };
// clear water: the bottom shows where it is shallow, the sky lies on it at a low angle, the sun breaks on the small waves, and boats throw a shadow on it
// the water. No name may stand for 2 things in the 2 halves of a shader (an attribute here, a uniform there): some phones then leave the whole river out
// waves that travel: each length runs at its own speed, long ones faster, as gravity has it, and the crests are sharper than the troughs. They are added up once for each picture, in a small square of 14 by 14 metres that repeats, so the river itself only has to look them up. Red and green: how the water leans, blue: how high it stands
const SEA = 14, WAVES = [[1, 4, 0.085], [-2, 5, 0.08], [3, 4, 0.05], [4, 7, 0.07], [-6, 9, 0.06], [2, 13, 0.055], [9, 11, 0.04], [-5, 17, 0.045], [1, 21, 0.035], [-12, 15, 0.03]]; let sea = null;
export function roll(R) {
  if (!wet) return; if (!sea) { const rt = new T.WebGLRenderTarget(128, 128, { depthBuffer: false, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, anisotropy: 4 }), scene = new T.Scene(), m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: { uTime: U.time }, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: `uniform float uTime; varying vec2 u; void main(){ vec3 o=vec3(0.); float q,e;
      ${WAVES.map(([x, y, s], i) => { const l = SEA / Math.hypot(x, y), k = 6.2832 / l, n = Math.hypot(x, y); return `q=6.28319*(u.x*${x}.+u.y*${y}.)-${(Math.sqrt(9.8 * k) * 0.8 + 0.25 * k).toFixed(3)}*uTime+${(i * 1.9).toFixed(1)}; e=exp(sin(q)-1.); o+=vec3(vec2(${(x / n * s * 1.4).toFixed(4)},${(y / n * s * 1.4).toFixed(4)})*cos(q)*e,(e-.4)*${(s * l * 1.2).toFixed(4)});`; }).join(' ')}
      gl_FragColor=vec4(o/vec3(.5,.5,.3)*.5+.5,1.); }` })); m.frustumCulled = false; scene.add(m); sea = { rt, scene, cam: new T.OrthographicCamera(-1, 1, 1, -1, 0, 1) }; wet.uniforms.uSwell.value = rt.texture; }
  R.setRenderTarget(sea.rt); R.render(sea.scene, sea.cam); R.setRenderTarget(null);
}
// points that are as big as they are in the world: they are told how many pixels high the picture is
const px = new T.Vector2(); export const sized = p => { const u = p.material.uniforms.uTall; p.frustumCulled = false; p.onBeforeRender = r => { r.getDrawingBufferSize(px); u.value = px.y / 2; }; return p; };
// drops that are thrown up and fall again, and foam that floats away and bursts. Each point knows its own way, so the processor has nothing to do.
// list: [x, y, z, the speed x, y, z, how long it lives, how big it is, which door it comes through, 0 a drop or 1 foam]; open: how far each door is open
export function drops(list, open) {
  const g = new T.BufferGeometry(), f = (n, a, b) => g.setAttribute(n, new T.Float32BufferAttribute(list.flatMap(l => l.slice(a, b)), b - a)); f('position', 0, 3); f('go', 3, 6); f('own', 6, 10); g.setAttribute('ph', new T.Float32BufferAttribute(list.map((_, i) => (i * 0.61803) % 1), 1));
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTime: U.time, uNoise: U.noise, uTall: { value: 400 }, uOpen: { value: open }, ...DAY }, vertexShader: `attribute vec3 go; attribute vec4 own; attribute float ph; uniform float uTime,uTall,uOpen[3]; varying float vA,vR,vF; varying vec3 vW;
    void main(){ float k=uTime/own.x+ph, q=fract(k), t=q*own.x, o=uOpen[int(own.z+.5)], j=fract(floor(k)*.618+ph*7.); vec3 p=position; p.x+=(j-.5)*.5; if(own.w<.5){ p+=go*vec3(1.,.7+.5*j,.8+.4*j)*t; p.y-=4.9*t*t; vA=smoothstep(-.02,.06,p.y)*.95; } else { p.xz+=go.xz*t*(1.-.35*q)+vec2(sin(t*2.+ph*40.)*.07,0.); vA=smoothstep(0.,.08,q)*(1.-q)*.85; }
      vec4 w=modelMatrix*vec4(p,1.), v=viewMatrix*w; float d=-v.z, s=own.y*length(modelMatrix[0].xyz)*(own.w<.5?1.:.7+.9*q)*uTall*projectionMatrix[1][1]/max(d,.5); vA*=smoothstep(0.,.25,o)*min(s/1.6,1.)*smoothstep(1.,3.,d); vR=s; vF=own.w; vW=w.xyz; gl_PointSize=max(s,1.6); gl_Position=vA<.01?vec4(2.,2.,2.,1.):projectionMatrix*v; }`,
    fragmentShader: `varying float vA,vR,vF; varying vec3 vW; ${NOISE}${SKY} void main(){ vec2 q=gl_PointCoord*2.-1.; q.y*=vF>.5?1.6:.85; float r=length(q); if(r>1.) discard; float big=smoothstep(4.,9.,vR), a=vF>.5?mix(1.,.45+.55*smoothstep(.3,.8,r),big):mix(1.,.62+.38*smoothstep(.7,.1,length(q-vec2(-.2,-.3))),big); vec3 c=mix(vec3(.94,.98,1.),low+.15,.25); gl_FragColor=vec4(air(c,vW,.0034),vA*a*(1.-smoothstep(.6,1.,r)));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }); const p = sized(new T.Points(g, m)); p.renderOrder = 5; return p;
}
// the water round a boat under way. The bow pushes a swell before it, the water parts there and runs along both sides of the hull, closes behind the stern and goes on as one long churned trail in the middle, with low waves that follow the boat. Foam stays where it was made, so the trail lies on the way the boat has come, also in a bend.
// half: half the length of the hull; beam: half its width; lean: how far the bow points off the course; v: how fast, 0 to 1; way: metres gone since the last picture; turn: the heading
export function trail(half, beam = 0.72, long = 26, wide = 6, lean = 0) {
  const F = 1.4, g = new T.PlaneGeometry(long + F, wide * 2, 28, 1); g.rotateX(-Math.PI / 2); g.translate(half + F - (long + F) / 2, 0, 0); const k = { value: 0 }, gone = { value: 0 }, bend = { value: 0 }, n = v => v.toFixed(2), m = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uTime: U.time, uNoise: U.noise, k, gone, bend, ...DAY }, // it lies on the same slow swell as the river, and is drawn a hand's breadth nearer to the eye, so the river never cuts it
    vertexShader: `uniform float bend,uTime; varying vec3 vP,vW; void main(){ vP=position; vec3 p=position; float b=max(-p.x,0.); p.z-=${Math.tan(lean).toFixed(3)}*b*b/(b+1.2)+bend*b*b*.5; vec4 w=modelMatrix*vec4(p,1.); float q=(w.z-${SWELL.z}.)/${SWELL.r}.; w.y+=${SWELL.a}*exp(-q*q)*(.6*sin(w.x*.5+w.z*.34+uTime*1.25)+.4*sin(-w.x*.36+w.z*.66+uTime*1.75)); vW=w.xyz; vec4 v=viewMatrix*w; v.xyz*=1.-.14/length(v.xyz); gl_Position=projectionMatrix*v; }`,
    fragmentShader: `uniform float uTime,k,gone; varying vec3 vP,vW; ${NOISE}${SKY} void main(){ float d=${n(half)}-vP.x, z0=vP.z, z=abs(z0), s=d-${n(half * 1.86)}, S=max(s,0.); if(z>${n(beam)}+1.+.3*max(d,0.)) discard;
      float x=vP.x+gone, edge=(1.-smoothstep(${n(long * 0.7)},${n(long)},d))*smoothstep(-${n(F)},-.5,d)*(1.-smoothstep(.72,1.,z/${n(wide)}));
      // streaks drawn out along the way of the boat, and eddies that turn slowly on the spot
      float t=uTime, curl=n3(vec3(x*.7,z0*.9,t*.3))-.5, f1=n3(vec3(x*1.5+curl*1.6,z0*4.2+curl*2.4,t*.45)), f2=n3(vec3(x*4.6,z0*9.+curl*3.,t*.8)), f=f1*.62+f2*.38;
      // the hull at this place: the water runs beside it
      float u=clamp(d/${n(half * 2)},0.,1.), hull=${n(beam)}*pow(max(1.-pow(abs(u*2.-1.),2.4),0.),.75), by=z-hull, along=smoothstep(-.6,.3,d)*(1.-smoothstep(-.2,1.6,s));
      float side=exp(-by*by/.10)*along, bow=exp(-(d-.15)*(d-.15)/.5)*exp(-z*z/.45);
      // the middle: churned water after the stern, slowly wider and calmer
      float w=${n(beam * 0.62)}+.055*S, mid=exp(-z*z/(w*w))*smoothstep(-.35,.5,s)*exp(-S/9.);
      // the 2 arms, low and soon gone, and the waves across that follow
      float arm=z-${n(beam * 0.8)}-.2*max(d,0.)-curl*.3, aw=.18+.05*max(d,0.), arms=exp(-arm*arm/(aw*aw))*smoothstep(.2,1.6,d)*exp(-d/6.);
      float across=sin(3.5*d+z*z*.5-curl*3.)*(1.-smoothstep(.1,.24*max(d,0.)+.5,z))*smoothstep(0.,1.5,s)*exp(-S/11.);
      float h=across*.55+sin(6.2832*(d*.6+z*.8)/(.75+.05*d)+curl*4.)*arms*.9+(f1-.5)*2.6*mid+bow*.8+side*(f1-.35)*1.6;
      float foam=mid*smoothstep(.44-.12*exp(-S/2.),.68,f)*1.25+side*smoothstep(.40,.62,f)*1.1+bow*smoothstep(.34,.6,f)*1.1+arms*smoothstep(.46,.64,f)*.7;
      float up=smoothstep(0.,.9,h)*.62, down=smoothstep(0.,.9,-h)*.6, a=max(max(up,down),mid*.22); vec3 c=mix(vec3(.05,.20,.30),mix(vec3(.72,.88,.93),low+.1,.4),step(down,up)); foam=clamp(foam,0.,1.); c=mix(c,vec3(.95,.98,.98)*mix(vec3(1.),low+.2,.3),foam); a=max(a,foam*.9)*edge*k; if(a<.006) discard; gl_FragColor=vec4(air(c,vW,.0056),a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }); const o = new T.Mesh(g, m); o.renderOrder = 1; let was = 0, h0 = null; o.userData.run = (v, dt, way = 0, turn = 0) => { was += (clamp(v) - was) * (1 - Math.exp(-dt * 1.6)); k.value = was; gone.value = (gone.value + way) % 500; if (way > 0.004 && h0 !== null) { const c = Math.max(-0.07, Math.min(0.07, (turn - h0) / way)); bend.value += (c - bend.value) * (1 - Math.exp(-way * 0.35)); } h0 = turn; o.visible = was > 0.01; }; return o;
}
let wet; export const waterMat = () => wet || (wet = new T.ShaderMaterial({  side: T.DoubleSide, lights: true, uniforms: { ...T.UniformsUtils.clone(T.UniformsLib.lights), uTime: U.time, uNoise: U.noise, uWave: { value: ripples() }, uSwell: { value: null }, ...STIR, ...GLASS, ...DAY },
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
    uniform float uTime; uniform vec3 deep; uniform sampler2D uWave,uDome,uSwell; uniform vec4 uA[${N_STIR}],uB[${N_STIR}]; uniform int uN; varying float vD,vH; varying vec3 vW; ${LOD.lite ? '' : 'uniform sampler2D uMir; uniform mat4 uMirM; uniform float uMirOn;'} ${NOISE}${SKY}
    // rings: the wave length is 0.8 m, the crests run at 1.1 m/s and the group of them at half of that, as in real water; they get lower on the way
    // z: a thin line of foam where the water runs against what stands in it, thicker behind it, down the river
    vec3 rings(vec2 w,float t){ vec3 g=vec3(0.); for(int i=0;i<${N_STIR};i++){ if(i>=uN) break; vec4 a=uA[i],b=uB[i]; vec2 r=w-a.xy; if(dot(r,r)>50.) continue; float L=dot(a.zw,a.zw); if(L>1e-4) r-=a.zw*clamp(dot(r,a.zw)/L,-1.,1.); float d=length(r), q=d-b.z; if(q>4.||q<-.2) continue; float s;
        if(b.x<0.) s=sin(7.8*q-8.7*t+b.w)*exp(-q*1.15)*smoothstep(-.2,.12,q)*(.62+.38*sin(1.7*q-.95*t+b.w)); else { float k=q-.56*b.x; s=sin(7.8*q-8.7*b.x)*exp(-k*k*3.2)*exp(-b.x*.55)*1.5; }
        g.xy+=r/max(d,.01)*s*b.y; if(b.x<0.&&q<.7){ float back=.5+.5*r.y/max(d,.01), wd=.06+.14*back; g.z=max(g.z,(1.-smoothstep(wd*.4,wd+.03,abs(q-b.z*.1-.04*sin(t*1.7+w.x*3.+b.w))))*(.6+.4*back)*min(b.y*1.4,1.)); } } return g; }
    // what floats is seen again in the water in front of it, darker, and it bends with the waves
    float under(vec2 w,vec3 r){ float o=0.; vec2 s=r.xz/max(r.y,.22); for(int i=0;i<${N_STIR};i++){ if(i>=uN) break; vec4 a=uA[i],b=uB[i]; float L=dot(a.zw,a.zw); if(b.x>=0.||L<1e-4||dot(w-a.xy,w-a.xy)>150.) continue; float H=.3*sqrt(L)+b.z*1.5; vec2 p=w-a.xy; float h=clamp(-dot(p,s)/dot(s,s),H*.1,H*.9); p+=s*h; p-=a.zw*clamp(dot(p,a.zw)/L,-1.,1.); o=max(o,(1.-smoothstep(b.z*.55,b.z*1.1+.04,length(p)))*(1.-.95*h/H)); } return o; }
    // the sky, seen from below as in a round mirror: the higher up, the nearer to the middle
    vec3 above(vec3 d,float blur){ return textureLod(uDome,d.xz/(1.+d.y)*.5+.5,blur).rgb; }
    void main(){
      vec3 e=cameraPosition-vW; float dist=length(e), t=uTime; vec3 V=e/dist; vec2 p=vW.xz*vec2(.62,1.);
      // 3 sizes of waves, each with its own way and its own speed: long ones run faster
      vec3 w1=texture2D(uWave,p*.105-vec2(.006,.082)*t).xyz*2.-1., w2=texture2D(uWave,mat2(.92,.39,-.39,.92)*p*.27-vec2(-.03,.13)*t).xyz*2.-1., w3=texture2D(uWave,mat2(.88,-.47,.47,.88)*p*.74-vec2(.05,.22)*t).xyz*2.-1.;
      float calm=1./(1.+dist*.014), still=smoothstep(-.05,.5,vD)*.7+.3; vec3 rg=dist<48.?rings(vW.xz,t):vec3(0.);
      // the wind comes in gusts: rough patches and smooth ones wander over the river
      float gust=.4+.9*smoothstep(.3,.7,texture2D(uWave,p*.031+vec2(.003,-.022)*t).z); vec3 wv=(texture2D(uSwell,(vW.xz+w1.xy*.5)/${SEA}.).xyz*2.-1.)*vec3(.5,.5,.3)*still*gust;
      vec2 sl=(w1.xy*.10+w2.xy*.12+w3.xy*.125)*vec2(.62,1.)*calm*still*gust+wv.xy; vec3 N=normalize(vec3(-sl.x-rg.x*.17,1.,-sl.y-rg.y*.17));
      float a=w1.z*.55+w2.z*.45, sh=mix(.62,1.,getShadowMask()), d=max(vD+a*.05,0.), nv=max(dot(N,V),0.);
      // the bed seen through the water: the waves bend the look at it, and draw a bright net of light on it
      vec2 bp=vW.xz-N.xz*(.6+d*1.6); float net=1.-abs(n3(vec3(bp*1.5+w2.xy*.35,t*.4))*2.-1.); vec3 bed=vec3(.35,.31,.20)*(.82+.32*n3(vec3(bp*2.2,1.)))+vec3(.13,.14,.09)*pow(net,7.)*sh*smoothstep(.02,.3,vD);
      // what the water itself shows: darker where it is deep, and light comes through the side of a wave that leans to the sun
      vec3 G=normalize(vec3(-16.,30.1,-31.)); vec3 body=mix(deep*vec3(.88,.95,.92),deep,smoothstep(.05,.75,d)); body*=mix(.72,1.,sh)*(1.+a*.07+dot(N.xz,normalize(vec2(-.46,-.89)))*1.35); body+=vec3(.05,.13,.12)*max(wv.z,0.)*sh; vec3 c=mix(body,bed*vec3(.82,.96,.90)*mix(.72,1.,sh),exp(-d*3.8)*.86);
      // what lies on it: the sky with its clouds, the banks near the edge; little when looked at from above, much at a low angle
      vec3 R=reflect(-V,N); R.y=abs(R.y); float fr=.025+.975*pow(1.-nv,5.); vec3 mir=above(R,2.4+1.*smoothstep(8.,70.,dist)); mir=mix(mir,vec3(.33,.45,.27)*(.5+.6*low),(1.-smoothstep(.1,1.5,vD))*(1.-smoothstep(.05,.45,R.y))*.7);
      ${LOD.lite ? '' : 'if(uMirOn>.5){ vec4 mp=uMirM*vec4(vW.x,0.,vW.z,1.); vec4 mc=texture2D(uMir,mp.xy/mp.w+N.xz*vec2(.32,.5)*min(1.,9./dist)); mir=mix(mir,mc.rgb,clamp(mc.a,0.,1.)); }'}
      float un=dist<48.?under(vW.xz,R):0.; mir=mix(mir,vec3(.17,.12,.085)*(.55+.6*low),un*.85);
      c=mix(c,mir,min(max(fr*1.15,un*.42),.9));
      // the sun breaks into small sparks on the steep sides of the small waves
      vec3 Ng=normalize(N+vec3(-w3.x,0.,-w3.y)*.13*calm+vec3(-w2.x,0.,-w2.y)*.05*calm); float gl=pow(max(dot(Ng,normalize(V+G)),0.),900.); float spark=texture2D(uWave,p*2.9+vec2(.11,-.31)*t).z; c+=sunC*gl*smoothstep(.56,.78,spark)*smoothstep(.54,.8,texture2D(uWave,mat2(.77,.64,-.64,.77)*p*.83+vec2(-.07,.12)*t).z)*(.95-.5*warm)*sh*calm;
      vec3 low1=normalize(vec3(sun.x,max(sun.y,.05),sun.z)); float lane=pow(max(dot(normalize(N*vec3(2.2,1.,1.)),normalize(V+low1)),0.),110.); c+=sunC*lane*warm*(.85-.4*dusk)*sh*mix(.12+.6*smoothstep(.4,.8,w3.z*.5+.5+w2.z*.2),.5,smoothstep(20.,60.,dist));
      // foam only where the water meets the bank
      float fine=w3.z*.5+.5, wash=vD-.045-.035*sin(t*.8+vW.x*.5+vW.z*.35)-w2.z*.02, lip=smoothstep(.055,.0,abs(wash))*(.45+.55*fine); c=mix(c,mix(low,vec3(.9,.93,.88),.5)*mix(.75,1.,sh),lip*.2*(1.-smoothstep(12.,40.,dist))); c=mix(c,vec3(.9,.94,.93)*mix(.7,1.,sh),rg.z*.75*smoothstep(.35,.75,fine*.8+w2.z*.25)*(1.-smoothstep(14.,34.,dist)));
      c=air(c,vec3(vW.x,max(vW.y,.0),vW.z),.0056);
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }));
// the same river in few and simple words, for a graphics chip that cannot draw the one above: no shadows, no light table, no derivatives
export const plainWater = () => new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { uTime: U.time, uNoise: U.noise, uWave: { value: ripples() }, ...DAY },
  vertexShader: 'attribute float aSound; varying float vD; varying vec3 vW; void main(){ vD=aSound; vW=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }',
  fragmentShader: `uniform float uTime; uniform vec3 deep; uniform sampler2D uWave; varying float vD; varying vec3 vW; ${NOISE}${SKY}
    void main(){ vec3 e=cameraPosition-vW; float dist=length(e), t=uTime, calm=1./(1.+dist*.014); vec3 V=e/dist; vec2 p=vW.xz*vec2(.62,1.);
      vec3 w1=texture2D(uWave,p*.105-vec2(.006,.082)*t).xyz*2.-1., w2=texture2D(uWave,mat2(.92,.39,-.39,.92)*p*.27-vec2(-.03,.13)*t).xyz*2.-1., w3=texture2D(uWave,mat2(.88,-.47,.47,.88)*p*.74-vec2(.05,.22)*t).xyz*2.-1.;
      vec2 sl=(w1.xy*.115+w2.xy*.10+w3.xy*.075)*vec2(.62,1.)*calm; vec3 N=normalize(vec3(-sl.x,1.,-sl.y)); float a=w1.z*.55+w2.z*.45, d=max(vD+a*.05,0.);
      vec3 c=mix(deep*vec3(.88,.95,.92),deep,smoothstep(.05,.75,d))*(1.+a*.07+dot(N.xz,vec2(-.46,-.89))*.95); c=mix(c,vec3(.30,.31,.21),exp(-d*3.8)*.8);
      vec3 R=reflect(-V,N); R.y=abs(R.y); c=mix(c,skyAt(R,.1),min(.025+pow(1.-max(dot(N,V),0.),5.)*1.1,.9));
      gl_FragColor=vec4(air(c,vec3(vW.x,max(vW.y,.0),vW.z),.0056),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
// the crown of a coconut palm: the young leaves stand, the old ones hang; each is a strip bent over its rib, and the leaflets are cut out of it while it is painted
export function crown(k, t, len, wide, n, N, cs, sway) {
  for (let i = 0; i < n; i++) { const a = i * 2.39996 + rnd(-0.15, 0.15), age = (i + 0.5) / n, L = len * rnd(0.9, 1.1) * (0.82 + 0.18 * Math.sin(age * 3.1)), up = mix(2.3, 0.1, age), fall = mix(1.5, 2.35, age), X = Math.cos(a), Z = Math.sin(a), seed = Math.floor(rnd(900)), roll = rnd(-0.25, 0.25), c = pick(cs), old = age > 0.86 ? 0.45 : 0;
    const Q = v => [t[0] + X * L * v * (1 - 0.16 * v), t[1] + (up * v - fall * v * v) * len / 3, t[2] + Z * L * v * (1 - 0.16 * v)], at = (v, s) => { const p = Q(v), w = wide * (0.32 + 0.68 * Math.sin(Math.PI * Math.pow(clamp(v), 0.62) * 0.94)) * (v > 0.9 ? 1 - (v - 0.9) * 4 : 1), d = Math.abs(s) * w * (0.38 + 0.4 * v); return [p[0] - Z * s * w, p[1] - d + s * w * roll, p[2] + X * s * w]; };
    const pos = [], nor = [], gp = [], put = (v, s) => { pos.push(...at(v, s)); nor.push(-Z * s * 0.45 + X * v * 0.3, 0.88, X * s * 0.45 + Z * v * 0.3); gp.push(s * 200, v * 200, seed, -30000); };
    for (let j = 0; j < N; j++) { const v = j / N, w = (j + 1) / N; for (const s of [-1, 1]) for (const [y, x] of [[v, 0], [w, 0], [w, s], [v, 0], [w, s], [v, s]]) put(y, x); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('gp', new T.BufferAttribute(new Int16Array(gp), 4)); k.add(g, (x, y) => blend(c, '#c2b862', clamp((t[1] - y - 0.5) * 0.24 + old)), null, null, null, sway); } }
