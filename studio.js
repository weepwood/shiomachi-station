import { windowGlass } from './glass.js';
import * as T from 'three';
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js';
export { T };
export const V = (...a) => new T.Vector3(...a),
  PI = Math.PI,
  TAU = 2 * PI,
  { sin, cos, sqrt, abs, max, min, pow, floor } = Math;
export function seed(k) {
  return (a = 0, b = 1) => a + (b - a) * ((k = (Math.imul(k, 1664525) + 1013904223) >>> 0) / 4294967296);
}
export const R = seed(5542),
  pick = (a) => a[floor(R(0, a.length))],
  scene = new T.Scene(),
  time = { value: 0 },
  updates = [],
  on = (f) => updates.push(f);
export const N = `
float hash(vec2 v){vec3 s=fract(vec3(v.xyx)*.1031);s+=dot(s,s.yzx+33.33);return fract((s.x+s.y)*s.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
`;
const boughMotion = `
 vec3 gloc=(modelMatrix*vec4(position,1.)).xyz;
 float gust=.35+.65*smoothstep(.45,1.,sin(ct*.84-gloc.z*.31+gloc.x*.12));
 float reach=smoothstep(.52,2.6,distance(gloc.xz,vec2(19.56,5.58))+.37*(gloc.y-3.));
 transformed+=reach*gust*vec3(.064*sin(ct*1.91+gloc.x+gloc.y),.055*cos(ct*1.836+gloc.y*.72+gloc.x),.052*sin(ct*1.428+gloc.x));`;
