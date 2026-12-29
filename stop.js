import {
  T,
  scene,
  group,
  seed,
  mat,
  metal,
  concrete,
  cream,
  wood,
  navy,
  milk,
  green,
  yellow,
  flat,
  steel,
  iron,
  deep,
  rod,
  box,
  cyl,
  ball,
  arc,
  ring,
  print,
  letters,
  label,
  bake,
  on,
  PI,
  TAU,
} from './studio.js';
import { prints } from './journey.js';
const r = seed(3948);
export function dial(c, w, h) {
  const a = w / 2;
  c.translate(a, a);
  function dot(x, y, d, col) {
    c.fillStyle = col;
    c.beginPath();
    c.arc(x, y, d, 0, TAU);
    c.fill();
  }
  dot(0, 0, a, '#eee2c1');
  dot(0, 0, a * 0.967, '#fff8e5');
  for (let i = 0; i < 60; i++) {
    c.rotate(TAU / 60);
    c.fillStyle = '#224149';
    c.fillRect(i % 5 ? -2 : -5, -a * 0.926, i % 5 ? 4 : 10, i % 5 ? 14 : 30);
  }
  for (let i = 1; i <= 12; i++)
    letters(c, i + '', 0.69 * a * Math.sin((PI * i) / 6), -0.69 * a * Math.cos((PI * i) / 6), 39, '#1c3540', 600);
  letters(c, '汐 凪 電 鉄', 0, 91, 18, '#497578');
  dot(0, 0, 15, '#27424c');
}
export function drinks(p) {
  // Coin return, backlit rows, labels and retrieval flap all face the track.
  for (let f of [-1, 1]) {
    box(p, iron, 0.49 * f, 0.029, 0, 0.125, 0.058, 0.733);
    box(p, 0x89372e, 0.628 * f, 1.429, 0.432, 0.023, 1.308, 0.063);
  }
  box(p, 0xc73927, 0, 2.162, 0, 1.378, 0.055, 0.945, 0.022, metal);
  for (let j = 0; j < 3; j++) {
    box(p, 0x35505a, 0, 1.513 - j * 0.266, 0.478, 1.148, 0.061, 0.037);
    for (let k = 0; k < 9; k++) {
      let x = (k - 4) * 0.121,
        y = 1.645 - j * 0.266;
      const shade = ['#e0f1e0', '#f6be66', '#a8d7bc', '#ffebd1'][(k + j * 2) % 4];
      label(
        p,
        ['ラムネ', 'みかん', 'お茶', '珈琲'][(k + j * 2) % 4],
        x,
        y,
        0.532,
        0.071,
        0.044,
        0,
        '#214344',
        shade,
        0.64,
      );
      label(p, k % 3 ? '¥120' : '¥150', x, y - 0.128, 0.499, 0.082, 0.034, 0, '#194057', '#fff2cf', 0.81);
      box(p, j === 1 && k === 6 ? 0xff804a : 0x83d4c8, x, y - 0.157, 0.508, 0.062, 0.012, 0.007, 0, flat);
    }
  }
  box(p, 0x172e3d, 0.391, 0.763, 0.46, 0.26, 0.093, 0.023);
  label(p, '¥  0', 0.391, 0.767, 0.475, 0.22, 0.065, 0, '#ffc36c', '#172e30', 0.87);
  cyl(p, steel, 0.445, 0.619, 0.492, 0.053, 0.051, 20, metal).rotation.x = PI / 2;
  box(p, navy, 0.445, 0.62, 0.52, 0.01, 0.081, 0.01);
  box(p, 0xeb9329, 0.307, 0.6, 0.497, 0.098, 0.038, 0.056, 0.012);
  label(p, 'つめた〜い', -0.23, 0.561, 0.458, 0.36, 0.08, 0, '#ffe2a2', '#962e22');
  box(p, 0x54626a, 0, 0.253, 0.446, 0.778, 0.172, 0.017, 0.008);
  box(p, 0x27383f, 0, 0.191, 0.461, 0.729, 0.047, 0.016);
  label(p, '▼   取 出 口   ▼', 0, 0.282, 0.458, 0.356, 0.049, 0, '#eed99a', '#526169');
  for (let j = 0; j < 12; j++) box(p, 0x4f3035, -0.484 + 0.086 * j, 0.102, 0.43, 0.052, 0.026, 0.017);
}
function daily(c, w, h) {
  c.fillStyle = '#f5e9d1';
  c.fillRect(0, 0, w, h);
  letters(c, '汐 凪 日 報', w * 0.5, h * 0.115, w * 0.138, '#263749', 800);
  c.fillStyle = '#2e4546';
  c.fillRect(16, h * 0.2, w - 32, 4);
  letters(c, '潮待桜、まもなく満開', w * 0.5, h * 0.271, w * 0.075, '#293645');
  c.fillStyle = '#59879a';
  c.fillRect(w * 0.06, h * 0.34, w * 0.53, h * 0.226);
  for (let i = 0; i < 60; i++) {
    c.fillStyle = i % 2 ? '#ecc3b5' : '#bc8195';
    c.beginPath();
    c.arc(w * r(0.11, 0.54), h * r(0.374, 0.51), r(6, 26), 0, TAU);
    c.fill();
  }
  for (let i = 0; i < 19; i++)
    for (let j = i < 12 ? 15 : 0; j < 24; j++) {
      c.fillStyle = '#47505a';
      c.fillRect(0.06 * w + i * w * 0.048, h * (0.343 + j * 0.026), r(4, 11), r(4, 12));
    }
}
export function stationLife(g) {
  // Numbered columns and overhead conduit.
  for (const [x, side] of [
    [-11.9, 1],
    [-2.6, 1],
    [2.76, -1],
    [7.02, 1],
  ]) {
    let q = group(g, x + 0.122 * side, 2.69, 2.834, (side * PI) / 2);
    box(q, deep, 0, 0, 0, 0.188, 0.889, 0.024, 0.008);
    label(q, '07', 0, 0.318, 0.016, 0.165, 0.196, 0, '#fff4cd', '#086154', 0.76);
    for (let j = 0; j < 4; j++)
      label(q, 'しおまち'[j], 0, 0.14 - 0.151 * j, 0.016, 0.162, 0.16, 0, '#103f43', '#fff3d6', 0.79);
  }
  for (let x of [-7.45, 2.76]) {
    for (let f of [-1, 1]) {
      let q = group(g, x + 0.131 * f, 2.609, 5.91, (PI / 2) * f);
      label(q, '非常停止', 0, 0.322, 0.004, 0.172, 0.066, 0, '#fff0c4', '#af3c30');
      label(q, '禁煙', 0, 0.18, 0.004, 0.172, 0.145, 0, '#a13831', '#fff2dd');
    }
  }
  for (let z of [3.58, 3.68]) {
    rod(g, iron, [-12.69, 4.49, z], [12.686, 4.49, z], 0.022, metal);
    for (let x = -12.5; x < 12.7; x += 1.69) box(g, 0x91724f, x, 4.476, z, 0.056, 0.047, 0.095);
  }
  for (const x of [-11.9, 2.76]) {
    arc(
      g,
      iron,
      [
        [x + 0.16, 1.126, 5.931],
        [x + 0.16, 4.254, 5.931],
        [x + 0.16, 4.446, 5.772],
        [x + 0.16, 4.454, 3.65],
      ],
      0.023,
      metal,
      22,
    );
    for (let y of [1.572, 2.856, 3.577]) box(g, green, x + 0.142, y, 5.923, 0.101, 0.033, 0.071);
  }
  // A board of small travel prints, behind the west bench.
  const b = group(g, -8.956, 1.05, 6.917, PI);
  for (let f of [-1, 1]) cyl(b, green, f * 1.03, 1.306, 0, 0.045, 2.62);
  box(b, 0x795342, 0, 1.89, 0, 2.47, 1.344, 0.147, 0.022, wood);
  box(b, deep, 0, 2.572, 0, 2.642, 0.074, 0.422, 0.016, metal);
  for (let j = 0; j < 3; j++) {
    let idx = [1, 0, 2][j],
      x = (j - 1) * 0.769;
    print(b, x, 1.885, 0.079, 0.727, 1.146, 0, prints[idx], 'print' + idx, 336);
    for (let f of [-1, 1]) box(b, 0x95725a, x + 0.376 * f, 1.875, 0.086, 0.029, 1.287, 0.024);
  }
  const paper = group(g, 8.203, 1.552, 5.503, -0.432);
  box(paper, 0xeee0cd, 0, -0.006, 0, 0.285, 0.018, 0.366);
  print(paper, 0, 0.005, 0, 0.284, 0.369, 0, daily, 'daily', 384).rotation.x = -PI / 2;
  const thermos = group(g, 8.598, 1.546, 5.524);
  cyl(thermos, 0x965536, 0, 0.126, 0, 0.045, 0.251, 16, metal);
  cyl(thermos, steel, 0, 0.223, 0, 0.047, 0.015, 16);
  cyl(thermos, 0xffd495, 0, 0.252, 0, 0.047, 0.05, 16);
  for (let j = 0; j < 8; j++) cyl(thermos, 0x5f4033, 0, 0.042 + j * 0.018, 0, 0.046, 0.004, 14);
  // Single bell in the breeze under the eaves, with a paper stream below it.
  const hanger = group(scene, 11.154, 4.296, 6.724);
  rod(hanger, 0x755440, [0, 0, 0], [0, -0.68, 0], 0.004);
  cyl(hanger, 0x407468, 0, -0.753, 0, 0.041, 0.117, 16, metal, 0.092);
  ring(hanger, 0xc08a45, 0, -0.809, 0, 0.092, 0.008).rotation.x = PI / 2;
  ball(hanger, 0xb09143, 0, -0.82, 0, 0.026);
  bake(hanger, false, false);
  const wish = group(scene, 11.154, 3.48, 6.724);
  rod(wish, iron, [0, 0, 0], [0, -0.234, 0], 0.0033);
  box(wish, 0x88d8ce, 0, -0.42, 0, 0.102, 0.379, 0.003);
  for (let k = 0; k < 3; k++)
    label(wish, '涼風祭'[k], 0, -0.32 - 0.099 * k, 0.002, 0.086, 0.097, 0, '#14535c', '#ece6bd', 0.78);
  bake(wish, false, false);
  on(({ t }) => {
    wish.rotation.z = 0.12 + 0.14 * Math.sin(2.93 * t) + 0.051 * Math.sin(t * 5.116);
    wish.rotation.y = -1.21 + 0.871 * Math.sin(t * 1.47);
    wish.rotation.x = 0.23 * Math.cos(t * 2.68);
  });
}
export function crossing(g) {
  // Tactile line at the turn and individually jointed slabs leading to the town.
  for (let j = 0; j < 9; j++) {
    const z = 2.51 + j * 0.548;
    box(g, 0xde9c30, -0.25, 1.057, z, 0.309, 0.012, 0.533);
    for (let i = -1; i <= 1; i++) box(g, 0xffc349, -0.25 + i * 0.086, 1.069, z, 0.039, 0.011, 0.48);
  }
  for (let i = 0; i < 48; i++) {
    const z = 8 + i * 1.5;
    box(g, 0x496772, 0, 1.051, z - 0.746, 3.458, 0.006, 0.019);
    for (const f of [-1, 1]) {
      box(g, 0xc5c5ae, 1.634 * f, 1.08, z, 0.18, 0.063, 1.476, 0.009, concrete);
      box(g, 0x52696c, 1.773 * f, 1.117, z, 0.158, 0.048, 0.153);
      if (i % 4 === 0) {
        box(g, 0x203c45, 1.767 * f, 1.713, z, 0.131, 0.54, 0.132, 0.009);
        box(g, 0x96ada6, 1.767 * f, 2.046, z, 0.162, 0.029, 0.164, 0.012, metal);
        box(g, 0xffe1ad, 1.7 * f, 1.746, z, 0.026, 0.246, 0.082, 0, flat);
        for (let k = -1; k <= 1; k++) box(g, 0x3c5863, 1.674 * f, 1.751 + 0.049 * k, z, 0.035, 0.009, 0.083);
      }
    }
  }
  for (let f of [-1, 1]) {
    box(g, 0xedd8ac, 1.476 * f, 1.053, 43, 0.047, 0.005, 71);
    for (let i = 0; i < 7; i++) {
      const z = 10 + i * 10.5;
      box(g, iron, 1.25 * f, 1.054, z, 0.221, 0.006, 0.394);
      for (let j = 0; j < 7; j++) box(g, navy, 1.25 * f, 1.059, z - 0.146 + j * 0.046, 0.177, 0.003, 0.023);
    }
  }
}
