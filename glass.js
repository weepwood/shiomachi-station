import { renderView } from './visibility.js';
import * as T from 'three';
const film = new T.WebGLRenderTarget(1, 1, { depthBuffer: false });
export const glassLayer = film.texture;
const mirrors = [0, 1].map(() => ({
  rt: new T.WebGLRenderTarget(1, 1),
  cam: new T.PerspectiveCamera(),
  matrix: new T.Matrix4(),
}));
const u = {
  sky: { value: null },
  clock: { value: 0 },
  opaque: { value: null },
  size: { value: new T.Vector2() },
  primary: { value: mirrors[0].rt.texture },
  secondary: { value: mirrors[1].rt.texture },
  first: { value: mirrors[0].matrix },
  second: { value: mirrors[1].matrix },
  flank: { value: 0 },
  detail: { value: 0 },
  cab: { value: 0 },
  interior: { value: 0 },
  front: { value: 0 },
};
export function glassSize(w, h) {
  film.setSize(w, h);
  u.size.value.set(w, h);
  mirrors.forEach(({ rt }, i) => rt.setSize(Math.ceil(w * (i ? 0.48 : 0.595)), Math.ceil(h * (i ? 0.48 : 0.595))));
}
export const windowGlass = new T.ShaderMaterial({
  uniforms: u,
  transparent: true,
  side: T.DoubleSide,
  forceSinglePass: true,
  depthTest: false,
  depthWrite: false,
  vertexShader: `
 varying vec3 W,N;
 void main(){
   W=(modelMatrix*vec4(position,1.)).xyz;
   N=normalize(mat3(modelMatrix)*normal);
   gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);
 }`,
  fragmentShader: `
 varying vec3 W,N;
 uniform sampler2D sky,opaque,primary,secondary;
 uniform mat4 first,second;
 uniform vec2 size;
 uniform float clock,flank,detail,cab,interior,front;
 vec3 air(vec3 ray){
   float h=asin(clamp(ray.y,0.,.999));
   vec2 uv=vec2(.5+atan(ray.z,-ray.x)/6.283185+(.000099+.000088*smoothstep(.16,.94,h))*clock,h*.679);
   float weave=sin(uv.x*43.9823+clock*.072+4.*h)+.62*sin(uv.x*106.814-clock*.117-h*3.8);
   uv.y+=.00082*weave*smoothstep(.063,.231,h);
   vec3 up=mix(vec3(.593,.799,.979),texture2D(sky,uv).rgb,smoothstep(.0,.107,h));
   vec3 down=mix(vec3(.018,.236,.283),vec3(.313,.593,.718),smoothstep(-.57,.02,ray.y));
   return mix(down,up,smoothstep(-.036,.013,ray.y));
 }
 float scatter(vec2 k){vec3 q=fract(k.xyx*.1031);q+=dot(q,q.yzx+31.87);return fract((q.x+q.y)*q.z);}
 void main(){
   vec2 screen=gl_FragCoord.xy/size;
   if(gl_FragCoord.z>texture2D(opaque,screen).x+.0000002)discard;
   vec3 v=normalize(W-cameraPosition);
   vec3 n=normalize(N);
   bool side=abs(n.z)>.96;
   float facing=abs(dot(v,n));
   bool outside=side?(cameraPosition.z-W.z)*W.z>0.:(cameraPosition.x-W.x)*n.x>0.;
   float F=.044+.956*pow(1.-facing,5.);
   vec3 ray=reflect(v,n);
   vec3 env=air(ray);
   bool access=side&&abs(W.z)<1.338;
   bool door=access&&detail>.5;
   bool nose=!side&&cab!=0.&&cab*n.x>.8;
   bool nearPane=side&&flank*W.z>1.12;
   // Plates are projected from the reflected eye, not screen UVs. The door
   // slides in a separate pocket about seven centimetres behind the sill.
   vec4 hit=(door||nose?second:first)*vec4(W,1.);
   vec2 uv=hit.xy/max(.0001,hit.w)*.5+.5;
   float live=(nearPane||nose)?(1.-smoothstep(.459,.498,max(abs(uv.x-.5),abs(uv.y-.5))))*step(.0,hit.w):0.;
   vec2 grain=vec2(side?W.x-front:W.z,W.y);
   // A very light secondary image from the inner pane and rain freckles.
   vec2 scaled=grain*vec2(30.,23.);
   vec2 cell=floor(scaled);
   float r=scatter(cell);
   vec2 drop=fract(scaled)-.5+.53*vec2(fract(r*53.)-.5,fract(r*137.)-.5);
   float len=length(drop);
   float bead=smoothstep(.91,.96,r)*(1.-smoothstep(.041,.092,len))*(1.-smoothstep(1.7,6.2,length(cameraPosition-W)));
   uv+=bead*drop*.047;
   if(live>0.){
     vec2 ghost=vec2(side?v.x:v.z,.19-v.y)*.00143;
     vec4 plate=door||nose?mix(texture2D(secondary,uv),texture2D(secondary,uv+ghost),.181):mix(texture2D(primary,uv),texture2D(primary,uv+ghost),.181);
     vec3 skyTone=interior>.5?vec3(.069,.133,.184):env;
     env=mix(env,skyTone*(1.-plate.a)+plate.rgb,live);
   }
   float gradient=smoothstep(1.86,3.04,W.y);
   float alpha=outside?.21+.124*gradient+.537*F:.054+.24*F;
   if(!side)alpha*=.77;
   float shine=pow(max(0.,dot(ray,normalize(vec3(-.951,.398,.083)))),244.);
   vec3 col=mix(vec3(.026,.127,.18),env*vec3(.85,.952,1.06),outside?.81:.69);
   float edge=fract(grain.x*.241-W.y*.156+.154*ray.x);
   float wipe=smoothstep(.7,.708,edge)*(1.-smoothstep(.754,.791,edge));
   col+=(.035+.116*F)*wipe*vec3(.72,.882,1.)+shine*vec3(1.,.867,.624);
   col+=bead*mix(vec3(.015,.086,.116),vec3(.92,.93,.91),smoothstep(-.015,.051,drop.y));
   gl_FragColor=vec4(col,clamp(alpha+.26*bead+.16*shine,.026,.83));
 }`,
});
const plane = new T.Plane(),
  direction = new T.Vector3(),
  look = new T.Vector3();
