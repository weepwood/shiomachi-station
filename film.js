import * as T from 'three';
// Resolve fine diagonal lines before the display transform. A separate, much
// smaller light buffer carries broad highlights across inked silhouettes.
const quad = new T.PlaneGeometry(2, 2);
const vertexShader = `
varying vec2 uvScreen;
void main(){uvScreen=uv;gl_Position=vec4(position.xy,0.,1.);}
`;
const field = new T.WebGLRenderTarget(96, 54, { depthBuffer: false });
const haze = new T.WebGLRenderTarget(32, 18, { depthBuffer: false });
const glow = new T.WebGLRenderTarget(32, 18, { depthBuffer: false });
// Main-pass depth in the same projection as the colour buffer.
const focus = { value: 0 },
  depth = { value: null };
const step = { value: new T.Vector2() };
function effect(source, body) {
  const scene = new T.Scene(),
    material = new T.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      uniforms: { focus, depth, tex: { value: source.texture }, pixel: step, soft: { value: glow.texture } },
      vertexShader,
      fragmentShader:
        `
   varying vec2 uvScreen;
   uniform sampler2D tex,soft,depth;
   uniform float focus;
   float distanceAt(vec2 uv){return .045*1120./(1120.-texture2D(depth,uv).x*1119.955);}
   uniform vec2 pixel;
   float Y(vec3 c){return dot(c,vec3(.218,.688,.094));}
   void main(){vec2 uv=uvScreen;
   ` +
        body +
        '\n}',
    });
  scene.add(new T.Mesh(quad, material));
  return scene;
}
const extract = effect(
  field,
  `
 vec3 h=vec3(0.);
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
   vec3 c=texture2D(tex,uv+vec2(float(i),float(j))*pixel*1.44).rgb;
   h+=c*smoothstep(.545,.942,Y(c));
 }
 gl_FragColor=vec4(h/9.,1.);
`,
);
const diffuse = effect(
  haze,
  `
 vec3 h=vec3(0.);
 for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){
    vec2 p=vec2(float(i),float(j));
    h+=texture2D(tex,uv+p*pixel*6.5).rgb*(3.-abs(p.x))*(3.-abs(p.y));
 }
 gl_FragColor=vec4(h/81.,1.);
`,
);
const develop = effect(
  field,
  `
 vec3 center=texture2D(tex,uv).rgb;
 vec3 n=texture2D(tex,uv+vec2(0.,pixel.y)).rgb;
 vec3 s=texture2D(tex,uv-vec2(0.,pixel.y)).rgb;
 vec3 e=texture2D(tex,uv+vec2(pixel.x,0.)).rgb;
 vec3 w=texture2D(tex,uv-vec2(pixel.x,0.)).rgb;
 vec3 mean=.25*(n+s+w+e);
 vec2 edge=vec2(Y(n-s),Y(w-e));
 float den=length(edge);
 vec2 dir=edge/max(.015,den)*pixel*.81;
 vec3 along=.5*(texture2D(tex,uv-dir).rgb+texture2D(tex,uv+dir).rgb);
 float contrast=abs(Y(mean-center));
 vec3 c=mix(center,along,.59*smoothstep(.036,.235,den)*smoothstep(.013,.147,contrast));
 c=mix(c,mean,.2*smoothstep(.125,.44,contrast));
 // Focus pull on foreground blossoms. Reject taps on the near side of
 // the focal plane to avoid a halo where branches cross the sky.
 if(focus>0.){
   float z=distanceAt(uv);
   float blur=smoothstep(1.06,2.9,z/focus);
   vec3 acc=c;float total=1.;
   if(blur>.01){
     vec2 tap=vec2(.0,1.);
     for(int i=0;i<19;i++){
       tap=mat2(-.73737,.67549,-.67549,-.73737)*tap;
       vec2 p=uv+tap*sqrt((float(i)+.5)/19.)*.0056*blur*pixel/pixel.y;
       float weight=smoothstep(.91,1.45,distanceAt(p)/focus);
       acc+=texture2D(tex,p).rgb*weight;total+=weight;
     }
     c=acc/total;
   }
 }
 vec3 diffused=texture2D(soft,uv).rgb;
 c+=diffused*vec3(.219,.169,.119)*(1.-.74*c);
 float y=Y(c);
 // Cool shadows surrounded by sun-warmed midtones and an ivory toe on the whites.
 c*=mix(vec3(.901,.936,1.015),vec3(1.04,1.014,.998),smoothstep(.043,.46,y));
 c=mix(c,vec3(.68)+.34*(1.-exp(-max(c-.68,0.)*3.18)),smoothstep(.68,.94,c));
 c+=vec3(.00084,.001,.0028);
 gl_FragColor=vec4(max(c,0.),1.);
 #include <colorspace_fragment>
`,
);
export function filmSize(w, h) {
  field.setSize(w, h);
  glow.setSize(Math.ceil(w / 4), Math.ceil(h / 4));
  haze.setSize(glow.width, glow.height);
  step.value.set(1 / w, 1 / h);
}
export function developFrame(r, post, eye, z, focusDistance = 0) {
  depth.value = z;
  focus.value = focusDistance;
  for (const [target, scene] of [
    [field, post],
    [haze, extract],
    [glow, diffuse],
    [null, develop],
  ]) {
    r.setRenderTarget(target);
    r.render(scene, eye);
  }
}
