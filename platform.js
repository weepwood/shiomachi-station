import { dial, drinks, stationLife, crossing } from './stop.js';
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

function seat(g, x, z, yaw = 0) {
  let p = group(g, x, 1.05, z, yaw);
  for (let j = 0; j < 5; j++) {
    box(p, 0xb16b3d, 0, 0.461, 0.097 * j - 0.182, 2.42, 0.062, 0.088, 0.012, wood);
    box(p, 0xc17b47, 0, 0.592 + j * 0.094, 0.251 + j * 0.01, 2.42, 0.086, 0.046, 0.01, wood);
    for (let f of [-1, 1])
      cyl(p, iron, 0.983 * f, 0.592 + j * 0.094, 0.225 + j * 0.01, 0.012, 0.019, 8).rotation.x = PI / 2;
  }
  for (let f of [-1, 1]) {
    for (let k of [-1, 1]) box(p, green, f * 0.977, 0.205, k * 0.183, 0.081, 0.423, 0.071, 0.02);
    box(p, deep, f * 0.977, 0.393, 0, 0.103, 0.081, 0.558);
    arc(
      p,
      green,
      [
        [f * 0.977, 0.412, 0.243],
        [f * 0.977, 0.583, 0.292],
        [f * 0.977, 1.034, 0.323],
      ],
      0.032,
    );
    arc(
      p,
      green,
      [
        [f * 1.203, 0.381, -0.197],
        [f * 1.203, 0.672, -0.147],
        [f * 1.203, 0.667, 0.285],
        [f * 1.203, 0.415, 0.204],
      ],
      0.027,
    );
  }
  return p;
}
function info(c, w, h) {
  c.fillStyle = '#fffbed';
  c.fillRect(0, 0, w, h);
  c.fillStyle = '#13594c';
  c.fillRect(0, h * 0.691, w, h * 0.309);
  letters(c, '潮    待', w * 0.5, h * 0.286, h * 0.423, '#17364b');
  letters(c, 'し お ま ち     S H I O M A C H I', w * 0.5, h * 0.566, h * 0.108, '#214458');
  letters(c, '←  白 帆', w * 0.173, h * 0.846, h * 0.192, '#fffce6');
  letters(c, '青 岬  →', w * 0.829, h * 0.846, h * 0.192, '#fffce6');
  c.fillStyle = '#f5bd56';
  c.fillRect(w * 0.403, h * 0.819, 0.193 * w, h * 0.032);
  c.strokeStyle = '#167569';
  c.lineWidth = 9;
  c.beginPath();
  c.arc(w * 0.135, h * 0.332, h * 0.207, 0, TAU);
  c.stroke();
  letters(c, '07', w * 0.135, h * 0.335, h * 0.179, '#13685e');
}
function placard(g, x, z, yaw = 0) {
  let p = group(g, x, 1.05, z, yaw);
  for (let k of [-1, 1]) {
    cyl(p, deep, k * 1.19, 1.21, 0, 0.049, 2.443);
    cyl(p, steel, k * 1.19, 0.149, 0, 0.074, 0.287);
    print(p, 0, 1.928, k * 0.081, 2.466, 0.888, k > 0 ? 0 : PI, info, 'station', 1024);
  }
  box(p, deep, 0, 1.928, 0, 2.573, 0.986, 0.148, 0.045, metal);
}
function vending(g) {
  const p = group(g, -14.661, 1.05, 6.406, PI);
  box(p, 0xbf4932, 0, 1.077, 0, 1.296, 2.139, 0.842, 0.056, metal);
  box(p, milk, 0, 1.487, 0.429, 1.198, 1.131, 0.044, 0.021, flat);
  label(p, '汐 凪  ラ ム ネ', 0, 1.91, 0.466, 1.091, 0.197, 0, '#edf7e6', '#187789');
  for (let j = 0; j < 3; j++)
    for (let k = 0; k < 9; k++) {
      let x = (k - 4) * 0.121,
        y = 1.638 - j * 0.266;
      cyl(p, pick([red, yellow, green, 0x68bee2]), x, y, 0.486, 0.042, 0.139);
      cyl(p, cream, x, y + 0.089, 0.486, 0.026, 0.047);
      cyl(p, cream, x, y, 0.486, 0.043, 0.044);
      ball(p, 0x73d7e1, x, y - 0.096, 0.509, 0.038, 0.013, 0.015, flat);
    }
  drinks(p);
  label(p, 'SODA', -0.232, 0.696, 0.433, 0.621, 0.189, 0, '#fff5e5', null);
  box(p, navy, 0.383, 0.665, 0.429, 0.345, 0.345, 0.044, 0.018);
  box(p, navy, 0, 0.248, 0.427, 0.86, 0.217, 0.035, 0.014);
  box(p, steel, 0.379, 0.639, 0.467, 0.216, 0.024, 0.048);
  box(p, 0xfff3e6, -1.429, 1.249, 0.009, 1.001, 1.309, 0.095);
  print(
    p,
    -1.429,
    1.249,
    0.063,
    0.924,
    1.233,
    0,
    (c, w, h) => {
      c.fillStyle = '#faf5e5';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#15475e';
      c.fillRect(0, 0, w, 89);
      letters(c, '潮待駅 ｜ 発車時刻表', w * 0.5, 48, 52, '#faf5eb');
      for (let i = 0; i < 17; i++) {
        let y = 142 + i * 51;
        c.fillStyle = i % 2 ? '#cdded8' : '#eadfc8';
        c.fillRect(28, y - 22, w - 56, 46);
        letters(c, String(6 + i), 88, y, 32, '#14334a');
        letters(
          c,
          ['12   32   52', '03   12   32   48', '12   32   56', '12   32   52', '12   39'][Math.floor(i / 4)],
          411,
          y,
          36,
          i === 11 ? '#ae3934' : '#183e55',
        );
      }
    },
    'schedule',
    768,
  );
  for (let x of [-1.773, -1.076]) box(p, deep, x, 0.293, 0, 0.05, 0.586, 0.039);
}
export function station() {
  let g = group(scene);
  // The deck and approach bridge carry their own supports all the way back to shore.
  for (let x of [-11.9, -7.45, -2.6, 2.76, 7.02, 11.7]) {
    for (let z of [2.834, 5.911]) {
      box(g, cream, x, 2.773, z, 0.195, 3.422, 0.19, 0.026, metal);
      box(g, deep, x, 1.402, z, 0.227, 0.699, 0.229, 0.028);
      box(g, iron, x, 1.109, z, 0.38, 0.118, 0.376, 0.017);
      for (let f of [-1, 1]) {
        box(g, green, x + f * 0.098, 2.73, z, 0.022, 3.477, 0.204);
        for (let j of [1.249, 1.55, 3.794, 4.071, 4.297]) ball(g, iron, x + f * 0.115, j, z, 0.022);
        rod(g, green, [x, 3.684, z], [x + 0.765 * f, 4.413, z], 0.07);
      }
    }
    box(g, green, x, 4.446, 4.331, 0.13, 0.179, 5.06);
    for (let z of [1.988, 6.728]) rod(g, green, [x, 4.39, z], [x, 3.518, z < 3 ? 2.84 : 5.9], 0.07);
  }
  for (let j = 0; j < 10; j++) {
    box(g, j === 3 || j === 7 ? 0xb8d6d3 : 0x226259, -0.1, 4.673, 1.72 + 0.555 * j, 25.739, 0.113, 0.551, 0, metal);
    box(g, deep, -0.1, 4.758, 1.454 + 0.555 * j, 25.866, 0.083, 0.044);
  }
  for (let z of [1.623, 2.811, 5.931, 6.956]) box(g, 0x175049, 0, 4.508, z, 25.865, 0.224, 0.139);
  for (let j = 0; j < 31; j++) box(g, 0x28595a, -12.698 + j * 0.842, 4.602, 4.25, 0.056, 0.107, 5.47);
  for (let j = 0; j < 5; j++) {
    let x = -9.6 + j * 4.8;
    box(g, steel, x, 4.572, 4.325, 1.971, 0.136, 0.29, 0.036);
    box(g, 0xfff3d5, x, 4.497, 4.325, 1.823, 0.044, 0.168, 0, flat);
  }
  for (let f of [-1, 1]) {
    rod(g, steel, [-13, 4.522, 4.29 + f * 2.84], [13, 4.522, 4.29 + f * 2.84], 0.074);
    for (let j = 0; j < 48; j++)
      ring(g, 0x705547, 12.728, 1.149 + j * 0.071, 4.29 + f * 2.84, 0.047, 0.009, metal, 9).rotation.y =
        ((j % 2) * PI) / 2;
  }
  for (let x of [-10.1, -5.45, 8.65]) seat(g, x, 5.49);
  const bench = seat(g, 17.919, 4.29, -0.28);
  box(bench, 0xb58248, 0.426, 0.72, 0, 0.574, 0.461, 0.264, 0.074, wood);
  box(bench, 0x705437, 0.426, 0.78, -0.119, 0.583, 0.145, 0.049, 0.021);
  for (let j of [-1, 1]) box(bench, cream, 0.426 + j * 0.154, 0.731, -0.151, 0.044, 0.182, 0.023, 0.008);
  arc(
    bench,
    0x684435,
    [
      [0.287, 0.871, 0],
      [0.318, 1.061, 0],
      [0.51, 1.051, 0],
      [0.591, 0.87, 0],
    ],
    0.026,
  );
  let umbrella = group(bench, -0.704, 0.03, -0.345);
  umbrella.rotation.x = 0.394;
  cyl(umbrella, 0x659fc4, 0, 0.431, 0, 0.078, 0.777, 10, metal, 0.018);
  cyl(umbrella, steel, 0, 0.47, 0, 0.013, 0.947);
  cyl(umbrella, navy, 0, 0.631, 0, 0.073, 0.035);
  arc(
    umbrella,
    woodColor,
    [
      [0, 0.868, 0],
      [0, 1.031, 0],
      [0.108, 1.093, 0],
      [0.182, 1.038, 0],
      [0.173, 0.974, 0],
    ],
    0.022,
  );
  placard(g, 14.639, 5.776, 0);
  placard(g, -18.43, 4.87, -0.06);
  vending(g);
  // Lightbox aligned along the platform; an analog clock shares the same timebase.
  let h = group(g, 8.647, 3.718, 4.255, PI / 2);
  for (let f of [-1, 1]) rod(h, iron, [f, 0, 0], [f, 0.887, 0], 0.031);
  box(h, navy, 0, 0, 0, 2.701, 0.528, 0.189, 0.042);
  const disp = ['17:12   普通    青 岬', 'まもなく到着します', 'ドアが閉まります', '次は 17:32   青 岬'].map((s, i) => {
    let p = group(scene, 8.761, 3.718, 4.255, PI / 2);
    label(p, s, 0, 0, -0.225, 2.577, 0.399, PI, '#ffb74c', '#202731', 0.63);
    label(p, s, 0, 0, 0, 2.577, 0.399, 0, '#ffb74c', '#202731', 0.63);
    bake(p, false, false);
    return p;
  });
  on(({ t }) =>
    disp.forEach((o, i) => (o.visible = i === (t >= 0 && t < 16 ? 1 : t >= 44 && t < 48 ? 2 : t >= 53 ? 3 : 0))),
  );
  for (let z of [2.83, 5.94]) {
    let p = group(g, 11.7, 1.05, z, PI / 2);
    box(p, red, 0, 0.754, 0.164, 0.38, 0.839, 0.249, 0.039, metal);
    label(p, 'SOS', 0, 0.858, 0.293, 0.318, 0.138, 0, '#c94229', '#fff7cd');
    cyl(p, red, 0, 0.571, 0.293, 0.071, 0.061).rotation.x = PI / 2;
  }
  for (let side of [-1, 1]) {
    let clock = group(g, 8.729, 3.139, 5.383, (side * PI) / 2);
    cyl(clock, deep, 0, 0, 0.0, 0.338, 0.164, 50).rotation.x = PI / 2;
    cyl(clock, cream, 0, 0, 0.092, 0.287, 0.031, 50).rotation.x = PI / 2;
    rod(clock, deep, [0, 0.294, 0], [0, 1.374, 0], 0.03);
    print(clock, 0, 0, 0.113, 0.618, 0.618, 0, dial, 'dial', 512);
    for (let j = 0; j < 12; j++) {
      let a = (j * PI) / 6;
      box(clock, iron, 0.287 * sin(a), 0.287 * cos(a), 0.111, 0.021, 0.044, 0.008).rotation.z = -a;
    }
    for (let j = 0; j < 3; j++) {
      let hand = group(scene, 8.729 + (0.13 + j * 0.009) * side, 3.139, 5.383, (side * PI) / 2);
      box(hand, j === 2 ? red : navy, 0, 0.071 + j * 0.017, 0, j === 2 ? 0.009 : 0.021, 0.148 + j * 0.041, 0.01);
      bake(hand, false, false);
      on(({ t }) => (hand.rotation.z = (-TAU * (17 * 3600 + 11 * 60 + 44 + t)) / [43200, 3600, 60][j]));
    }
    if (side < 0) continue;
    for (let k = 0; k < 48; k++) {
      let z = 8 + k * 1.5;
      box(g, 0xabb7b4, 0, 0.94, z, 3.681, 0.218, 1.496);
      for (let f of [-1, 1]) {
        cyl(g, green, 1.777 * f, 1.539, z, 0.041, 1.02);
        if (k % 3 === 0) cyl(g, 0x778785, 1.499 * f, -0.292, z, 0.167, 2.384);
      }
    }
    for (let f of [-1, 1])
      for (let y of [1.36, 1.99]) rod(g, green, [f * 1.777, y, 7.38], [f * 1.777, y, 79.08], 0.041);
  }
  for (const f of [-1, 1]) cyl(g, green, 1.777 * f, 1.564, 79.03, 0.042, 1.021, 8);
  stationLife(g);
  crossing(g);
  bake(g);
}
const woodColor = 0x98603e;
