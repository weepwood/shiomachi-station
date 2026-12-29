import { doors } from './timetable.js';
import { V } from './studio.js';

// Label, aboard, local X, Z, heading, elevation and vertical field of view.
export const spots = {
  saloon: ['客室过道', true, 4.6, 0, 90, -6, 56],
  link: ['两车贯通道', true, 3.35, 0, -90, -4, 59],
  seat: ['靠窗落座看海', true, 9.626, 0.85, 16, 1, 48],
  coastSeat: ['靠窗落座望山', true, -9.626, -0.85, 166, 1, 48],
  cab: ['驾驶室外', true, 15.22, 0.02, 90, -6, 62],
  blossom: ['长椅看樱花', false, 15.7, 3.81, 114, 25, 60],
  pier: ['步桥望山城', false, 0, 23, 180, 1, 51],
  west: ['西侧售货机', false, -14.205, 3.976, 180, -9, 62],
};
export const seatHeight = 2.385;

// Ground plan in metres. Navigation uses a 20 cm personal radius. Substeps
// allow the player to slide along narrow obstacles even on a slow frame.
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const hazards = [];
function rectangle(x, z, w, h, yaw = 0) {
  const c = Math.cos(yaw),
    s = Math.sin(yaw);
  hazards.push((p) => {
    const dx = p.x - x,
      dz = p.z - z,
      u = dx * c - dz * s,
      v = dx * s + dz * c;
    if (Math.abs(u) >= w / 2 + 0.2 || Math.abs(v) >= h / 2 + 0.2) return;
    const a = w / 2 + 0.2 - Math.abs(u),
      b = h / 2 + 0.2 - Math.abs(v);
    const ex = a < b ? (u >= 0 ? a : -a) : 0,
      ez = a < b ? 0 : v >= 0 ? b : -b;
    p.x += c * ex + s * ez;
    p.z += c * ez - s * ex;
  });
}
function circle(x, z, r) {
  hazards.push((p) => {
    const a = p.x - x,
      b = p.z - z,
      len = Math.hypot(a, b);
    if (len >= r + 0.2) return;
    p.x = x + (len > 0 ? a / len : 1) * (r + 0.2);
    p.z = z + (len > 0 ? b / len : 0) * (r + 0.2);
  });
}
for (const x of [-11.9, -7.45, -2.6, 2.76, 7.02, 11.7])
  for (const z of [2.834, 5.911]) rectangle(x, z, 0.38, x === 11.7 ? 0.66 : 0.38);
