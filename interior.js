import { partition, gangway, prints, fittings, liner, flooring } from './journey.js';
import { moquette } from './carriage.js';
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

export function cabin(p) {
  const g = group(p);
  g.name = 'DriversCab';
  partition(g, p.userData.rear);
  label(g, '乗務員室', 7.245, 1.858, 0, 0.607, 0.155, -PI / 2);
  label(g, '立入禁止', 7.245, 1.666, 0, 0.431, 0.104, -PI / 2, '#fdf4cd', '#b9422d');
  box(g, 0x274047, 8.471, 1.56, 0, 0.764, 1.031, 2.58, 0.066);
  box(g, 0x182c36, 8.479, 2.081, 0, 0.803, 0.122, 2.637, 0.06);
  box(g, iron, 8.465, 2.19, 0.483, 0.412, 0.371, 1.196, 0.074).rotation.z = 0.22;
  for (let k = 0; k < 3; k++) {
    let z = 0.05 + k * 0.341;
    cyl(g, steel, 8.243, 2.24, z, 0.14, 0.063, 24).rotation.z = PI / 2;
    cyl(g, navy, 8.202, 2.24, z, 0.124, 0.025, 24).rotation.z = PI / 2;
    for (let i = 0; i < 10; i++) {
      let a = i * 0.487 - 0.65;
      box(g, cream, 8.181, 2.24 + 0.1 * sin(a), z - 0.1 * cos(a), 0.009, 0.014, 0.013);
    }
    const needle = group(p, 8.164, 2.24, z);
    box(needle, red, 0, 0.044, 0, 0.013, 0.088, 0.014);
    bake(needle);
    on(({ speed }) => (needle.rotation.x = (speed / 12) * (1.38 - k * 0.22) - 1.39));
  }
  for (let j = 0; j < 5; j++) cyl(g, j % 2 ? yellow : red, 8.071, 2.18, -0.303 - j * 0.119, 0.035, 0.081);
  rod(g, steel, [8.115, 2.094, 0.961], [7.956, 2.33, 0.961], 0.035);
  rod(g, rubber, [7.956, 2.33, 0.84], [7.956, 2.33, 1.038], 0.042);
  box(g, 0x233848, 7.806, 1.666, 0.552, 0.443, 0.179, 0.676, 0.057);
  box(g, 0x1e3843, 7.57, 2.056, 0.552, 0.176, 0.917, 0.644, 0.063);
  box(g, navy, 7.582, 2.554, 0.552, 0.185, 0.207, 0.47, 0.07);
  for (let f of [-1, 1]) {
    cyl(g, iron, 7.916, 1.338, 0.55 + 0.201 * f, 0.058, 0.57);
  }
  box(g, 0xfff4d7, 8.226, 3.152, -0.612, 0.586, 0.045, 1.098).rotation.z = -0.132;
  box(g, navy, 8.192, 2.927, 0, 0.08, 0.258, 0.482, 0.024);
  rod(g, rubber, [8.189, 3.27, 0], [8.19, 2.913, 0], 0.022);
  bake(g);
}
const rubber = 0x192834;
function stripMap(c, w, h) {
  c.fillStyle = '#fff9e7';
  c.fillRect(0, 0, w, h);
  c.fillStyle = '#087163';
  c.fillRect(0, 0, w, h * 0.24);
  letters(c, '汐 凪 線    S H I O N A G I    L I N E', w * 0.5, h * 0.129, h * 0.157, '#ffffff');
  c.fillStyle = '#129b85';
  c.fillRect(44, h * 0.535, w - 88, 5);
  const stops = ['汐 音', '夕 磯', '白 帆', '潮 待', '青 岬', '海 灯', '小 樽 浜'];
  stops.forEach((s, j) => {
    let x = 68 + ((w - 136) * j) / 6;
    c.beginPath();
    c.arc(x, h * 0.55, 10, 0, TAU);
    c.fillStyle = j === 3 ? '#da4923' : '#144652';
    c.fill();
    c.beginPath();
    c.arc(x, h * 0.55, 4.5, 0, TAU);
    c.fillStyle = '#fff6dc';
    c.fill();
    letters(c, s, x, h * 0.79, h * 0.162, j === 3 ? '#bd2e2c' : '#153f4d');
  });
}
export function poster(c, w, h) {
  c.fillStyle = '#f7ebc9';
  c.fillRect(0, 0, w, h);
  c.fillStyle = '#499ac4';
  c.fillRect(w * 0.056, h * 0.041, w * 0.89, h * 0.667);
  c.fillStyle = '#ec9e59';
  c.beginPath();
  c.arc(w * 0.677, h * 0.274, w * 0.18, 0, TAU);
  c.fill();
  c.fillStyle = '#116567';
  c.beginPath();
  c.moveTo(0.056 * w, 0.33 * h);
  c.lineTo(0.611 * w, 0.563 * h);
  c.lineTo(w * 0.056, h * 0.627);
  c.fill();
  c.fillStyle = '#29c7b9';
  c.fillRect(w * 0.056, h * 0.526, w * 0.89, h * 0.189);
  for (let j = 0; j < 6; j++) {
    c.fillStyle = '#efdeb9';
    c.fillRect(w * (0.45 + 0.026 * j), h * (0.557 + 0.024 * j), w * (0.34 - 0.041 * j), h * 0.009);
  }
  c.fillStyle = '#fffaf0';
  c.beginPath();
  c.moveTo(w * 0.348, 0.374 * h);
  c.lineTo(w * 0.348, h * 0.612);
  c.lineTo(w * 0.159, h * 0.612);
  c.fill();
  letters(c, '青岬の夏', w * 0.5, h * 0.809, 0.176 * w, '#193e49');
  letters(c, '海 ま で 、 あ と 一 駅 。', w * 0.5, h * 0.929, 0.064 * w, '#96443c');
}
// The two colours share their geometry within a class. Keep each pivot
// separate for ray casting, individual motion and the Blender export.
const handles = new Map();
export function furnish(p) {
  const g = group(p),
    straps = [];
  g.name = 'Saloon';
  box(g, 0x997a5d, -0.81, 1.054, 0, 16.11, 0.009, 2.483, 0, flooring);
  box(g, 0xece6d4, -0.81, 3.284, 0, 16.15, 0.136, 2.666, 0, liner);
  const rear = p.userData.rear;
  fittings(g, rear);
  gangway(g, rear);
  for (let x of [-7.42, -3.384, 0.226, 3.2, 6.18]) {
    cyl(g, steel, x, 3.192, 0, 0.304, 0.051, 28);
    for (let j = 0; j < 10; j++) box(g, navy, x, 3.156, -0.226 + j * 0.05, 0.352, 0.026, 0.016);
  }
  for (let k of [-1, 1]) {
    let s = group(g, 0, 0, k * 1.174, k > 0 ? 0 : PI);
    for (let x of [-4.7, 4.7]) {
      print(s, x, 3.111, 0.004, 1.295, 0.201, PI, stripMap, 'route', 1024);
      box(s, yellow, x, 1.067, -0.05, 1.33, 0.009, 0.046);
    }
    for (let [a, b] of [
      [-8.62, -5.54],
      [-3.916, 3.916],
      [5.54, 7.144],
    ]) {
      let mid = (b + a) / 2,
        w = b - a;
      box(g, 0x9da9a9, mid, 1.269, k * 0.979, w, 0.37, 0.516, 0.031);
      for (let j = 0; j < 4; j++) box(g, 0x415460, mid, 1.161 + 0.047 * j, k * 0.718, w - 0.097, 0.02, 0.015);
      const n = Math.round(w / 0.637);
      for (let i = 0; i < n; i++) {
        const x = a + ((i + 0.5) * w) / n,
          col = (i < 3 && w > 3) || a > 1 ? (rear ? 0x378c8c : 0x247579) : rear ? 0xa35060 : 0xb3404b;
        box(g, col, x, 1.518, k * 0.952, w / n - 0.009, 0.187, 0.619, 0.049, moquette);
        box(g, col, x, 1.916, k * 1.191, w / n - 0.007, 0.726, 0.165, 0.055, moquette).rotation.x = k * 0.132;
        const trim = col === 0xb3404b || col === 0xa35060 ? 0xfd9c8c : 0xaad8b3;
        box(g, trim, x, 1.55, k * 0.643, w / n - 0.086, 0.005, 0.005);
        box(g, trim, x, 2.2, k * 1.142, w / n - 0.087, 0.006, 0.006);
        for (const side of [-1, 1]) {
          box(g, trim, x + side * ((w / n) * 0.5 - 0.052), 1.923, k * 1.104, 0.0036, 0.568, 0.006).rotation.x =
            k * 0.132;
        }
        for (let f of [-1, 1]) ball(g, 0x854044, x + f * 0.157, 1.908, k * 1.101, 0.011);
      }
      for (let x of [a, b]) {
        box(g, 0xc6d3c7, x, 1.63, k * 0.91, 0.084, 1.102, 0.603, 0.039);
        arc(
          g,
          steel,
          [
            [x, 1.63, k * 0.62],
            [x, 2.21, k * 0.62],
            [x, 2.716, k * 0.65],
            [x, 2.912, k * 0.844],
            [x, 2.952, k * 1.239],
          ],
          0.023,
          metal,
        );
        rod(g, iron, [x, 1.751, k * 0.61], [x, 1.751, k * 1.19], 0.024);
      }
      for (let j = 0; j < 7; j++)
        rod(g, steel, [a, 2.897, k * (0.808 + 0.065 * j)], [b, 2.897, k * (0.808 + 0.065 * j)], 0.014, metal);
      box(g, cream, mid, 2.9, k * 0.787, w, 0.048, 0.045);
    }
    for (let x of [-7.1, -4.09, -1.08, 1.93, 4.94]) {
      box(g, steel, x, 3.191, k * 0.53, 2.794, 0.062, 0.193, 0.023);
      box(g, 0xfff6d8, x, 3.157, k * 0.531, 2.707, 0.019, 0.143, 0, flat);
    }
    rod(g, steel, [-8.66, 2.999, k * 0.65], [7.25, 2.999, k * 0.65], 0.022, metal);
    for (let j = 0; j < 24; j++) {
      let x = -8.36 + j * 0.661;
      if (abs(abs(x) - 4.7) < 0.709) continue;
      let h = group(p, x, 2.999, k * 0.65);
      h.name = 'Handle';
      straps.push(h);
      const priority = (x > -3.96 && x < -1.99) || x > 5.47;
      if (handles.has(priority)) {
        for (const part of handles.get(priority)) h.add(part.clone());
        continue;
      }
      const grip = priority ? 0xffb857 : 0xfffada;
      for (let f of [-1, 1]) ball(h, grip, f * 0.08, -0.317, 0, 0.022);
      ball(h, grip, 0, -0.182, 0, 0.019);
      ring(h, iron, 0, 0, 0, 0.034, 0.007, metal, 12).rotation.y = PI / 2;
      box(h, priority ? 0xaa5b30 : 0x4c4240, 0, -0.081, 0, 0.056, 0.201, 0.03, 0.007);
      cyl(h, steel, 0, -0.15, 0.017, 0.009, 0.015, 10).rotation.x = PI / 2;
      for (let f of [-1, 1]) rod(h, grip, [0, -0.182, 0], [f * 0.081, -0.317, 0], 0.017, mat, 10);
      for (let f of [-1, 1]) cyl(h, 0x864d2f, 0, -0.058, f * 0.019, 0.009, 0.005, 9, metal).rotation.x = PI / 2;
      rod(h, grip, [-0.08, -0.317, 0], [0.08, -0.317, 0], 0.022);
      bake(h, false, false);
      handles.set(priority, h.children);
    }
    for (let x of [-1.526, 1.696]) {
      // Suspended campaign cards with metal clips above the seats.
      for (let j of [-1, 1]) rod(g, iron, [x + j * 0.319, 3.207, k * 0.821], [x + j * 0.319, 3.036, k * 0.743], 0.009);
      box(g, cream, x, 3.045, k * 0.755, 0.911, 0.231, 0.02, 0.008);
      label(
        g,
        k > 0 ? (x < 0 ? '夕磯   花火大会' : '白帆めぐり   07') : x < 0 ? '汐 音   桜まつり' : '岬 の 灯 台',
        x,
        3.045,
        k * 0.741,
        0.868,
        0.213,
        k > 0 ? PI : 0,
        '#fff6cd',
        x < 0 ? '#b34130' : '#175975',
        0.737,
      );
      box(g, steel, x, 2.925, k * 0.753, 0.926, 0.015, 0.019);
    }
    for (let x of [-8.61, 6.995]) {
      const idx = ((x < 0 ? 2 : 0) + (k > 0 ? 1 : 0) + (rear ? 3 : 0)) % 6;
      box(g, cream, x, 2.577, k * 1.246, 0.459, 0.725, 0.018);
      print(g, x, 2.577, k * 1.227, 0.442, 0.69, k > 0 ? PI : 0, prints[idx], 'print' + idx, 336);
    }
  }
  // Painted enamel ads high over the benches, and ribbed liners below the side windows.
  for (let k of [-1, 1]) {
    for (let x of [-2.63, 0, 2.63]) {
      label(
        g,
        x === 0 ? '潮待温泉  ｜  夕映えの湯' : x < 0 ? '優 先 席     PRIORITY SEAT' : '海辺の美術館    ｜    春の展示',
        x,
        3.104,
        k * 1.191,
        1.96,
        0.167,
        k > 0 ? PI : 0,
        '#fff5d9',
        x === 0 ? '#a04839' : '#185575',
      );
    }
    for (let q of [-3.78, 3.78])
      for (let j = 0; j < 3; j++) box(g, iron, q, 1.27 + j * 0.056, k * 0.713, 0.212, 0.022, 0.019);
  }
  for (let k of [-1, 1]) {
    const idx = ((k < 0 ? 4 : 5) + (rear ? 3 : 0)) % 6;
    print(g, -8.837, 2.524, k * 0.922, 0.507, 0.78, PI / 2, prints[idx], 'print' + idx, 336);
  }
  bake(g, true, false);
  on(({ t, swing, speed }) => {
    straps.forEach((h, j) => {
      h.rotation.z = (p.userData.rear ? -1 : 1) * swing * (1 + 0.11 * sin(j));
      h.rotation.x = 0.009 * sin(t * 2.03 + j * 0.63) + speed * 0.0018 * sin(4.2 * t + j * 0.3);
    });
  });
}
