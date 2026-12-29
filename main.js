import { scene, updates } from './studio.js';
import { r, camera, draw, resize } from './stage.js';
import { state, DURATION } from './timetable.js';
import { track, platform } from './line.js';
import { station } from './platform.js';
import { garden } from './spring.js';
import { hills } from './coast.js';
import { train } from './train.js';
import { navigation } from './navigator.js';
import { panel } from './panel.js';
import { listen, hush, unlock } from './ambient.js';
hills();
track();
platform();
station();
garden();
scene.traverse((o) => {
  if (o.isMesh && o.layers.isEnabled(0) && !o.layers.isEnabled(2)) o.layers.enable(3);
});
export const cars = train();
cars.traverse((o) => {
  if (o.isMesh && o.layers.isEnabled(0) && !o.material.transparent) o.layers.enable(5);
});
resize();

const qs = new URLSearchParams(location.search);
const player = {
  t: Math.min(DURATION, Math.max(0, Number(qs.get('t')) || 0)),
  paused: qs.has('t'),
  dirty: true,
  external: false,
  rate: 1,
  sample() {
    return state(player.t);
  },
  seek(t) {
    player.t = Math.min(DURATION, Math.max(0, t));
    player.dirty = true;
    last = performance.now();
  },
  reset(t = 0, paused = false) {
    nav.clear();
    nav.select('auto');
    player.paused = paused;
    player.seek(t);
  },
  toggle() {
    if (player.t >= DURATION) player.seek(0);
    player.paused = !player.paused;
    player.dirty = true;
    last = performance.now();
  },
};
let lastPose = NaN,
  last = 0,
  saved = null,
  rate = 60;
const nav = navigation(r.domElement, camera, cars, player, unlock, () => ui.show());
const ui = panel(player, nav, camera, qs);
function render(dt = 0) {
  const sample = player.sample();
  nav.update(sample, dt);
  if (!player.dirty) return;
  // Changing the view of a paused frame must not re-upload the petals or
  // animate the train. A model export may pose the rig between frames.
  if (lastPose !== player.t || player.external) {
    for (const f of updates) f(sample);
    lastPose = player.external ? NaN : player.t;
  }
  draw(player.t);
  if (!player.paused && !player.external) listen(sample, camera.position);
  else hush();
  if (!player.external) ui.refresh();
  player.dirty = false;
}
function loop(now) {
  requestAnimationFrame(loop);
  if (player.external || document.hidden) return;
  const dt = last ? Math.max(0, Math.min(0.12, (now - last) * 0.001)) : 0;
  last = now;
  if (!player.paused) {
    player.t += dt * player.rate;
    if (player.t >= DURATION) {
      if (nav.mode === 'auto') player.t %= DURATION;
      else {
        player.t = DURATION;
        player.paused = true;
      }
    }
    player.dirty = true;
  }
  render(dt);
}
document.addEventListener('visibilitychange', () => {
  last = 0;
  if (document.hidden) {
    nav.clear();
    hush();
  }
});
addEventListener('resize', () => {
  const previous = camera.aspect;
  resize(player.external);
  nav.refit(previous);
  player.dirty = true;
  render();
});
// Prime the station and the glass reflection pass before the first clock tick.
// The opening camera sees neither the platform nor the blossom canopy. Without
// these draws the first cut uploads both meshes and their textures mid-shot.
function prepare() {
  const start = player.t;
  for (const moment of [16, 20.5, start]) {
    player.t = moment;
    player.dirty = true;
    render();
  }
  const gl = r.getContext();
  gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
}
prepare();
const mode = qs.get('mode');
if (nav.visit(qs.get('spot'))) render();
else if (['follow', 'fly', 'walk', 'orbit', 'ride', 'bay', 'tree', 'track', 'shore'].includes(mode)) {
  nav.select(mode);
  render();
}
export const ready = true;
window.videoExport = {
  runs: ['arrival'],
  async begin(id, opt = {}) {
    const fps = Number(opt.fps ?? 60);
    if (id !== 'arrival' || ![3, 60].includes(fps)) throw new RangeError('Use arrival, fps 3 or 60');
    if (!player.external) saved = { t: player.t, paused: player.paused, cam: nav.save() };
    player.external = true;
    ui.exporting(true);
    hush();
    resize(true);
    rate = fps;
    player.reset(0, true);
    render();
    return { frames: rate * DURATION };
  },
  async frame(i) {
    if (!player.external || !Number.isInteger(i) || i < 0 || i >= rate * DURATION)
      throw new RangeError('Invalid frame');
    player.seek(i / rate);
    render();
    r.getContext().finish();
  },
  end() {
    if (!player.external) return;
    player.external = false;
    resize();
    player.seek(saved.t);
    player.paused = saved.paused;
    nav.restore(saved.cam);
    ui.exporting(false);
    render();
    last = performance.now();
  },
};
requestAnimationFrame(loop);
