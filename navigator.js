import { pedestrian, spots, seatHeight } from './walk.js';
import { T, V, scene } from './studio.js';
import { shot, ease, doors } from './timetable.js';

const clamp = T.MathUtils.clamp;
const movement = ['KeyW', 'KeyS', 'KeyA', 'KeyD', 'KeyQ', 'KeyE', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
export function navigation(canvas, camera, cars, player, wake, toggle) {
  const walker = pedestrian(),
    stick = new T.Vector2();
  let wheelTravel = 0;
  // Sandboxed viewers can decline pointer lock. In that case let the
  // cursor pan continuously near the side edges, without capturing it.
  let freeLook = false,
    requested = false,
    edgeTurn = 0,
    lastMouse = null;
  function stopLook() {
    freeLook = requested = false;
    lastMouse = null;
    edgeTurn = 0;
    canvas.classList.remove('look');
    player.dirty = true;
  }
  function fallbackLook() {
    if (!requested || mode !== 'walk' || player.external) return;
    requested = false;
    freeLook = true;
    canvas.classList.add('look');
    player.dirty = true;
    toggle();
  }
  const target = V(),
    eye = camera.position,
    velocity = V(),
    keys = new Set(),
    pointers = new Map();
  let mode = 'auto',
    anchor = 0,
    move = null,
    tap = null,
    previousTap = null;
  const fly = () => mode === 'fly' || mode === 'ride' || mode === 'walk';
  function clear() {
    stopLook();
    keys.clear();
    stick.set(0, 0);
    wheelTravel = 0;
    velocity.setScalar(0);
    pointers.clear();
    tap = null;
    move = null;
  }
  function setMode(name) {
    stopLook();
    velocity.setScalar(0);
    move = null;
    if (mode === 'walk' && name !== 'walk' && document.pointerLockElement === canvas) document.exitPointerLock();
    wheelTravel = 0;
    mode = name;
    camera.userData.focus = 0;
    player.dirty = true;
  }
  const lens = (fov) => {
    camera.fov = fov;
    camera.updateProjectionMatrix();
    player.dirty = true;
  };
  // Preserve horizontal framing on a narrow screen, including after a
  // rotation. Wide screens keep the vertical field of view.
  function refit(fov, oldAspect = 1.62) {
    if (oldAspect === camera.aspect || Math.min(oldAspect, camera.aspect) >= 1.62) return fov;
    const factor = Math.min(1.62, oldAspect) / Math.min(1.62, camera.aspect);
    return clamp((360 / Math.PI) * Math.atan(Math.tan((fov * Math.PI) / 360) * factor), 18, 122);
  }
  function frame(e, a, fov) {
    eye.copy(e);
    target.copy(a);
    lens(fov);
    camera.lookAt(target);
  }
  function visit(k) {
    if (!Object.hasOwn(spots, k)) return false;
    const [, aboard, x, z, yaw, pitch, f] = spots[k];
    clear();
    setMode('walk');
    anchor = player.sample().x;
    walker.reset(aboard, k === 'seat' || k === 'coastSeat' ? Math.sign(z) : 0);
    const e = V(x + (aboard ? anchor - 18.3 : 0), walker.seated ? seatHeight : aboard ? 2.639 : 2.619, z);
    const a = (yaw * Math.PI) / 180;
    frame(
      e,
      e.clone().add(V(Math.sin(a), Math.tan((pitch * Math.PI) / 180), -Math.cos(a)).multiplyScalar(4)),
      refit(f),
    );
    return true;
  }
  function select(name, side = 1) {
    const wasRiding = mode === 'ride';
    setMode(name);
    const head = player.sample().x;
    anchor = head;
    const place = (eye, aim, f) => frame(eye, aim, refit(f));
    if (name === 'walk') {
      walker.reset(wasRiding);
      if (wasRiding) {
        const dx = 2.64 - eye.y;
        eye.y += dx;
        target.y += dx;
        lens(refit(63));
      } else place(V(4.6, 2.619, 4.42), V(4.6, 2.32, -0.71), 64);
    }
    if (name === 'follow') place(V(head + 10.8, 2.29, -7.85), V(head - 3.05, 1.82, 0), 43);
    if (name === 'ride') {
      const x = head - 18.3 + side * 4.6;
      place(V(x, 2.456, 0), V(x + side * 5.1, 2.39, 0.26), 61);
    }
    if (name === 'bay') {
      place(V(39, 11, -28), V(4, 1.8, 2), 42);
      mode = 'orbit';
    }
    if (name === 'shore') {
      place(V(33.29, 1.14, -6.33), V(15.29, 2.808, 3.69), 32.6);
      mode = 'orbit';
    }
    if (name === 'tree') {
      place(V(16.44, 2.32, 3.48), V(19.46, 4.04, 5.83), 55);
      mode = 'orbit';
    }
    if (name === 'track') {
      place(V(22.87, 0.38, -2.5), V(15.7, 0.77, -0.59), 39);
      mode = 'orbit';
    }
  }
  function align(s) {
    if (mode === 'ride' || mode === 'follow' || (mode === 'walk' && walker.aboard)) {
      const dx = s.x - anchor;
      eye.x += dx;
      target.x += dx;
      if (move) for (const v of [move.eye, move.at, move.from, move.before]) v.x += dx;
    }
    anchor = s.x;
  }
  function hold() {
    if (mode === 'ride' && move) setMode('fly');
    if (mode === 'auto') setMode('orbit');
    move = null;
    player.dirty = true;
  }
  function translate(d) {
    // Keep walking and pinch gestures inside the selected saloon.
    // Select flight to move through a doorway or inspect the exterior.
    if (mode === 'ride') {
      const middle = anchor - 18.3 + (eye.x >= anchor - 18.3 ? 9.3 : -9.3);
      d.x = clamp(eye.x + d.x, middle - 7.04, middle + 7.04) - eye.x;
      d.z = clamp(eye.z + d.z, -0.401, 0.401) - eye.z;
      d.y = clamp(eye.y + d.y, 1.281, 2.862) - eye.y;
    }
    d.y = Math.max(d.y, 0.101 - eye.y);
    eye.add(d);
    target.add(d);
    player.dirty = true;
  }
  function turn(dx, dy, look = fly()) {
    hold();
    const pivot = look ? eye : target,
      at = look ? target : eye;
    const s = new T.Spherical().setFromVector3(at.clone().sub(pivot));
    s.theta -= dx;
    s.phi = clamp(s.phi + (look ? dy : -dy), 0.008, Math.PI - 0.008);
    if (!look) s.phi = Math.min(s.phi, Math.acos(clamp((0.101 - pivot.y) / s.radius, -1, 1)));
    at.setFromSpherical(s).add(pivot);
    camera.lookAt(target);
  }
  function pan(dx, dy) {
    if (mode === 'walk') {
      turn(dx * 0.0042, dy * 0.0042, true);
      return;
    }
    const step =
      (2 * Math.tan((camera.fov * Math.PI) / 360) * Math.min(eye.distanceTo(target), 40)) / canvas.clientHeight;
    translate(V(-dx * step, dy * step, 0).applyQuaternion(camera.quaternion));
  }
  function dolly(delta) {
    hold();
    if (mode === 'walk') {
      wheelTravel = clamp(wheelTravel - delta * 1.55, -1.2, 1.2);
      return;
    }
    const direction = target.clone().sub(eye),
      dist = direction.length();
    if (fly()) translate(direction.normalize().multiplyScalar(-delta * (mode === 'ride' ? 0.67 : 3.6)));
    else {
      const len = clamp(dist * Math.exp(delta), 0.096, 550);
      if (direction.y > 0) direction.multiplyScalar(Math.max((0.101 - eye.y) / direction.y, 1 - len / dist));
      else if (direction.y < 0) direction.multiplyScalar(Math.min((0.101 - eye.y) / direction.y, 1 - len / dist));
      else direction.multiplyScalar(1 - len / dist);
      eye.add(direction);
    }
  }
  function inspect(e, a, fov = 44, ms = 765, m = 'orbit') {
    setMode(m);
    move = { eye: e, at: a, from: eye.clone(), before: target.clone(), ms, age: 0, fov: refit(fov), f: camera.fov };
  }
  function focus(e) {
    if (mode === 'walk') return;
    const ray = new T.Raycaster();
    ray.layers.enable(4);
    const pointer = new T.Vector2((e.clientX / canvas.clientWidth) * 2 - 1, 1 - (e.clientY / canvas.clientHeight) * 2);
    camera.updateMatrixWorld();
    ray.setFromCamera(pointer, camera);
    const s = player.sample();
    if (!e.shiftKey && s.door > 0.93 && eye.z > 1.47) {
      const cross = ray.ray.intersectPlane(new T.Plane(V(0, 0, 1), -1.3), V());
      const x = cross && doors.find((k) => Math.abs(cross.x - k) < 0.64);
      if (x != null && cross.y > 1.05 && cross.y < 3.09) {
        inspect(V(x, 2.42, 0.29), V(x + 0.18, 2.36, -5), 54, 1240, 'ride');
        return;
      }
    }
    const q = ray.intersectObjects(scene.children, true).find((hit) => {
      if (hit.point.y <= 0.003 || !hit.object.isMesh || hit.object.isInstancedMesh) return false;
      for (let b = hit.object; b; b = b.parent) if (!b.visible) return false;
      return true;
    });
    const water = ray.ray.intersectPlane(new T.Plane(V(0, 1, 0), 0), V());
    if (water && (!q || eye.distanceTo(water) < q.distance)) {
      const dir = eye.clone().sub(water);
      dir.y = 0;
      dir.normalize().multiplyScalar(2.68);
      inspect(V(water.x + dir.x, 0.64, water.z + dir.z), water, 42);
      return;
    }
    if (!q) return;
    let b = q.object;
    while (b && b !== cars) b = b.parent;
    const { x, z } = q.point,
      head = s.x;
    if (!e.shiftKey && b === cars) {
      if (x > head - 0.58 || x < head - 36.02) {
        const f = x > head - 0.58 ? 1 : -1,
          X = f > 0 ? head : head - 36.6;
        inspect(V(X + f * 7.34, 1.719, -3.745), V(X, 2.093, 0), 38, 700, 'follow');
      } else select('ride', x > head - 18.3 ? 1 : -1);
    } else if (!e.shiftKey && x > 13 && x < 16.28 && z > 5.44 && z < 6.22) {
      inspect(V(17.07, 2.73, 2.02), V(14.7, 2.87, 5.76));
    } else {
      const P = q.point.clone().addScaledVector(ray.ray.direction, -clamp(q.distance * 0.507, 0.39, 7.12));
      P.y = Math.max(0.19, P.y);
      inspect(P, q.point, 44, 680, b === cars ? 'follow' : 'orbit');
    }
  }
  function key(code, pressed) {
    if (mode === 'walk' && pressed && ['KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(code)) walker.stand();
    if (!movement.includes(code) && !code.startsWith('Shift')) return false;
    if (pressed) {
      keys.add(code);
      if (movement.includes(code)) {
        if (mode === 'auto' || mode === 'orbit') select('fly');
        hold();
      }
    } else keys.delete(code);
    return movement.includes(code);
  }
  function update(s, dt) {
    align(s);
    if (mode === 'auto') {
      if (player.dirty) target.copy(shot(camera, s.t));
      return;
    }
    if (move) {
      move.age += dt * 1000;
      const a = ease(0, move.ms, move.age);
      frame(
        eye.lerpVectors(move.from, move.eye, a),
        target.lerpVectors(move.before, move.at, a),
        move.f + (move.fov - move.f) * a,
      );
      if (a === 1) move = null;
    }
    const axis = (a, b) => Number(keys.has(a)) - Number(keys.has(b));
    const h = axis('ArrowRight', 'ArrowLeft'),
      v = axis('ArrowDown', 'ArrowUp');
    if (h || v || edgeTurn) turn((h * 1.31 + edgeTurn) * dt, v * dt * 1.31, true);
    const dx = axis('KeyD', 'KeyA') + stick.x,
      dz = axis('KeyS', 'KeyW') + stick.y;
    if (mode === 'walk') {
      const forward = camera.getWorldDirection(V());
      forward.y = 0;
      forward.normalize();
      const right = V(-forward.z, 0, forward.x);
      const speed = (walker.aboard ? 1.32 : 1.87) * (keys.has('ShiftLeft') || keys.has('ShiftRight') ? 1.88 : 1);
      const desired = right.multiplyScalar(dx).addScaledVector(forward, -dz).clampLength(0, 1).multiplyScalar(speed);
      velocity.lerp(desired, 1 - Math.exp(-dt * 17));
      if (velocity.lengthSq() < 0.00001) velocity.setScalar(0);
      const wheel = wheelTravel * (1 - Math.exp(-dt * 11));
      wheelTravel -= wheel;
      if (Math.abs(wheelTravel) < 0.0001) wheelTravel = 0;
      const delta = walker.solve(eye, velocity.clone().multiplyScalar(dt).addScaledVector(forward, wheel), s, dt);
      if (delta.lengthSq() > 1e-11) translate(delta);
      if (player.dirty) camera.lookAt(target);
      return;
    }
    const wish = V(dx, 0, dz).applyQuaternion(camera.quaternion);
    wish.y += axis('KeyE', 'KeyQ');
    const speed = (mode === 'ride' ? 1.46 : 5.8) * (keys.has('ShiftLeft') || keys.has('ShiftRight') ? 4.5 : 1);
    velocity.lerp(wish.normalize().multiplyScalar(speed), 1 - Math.exp(-dt * 17));
    if (velocity.lengthSq() > 0.00003) translate(velocity.clone().multiplyScalar(dt));
    else velocity.setScalar(0);
    if (player.dirty) camera.lookAt(target);
  }
  const xy = (e) => new T.Vector2(e.clientX, e.clientY);
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('pointerdown', (e) => {
    if (player.external) return;
    if (document.pointerLockElement === canvas) return;
    wake();
    if (freeLook) {
      stopLook();
      toggle();
      return;
    }
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, xy(e));
    tap = pointers.size === 1 && e.button === 0 ? xy(e) : null;
  });
  canvas.addEventListener('pointerleave', () => {
    edgeTurn = 0;
    lastMouse = null;
  });
  canvas.addEventListener('pointermove', (e) => {
    if (freeLook && e.pointerType === 'mouse') {
      if (lastMouse) turn((e.clientX - lastMouse.x) * 0.0036, (e.clientY - lastMouse.y) * 0.0036, true);
      lastMouse = xy(e);
      const gap = Math.min(e.clientX, innerWidth - e.clientX);
      edgeTurn = Math.sign(e.clientX - innerWidth * 0.5) * 1.3 * (1 - ease(0, 32, gap));
      return;
    }
    if (document.pointerLockElement === canvas && mode === 'walk' && !player.external) {
      turn(e.movementX * 0.0026, e.movementY * 0.0026, true);
      return;
    }
    const old = pointers.get(e.pointerId);
    if (player.external || !old) return;
    const p = xy(e);
    if (tap && p.distanceTo(tap) < 3) return;
    tap = null;
    hold();
    const dx = p.x - old.x,
      dy = p.y - old.y;
    if (pointers.size > 1) {
      const other = [...pointers].find(([id]) => id !== e.pointerId)[1];
      dolly(Math.log(Math.max(2, old.distanceTo(other)) / Math.max(2, p.distanceTo(other))));
      pan(dx * 0.5, dy * 0.5);
    } else if (e.buttons & 6 || e.shiftKey) pan(dx, dy);
    else {
      const k = (fly() ? (1.24 * camera.fov * Math.PI) / 180 : Math.PI * 1.24) / canvas.clientHeight;
      turn(k * dx, k * dy);
    }
    old.copy(p);
  });
  canvas.addEventListener('pointerup', (e) => {
    pointers.delete(e.pointerId);
    if (tap && !player.external) {
      if (
        e.pointerType === 'touch' &&
        previousTap &&
        performance.now() - previousTap.t < 358 &&
        previousTap.p.distanceTo(tap) < 28
      ) {
        focus(e);
        previousTap = null;
      } else {
        previousTap = { p: tap, t: performance.now() };
        toggle();
      }
    }
    tap = null;
  });
  canvas.addEventListener('pointercancel', (e) => {
    pointers.delete(e.pointerId);
    tap = null;
  });
  canvas.addEventListener('dblclick', (e) => {
    if (!player.external && e.sourceCapabilities?.firesTouchEvents !== true) focus(e);
  });
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      if (player.external) return;
      hold();
      const delta = clamp(e.deltaY * (e.deltaMode ? 16 : 1) * 0.00144, -0.75, 0.75);
      if (e.altKey || e.ctrlKey) lens(clamp(camera.fov * Math.exp(delta), 18, 122));
      else dolly(delta);
    },
    { passive: false },
  );
  addEventListener('blur', clear);
  document.addEventListener('pointerlockerror', fallbackLook);
  document.addEventListener('pointerlockchange', () => {
    if (document.pointerLockElement === canvas && (!requested || mode !== 'walk')) document.exitPointerLock();
    clear();
  });
  return {
    update,
    visit,
    sit() {
      if (mode !== 'walk' || !walker.sit(eye, player.sample(), camera.getWorldDirection(V()))) return;
      velocity.setScalar(0);
      wheelTravel = 0;
      player.dirty = true;
    },
    select,
    key,
    clear,
    refit(oldAspect) {
      if (mode !== 'auto') {
        move = null;
        lens(refit(camera.fov, oldAspect));
      }
    },
    zoom(value) {
      hold();
      lens(value);
    },
    lock() {
      if (mode !== 'walk') select('walk');
      if (document.pointerLockElement === canvas) return document.exitPointerLock();
      if (freeLook || requested) return stopLook();
      requested = true;
      if (!canvas.requestPointerLock) return fallbackLook();
      try {
        canvas.requestPointerLock()?.catch(fallbackLook);
      } catch {
        fallbackLook();
      }
    },
    get freeLook() {
      return freeLook || requested;
    },
    analog(x, y) {
      stick.set(x, y);
      player.dirty = true;
    },
    hint() {
      return walker.hint(eye, player.sample());
    },
    get mode() {
      return mode;
    },
    save: () => ({
      mode,
      seated: mode === 'walk' && walker.seated,
      aboard: mode === 'walk' && walker.aboard,
      anchor,
      eye: eye.clone(),
      target: target.clone(),
      fov: camera.fov,
      aspect: camera.aspect,
    }),
    restore(i) {
      setMode(i.mode);
      walker.reset(i.mode === 'walk' && i.aboard === true, i.seated === -1 ? -1 : i.seated === 1 ? 1 : 0);
      anchor = i.anchor;
      frame(i.eye, i.target, refit(i.fov, i.aspect));
    },
  };
}
