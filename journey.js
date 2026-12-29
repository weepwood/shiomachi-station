import {
  T,
  group,
  box,
  cyl,
  rod,
  arc,
  ring,
  label,
  print,
  letters,
  PI,
  TAU,
  mat,
  metal,
  flat,
  wood,
  ink,
  seed,
  steel,
  navy,
  cream,
  iron,
  milk,
  yellow,
  red,
  glaze,
  panel,
} from './studio.js';

// Small lithographs in the two coaches and the glass-fronted station notice case.
export const prints = ['岬の灯台', '春の汐音', '夏の夕磯', '白帆航路', '山の小径', '月と波'].map(
  (name, k) => (c, w, h) => {
    const rnd = seed(218 + k),
      a = [
        ['#297fb0', '#afdaf1', '#e64b32'],
        ['#709fcb', '#ffe3cb', '#be4560'],
        ['#1b3266', '#b55a74', '#ee6a36'],
        ['#419fc5', '#e6e8b7', '#d8653c'],
        ['#49b3a7', '#ffeaad', '#c8452c'],
        ['#1e3564', '#bcb4d9', '#dfa852'],
      ][k];
    const rect = (x, y, b, d, col) => {
        c.fillStyle = col;
        c.fillRect(x, y, b, d);
      },
      dot = (x, y, r, col) => {
        c.fillStyle = col;
        c.beginPath();
        c.arc(x, y, r, 0, TAU);
        c.fill();
      };
    function shape(col, ...p) {
      c.beginPath();
      p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.closePath();
      c.fillStyle = col;
      c.fill();
    }
    rect(0, 0, w, h, '#ffefd0');
    c.save();
    c.scale(w / 400, h / 620);
    c.beginPath();
    c.rect(16, 16, 368, 453);
    c.clip();
    const sky = c.createLinearGradient(0, 0, 0, 312);
    sky.addColorStop(0, a[0]);
    sky.addColorStop(1, a[1]);
    rect(0, 0, 400, 318, sky);
    const sunX = [281, 244, 180, 113, 277, 140][k];
    dot(sunX, 138, 51, k === 5 ? '#fff9bd' : k === 2 ? '#ff9443' : '#fff3be');
    for (let i = 0; i < 37; i++) rect(rnd(-80, 400), rnd(32, 280), rnd(21, 137), rnd(0.8, 5), '#fffee955');
    for (let j = 0; j < 3; j++) {
      const path = [[0, 336]];
      for (let i = 0; i <= 40; i++)
        path.push([10 * i, 229 + j * 27 + 23 * Math.sin(i * 0.22 + k + j * 4) + rnd(-10, 9)]);
      shape(['#6e92ab', '#36667a', '#164456'][j], ...path, [400, 336]);
    }
    rect(0, 314, 400, 155, k === 2 || k === 5 ? '#203c60' : '#128a96');
    for (let i = 0; i < 125; i++) {
      const y = rnd(313, 477),
        x = rnd(-20, 405);
      rect(x, y, rnd(5, 59), rnd(1, 5), Math.abs(x - sunX) < rnd(0, 77) ? '#fff1bdad' : '#aceadd60');
    }
    if (k === 0 || k === 5) {
      shape('#1a4750', [0, 246], [68, 264], [156, 301], [202, 337], [0, 361]);
      shape('#ffefd9', [69, 278], [91, 104], [129, 104], [144, 304]);
      rect(77, 180, 58, 29, a[2]);
      rect(79, 104, 60, 14, '#223957');
      rect(88, 80, 40, 24, '#fff4b8');
      shape(a[2], [78, 81], [110, 56], [138, 81]);
      rect(104, 42, 5, 18, '#173644');
    } else if (k === 1 || k === 4) {
      for (let i = 0; i < 9; i++) {
        let x = 48 * i,
          y = 335 + 24 * Math.sin(i);
        shape('#1b4b50', [x - 39, y], [x, 266 - rnd(10, 100)], [x + 35, y]);
      }
      shape('#423043', [0, 479], [103, 253], [271, 86], [132, 262], [44, 470]);
      for (let i = 0; i < 280; i++) {
        const x = rnd(-14, 420),
          y = rnd(0, 160) + 196 * Math.exp(-x / 81);
        dot(
          x,
          y,
          rnd(4, 26),
          k === 1 ? ['#ffe6df', '#e56880', '#ffc4bc'][i % 3] : ['#1e5648', '#769d43', '#bac944'][i % 3],
        );
      }
    } else if (k === 2) {
      for (let i = 0; i < 66; i++) {
        let t = i * 2.399,
          r = rnd(56, 128);
        for (let j = 3; j <= 10; j++)
          dot(
            192 + r * j * 0.1 * Math.cos(t),
            146 + r * j * 0.1 * Math.sin(t),
            j * 0.31,
            j % 2 ? '#fffda5' : '#fff3d5',
          );
      }
    } else {
      shape('#fff9da', [96, 385], [194, 121], [194, 385]);
      shape('#f9d77f', [204, 177], [290, 381], [204, 381]);
      shape('#173d51', [82, 392], [323, 392], [256, 419], [123, 419]);
    }
    for (let j = 0; j < 3800; j++) rect(rnd(0, 400), rnd(0, 470), rnd(1, 4), 1.8, j % 2 ? '#fff4cc27' : '#3923481a');
    c.restore();
    letters(c, name, w * 0.48, h * 0.848, w * 0.136, '#143e4a', 800);
    rect(w * 0.851, h * 0.806, w * 0.056, h * 0.087, a[2]);
    letters(c, '汐', w * 0.879, h * 0.85, w * 0.048, '#fff4d9');
    letters(c, '汐 凪 電 鉄    ・    沿 線 の 旅', w * 0.5, h * 0.95, w * 0.049, '#934041');
  },
);
export const liner = ink('liner'),
  flooring = ink('flooring');
