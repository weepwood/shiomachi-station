import { nose, flank, doorleaf, brakes, windowsill } from './carriage.js';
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
import { cabin, furnish } from './interior.js';
import { state, ease, pulse } from './timetable.js';
const route = '#182b36',
  rubber = 0x142830,
  mint = 0x12917d;
// A round-cornered strip of glazing with a visible gasket and steel edging.
function pane(p, x, y, z, w, h, r, glass = true) {
  let q = group(p, x, y, z);
  const rect = (s) => {
    let a = new T.Shape(),
      u = w / 2 + s,
      v = h / 2 + s,
      b = r + s;
    a.moveTo(-u + b, -v);
    a.lineTo(u - b, -v);
    a.quadraticCurveTo(u, -v, u, -v + b);
    a.lineTo(u, v - b);
    a.quadraticCurveTo(u, v, u - b, v);
    a.lineTo(-u + b, v);
    a.quadraticCurveTo(-u, v, -u, v - b);
    a.lineTo(-u, -v + b);
    a.quadraticCurveTo(-u, -v, -u + b, -v);
    return a;
  };
  if (glass) obj(q, new T.ShapeGeometry(rect(0.005), 5), 0x365269, 0, 0, -0.015, glaze);
  for (let [a, b, c] of [
    [0.037, -0.006, rubber],
    [0.054, 0.037, steel],
  ]) {
    let path = rect(a);
    path.holes.push(rect(b));
    obj(
      q,
      new T.ExtrudeGeometry(path, { depth: 0.049, bevelEnabled: false, curveSegments: 4 }),
      c,
      0,
      0,
      -0.047,
      metal,
    );
  }
}
function cabFace(p, vehicle) {
  const g = group(p, 8.81, 0, 0, PI / 2);
  nose(g, p.userData.rear);
  // The two vertical corner posts and the lintel are solid. Leave a sight line into the driving desk.
  box(g, green, 0, 1.29, -0.036, 2.772, 1.047, 0.434, 0.132, metal);
  box(g, cream, 0, 1.802, -0.025, 2.775, 0.198, 0.421, 0.074, metal);
  box(g, red, 0, 1.705, -0.018, 2.764, 0.058, 0.422, 0.028, metal);
  box(g, 0xe0be70, 0, 1.644, -0.014, 2.765, 0.019, 0.409, 0.009, metal);
  box(g, deep, 0, 0.826, -0.02, 2.63, 0.14, 0.371, 0.048, metal);
  box(g, cream, 0, 3.296, -0.028, 2.763, 0.356, 0.425, 0.111, metal);
  box(g, green, 0, 3.557, -0.086, 2.665, 0.251, 0.52, 0.116, metal);
  for (let f of [-1, 1]) {
    box(g, cream, 1.266 * f, 2.514, -0.027, 0.237, 1.369, 0.427, 0.093, metal);
    box(g, navy, 1.14 * f, 2.495, 0.111, 0.072, 1.23, 0.1, 0.027);
    pane(g, 0.59 * f, 2.498, 0.183, 1.084, 1.16, 0.118);
    box(g, rubber, 0.034 * f, 2.505, 0.151, 0.067, 1.231, 0.076);
    box(g, iron, 0.59 * f, 3.027, 0.129, 1.04, 0.073, 0.01);
    box(g, 0x316070, 0.59 * f, 2.976, 0.108, 1.04, 0.064, 0.01);
    // Wiper arms and rubber blades.
    let ax = f * 0.895;
    const mount = group(vehicle, 9.018, 1.884, -ax, PI / 2),
      w = group(mount);
    w.name = 'Wiper';
    rod(w, navy, [0, 0, 0], [f * 0.51 - ax, 0.31, 0.005], 0.015);
    rod(w, steel, [0, 0, 0.009], [f * 0.512 - ax, 0.29, 0.012], 0.008);
    rod(w, rubber, [f * 0.346 - ax, 0.079, 0.009], [f * 0.751 - ax, 0.657, 0.009], 0.018);
    bake(w);
    on(({ t }) => {
      w.rotation.z = -f * 0.592 * pulse(6.18, 7.07, 7.176, 8.071, t);
    });
    cyl(g, iron, ax, 1.878, 0.226, 0.038, 0.054).rotation.x = PI / 2;
    // A fluted, recessed lamp, chromed rim and a small separate tail marker.
    let x = f * 0.957;
    box(g, deep, x, 1.349, 0.176, 0.568, 0.441, 0.062, 0.029, metal);
    for (let [j, z, col] of [
      [0.201, 0.219, 0x94b1aa],
      [0.174, 0.235, 0x192635],
      [0.141, 0.248, 0xffe6a5],
    ]) {
      let lamp = cyl(g, col, x, 1.347, z, j, 0.035, 32, j < 0.15 ? flat : metal);
      lamp.rotation.x = PI / 2;
      if (j < 0.15) lamp.tint.set(p.userData.rear ? 0xe46948 : 0xffefa4);
    }
    for (let j = 0; j < 6; j++)
      rod(g, 0xc68d42, [x - 0.081 + j * 0.031, 1.24, 0.267], [x - 0.081 + j * 0.031, 1.447, 0.267], 0.004);
    ring(g, cream, x, 1.347, 0.26, 0.154, 0.012, metal);
    ring(g, steel, x, 1.347, 0.236, 0.193, 0.012, metal);
    let marker = cyl(g, p.userData.rear ? 0xff2e0b : 0x923b27, 0.608 * f, 1.27, 0.202, 0.069, 0.061, 18, flat);
    marker.rotation.x = PI / 2;
    ring(g, steel, 0.608 * f, 1.27, 0.232, 0.073, 0.008, metal);
    arc(
      g,
      steel,
      [
        [f * 1.14, 1.018, 0.181],
        [f * 1.14, 1.018, 0.267],
        [f * 0.756, 1.018, 0.267],
        [f * 0.756, 1.018, 0.182],
      ],
      0.017,
      metal,
    );
    box(g, iron, 0.815 * f, 0.641, 0.003, 0.937, 0.373, 0.217, 0.061, metal);
    for (let j = 0; j < 4; j++) box(g, navy, (0.587 + j * 0.112) * f, 0.663, 0.125, 0.079, 0.165, 0.015);
    for (let j = 0; j < 3; j++) cyl(g, steel, (0.5 + j * 0.316) * f, 0.518, 0.129, 0.019, 0.02, 8).rotation.x = PI / 2;
    arc(
      g,
      rubber,
      [
        [0.482 * f, 0.976, 0.185],
        [0.495 * f, 0.715, 0.254],
        [0.353 * f, 0.483, 0.18],
        [0.238 * f, 0.613, 0.155],
      ],
      0.031,
      mat,
      12,
    );
  }
  box(g, navy, 0, 3.29, 0.194, 1.437, 0.314, 0.071, 0.035, metal);
  print(
    g,
    0,
    3.29,
    0.234,
    1.334,
    0.24,
    0,
    (c, w, h) => {
      c.fillStyle = route;
      c.fillRect(0, 0, w, h);
      letters(c, '普通', 120, 68, 71, '#ffe9b7');
      letters(c, '青  岬', 508, 52, 82, '#fafae7');
      letters(c, 'AOMISAKI', 508, 115, 28, '#ffefc8');
    },
    'destination' + p.userData.rear,
  );
  label(g, p.userData.rear ? '1202' : '1201', 0, 1.498, 0.203, 0.317, 0.103, 0, '#ffe6bc', null, 0.92);
  ring(g, 0xe9ba60, 0, 1.216, 0.208, 0.139, 0.015, metal);
  for (let k = 0; k < 3; k++)
    arc(
      g,
      cream,
      [
        [-0.105, 1.184 + k * 0.035, 0.216],
        [-0.04, 1.196 + k * 0.035, 0.216],
        [0.035, 1.176 + k * 0.035, 0.216],
        [0.098, 1.19 + k * 0.035, 0.216],
      ],
      0.009,
      flat,
    );
  box(g, navy, 0, 0.71, 0.077, 0.585, 0.326, 0.418, 0.064);
  box(g, iron, 0, 0.716, 0.37, 0.34, 0.22, 0.34, 0.04);
  box(g, 0x333736, 0, 0.764, 0.564, 0.424, 0.171, 0.131, 0.03);
  box(g, rubber, 0, 0.744, 0.631, 0.211, 0.085, 0.019);
  for (let f of [-1, 1]) rod(g, steel, [f * 0.27, 0.897, 0.156], [f * 0.18, 0.73, 0.392], 0.018);
}
function glowLights(p) {
  const tex = canvas(128, 128, (c) => {
    let g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, '#fffadc');
    g.addColorStop(0.16, '#ffe7a8b4');
    g.addColorStop(0.4, '#ffb85739');
    g.addColorStop(1, '#ffb55700');
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  for (let f of [-1, 1]) {
    let s = new T.Sprite(
      new T.SpriteMaterial({
        map: tex,
        color: 0xfff7cd,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    );
    s.position.set(9.137, 1.349, 0.957 * f);
    p.add(s);
    s.layers.enable(1);
    on(({ x }) => {
      const scale = 1.036 + Math.max(0, -x) * 0.0164;
      s.scale.set(scale, scale, 1);
    });
  }
}
function exterior(p) {
  const g = group(p);
  g.name = 'EnamelShell';
  g.userData.rear = p.userData.rear;
  cabFace(g, p);
  box(g, 0x616e73, 0, 0.941, 0, 17.69, 0.141, 2.749, 0.041, metal);
  box(g, 0x81878a, 0, 1.013, 0, 17.57, 0.074, 2.696);
  box(g, 0xa0b2ad, -0.026, 3.523, 0, 17.775, 0.443, 2.754, 0.204, metal);
  box(g, 0x2e6b62, 0, 3.426, 0, 17.765, 0.229, 2.772, 0.086, metal);
  for (let k of [-1, 1]) {
    let side = group(g, 0, 0, 1.344 * k, k === 1 ? 0 : PI);
    flank(side, k, p.userData.rear);
    for (let [a, b, n] of [
      [-8.805, -5.387, 2],
      [-4.013, 4.013, 5],
      [5.387, 8.805, 2],
    ]) {
      const w = b - a,
        o = (a + b) * 0.5;
      box(side, green, o, 1.34, -0.002, w, 0.746, 0.095, 0, metal);
      box(side, red, o, 1.701, 0.002, w, 0.046, 0.096, 0, metal);
      box(side, 0xffc86d, o, 1.65, 0.045, w, 0.013, 0.007);
      box(side, cream, o, 1.789, 0, w, 0.143, 0.094, 0, metal);
      for (let i = 0; i < n; i++) {
        let step = w / n,
          x = a + (i + 0.5) * step;
        for (let j of [-1, 1]) box(side, cream, x + j * (step * 0.5 - 0.057), 2.46, 0, 0.115, 1.232, 0.088, 0, metal);
        windowsill(side, x, step - 0.293);
        pane(side, x, 2.46, 0.046, step - 0.293, 1.159, 0.093);
        box(side, steel, x, 2.81, 0.051, step - 0.319, 0.037, 0.046);
        box(side, rubber, x, 2.78, 0.023, step - 0.318, 0.016, 0.052);
        box(side, iron, x, 1.864, 0.051, step - 0.204, 0.024, 0.079);
      }
    }
    box(side, cream, 0, 3.199, -0.005, 17.56, 0.273, 0.099, 0, metal);
    box(side, deep, 0, 3.344, 0.042, 17.589, 0.045, 0.048, 0.014);
    for (let x of [-4.7, 4.7]) {
      for (let f of [-1, 1]) box(side, steel, x + f * 0.679, 2.076, 0.01, 0.044, 2.048, 0.104, 0, metal);
      box(side, iron, x, 3.115, 0.006, 1.396, 0.063, 0.086);
      box(side, navy, x, 3.239, 0.063, 0.307, 0.09, 0.05, 0.023);
      box(side, 0x8a8370, x, 1.052, 0.012, 1.4, 0.016, 0.223);
    }
    label(side, '汐 凪 電 鉄', 0.015, 1.406, 0.05, 0.99, 0.16, 0, '#fff7dd', null, 0.84);
    label(side, p.userData.rear ? '1202' : '1201', -6.64, 1.25, 0.051, 0.556, 0.143, 0, '#fff5db', null, 0.88);
    for (let x of [-7.44, 6.343])
      for (let j = 0; j < 5; j++) box(side, deep, x, 1.129 + 0.039 * j, 0.053, 0.597, 0.021, 0.022);
  }

  for (let k of [-1, 1]) box(g, cream, -8.928, 2.6, k * 0.931, 0.126, 1.732, 0.898, 0.051);
  box(g, iron, -8.968, 3.297, 0, 0.069, 0.315, 1.2);
  for (let i = 0; i < 7; i++) box(g, 0x9caaa7, -8.1 + i * 2.59, 3.75, 0, 0.044, 0.031, 2.314);
  for (let j of [-5.655, -1.265, 5.3]) {
    box(g, 0xb4bfbb, j, 3.949, 0, 2.084, 0.371, 1.596, 0.078, metal);
    for (let k of [-1, 1]) {
      cyl(g, iron, j + k * 0.436, 4.14, 0, 0.372, 0.04, 24);
      for (let i = -5; i <= 5; i++) box(g, 0x899a9b, j + k * 0.436, 4.162, i * 0.058, 0.592, 0.017, 0.019);
      for (let i = 0; i < 7; i++) box(g, iron, j, 3.85 + 0.033 * i, k * 0.8, 1.677, 0.018, 0.01);
    }
  }
  // Diamond pantograph, insulators and continuous carbon contact bar.

  {
    const g = group(p);
    g.name = 'Pantograph';
    let x = 2.186;
    for (let k of [-1, 1]) {
      for (let a of [-0.83, 0.83])
        for (let j = 0; j < 5; j++) cyl(g, 0xc4d2cc, x + a, 3.78 + j * 0.042, k * 0.477, 0.086, 0.034, 10);
      box(g, iron, x, 3.993, k * 0.477, 1.88, 0.068, 0.061);
      for (let f of [-1, 1]) {
        rod(g, navy, [x, 4.01, k * 0.438], [x + f * 0.88, 4.655, k * 0.356], 0.036);
        rod(g, iron, [x + f * 0.88, 4.655, k * 0.356], [x, 5.207, k * 0.338], 0.03);
      }
    }
    box(g, navy, x, 5.247, 0, 0.13, 0.072, 1.636);
    for (let k of [-1, 1]) rod(g, iron, [x, 5.242, k * 0.794], [x, 5.133, k * 0.98], 0.029);
    bake(g);
    on(({ t }) => {
      // Cancel the body tilt at the carbon shoe, so it maintains contact with the wire.
      const f = p.userData.rear ? -1 : 1;
      const s = suspension(state(t), f);
      g.scale.y = (5.254 - s.y - s.pitch * x) / 5.254;
      g.rotation.x = -s.roll;
    });
  }
  bake(g);
  if (!p.userData.rear) glowLights(p);
}

function sliders(p) {
  let rear = p.userData.rear;
  for (let k of [-1, 1]) {
    const opens = rear ? k < 0 : k > 0;
    for (let f of [-1, 1]) {
      const x = f * 4.7,
        side = group(p, x, 0, k * 1.293, k > 0 ? 0 : PI);
      const lamp = group(side);
      box(lamp, 0xffbe3c, 0, 3.235, 0.135, 0.224, 0.048, 0.013, 0, flat);
      bake(lamp, false);
      on(({ t }) => (lamp.visible = opens && t >= 17.5 && t < 48.16 && (t < 44 || t % 0.52 < 0.334)));
      for (let sign of [-1, 1]) {
        let d = group(side, sign * 0.329, 0, 0);
        d.name = opens ? 'PlatformDoor' : 'SeaDoor';
        box(d, green, 0, 1.382, 0, 0.657, 0.645, 0.071, 0.012, metal);
        box(d, red, 0, 1.708, 0, 0.657, 0.047, 0.076);
        box(d, cream, 0, 1.788, 0, 0.657, 0.12, 0.072);
        box(d, cream, 0, 2.974, 0, 0.657, 0.255, 0.072);
        for (let j of [-1, 1]) box(d, cream, j * 0.276, 2.354, 0, 0.107, 1.057, 0.071);
        pane(d, 0, 2.35, 0.028, 0.451, 0.991, 0.076);
        box(d, rubber, -sign * 0.321, 2.078, 0, 0.024, 2.022, 0.092);
        for (let j of [-1, 1]) {
          box(d, 0xbec8ba, 0, 1.435, -0.044, 0.625, 0.734, 0.032);
          box(d, steel, 0, 1.167, j * 0.048, 0.594, 0.174, 0.029);
          box(d, yellow, sign * 0.228, 1.791, j * 0.044, 0.067, 0.058, 0.012);
        }
        box(d, cream, sign * 0.307, 2.014, -0.052, 0.023, 1.922, 0.022);
        box(d, 0xffb534, sign * 0.297, 2.046, -0.063, 0.046, 1.929, 0.006);
        for (let j = 0; j < 18; j++)
          box(d, 0x152e34, sign * 0.297, 1.148 + j * 0.105, -0.064, 0.037, 0.054, 0.008).rotation.z = -0.31;
        label(d, 'ドアにご注意', 0, 1.697, -0.064, 0.474, 0.079, PI, '#fff8c4', '#b14732', 0.741);
        doorleaf(d, sign);
        bake(d);
        if (opens)
          on(({ door, t }) => {
            d.position.x = sign * (0.329 + door * 0.659);
            // Seal sits flush after locking, then retreats into the door pocket.
            d.position.z = -0.009 * pulse(17.75, 18, 47.84, 48.04, t);
          });
      }
    }
  }
}
function trucks(parent) {
  const g = group(parent);
  g.name = 'RunningGear';
  for (let x of [-3.43, -1.69, 1.53, 3.48]) {
    box(g, iron, x, 0.674, 0, 1.522, 0.46, 1.59, 0.052);
    for (let side of [-1, 1])
      for (let j = 0; j < 9; j++) box(g, navy, x, 0.516 + j * 0.036, side * 0.802, 1.287, 0.023, 0.034);
  }
  for (let x of [-6.31, 6.31]) {
    for (let k of [-1, 1]) {
      brakes(g, x, k);
      box(g, 0x405059, x, 0.677, k * 0.74, 3.179, 0.263, 0.152, 0.06);
      box(g, navy, x, 0.686, k * 0.838, 1.06, 0.294, 0.25, 0.062);
      for (let a of [-0.89, 0.89]) {
        box(g, iron, x + a, 0.468, k * 0.751, 0.413, 0.376, 0.194, 0.06);
        cyl(g, 0x697978, x + a, 0.478, k * 0.864, 0.133, 0.07, 18, metal).rotation.x = PI / 2;
        for (let j = 0; j < 6; j++)
          cyl(g, navy, x + a, 0.478 + 0.093 * sin((j * PI) / 3), k * 0.907, 0.025, 0.039, 6).rotation.x = PI / 2;
        for (let j = 0; j < 6; j++)
          ring(g, 0x30393b, x + 0.57 * a, 0.51 + j * 0.055, k * 0.781, 0.122, 0.026, metal, 12).rotation.x = PI / 2;
      }
    }
    for (let a of [-0.89, 0.89]) {
      let w = group(parent, x + a, 0.48, 0);
      w.name = 'Axle';
      cyl(w, navy, 0, 0, 0, 0.082, 1.466).rotation.x = PI / 2;
      for (let k of [-1, 1]) {
        cyl(w, 0x43494c, 0, 0, 0.56 * k, 0.41, 0.132, 32, metal).rotation.x = PI / 2;
        cyl(w, 0x272d31, 0, 0, 0.49 * k, 0.449, 0.032, 32, metal).rotation.x = PI / 2;
        ring(w, 0x899090, 0, 0, 0.624 * k, 0.384, 0.018, metal);
        for (let j = 0; j < 8; j++)
          cyl(w, navy, 0.241 * cos((j * PI) / 4), 0.241 * sin((j * PI) / 4), 0.634 * k, 0.049, 0.015, 10).rotation.x =
            PI / 2;
      }
      bake(w);
      on(({ x }) => (w.rotation.z = ((parent.rotation.y ? -1 : 1) * (18.3 - x)) / 0.41));
    }
  }
  bake(g);
}
// The wheelsets are constrained to the rail. Only the sprung mass rocks.
// Sample joint disturbances at the leading and trailing trucks in distance space.
function suspension({ x, t, speed, accel, rebound }, f) {
  const phase = x - 18.3 + f * 9.3;
  function shock(u) {
    const p = ((u + 1122.43) % 6.1) / 6.1;
    return Math.sin(p * TAU * 2) * Math.exp(-5 * p) * speed * 0.00082;
  }
  let lead = shock(phase + 6.31 + 0.89) + shock(phase + 6.31 - 0.89);
  let tail = shock(phase - 6.31 + 0.89) + shock(phase - 6.31 - 0.89);
  let y = 0.009 * rebound + 0.5 * (lead + tail) + speed * 0.00032 * sin(t * 5.1 + f);
  let pitch = f * (0.00167 * accel - 0.0014 * rebound + (lead - tail) / 12.62);
  let roll = 0.000403 * speed * sin(t * 3.05 + f) + 0.000165 * speed * sin(phase * 0.83);
  return { y, roll, pitch };
}
export function train() {
  const root = group(scene);
  root.name = 'Shiomachi';
  on(({ x }) => (root.position.x = x - 18.3));
  for (let f of [1, -1]) {
    let base = group(root, f * 9.3, 0, 0, f > 0 ? 0 : PI),
      p = group(base);
    base.name = f > 0 ? 'SN1201' : 'SN1202';
    p.name = 'Carbody';
    p.userData.rear = f < 0;
    trucks(base);
    exterior(p);
    sliders(p);
    furnish(p);
    cabin(p);
    on((sample) => {
      const s = suspension(sample, f);
      p.position.y = s.y;
      p.rotation.z = s.pitch;
      p.rotation.x = s.roll;
    });
  }
  const link = group(root);
  for (let i = 0; i < 9; i++) {
    let x = (i - 4) * 0.073;
    for (let f of [-1, 1]) box(link, i % 2 ? iron : navy, x, 2.109, 0.613 * f, 0.077, 2.35, 0.18, 0.024);
    box(link, i % 2 ? iron : navy, x, 3.21, 0, 0.078, 0.168, 1.303);
  }
  box(link, iron, 0, 1, 0, 0.848, 0.1, 1.44);
  for (let j = -4; j <= 4; j++) box(link, 0x859394, j * 0.104, 1.052, 0, 0.099, 0.021, 1.044, 0, metal);
  for (let f of [-1, 1]) rod(link, steel, [-0.398, 1.946, 0.432 * f], [0.398, 1.946, 0.432 * f], 0.019, metal);
  bake(link);
  return root;
}
