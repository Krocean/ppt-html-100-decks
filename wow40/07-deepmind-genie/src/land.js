/* land.js : the map of the whole strip, worked out once. s = the way from the start (the camera always goes towards larger s) */
import { COLS, ROWS, DX, DZ, S0, tileX, tileS, KIND as K } from './world.js';
import { seeded, hash, clamp, smooth, mix } from './stage.js';
import { sdf } from './fx.js';
import { line, paint } from './type.js';
const G2 = (() => { const r = seeded(11), a = new Float32Array(65536); for (let i = 0; i < 65536; i++) a[i] = r(); return a; })();
export const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, f = u * u * (3 - 2 * u), g = v * v * (3 - 2 * v), i0 = i & 255, i1 = i + 1 & 255, j0 = (j & 255) << 8, j1 = (j + 1 & 255) << 8; return (G2[j0 + i0] * (1 - f) + G2[j0 + i1] * f) * (1 - g) + (G2[j1 + i0] * (1 - f) + G2[j1 + i1] * f) * g; };
export const fbm = (x, y) => noise(x, y) * .55 + noise(x * 2.1 + 9, y * 2.1 + 5) * .3 + noise(x * 4.3 + 3, y * 4.3 + 8) * .15;
const bump = (d, r) => Math.exp(-d * d / (r * r)), sm = (a, b, x) => smooth((x - a) / (b - a));
/* the title: two lines of islands. z is stretched so that they read right from above and behind */
export const TITLE = { lines: [{ text: '글 한 줄을 쓰면,', em: 14.4, s: 156, x: 1.2, st: 1.74, depth: .115 }, { text: '그 안으로 걸어 들어간다', em: 8.6, s: 138.8, x: 0, st: 1.5, depth: .17 }] }, SINK = .75;
TITLE.glyphs = TITLE.lines.flatMap((l, li) => line(l.text, .01).map(q => ({ ch: q.ch, x: l.x + q.x * l.em, s: l.s + .189 * l.em * l.st, em: l.em, st: l.st, li })));
export let titleField = null;
function titleSdf() { const k = 6, w = 120, h = 66, c = document.createElement('canvas'); c.width = w * k; c.height = h * k; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#fff'; const s1 = 190; TITLE.glyphs.forEach(q => paint(g, q.ch, (q.x + w / 2) * k, (s1 - q.s) * k, q.em * k, q.em * q.st * k)); const f = sdf(c, 36); return { at(x, s) { const i = Math.round((x + w / 2) * k), j = Math.round((s1 - s) * k); return i < 0 || j < 0 || i >= w * k || j >= h * k ? -6 : (f.data[(j * w * k + i) * 4] - 128) / 127 * 6; } }; }
export const roadX = s => 5.5 * bump(s - 48, 13) - 3 * bump(s - 78, 12);
export const LH = { x: 31, s: 192 }, PATHX = s => 1.2 + 1.5 * Math.sin((s - 128) * .33);
/** one tile: [height, kind, shade, group] */
function tile(x, s, q, c, r) {
  if (s < 128) {                                         // the valley of the first three letters, the hill, the shore
    const n = fbm(x * .07, s * .07), rx = roadX(s), d = Math.abs(x - rx); let h = .5 + n * 2.6 + sm(16, 40, Math.abs(x)) * (5 + n * 5), k = K.grass;
    const hill = 8.5 * Math.exp(-Math.pow((s - 80) / 11, 2)) * (.75 + .5 * n); h += hill;
    if (s > 36 && s < 66) k = noise(x * .13 + 4, s * .13) > .36 ? K.wheat : K.grass; if (s > 60 && fbm(x * .1 + 7, s * .1) > .5) k = K.wood; if (s < 34 && fbm(x * .12 + 2, s * .1) > .56) k = K.moss;
    const u = 1 - sm(1.3, 5, d); h = mix(h, .5 + hill * .82, u * .92); if (d < 1.35 && s < 92) k = K.path;
    if (s > 88) { const e = sm(88, 104, s + (n - .5) * 12); h = mix(h, -.55, e); k = h > .35 ? K.grass : h > -.25 ? K.sand : K.sea; if (k === K.sea) return [-.6, K.sea, sm(108, 100, s) * .8, 0]; }
    return [Math.round(h * 4) / 4, k, 0, 0];
  }
  if (s < 215) {                                         // the sea with the title, the headland, the villages
    const n = fbm(x * .11 + 3, s * .11), dl = Math.hypot(x - LH.x, (s - LH.s) * 1.1) + (n - .5) * 7, dv = Math.hypot((x + 36) * .62, s - 194) + (n - .5) * 9, de = Math.hypot((x - 2) * .45, (s - 203)) + (n - .5) * 6;
    let h = -9, k = K.grass; const isle = (d, R, H) => { const e = (R - d) / R; if (e > -.12) { const y = -.3 + H * Math.pow(clamp(e + .12), .8); if (y > h) h = y; } return d - R; };
    const m = Math.min(isle(dl, 9, 4.6), isle(dv, 10.5, 5), isle(de, 7, 3.6));
    if (h > -.2) { k = h < .4 ? K.sand : dl < 11 && (h > 2.6 || n > .56) ? K.rock : n > .55 ? K.moss : K.grass; return [Math.round(h * 4) / 4, k, 0, 0]; }
    if (s < 137.2 && Math.abs(x - PATHX(s)) < .56) return [.12 + .12 * q, K.path, 0, 0];
    const t = titleField.at(x, s), sh = t > -1.25 ? -1 : clamp(1 + (t + 1.25) / 3.4) * .5; const near = clamp(1 - m / 3.4) * .9; if (sh >= 0 && (near > .05 || sh <= 0)) return [-.6, K.sea, near, 0]; return [-.6, K.sea, sh, 1];   // dark water in and around the letters, light shallows further out
  }
  return far(x, s, q, c, r);
}
const VOID = [0, K.cream, 0, -1], Q = h => Math.round(h * 4) / 4;
export const ISLES = [[-22.8, 426], [-7.4, 428.5], [8.4, 432], [24.8, 436.5]], WAYX = s => 3.5 * Math.sin(s * .045);
export const FILM = { x: -1.5, s: 253, dx: -.52, ds: .854 };
export let HOLES = null; /* the hole of the 4, through which the camera falls */ export let HX = 2.4, HS = 794.5; export const FIELD = { x0: 45, r0: 906, w: 46, h: 26 }, SMALL = [{ c0: 78, r0: 920, w: 23, h: 11, n: 33 }, { c0: 78, r0: 906, w: 23, h: 11, n: 20 }];
/** 24 of every 100 tiles are missing, and the missing ones write the number */
function holes() { const F = FIELD, N = F.w * F.h, want = Math.round(N * .24), k = 12, cv = document.createElement('canvas'), W = F.w * DX, H = F.h * DZ; cv.width = W * k; cv.height = H * k; const g = cv.getContext('2d', { willReadFrequently: true }); const em = 18.8; const L = line('-24%', -.03); g.fillStyle = '#000'; g.fillRect(0, 0, cv.width, cv.height); g.fillStyle = '#fff'; g.strokeStyle = '#fff'; L.forEach(q => { paint(g, q.ch, (W / 2 - .5 + q.x * em) * k, (H / 2 + em * .34) * k, em * k); g.lineWidth = .8 * k; g.stroke(); }); const px = g.getImageData(0, 0, cv.width, cv.height).data, out = []; for (let r = 0; r < F.h; r++) for (let c = 0; c < F.w; c++) { const x = (c + .5 + .5 * (r & 1)) * DX, y = H - (r + .5) * DZ; let a = 0, n = 0; for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const X = Math.round((x + i * .11) * k), Y = Math.round((y + j * .11) * k); if (X >= 0 && Y >= 0 && X < cv.width && Y < cv.height) a += px[(Y * cv.width + X) * 4]; n++; } out.push([a / n + hash(r * 77 + c) * .5, r * 1000 + c]); } out.sort((a, b) => b[0] - a[0]); HOLES = { set: new Set(out.slice(0, want).map(o => o[1])), n: want, N }; const sm = SMALL.map((f, i) => { const l = []; for (let j = 0; j < f.w * f.h; j++) l.push([hash(j * 3.7 + i * 91) + .55 * fbm((j % f.w) * .35 + i * 9, Math.floor(j / f.w) * .4), j]); l.sort((a, b) => b[0] - a[0]); return new Set(l.slice(0, f.n).map(o => o[1])); }); HOLES.small = sm;
  { const pt = (r, c) => [tileX(c + F.x0 - 16, r + F.r0), tileS(r + F.r0)], solid = [], open = []; for (let r = 0; r < F.h; r++) for (let c = 0; c < F.w; c++) (HOLES.set.has(r * 1000 + c) ? open : solid).push(pt(r, c)); let best = 0; for (const p of open) { const px = p[0], py = p[1]; let d = 99 * 99; for (let i = 0; i < solid.length; i++) { const q = solid[i], u = px - q[0], v = py - q[1], w = u * u + v * v; if (w < d) d = w; } const e = Math.sqrt(d) - Math.abs(p[0] - 2) * .05; if (e > best) { best = e; HX = p[0]; HS = p[1]; } } } }