export function windDepth(mesh) {
  const m = mesh.material;
  const depth = new T.MeshDepthMaterial({
    depthPacking: T.RGBADepthPacking,
    side: T.DoubleSide,
    map: m.map,
    alphaTest: m.alphaTest,
  });
  depth.onBeforeCompile = (s) => {
    s.uniforms.ct = time;
    s.vertexShader =
      'uniform float ct;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + boughMotion);
  };
  mesh.customDepthMaterial = depth;
}
export function ink(style = '', params = {}) {
  const m = new T.MeshLambertMaterial({ vertexColors: true, ...params });
  m.userData.branchUV = style === 'bark';
  m.userData.bough = ['flower', 'bark', 'silk'].includes(style);
  m.customProgramCacheKey = () => style;
  m.onBeforeCompile = (s) => {
    s.uniforms.ct = time;
    s.vertexShader =
      'varying vec3 W;varying vec3 L;varying vec2 branchUV;uniform float ct;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
 L=position;branchUV=uv;
 ${['flower', 'silk', 'bark'].includes(style) ? boughMotion : ''}
 W=(modelMatrix*vec4(transformed,1.)).xyz;
 `,
      );
    s.fragmentShader =
      'varying vec3 W;varying vec3 L;varying vec2 branchUV;uniform float ct;\n' +
      N +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
 vec3 up=inverseTransformDirection(normal,viewMatrix);
 vec3 sun=normalize(vec3(22.,23.,-16.));
 float nd=max(0.,dot(sun,up));
 float band=.12*nd+.28*smoothstep(.014,.099,nd)+.29*smoothstep(.28,.37,nd)+.223*smoothstep(.57,.659,nd)+.13*smoothstep(.79,.89,nd);
 vec3 base=diffuseColor.rgb;
 vec3 viewDir=normalize(cameraPosition-W);
 float fres=pow(1.-clamp(dot(viewDir,up),0.,1.),4.);
 vec3 fill=reflectedLight.indirectDiffuse*vec3(.822,.857,1.051);
 vec3 lit=reflectedLight.directDiffuse*mix(1.,band/max(.104,nd),.67);
 outgoingLight=fill+lit+totalEmissiveRadiance;
 vec2 uvW=vec2(up.y>.72?L.x:L.x+L.z,L.y+.24*L.z);
 float grain=n2(uvW*2.45)*.49+n2(uvW*11.1)*.29+n2(uvW*32.2)*.22;
 outgoingLight*=.823+.343*grain;
 outgoingLight+=vec3(.004,.009,.021)+fres*vec3(.031,.071,.107);
 if((up.y<-.6&&W.y<1.9)||W.y<.42){
  float flicker=sin(W.z*3.7+ct+sin(W.x*3.2-ct))+sin(W.x*6.1-ct*.84+sin(W.z*2.88+ct));
  outgoingLight+=vec3(.021,.196,.185)*(.13+.41*smoothstep(1.21,1.56,flicker));
 }
 ${
   style === 'tile'
     ? `
 float banding=fract(W.y*6.8);
 float strip=1.-smoothstep(.018,.232,banding);
 float tile=n2(vec2((W.x+W.z)*3.,W.y*1.9));
 outgoingLight*=.64+.44*tile+.28*strip;
 outgoingLight+=vec3(.016,.028,.044)*smoothstep(.52,.9,tile);
 `
     : style === 'plaster'
       ? `
 float weather=n2(vec2((W.x+W.z)*2.,W.y*.74)+.37*grain);
 outgoingLight*=.72+.253*weather+.14*step(.48,grain);
 outgoingLight*=mix(vec3(.645,.745,.914),vec3(1.05,1.,.94),smoothstep(.23,.76,n2(W.xz*.067+.047*W.y)));
 `
       : style === 'liner'
         ? `
 float panelGlow=smoothstep(.36,.98,n2(L.xz*2.+.35));
 outgoingLight=outgoingLight*vec3(.98,.88,.81)+base*vec3(.378,.308,.223)*(.81+.14*panelGlow);
 outgoingLight+=vec3(.202,.159,.095)*(1.-smoothstep(.06,.545,abs(abs(L.z)-.53)));
 `
         : style === 'flooring'
           ? `
 float x=8.*L.z;float u=fract(x);float plank=floor(x);
 float v=L.x+.19*plank+1.7*n2(vec2(plank,2.));
 float grainX=n2(vec2(v*1.5,x*6.2+.66*sin(v*3.4)))+.4*n2(vec2(v*5.,x*32.));
 float seam=1.-.4*(1.-smoothstep(.001,.022,min(u,1.-u)))-.24*step(.998,fract(v*.41));
 float occ=1.-.65*smoothstep(.371,.747,abs(L.z))*(1.-smoothstep(3.8,4.,abs(L.x))+smoothstep(5.41,5.75,abs(L.x)));
 float shaft=clamp(length(lit)*2.,0.,1.);
 float highlight=smoothstep(.33,.85,n2(vec2(L.x*1.3,L.z*31.)))*fres;
 outgoingLight=(outgoingLight*vec3(1.04,.98,.84)+base*vec3(.19,.17,.18)+vec3(.043,.023,.015))*(.734+.373*grainX+.16*n2(vec2(plank,1.)))*seam*occ;
 outgoingLight+=highlight*vec3(.26,.21,.12)*shaft+.09*shaft*vec3(1.,.66,.37);
 `
           : style === 'moquette'
             ? `
 vec2 uvSeat=vec2(L.x,L.y+.74*L.z);
 vec2 coords=uvSeat*vec2(18.,29.);
 float weave=(sin(coords.x*12.)*sin(coords.y*9.))*.5+.5;
 float tuftPattern=step(.53,n2(floor(coords)+.24))*step(.84,fract((uvSeat.x+uvSeat.y*.38)*5.));
 float visible=1.-smoothstep(1.22,5.31,length(cameraPosition-W));
 outgoingLight*=vec3(1.09,1.02,.946)*(.91+visible*(.101*weave+.13*tuftPattern));
 vec2 stitch=vec2(uvSeat.x,up.y>.55?L.z:L.y)*vec2(9.,14.);
 float scallop=100.;
 for(int row=0;row<=1;row++){
  float y=floor(stitch.y)-float(row);
  vec2 local=vec2(fract(stitch.x-y*.5)-.5,(stitch.y-y)*.49);
  scallop=min(scallop,min(abs(length(local)-.47),abs(length(local)-.35)));
 }
 float pattern=(1.-smoothstep(.007,.038,scallop))*(1.-smoothstep(1.7,4.,distance(cameraPosition,W)));
 outgoingLight+=base*vec3(.336,.263,.247)*(.613+.32*grain)+.04*pow(1.-clamp(abs(dot(up,viewDir)),.001,1.),2.);
 outgoingLight+=(.028*sqrt(base)+.009)*pattern;
 outgoingLight*=.76+.24*smoothstep(.007,.079,abs(L.y-1.599)+max(0.,1.123-abs(L.z)));
 `
             : style === 'silk'
               ? `
 float shadowPatch=n2(W.xz*1.94+W.y*.754)*.65+.35*n2(W.xy*4.384+W.z);
 float thru=.36+.64*abs(dot(up,sun));
 outgoingLight=outgoingLight*.198+base*mix(vec3(.653,.48,.721),vec3(1.25,1.,.945),.29*thru+.71*smoothstep(.29,.68,shadowPatch+.093*(W.y-3.)))+base*vec3(.211,.104,.055)*fres;
 `
               : style === 'bark'
                 ? `
 float crack=n2(vec2(42.*(L.x+L.z*.43)+grain*4.,L.y*5.));
 float bark=n2(vec2(14.*L.x+4.*L.z+L.y*.99,L.y*2.7));
 float tone=crack*.4+bark*.39+grain*.21;
 vec2 woodgrain=vec2(branchUV.y*78.+1.41*bark,branchUV.x*19.);
 float ridge=n2(woodgrain)+.21*n2(vec2(woodgrain.x*3.4,woodgrain.y*2.8));
 tone=mix(tone,ridge,.374);
 vec2 pores=vec2((L.x+L.z*.68)*11.7,L.y*129.+(bark-.5)*2.);
 float silver=smoothstep(.74,.89,n2(pores))*smoothstep(.38,.67,grain);
 outgoingLight=outgoingLight*vec3(1.18,.9,.85)+vec3(.142,.083,.053)*silver+vec3(.039,.013,.006)*tone;
 outgoingLight*=.52+.34*step(.337,tone)+.41*step(.54,tone)+.31*step(.69,tone);
 outgoingLight+=vec3(.117,.054,.018)*smoothstep(.49,.76,tone)*nd;
 float lichen=n2(W.xz*5.8+W.y*4.)*.64+.36*n2(W.xy*32.+W.z);
 float stain=smoothstep(.674,.782,lichen)*smoothstep(.147,.69,up.y+.18);
 outgoingLight=mix(outgoingLight,vec3(.103,.171,.067)*(.31+nd),stain*.72);
 outgoingLight*=.84+.25*smoothstep(.084,.721,ridge);
 `
                 : style === 'leaf'
                   ? `
 outgoingLight*=vec3(.88,1.,.965)*(.58+.45*step(.38,grain)+.22*step(.601,grain));
 outgoingLight+=vec3(.073,.097,.013)*smoothstep(.31,.486,L.y)*nd;
 `
                   : style === 'copse'
                     ? `
 float twig=n2(W.xy*.74+W.z*.17);float blot=n2(W.xz*1.77+W.y*.716);
 float d=twig*.48+blot*.38+.14*grain;
 outgoingLight=mix(outgoingLight*vec3(.45,.716,.921),outgoingLight*vec3(1.23,1.19,.841),.4*step(.37,d)+.3*step(.493,d)+.3*step(.612,d));
 outgoingLight+=vec3(.09,.103,.01)*step(.617,d)*max(.25,nd);
 `
                     : style === 'enamel'
                       ? `
 float sky=reflect(-viewDir,up).y;
 float spec=dot(reflect(-viewDir,up),sun);
 outgoingLight+=vec3(.09,.17,.23)*(.18+.61*fres)*smoothstep(-.15,.06,sky);
 outgoingLight+=vec3(.7,.63,.44)*smoothstep(.977,.994,spec)+vec3(.19,.12,.054)*smoothstep(.82,.88,spec);
 outgoingLight+=base*.039*smoothstep(.68,.73,grain);
 // Reflected light skims the curved paint and the lip below each window.
 float wet=n2(vec2(W.x*1.18+sin(W.y*6.+ct)*.48,W.y*7.81+ct*.41)+W.z*1.63);
 float splash=smoothstep(.45,.8,wet)*(.62+.6*n2(W.xy*vec2(6.,16.)+ct*.43));
 float lower=(1.-smoothstep(1.32,2.25,W.y))*smoothstep(.14,.92,W.y);
 outgoingLight+=vec3(.005,.043,.038)*splash*lower*(.34+.61*abs(up.z));
 float wear=n2(uvW*vec2(179.,36.));
 outgoingLight+=vec3(.018,.008,.002)*smoothstep(.732,.769,wear)*step(.666,grain);
 float rim=smoothstep(.013,.055,nd)*smoothstep(.44,.53,fres);
 outgoingLight+=rim*vec3(.17,.109,.055);
 `
                       : style === 'timber'
                         ? `
 float wood=n2(vec2(uvW.x*3.8,uvW.y*105.+grain*5.));
 outgoingLight*=.818+.208*wood+.174*step(.59,wood);
 `
                         : style === 'stone'
                           ? `
 vec2 xy=vec2(W.x,W.z+W.y);
 float puddle=n2(xy*2.3+.7*grain);
 float speck=n2(xy*88.);
 outgoingLight*=.76+.19*grain+.119*speck+.08*step(.512,puddle);
 outgoingLight+=vec3(.23,.31,.38)*smoothstep(.59,.66,puddle)*(.19+fres)*max(up.y,0.);
 if(up.y>.985 && abs(W.y-1.05)<.007 && W.z>1.46 && W.z<7.47){
   vec2 line=abs(fract(W.xz-vec2(0.,.47))-.5);
   float rim=smoothstep(.454,.501,max(line.x,line.y)+.015*(grain-.5));
   float scuff=n2(vec2(W.x*17.+.71*grain,W.z*84.));
   float pit=smoothstep(.781,.896,speck)*smoothstep(.23,.604,scuff);
   float cut=1.-smoothstep(.021,.28,distance(W.xz,vec2(19.56,5.58))-1.61);
   outgoingLight*=1.-(.263*rim*(.36+.64*grain)+.181*pit+.38*cut);
   outgoingLight+=vec3(.035,.029,.018)*smoothstep(.52,.865,scuff)*smoothstep(.58,.82,grain);
 }
 if(W.y<.58)outgoingLight*=mix(vec3(.28,.57,.53),vec3(1.),smoothstep(.14,.205,W.y-.206*grain));
 `
                           : style === 'flower'
                             ? `
 float canopy = n2(W.xz*1.56+W.y*.478)*.65 + n2(W.xy*4.94)*.35;
 vec3 mauve=base*vec3(.844,.708,.975)+vec3(.01,.004,.025);
 float sunleaf=smoothstep(.315,.786,canopy+.127*(W.y-4.56));
 float backlit=smoothstep(.15,.77,dot(-viewDir,sun))*smoothstep(.22,.54,canopy);
 outgoingLight=mix(mauve,base*vec3(1.43,1.2,1.087)+vec3(.08,.033,.012),sunleaf)*.82+outgoingLight*.245;
 outgoingLight+=vec3(.077,.036,.011)*step(.615,grain)+backlit*base*vec3(.33,.208,.116);
 float lowlight=1.-smoothstep(3.12,5.74,W.y+.65*canopy);
 outgoingLight=mix(outgoingLight,outgoingLight*vec3(.73,.575,.809)+vec3(.023,.003,.027),lowlight*.69);
 outgoingLight+=vec3(.142,.102,.087)*smoothstep(.615,.758,canopy+.107*nd);
 float localDistance=distance(cameraPosition,W);
 if(localDistance<1.42 && diffuseColor.a<.43+.49*(1.-smoothstep(.4,1.42,localDistance)))discard;
 `
                             : ''
 }
 #include <opaque_fragment>`,
      );
  };
  return m;
}
export const mat = ink(),
  metal = ink('enamel'),
  concrete = ink('stone'),
  wood = ink('timber'),
  glaze = windowGlass,
  flat = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide });
