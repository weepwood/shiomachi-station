import * as T from 'three';
export const sat = (t) => Math.min(1, Math.max(0, t));
export const ease = (a, b, x) => {
  const u = sat((x - a) / (b - a));
  return u * u * (3 - 2 * u);
};
export const pulse = (a, b, c, d, t) => ease(a, b, t) * ease(d, c, t);
export const doors = [-14, -4.6, 4.6, 14];
export const STOP = 16,
  LEAVE = 50,
  DURATION = 72;
export const chapters = [
  [0, '海上追车'],
  [4, '低机位进站'],
  [17.5, '开门见海'],
  [22, '空车厢'],
  [28, '回望站台'],
  [32, '樱下'],
  [38, '轮轨'],
  [44, '关门发车'],
  [57, '驶离海湾'],
  [63, '站台余光'],
  [68, '水线'],
];
export function state(t) {
  // Integrate the cubic velocity analytically, choosing the initial distance
  // from the braking area. Both ends have zero acceleration.
  const coast = 1.5,
    duration = STOP - coast,
    v0 = 13.6;
  const u = sat((t - coast) / duration),
    v = sat((t - LEAVE) / 12);
  const remain = 1 - u;
  const x =
    18.3 +
    v0 * Math.min(0, t - coast) -
    v0 * duration * remain ** 3 * (1 - 0.5 * remain) +
    126 * v ** 3 * (1 - 0.5 * v) +
    10.5 * Math.max(0, t - LEAVE - 12);
  const speed = v0 * ease(1, 0, u) + 10.5 * ease(0, 1, v);
  const accel = (-6 * v0 * u * (1 - u)) / duration + 5.25 * v * (1 - v);
  const door = ease(17.8, 19.3, t) - ease(46, 48, t);
  const a = Math.max(0, t - STOP),
    b = Math.max(0, t - LEAVE);
  const rebound = Math.sin(8 * a) * Math.exp(-3.4 * a);
  const swing =
    -accel * 0.081 + Math.sin(5 * a) * Math.exp(-1.55 * a) * 0.07 - Math.sin(5 * b) * Math.exp(-1.4 * b) * 0.024;
  return { t, x, speed, accel, door, rebound, swing };
}
export function shot(cam, t) {
  const d = state(t),
    p = cam.position,
    aim = new T.Vector3();
  const blend = (a, b) => ease(a, b, t) * 0.73 + sat((t - a) / (b - a)) * 0.27;
  function take(fov, A, B, C, D, k) {
    cam.fov = fov;
    p.fromArray(A).lerp(new T.Vector3(...B), k);
    aim.fromArray(C).lerp(new T.Vector3(...D), k);
  }
  cam.userData.focus = 0;
  if (t < 4) {
    // Open on the moving vehicle, with strong parallax in the near rail.
    take(
      38,
      [d.x + 15.3, 3.85, -13.9],
      [d.x + 9.4, 1.04, -5.42],
      [d.x - 4.82, 1.66, 0],
      [d.x - 1.95, 1.81, 0],
      blend(0, 4.42),
    );
  } else if (t < 17.5) {
    const f = ease(4, STOP, t),
      angle = Math.atan2(7.06 - 0.73 * f, 35.51 - 2.22 * f - d.x);
    take(32.6, [35.51, 1.08, -7.06], [33.29, 1.14, -6.33], [0, 0, 0], [0, 0, 0], f);
    aim.set(p.x - 18, p.y + 1.05 + 0.618 * f, p.z + Math.tan(angle + 0.078 + 0.029 * f) * 18);
  } else if (t < 28) {
    let u = ease(21.02, 24.85, t),
      a = ease(24.82, 27.95, t);
    take(53, [4.6, 2.56, 4.54], [4.752, 2.457, 0.032], [4.6, 2.38, -1], [5.11, 2.34, -6], u);
    aim.x += Math.sin(a * 1.437) * 6.04;
    aim.z += (1 - Math.cos(a * 1.437)) * 6.04;
  } else if (t < 32) {
    take(40, [12.32, 2.29, -0.46], [13.17, 2.18, -0.5], [18.8, 3.48, 4.9], [19, 3.26, 4.4], blend(28, 32));
  } else if (t < 38) {
    const f = blend(32, 38);
    take(54 - 12 * f, [15.84, 2.03, 3.49], [17.68, 2.37, 2.51], [19.64, 3.49, 5.66], [20.68, 5.87, 6.51], f);
    cam.userData.focus = 1.01 + 2.96 * (1 - f);
  } else if (t < 44) {
    take(42, [20.16, 0.487, -3.38], [24.92, 1.16, -3.92], [15.98, 0.811, -0.21], [18.12, 1.847, 0], blend(38, 44));
  } else if (t < 57) {
    take(46, [2.24, 2.5, 4.48], [2.24, 2.47, 4.54], [4.64, 2.19, 1.3], [7.14, 2.14, 1.36], blend(50, 56));
  } else if (t < 63) {
    take(41, [-21, 8.16, -34], [-16, 10.12, -43], [8, 2.15, 1], [22, 2.51, 1.9], blend(57, 63));
  } else if (t < 68) {
    take(50, [2.2, 2.57, 3.74], [4.04, 2.6, 3.37], [18.6, 3.15, 4.38], [15.8, 2.8, 3.4], blend(63, 68));
    aim.lerp(new T.Vector3(-11, 2.2, 0.6), ease(66.1, 68, t) * 0.388);
  } else {
    take(
      31,
      [27.84, 0.366, -0.822],
      [26.52, 0.491, -0.912],
      [24.1, 0.276, -0.238],
      [25.38, 0.011, -0.177],
      blend(68, 72),
    );
  }
  cam.fov = (2 * Math.atan(Math.tan((cam.fov * Math.PI) / 360) * Math.max(1, 1.62 / cam.aspect)) * 180) / Math.PI;
  cam.lookAt(aim);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
  return aim;
}
