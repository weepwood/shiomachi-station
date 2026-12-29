import { indexBatches, renderView } from './visibility.js';
import { filmSize, developFrame } from './film.js';
import { glassSize, drawGlass, glassLayer } from './glass.js';
import { tide } from './tide.js';
import { T, V, scene, time, N } from './studio.js';
import { paintSky } from './sky.js';
import { state } from './timetable.js';
export const r = new T.WebGLRenderer({
    alpha: false,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: true,
  }),
  camera = new T.PerspectiveCamera(42, 1, 0.045, 1120);
document.body.append(r.domElement);
r.setClearColor(0, 0);
r.shadowMap.enabled = true;
r.shadowMap.type = T.PCFShadowMap;
r.shadowMap.autoUpdate = false;
const key = new T.DirectionalLight(0xffe5c3, 3.09),
  base = new T.HemisphereLight(0xb0d1ff, 0x7eafcb, 1.55);
key.position.set(36, 36, -37);
key.castShadow = true;
Object.assign(key.shadow.camera, { near: 0.2, far: 138, left: -33, right: 33, bottom: -27, top: 27 });
key.shadow.mapSize.set(3072, 3072);
key.shadow.bias = -0.00012;
key.shadow.normalBias = 0.008;
base.layers.enableAll();
key.layers.enableAll();
scene.add(key, key.target, base);
scene.fog = new T.FogExp2(0xb5def9, 0.00429);
const mirror = new T.PerspectiveCamera(),
  sea = new T.WebGLRenderTarget(500, 320, { depthTexture: new T.DepthTexture(500, 320) }),
  pass = new T.WebGLRenderTarget(800, 600, { depthTexture: new T.DepthTexture(800, 600), samples: 4 });
// Bake the actual rail bed from above for refracted rays, without screen-edge holes.
const bedCam = new T.OrthographicCamera(-44, 44, 6, -6, 0.05, 4);
bedCam.up.set(0, 0, -1);
bedCam.position.set(0, 1, 0);
bedCam.lookAt(0, 0, 0);
bedCam.layers.set(2);
const bed = new T.WebGLRenderTarget(4096, 560, { depthTexture: new T.DepthTexture(4096, 560) });
let ready = false;
// Every scene pass uses the same world transforms. Update after animation
// and light placement, once before any of the mirrors can read them.
scene.matrixWorldAutoUpdate = false;
let shadowTime = NaN,
  shadowX = NaN,
  shadowZ = NaN;
const reflectedDirection = V();
const post = new T.Scene(),
  eye = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2);
