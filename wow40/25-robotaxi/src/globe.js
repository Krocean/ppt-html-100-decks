/* land dots of the earth, turned so that the great circle Seoul - San Francisco is the road */
import { geoEquirectangular, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import topo from 'world-atlas/land-110m.json';
export function landDots(n) {
  const c = document.createElement('canvas'); c.width = 720; c.height = 360; const g = c.getContext('2d', { willReadFrequently: true }), path = geoPath(geoEquirectangular().translate([360, 180]).scale(720 / 2 / Math.PI), g); g.fillStyle = '#fff'; g.beginPath(); path(feature(topo, topo.objects.land)); g.fill(); const px = g.getImageData(0, 0, 720, 360).data;
  const v = (lon, lat) => { lon *= Math.PI / 180; lat *= Math.PI / 180; return [Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)]; }, X = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nz = a => { const l = Math.hypot(...a); return a.map(q => q / l); };
  const up = v(127, 37.5), side = nz(X(v(-122.4, 37.8), up)), fw = X(side, up);
  const out = new Float32Array(n * 3); let m = 0; for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + .5) / n, a = i * 2.399963, r = Math.sqrt(1 - y * y), x = Math.cos(a) * r, z = Math.sin(a) * r, lon = Math.atan2(x, z), lat = Math.asin(y); if (px[(Math.min(359, Math.floor((.5 - lat / Math.PI) * 360)) * 720 + Math.min(719, Math.floor((lon / 6.283185 + .5) * 720))) * 4] < 128) continue;
    out[m++] = x * side[0] + y * side[1] + z * side[2]; out[m++] = x * up[0] + y * up[1] + z * up[2]; out[m++] = x * fw[0] + y * fw[1] + z * fw[2]; }
  return out.slice(0, m);
}
