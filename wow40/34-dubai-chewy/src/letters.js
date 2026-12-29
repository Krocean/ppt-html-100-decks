/* Letters that belong to a surface: a distance field of the words, read by the material of the surface as poured sauce, raised plastic or a pressed mark. */
import * as THREE from 'three';
import { sdf } from './fx.js';
/** lines: [{ t, x, y, size, font, align }], in canvas px of w x h; r = reach of the field in px */
export function field(w, h, lines, r = 18) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.textBaseline = 'middle';
  for (const l of lines) { g.font = `400 ${l.size}px ${l.font || 'Title'}`; g.textAlign = l.align || 'center'; if ('letterSpacing' in g) g.letterSpacing = (l.sp || 0) + 'px'; g.fillText(l.t, l.x, l.y); }
  const d = sdf(c, r), one = new Uint8Array(w * h); for (let y = 0, i = 0; y < h; y++) for (let k = (h - 1 - y) * w, e = k + w; k < e; k++, i += 4) one[k] = d.data[i];
  const t = new THREE.DataTexture(one, w, h, THREE.RedFormat, THREE.UnsignedByteType); t.unpackAlignment = 1; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
/** a printed picture */
export function print(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t; }
