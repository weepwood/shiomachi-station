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
import { ink, seed, sqrt } from './studio.js';
import { ease } from './timetable.js';
import { bark, branches, herbarium } from './sakura.js';
function trunk(g, path, r, c) {
  const curve = new T.CatmullRomCurve3(path.map((p) => V(...p)));
  const count = r[0] > 0.3 ? 28 : r[0] > 0.055 ? 16 : 8;
  const n = path.length * (count > 8 ? 8 : 3),
    mesh = new T.TubeGeometry(curve, n, 1, count);
  const a = mesh.attributes.position,
    t = V();
  for (let i = 0; i <= n; i++) {
    let f = (i / n) * (r.length - 1),
      j = floor(f),
      s = r[j] + ((r[j + 1] ?? r[j]) - r[j]) * (f - j);
    const center = curve.getPointAt(i / n);
    for (let k = 0; k <= count; k++) {
      let p = i * (count + 1) + k;
      t.fromBufferAttribute(a, p)
        .sub(center)
        .multiplyScalar(
          s * (1 + 0.065 * sin((k * TAU * 4) / count + i * 0.101) + 0.028 * sin((k * TAU * 7) / count - i * 0.138)),
        )
        .add(center);
      a.setXYZ(p, t.x, t.y, t.z);
    }
  }
  mesh.computeVertexNormals();
  const norm = mesh.attributes.normal;
  for (let i = 0; i <= n; i++) {
    const j = i * (count + 1);
    t.fromBufferAttribute(norm, j)
      .add(V().fromBufferAttribute(norm, j + count))
      .normalize();
    for (let k of [j, j + count]) norm.setXYZ(k, t.x, t.y, t.z);
  }
  obj(g, mesh, c, 0, 0, 0, bark);
}
export function garden() {
  const g = group(scene, 19.56, 1.05, 5.58);
  cyl(g, 0x875947, 0, 0.146, 0, 1.608, 0.292, 32, concrete);
  cyl(g, 0x4b6a33, 0, 0.306, 0, 1.543, 0.06, 32);
  ring(g, 0xc1976f, 0, 0.315, 0, 1.579, 0.059, concrete, 40).rotation.x = PI / 2;
  // Brick voussoirs with recessed vertical joints. A few trailing shoots
  // follow the outside of the old brick bed.
  const rnd = seed(1647);
  for (let j = 0; j < 36; j++) {
    const a = (j * TAU) / 36,
      low = j % 4 === 3;
    box(
      g,
      [0x9f7057, 0x9a6552, 0xb17b5e, 0x9e6748, 0xa66d51][j % 5],
      1.556 * cos(a),
      0.16,
      1.556 * sin(a),
      0.13,
      0.241,
      0.264,
      0.008,
      concrete,
    ).rotation.y = -a;
    if (low) {
      const vine = group(g, 0, 0, 0, -a);
      for (let k = 0; k < 3; k++) {
        const h = rnd(0.08, 0.27),
          d = rnd(-0.132, 0.132);
        arc(
          vine,
          0x50652c,
          [
            [1.41, 0.35, d],
            [1.63, 0.407, d],
            [1.673, 0.347, d + 0.044],
            [1.665, h, d + 0.069],
          ],
          0.004,
          mat,
          6,
          4,
        );
        for (let l = 0; l < 6; l++) {
          const leaf = ball(
            vine,
            l % 2 ? 0x629442 : 0x9ec748,
            1.677,
            0.352 - ((0.352 - h) * l) / 6,
            d + 0.062 + 0.027 * sin(2.57 * l),
            0.012,
            0.045,
            0.025,
          );
          leaf.rotation.x = sin(l * 2.57);
        }
      }
    }
  }
  herbarium(g);
  trunk(
    g,
    [
      [0, 0.28, 0],
      [-0.11, 0.723, 0.07],
      [-0.63, 1.494, 0.092],
      [-0.552, 2.156, -0.031],
      [-0.074, 2.951, -0.4],
      [0.149, 4.097, -0.627],
      [-0.235, 4.602, -0.719],
    ],
    [0.563, 0.435, 0.342, 0.334, 0.239, 0.163, 0.028],
    0x583438,
  );
  for (let j = 0; j < 10; j++) {
    let a = j * 0.628;
    trunk(
      g,
      [
        [-0.19, 0.83, 0],
        [cos(a) * 0.4, 0.461, sin(a) * 0.381],
        [cos(a) * 1.31, 0.31, sin(a) * 1.29],
      ],
      [0.135, 0.159, 0.024],
      0x603c30,
    );
  }
  branches(g, trunk);
  // Rounded collars hide branch joins. A few broken scars reveal the sapwood.
  for (const [x, y, z, s] of [
    [-0.543, 1.73, 0.064, 0.376],
    [-0.532, 2.219, -0.05, 0.348],
    [-0.091, 2.888, -0.361, 0.276],
  ]) {
    const scar = ball(g, 0x65403c, x, y, z, s * 0.964, s * 1.301, s, bark);
    scar.rotation.z = -0.19;
  }
  for (const [x, y, z, rad] of [
    [-0.909, 1.866, 0.019, 0.067],
    [-0.751, 2.259, -0.26, 0.046],
    [-0.35, 1.116, -0.324, 0.083],
  ]) {
    const stub = group(g, x, y, z, -0.73);
    for (let j = 0; j < 3; j++) {
      let knot = ball(
        stub,
        [0x513537, 0x946047, 0x593133][j],
        -0.015 * j,
        0.009 * j,
        0,
        rad * (0.91 - j * 0.173),
        rad * (1.88 - j * 0.341),
        rad * (1.16 - j * 0.246),
        bark,
      );
      knot.rotation.z = 0.513;
    }
  }
  g.scale.y = 0.868;
  bake(g);
  const petals = group(scene);
  for (let i = 0; i < 218; i++) {
    let a = R(0, TAU),
      r = R(0.088, 4.13);
    ball(
      petals,
      pick([0xffacc1, 0xffc7d6, 0xffa9bb, 0xffe1e4]),
      19.56 + r * cos(a),
      1.057,
      Math.min(7.35, 4.669 + r * sin(a) * 0.72),
      0.035,
      0.005,
      0.021,
    ).rotation.y = a;
  }
  bake(petals, false, false);
  const petal = new T.Shape();
  petal.moveTo(0, -0.023);
  petal.bezierCurveTo(-0.019, -0.004, -0.019, 0.026, -0.003, 0.022);
  petal.lineTo(0, 0.015);
  petal.lineTo(0.004, 0.022);
  petal.bezierCurveTo(0.018, 0.025, 0.02, -0.003, 0, -0.023);
  function folded(petal) {
    const geo = new T.ShapeGeometry(petal, 5);
    const points = geo.attributes.position;
    for (let i = 0; i < points.count; i++)
      points.setZ(i, 15 * points.getX(i) ** 2 + 0.0022 * sin(points.getY(i) * 131));
    geo.computeVertexNormals();
    return geo;
  }
  const scattered = new T.InstancedMesh(
    folded(petal),
    new T.MeshBasicMaterial({ color: 0xffafbf, side: T.DoubleSide }),
    187,
  );
  const drops = Array.from({ length: 160 }, (_, j) => [
    R(16, 23),
    R(2.42, 6.72),
    R(1.267, 6),
    R(0, 12),
    R(0.46, 1.18),
    j % 5 === 0,
  ]);
  scattered.frustumCulled = false;
  scene.add(scattered);
  const dummy = new T.Object3D();
  for (let j = 0; j < 187; j++) scattered.setColorAt(j, new T.Color(pick([0xffdce9, 0xfff0f6, 0xf993bb])));
  on(({ t, speed, x: head }) => {
    drops.forEach(([x, y, z, start, s, water], j) => {
      let age = (t + start) % 12,
        a = age * 0.78,
        ratio = ease(0, 9, age);
      const gust = (speed / 13.6) * ease(-2, 2, head - x) * ease(42, 26, head - x) * ease(4.1, 1.4, z);
      let h = water ? 0.011 + 0.006 * sin(x * 1.17 - 1.6 * t) : 1.064;
      const drift = ease(0, 1.9, age) * (0.085 + 0.195 * sin(t * 0.84 + 0.12 * x - z * 0.31)) * (water ? 1 : 0.37);
      dummy.position.set(
        x + sin(a * 3 + j) * 0.382 + ratio * 1.36 + drift,
        max(h, y - age * 0.666 + 0.146 * sin(2.3 * age + j) + 0.22 * gust),
        water ? 0.324 + 0.65 * sin(j) + 0.356 * cos(a) : z + 0.363 * sin(a * 2) + 0.48 * gust,
      );
      dummy.rotation.set(
        h + 0.02 > dummy.position.y ? PI / 2 : a * 3 + j + 0.62 * sin(4.7 * age + j),
        0.3 * sin(a),
        a * 2 + 0.35 * sin(8 * a + j),
      );
      dummy.scale.setScalar(s * ease(0, 1, age) * ease(12, 10.5, age));
      dummy.updateMatrix();
      scattered.setMatrixAt(j, dummy.matrix);
    });
    const u = 25.36 + 0.0021 * t,
      v = -0.142 + 0.093 * sin(t * 0.66);
    const swell =
      0.008 * sin(u * 1.17 + v * 2.35 + 0.35 * sin(u * 2.21 - t) - 1.6 * t) +
      0.006 * cos(u * 3.14 - v * 1.59 + t * 1.77) +
      0.003 * sin(v * 6.81 + t * 2.32);
    dummy.position.set(u, 0.0058 + swell, v);
    dummy.scale.setScalar(2.37);
    dummy.rotation.set(1.475, 0.099, t * 0.219);
    dummy.updateMatrix();
    scattered.setMatrixAt(160, dummy.matrix);
    // A few strays cross the track on the same gust. Each lands independently.
    for (let j = 0; j < 26; j++) {
      const age = (t + 1.913 * j) % 16,
        drop = ease(0, 11.5, age);
      const X = 19.17 + 1.43 * sin(j * 41) + age * (0.653 + 0.124 * sin(7 * j)) + 0.34 * sin(age * 2.21 + j);
      const Z = 3.94 + 0.89 * sin(j) - drop * (7.25 + 1.55 * cos(j)) + 0.31 * cos(j + 1.71 * age);
      const H = 4.69 + 0.8 * sin(j * 1.5) - age * 0.423 + 0.228 * sin(2 * age + j);
      const wet = 0.013 + 0.011 * sin(1.17 * X + 2.35 * Z - 1.6 * t);
      dummy.position.set(X, max(wet, H), Z);
      dummy.rotation.set(H < wet ? 1.5 : 0.75 * cos(3.6 * age + j), 0.63 * sin(age * 2.1 + j), age * 2.8 + j);
      dummy.scale.setScalar((1.06 + 0.34 * sin(j * 0.72)) * ease(0.1, 1.5, age) * ease(16, 14, age));
      dummy.updateMatrix();
      scattered.setMatrixAt(j + 161, dummy.matrix);
    }
    scattered.instanceMatrix.needsUpdate = true;
  });
}
