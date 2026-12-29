import { T, N, scene, seed } from './studio.js';
import { treetop } from './grove.js';
// Valleys cut into a continuous series of ridges. The trees only scallop
// the nearest skyline. Aerial colour is applied once, after the brushwork.
const finish = new T.ShaderMaterial({
  clipping: true,
  side: T.DoubleSide,
  vertexShader: `
 #include <clipping_planes_pars_vertex>
 varying vec3 W,n;
 void main(){
   W=position;n=normal;
   vec4 mvPosition=viewMatrix*vec4(position,1.);
   gl_Position=projectionMatrix*mvPosition;
   #include <clipping_planes_vertex>
 }`,
  fragmentShader: `
 #include <clipping_planes_pars_fragment>
 varying vec3 W,n;
 ${N}
 void main(){
   #include <clipping_planes_fragment>
   float d=distance(cameraPosition,W);
   vec2 p=W.xz+vec2(.34,.77)*W.y;
   float light=dot(normalize(n),normalize(vec3(.68,.52,-.48)));
   float g=n2(p*.097+W.y*.04),a=n2(p*.307+1.24*g);
   float crown=n2(p*.681+.34*a);
   float leaf=n2(p*1.9+W.y)+.36*n2(p*4.3);
   float bands=light*.59+g*.32+.34*a+.17*crown+.12*leaf;
   float sun=.26*smoothstep(.34,.46,bands)+.36*smoothstep(.63,.78,bands)+.38*smoothstep(.92,1.12,bands);
   vec3 wood=mix(vec3(.018,.119,.155),vec3(.108,.327,.159),sun);
   wood=mix(wood,vec3(.298,.481,.149),.65*smoothstep(1.,1.17,bands)*smoothstep(.21,.61,a));
   float copse=n2(p*.457+.18*leaf);
   float grove=n2(vec2(p.x*.138,p.y*.217+g*1.37));
   float brush=smoothstep(.34,.62,.58*copse+.42*grove);
   float brushEdge=smoothstep(.27,.65,.4*grove+.39*crown+.21*leaf);
   float shade=smoothstep(.22,.64,n2(W.xz*.029+W.y*.016));
   wood=mix(wood*vec3(.57,.77,.96),wood*vec3(1.13,1.07,.86),shade);
   wood*=.586+.37*brush+.27*brushEdge;
   wood+=vec3(.069,.086,.021)*smoothstep(.75,.97,leaf)*sun*brush;
   wood=mix(wood,vec3(.078,.203,.217),.23*(1.-sun));
   vec3 seaRock=mix(vec3(.067,.123,.162),vec3(.295,.33,.27),smoothstep(.26,.8,a+.21*leaf));
   wood=mix(seaRock,wood,smoothstep(.08,.887,W.y-.53*crown));
   // Successive blue and lilac washes with a warm, low shelf of sea mist.
   float far=smoothstep(136.,246.,d);
   vec3 col=mix(wood,vec3(.198,.364,.575)+vec3(.14,.107,.066)*sun,far);
   float mist=exp(-max(W.y,0.)*.09)*smoothstep(72.,202.,d);
   col=mix(col,vec3(.486,.725,.852),.114+.38*mist);
   col=mix(col,vec3(.59,.769,.901),smoothstep(169.,348.,d)*.9);
   gl_FragColor=vec4(col,1.);
 }`,
});
const slopes = [];
export function hillside(x, z) {
  let high = 0;
  for (const a of slopes) {
    const X = (x - a.x) * a.axis + (z - a.z) * a.side;
    const Z = (x - a.x) * a.side - (z - a.z) * a.axis;
    const i = (1 + X / a.r) * 52,
      j = (1 - Z / a.depth) * 26;
    if (i < 0 || i >= 104 || j < 0 || j >= 52) continue;
    const u = i % 1,
      v = j % 1,
      k = Math.floor(j) * 105 + Math.floor(i),
      h = (p) => a.pos.getY(p);
    high = Math.max(high, (h(k) * (1 - u) + h(k + 1) * u) * (1 - v) + (h(k + 105) * (1 - u) + h(k + 106) * u) * v);
  }
  return high;
}
export function headlands() {
  const random = seed(91067),
    woods = seed(554818);
  const { cos, sin, exp, max, pow } = Math;
  function hill(x, z, r, h, depth, turn, terrace = false) {
    const rear = Math.hypot(x, z) > 170;
    h *= rear ? 0.65 : 0.839;
    const phase = random(0, 6.28),
      axis = cos(turn),
      side = sin(turn);
    const grid = new T.PlaneGeometry(2, 2, rear ? 114 : 104, rear ? 34 : 52);
    const pos = grid.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const u = pos.getX(i),
        v = pos.getY(i);
      const X = x + u * r * axis + v * depth * side,
        Z = z + u * r * side - v * depth * axis;
      const fold = u + 0.075 * sin(5 * v + phase + u * 3) + 0.04 * cos(9 * v + 8 * u);
      const ridge = v + 0.12 * sin(6 * u + phase) + 0.14 * cos(3 * u);
      const shelf = 1 - u * u - ridge * ridge + 0.07 * sin(13 * u + phase) * cos(9 * v) + 0.057 * cos(22 * u - 7 * v);
      const shoulder =
        0.43 +
        0.38 * exp(-7 * (fold - 0.24) ** 2) +
        0.18 * sin(7 * fold + phase) +
        0.106 * cos(fold * 15 + phase + 2 * v);
      let y =
        h *
          (shoulder + 0.031 * cos(25 * fold + 2 * v) + 0.026 * sin(fold * 57 + 7 * v) + 0.009 * sin(133 * u + 13 * v)) *
          pow(max(0, shelf), 1.09) -
        1.14;
      if (terrace) y *= 0.17 + 0.83 * Math.min(1, Math.max(0, (Z - 83) / 18));
      y += random(-0.155, 0.15);
      if (terrace && Z < 102 && Math.abs(X) < 5.5)
        y = Math.min(y, Math.max(0.45, 0.45 + (Z - 86) * 0.365) + Math.max(0, Math.abs(X) - 3) * 0.79);
      pos.setXYZ(i, X, y, Z);
      // The west headland is seen in profile from the approaching train.
      // Seed pine copses along the ridges, leaving strips of exposed rock.
      if (x === -185 && y > 0.06 && woods() < 0.751) {
        const size = woods(1.26, 2.77),
          pine = woods() < 0.16;
        treetop(X, y + 0.39, Z, pine ? 1.24 * size : 2.01 * size, pine ? 2.11 * size : 1.51 * size, false, pine);
      }
      const moisture =
        0.45 +
        0.21 * sin(0.36 * X + 0.104 * Z) +
        0.24 * cos(0.16 * X - 0.184 * Z + phase) +
        0.12 * sin(0.52 * Z + 0.4 * y);
      if (!rear && y > 0.11 && woods() < moisture * (terrace ? 0.89 : 0.71)) {
        const pine = woods() < (moisture > 0.646 ? (terrace ? 0.306 : 0.183) : 0.048);
        const w = woods(1.17, 2.83) * (terrace ? 1.31 : 1);
        const twist = woods(-0.61, 0.61),
          height = pine ? w * woods(1.43, terrace ? 2.718 : 2.116) : w * woods(0.85, 1.44);
        treetop(
          X + twist,
          y + height * (pine ? 0.311 : 0.177),
          Z + woods(-0.58, 0.58),
          pine ? w * woods(0.798, 1.254) : 1.72 * w,
          height,
          false,
          pine,
        );
      }
    }
    if (terrace) slopes.push({ pos, x, z, axis, side, r, depth });
    grid.computeVertexNormals();
    const o = new T.Mesh(grid, finish);
    o.layers.enable(1);
    scene.add(o);
  }
  for (const args of [
    [-318, 156, 185, 61, 65, -0.35],
    [-233, -276, 235, 64, 78, 0.26],
    [68, -321, 220, 72, 69, -0.32],
    [303, -64, 227, 56, 61, 1.37],
    [129, 277, 177, 69, 93, -0.13],
    [-141, 269, 170, 76, 77, 0.41],
    [-185, 109, 124, 37, 48, -0.22],
    [-184, -108, 138, 42, 59, 0.24],
    [78, -203, 112, 35, 48, -0.21],
    [198, 97, 105, 37, 34, 1.03],
    [-3, 173, 154, 53, 45, 0.09],
    [-92, 114, 65, 21, 29, -0.23, true],
    [30, 128, 81, 35, 42, 0.07, true],
    [99, 109, 61, 26, 35, -0.23, true],
    [-34, 107, 58, 26, 34, 0.1, true],
    [-124, -62, 49, 14, 21, 0.23],
    [136, -60, 50, 14, 18, -0.18],
    [71, -119, 40, 13, 20, -0.23],
    [-59, -94, 40, 12, 15, 0.14],
  ])
    hill(...args);
}
