import { T, TAU, seed, canvas, scene, box, rod, arc, cyl, mat, cream, iron } from './studio.js';
// Landscape masses are three-dimensional. Only the small sprays right on the
// contour are cut from a page of painted leaves, like stippling on a background.
const r = seed(3848),
  points = Array.from({ length: 7 }, () => []);
const palette = [0x92b579, 0xb3c36a, 0x709f7f, 0x599a7b, 0x418783, 0x82ad6a, 0x9fba79];
function brushes(type) {
  return canvas(256, 256, (c) => {
    const ellipse = (x, y, w, h, a, tint) => {
      c.beginPath();
      c.ellipse(x, y, w, h, a, 0, TAU);
      c.fillStyle = tint;
      c.fill();
    };
    const hue = ['#303450', '#364673', '#476478', '#698888', '#9cb098', '#c1d48c', '#f4f6b0', '#fff8c7'];
    const wash = (x, y, w, h, bright) => {
      const col = (j) => hue[Math.max(0, Math.min(7, j | 0))];
      ellipse(x, y, w * 0.89, h * 0.82, -0.35, col(bright - 1.5));
      for (let k = 0; k < 75; k++) {
        const a = r(0, TAU),
          d = Math.sqrt(r()),
          i = d * Math.cos(a),
          j = d * Math.sin(a);
        let light = bright + 0.75 * i - 1.91 * j + r(-0.75, 0.49);
        ellipse(x + i * w, y + j * h, r(2, 8), r(1.4, 4.9), r(-0.84, 0.34), col(light));
        if (k % 3 === 0) ellipse(x + i * w + 4, y + j * h - 4, 3.8, 1.76, -0.55, col(light + 1));
      }
    };
    if (type >= 4) {
      c.fillStyle = '#584b4b';
      c.fillRect(124, 31, 8, 225);
      for (let i = 0; i < 36; i++) {
        let y = 221 - i * 5.75,
          t = (y + 30) / 246;
        let dir = i % 2 ? 1 : -1;
        t = type === 5 ? 0.33 + 0.6 * Math.sin(t * 2.78) : type === 6 ? 0.22 + 0.54 * t + 0.28 * Math.cos(i * 0.91) : t;
        wash(
          126 + dir * r(9, 48) * t + (type === 6 ? 12 * Math.sin(4 * t) : 0),
          y,
          46 * t,
          16 + r(-5, 4),
          2 + dir * 0.76 + r(0, 2),
        );
      }
    } else {
      ellipse(126, 142, 72, 65, 0.37, '#30415b');
      for (let j = 0; j < 44; j++) {
        let a = j * 2.397,
          d = r(15, 73) * (1 + 0.148 * Math.cos(a * (3 + type) + 0.47 * type)),
          x = Math.cos(a) * d,
          y = Math.sin(a) * d + (type === 2 ? 0.27 * x : 0);
        wash(126 + x, 126 + y, r(17, 34), r(15, 31), 2.97 + x * 0.011 - y * 0.018 + r(-1, 1.39));
      }
      for (let j = 0; j < 9; j++) wash(r(104, 184), r(56, 141), r(14, 32), r(8, 22), r(3.44, 5.4));
    }
  });
}
export function treetop(x, y, z, w, h, far = false, pine = false) {
  if (z > 68 && z < 101 && Math.abs(x) < 2.26 + 0.49 * w) return;
  if ((x < -3 && x > -12 && z > 68 && z < 80 && y > 1.26) || (x > 3 && x < 12 && z > 74 && z < 88 && y > 1.2)) return;
  const type = Math.floor(pine ? r(4, 7) : r(0, 4));
  points[type].push([x, y, z, w, h, far, r(-0.61, 0.61)]);
}
export function finishForest() {
  let dummy = new T.Object3D(),
    tint = new T.Color(),
    azure = new T.Color(0x497898);
  points.forEach((pts, k) => {
    const m = new T.MeshBasicMaterial({ map: brushes(k), alphaTest: 0.58, side: T.DoubleSide });
    m.onBeforeCompile = (s) => {
      s.fragmentShader = s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
       float depth=1./gl_FragCoord.w;
       #ifdef USE_INSTANCING_COLOR
       if(vColor.r>1.5)outgoingLight=mix(vec3(.456,.186,.257),vec3(1.,.753,.73),smoothstep(.076,.456,outgoingLight.g));
       #endif
       outgoingLight=mix(outgoingLight,vec3(.073,.204,.179),.161+.27*smoothstep(66.,143.,depth));
       outgoingLight=mix(outgoingLight,vec3(.254,.42,.54),.23*smoothstep(91.,152.,depth));
       #include <opaque_fragment>
      `,
      );
    };
    const geometry = new T.PlaneGeometry(1, 1, 2, 2);
    const A = geometry.attributes.position;
    for (let i = 0; i < A.count; i++) A.setZ(i, 0.38 * (A.getX(i) ** 2 + 0.58 * A.getY(i) ** 2) - 0.07);
    const tree = new T.InstancedMesh(geometry, m, pts.length * 2);
    pts.forEach(([x, y, z, w, h, far, yaw], i) => {
      const patch = 0.52 + 0.23 * Math.sin(x * 0.344 + z * 0.26) + 0.18 * Math.sin(z * 0.63 - y * 0.34);
      tint.set(k >= 4 ? 0x679885 : palette[Math.min(6, Math.floor(r(0, palette.length)))]);
      tint.lerp(new T.Color(0xd7d95e), 0.35 * patch * patch);
      tint.lerp(azure, far ? 0.79 : 0.109).multiplyScalar(far ? 0.94 : r(0.78, 1.17));
      if (far === 'spring') tint.setRGB(1.72, 0.695, 0.908);
      for (let j = 0; j < 2; j++) {
        dummy.position.set(x, y, z);
        dummy.rotation.set(0.013, yaw + Math.PI * 0.5 * j, (k >= 4 ? 0.064 : 0.174) * Math.sin(i * 5.3));
        dummy.scale.set(w * r(0.94, 1.074), h, 1);
        dummy.updateMatrix();
        tree.setMatrixAt(i * 2 + j, dummy.matrix);
        tree.setColorAt(i * 2 + j, tint);
      }
    });
    tree.layers.enable(1);
    scene.add(tree);
  });
}
export function seafront(g, x, z, j) {
  const wave = 79 + 12 * Math.sin((x + 7.7) * 0.054);
  if (x > 1.9 || x + 7.7 < -1.9) {
    for (let y of [1.56, 2.17]) rod(g, 0x364f60, [x, y, z - 0.285], [x + 7.7, y, wave - 0.285], 0.038);
    for (let k = 0; k < 4; k++)
      cyl(g, 0x485760, x + 1.925 * k, 1.816, z + (wave - z) * k * 0.25 - 0.285, 0.044, 0.893, 6);
  }
  if (j % 3 === 0) {
    let next = 79 + 12 * Math.sin((x + 23.1) * 0.054);
    cyl(g, iron, x, 4.52, z + 0.129, 0.096, 7.883, 8);
    rod(g, 0x364556, [x - 0.836, 8.17, z + 0.129], [x + 0.836, 8.17, z + 0.129], 0.061);
    for (let k = 0; k < 2; k++)
      arc(
        g,
        0x233648,
        [
          [x, 8.13 - 0.38 * k, z],
          [x + 11.55, 7.01 - 0.48 * k, (z + next) * 0.5],
          [x + 23.1, 8.13 - 0.38 * k, next],
        ],
        0.023,
        mat,
        11,
        4,
      );
  }
  if (Math.abs(x) < 6 || r() < 0.36) return;
  for (let i = 0; i < 3; i++) {
    const s = r(1.1, 2.26);
    const high = j % 3 === 0 && i === 1;
    treetop(
      x + r(-3.64, 3.64),
      high ? 3.65 : 1.88 + 0.42 * s,
      z + r(1.8, 3.44),
      high ? 3.12 : s * 1.8,
      high ? 7.65 : s * 1.38,
      false,
      high,
    );
  }
}
