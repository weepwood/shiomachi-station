import { blossoms } from './corolla.js';
import { T, V, TAU, sin, cos, mat, ink, obj, seed, panel, canvas, rod, cyl, ball, arc } from './studio.js';
const r = seed(701816);
const pick = (arr) => arr[Math.floor(r(0, arr.length))];
export const bark = ink('bark');
function spray(count) {
  return canvas(384, 384, (c) => {
    // Each spray has a dark stem, leaf tips, buds and individual notched petals.
    c.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      let a = (i * TAU) / 5 + r(-0.31, 0.31);
      c.save();
      c.translate(192, 192);
      c.rotate(a);
      c.strokeStyle = '#885372';
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(-18, 71, 0, 143);
      c.stroke();
      for (let k = 0; k < 2; k++) {
        c.fillStyle = k ? '#9d8a40' : '#7b5743';
        c.beginPath();
        c.ellipse(11, 133 + k * 14, 10, 29, -0.66, 0, TAU);
        c.fill();
      }
      c.restore();
    }
    for (let j = 0; j < count; j++) {
      let angle = j * 2.4,
        extent = 141 * Math.sqrt(1 - j / count) * r(0.71, 1.05);
      c.save();
      c.translate(192 + cos(angle) * extent, 192 + sin(angle) * extent);
      c.rotate(angle);
      c.scale(r(0.49, 1.25), r(0.57, 1.09));
      const color = pick(['#ffd2de', '#ffddd9', '#fffdf2', '#fff5e5', '#ffa5bf', '#ffecf6']);
      for (let i = 0; i < 5; i++) {
        c.rotate(TAU / 5);
        c.fillStyle = i === 0 ? '#ffb8d1' : color;
        c.beginPath();
        c.moveTo(0, 0);
        c.bezierCurveTo(13, 8, 28, 44, 5, 36);
        c.lineTo(0, 29);
        c.lineTo(-4, 37);
        c.bezierCurveTo(-27, 41, -18, 8, 0, 0);
        c.fill();
        c.strokeStyle = '#b4406556';
        c.lineWidth = 1.45;
        c.stroke();
      }
      c.fillStyle = '#ef6084';
      c.beginPath();
      c.arc(0, 0, 8, 0, TAU);
      c.fill();
      for (let i = 0; i < 8; i++) {
        c.rotate(TAU / 8);
        c.fillStyle = '#ffd870';
        c.fillRect(6, 0, 8, 1.5);
        c.fillStyle = '#fff6cd';
        c.fillRect(12, -1, 4, 4);
      }
      c.restore();
    }
  });
}
const flowers = [29, 17, 9].map((n) =>
  ink('flower', { map: spray(n), side: T.DoubleSide, alphaTest: 0.395, alphaToCoverage: true }),
);
const palette = [0x9b6d96, 0xb889ad, 0xdc98b3, 0xffb7c1, 0xffcfd7, 0xffdddc, 0xffefe4, 0xfffbf1];
// Curved sprays have a rib, bent tips and a shallow cup so a sheet never
// vanishes edge-on. Ray-visible terminal flowers have separate geometry.
const curves = [0.19, -0.24, 0.28].map((depth, j) => {
  const geo = new T.PlaneGeometry(1, 1, 3, 3);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i);
    p.setZ(i, depth * (x * x + 1.36 * y * y - 0.2) + 0.163 * x * y + sin(6 * x + 3 * y + j) * 0.031);
  }
  geo.computeVertexNormals();
  return geo;
});
function bloom(g, x, y, z, s, light) {
  const card = panel(
    g,
    palette[Math.min(7, Math.max(0, Math.floor(light)))],
    x,
    y,
    z,
    s * r(0.84, 1.16),
    s,
    r(0, TAU),
    flowers[r() < 0.6 ? 0 : r() < 0.65 ? 1 : 2],
  );
  card.geometry = curves[flowers.indexOf(card.material)];
  card.rotateX(r(-1.33, 1.32));
  card.rotateZ(r(0, TAU));
}
function tuft(g, x, y, z, width, sun, sprigs) {
  const start = V(x, y, z);
  for (let j = 0; j < 6; j++) {
    const a = j * 2.399 + x + z * 0.3,
      d = width * (0.75 + 0.25 * cos(a * 3.12));
    const b = start.clone().add(V(0.52 * d * cos(a), 0.14 * width, 0.47 * d * sin(a)));
    const tip = start.clone().add(V(d * cos(a), (0.29 * sin(j + x) - 0.06) * width, 0.89 * d * sin(a)));
    sprigs.stem(start, b, 0.0087, 0x693744);
    sprigs.stem(b, tip, 0.0064, 0x703440, 0xba6053);
    sprigs.cluster(tip);
    const lateral = b
      .clone()
      .lerp(tip, 0.52)
      .add(V(0.091 * cos(a + 1.5), -0.141, 0.087 * sin(a + 1.5)));
    sprigs.stem(b, lateral, 0.0053, 0x75404a, 0xb14a55);
    sprigs.cluster(lateral);
  }
  for (let i = 0; i < 93; i++) {
    let a = r(0, TAU),
      d = Math.sqrt(r()) * width,
      dx = cos(a) * d,
      dz = sin(a) * d;
    const h = r(-0.56, 0.44) * width + 0.53 * (width - d);
    const k = sun + (1.51 * h) / width - (1.28 * dx) / width - (0.62 * dz) / width + r(-0.95, 1.14);
    bloom(g, x + dx, y + h, z + 0.89 * dz, r(0.193, 0.405) * (1.18 - (0.51 * d) / width), k);
  }
}
export function branches(g, trunk) {
  const tips = blossoms(),
    sprigs = blossoms();
  const rootCurve = new T.CatmullRomCurve3(
    [
      [0, 0.28, 0],
      [-0.11, 0.723, 0.07],
      [-0.63, 1.494, 0.092],
      [-0.552, 2.156, -0.031],
      [-0.074, 2.951, -0.4],
      [0.149, 4.097, -0.627],
      [-0.235, 4.602, -0.719],
    ].map((p) => V(...p)),
  );
  const levels = [0.356, 0.41, 0.604, 0.631, 0.797, 0.737, 0.473, 0.559, 0.494, 0.654, 0.858, 0.541];
  let id = 0;
  // Distinct, tapering scaffolds leave gaps through the centre of the tree.
  // End points are local to the circular planting bed. Low limbs stay on the sea side.
  for (const [x, y, z, radius, tilt] of [
    [2.77, 3.31, 2.396, 1.04, -0.52],
    [1.31, 3.86, 3.11, 0.84, -0.89],
    [-1.01, 4.56, 2.95, 0.98, -0.47],
    [2.74, 4.78, 0.69, 0.89, 0.52],
    [-0.22, 5.84, 1.12, 1.07, 1.2],
    [-1.11, 5.09, -0.52, 1.01, 0.91],
    [-2.57, 4.13, 0.27, 0.764, -0.19],
    [-2.16, 4.48, -1.54, 0.78, 0.11],
    [-0.57, 3.74, -2.47, 0.8, -0.18],
    [1.68, 4.54, -1.72, 0.9, 0.15],
    [0.53, 5.3, -0.32, 0.77, 0.51],
    [0.32, 3.69, 1.06, 0.64, -0.28],
  ]) {
    const root = rootCurve.getPoint(levels[id++]);
    const radius0 = y < 4.4 ? r(0.126, 0.19) : r(0.083, 0.148);
    const end = V(x, y - 0.13, z),
      bend = root.clone().lerp(end, 0.31),
      fork = root.clone().lerp(end, 0.695);
    bend.x += r(-0.214, 0.18);
    bend.y += r(0.074, 0.36);
    bend.z += r(-0.23, 0.21);
    fork.y += r(-0.14, 0.27);
    fork.x += r(-0.256, 0.185);
    fork.z += r(-0.174, 0.189);
    const tip = V(x * 1.18, y + 0.18, z * 1.17);
    const scaffold = [root, bend, fork, end, tip],
      axis = new T.CatmullRomCurve3(scaffold);
    trunk(
      g,
      scaffold.map((p) => p.toArray()),
      [radius0, radius0 * 0.745, 0.062, 0.024, 0.004],
      0x694246,
    );
    for (let i = 0; i < 7; i++) {
      const a = i * 2.399 + z,
        d = radius * (i === 0 ? 0.04 : r(0.41, 1.186));
      const X = x + cos(a) * d,
        Z = z + sin(a) * d * 0.94;
      const Y = Math.max(
        X < -0.9 || Z < -1.25 ? 3.52 : 2.71,
        y + r(-0.41, 0.54) - 0.46 * (d / radius - 0.5) + tilt * 0.49,
      );
      const foot = axis.getPoint(0.33 + 0.4 * (i / 7) + r(-0.03, 0.06)),
        point = V(X, Y, Z);
      const mid = foot.clone().lerp(point, 0.49);
      mid.x += r(-0.16, 0.16);
      mid.z += r(-0.18, 0.18);
      mid.y += r(-0.12, 0.18);
      const knuckle = mid.clone().lerp(point, 0.48);
      knuckle.y += r(-0.054, 0.135);
      knuckle.z += r(-0.12, 0.11);
      trunk(
        g,
        [foot.toArray(), mid.toArray(), knuckle.toArray(), [X, Y, Z], [X + 0.21 * cos(a), Y + 0.21, Z + 0.17 * sin(a)]],
        [r(0.021, 0.038), 0.022, 0.014, 0.008, 0.002],
        0x7b4550,
      );
      const Q = mid.clone().lerp(knuckle, 0.24);
      const sideTip = Q.clone().add(V(0.42 * cos(a + 1.21), r(0.14, 0.53), 0.414 * sin(a + 1.21)));
      tips.stem(mid, Q, 0.012, 0x643443);
      tips.stem(Q, sideTip, 0.009, 0x653541, 0x862d36);
      tips.cluster(sideTip);
      let sun = 3.89 + 0.99 * (Y - 4) - 0.31 * X - 0.12 * Z + r(-0.83, 0.74);
      tuft(g, X, Y, Z, r(0.44, 0.81) * radius, sun + 0.47, sprigs);
      // Slender, gravity-bent lateral shoots of varying length.
      for (let j = 0; j < 2; j++) {
        let length = r(0.26, 1.11) * (1.08 - 0.093 * (Y - 3));
        if (X < 0.6 && Z < -0.35) length = Math.min(length, Math.max(0.14, Y - 3.36));
        let side = a + r(-0.82, 0.82),
          l = r(0.27, 0.848);
        let dx = cos(side) * l,
          dz = sin(side) * l;
        if (Z + dz < -1.26 || X + dx < -1.6) length = Math.min(length, Y - 3.24);
        if (X + dx < -1.52) length = Math.max(0.046, Math.min(length, Y - 3.7));
        let end = [X + dx, Y - length, Z + dz];
        const spray = new T.CatmullRomCurve3([
          V(X, Y, Z),
          V(X + dx * 0.61, Y + 0.02, Z + dz * 0.61),
          V(X + dx * 0.92, Y - length * 0.38, Z + dz * 0.93),
          V(...end),
        ]);
        let last = point;
        for (let k = 1; k <= 9; k++) {
          const f = k / 9,
            P = spray.getPoint(f);
          tips.stem(last, P, 0.011 - 0.008 * f, 0x5c3844, 0x863445);
          last = P;
          if (k === 7 || k === 9 || k === 4) tips.cluster(P);
          if (k < 8 && r() < 0.87)
            bloom(
              g,
              P.x + r(-0.052, 0.05),
              P.y + r(-0.02, 0.059),
              P.z + r(-0.051, 0.06),
              r(0.14, 0.277) * (1.19 - 0.51 * f),
              sun + r(-0.8, 1.86) - f * 0.75,
            );
        }
      }
    }
  }
  // A short weeping bough reaches over the near corner of the flower bed.
  const arch = [
    [-0.55, 2.16, -0.031],
    [-0.91, 2.62, -0.38],
    [-1.06, 2.88, -1.13],
    [-1.45, 3.168, -1.76],
    [-1.53, 3.04, -2.37],
  ];
  trunk(g, arch, [0.093, 0.061, 0.043, 0.026, 0.004], 0x66343f);
  const parent = new T.CatmullRomCurve3(arch.map((p) => V(...p)));
  for (const [k, x, y, z] of [
    [0.49, -0.46, 2.37, -2.14],
    [0.55, -1.76, 2.52, -2.18],
    [0.71, -1.34, 2.06, -2.37],
    [0.83, -1.02, 2.39, -2.64],
    [0.88, -1.92, 2.51, -2.46],
    [0.95, -1.62, 2.29, -2.1],
    [0.63, -0.98, 2.67, -1.82],
  ]) {
    const start = parent.getPoint(k),
      end = V(x, y, z),
      p = start.clone().lerp(end, 0.49);
    p.y += 0.27;
    p.x -= 0.084;
    const curve = new T.CatmullRomCurve3([
      start,
      p,
      end
        .clone()
        .lerp(p, 0.56)
        .add(V(0.041, 0.03, 0.025)),
      end,
    ]);
    let last = start;
    for (let j = 1; j <= 14; j++) {
      const f = j / 14,
        P = curve.getPointAt(f);
      tips.stem(last, P, 0.011 - 0.008 * f, 0x562632, 0x974340);
      if (j % 2 === 0 || j > 10) {
        const off = P.clone().add(V(0.106 * cos(j * 2.4), -0.053, 0.087 * sin(j * 2.4)));
        tips.stem(P, off, 0.004, 0x763735);
        tips.cluster(off, true);
      }
      if (j % 3 === 1) tips.cluster(P, true);
      last = P;
    }
  }
  // Flowering spurs along the older wood bridge the spaces between tiers.
  for (const [a, b, c] of [
    [
      [-0.235, 4.6, -0.719],
      [-0.53, 4.85, -0.92],
      [-0.95, 5.16, -1.31],
    ],
    [
      [0.12, 4.02, -0.6],
      [0.68, 4.62, -0.12],
      [1.24, 4.94, 0.3],
    ],
    [
      [-0.064, 2.93, -0.4],
      [0.38, 3.51, -0.86],
      [1.26, 3.73, -1.19],
    ],
    [
      [-0.338, 2.54, -0.214],
      [-0.59, 3.27, 0.14],
      [-1.29, 3.72, 0.55],
    ],
    [
      [-0.112, 3.07, -0.42],
      [-0.74, 3.82, -0.41],
      [-1.41, 4.07, -0.68],
    ],
  ]) {
    trunk(g, [a, b, c], [0.062, 0.029, 0.004], 0x723831);
    const axis = new T.CatmullRomCurve3([a, b, c].map((v) => V(...v)));
    for (let j = 0; j < 8; j++) {
      const base = axis.getPoint(0.24 + j * 0.1),
        tip = base.clone().add(V(0.28 * cos(j * 2.4), r(0.135, 0.35), 0.27 * sin(j * 2.4)));
      tips.stem(base, tip, 0.008, 0x513348, 0x7b4957);
      tips.cluster(tip);
      for (let k = 0; k < 4; k++)
        bloom(g, tip.x + r(-0.09, 0.09), tip.y + r(-0.094, 0.06), tip.z + r(-0.11, 0.11), r(0.13, 0.279), r(1.58, 5.9));
    }
  }
  // Foreshortened racemes seen from beside the bench. These shoots
  // share a curved parent and carry individual pedicels down to the buds.
  const shoots = seed(399703);
  for (const limb of [
    [
      [-0.3, 2.593, -0.234],
      [-0.99, 3.18, -0.39],
      [-1.835, 3.429, -0.281],
      [-2.79, 3.045, 0.114],
    ],
    [
      [-0.051, 2.921, -0.41],
      [-0.46, 3.28, 0.293],
      [-1.16, 3.31, 1.12],
      [-1.696, 2.91, 1.668],
    ],
    [
      [-0.54, 2.216, -0.078],
      [0.09, 2.664, -0.86],
      [0.84, 3.18, -1.31],
      [1.228, 3.107, -2.331],
    ],
  ]) {
    trunk(g, limb, [0.079, 0.054, 0.031, 0.004], 0x59383c);
    const parent = new T.CatmullRomCurve3(limb.map((p) => V(...p)));
    for (let j = 0; j < 13; j++) {
      const f = 0.26 + j * 0.06;
      const base = parent.getPoint(f),
        angle = 2.4 * j,
        reach = shoots(0.28, 0.76),
        fall = shoots(0.048, 0.63);
      const line = new T.CatmullRomCurve3([
        base,
        base.clone().add(V(0.28 * reach * cos(angle), 0.141, 0.37 * reach * sin(angle))),
        base.clone().add(V(0.88 * reach * cos(angle), 0.094, 0.76 * reach * sin(angle))),
        base.clone().add(V(reach * cos(angle), -fall, reach * sin(angle))),
      ]);
      let last = base;
      for (let k = 1; k <= 9; k++) {
        const tip = line.getPoint(k / 9);
        tips.stem(last, tip, 0.012 - (0.009 * k) / 9, 0x663439, 0x793a40);
        if (k > 3) {
          const off = tip.clone().add(V(0.116 * cos(k * 2.4), shoots(-0.13, 0.071), 0.122 * sin(k * 2.413)));
          tips.stem(tip, off, 0.0037, 0x753636, 0xa63d54);
          tips.cluster(off, k === 9);
          if (k < 8 && shoots() < 0.82) bloom(g, tip.x, tip.y, tip.z, shoots(0.11, 0.22), shoots(2.8, 6.77));
        }
        last = tip;
      }
    }
  }
  tips.finish(g);
  sprigs.finish(g);
}
// A folded leaf with a central rib and translucent green tips, modelled in 3D.
const blade = new T.BufferGeometry();
blade.setAttribute(
  'position',
  new T.Float32BufferAttribute([0, 0, 0, -0.19, 0.48, 0.07, 0, 0.52, 0.17, 0.183, 0.43, 0.061, 0, 1, 0.05], 3),
);
blade.setIndex([0, 1, 2, 0, 2, 3, 1, 4, 2, 2, 4, 3]);
blade.computeVertexNormals();
const green = ink('leaf', { side: T.DoubleSide });
function leaf(g, x, y, z, h, a, tilt, tint) {
  const o = obj(g, blade, tint, x, y, z, green);
  o.rotation.order = 'YXZ';
  o.rotation.y = a;
  o.rotation.x = tilt;
  o.scale.set(h * 0.81, h, h);
}
export function herbarium(g) {
  for (let i = 0; i < 263; i++) {
    let a = r(0, TAU),
      radius = r(0.51, 1.5),
      x = cos(a) * radius,
      z = sin(a) * radius,
      h = r(0.19, 0.63);
    for (let j = 0; j < 8; j++)
      leaf(
        g,
        x,
        0.34,
        z,
        h * r(0.68, 1.13),
        a + j * 2.39,
        r(0.2, 1.54),
        pick([0x176045, 0x418333, 0x83b834, 0x084d42, 0x628535]),
      );
    if (i % 3 === 0) bloom(g, x, 0.37 + h * 0.68, z, r(0.099, 0.213), r(4, 7.9));
  }
  for (let i = 0; i < 14; i++) {
    let a = r(0, TAU),
      x = cos(a) * 1.35,
      z = sin(a) * 1.35,
      h = r(0.63, 1.45),
      l = r(-0.087, 0.087);
    if (i === 0 || i === 2) h += 0.42;
    let c = V(x + l, 0.35 + h, z);
    arc(g, 0x4e6821, [[x, 0.31, z], [x - 0.033, 0.36 + h * 0.64, z], c.toArray()], 0.011, mat, 6, 5);
    for (let j = 0; j < 5; j++) leaf(g, x + (l * j) / 5, 0.57 + h * j * 0.14, z, 0.26, a + j * 2.39, 1.05, 0x619523);
    let dir = V(cos(a), r(0.12, 0.68), sin(a)).normalize(),
      u = V(-sin(a), 0, cos(a)),
      v = dir.clone().cross(u);
    for (let j = 0; j < 14; j++) {
      let theta = (j * TAU) / 14;
      const along = u.clone().multiplyScalar(cos(theta)).addScaledVector(v, sin(theta));
      const p = c.clone().addScaledVector(along, 0.063);
      const o = ball(g, j % 2 ? 0xffcc29 : 0xff9720, ...p.toArray(), 0.018, 0.043, 0.014);
      o.quaternion.setFromUnitVectors(V(0, 1, 0), along);
    }
    ball(g, 0x743a1d, ...c.toArray(), 0.042);
  }
}