function far(x, s, q, c, r) {
  const n = fbm(x * .1 + 11, s * .1);
  if (s >= 240 && s < 304) {                             // the fork: a strip that has set hard, and ground that waits
    const d0 = Math.hypot(x, s - 249.5); if (d0 < 2.7) return [.3, d0 < 1.4 ? K.path : K.grass, 0, 0];
    const u = x - FILM.x, v = s - FILM.s, a = u * FILM.dx + v * FILM.ds, l = u * FILM.ds - v * FILM.dx; if (a > .5 && Math.abs(l) < 4.4) { const e = Math.abs(l); if (e > 3.3) return Math.floor(a / 1.86) & 1 ? VOID : [1.3, K.road, 0, 0]; if (((a % 9.3) + 9.3) % 9.3 < 1.15) return [1.3, K.line, 0, 0]; return [1.15, K.coral, 0, 0]; }
    if (x > -1 || s > 262 + x * -1.7 + 4) return [Q(.15 + n * 2.2), n > .56 ? K.wheat : n > .44 ? K.grass : K.moss, 0, 20]; return VOID;
  }
  if (s >= 312 && s < 368) {                             // the flat world: forty columns of ground, six of them chosen
    if (Math.abs(x) < 1.7) { const i = Math.round((s - 322.2) / DZ), st = [0, 0, 0, 1, 1, 0, 0, 0, 0, 2, 2, 1, 0, 0, 0, 0, 1, 2, 3, 3, 2, 0, 0, 0, 0, 0, 1, 1, 0, 0, 2, 2, 0, 0, 0, 0, 1, 1, 0, 0]; if (i < 0 || i > 39) return VOID; return [st[i] * .9, i < 6 ? K.wheat : K.mint, 0, 0]; }
    if (x < -9 && x > -14) { const h = 1.8 + 3.2 * Math.pow(Math.abs(Math.sin(s * .13 + 1)), 1.5); return [Math.round(h / .9) * .9, K.coral, 0, 0]; } if (x < -22 && x > -27) { const h = 3.6 + 3.4 * Math.abs(Math.sin(s * .085 + 2.4)); return [Math.round(h / .9) * .9, K.path, 0, 0]; } return VOID;
  }
  if (s >= 404 && s < 460) {                             // four islands with the same map
    for (let i = 0; i < 4; i++) { const u = x - ISLES[i][0], v = s - ISLES[i][1], d = Math.hypot(u, v), m = fbm(u * .2 + 5, v * .2 + 5), R = 6.8 + (m - .5) * 2.2; if (d < R) { const e = d / R; let h = .25 + 2.6 * Math.exp(-((u + 2) ** 2 + (v - 2) ** 2) / 9) + m * .6, k = e > .84 ? K.sand : m > .55 ? K.moss : K.grass; if (e > .84) h = .1; if (Math.hypot(u - 3, v + 2.4) < 1.5) { k = K.mint; h = .02; } if (i === 0) { if (d > 2 && e < .74) return VOID; return [.1, K.cream, 0, 40]; } return [Q(h), k, e, 40 + i]; } } return VOID;
  }
  if (s >= 498 && s < 580) { const d = Math.hypot(x * .9, s - 542); if (d > 47 + n * 6) return VOID; return [.6 + 3.2 * Math.exp(-((x - 7) ** 2 + (s - 562) ** 2) / 420) * smooth((s - 541) / 14) + n * .08, n > .62 ? K.grass : K.moss, 0, 0]; }
  if (s >= 368 && s < 404) { const i = Math.floor((x + 90) / 3.12), j = Math.floor(s / 2.7), a = hash(i * 13.7 + j * 5.3), b = hash(i * 3.1 + j * 17.9); if (Math.abs(x - 2) > 22 || a < .3) return VOID; return [Math.floor(a * 3.99) * 1.8 - 1.8, [K.coral, K.path, K.mint, K.wheat, K.road, K.line][Math.floor(b * 6)], 0, 90]; }   // 3>4: the pixels of the flat world, now with thickness
  if (s >= 460 && s < 498) { const d = Math.abs(x - WAYX(s)), w = 15 + n * 6, j = Math.round((s - 462) / 5.2), o = Math.hypot(x - WAYX(462 + j * 5.2) - (j % 2 ? 4.6 : -3.8), s - 462 - j * 5.2); if (d > w) return VOID; if (o < 1.7) return [o < .9 ? .75 : .25, o < .9 ? K.moss : K.sand, 0, 90]; return [-.35, K.sea, clamp(Math.max(1 - (o - 1.6) / 1.8, 1 - (w - d) / 3)) * .95, 90]; }   // 4>5: open water with stepping stones
  if (s >= 580 && s < 606) return VOID;
  if (s >= 606 && s < 684) { const d = Math.abs(x - WAYX(s) * smooth((684 - s) / 30)); if (d < 2.7) return [.2, d < .55 && Math.floor(s / 2.7) % 2 ? K.line : K.road, 0, 90]; if (d < 3.6) return [.32, K.sand, 0, 90]; return VOID; }   // 6>7: a ribbon of road
  if (s >= 684 && s < 757) {                             // the clear road
    const d = Math.abs(x); if (d < 2.7) return [.2, d < .55 && Math.floor(s / 2.7) % 2 ? K.line : K.road, 0, 0]; if (d < 3.6) return [.32, K.sand, 0, 0]; if (d > 36 + n * 6) return VOID;
    const w = Math.hypot((x + 12.5) * .8, (s - 712) * .72) + (n - .5) * 7; if (w < 6.6) return [-.35, K.sand, 0, 70]; const h = .3 + n * 1.2 + smooth((d - 12) / 24) * (3 + n * 5); return [Q(h), n > .57 ? K.wheat : n > .45 ? K.grass : K.moss, 0, 0];
  }
  if (r >= 895 && r < 948) { const F = FIELD, cc = c - F.x0 + 16, rr = r - F.r0; if (cc >= 0 && cc < F.w && rr >= 0 && rr < F.h) return [0, (cc * 7 + rr * 3) % 5 < 2 ? K.moss : K.grass, 0, HOLES.set.has(rr * 1000 + cc) ? 80 : 0]; for (let i = 0; i < 2; i++) { const f = SMALL[i], a = c - f.c0, b = r - f.r0; if (a >= 0 && a < f.w && b >= 0 && b < f.h) return [0, i ? ((a + b) % 3 ? K.wheat : K.path) : ((a + b) % 3 ? K.coral : K.coral), 0, HOLES.small[i].has(b * f.w + a) ? 80 : 0]; } return VOID; }
  if (s >= 836) return [0, n > .5 ? K.grass : K.moss, 0, 0];
  const rx = WAYX(s), d = Math.abs(x - rx), w = 11 + n * 13; if (d > w) return VOID; let h = .3 + n * 3.2 * smooth((d - 1.5) / 6), k = n > .6 ? K.wood : n > .5 ? K.moss : n < .36 ? K.wheat : K.grass; if (d < 1.4) { k = K.path; h = .3; } return [Q(h), k, 0, 90];
}
/** page: the slide this page belongs to, 0 = all of them. From page 3 on nobody comes near the title and the valley in front of it */
export function bake(W, page) { const late = page > 2; titleField = late ? { at: () => -6 } : titleSdf(); holes(); const b = W.base; for (let r = late ? Math.floor((210 - S0) / DZ) : 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const i = (r * COLS + c) * 4, q = hash(c * 7.13 + r * 3.71), t = tile(tileX(c, r), tileS(r), q, c, r); b[i] = t[0]; b[i + 1] = t[1] + q * .98; b[i + 2] = t[2]; b[i + 3] = t[3]; } W.baseT.needsUpdate = true; }
export const heightAt = (W, x, s) => { const r = Math.max(0, Math.min(ROWS - 1, Math.round((s - S0) / DZ))), c = Math.max(0, Math.min(COLS - 1, Math.round(x / DX + 64 - .5 * (r & 1)))), i = (r * COLS + c) * 4; return [W.base[i], Math.floor(W.base[i + 1]), W.base[i + 3]]; };