for (const x of [-10.1, -5.45, 8.65]) rectangle(x, 5.49, 2.54, 0.69);
rectangle(17.919, 4.29, 2.56, 0.86, -0.28);
circle(19.56, 5.58, 1.67);
rectangle(-14.661, 6.406, 1.4, 1.04);
rectangle(-13.232, 6.406, 1.08, 0.17);
rectangle(14.639, 5.776, 2.61, 0.192);
rectangle(-18.43, 4.87, 2.61, 0.192, -0.06);
for (const z of [1.45, 7.13]) circle(12.728, z, 0.072);
circle(1.43, 7.2, 0.159);
rectangle(-8.956, 6.917, 2.47, 0.147);
const doorAt = (x) => doors.find((d) => Math.abs(x - d) < 0.44);
export function canBoard(s) {
  return s.door >= 0.94 && s.speed === 0;
}
function platform(p, previous) {
  if (previous.z > 7.092 && p.z > 7.092) {
    p.x = clamp(p.x, -1.52, 1.52);
    p.z = Math.min(77.4, p.z);
  } else if (Math.abs(p.x) > 1.52) p.z = Math.min(7.092, p.z);
  p.x = clamp(p.x, -23.75, 23.75);
  for (const push of hazards) push(p);
}
function saloon(p, s, prev, open) {
  const centre = s.x - 18.3;
  p.x = clamp(p.x, centre - 16.01, centre + 16.01);
  if (Math.abs(p.x - centre) < 0.824) p.z = clamp(p.z, -0.261, 0.261);
  const at = doorAt(prev.x - centre);
  if (Math.abs(prev.z) > 0.422 && at != null) {
    // Along the rounded end of the seat, ease a sideways step towards the aisle.
    // Never pull a passenger back when moving out through an open door.
    const lateral = Math.abs(p.x - prev.x);
    if (
      Math.abs(prev.z) < 1.06 &&
      Math.abs(p.x - centre - at) > 0.312 &&
      (p.z - prev.z) * Math.sign(prev.z) < lateral * 0.12
    ) {
      p.z = Math.sign(prev.z) * Math.max(0.422, Math.abs(p.z) - lateral * 0.89);
    }
    p.x = centre + clamp(p.x - centre, at - 0.434, at + 0.434);
  }
  if (doorAt(p.x - centre) != null) p.z = clamp(p.z, -1.045, open ? 1.68 : 1.052);
  else p.z = clamp(p.z, -0.422, 0.422);
}
export function pedestrian() {
  let aboard = false,
    seated = 0,
    sittingDown = null,
    rising = 0,
    step = 0,
    strength = 0;
  const position = V();
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  function besideBench(eye, s) {
    return aboard && Math.abs(Math.abs(eye.x - s.x + 18.3) - 9.3) <= 3.91;
  }
  function stand() {
    if (seated && !rising) rising = 0.001;
  }
  function sit(eye, s, direction) {
    if (seated) {
      stand();
      return true;
    }
    if (!besideBench(eye, s)) return false;
    // Keep the view directed across the aisle. Work in train coordinates so
    // that acceleration or timeline scrubbing doesn't move the selected seat.
    const x = eye.x - s.x + 18.3,
      centre = Math.sign(x) * 9.3;
    const side = direction.z > 0.04 ? -1 : direction.z < -0.04 ? 1 : Math.sign(eye.z) || 1;
    const book = x > 0 ? -1.119 : -2.957;
    let best = Infinity,
      end = 0;
    for (let j = 0; j < 12; j++) {
      const slot = -3.916 + ((j + 0.5) * 7.832) / 12;
      if (side < 0 && Math.abs(slot - book) < 0.32) continue;
      const dist = Math.abs(centre + slot - x);
      if (dist < best) {
        best = dist;
        end = centre + slot;
      }
    }
    seated = side;
    sittingDown = { start: x, end, z: eye.z, age: 0 };
    return true;
  }
  function solve(eye, delta, s, dt) {
    const open = canBoard(s),
      dx = delta.x,
      dz = delta.z;
    if (seated) {
      if (sittingDown) {
        const a = sittingDown;
        a.age += dt;
        const ease = (x) => {
          const t = clamp(x, 0, 1);
          return t * t * (3 - 2 * t);
        };
        const u = reduceMotion.matches ? 1 : a.age / 0.58;
        const shift = ease(u / 0.54),
          lower = ease((u - 0.32) / 0.68);
        position.set(
          s.x - 18.3 + a.start + (a.end - a.start) * shift,
          2.639 + (seatHeight - 2.639) * lower + 0.009 * s.rebound,
          a.z + (0.85 * seated - a.z) * lower,
        );
        if (u >= 1) sittingDown = null;
        return position.sub(eye);
      }
      if (rising || Math.hypot(dx, dz) > 0.0002) rising += dt;
      const u = Math.min(1, reduceMotion.matches && rising > 0 ? 1 : rising / 0.38);
      const blend = u * u * (3 - 2 * u);
      position.set(
        eye.x,
        seatHeight + (2.639 - seatHeight) * blend + 0.009 * s.rebound,
        seated * (0.85 - 0.65 * blend),
      );
      if (u >= 1) {
        seated = 0;
        rising = 0;
      }
      return position.sub(eye);
    }
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.046));
    const prev = V();
    position.copy(eye);
    for (let j = 0; j < n; j++) {
      prev.copy(position);
      position.x += dx / n;
      position.z += dz / n;
      if (aboard) {
        saloon(position, s, prev, open);
        if (open && position.z > 1.414) aboard = false;
      } else {
        platform(position, prev);
        if (open && doorAt(position.x) != null) {
          if (position.z < 1.414) aboard = true;
        } else position.z = Math.max(1.708, position.z);
      }
    }
    const distance = Math.hypot(position.x - eye.x, position.z - eye.z);
    step += distance * 4.28;
    strength += (Math.min(1, distance / Math.max(0.01, dt * 1.34)) - strength) * (1 - Math.exp(-dt * 14));
    if (strength < 0.001) strength = 0;
    position.y =
      2.619 +
      (reduceMotion.matches ? 0 : strength * (0.019 * Math.sin(2 * step) + 0.008 * Math.sin(step))) +
      (aboard ? 0.02 + 0.009 * s.rebound : 0);
    return position.sub(eye);
  }
  function hint(eye, s) {
    if (seated) return '窗边座位 · 拖动环顾 · B 或移动起身';
    if (besideBench(eye, s)) return '客室内 · 面向想看的风景，按 B 落座';
    if (aboard && Math.abs(eye.x - s.x + 18.3) < 1) return '贯通道 · 直行进入另一节客室';
    if (aboard) return canBoard(s) ? '客室内 · 从敞开的车门下车' : '客室内 · 随车行驶';
    if (eye.z > 7.43) return '步桥 · 朝车站走回站台';
    if (eye.z < 5.6 && doorAt(eye.x) != null) {
      if (canBoard(s)) return '车门已开 · 朝车内步行上车';
      if (s.t > 44 && s.t < 51) return '车门正在关闭 · 请留在站台';
      return '站台 · 请等列车停稳、车门打开';
    }
    return '站台 · 沿海岸走，或前往樱树下';
  }
  return {
    solve,
    hint,
    sit,
    stand,
    get aboard() {
      return aboard;
    },
    get seated() {
      return seated;
    },
    reset(inCar = false, sitting = false) {
      seated = inCar && sitting ? Math.sign(sitting) : 0;
      sittingDown = null;
      rising = 0;
      aboard = inCar;
      step = 0;
      strength = 0;
    },
  };
}
