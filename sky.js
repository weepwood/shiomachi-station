import { T } from './studio.js';
// This texture is a wrapped view of the sky, not a perspective backdrop.
// Its source is the procedural brush and volume study in source/sky.cpp.
export async function paintSky() {
  const texture = await new T.TextureLoader().loadAsync(new URL('./assets/sky.webp', import.meta.url).href);
  texture.wrapS = T.RepeatWrapping;
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}
