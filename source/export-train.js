// Call from the running scene's console. No add-on or network service required.
export async function exportTrain() {
  const movie = window.videoExport;
  await movie.begin('arrival', { fps: 3 });
  try {
    await movie.frame(16 * 3);

    const { cars } = await import('../main.js'),
      { glaze, metal, flat } = await import('../studio.js');
    const items = [],
      maps = {},
      names = {},
      ids = new Map();
    function b64(a) {
      let view = new Uint8Array(a.buffer, a.byteOffset, a.byteLength),
        s = [];
      for (let i = 0; i < view.length; i += 16384) s.push(String.fromCharCode(...view.subarray(i, i + 16384)));
      return btoa(s.join(''));
    }
    let n = 0;
    cars.traverse((o) => {
      if (o.isSprite) return;
      const name = o.name || (o.isMesh ? 'Part' : 'Assembly');
      names[name] = (names[name] || 0) + 1;
      let it = {
        id: items.length,
        parent: ids.get(o.parent) ?? -1,
        name,
        position: o.position.toArray(),
        scale: o.scale.toArray(),
        rotation: o.quaternion.toArray(),
        visible: o.visible,
      };
      ids.set(o, it.id);
      if (o.isMesh) {
        const g = o.geometry,
          { position, color, uv, normal } = g.attributes,
          m = o.material;
        it.P = b64(position.array);
        it.tint = o.tint?.toArray() ?? [1, 1, 1];
        if (color) it.C = b64(color.array);
        if (normal) it.N = b64(normal.array);
        if (g.index) it.I = b64(Uint32Array.from(g.index.array));
        it.style = m === metal ? 'Enamel' : m === glaze ? 'Window' : m === flat ? 'Lamp' : 'Paint';
        n += position.count;
        if (m.map?.image?.toDataURL) {
          it.uv = b64(uv.array);
          it.tag = 'Sign' + m.map.id;
          maps[it.tag] ??= m.map.image.toDataURL().split(',')[1];
        }
      }
      items.push(it);
    });
    console.log(JSON.stringify([n, names, Object.keys(maps).length]));
    const { updates } = await import('../studio.js'),
      { state } = await import('../timetable.js');
    let poses = [...ids.keys()];
    let tracks = poses.map((o, i) => (o.isMesh ? null : { i, L: [], R: [], S: [] })).filter(Boolean);
    for (let i = 0; i <= 2160; i++) {
      const s = state(i / 30);
      for (let fn of updates) fn(s);
      for (let tr of tracks) {
        let o = poses[tr.i],
          pos = o.position,
          rot = o.rotation,
          sc = o.scale;
        tr.L.push([pos.x, -pos.z, pos.y]);
        tr.R.push([rot.x, -rot.z, rot.y]);
        tr.S.push(o.visible ? [sc.x, sc.z, sc.y] : [0, 0, 0]);
      }
    }
    for (const tr of tracks) {
      let it = items[tr.i];
      it.channels = [];
      for (let f of ['L', 'R', 'S'])
        for (let k = 0; k < 3; k++) {
          let a = tr[f].map((v) => +v[k].toFixed(7)),
            keys = [];
          if (a.every((v) => v === a[0])) continue;
          for (let j = 0; j < a.length; j++) {
            if (j === 0 || j === a.length - 1 || a[j] !== a[j - 1] || a[j] !== a[j + 1]) keys.push([j + 1, a[j]]);
          }
          it.channels.push({ f, k, keys });
        }
    }

    const blob = new Blob([JSON.stringify({ items, maps })], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'train.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  } finally {
    movie.end();
  }
}
