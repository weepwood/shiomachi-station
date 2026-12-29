import { Box3, Frustum, Matrix4, Vector3 } from 'three';

// The renderer tests bounding spheres. Long batches like the rail bed and
// the canopy often straddle a mirror plane only in that coarse test.
// Keep Three's shadow caster list intact on the first reflection pass.
const candidates = [],
  hidden = [];
const frustum = new Frustum(),
  vp = new Matrix4(),
  bounds = new Box3(),
  corner = new Vector3();
export function indexBatches(scene) {
  candidates.length = 0;
  scene.traverse((o) => {
    if (
      !o.isMesh ||
      o.children.length ||
      o.isInstancedMesh ||
      o.isSkinnedMesh ||
      !o.frustumCulled ||
      o.material.isShaderMaterial ||
      o.geometry.attributes.position.count < 2400
    )
      return;
    const geo = o.geometry;
    if (!geo.boundingBox) geo.computeBoundingBox();
    candidates.push(o);
  });
}
export function renderView(r, scene, cam, plane = null) {
  frustum.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
  const shadows = r.shadowMap.needsUpdate;
  try {
    for (const mesh of candidates) {
      if (!mesh.visible || !mesh.layers.test(cam.layers) || (shadows && mesh.castShadow)) continue;
      bounds.copy(mesh.geometry.boundingBox).applyMatrix4(mesh.matrixWorld);
      // Wind in studio.js displaces vertices by at most 6.4 cm per axis.
      bounds.expandByScalar(mesh.material.userData.bough ? 0.15 : 0.01);
      if (frustum.intersectsBox(bounds)) {
        // Alpha-to-coverage softens the clip edge with fwidth. A nearly
        // edge-on blossom can contribute even behind the mathematical plane.
        if (!plane || mesh.material.alphaToCoverage) continue;
        const { min, max } = bounds,
          n = plane.normal;
        corner.set(n.x >= 0 ? max.x : min.x, n.y >= 0 ? max.y : min.y, n.z >= 0 ? max.z : min.z);
        if (plane.distanceToPoint(corner) >= 0) continue;
      }
      hidden.push(mesh);
      mesh.visible = false;
    }
    r.render(scene, cam);
  } finally {
    for (const mesh of hidden) mesh.visible = true;
    hidden.length = 0;
  }
}