export const navy = 0x142e40,
  deep = 0x113c40,
  green = 0x09776c,
  cream = 0xfff4d9,
  milk = 0xfffcf2,
  red = 0xd84b32,
  yellow = 0xffbe32,
  steel = 0x91a8ae,
  iron = 0x435460;
export function group(parent, x = 0, y = 0, z = 0, ry = 0) {
  let g = new T.Group();
  parent.add(g);
  g.position.set(x, y, z);
  g.rotation.y = ry;
  return g;
}
const cube = new T.BoxGeometry(),
  plane = new T.PlaneGeometry(),
  orb = new T.SphereGeometry(1, 14, 10),
  cache = new Map();
function cached(id, f) {
  if (!cache.has(id)) cache.set(id, f());
  return cache.get(id);
}
export function obj(g, geo, c, x, y, z, m = mat) {
  let o = new T.Mesh(geo, m);
  g.add(o);
  o.position.set(x, y, z);
  o.tint = new T.Color(c);
  return o;
}
export function box(g, c, x, y, z, w, h, d, r = 0, m = mat) {
  let a = r
    ? cached([w, h, d, r].join(':'), () => new RoundedBoxGeometry(w, h, d, 1, min(w / 2, h / 2, d / 2, r)))
    : cube;
  let o = obj(g, a, c, x, y, z, m);
  if (!r) o.scale.set(w, h, d);
  return o;
}
export function ball(g, c, x, y, z, w, h = w, d = w, m = mat) {
  let o = obj(g, orb, c, x, y, z, m);
  o.scale.set(w, h, d);
  return o;
}
export function cyl(g, c, x, y, z, r, h, n = 16, m = mat, b = r) {
  const o = obj(
    g,
    cached('r' + [n, b / r], () => new T.CylinderGeometry(1, b / r, 1, n)),
    c,
    x,
    y,
    z,
    m,
  );
  o.scale.set(r, h, r);
  return o;
}
const Y = V(0, 1, 0);
export function rod(g, c, a, b, r, m = mat, n = 8) {
  let p = V(...a),
    q = V(...b),
    dir = q.clone().sub(p),
    o = cyl(g, c, ...p.lerp(q, 0.5).toArray(), r, dir.length(), n, m);
  o.quaternion.setFromUnitVectors(Y, dir.normalize());
  return o;
}
export function arc(g, c, pts, r, m = mat, steps = 14, n = 7) {
  return obj(g, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((a) => V(...a))), steps, r, n), c, 0, 0, 0, m);
}
export function ring(g, c, x, y, z, r, t, m = mat, n = 32) {
  return obj(
    g,
    cached('o' + [r, t, n], () => new T.TorusGeometry(r, t, 7, n)),
    c,
    x,
    y,
    z,
    m,
  );
}
export function panel(g, c, x, y, z, w, h, angle = 0, m = flat) {
  let o = obj(g, plane, c, x, y, z, m);
  o.rotation.y = angle;
  o.scale.set(w, h, 1);
  return o;
}
export function canvas(w, h, fn) {
  const a = document.createElement('canvas');
  a.width = w;
  a.height = h;
  const ctx = a.getContext('2d');
  fn(ctx, w, h);
  const map = new T.CanvasTexture(a);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}
