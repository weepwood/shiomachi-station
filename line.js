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

export function track() {
  const road = group(scene);
  box(road, 0x89d8bb, 0, -1.16, 0, 1090, 0.32, 3.66);
  for (let k of [-1, 1]) {
    box(road, 0xb8cdaa, 0, -2.2, 4.4 * k, 1050, 0.1, 5.73).rotation.x = k * 0.359;
  }
  for (let j = 0; j < 590; j++)
    ball(
      road,
      pick([0x496b6f, 0x778f88, 0xa9b298]),
      R(-35, 35),
      R(-1.057, -0.97),
      R(-1.65, 1.65),
      R(0.078, 0.18),
      0.081,
      0.094,
    );
  for (let i = -135; i <= 135; i++) {
    const x = i * 0.65;
    box(road, i % 3 ? 0x655140 : 0x514835, x, -0.202, 0, 0.218, 0.175, 2.26, 0, wood);
    for (let k of [-1, 1]) {
      box(road, iron, x, -0.095, 0.56 * k, 0.195, 0.034, 0.36);
      if (abs(i) < 70)
        for (let z of [0.427, 0.692]) {
          cyl(road, 0x84553c, x, -0.052, z * k, 0.032, 0.06, 6);
          box(road, iron, x, -0.049, (z + 0.56) * 0.5 * k, 0.066, 0.025, 0.14);
        }
    }
  }
  bake(road, false, false);
  road.traverse((o) => o.layers.enable(2));
  const g = group(scene);
  for (let s of [-1, 1]) {
    box(g, 0x794434, 0, -0.018, s * 0.56, 890, 0.139, 0.032);
    box(g, iron, 0, -0.072, s * 0.56, 890, 0.025, 0.147);
    box(g, 0x717070, 0, 0.044, s * 0.56, 890, 0.044, 0.069, 0, metal);
    box(g, 0xdadfd4, 0, 0.067, s * 0.56, 890, 0.006, 0.055, 0, metal);
  }
  for (let i = -12; i <= 12; i++) {
    let x = 1.43 + 29 * i,
      z = 4.68;
    if (i === 1) {
      z = 8.8;
    }
    if (i === 0 || i === 1) continue;
    cyl(g, 0x485968, x, 0.37, z, 0.206, 1.1);
    cyl(g, 0x8c9190, x, 3.32, z, 0.105, 6.15, 14, metal, 0.153);
    rod(g, iron, [x, 5.95, z], [x, 5.95, -0.53], 0.046);
    rod(g, iron, [x, 4.49, z], [x, 5.95, 0.77], 0.044);
    for (let y of [0.8, 1.03, 4.52, 5.94, 6.26]) cyl(g, navy, x, y, z, 0.166, 0.09);
    for (let j = 0; j < 6; j++) cyl(g, cream, x, 5.6 + j * 0.054, 0, 0.067, 0.023);
    cyl(g, iron, x, 5.47, 0, 0.027, 0.37);
  }
  // Very distant ties continue past the visible end of the shallow survey.
  const ties = group(scene);
  for (let i = -415; i <= 415; i++) {
    if (abs(i) <= 135) continue;
    box(ties, 0x4b504b, i * 0.65, -0.202, 0, 0.216, 0.175, 2.26);
  }
  bake(ties, false, false);
  for (let i = -12; i < 12; i++) {
    let x = 1.43 + 29 * i;
    rod(g, 0x292f41, [x, 5.29, 0], [x + 29, 5.29, 0], 0.014);
    arc(
      g,
      iron,
      [
        [x, 6.16, 0],
        [x + 14.5, 5.69, 0],
        [x + 29, 6.16, 0],
      ],
      0.011,
      mat,
      18,
    );
    for (let k = 1; k < 6; k++)
      rod(g, iron, [x + k * 4.835, 5.29, 0], [x + k * 4.835, 5.69 + 0.47 * ((k - 3) / 3) ** 2, 0], 0.008);
  }
  for (let x of [1.43, 30.43]) {
    let z = x < 2 ? 7.2 : 4.81;
    cyl(g, 0x557180, x, 3.4, z, 0.118, 6.75, 14, metal, 0.161);
    for (let y of [5.86, 6.21]) rod(g, iron, [x, y, z], [x, y, -0.55], 0.03);
    for (let a = -0.5; a < z - 0.43; a += 0.44) {
      rod(g, iron, [x, 5.86, a], [x, 6.21, a + 0.22], 0.015);
      rod(g, iron, [x, 6.21, a + 0.22], [x, 5.86, a + 0.44], 0.015);
    }
    cyl(g, iron, x, 5.59, 0, 0.027, 0.59);
    for (let j = 0; j < 6; j++) cyl(g, cream, x, 5.58 + j * 0.048, 0, 0.071, 0.022);
  }
  bake(g, false);
}
export function platform() {
  let g = group(scene);
  for (let x = -22; x <= 22; x += 4) {
    for (let z of [1.91, 7.03]) {
      cyl(g, 0x8ba6a0, x, -0.73, z, 0.26, 2.9, 16, concrete, 0.33);
      cyl(g, 0x697979, x, 0.23, z, 0.318, 0.072, 16, metal);
      for (let i = 0; i < 11; i++) {
        let a = R(0, TAU);
        ball(g, pick([0x546962, 0xe2d2bd]), x + 0.291 * cos(a), R(0.02, 0.18), z + 0.291 * sin(a), 0.037, 0.048, 0.041);
      }
    }
    box(g, 0x829995, x, 0.522, 4.47, 0.63, 0.447, 5.94, 0.04, concrete);
  }
  box(g, 0x879895, 0, 0.796, 4.47, 48, 0.36, 6, 0.028, concrete);
  for (let i = 0; i < 48; i++)
    for (let j = 0; j < 6; j++)
      box(g, pick([0xd5d3c6, 0xd1d2c9, 0xd7d4c6, 0xe0d9ca]), i - 23.5, 1, 1.97 + j, 0.994, 0.1, 0.994, 0, concrete);
  for (let i = 0; i < 120; i++) {
    let x = i * 0.4 - 23.8;
    box(g, 0xffc449, x, 1.058, 1.928, 0.395, 0.019, 0.37);
    for (let j = 0; j < 4; j++) box(g, 0xfcca47, x + j * 0.091 - 0.136, 1.074, 1.928, 0.047, 0.012, 0.327);
  }
  box(g, milk, 0, 1.054, 1.563, 48, 0.011, 0.085);
  for (let x of [-14, -4.6, 4.6, 14]) {
    for (let f of [-1, 1]) box(g, milk, x + 0.76 * f, 1.054, 2.49, 0.04, 0.008, 0.68);
    let a = group(g, x, 1.057, 2.41);
    a.rotation.x = -PI / 2;
    label(a, '▲  乗 車 口  ▲', 0, 0, 0, 1.12, 0.23, 0, '#ffffff', '#0b7779');
  }
  for (let k of [-1, 1])
    for (let i = 0; i < 11; i++) {
      let x = (2 + i * 2) * k;
      cyl(g, green, x, 1.56, 7.33, 0.055, 1.05);
      for (let j of [1.19, 1.54, 1.98]) rod(g, j > 1.8 ? steel : green, [x, j, 7.33], [x + 2 * k, j, 7.33], 0.034);
    }
  for (let f of [-1, 1]) {
    for (let y of [1.19, 1.54, 1.98]) rod(g, green, [f * 2, y, 7.33], [f * 1.777, y, 7.389], 0.034);
    for (let x of [f * 23.644]) {
      cyl(g, green, x, 1.56, 7.33, 0.052, 1.057);
    }
  }
  bake(g);
}
