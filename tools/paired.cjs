#!/usr/bin/env node
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const urls = process.argv.slice(2);
if (urls.length !== 2) throw Error('node tools/paired.cjs baselineURL currentURL');
const rounds = 8;
const errors = [];
async function setup(browser, base) {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  await page.goto(new URL('index.html?t=16', base).href);
  await page.waitForFunction(() => window.videoExport, null, { timeout: 60000 });
  await page.evaluate(async () => {
    const { camera, draw, r } = await import('./stage.js');
    await videoExport.begin('arrival', { fps: 60 });
    if (r.domElement.width !== 1920 || r.domElement.height !== 1080) throw Error('unexpected drawing size');
    r.info.autoReset = false;
    const gl = r.getContext(),
      buf = new Uint8Array(4);
    const sync = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, buf);
    const walk = async (i) => {
      const angle = 0.65 * Math.sin(i * 0.062);
      camera.position.set(4.6, 2.619, 4.42);
      camera.lookAt(4.6 + Math.sin(angle), 2.34, 4.42 - Math.cos(angle));
      draw(20.5);
    };
    window.measure = async (mode) => {
      const film = mode === 'film';
      const fn = film ? (i) => videoExport.frame(i * 20) : walk;
      const n = film ? 216 : 120;
      if (!film) await videoExport.frame(1230);
      for (let i = 0; i < 5; i++) await fn(i);
      sync();
      r.info.reset();
      const start = performance.now();
      for (let i = 0; i < n; i++) await fn(i);
      sync();
      const ms = (performance.now() - start) / n;
      if (gl.isContextLost() || gl.getError() !== 0) throw Error('WebGL error');
      const { calls, triangles } = r.info.render;
      return { ms, calls: calls / n, triangles: triangles / n };
    };
  });
  return page;
}
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME,
    args: process.platform === 'darwin' ? ['--enable-gpu', '--use-angle=metal'] : [],
  });
  try {
    const pages = [await setup(browser, urls[0]), await setup(browser, urls[1])];
    const results = { film: [[], []], pausedWalk: [[], []] };
    for (let i = 0; i < rounds; i++) {
      for (const mode of Object.keys(results)) {
        const row = [];
        for (const side of i % 2 ? [1, 0] : [0, 1]) {
          row[side] = await pages[side].evaluate((mode) => window.measure(mode), mode);
          results[mode][side].push(row[side].ms);
        }
        console.log(JSON.stringify({ round: i + 1, mode, baseline: row[0], current: row[1] }));
      }
    }
    assert.deepEqual(errors, []);
    for (const [mode, values] of Object.entries(results)) {
      const [before, after] = values.map((list) => {
        list.sort((a, b) => a - b);
        return (list[rounds / 2 - 1] + list[rounds / 2]) / 2;
      });
      console.log(JSON.stringify({ mode, before, after, percentSaved: 100 * (1 - after / before) }));
    }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
