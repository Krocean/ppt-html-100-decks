/* letters.js : every Hangul syllable out of one kind of thing, a bar. A bar can lie, stand, lean or be rolled into a ring.
 * stroke: { x, y, L, W, r (angle), b (bend, 2*PI = ring), s (shear), g: 0 initial | 1 vowel | 2 final }  in a 0..1 box, y up */
const PI = Math.PI;
export const CHO = [...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'], JUNG = [...'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'], JONG = ['', ...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];
const PAIR = { ㄲ: 'ㄱㄱ', ㄸ: 'ㄷㄷ', ㅃ: 'ㅂㅂ', ㅆ: 'ㅅㅅ', ㅉ: 'ㅈㅈ', ㄳ: 'ㄱㅅ', ㄵ: 'ㄴㅈ', ㄶ: 'ㄴㅎ', ㄺ: 'ㄹㄱ', ㄻ: 'ㄹㅁ', ㄼ: 'ㄹㅂ', ㄽ: 'ㄹㅅ', ㄾ: 'ㄹㅌ', ㄿ: 'ㄹㅍ', ㅀ: 'ㄹㅎ', ㅄ: 'ㅂㅅ' };
/** a consonant in the box x0..x1, y0..y1 with stroke width w */
export function consonant(c, x0, y0, x1, y1, w, out = [], g = 0) {
  if (PAIR[c]) { const gap = w * .42, m = (x0 + x1) / 2, ww = Math.min(w, (x1 - x0) * .2); consonant(PAIR[c][0], x0, y0, m - gap / 2, y1, ww, out, g); consonant(PAIR[c][1], m + gap / 2, y0, x1, y1, ww, out, g); return out; }
  const cx = (x0 + x1) / 2, bh = y1 - y0, tight = 'ㄹㅌ'.includes(c) ? bh / 4.5 : 'ㅎㅊ'.includes(c) ? bh / 4.9 : 9, hw = Math.min(w, tight), h = hw / 2, vh = w / 2;
  const H = (a, b, y, ww = hw) => out.push({ x: (a + b) / 2, y, L: b - a, W: ww, r: 0, b: 0, s: 0, g });
  const V = (x, a, b, ww = w) => out.push({ x, y: (a + b) / 2, L: b - a, W: ww, r: PI / 2, b: 0, s: 0, g });
  const leg = (xt, yt, xb, yb, ww = w * 1.14) => out.push({ x: (xt + xb) / 2, y: (yt + yb) / 2, L: yt - yb, W: ww, r: PI / 2, b: 0, s: (xb - xt) / (yt - yb), g });
  const O = (x, y, D, ww = w) => out.push({ x, y, L: PI * (D - ww), W: ww, r: -PI / 2, b: 2 * PI, s: 0, g });
  const S = (t) => { const f = w * .57; leg(cx - f * .12, t, x0 + f, y0); leg(cx + f * .12, t, x1 - f, y0); };
  switch (c) {
    case 'ㄱ': H(x0, x1, y1 - h); V(x1 - vh, y0, y1); break;
    case 'ㅋ': H(x0, x1, y1 - h); V(x1 - vh, y0, y1); H(x0, x1, y0 + (y1 - y0) * .5); break;
    case 'ㄴ': V(x0 + vh, y0, y1); H(x0, x1, y0 + h); break;
    case 'ㄷ': H(x0, x1, y1 - h); V(x0 + vh, y0, y1); H(x0, x1, y0 + h); break;
    case 'ㅌ': H(x0, x1, y1 - h); V(x0 + vh, y0, y1); H(x0, x1, y0 + h); H(x0, x1, (y0 + y1) / 2); break;
    case 'ㄹ': { const m = (y0 + y1) / 2; H(x0, x1, y1 - h); V(x1 - vh, m, y1); H(x0, x1, m); V(x0 + vh, y0, m); H(x0, x1, y0 + h); break; }
    case 'ㅁ': H(x0, x1, y1 - h); V(x0 + vh, y0, y1); V(x1 - vh, y0, y1); H(x0, x1, y0 + h); break;
    case 'ㅂ': V(x0 + vh, y0, y1); V(x1 - vh, y0, y1); H(x0, x1, y0 + (y1 - y0) * .56); H(x0, x1, y0 + h); break;
    case 'ㅍ': { const q = (x1 - x0) * .27; H(x0, x1, y1 - h); V(x0 + q, y0, y1); V(x1 - q, y0, y1); H(x0, x1, y0 + h); break; }
    case 'ㅅ': S(y1); break;
    case 'ㅈ': H(x0, x1, y1 - h); S(y1 - h); break;
    case 'ㅊ': { const q = (x1 - x0) * .24, d = hw * 1.45; H(cx - q, cx + q, y1 - h); H(x0, x1, y1 - h - d); S(y1 - h - d); break; }
    case 'ㅇ': { const D = Math.min(x1 - x0, (y1 - y0)); O(cx, (y0 + y1) / 2, D); break; }
    case 'ㅎ': { const q = (x1 - x0) * .22, d = hw * 1.42, D = Math.min(x1 - x0, bh - hw - d - hw * .22); H(cx - q, cx + q, y1 - h); H(x0, x1, y1 - h - d); O(cx, y0 + D / 2, D, Math.min(w, D * .3)); break; }
  }
  return out;
}
const TYPE = j => (j < 8 || j === 20 ? 0 : (j === 8 || j === 12 || j === 13 || j === 17 || j === 18) ? 1 : 2);
export const vowelType = TYPE;
/** the vowel; fin: is there a final below it */
export function vowel(c, fin, w, out = []) {
  const j = JUNG.indexOf(c), t = TYPE(j), g = 1, h = w / 2;
  const H = (a, b, y, ww = w) => out.push({ x: (a + b) / 2, y, L: b - a, W: ww, r: 0, b: 0, s: 0, g });
  const V = (x, a, b, ww = w) => out.push({ x, y: (a + b) / 2, L: b - a, W: ww, r: PI / 2, b: 0, s: 0, g });
  if (t === 0) {
    const y0 = fin ? .415 : .02, y1 = .98, m = fin ? .7 : .52, d = fin ? .115 : .15;
    if (c === 'ㅣ') V(.83, y0, y1);
    else if (c === 'ㅏ') { V(.755, y0, y1); H(.755, .985, m); }
    else if (c === 'ㅑ') { V(.755, y0, y1); H(.755, .985, m + d); H(.755, .985, m - d); }
    else if (c === 'ㅓ') { V(.86, y0, y1); H(.6, .86, m); }
    else if (c === 'ㅕ') { V(.86, y0, y1); H(.6, .86, m + d); H(.6, .86, m - d); }
    else { const w2 = Math.min(w, .105), hx = w2 / 2; V(.985 - hx, y0, y1, w2); const V2 = (x) => V(x, y0 + .02, y1 - .02, w2);
      if (c === 'ㅐ') { V2(.74); H(.74, .95, m, w2); } else if (c === 'ㅒ') { V2(.74); H(.74, .95, m + d, w2); H(.74, .95, m - d, w2); }
      else if (c === 'ㅔ') { V2(.785); H(.59, .785, m, w2); } else { V2(.785); H(.59, .785, m + d, w2); H(.59, .785, m - d, w2); } }
  } else if (t === 1) {
    const y = fin ? .465 : .15, up = fin ? .6 : .4, dn = fin ? .375 : .0;
    if (c === 'ㅡ') H(.01, .99, fin ? .48 : .19);
    else if (c === 'ㅗ') { H(.01, .99, y); V(.5, y, up); } else if (c === 'ㅛ') { H(.01, .99, y); V(.34, y, up); V(.66, y, up); }
    else { const yy = fin ? .525 : .33; H(.01, .99, yy); if (c === 'ㅜ') V(.5, dn, yy); else { V(.34, dn, yy); V(.66, dn, yy); } }
  } else {
    const w2 = Math.min(w, .1), y = fin ? .46 : .17, x1 = .985 - w2 / 2, y0 = fin ? .4 : .02, wide = c === 'ㅙ' || c === 'ㅞ', xe = wide ? .69 : (c === 'ㅘ' ? .72 : .74);
    if ('ㅘㅙㅚ'.includes(c)) { H(.01, xe, y, w2); V(.32, y, y + (fin ? .13 : .2), w2); } else if ('ㅝㅞㅟ'.includes(c)) { const q = y + (fin ? .05 : .12); H(.01, xe, q, w2); V(.3, q - (fin ? .13 : .3), q, w2); } else H(.01, .72, fin ? .47 : .17, w2);
    if (c === 'ㅘ') { V(.83, y0, .98, w2); H(.83, .995, fin ? .72 : .58, w2); } else if (c === 'ㅙ') { V(.775, y0 + .01, .97, w2); V(x1, y0, .98, w2); H(.775, x1, fin ? .72 : .58, w2); }
    else if (c === 'ㅝ') { V(.89, y0, .98, w2); H(.66, .89, fin ? .37 + .22 : .2 - .02, w2); } else if (c === 'ㅞ') { V(.79, y0 + .01, .97, w2); V(x1, y0, .98, w2); H(.62, .79, fin ? .37 + .22 : .18, w2); } else V(.89, y0, .98, w2);
  }
  return out;
}
/** the initial in front of a vowel of type t */
export function initial(c, t, fin, w, out = [], thin = false) {
  const y1 = .96;
  if (t === 0) return consonant(c, .03, fin ? .47 : .14, thin ? .55 : .62, fin ? y1 : .9, w, out, 0);
  if (t === 1) return consonant(c, .13, fin ? .62 : .475, .87, y1 + .02, w, out, 0);
  return consonant(c, .04, fin ? .62 : .43, .66, y1, Math.min(w, .11), out, 0);
}
export const final = (c, w, out = []) => (c ? consonant(c, .12, 0, .9, .35, Math.min(w, .105), out, 2) : out);
export function decompose(ch) { const n = ch.charCodeAt(0) - 0xac00; return n < 0 || n > 11171 ? null : { n, cho: Math.floor(n / 588), jung: Math.floor(n % 588 / 28), jong: n % 28 }; }
const thinV = c => 'ㅐㅔㅒㅖㅓㅕ'.includes(c);
export function syllable(ch, w = .13) {
  const d = decompose(ch); if (!d) return [];
  const t = TYPE(d.jung), f = d.jong > 0, V = JUNG[d.jung]; let ww = f ? w * .88 : w; if (t === 2) ww *= .9; if ('ㅌㄹㅊㅎㅍㅂㅋ'.includes(CHO[d.cho]) && f && t === 1) ww *= .86;
  const out = []; initial(CHO[d.cho], t, f, ww, out, thinV(V)); vowel(V, f, ww, out); final(JONG[d.jong], ww, out); return out;
}
/** a line of text: strokes in px. size = em, x = left edge, y = baseline (bottom of the letters) */
export function line(text, x, y, size, { track = .06, space = .38, w = .13 } = {}) {
  const out = []; let cx = x;
  [...text].forEach((ch, i) => { if (ch === ' ') { cx += size * space; return; } syllable(ch, w).forEach(k => out.push({ ...k, x: cx + k.x * size, y: y + k.y * size, L: k.L * size, W: k.W * size, ch, i })); cx += size * (1 + track); });
  out.width = cx - size * track - x; return out;
}
/* ---------- the atlas of the wall: 183 tiles, each a whole cell with one letter part, as a distance field ---------- */
export const TILE = 96, COLS = 14, RANGE = .16;
// the distance of one row of points to one stroke; the smaller one stays
const ring = (D, o, i, e, X, x, dy, R, w) => { for (; i <= e; i++) { const dx = X[i] - x, d = Math.abs(Math.sqrt(dx * dx + dy * dy) - R) - w; if (d < D[o + i]) D[o + i] = d; } };
const bar = (D, o, i, e, X, x, dy, L, w, c, q, s, sk) => { for (; i <= e; i++) { const dx = X[i] - x, u = dx * c + dy * q, a = Math.abs(u) - L, b = (Math.abs(-dx * q + dy * c - s * u) - w) / sk, d = a > 0 ? b > 0 ? Math.sqrt(a * a + b * b) : a : b > 0 ? b : a > b ? a : b; if (d < D[o + i]) D[o + i] = d; } };
const store = (px, o, D, k) => { for (let i = 0; i < TILE; i++) { const v = 127.5 - D[k + i] / RANGE * 127.5; px[o + i] = v < 0 ? 0 : v > 255 ? 255 : v + .5; } };
export function atlas() {
  const n = 183, rows = Math.ceil(n / COLS), W = TILE * COLS, Hh = TILE * rows, px = new Uint8Array(W * Hh), best = new Float64Array(TILE * TILE), m = .1, X = Float64Array.from({ length: TILE }, (_, i) => ((i + .5) / TILE) * (1 + 2 * m) - m); // m: margin inside the tile
  const w = .135, put = (id, st) => {
    const ox = (id % COLS) * TILE, oy = Math.floor(id / COLS) * TILE;
    best.fill(RANGE); // farther away than RANGE is 0 anyway, so each stroke only visits the box around itself
    const at = v => (v + m) / (1 + 2 * m) * TILE - .5, lo = v => Math.max(0, Math.floor(at(v))), hi = v => Math.min(TILE - 1, Math.ceil(at(v)));
    for (const k of st) {
      const c = Math.cos(k.r), q = Math.sin(k.r), sk = Math.sqrt(1 + k.s * k.s), R = k.L / (2 * PI), L = k.L / 2, w = k.W / 2;
      const U = L + RANGE, V = w + RANGE * sk + Math.abs(k.s) * U, ex = k.b ? R + w + RANGE : Math.abs(c) * U + Math.abs(q) * V, ey = k.b ? ex : Math.abs(q) * U + Math.abs(c) * V, i0 = lo(k.x - ex), i1 = hi(k.x + ex);
      for (let j = lo(k.y - ey), j1 = hi(k.y + ey); j <= j1; j++) {
        const dy = X[j] - k.y;
        (k.b ? ring : bar)(best, j * TILE, i0, i1, X, k.x, dy, k.b ? R : L, w, c, q, k.s, sk);
      }
    }
    for (let j = 0; j < TILE; j++) store(px, (oy + j) * W + ox, best, j * TILE);
  };
  for (let t = 0; t < 3; t++) for (let f = 0; f < 2; f++) CHO.forEach((c, i) => put(19 * (t * 2 + f) + i, initial(c, t, !!f, (f ? .88 : 1) * w * (t === 2 ? .9 : 1), [], false)));
  for (let f = 0; f < 2; f++) JUNG.forEach((c, i) => put(114 + 21 * f + i, vowel(c, !!f, (f ? .88 : 1) * w * (i >= 9 && TYPE(i) === 2 ? .9 : 1))));
  for (let i = 1; i < 28; i++) put(155 + i, final(JONG[i], w * .88));
  return { data: px, w: W, h: Hh };
}