export function letters(c, s, x, y, size, color, weight = 700) {
  c.fillStyle = color;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = weight + ' ' + size + 'px "Hiragino Sans","PingFang SC",sans-serif';
  c.fillText(s, x, y);
}
const signs = new Map();
export function print(g, x, y, z, w, h, yaw, draw, id = draw, limit = 768) {
  if (!signs.has(id)) {
    let tex = canvas(limit, Math.round((limit * h) / w), draw);
    signs.set(id, new T.MeshBasicMaterial({ map: tex, vertexColors: true, alphaTest: 0.42 }));
  }
  return panel(g, 0xffffff, x, y, z, w, h, yaw, signs.get(id));
}
export function label(g, s, x, y, z, w, h, yaw = 0, fg = '#fff5db', bg = '#184750', sz = 0.7) {
  return print(
    g,
    x,
    y,
    z,
    w,
    h,
    yaw,
    (c, W, H) => {
      if (bg) {
        c.fillStyle = bg;
        c.fillRect(0, 0, W, H);
      }
      letters(c, s, W / 2, H * 0.55, min(H * sz, (W * 0.91) / s.length), fg);
    },
    [s, w, h, fg, bg, sz].join('|'),
    512,
  );
}
// Local-space static mesh batches. Pivots (doors, wheels, bogie frames, clock) stay independent.
export function bake(g, cast = true, reflect = true) {
  const bins = new Map();
  g.updateWorldMatrix(true, true);
  let inverse = g.matrixWorld.clone().invert();
  g.traverse((o) => {
    if (o.isMesh) {
      if (!bins.has(o.material)) bins.set(o.material, []);
      bins.get(o.material).push(o);
    }
  });
  g.clear();
  const A = V(),
    B = V(),
    M = new T.Matrix4(),
    NT = new T.Matrix3();
  for (let [m, list] of bins) {
    let n = 0,
      k = 0;
    for (let o of list) {
      const a = o.geometry;
      n += a.attributes.position.count;
      k += a.index?.count ?? a.attributes.position.count;
    }
    const P = new Float32Array(3 * n),
      C = new Float32Array(3 * n),
      N = new Float32Array(3 * n),
      U = m.map || m.userData.branchUV ? new Float32Array(2 * n) : null,
      I = n < 65536 ? new Uint16Array(k) : new Uint32Array(k);
    const panes = m === glaze ? [] : null;
    let vi = 0,
      idx = 0;
    for (let o of list) {
      const { attributes: a, index } = o.geometry,
        color = o.tint ?? new T.Color(0xffffff);
      M.multiplyMatrices(inverse, o.matrixWorld);
      NT.getNormalMatrix(M);
      for (let j = 0; j < a.position.count; j++) {
        let off = vi + j;
        A.fromBufferAttribute(a.position, j)
          .applyMatrix4(M)
          .toArray(P, off * 3);
        B.fromBufferAttribute(a.normal, j)
          .applyMatrix3(NT)
          .normalize()
          .toArray(N, off * 3);
        if (a.color) B.fromBufferAttribute(a.color, j).toArray(C, off * 3);
        else color.toArray(C, off * 3);
        if (U && a.uv) {
          U[off * 2] = a.uv.getX(j);
          U[off * 2 + 1] = a.uv.getY(j);
        }
      }
      for (let j = 0; j < (index?.count ?? a.position.count); j++) I[idx++] = vi + (index ? index.getX(j) : j);
      // Each source glass shape is a single flat pane. Preserve the exact
      // per-pane bounds even though the draw itself is merged by material.
      if (panes) {
        const box = new T.Box3();
        for (let j = vi; j < vi + a.position.count; j++) box.expandByPoint(A.fromArray(P, 3 * j));
        panes.push({ box, normal: V().fromArray(N, 3 * vi) });
      }
      vi += a.position.count;
    }
    const geo = new T.BufferGeometry();
    for (let [name, data] of Object.entries({ position: P, normal: N, color: C, uv: U }))
      if (data) geo.setAttribute(name, new T.BufferAttribute(data, name === 'uv' ? 2 : 3));
    geo.setIndex(new T.BufferAttribute(I, 1));
    let o = new T.Mesh(geo, m);
    if (panes) {
      o.layers.set(4);
      o.userData.panes = panes;
    }
    o.castShadow = cast && !m.transparent && !m.isMeshBasicMaterial;
    o.receiveShadow = true;
    if (m.userData.bough) windDepth(o);
    if (reflect && !m.transparent) o.layers.enable(1);
    g.add(o);
  }
  return g;
}