const bounds = new T.Box3(),
  frustum = new T.Frustum(),
  vp = new T.Matrix4();
// Bound the area actually read by the glass shader. Keep the full texture
// and projection: reducing viewport resolution would change the reflection.
const panes = [],
  extent = new T.Box3(),
  normal = new T.Vector3(),
  farthest = new T.Vector3();
function visibleArea(scene, rt, matrix, axis, sign, secondary) {
  if (!panes.length)
    scene.traverse((mesh) => {
      for (const pane of mesh.userData.panes ?? []) panes.push({ mesh, ...pane });
    });
  if (!panes.length) {
    rt.scissorTest = false;
    return true;
  }
  extent.makeEmpty();
  const e = matrix.elements;
  for (const { mesh, box, normal: n } of panes) {
    normal.copy(n).transformDirection(mesh.matrixWorld);
    if (axis === 'x' ? normal.x * sign < 0.78 : Math.abs(normal.z) < 0.94) continue;
    bounds.copy(box).applyMatrix4(mesh.matrixWorld).expandByScalar(0.005);
    if (axis === 'z') {
      const k = u.flank.value;
      if (Math.max(bounds.max.z * k, bounds.min.z * k) < 1.11) continue;
      if (secondary && Math.min(bounds.max.z * k, bounds.min.z * k) > 1.35) continue;
    }
    if (!frustum.intersectsBox(bounds)) continue;
    // A pane straddling the reflected eye cannot be bounded after division.
    const { min, max } = bounds;
    farthest.set(e[3] < 0 ? max.x : min.x, e[7] < 0 ? max.y : min.y, e[11] < 0 ? max.z : min.z);
    if (e[3] * farthest.x + e[7] * farthest.y + e[11] * farthest.z + e[15] < 0.01) {
      rt.scissorTest = false;
      return true;
    }
    extent.union(bounds.applyMatrix4(matrix));
  }
  if (extent.isEmpty()) return false;
  // 0.047 * 0.092 UV bead distortion, a 0.0018 ghost and bilinear taps.
  const { width: w, height: h } = rt;
  const x = Math.max(0, Math.floor((0.492 + 0.5 * extent.min.x) * w) - 2);
  const y = Math.max(0, Math.floor((0.492 + 0.5 * extent.min.y) * h) - 2);
  const right = Math.min(w, Math.ceil((0.508 + 0.5 * extent.max.x) * w) + 2);
  const top = Math.min(h, Math.ceil((0.508 + 0.5 * extent.max.y) * h) + 2);
  if (x >= right || y >= top) return false;
  rt.scissor.set(x, y, right - x, top - y);
  rt.scissorTest = true;
  return true;
}

