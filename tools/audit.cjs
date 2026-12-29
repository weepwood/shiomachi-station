#!/usr/bin/env node
// Use a single browser, viewport and GPU for both snapshots.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const [base, output, reference] = process.argv.slice(2);
if (!output) throw Error('node tools/audit.cjs http://127.0.0.1:8751/ report.json [baseline.json]');
const width = Number(process.env.W || 1920),
  height = Number(process.env.H || Math.round((width * 9) / 16));
async function audit(browser) {
  const url = new URL('index.html?t=16', base);
  const page = await browser.newPage({ viewport: { width, height } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  page.on('request', (r) => {
    if (!/^(data|blob):/.test(r.url()) && new URL(r.url()).origin !== url.origin) errors.push(r.url());
  });
  await page.goto(url.href);
  await page.waitForFunction(() => window.videoExport, null, { timeout: 60000 });
  const stride = Number(process.env.STRIDE ?? 1);
  assert(Number.isSafeInteger(stride) && stride >= 1);
  const data = await page.evaluate(
    async ({ width, height, stride }) => {
      const { camera, draw, r } = await import('./stage.js');
      const { scene, V } = await import('./studio.js');
      const { state } = await import('./timetable.js');
      const { spots } = await import('./walk.js');
      const startMs = performance.now(),
        gl = r.getContext(),
        buf = new Uint8Array(width * height * 4);
      const sample = async () => {
        gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, buf);
        return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', buf)), (v) =>
          v.toString(16).padStart(2, '0'),
        ).join('');
      };
      const frames = {},
        buffers = new Set();
      scene.traverse((o) => {
        const g = o.geometry;
        if (!g) return;
        for (const a of [...Object.values(g.attributes), g.index, o.instanceMatrix, o.instanceColor])
          if (a) buffers.add(a.array.buffer);
      });
      const bytes = Array.from(buffers).reduce((n, a) => n + a.byteLength, 0);
      const canvas = r.domElement;
      const film = async (i) => videoExport.frame(20 * i);
      try {
        await videoExport.begin('arrival', { fps: 60 });
        if (canvas.width !== width || canvas.height !== height) throw Error('unexpected drawing size');

        for (let i = 0; i < 216; i += stride) {
          await film(i);
          frames['frame' + i * 20] = await sample();
        }
        for (const f of [
          1, 239, 1049, 1068, 1158, 1230, 1499, 1662, 1919, 2268, 2279, 2879, 2881, 3001, 3419, 4319,
        ]) {
          await videoExport.frame(f);
          frames['frame' + f] = await sample();
        }
        for (const [spot, [, aboard, x, z, yaw, pitch, fov]] of Object.entries(spots)) {
          const t = aboard ? 53 : 20.5;
          await videoExport.frame(t * 60);
          camera.position.set(
            x + (aboard ? state(t).x - 18.3 : 0),
            spot.toLowerCase().includes('seat') ? 2.385 : aboard ? 2.639 : 2.619,
            z,
          );
          camera.userData.focus = 0;
          camera.fov = fov;
          camera.updateProjectionMatrix();
          for (const offset of [0, 93, -145]) {
            const a = ((yaw + offset) * Math.PI) / 180;
            camera.lookAt(
              camera.position
                .clone()
                .add(V(Math.sin(a), Math.tan((pitch * Math.PI) / 180), -Math.cos(a)).multiplyScalar(4)),
            );
            draw(t);
            frames[spot + offset] = await sample();
          }
        }
      } finally {
        videoExport.end();
      }
      if (gl.getError() !== 0 || gl.isContextLost()) throw Error('WebGL error');
      return { width, height, startMs, bytes, geometries: r.info.memory.geometries, frames };
    },
    { width, height, stride },
  );
  assert.deepEqual(errors, []);
  fs.writeFileSync(output, JSON.stringify(data, null, 2) + '\n');
  const { frames, ...summary } = data;
  console.log(JSON.stringify({ ...summary, samples: Object.keys(frames).length }));
  if (reference) {
    const ref = JSON.parse(fs.readFileSync(reference));
    assert.equal(ref.width, width);
    assert.equal(ref.height, height);
    assert(Object.keys(frames).length > 0);
    assert.deepEqual(Object.keys(ref.frames), Object.keys(frames));
    assert.deepEqual(
      Object.keys(frames).filter((k) => frames[k] !== ref.frames[k]),
      [],
    );
    console.log('All RGBA samples match.');
  }
}
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME,
    args: process.platform === 'darwin' ? ['--enable-gpu', '--use-angle=metal'] : [],
  });
  try {
    await audit(browser);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
