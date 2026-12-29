import { headlands } from './headlands.js';
import { finishForest } from './grove.js';
import { settlement } from './village.js';
import {
  T,
  V,
  PI,
  TAU,
  sin,
  cos,
  abs,
  min,
  max,
  floor,
  R,
  pick,
  scene,
  time,
  on,
  mat,
  metal,
  concrete,
  wood,
  glaze,
  flat,
  navy,
  deep,
  green,
  cream,
  milk,
  red,
  yellow,
  steel,
  iron,
  group,
  obj,
  box,
  ball,
  cyl,
  rod,
  arc,
  ring,
  panel,
  canvas,
  letters,
  print,
  label,
  bake,
} from './studio.js';

const terrain = group(scene);
function sail(x, z, size, v) {
  let p = group(scene),
    g = group(p);
  g.scale.setScalar(size);
  box(g, milk, 0, 0.401, 0, 4.982, 0.672, 1.6, 0.283);
  box(g, navy, 0, 0.241, 0, 5.039, 0.168, 1.602, 0.077);
  box(g, milk, 0.462, 0.856, 0, 1.472, 0.479, 1.21, 0.16);
  rod(g, navy, [0.35, 0.671, 0], [0.35, 6.291, 0], 0.039);
  function canvasPanel(arr, col) {
    let geom = new T.BufferGeometry();
    geom.setAttribute('position', new T.Float32BufferAttribute(arr, 3));
    geom.computeVertexNormals();
    obj(g, geom, col, 0, 0, 0, flat);
  }
  canvasPanel([0.259, 6.189, 0, 0.243, 1.316, 0, -2.253, 1.38, 0], 0xfff6df);
  canvasPanel([0.47, 5.516, 0, 0.49, 1.287, 0, 2.355, 1.112, 0], 0xf5e8d3);
  canvasPanel([0.294, 6.317, 0, 0.294, 5.78, 0, -0.84, 6.03, 0], 0xe34b37);
  g.rotation.y = 0.33;
  bake(g, false);
  on(({ t }) => {
    p.position.set(x + (t - 20.6) * v, sin(1.057 * t + x) * 0.054, z);
    p.rotation.z = sin(t * 1.183 + z) * 0.03;
  });
}
export function hills() {
  headlands();
  settlement(terrain);
  // Light lattice footbridge to the hillside, and a white harbour beacon.
  const beacon = group(terrain, -62, 0, 66);
  cyl(beacon, cream, 0, 5.34, 0, 1.077, 10.72, 16, mat, 1.89);
  for (let y of [6.86, 10.813, 12.491]) cyl(beacon, red, 0, y, 0, y > 9 ? 1.439 : 1.397, 0.841);
  cyl(beacon, navy, 0, 11.738, 0, 0.97, 1.09);
  finishForest();
  bake(terrain, false);
  sail(6.04, -50, 1.01, 0.265);
  sail(-38.31, -67, 0.86, 0.141);
  sail(-62, -12, 0.676, 0.174);
  sail(99, 10, 1.23, -0.22);
}