// Axial reflection and world clipping share the same plane. Use the saloon
// layer for the view from inside, the surrounding landscape layer outside.
function project(i, r, eye, scene, axis, at, sign, inside) {
  const { cam, rt, matrix } = mirrors[i];
  cam.copy(eye);
  cam.layers.set(inside ? 5 : 3);
  cam.zoom *= 0.884;
  cam.updateProjectionMatrix();
  cam.position[axis] = 2 * at - eye.position[axis];
  look.copy(direction);
  look[axis] *= -1;
  cam.up.set(0, 1, 0).applyQuaternion(eye.quaternion);
  cam.up[axis] *= -1;
  cam.lookAt(look.add(cam.position));
  cam.updateMatrixWorld();
  matrix.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
  if (!visibleArea(scene, rt, matrix, axis, sign, i === 1)) return;
  plane.normal.set(0, 0, 0);
  plane.normal[axis] = sign;
  plane.constant = -at * sign - (inside ? 0.104 : 0.027);
  r.clippingPlanes = [plane];
  r.setRenderTarget(rt);
  renderView(r, scene, cam, plane);
  r.clippingPlanes = [];
}
export function drawGlass(r, camera, scene, pass, pan, t, s) {
  const { x, y, z } = camera.position;
  const side = Math.sign(z) || 1;
  const inside = Math.abs(z) < 1.389 && x < s.x && x > s.x - 36.6 && y > 0.99 && y < 3.48;
  const dx = Math.max(0, x - s.x, s.x - 36.6 - x);
  const range = Math.hypot(dx, z, y - 2.43);
  u.clock.value = t;
  u.sky.value = pan;
  u.opaque.value = pass.depthTexture;
  u.front.value = s.x;
  u.flank.value = 0;
  u.cab.value = 0;
  u.detail.value = 0;
  u.interior.value = +inside;
  camera.getWorldDirection(direction);
  bounds.min.set(s.x - 36.65, 1.71, -1.43);
  bounds.max.set(s.x + 0.13, 3.21, 1.43);
  frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
  if (range < 52 && frustum.intersectsBox(bounds)) {
    const k = inside ? (direction.z >= 0 ? 1 : -1) : side;
    if (inside || Math.abs(z) > 1.39) {
      u.flank.value = k;
      project(0, r, camera, scene, 'z', 1.375 * k, inside ? -k : k, inside);
    }
    if (!inside && dx > 0.06) {
      const f = x > s.x ? 1 : -1;
      u.cab.value = f;
      project(1, r, camera, scene, 'x', f > 0 ? s.x - 0.022 : s.x - 36.578, f, false);
    } else if (range < 9 && u.flank.value) {
      const offset = k > 0 && t > 17.79 && t < 47.96 ? 0.009 : 0;
      u.detail.value = 1;
      project(1, r, camera, scene, 'z', (1.306 - offset) * k, inside ? -k : k, inside);
    }
  }
  const previous = camera.layers.mask;
  camera.layers.set(4);
  r.setRenderTarget(film);
  r.render(scene, camera);
  camera.layers.mask = previous;
}