export function partition(g, rear) {
  // Three real sightlines through the bulkhead. The operating cab remains partitioned.
  const col = 0x95b3ab;
  box(g, col, 7.375, 1.541, 0, 0.095, 1.002, 2.62);
  box(g, col, 7.375, 3.094, 0, 0.095, 0.352, 2.62);
  for (const f of [-1, 1]) {
    box(g, col, 7.375, 2.48, f * 0.391, 0.095, 0.889, 0.184);
    box(g, col, 7.375, 2.48, f * 1.22, 0.095, 0.889, 0.19);
    box(g, cream, 7.305, 2.191, f * 0.366, 0.064, 2.113, 0.136, 0.013);
    box(g, iron, 7.259, 2.132, f * 0.43, 0.032, 2.165, 0.019);
    box(g, 0x294745, 7.317, 1.264, f * 0.868, 0.035, 0.243, 0.812);
    for (let j = 0; j < 5; j++) box(g, iron, 7.303, 1.685 + 0.027 * j, f * 0.777, 0.041, 0.012, 0.478);
  }
  box(g, cream, 7.304, 1.546, 0, 0.059, 1.017, 0.716, 0.02);
  box(g, cream, 7.304, 3.04, 0, 0.059, 0.26, 0.715);
  for (const z of [-0.804, 0, 0.804]) {
    const x = z === 0 ? 7.243 : 7.301,
      w = z === 0 ? 0.603 : 0.652;
    for (const f of [-1, 1]) {
      box(g, navy, x, 2.48, z + f * w * 0.5, 0.068, 0.923, 0.044, 0.009);
      box(g, navy, x, 2.48 + f * 0.44, z, 0.064, 0.047, w, 0.01);
      box(g, steel, x - 0.031, 2.48 + f * 0.464, z, 0.014, 0.015, w + 0.06);
    }
    panel(g, 0x68999d, x + 0.01, 2.48, z, w, 0.878, -PI / 2, glaze);
    box(g, 0xaeb09b, x - 0.003, 2.845, z, 0.063, 0.142, w - 0.04, 0, liner);
    rod(g, 0xb9894e, [x - 0.05, 2.771, z - w * 0.47], [x - 0.05, 2.771, z + w * 0.47], 0.013, metal);
  }
  for (const y of [1.459, 1.697]) cyl(g, steel, 7.236, y, 0.26, 0.032, 0.078, 12, metal).rotation.z = PI / 2;
  cyl(g, 0xb89159, 7.188, 1.58, 0.26, 0.017, 0.271, 12, metal);
  for (const y of [1.27, 1.86, 2.61]) cyl(g, iron, 7.24, y, -0.363, 0.019, 0.098, 10);
  box(g, 0x334552, 7.305, 2.963, -0.873, 0.063, 0.164, 0.524, 0.019);
  label(g, rear ? 'SN 1202' : 'SN 1201', 7.268, 2.96, -0.873, 0.432, 0.109, -PI / 2, '#ffefc6', '#21485a');
  box(g, 0x1d3c43, 7.229, 3.082, 0, 0.095, 0.208, 0.768, 0.013);
  label(g, '青 岬 ゆ き', 7.177, 3.082, 0, 0.691, 0.156, -PI / 2, '#ffbb58', '#172936');
}
export function gangway(g, rear) {
  for (let f of [-1, 1]) {
    box(g, 0x90aba6, -8.914, 1.446, 0.922 * f, 0.136, 0.973, 0.873, 0.01);
    box(g, 0xc6c4ad, -8.816, 2.07, 0.477 * f, 0.101, 2.041, 0.068, 0.016);
    box(g, iron, -8.762, 2.068, 0.482 * f, 0.019, 2.037, 0.028);
    box(g, woodtone, -8.821, 1.881, 0.889 * f, 0.062, 0.057, 0.737, 0.009, wood);
    box(g, 0x456473, -8.808, 1.58, 0.846 * f, 0.042, 0.401, 0.568, 0.02);
    for (let j = 0; j < 7; j++) box(g, navy, -8.782, 1.44 + j * 0.046, 0.846 * f, 0.015, 0.016, 0.45);
    arc(
      g,
      steel,
      [
        [-8.757, 1.669, f * 0.562],
        [-8.647, 1.729, f * 0.562],
        [-8.647, 2.271, f * 0.562],
        [-8.757, 2.32, f * 0.562],
      ],
      0.017,
      metal,
    );
  }
  box(g, 0xb4c4b6, -8.811, 3.134, 0, 0.137, 0.183, 1.071, 0.02);
  label(g, rear ? '1 号車  へ' : '2 号車  へ', -8.731, 3.134, 0, 0.569, 0.124, PI / 2);
  box(g, yellow, -8.788, 1.064, 0, 0.054, 0.012, 0.906);
}
const woodtone = 0x93684a;
function luggage(g, x, k, caseColor) {
  const bag = group(g, x, 3.008, k * 0.996, 0.024);
  box(bag, caseColor, 0, 0, 0, 0.548, 0.192, 0.278, 0.044, wood);
  box(bag, 0x583933, 0, 0.028, 0, 0.554, 0.013, 0.287, 0.006);
  for (let f of [-1, 1]) {
    box(bag, 0xd4975b, 0.152 * f, 0, 0, 0.034, 0.199, 0.285, 0.008);
    box(bag, 0xffce73, 0.152 * f, 0.01, -0.146 * k, 0.046, 0.039, 0.011, 0.005);
  }
  arc(
    bag,
    0x805033,
    [
      [-0.068, 0, -0.136 * k],
      [-0.048, 0, -0.185 * k],
      [0.048, 0, -0.185 * k],
      [0.068, 0, -0.136 * k],
    ],
    0.012,
  );
}
export function fittings(g, rear) {
  const r = seed(rear ? 880 : 765);
  for (let f of [-1, 1]) {
    for (let j = 0; j < 14; j++) {
      const x = -8.66 + j * 1.18;
      box(g, 0x978e78, x, 3.208, 0, 0.009, 0.01, 2.27);
      for (let z of [0.43, 0.63]) box(g, 0xcbbda1, x + 0.072, 3.186, f * z, 0.011, 0.014, 0.02);
    }
    for (const x of [-6.11, -2.446, 0.103, 2.426, 6.22]) {
      cyl(g, steel, x, 3.104, 0.649 * f, 0.015, 0.215, 9, metal);
      cyl(g, iron, x, 3.2, 0.649 * f, 0.054, 0.035, 11);
      box(g, steel, x, 2.91, 0.99 * f, 0.041, 0.037, 0.438, 0, metal);
      rod(g, iron, [x, 2.91, 0.78 * f], [x, 3.172, 1.204 * f], 0.017, metal);
    }
    for (const x of [-4.7, 4.7]) {
      box(g, 0xc7be9f, x, 3.119, 1.243 * f, 1.465, 0.212, 0.122, 0.024, liner);
      box(g, 0x856743, x, 3.003, 1.218 * f, 1.41, 0.022, 0.106);
      for (let j = 0; j < 6; j++) box(g, iron, x, 1.062, (0.986 + 0.044 * j) * f, 1.359, 0.009, 0.012);
    }
    for (let x of [-7.95, -6.24, -3.21, -1.605, 0, 1.605, 3.21, 6.24]) {
      let w = x < -5 || x > 5 ? 1.465 : 1.363;
      const l = r(),
        drop = l > 0.83 ? 0.213 : l > 0.65 ? 0.104 : 0.021;
      box(g, 0x94754f, x, 2.989, 1.238 * f, w, 0.071, 0.066, 0.009, wood);
      box(g, 0xe5d5ac, x, 2.963 - drop * 0.5, 1.224 * f, w - 0.04, drop, 0.019, 0, liner);
      rod(
        g,
        0x9e8872,
        [x - w * 0.496, 2.965 - drop, 1.209 * f],
        [x + w * 0.496, 2.965 - drop, 1.209 * f],
        0.014,
        metal,
      );
      box(g, 0x766450, x, 2.948 - drop, 1.207 * f, 0.078, 0.034, 0.015, 0.005);
      for (const k of [-1, 1])
        box(g, 0xb5b4a4, x + k * (w * 0.5 + 0.05), 2.63, 1.276 * f, 0.026, 0.78, 0.041, 0, metal);
    }
    for (const x of [-3.91, 3.91, -5.54, 5.54]) {
      box(g, 0x9d6441, x, 2.179, 0.894 * f, 0.097, 0.046, 0.546, 0.02, wood);
      box(g, 0x347a71, x, 1.826, 0.6 * f, 0.064, 0.317, 0.02, 0.008);
    }
    for (const x of [-2.612, 0.0, 2.612]) {
      arc(
        g,
        steel,
        [
          [x, 1.523, 0.616 * f],
          [x, 1.654, 0.597 * f],
          [x, 2.41, 0.614 * f],
          [x, 2.937, 0.655 * f],
          [x, 3.015, 0.66 * f],
        ],
        0.0165,
        metal,
        10,
      );
      for (const y of [1.711, 2.413]) cyl(g, 0xa47b46, x, y, 0.61 * f, 0.022, 0.032, 10);
    }
    box(g, 0x9c7358, -0.53, 3.143, 1.206 * f, 15.274, 0.02, 0.086, 0, wood);
    for (let x of [-7.12, -2.045, 1.121, 4.216, 6.71]) {
      box(g, 0x435058, x, 3.215, 0.009 * f, 0.116, 0.033, 0.059);
    }
  }
  luggage(g, rear ? -6.77 : 1.089, rear ? -1 : 1, rear ? 0x476559 : 0x964d2d);
  // A folded illustrated timetable left on a cushion.
  const booklet = group(g, rear ? 2.957 : -1.119, 1.623, rear ? 0.842 : -0.923, 0.301);
  box(booklet, 0xfff0d7, 0, 0, 0, 0.181, 0.021, 0.24, 0.006);
  print(booklet, 0, 0.011, 0, 0.179, 0.238, 0, prints[3], 'print3', 336).rotation.x = -PI / 2;
  box(booklet, 0xdb5236, -0.036, 0.004, 0.136, 0.018, 0.004, 0.039);
}
