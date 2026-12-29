/* The street: everything is measured points, laid in rows the way a scanner lays them. Metres; the car stands at 0,0,0 and looks along -z.
 * kinds: 0 still in the car's frame, 1 ground rings (paint is looked up as the road slides under them), 2 belongs to the street (slides by),
 *        3 other cars (aux = their own speed), 4 steering wheel, 5 like 0 but bends with the road, 6 grows when aux <= the scene's handle, 7 runs around a ring (aux = rad/s), 8 text matter */
/** the same numbers as seeded() of stage.js; its state lies in an array, so that a million calls leave no garbage behind */
export const dice = seed => { const s = new Int32Array([seed]), next = () => { const a = s[0] = s[0] + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; next.skip = n => { s[0] += Math.imul(n, 0x6D2B79F5); }; return next; };
export const P = 420;                                            // the street repeats after this many metres
export const LANE = 3.4, CURB = 12.4, WALL = 17.5;
/** a growing list of points, seven numbers each: x y z, a random number, brightness, kind, aux */
export class Bag {
  constructor(room = 16384, Kind = Float64Array) { this.a = new Kind(room * 7); this.n = 0; }
  add(x, y, z, i, k, aux, s) { const o = this.n++ * 7; if (o === this.a.length) this.grow(o * 2); const a = this.a; a[o] = x; a[o + 1] = y; a[o + 2] = z; a[o + 3] = s; a[o + 4] = i; a[o + 5] = k; a[o + 6] = aux; }
  grow(size) { const a = new this.a.constructor(size); a.set(this.a); this.a = a; }
  /** the points e[0], e[1] .. e[n - 1] of another bag */
  pick(b, e, n) { while (this.a.length < (this.n + n) * 7) this.grow(this.a.length * 2); const a = this.a, q = b.a; let o = this.n * 7; for (let i = 0; i < n; i++) for (let j = e[i] * 7, k = j + 7; j < k; j++) a[o++] = q[j]; this.n += n; }
  /** all points of another bag */
  join(b) { const n = this.n + b.n; if (n * 7 > this.a.length) this.grow(n * 7); this.a.set(b.a.subarray(0, b.n * 7), this.n * 7); this.n = n; return this; }
}

/** the shape of a parked or moving car as rows of points */
export function carPoints(add, R, x, z, dir, step = .16, scale = 1, tall = 0) {
  const L = 4.5 * scale, Wd = 1.84 * scale, prof = s => { // height of the body along the car, s 0..1 front to back
    const b = .74 + .16 * Math.min(1, s * 6) - .05 * Math.max(0, s - .9) * 8; const c = s < .22 ? 0 : s < .40 ? (s - .22) / .18 : s < .74 ? 1 : s < .95 ? 1 - (s - .74) / .21 : 0; return [b, b + (.60 + tall) * Math.sin(Math.min(1, c) * Math.PI / 2)]; };
  for (let side = -1; side <= 1; side += 2) for (let y = .22; y < 1.6 + tall; y += step * .62) for (let s = 0; s < 1; s += step / L * (.8 + R() * .4)) { const [b, t] = prof(s); if (y > t) continue; const glass = y > b, inn = glass ? .82 - .12 * (y - b) : 1;
    if (glass && y < t - .10 && Math.abs(s - .55) > .02 && s > .30 && s < .88) { if (R() < .9) continue; }
    const wf = Math.hypot((s - .19) * L, y - .33), wr = Math.hypot((s - .81) * L, y - .33); let I = .55; if (wf < .33 || wr < .33) { const w = Math.min(wf, wr); I = w > .22 ? .12 : .8; } if (y > .62 && y < .78 && (s < .05 || s > .95)) I = 1.7;
    add(x + side * Wd / 2 * inn, y, z + dir * (s - .5) * L, I); }
  for (let e = 0; e < 2; e++) for (let y = .25; y < .82; y += step * .6) for (let u = -1; u < 1; u += step * 1.1) { const lamp = Math.abs(u) > .62 && y > .58; add(x + u * Wd / 2, y, z + dir * (e ? .5 : -.5) * L, lamp ? 2.2 : y < .42 ? .3 : .6); }
  for (let s = .02; s < .99; s += step / L * .8) { const [b, t] = prof(s); for (let u = -1; u < 1; u += step * 1.0) { const h = t > b + .05 ? t : b; const g = s > .23 && s < .39 || s > .76 && s < .94; if (g && R() < .75) continue; add(x + u * Wd / 2 * (t > b + .05 ? .78 : .97), h, z + dir * (s - .5) * L, g ? .3 : .5); } }
}
export function tree(add, R, x, z, h, r, dens = 1) {
  for (let i = 0; i < 26 * dens; i++) { const a = R() * 6.28; add(x + Math.cos(a) * .16, R() * (h - r * .7), z + Math.sin(a) * .16, .45); }
  const lobes = Array.from({ length: 6 }, (_, i) => [x + (R() - .5) * r * 1.3, h + (R() - .35) * r * .9, z + (R() - .5) * r * 1.3, r * (.45 + R() * .3)]);
  for (let i = 0; i < 330 * dens; i++) { const l = lobes[i % 6], a = R() * 6.283, c = R() * 2 - 1, s = Math.sqrt(1 - c * c), q = l[3] * (.82 + R() * .22); add(l[0] + Math.cos(a) * s * q, l[1] + c * q * .85, l[2] + Math.sin(a) * s * q, .35 + R() * .5); }
}
/** somebody walking: only an outline of height and stride, no face */
export function person(add, R, x, z, face, h = 1.7, step = .04) {
  const k = h / 1.7, c = Math.cos(face), s = Math.sin(face), put = (a, y, b, I) => add(x + (a * c - b * s) * k, y * k, z + (a * s + b * c) * k, I);
  const limb = (ax, ay, az, bx, by, bz, r, I) => { const L = Math.hypot(bx - ax, by - ay, bz - az), n = Math.max(2, Math.round(L / step)); for (let i = 0; i <= n; i++) { const u = i / n; for (let q = 0; q < 6; q++) { const t = q / 6 * 6.283 + R() * .5; put(ax + (bx - ax) * u + Math.cos(t) * r, ay + (by - ay) * u, az + (bz - az) * u + Math.sin(t) * r, I); } } };
  limb(-.08, .9, 0, -.10, .48, -.20, .075, .7); limb(-.10, .48, -.20, -.10, .06, -.16, .055, .6); limb(.08, .9, 0, .10, .48, .10, .075, .7); limb(.10, .48, .10, .10, .08, .36, .055, .6);
  limb(0, .92, 0, 0, 1.42, -.03, .155, .9); limb(-.2, 1.38, 0, -.25, 1.10, .14, .045, .7); limb(-.25, 1.10, .14, -.22, .88, .05, .04, .7); limb(.2, 1.38, 0, .25, 1.10, -.14, .045, .7); limb(.25, 1.10, -.14, .22, .95, -.3, .04, .7);
  for (let i = 0; i < 40; i++) { const a = R() * 6.28, q = R() * 2 - 1, w = Math.sqrt(1 - q * q); put(Math.cos(a) * w * .10, 1.60 + q * .125, Math.sin(a) * w * .11 - .02, .9); }
}
export function bike(add, R, x, z, face, dens = 1) {
  const c = Math.cos(face), s = Math.sin(face), put = (a, y, b, I) => add(x + a * c - b * s, y, z + a * s + b * c, I), ln = (a, b, I) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / .05 * dens); for (let i = 0; i <= n; i++) put(0, a[1] + (b[1] - a[1]) * i / n, a[0] + (b[0] - a[0]) * i / n, I); };
  for (const w of [-.52, .52]) for (let i = 0; i < 64 * dens; i++) { const a = i / 64 / dens * 6.283; put(0, .34 + Math.sin(a) * .33, w + Math.cos(a) * .33, .9); if (i % 8 === 0) for (let q = 0; q < 5; q++) put(0, .34 + Math.sin(a) * .06 * q, w + Math.cos(a) * .06 * q, .3); }
  ln([-.52, .34], [-.15, .80], 1); ln([-.15, .80], [.42, .82], 1); ln([.42, .98], [.52, .34], 1); ln([-.15, .92], [.05, .34], 1); ln([.05, .34], [.42, .80], 1); ln([-.52, .34], [.05, .34], 1); ln([.30, 1.0], [.46, .98], 1.4); ln([-.26, .94], [-.06, .94], 1.4);
}