const uniforms = {
  bed: { value: bed.texture },
  glass: { value: glassLayer },
  bedZ: { value: bed.depthTexture },
  map: { value: pass.texture },
  zbuf: { value: pass.depthTexture },
  refl: { value: sea.texture },
  mirrorDepth: { value: sea.depthTexture },
  pan: { value: await paintSky() },
  px: { value: new T.Vector2() },
  invProjection: { value: camera.projectionMatrixInverse },
  camPose: { value: camera.matrixWorld },
  viewProj: { value: new T.Matrix4() },
  mir: { value: new T.Matrix4() },
  pos: { value: camera.position },
  now: time,
  front: { value: 0 },
  breeze: { value: 0 },
};
const ink = new T.ShaderMaterial({
  uniforms,
  depthTest: false,
  depthWrite: false,
  vertexShader: `varying vec2 v;
void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader: `
varying vec2 v;
uniform sampler2D bed,bedZ,map,zbuf,refl,pan,mirrorDepth,glass;
uniform mat4 invProjection,camPose,viewProj,mir;
uniform vec2 px;
uniform vec3 pos;
uniform float now,front,breeze;
${N}
float linearZ(vec2 uv){float value=texture2D(zbuf,uv).x;return .045*1120./(1120.-value*1119.955);}
vec3 sun=normalize(vec3(-.951,.398,.083));
vec3 sky(vec3 d){
 float y=asin(clamp(d.y,0.,.999));
 vec2 uv=vec2(.5+atan(d.z,-d.x)/6.283185+(.000099+.000088*smoothstep(.16,.94,y))*now,y*.679);
 float weave=sin(uv.x*43.9823+now*.072+4.*y)+.62*sin(uv.x*106.814-now*.117-y*3.8);
 uv.y+=.00082*weave*smoothstep(.063,.231,y);
 vec3 c=textureLod(pan,uv,clamp(log2(1100.*px.y),0.,1.6)).rgb;
 float glint=max(0.,dot(d,sun));
 c*=vec3(.95,.943,.962);
 c+=vec3(.081,.052,.029)*pow(glint,29.)+vec3(.45,.297,.142)*pow(glint,176.)+3.*smoothstep(.99959,.9999,glint);
 return mix(vec3(.606,.789,.961),c,smoothstep(-.012,.077,y));
}
${tide}
void main(){
 vec3 vdir=(invProjection*vec4(v*2.-1.,1.,1.)).xyz;
 vec3 ray=normalize(mat3(camPose)*vdir);
 float cosZ=1./length(vdir);
 float z=linearZ(v);
 vec4 raw=texture2D(map,v);
 vec3 c=raw.rgb;
 float distanceToWater=(.0-pos.y)/min(ray.y,-.00001);
 vec3 P=pos+distanceToWater*ray;
 if(ray.y<-.002&&distanceToWater<95.){float correction=ripple(P.xz)/max(.044,-ray.y);
 distanceToWater-=mix(correction,ripple(P.xz-ray.xz*correction)/max(.044,-ray.y),.6);
 P=pos+distanceToWater*ray;}
 float zw=cosZ*distanceToWater;
 if(ray.y<-.0003&&zw<z&&pos.y>.0)c=water(ray,P,distanceToWater,c,z,zw);
 else if(z>1100.)c=raw.rgb+(1.-raw.a)*sky(ray);
 else{
 float ao=0.,edge=0.;vec3 bright=vec3(0.);
 float s=clamp(.00113/px.y,1.,2.35);
 for(int i=0;i<4;i++){
  vec2 axis=vec2(cos(1.570796*float(i)),sin(1.570796*float(i)))*px*s;
  float a=linearZ(v+axis*.82)-z,b=z-linearZ(v+axis*3.2),d=z-linearZ(v+axis*9.);
  edge+=smoothstep(.008,.058,a/max(1.8,z));
  ao+=smoothstep(.004,.135,b)*(1.-smoothstep(.26,1.1,b))+.76*smoothstep(.015,.26,d)*(1.-smoothstep(.39,1.7,d));
  bright+=max(texture2D(map,v+axis*3.22).rgb-.853,0.);
 }
 c*=1.-min(.37,.059*ao)*(1.-smoothstep(22.,72.,z));c=mix(c,vec3(.009,.028,.067),min(.235,edge*.195)*smoothstep(.26,1.,z)*(1.-smoothstep(26.,69.,z)));
 c+=bright*vec3(.086,.082,.064)*(1.-smoothstep(32.,64.,z));
 if(raw.a<.997)c+=(1.-raw.a)*mix(sky(ray),vec3(.074,.206,.456),smoothstep(-.03,.03,-ray.y));
 }
 // Composite partially covered skyline samples in linear light.
 // MSAA depth resolves to one sample even on a mixed sky/land pixel.
 if(z>69.&&ray.y>.006&&raw.a>.0&&raw.a<.999){
    c=raw.rgb+sky(ray)*(1.-raw.a);
 }
 vec4 glazing=texture2D(glass,v); c=c*(1.-glazing.a)+glazing.rgb;
 float lum=dot(c,vec3(.23,.68,.09));
 c=mix(vec3(lum),c,1.096);
 c=c*vec3(1.,.994,.974)+vec3(.004,.007,.014);
 float wash=pow(max(0.,dot(ray,normalize(vec3(-1.,.4,.17)))),12.);
 c+=wash*vec3(.037,.015,.006)*(.082+lum);
 c+=vec3(.041,.027,.018)*pow(max(0.,lum),2.)*smoothstep(.07,1.,v.y);
 c+=vec3(.008,.008,.006)*smoothstep(.523,.879,lum);
 c+=.002*(hash(gl_FragCoord.xy)-.5);
 c*=1.-.114*dot(v-.5,v-.5);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`,
});
post.add(new T.Mesh(new T.PlaneGeometry(2, 2), ink));
export function resize(full = false) {
  const k = full ? 1 : Math.min(devicePixelRatio, 2, Math.sqrt(3100000 / (innerWidth * innerHeight)));
  let w = Math.round(k * innerWidth),
    h = Math.round(k * innerHeight);
  r.setSize(w, h, false);
  pass.setSize(w, h);
  glassSize(w, h);
  filmSize(w, h);
  sea.setSize(Math.ceil(w * 0.818), Math.ceil(h * 0.818));
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  uniforms.px.value.set(1 / w, 1 / h);
}
const clip = new T.Plane(V(0, 1, 0), -0.018);
export function draw(t) {
  if (!ready) {
    time.value = 0;
    scene.updateMatrixWorld(true);
    indexBatches(scene);
    r.shadowMap.enabled = false;
    r.setRenderTarget(bed);
    r.render(scene, bedCam);
    r.shadowMap.enabled = true;
    ready = true;
  }
  time.value = t;
  const sample = state(t);
  uniforms.front.value = sample.x;
  uniforms.breeze.value = sample.speed / 13.6;
  camera.updateMatrixWorld();
  uniforms.viewProj.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  // Move the sunlight and target by the same amount. During a cab ride
  // a fixed shadow volume would lose the moving interior at the bay edge.
  const ctr = sample.x - 18.3;
  const nearTrain =
    1 -
    T.MathUtils.smoothstep(
      Math.hypot(Math.max(0, Math.abs(camera.position.x - ctr) - 18.31), camera.position.z),
      14,
      26,
    );
  const x = nearTrain * (ctr - T.MathUtils.clamp(ctr, -11, 11));
  const z = T.MathUtils.clamp(camera.position.z - 15, 0, 74);
  key.position.set(36 + x, 36, -37 + z);
  key.target.position.set(x, 0, z);
  scene.updateMatrixWorld();
  // Shadows depend on time (including wind) and the light's moving bounds.
  // Looking around a frozen frame does not change either input.
  r.shadowMap.needsUpdate = !key.shadow.map || shadowTime !== t || shadowX !== x || shadowZ !== z;
  shadowTime = t;
  shadowX = x;
  shadowZ = z;
  mirror.copy(camera);
  // A padded frustum retains reflected detail at oblique viewing angles.
  mirror.zoom *= 0.835;
  mirror.updateProjectionMatrix();
  mirror.layers.set(1);
  mirror.position.y *= -1;
  const look = camera.getWorldDirection(reflectedDirection);
  look.y *= -1;
  mirror.up.set(0, 1, 0).applyQuaternion(camera.quaternion);
  mirror.up.y *= -1;
  mirror.lookAt(look.add(mirror.position));
  mirror.updateMatrixWorld();
  uniforms.mir.value.multiplyMatrices(mirror.projectionMatrix, mirror.matrixWorldInverse);
  r.clippingPlanes = [clip];
  r.setRenderTarget(sea);
  renderView(r, scene, mirror, clip);
  r.clippingPlanes = [];
  r.setRenderTarget(pass);
  renderView(r, scene, camera);
  drawGlass(r, camera, scene, pass, uniforms.pan.value, t, sample);
  developFrame(r, post, eye, pass.depthTexture, camera.userData.focus);
}
