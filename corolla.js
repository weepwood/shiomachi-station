import { T, V, TAU, sin, cos, seed, ink, obj } from './studio.js';
// Blossom sprays built in local coordinates. All petals, filaments, buds and
// opening bronze leaves share a single indexed mesh and a single wind field.
const silk = ink('silk', { side: T.DoubleSide });
export function blossoms() {
  const rand = seed(12246),
    positions = [],
    colors = [],
    indices = [],
    palette = new Map();
  function vertex(p, tint) {
    if (!palette.has(tint)) palette.set(tint, new T.Color(tint));
    const c = palette.get(tint);
    colors.push(c.r, c.g, c.b);
    positions.push(p.x, p.y, p.z);
    return positions.length / 3 - 1;
  }
  function basis(direction) {
    const u = direction
      .clone()
      .cross(Math.abs(direction.y) > 0.98 ? V(0, 0, 1) : V(0, 1, 0))
      .normalize();
    return [u, direction.clone().cross(u)];
  }
  function stem(a, b, size, c, d = c) {
    const [u, v] = basis(b.clone().sub(a).normalize()),
      n = positions.length / 3;
    for (let j = 0; j < 3; j++) {
      const w = u
        .clone()
        .multiplyScalar(size * cos((TAU * j) / 3))
        .addScaledVector(v, size * sin((TAU * j) / 3));
      vertex(a.clone().add(w), c);
      vertex(b.clone().addScaledVector(w, 0.65), d);
      const i = n + j * 2,
        k = n + ((j + 1) % 3) * 2;
      indices.push(i, i + 1, k, k, i + 1, k + 1);
    }
  }
  function flower(P, dir, R, detail, bud) {
    const [u, v] = basis(dir);
    const tone = rand(),
      rim = tone > 0.65 ? 0xfffff2 : tone > 0.32 ? 0xffe9ed : 0xffcdda;
    const phase = rand(0, TAU);
    for (let j = 0; j < 5; j++) {
      const a = (j * TAU) / 5 + phase + rand(-0.094, 0.094);
      const rad = u.clone().multiplyScalar(cos(a)).addScaledVector(v, sin(a));
      const side = dir.clone().cross(rad);
      const L = R * rand(0.89, 1.14),
        tilt = bud ? 1.01 : rand(0.11, 0.49);
      const point = (x, y, z, c) =>
        vertex(
          P.clone()
            .addScaledVector(rad, x * L * (bud ? 0.36 : 1))
            .addScaledVector(side, y * L * (bud ? 0.53 : 1))
            .addScaledVector(dir, (z + x * tilt) * L),
          c,
        );
      const n = point(0, 0, 0, 0xd13865);
      point(0.42, -0.313, 0.098, bud ? 0xcb3a60 : 0xfa96ae);
      point(0.59, 0, -0.04, bud ? 0xf06191 : 0xffc2d1);
      point(0.42, 0.321, 0.116, bud ? 0xce3f66 : 0xffa6b2);
      point(0.826, -0.378, 0.102, rim);
      point(1.01, -0.17, 0.083, rim);
      point(0.863, 0, 0.039, bud ? 0xf48ba1 : rim);
      point(1, 0.183, 0.133, rim);
      point(0.804, 0.39, 0.17, rim);
      for (const i of [0, 1, 2, 0, 2, 3, 1, 4, 2, 2, 4, 5, 2, 5, 6, 2, 6, 7, 2, 7, 8, 2, 8, 3]) indices.push(n + i);
    }
    if (bud) return;
    for (let j = 0; j < (detail ? 11 : 4); j++) {
      const a = j * 2.4,
        pos = P.clone()
          .addScaledVector(u, R * 0.224 * cos(a))
          .addScaledVector(v, R * 0.224 * sin(a))
          .addScaledVector(dir, rand(0.18, 0.44) * R);
      if (detail) stem(P, pos, R * 0.012, 0xdf6f57, 0xfff4a6);
      const n = vertex(pos.clone().addScaledVector(u, -R * 0.055), 0xffac36);
      vertex(pos.clone().addScaledVector(u, R * 0.055), 0xffe280);
      vertex(pos.clone().addScaledVector(v, R * 0.089), 0xfff99c);
      vertex(pos.clone().addScaledVector(dir, R * 0.077), 0xffc045);
      indices.push(n, n + 1, n + 2, n, n + 3, n + 1, n + 2, n + 3, n);
    }
  }
  function leaf(P, normal, scale) {
    const [u, v] = basis(normal);
    const warm = rand() > 0.58;
    const point = (l, w, h, c) =>
      vertex(
        P.clone()
          .addScaledVector(normal, scale * l)
          .addScaledVector(u, scale * w)
          .addScaledVector(v, scale * h),
        c,
      );
    let edge = null;
    for (let i = 0; i <= 8; i++) {
      const f = i / 8,
        w = Math.pow(sin(Math.PI * f), 0.85) * 0.158 * (1.16 - 0.42 * f) * (i % 2 ? 0.89 : 1);
      const h = 0.104 * sin(f * 3.78) - 0.023 * f;
      const row = point(f, -w, h, warm ? 0xae4925 : 0x898036);
      point(f, w * 0.01, h + w * 0.22, warm ? 0xe5924b : 0xccc050);
      point(f, w, h - 0.18 * w, warm ? 0x9b3729 : 0x768130);
      if (edge !== null)
        indices.push(
          edge,
          edge + 1,
          row,
          row,
          edge + 1,
          row + 1,
          edge + 1,
          edge + 2,
          row + 1,
          row + 1,
          edge + 2,
          row + 2,
        );
      edge = row;
    }
  }
  function cluster(p, details = false) {
    const a0 = rand(0, TAU),
      count = details ? rand(4, 7) : rand(2, 4);
    for (let i = 0; i < count; i++) {
      const a = a0 + i * 2.4;
      const dir = V(cos(a), rand(-1.53, 0.4), sin(a)).normalize();
      const q = p.clone().addScaledVector(dir, rand(0.048, 0.113));
      stem(p, q, 0.0022, 0x7f313a, 0xbc4555);
      const bud = rand() < 0.19;
      flower(q, dir, rand(0.021, 0.037) * (bud ? 0.69 : 1), details, bud);
      if (i === 1 && rand() < 0.67)
        leaf(p, V(cos(a + 0.6), rand(-0.48, 0.51), sin(a + 0.6)).normalize(), rand(0.068, 0.137));
    }
  }
  function finish(g) {
    const shape = new T.BufferGeometry();
    shape.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    shape.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
    shape.setIndex(indices);
    shape.computeVertexNormals();
    obj(g, shape, 0xffffff, 0, 0, 0, silk);
  }
  return { cluster, stem, finish };
}