/** one row of a wall: along the street (side = 0) or away from it. A light over the shops (full < 0) changes every 3.1 m. */
function row(b, R, side, x, y, z, len, step, col, wide, edge, full, p, dim, q) {
  for (let u = 0; u < len; u += side ? step : step * (.75 + R() * .5)) { let I = full; if (full < 0) I = 1.5 + .5 * Math.sin(Math.floor(u / 3.1 + q) * 7.1); else { if (wide > 0) { const g = u / col; if (g - Math.floor(g) < wide) I = edge; } if (I === 0 && R() < p) I = dim; }
    if (I === 0) continue; if (side) { if (R() < .8) b.add(x + side * u, y, z, I * .7, 2, 0, R()); } else b.add(x, y, z + u, I * 1.25, 2, 0, R()); }
}

export function street(seed = 7, dens = 1) {
  const R = dice(seed), b = new Bag(660000, Float32Array), boxes = [], add2 = (x, y, z, i) => b.add(x, y, z, i, 2, 0, R());
  /* houses */
  for (const side of [-1, 1]) {
    let z = 0; const lots = [];
    while (z < P - 9) { const w = Math.min(P - z, 9 + R() * R() * 24); const cross = Math.abs(z + w / 2 - P * .5) < 13; lots.push([z, w, cross]); z += w; }
    lots.forEach(([z0, w, cross], q) => {
      if (cross) return;                                        // a side street
      const t = R(), tower = w > 17 && t > .35, h = tower ? 48 + R() * 62 : 10 + R() * R() * 44, back = tower ? 2 + R() * 6 : R() * 1.6, x0 = WALL + back, dp = 12 + R() * 12, gap = .5 + R(), a = z0 + gap, c = z0 + w - gap, L = c - a, fl = 3.1 + R() * .7, col = 1.3 + R() * 2.0, style = Math.floor(R() * 4), sign = !tower || R() < .5;
      boxes.push([side * (x0 + dp / 2), (a + c) / 2, dp / 2 - .12, L / 2 - .1, h - .15]);
      const step = .30 / dens, dy = .42 / Math.sqrt(dens);
      for (let y = .1; y < h; y += dy) { const f = y / fl, fy = f - Math.floor(f); let edge = 0, wide = 0, full = 0, p = .3, dim = .22;   // a row of the front: bright every `col` metres over a part `wide`, or full, or a dim point here and there
        if (y < 4.2) { if (sign && y > 3.1) full = -1; else if (y < .5) full = .5; else { wide = .16; edge = .75; full = y > 2.7 ? .5 : 0; dim = .26; } }
        else if (style === 0) { if (fy < .20) full = .95; else { wide = .10; edge = .7; } }                  // curtain wall: slabs and mullions
        else if (style === 1) { if (fy < .30) full = .62; else { wide = .34; edge = .62; } p = .16; dim = .2; }   // brick with holes
        else if (style === 2) { if (fy < .34) full = .85; p = .14; dim = .2; }                               // ribbons
        else { wide = .24; edge = .85; full = fy < .13 ? .6 : 0; p = .2; dim = .2; }                         // fins
        row(b, R, 0, side * x0, y, a, L, step, col, wide, edge, full, p, dim, q); for (const e of [a, c]) row(b, R, side, side * x0, y, e, dp, step * 1.7, col, wide, edge, full, p, dim, q); }
      for (let u = 0; u < L; u += .10) add2(side * x0, h, a + u, 1.35); for (let u = 0; u < dp; u += .12) for (const e of [a, c]) add2(side * (x0 + u), h, e, 1.1); for (let u = 0; u < L; u += .16) add2(side * (x0 + dp), h, a + u, .7);
      const nr = L * dp * 1.2 * dens; for (let i = 0; i < nr; i++) add2(side * (x0 + R() * dp), h, a + R() * L, .28);
      if (R() < .7) { const rx = side * (x0 + dp * (.3 + R() * .4)), rz = a + L * (.25 + R() * .5), rr = 1.1 + R(); for (let y = 0; y < 2.6; y += .22) for (let k = 0; k < 26; k++) { const t2 = k / 26 * 6.283; add2(rx + Math.cos(t2) * rr, h + .8 + y, rz + Math.sin(t2) * rr, .8); } }
      if (tower) { const rx = side * (x0 + dp * .5), rz = (a + c) / 2; for (let y = 0; y < 13; y += .1) add2(rx, h + y, rz, 1); for (let y = 0; y < 13; y += 2.2) for (let k = 0; k < 14; k++) add2(rx + Math.cos(k * .449) * .5, h + y, rz + Math.sin(k * .449) * .5, .8); }
      if (!tower) for (let k = 0; k < 1 + R() * 3; k++) { const sy = 5 + R() * Math.max(1, h - 9), sh = 2.4 + R() * 4.5, sz = a + R() * L; if (sy + sh > h) continue; for (let y = 0; y < sh; y += .16) for (let u = 0; u < 1.2; u += .13) add2(side * (x0 - .25 - u), sy + y, sz, (y < .3 || y > sh - .3 || u < .15 || u > 1.05) ? 2 : 1.1); } // signs that stick out, blank
    });
  }
  /* edge of the pavement, trees, lamps, wires */
  for (const side of [-1, 1]) {
    for (let z = 0; z < P; z += .045) { if (Math.abs(z - P * .5) < 9) continue; add2(side * CURB, .16, z, 1.25); if (R() < .6) add2(side * CURB, .05, z, .7); }
    for (let i = 0; i < P * 26 * dens; i++) { const x = CURB + .1 + R() * (WALL - CURB), z = R() * P; if (Math.abs(z - P * .5) < 9) continue; add2(side * x, .17, z, (Math.floor(x / .6) + Math.floor(z / .6)) & 1 ? .34 : .16); }
    for (let z = 6; z < P; z += 10.5) { if (Math.abs(z - P * .5) < 13) continue; const j = (R() - .5) * 2; tree(add2, R, side * (CURB + 1.3), z + j, 5.2 + R() * 2.2, 2.0 + R() * .8, dens); }
    for (let z = 1; z < P; z += 30) { if (Math.abs(z - P * .5) < 9) continue; const x = side * (CURB + .5); for (let y = 0; y < 9.5; y += .07) add2(x, y, z, .9); for (let u = 0; u < 3.4; u += .06) add2(x - side * u, 9.5 + .5 * Math.sin(u / 3.4 * 1.57), z, .9); for (let u = 0; u < .8; u += .03) for (let v = -.12; v < .13; v += .08) add2(x - side * (3.2 + u), 9.92, z + v, 3); }
    for (let k = 0; k < 4; k++) for (let z = 0; z < P; z += .16) { const u = ((z - 1) % 30 + 30) % 30 / 30; add2(side * (CURB + .5 + k * .16), 8.6 + k * .36 - 1.1 * 4 * u * (1 - u), z, .75); }
  }
  /* gantries over the road */
  for (const gz of [P * .5 - 20, 70, 340]) { for (let x = -CURB - .4; x < CURB + .4; x += .07) for (const y of [6.6, 7.5]) add2(x, y, gz, 1.1); for (let x = -CURB; x < CURB; x += 1.2) for (let u = 0; u < 1; u += .07) add2(x + u * 1.2, 6.6 + .9 * u, gz, .7); for (const s of [-1, 1]) for (let y = 0; y < 7.5; y += .05) add2(s * (CURB + .4), y, gz, 1); for (const x of [-6.8, -3.4, 0, 3.4, 6.8]) { for (let y = 0; y < 1.05; y += .12) for (let u = -.38; u < .4; u += .10) add2(x + u, 5.5 + y, gz + .05, (Math.hypot(u, y - .25) < .3 || Math.hypot(u, y - .8) < .3) ? 2.6 : .5); } }
  /* parked cars, bicycles, people */
  for (const side of [-1, 1]) for (let z = 10; z < P - 6; z += 7 + R() * 16) { if (Math.abs(z - P * .5) < 18) continue; carPoints(add2, R, side * (CURB - 1.25), z, side < 0 ? 1 : -1, .15, .95 + R() * .1, R() < .3 ? .35 : 0); boxes.push([side * (CURB - 1.25), z, .75, 1.9, .85]); }
  for (let i = 0; i < 16; i++) { const side = R() < .5 ? -1 : 1; person(add2, R, side * (CURB + 1.8 + R() * 2.6), R() * P, R() < .5 ? 0 : 3.14, 1.55 + R() * .3); }
  for (let i = 0; i < 7; i++) { const side = R() < .5 ? -1 : 1; bike(add2, R, side * (CURB + .55), 20 + i * 55 + R() * 20, R() * .3); }
  /* cars that drive with us */
  for (const [x, z, v] of [[-6.8, 40, 2.5], [-6.8, 180, 2.5], [6.8, 90, -1.8], [6.8, 250, -1.8], [-3.4, 300, 1.2], [-6.8, 330, 2.5], [3.4, 390, -1], [3.4, 150, -1]]) carPoints((a, y, c, i) => b.add(a, y, c, i, 3, v, R()), R, x, z, -1, .13, 1, R() < .4 ? .35 : 0);
  return { b, boxes };
}
/** rings on the ground around the car, in the car's own frame */
export function ground(b, { r0 = 3.2, r1 = 205, grow = 1.030, half = WALL, gap = .10, gapk = .0042, seed = 5, h = 1.9 } = {}) {
  const R = dice(seed);
  for (let r = r0; r < r1; r *= grow) { const st = gap + gapk * r, am = r > half ? Math.asin(half / r) : Math.PI / 2, n = Math.max(3, Math.round(2 * am * r / st)); for (let q = 0; q < 2; q++) for (let i = 0; i < n; i++) { const a = -am + 2 * am * (i + R() * .5) / n, z = Math.cos(a) * r * (q ? 1 : -1); if (q && r > 60) continue; b.add(Math.sin(a) * r, 0, z, 1, 1, 0, R()); } }
}
