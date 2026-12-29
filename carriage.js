// Small-gauge hardware is batched into the same movable parts as the shell.
import {
  PI,
  TAU,
  sin,
  cos,
  box,
  cyl,
  ball,
  arc,
  mat,
  metal,
  flat,
  deep,
  cream,
  navy,
  steel,
  iron,
  label,
  print,
  letters,
  ink,
  ring,
  rod,
} from './studio.js';
const brass = 0xd6b575,
  rim = 0xd7ddd2,
  dark = 0x102332,
  rubber = 0x243940;
export const moquette = ink('moquette');
function fastener(g, x, y, z, r = 0.012, c = rim) {
  cyl(g, c, x, y, z, r, 0.009, 6, metal).rotation.x = PI / 2;
}
export function nose(g, rear) {
  // Recessed removable panels, drip rail and the hinged vent in the brow.
  box(g, 0x17443e, 0, 3.459, 0.188, 2.49, 0.034, 0.083, 0.014, metal);
  box(g, 0xb1bfa7, 0, 3.466, 0.235, 2.436, 0.009, 0.015, 0, metal);
  for (const f of [-1, 1]) {
    for (let j = 0; j < 4; j++) {
      box(g, iron, 0.972 * f, 3.236 + j * 0.032, 0.184, 0.266, 0.017, 0.021);
      box(g, cream, 0.972 * f, 3.247 + j * 0.032, 0.196, 0.271, 0.007, 0.009);
    }
    box(g, navy, 1.177 * f, 2.54, 0.183, 0.024, 1.021, 0.024);
    box(g, steel, 1.187 * f, 2.54, 0.198, 0.011, 0.98, 0.017, 0, metal);
    for (let y of [2.011, 2.923]) fastener(g, 1.209 * f, y, 0.2);
    // Narrow stanchions either side of the windscreen, fixed inside the corner radius.
    arc(
      g,
      rim,
      [
        [f * 1.247, 2.073, 0.143],
        [f * 1.247, 2.117, 0.211],
        [f * 1.247, 2.516, 0.209],
        [f * 1.247, 2.564, 0.151],
      ],
      0.012,
      metal,
      9,
      6,
    );
    for (let x of [0.746, 1.164]) for (let y of [1.166, 1.532]) fastener(g, x * f, y, 0.213, 0.014);
    for (let j = 0; j < 3; j++) box(g, 0x072d34, 0.457 * f, 1.388 + j * 0.039, 0.186, 0.164, 0.022, 0.01);
    box(g, deep, f * 0.486, 1.035, 0.186, 0.433, 0.29, 0.012);
    box(g, 0x0e7167, f * 0.486, 1.039, 0.195, 0.416, 0.269, 0.012, 0, metal);
    for (let y of [0.971, 1.109]) fastener(g, 0.318 * f, y, 0.207, 0.013, brass);
    box(g, navy, 0.527 * f, 1.062, 0.211, 0.119, 0.041, 0.021, 0.009);
    box(g, steel, 0.527 * f, 1.068, 0.226, 0.091, 0.012, 0.013, 0, metal);
    // A ribbed step, sill guard and brake pipe unions.
    box(g, 0x243a47, 0.889 * f, 0.873, 0.205, 0.771, 0.041, 0.147, 0.011, metal);
    for (let j = 0; j < 3; j++) box(g, steel, 0.889 * f, 0.898, 0.169 + 0.04 * j, 0.713, 0.009, 0.014, 0, metal);
    for (let x of [0.592, 1.191]) box(g, iron, x * f, 0.812, 0.116, 0.046, 0.155, 0.135);
    box(g, 0xc1b090, 0.842 * f, 0.459, 0.125, 0.73, 0.033, 0.018, 0, metal);
    arc(
      g,
      0x262e37,
      [
        [0.704 * f, 0.82, 0.211],
        [0.716 * f, 0.596, 0.291],
        [0.572 * f, 0.392, 0.34],
        [0.506 * f, 0.467, 0.231],
      ],
      0.023,
      mat,
      13,
    );
    fastener(g, 0.703 * f, 0.801, 0.24, 0.044, brass);
    fastener(g, 0.503 * f, 0.482, 0.237, 0.037, f < 0 ? 0xb73328 : brass);
    box(g, rubber, 0.212 * f, 0.711, 0.411, 0.046, 0.184, 0.155);
    cyl(g, brass, 0.212 * f, 0.719, 0.458, 0.032, 0.235, 8, metal);
    for (let i = 0; i < 3; i++) fastener(g, f * (0.23 + 0.112 * i), 1.806, 0.189, 0.011, steel);
  }
  box(g, navy, 0, 1.502, 0.187, 0.431, 0.131, 0.015, 0.006);
  box(g, 0x0c594f, 0, 1.5, 0.195, 0.413, 0.116, 0.007, 0, metal);
  for (let f of [-1, 1]) fastener(g, f * 0.187, 1.5, 0.201, 0.009, brass);
  fastener(g, 0, 1.216, 0.196, 0.147, 0x113743);
  for (let j = 0; j < 10; j++)
    fastener(g, 0.114 * cos((TAU * j) / 10), 1.216 + 0.114 * sin((TAU * j) / 10), 0.216, 0.0048, brass);
  box(g, iron, 0, 0.608, 0.489, 0.405, 0.031, 0.134, 0.009, metal);
  cyl(g, steel, 0, 0.866, 0.444, 0.057, 0.112, 8, metal);
  box(g, dark, 0, 2.501, 0.185, 0.067, 1.173, 0.042);
  box(g, steel, -0.02, 2.501, 0.209, 0.009, 1.173, 0.011, 0, metal);
  for (let f of [-1, 1]) {
    box(g, 0x24444a, 0.549 * f, 3.026, 0.151, 0.984, 0.034, 0.051);
    box(g, 0x243643, 0.55 * f, 2.996, 0.153, 0.985, 0.022, 0.044);
  }
  // Depot working card behind the nearside pane.
  box(g, navy, -0.901, 2.087, 0.089, 0.288, 0.19, 0.049, 0.012);
  label(g, rear ? '12B' : '17A', -0.901, 2.091, 0.115, 0.26, 0.151, 0, '#f4e8bb', '#24343a', 0.93);
}
export function flank(g, side, rear) {
  box(g, deep, 0, 1.007, 0.045, 17.585, 0.046, 0.023, 0, metal);
  box(g, steel, 0, 3.377, 0.067, 17.59, 0.017, 0.045, 0, metal);
  for (let x of [-4.7, 4.7]) {
    // Thresholds remain within the loading gauge as the door leaves retract.
    box(g, iron, x, 1.052, -0.028, 1.36, 0.019, 0.142);
    for (let i = 0; i < 4; i++)
      box(g, i % 2 ? 0xe9cf6e : steel, x, 1.066, -0.068 + i * 0.035, 1.328, 0.008, 0.014, 0, metal);
    for (let f of [-1, 1]) {
      let dx = x + f * 0.686;
      box(g, rubber, dx, 2.098, 0.042, 0.028, 2.012, 0.025);
      box(g, 0xd0d1be, dx + f * 0.026, 2.091, 0.043, 0.019, 2.005, 0.021, 0, metal);
      for (let j = 0; j < 6; j++) fastener(g, dx + f * 0.026, 1.216 + j * 0.326, 0.059, 0.008);
      box(g, 0xe8d794, dx + f * 0.028, 1.191, 0.061, 0.036, 0.137, 0.014);
    }
    label(g, rear ? '2' : '1', x - 0.583, 3.214, 0.054, 0.133, 0.137, 0, '#eff6d3', '#184b52', 0.9);
    box(g, rubber, x + 0.611, 3.2, 0.05, 0.078, 0.088, 0.022);
    fastener(g, x + 0.611, 3.2, 0.072, 0.023, brass);
    const halo = x + 0.766;
    box(g, iron, halo, 1.486, 0.058, 0.103, 0.169, 0.029, 0.012, metal);
    fastener(g, halo, 1.499, 0.076, 0.041, 0xedbd50);
    fastener(g, halo, 1.499, 0.084, 0.023, 0xd4593a);
  }
  for (let x of [-8.606, -6.088, -3.811, -1.612, 1.612, 3.819, 6.214, 8.609]) {
    box(g, 0x1c5048, x, 1.354, 0.047, 0.009, 0.603, 0.01);
    for (let y of [1.084, 1.588]) fastener(g, x, y, 0.057, 0.009);
  }
  // Route box, an enamel car plate and louvers in the service hatch.
  box(g, rubber, 2.394, 3.191, 0.061, 1.151, 0.217, 0.081, 0.032);
  label(g, '普通    青 岬', 2.394, 3.193, 0.107, 1.087, 0.171, 0, '#fff5c4', '#172631', 0.795);
  box(g, deep, -2.658, 1.178, 0.053, 0.72, 0.211, 0.017);
  for (let k = 0; k < 4; k++) box(g, iron, -2.658, 1.115 + 0.043 * k, 0.068, 0.61, 0.015, 0.016);
  label(g, '形式 SN1200 ｜ 汐凪', 7.45, 1.144, 0.057, 0.765, 0.081, 0, '#e5c881', '#18313a');
  for (let x of [-6.614, 6.614]) {
    box(g, 0xe1d7b2, x, 3.226, 0.061, 0.522, 0.086, 0.042, 0.017);
    for (let j = 0; j < 3; j++) box(g, deep, x, 3.205 + 0.02 * j, 0.084, 0.451, 0.009, 0.012);
  }
}
export function doorleaf(g, f) {
  box(g, steel, 0.261 * f, 1.396, 0.038, 0.031, 0.37, 0.01, 0, metal);
  for (let y of [1.121, 1.602, 2.934]) for (let k of [-1, 1]) fastener(g, k * 0.255, y, 0.041, 0.009);
  box(g, iron, 0, 1.101, 0.039, 0.612, 0.065, 0.009, 0, metal);
  label(g, 'ひらく時はご注意', 0, 1.799, 0.047, 0.405, 0.067, 0, '#94514a', '#f5e4c7', 0.773);
  box(g, dark, -0.284 * f, 2.024, 0.043, 0.02, 1.751, 0.016);
  box(g, 0xf4b53c, -0.285 * f, 1.798, 0.055, 0.015, 0.512, 0.009);
}
export function brakes(g, x, k) {
  // Slack adjuster, hydraulic cylinders, suspension links and the brake shoe.
  for (let f of [-1, 1]) {
    const u = x + f * 0.89;
    rod(g, 0x1b333e, [u, 0.39, k * 0.884], [u + f * 0.425, 0.715, k * 0.894], 0.034, mat, 8);
    rod(g, steel, [u + f * 0.259, 0.586, k * 0.892], [u + f * 0.474, 0.783, k * 0.892], 0.02, metal, 8);
    cyl(g, 0x967448, u + f * 0.425, 0.715, k * 0.904, 0.067, 0.044, 10, metal).rotation.x = PI / 2;
    box(g, 0x343537, u + f * 0.439, 0.441, k * 0.587, 0.071, 0.238, 0.135, 0.012, metal);
    arc(
      g,
      navy,
      [
        [u, 0.69, k * 0.736],
        [u + 0.18 * f, 0.836, k * 0.905],
        [x, 0.881, k * 0.939],
        [x + 0.116, 0.62, k * 0.951],
      ],
      0.022,
      mat,
      10,
      5,
    );
    box(g, 0xcac5ae, u, 0.79, k * 0.829, 0.236, 0.061, 0.02);
  }
  box(g, iron, x, 0.456, k * 0.813, 0.471, 0.094, 0.101, 0.019, metal);
  rod(g, 0x835547, [x - 0.39, 0.42, k * 0.823], [x + 0.39, 0.42, k * 0.823], 0.026, metal);
}
export function windowsill(g, x, w) {
  for (let j of [-1, 1]) {
    box(g, iron, x + j * (w / 2 - 0.048), 2.81, 0.084, 0.062, 0.101, 0.019);
    fastener(g, x + j * (w / 2 - 0.048), 2.814, 0.097, 0.011);
  }
  box(g, rim, x, 2.828, 0.081, w - 0.03, 0.009, 0.02, 0, metal);
  box(g, 0x98764b, x, 1.843, 0.074, w - 0.04, 0.012, 0.042, 0, metal);
  box(g, iron, x, 2.774, -0.016, 0.109, 0.019, 0.067, 0, metal);
}
