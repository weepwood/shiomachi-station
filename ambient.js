import { pulse, ease } from './timetable.js';
import { seed } from './studio.js';
// Filtered surf and mechanical sound effects only. Audio never advances simulation time.
let ctx,
  master,
  channels = {},
  mono;
export function unlock() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return;
  }
  if (!window.AudioContext) return;
  ctx = new AudioContext();
  master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);
  mono = ctx.createBiquadFilter();
  mono.type = 'lowpass';
  mono.frequency.value = 10000;
  mono.connect(master);
  const white = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 5), ctx.sampleRate);
  let a = white.getChannelData(0),
    R = seed(889);
  for (let i = 0; i < a.length; i++) a[i] = R(-1, 1);
  for (let [name, hz, q] of [
    ['tide', 345, 0.68],
    ['foam', 1840, 1.13],
    ['wheel', 137, 1.81],
    ['joint', 392, 2.7],
    ['air', 3444, 0.67],
    ['wind', 697, 1.04],
    ['slider', 756, 3.2],
    ['latch', 258, 3.1],
    ['motor', 83, 0],
    ['brake', 1266, 0],
    ['alert', 906, 0],
  ]) {
    let g = ctx.createGain();
    g.gain.value = 0;
    g.connect(mono);
    let b;
    if (q) {
      let n = ctx.createBufferSource();
      n.loop = true;
      n.buffer = white;
      b = ctx.createBiquadFilter();
      b.type = 'bandpass';
      b.Q.value = q;
      n.connect(b);
      n.start(0, R(0, 4));
    } else {
      b = ctx.createOscillator();
      b.type = 'sine';
      b.start();
    }
    b.frequency.value = hz;
    b.connect(g);
    channels[name] = [g.gain, b.frequency];
  }
}
export function hush() {
  if (ctx) master.gain.setTargetAtTime(0, ctx.currentTime, 0.027);
}
export function listen({ t, x, speed, door }, p) {
  if (!ctx) return;
  let d = Math.hypot(p.z, Math.max(0, x - 36.6 - p.x, p.x - x));
  let cab = +(Math.abs(p.z) < 1.35 && p.y > 1 && p.y < 3.36 && p.x < x && p.x > x - 36.6);
  let v = speed / 13.6,
    k = 1 / (1 + d * 0.149),
    a = ctx.currentTime;
  const wave = 0.52 + 0.32 * Math.sin(t * 1.167) + 0.14 * Math.sin(t * 0.694);
  // Weight each axle by its distance from the listener at the instant it hits a joint.
  let beat = 0;
  for (const car of [-9.3, 9.3])
    for (const bogie of [-6.31, 6.31])
      for (const axle of [-0.89, 0.89]) {
        const u = x - 18.3 + car + bogie + axle;
        const phase = (u + 1122.43) % 6.1;
        const proximity = 1 / (1 + 0.13 * Math.abs(u - p.x));
        beat += proximity * Math.exp(-phase * 5.9);
      }
  function ch(id, value, freq) {
    let [g, hz] = channels[id];
    g.setTargetAtTime(value, a, 0.028);
    if (freq) hz.setTargetAtTime(freq, a, 0.036);
  }
  master.gain.setTargetAtTime(0.43, a, 0.043);
  mono.frequency.setTargetAtTime(cab ? 1000 + door * 1800 : 9900, a, 0.14);
  ch('tide', (0.24 + 0.29 * wave) * (1 - 0.64 * cab), 296 + wave * 132);
  ch('foam', (0.046 + 0.129 * wave) * (1 - 0.78 * cab));
  ch('wind', 0.055 + 0.058 * cab + 0.019 * Math.sin(t * 1.88));
  ch('wheel', 0.98 * k * v, 106 + 122 * v);
  ch('joint', 1.29 * k * v * beat);
  ch('motor', k * 0.067 * Math.sqrt(v), 62 + 86 * v);
  ch('brake', k * 0.013 * pulse(6, 12, 14.6, 15.92, t), 630 + v * 543 + 17 * Math.sin(t * 7));
  ch('air', k * (0.29 * pulse(15.99, 16.14, 16.33, 17.43, t) + 0.126 * pulse(49.36, 49.49, 49.62, 50.45, t)));
  ch('slider', k * 0.43 * Math.sin(door * Math.PI), 419 + 343 * Math.sin(door * Math.PI));
  ch('alert', k * 0.066 * (pulse(44, 44.042, 44.291, 44.42, t) + pulse(44.62, 44.67, 44.91, 45.07, t)));
  ch('latch', 0.62 * k * (pulse(19.238, 19.302, 19.355, 19.536, t) + pulse(47.927, 48, 48.048, 48.274, t)));
}
