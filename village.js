import {
  T,
  PI,
  TAU,
  seed,
  group,
  scene,
  box,
  rod,
  cyl,
  ball,
  arc,
  mat,
  ink,
  steel,
  cream,
  navy,
  iron,
  deep,
  concrete,
  wood,
  flat,
  label,
  obj,
} from './studio.js';
import { treetop, seafront } from './grove.js';
import { hillside } from './headlands.js';
const rand = seed(89639),
  one = (arr) => arr[Math.floor(rand(0, arr.length))],
  eave = 0x443e47,
  plank = 0x805b48;
const coast = (x) => 79 + 12 * Math.sin(0.054 * x),
  fall = (x) => 0.648 * Math.cos(0.054 * x);
const slate = [0x435668, 0x38485c, 0x385367, 0x697a82, 0x904841, 0x4a5d62, 0x565071];
const stucco = [0xe7cdab, 0xffefd9, 0xc1b9a3, 0xf4dcb4, 0xa4beba, 0xdc9d75, 0xfff0ca, 0x93adb6];
const roofInk = ink('tile'),
  wall = ink('plaster');
function roof(p, w, d, h, pitch, col, turned = false) {
  const a = group(p, 0, h, 0, turned ? PI * 0.5 : 0);
  if (turned) [w, d] = [d, w];
  const height = pitch * d * 0.5,
    ang = Math.atan(pitch);
  for (let f of [-1, 1]) {
    const r = group(a, 0, height * 0.5, d * 0.25 * f);
    r.rotation.x = f * ang;
    box(r, col, 0, 0, 0, w + 0.92, 0.158, (d * 0.5 + 0.51) / Math.cos(ang), 0, roofInk);
    box(r, eave, 0, -0.057, (f * (d * 0.25 + 0.47)) / Math.cos(ang), w + 0.94, 0.184, 0.122);
    box(r, 0x91a099, 0, 0.039, (f * (d * 0.25 + 0.47)) / Math.cos(ang), w + 0.94, 0.041, 0.127);
    for (let k of [-1, 1])
      box(r, eave, (w * 0.5 + 0.365) * k, -0.06, 0, 0.136, 0.172, (d * 0.5 + 0.52) / Math.cos(ang));
    // Gable infill with a small louvred opening on each end.
    const end = group(a, w * 0.5 * f, 0, 0, PI * 0.5 * f);
    const triangle = new T.BufferGeometry();
    triangle.setAttribute('position', new T.Float32BufferAttribute([-d * 0.5, 0, 0, d * 0.5, 0, 0, 0, height, 0], 3));
    triangle.computeVertexNormals();
    obj(end, triangle, 0xe5c9a4, 0, 0, 0, wall);
    box(end, eave, 0, -0.043, 0.036, d + 0.13, 0.129, 0.091);
    box(end, navy, 0, height * 0.37, 0.051, 0.642, 0.28, 0.072);
  }
  box(a, col, 0, height + 0.06, 0, w + 1, 0.179, 0.262);
}
function pane(p, x, y, w, h, trim, div, awn) {
  const window = group(p, x, y, -0.047);
  box(window, one([0x254357, 0x427186, 0x254455, 0x557586, 0x325061]), 0, 0, 0, w, h, 0.105);
  for (let j = 0; j <= div; j++) box(window, trim, (j / div - 0.5) * w, 0, -0.082, 0.069, h + 0.107, 0.08);
  for (let f of [-1, 1]) box(window, trim, 0, h * 0.5 * f, -0.085, w + 0.12, 0.082, 0.07);
  if (rand() < 0.53) box(window, trim, 0, h * 0.245, -0.078, w, 0.044, 0.066);
  if (rand() < 0.58) box(window, 0xf8e8c8, -w * 0.354, 0, -0.059, w * 0.249, h - 0.042, 0.011);
  if (awn) box(window, awn, 0, h / 2 + 0.138, -0.23, w + 0.48, 0.105, 0.616).rotation.x = -0.146;
}
function balcony(a, w, y) {
  box(a, 0xded0b6, 0, y, -0.511, w, 0.165, 1.029);
  box(a, 0x3b5461, 0, y + 0.93, -1.015, w, 0.075, 0.067);
  for (let k = 0; k <= 12; k++) box(a, iron, w * (k / 12 - 0.5), y + 0.51, -1, 0.045, 0.81, 0.045);
  if (rand() < 0.56)
    for (let j = -1; j <= 1; j++)
      box(a, one([0xffeddf, 0x98c3c4, 0xffbb95]), j * 0.84, y + 0.603, -1.073, 0.695, 0.718, 0.06);
}
// Each plot specifies its silhouette and street-facing use. Heights are
// sampled from the terrain below the rear courtyards, including on a slope.
function house(g, x, z, y, w, d, levels, style, yaw, shop = '') {
  if (y > 2) {
    y = Math.max(1.158, Math.min(y - 0.24, Math.max(1, hillside(x, z - d * 0.54)) + 1.53));
    const slope = seed(Math.round(1778 * x + 63831));
    for (let i = 0; i < 12; i++) {
      const X = x + slope(-w * 0.691, w * 0.691),
        Z = z - d * 0.67 + slope(-1.128, 0.617);
      if (Math.abs(X) < 3.2) continue;
      const size = slope(0.93, 2.73);
      const H = Math.max(1, hillside(X, Z));
      treetop(X, Math.min(y - 0.48, H + 0.366) + size * 0.132, Z, size * 1.83, size * 1.38);
      if (H < y - 1.41) treetop(X, y - 1.013, Z + 0.497, size * 1.625, size * 1.038);
    }
  }
  let p = group(g, x, y, z, yaw),
    h = levels * 2.694 + 0.102,
    half = d * 0.5,
    dark = style === 'store' || style === 'inn',
    white = style === 'hotel';
  const stu = white ? 0xfff9e1 : dark ? one([0xd1a479, 0xf0d4ae, 0xecc3a2]) : one(stucco);
  const trim = dark ? 0x593d35 : one([0xffefcf, 0xe5cec1, 0x745750, 0x4d5b61]);
  const tile = dark ? 0x444d59 : one(slate);
  box(p, 0x7b8178, 0, -y / 2 - 0.008, 0, w + 0.63, y + 0.222, d + 0.583, 0, concrete);
  box(p, stu, 0, h / 2, 0, w, h, d, 0, wall);
  if (white || style === 'flat') {
    box(p, 0xd1d5c9, 0, h + 0.145, 0, w + 0.372, 0.315, d + 0.311);
    box(p, 0x9eac9d, -w * 0.21, h + 0.841, 0.52, 1.92, 1.28, 2.46);
    for (let k of [-1, 1]) box(p, 0x668698, k * (w * 0.5 + 0.01), h * 0.514, 0, 0.194, h + 0.41, 0.337);
  } else roof(p, w, d, h, style === 'gable' ? 0.44 : rand(0.31, 0.49), tile, style === 'gable' || style === 'store');
  let front = group(p, 0, 0, -half, 0);
  if (dark) {
    for (let k = 0; k < 13; k++) box(front, plank, w * (k / 12 - 0.5), 1.24, -0.054, 0.1, 2.48, 0.12);
    for (let k of [-1, 1]) box(front, 0x534039, k * w * 0.48, h * 0.5, -0.084, 0.21, h, 0.157);
  }
  for (let l = 0; l < levels; l++) {
    const y = l * 2.694 + 1.366;
    if (l === 0 && shop) {
      for (let j of [-1, 1]) {
        let X = j * w * 0.409;
        box(front, 0x634036, X, 0.943, -0.805, 0.143, 1.952, 0.153);
        box(front, 0xa65b3a, X, 0.168, -1.284, 0.488, 0.311, 0.483);
        for (let b = -1; b <= 1; b++) ball(front, 0x397351, X + 0.11 * b, 0.377, -1.29, 0.143, 0.21, 0.173);
        if (j === -1) {
          const lantern = group(front, X + 0.306, 1.421, -0.976);
          cyl(lantern, 0xdb5537, 0, 0, 0, 0.157, 0.576, 12);
          for (let t of [-0.293, 0.293]) cyl(lantern, navy, 0, t, 0, 0.148, 0.069, 10);
          for (let t = 0; t < 7; t++) cyl(lantern, 0xbd4432, 0, -0.201 + t * 0.067, 0, 0.161, 0.012, 12);
          cyl(lantern, iron, 0, 0.514, 0, 0.016, 0.491);
        }
      }
      box(front, plank, 0, 0.278, -0.168, w * 0.774, 0.538, 0.083);
      for (let j = -5; j <= 5; j++) box(front, 0x795539, w * 0.068 * j, 0.273, -0.225, 0.038, 0.497, 0.057);
      box(front, 0xa76c42, 0, 1.192, -0.213, w * 0.761, 0.058, 0.216);
      label(front, '営 業 中', 0, 1.455, -0.203, 0.489, 0.21, PI, '#fff4cc', '#663a32', 0.82);
      pane(front, 0, 1.197, w * 0.742, 2.263, trim, 5);
      const col = style === 'store' ? 0x206d6c : one([0xb14632, 0x267565, 0x476385]);
      box(front, col, 0, 2.576, -0.585, w + 0.11, 0.135, 1.33).rotation.x = -0.27;
      for (let j = 0; j < 7; j++) box(front, col, ((j - 3) * w) / 7.1, 2.09, -1.184, w / 7.51, 0.613, 0.04);
      label(front, shop, 0, 2.12, -1.219, w * 0.644, 0.529, PI, '#ffeac1', null, 0.8);
      if (levels > 1) {
        box(front, eave, w * 0.388, 3.331, -0.48, 0.686, 2.812, 0.15);
        for (let i = 0; i < Math.min(4, shop.length); i++)
          label(front, shop[i], w * 0.388, 4.309 - i * 0.639, -0.568, 0.623, 0.654, PI, '#fff2c4', '#a14730', 0.82);
      }
    } else {
      let n = white ? Math.max(3, Math.floor(w / 2)) : style === 'inn' ? 1 : style === 'store' ? 1 : w > 6.1 ? 3 : 2;
      if (style === 'gable' && l === 0) n = 1;
      for (let i = 0; i < n; i++) {
        const broad = n === 1;
        pane(
          front,
          ((i + 0.5) / n - 0.5) * w,
          y,
          (w / n) * (broad ? 0.761 : rand(0.522, 0.73)),
          broad ? 1.45 : rand(1.13, 1.64),
          trim,
          broad ? 5 : rand() < 0.755 ? 2 : 1,
          !white && !dark && rand() < 0.35 ? tile : null,
        );
      }
      if (l > 0 && (white || style === 'inn' || rand() < 0.277)) balcony(front, w * 0.93, y - 1.128);
      else if (dark) box(front, tile, 0, y - 0.919, -0.316, w + 0.28, 0.141, 0.821).rotation.x = -0.17;
    }
    for (const k of [-1, 1]) {
      const end = group(p, k * w * 0.5, 0, 0, (-k * PI) / 2);
      if (rand() < 0.78) pane(end, 0, y, d * 0.446, 1.122, trim, 3);
    }
  }
  box(front, 0x615450, 0, h - 0.142, -0.032, w + 0.03, 0.194, 0.13);
  if (rand() < 0.51) {
    let x = w * 0.292;
    box(p, iron, x, h + 1.89, 0, 0.052, 3.871, 0.052);
    for (let j = 0; j < 4; j++) box(p, iron, x, h + 3.646 - j * 0.241, 0, 1.558 - 0.21 * j, 0.046, 0.058);
  }
  if (rand() < 0.47) box(front, 0x9eaa9e, -w * 0.482, h * 0.492, -0.136, 0.086, h, 0.098);
}
const trunk = 0x514344;
function copse(g, x, y, z, h, type) {
  if (Math.abs(x) < 10.5 && z < 90) x = Math.sign(x) * 13.8;
  if (Math.abs(x) < 4.71 && z < 104) x = Math.sign(x) * 5.261;
  const s = h * 0.57,
    lean = rand(-0.24, 0.24);
  if (type === 1) {
    cyl(g, trunk, x, y + h * 0.254, z, h * 0.021, h * 0.52, 6);
    treetop(x, y + h * 0.538, z, h * rand(0.271, 0.399), h * 1.046, false, true);
    return;
  }
  if (type === 2) {
    const root = [x, y, z],
      fork = [x + lean * h, y + 0.557 * h, z];
    rod(g, trunk, root, fork, h * 0.046, mat, 6);
    for (let j = 0; j < 6; j++) {
      const angle = j * 2.4,
        d = rand(0.13, 0.45) * h;
      const tip = [fork[0] + Math.sin(angle) * d, y + (0.61 + j * 0.073) * h, z + Math.cos(angle) * d * 0.678];
      rod(g, trunk, fork, tip, h * 0.024, mat, 5);
      treetop(...tip, h * rand(0.588, 0.896), h * rand(0.292, 0.438));
    }
    return;
  }
  cyl(g, trunk, x, y + 0.272 * h, z, h * 0.031, 0.538 * h, 6);
  for (let j = 0; j < 3; j++)
    treetop(
      x + Math.cos(j * 2.1) * s * 0.479,
      y + (0.574 + 0.112 * j) * h,
      z + Math.sin(j * 2.1) * s * 0.325,
      s * 1.4,
      s * rand(0.81, 1.36),
    );
}
export function settlement(g) {
  for (let i = 0; i < 35; i++) {
    const x = -122 + 7.7 * i,
      z = coast(x);
    seafront(g, x, z, i);
    for (let j = 0; j < 6; j++) {
      const t = x + (j * 7.7) / 6,
        v = coast(t);
      box(g, 0x8e8e7b, t, 0.207, v + 22, 1.286, 1.711, 44, 0, concrete);
      box(g, 0xb1ae9c, t, 1.005, v, 1.371, 0.149, 0.777).rotation.y = -Math.atan(fall(t));
      if (j % 2 === 0) box(g, 0x596765, t, 0.414, v - 0.205, 1.328, 0.611, 0.319).rotation.y = -Math.atan(fall(t));
    }
    if (Math.abs(x) > 8) {
      const n = rand() < 0.42 ? 1 : rand() < 0.405 ? 5 : 0;
      for (let q = 0; q < n; q++) {
        let X = x + rand(-3.2, 3.2);
        copse(g, X, 1, coast(X) + rand(1.06, 4.32), rand(1.52, 4.65) * (q === 0 ? 1.629 : 1), q === 0 ? 2 : 0);
      }
    }
  }
  // The footbridge opens onto a stair street. The shore curves round it.
  const lots = [
    [-115, 9, 1, 'gable'],
    [-95, 7, 2, 'inn'],
    [-78, 7, 1, 'store', '網元'],
    [-69, 5, 1, 'gable'],
    [-48, 13, 3, 'hotel'],
    [-37, 5, 2, 'gable'],
    [-27, 8, 1, 'flat'],
    [-17, 6, 2, 'store', '魚市場'],
    [-8, 5, 2, 'gable', '喫茶凪'],
    [8, 7, 2, 'inn', '潮待旅館'],
    [18, 5, 1, 'store'],
    [35, 10, 2, 'flat'],
    [44, 6, 2, 'gable'],
    [54, 8, 1, 'store', '港食堂'],
    [76, 6, 2, 'gable'],
    [86, 11, 3, 'hotel'],
    [110, 8, 2, 'inn'],
    [119, 6, 1, 'gable'],
    [135, 6, 2, 'store'],
  ];
  for (const [x, w, l, s, name] of lots) {
    house(g, x, coast(x) + rand(7.1, 9.05), 1.12, w, rand(4.55, 6.77), l, s, -Math.atan(fall(x)) * 0.9, name);
  }
  for (let x = -112; x < 137; ) {
    x += rand(8.9, 17.441);
    if (Math.abs(x) < 5 || rand() < 0.19) continue;
    const z = coast(x) + rand(15.07, 20.17),
      y = Math.max(hillside(x, z) + 0.51, rand(2.013, 4.673));
    house(
      g,
      x,
      z,
      y,
      rand(5.04, 7.02),
      rand(4.599, 6.036),
      rand() < 0.48 ? 2 : 1,
      one(['gable', 'tile', 'flat', 'store']),
      rand(-0.394, 0.41),
    );
    copse(g, x - 4.7, Math.max(1, hillside(x - 4.7, z)), z, rand(4.7, 10.3), 1);
  }
  for (let j = 0; j < 27; j++) {
    const x = -113 + j * 9.13 + rand(-1, 1),
      z = coast(x) + rand(29, 43);
    const y = hillside(x, z);
    if (y > 2.3 && y < 24 && rand() < 0.8)
      house(
        g,
        x,
        z,
        y + 0.35,
        rand(4.8, 7.13),
        4.6,
        rand() < 0.29 ? 2 : 1,
        one(['tile', 'gable', 'flat']),
        rand(-0.53, 0.536),
      );
  }
  for (const x of [-100, -84, -56, -20, -4, 23, 59, 68, 96, 125])
    for (let j = 0; j < 6; j++) {
      const X = x + rand(-3, 3),
        z = coast(X) + rand(6, 16);
      copse(g, X, Math.max(1, hillside(X, z)), z, rand(4.12, 9.69), j % 3 === 2 ? 2 : 1);
    }
  for (const [x, z] of [
    [-59, 93],
    [-40, 109],
    [-25, 86],
    [13, 99],
    [42, 118],
    [85, 84],
  ]) {
    const y = Math.max(1, hillside(x, z));
    rod(g, trunk, [x, y, z], [x - 0.69, y + 2.18, z], 0.19);
    for (let i = 0; i < 9; i++) {
      const a = i * 2.39,
        d = rand(0.87, 3.058),
        X = x + d * Math.cos(a),
        Y = y + rand(3, 5.21) - 0.43 * d;
      treetop(X, Y, z + d * Math.sin(a), rand(2.35, 3.78), rand(1.7, 2.86), 'spring');
      rod(g, trunk, [x - 0.69, y + 2.18, z], [X, Y, z + d * Math.sin(a)], 0.079);
    }
  }
  box(g, 0xa9a699, 0, 1.085, 81.908, 4.152, 0.078, 8.72, 0, concrete);
  for (let f of [-1, 1])
    for (let i = 0; i < 9; i++) {
      let x = f * 2.436,
        z = 85.418 + i * 1.723,
        y = 1.129 + i * 0.706;
      cyl(g, 0x465760, x, y + 0.432, z, 0.039, 0.91);
      if (i % 4 === 0) {
        box(g, navy, x, y + 1.184, z, 0.152, 2.334, 0.161);
        box(g, 0xffdc9e, x, y + 2.233, z, 0.451, 0.597, 0.411);
        box(g, navy, x, y + 2.56, z, 0.583, 0.086, 0.582);
      }
    }
  for (let j = 0; j < 34; j++) {
    const z = 86 + j * 0.427,
      h = 1.04 + j * 0.181;
    box(g, 0x716f6b, 0, h * 0.5, z, 4.43, h, 0.44);
    box(g, 0xcdc3a1, 0, h + 0.009, z - 0.216, 4.28, 0.041, 0.127);
    for (let f of [-1, 1]) box(g, 0x746d63, 2.152 * f, h * 0.5 + 0.163, z, 0.218, h + 0.371, 0.45);
  }
  for (let x of [-2.144, 2.144]) rod(g, iron, [x, 1.971, 86], [x, 7.97, 100], 0.06);
}
