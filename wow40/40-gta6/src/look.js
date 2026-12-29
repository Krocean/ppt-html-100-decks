/* look.js : the light of each hour, and smooth keys. */
import * as THREE from 'three';
const c = (h, k = 1) => { const q = new THREE.Color(h); return [q.r * k, q.g * k, q.b * k]; };
export const ENV = {
  0: { zen: c('#33186e', .8), mid: c('#d63f86', .9), hor: c('#ff6a78', 1.0), horS: c('#ffa54e', 1.35), sun: c('#ff6f2c', 6), cl: c('#ff6a86', 1.7), cd: c('#5b2373', .7), amb: c('#8a4c98', .62), az: 0, el: .06, r: .10, stars: 0, cloud: .8, city: .7, fog: .00062, wet: 1, rain: 0 },
  1: { zen: c('#180d50', .55), mid: c('#8f2a86', .55), hor: c('#f0507c', .70), horS: c('#ff8b3e', 1.15), sun: c('#ff5a24', 5.2), cl: c('#ff5a80', 1.35), cd: c('#3c1762', .5), amb: c('#6a3f92', .42), az: 0, el: .062, r: .118, stars: .25, cloud: .85, city: 1, fog: .00055, wet: 1, rain: 0 },
  2: { zen: c('#0e0838', .5), mid: c('#2c1a70', .36), hor: c('#5f3488', .34), horS: c('#c05aa8', .34), sun: c('#c060ff', 1.3), cl: c('#e0568a', .7), cd: c('#2a1458', .5), amb: c('#5a3c96', .40), az: 0, el: .006, r: .017, stars: .9, cloud: .1, city: 0, fog: .0005, wet: .55, rain: 0 },
  3: { zen: c('#0b0630', .45), mid: c('#341460', .42), hor: c('#8a2c74', .42), horS: c('#ff5a48', .62), sun: c('#ff4020', 2.2), cl: c('#c03a78', .5), cd: c('#1c0c40', .45), amb: c('#4c3080', .30), az: 0, el: -.035, r: .04, stars: .8, cloud: .55, city: .0, fog: .0008, wet: .9, rain: 0 },
  4: { zen: c('#080424', .45), mid: c('#280f52', .42), hor: c('#6a2368', .36), horS: c('#d03c50', .42), sun: c('#ff3818', 1.0), cl: c('#8a2c68', .4), cd: c('#160936', .4), amb: c('#46297a', .26), az: .1, el: -.07, r: .04, stars: 1, cloud: .6, city: 0, fog: .0009, wet: 1, rain: 0 },
  5: { zen: c('#07031e', .4), mid: c('#200c46', .4), hor: c('#521c5c', .30), horS: c('#7a2850', .3), sun: c('#ff3818', .5), cl: c('#5a2060', .35), cd: c('#12072e', .4), amb: c('#5a3a80', .34), az: .1, el: -.1, r: .04, stars: 1, cloud: .5, city: 0, fog: .0009, wet: 1, rain: 0 },
  6: { zen: c('#07041f', .5), mid: c('#1c0f48', .45), hor: c('#3c1c60', .34), horS: c('#5a2468', .34), sun: c('#ff3818', .3), cl: c('#4a2460', .35), cd: c('#100830', .4), amb: c('#54408c', .32), az: .1, el: -.13, r: .04, stars: 1, cloud: .4, city: 0, fog: .0007, wet: 1, rain: 0 },
  7: { zen: c('#050824', .5), mid: c('#0f1c50', .5), hor: c('#176a84', .46), horS: c('#1f8a92', .50), sun: c('#ff3818', .2), cl: c('#2a5a7c', .5), cd: c('#0a1034', .45), amb: c('#3f5aa8', .62), az: .1, el: -.16, r: .04, stars: 1.3, cloud: .6, city: 0, fog: .0011, wet: 1.25, rain: 0 },
  8: { zen: c('#0b0818', .5), mid: c('#231640', .5), hor: c('#4a2a5c', .40), horS: c('#44264e', .36), sun: c('#ff3818', .0), cl: c('#4a3058', .5), cd: c('#140c22', .5), amb: c('#6a5090', .62), az: .1, el: -.2, r: .04, stars: 0, cloud: 1, city: 0, fog: .0020, wet: 1.15, rain: 1 },
  9: { zen: c('#1c5f86', .85), mid: c('#b88cc0', .62), hor: c('#ffab9a', .80), horS: c('#ffc07a', 1.05), sun: c('#ffb070', 3.4), cl: c('#ffb0a8', 1.25), cd: c('#6f7fa8', .75), amb: c('#a8a6cc', .95), az: -.055, el: .135, r: .034, stars: 0, cloud: .8, city: 0, fog: .0010, wet: .8, rain: 0 }
};
export const DEF = { x: 0, y: 1.5, s: 0, yaw: 0, pitch: 0, roll: 0, fov: 46, vx: 0, vy: -.3, blur: 0, haze: .5, glow: .12, expo: 1, vig: .5, bot: .55, sky: 1, head: 0, rain: 0, ig: 99, bb: 1, bbv: 0, land: 1, lot: 0, yn: 1, cab: 0, mir: 1, mx: 0, my: 0, mz: 0, mn: 1, wk: 1, ga: 0, gz: 0, gx: 0, gy: 0, gs: 0, gn: 1, wave: .5, open: 0, fn: 1, kn: 1, side: 0, lamp: 0, pool: 0, spl: 0, dead: 1, w9: 0, mm: 0, gk: 1, hero: 0, up: 1, un: 0, uf: 0 };
/** keys [[t,v],...] : monotone cubic, no overshoot */
export function kf(t, k) {
  const n = k.length; if (t <= k[0][0]) return k[0][1]; if (t >= k[n - 1][0]) return k[n - 1][1]; let i = 0; while (t > k[i + 1][0]) i++;
  const d = j => (k[j + 1][1] - k[j][1]) / (k[j + 1][0] - k[j][0]), m = j => { if (j === 0 || j === n - 1) return 0; const a = d(j - 1), b = d(j); return a * b <= 0 ? 0 : 2 * a * b / (a + b); };
  const h = k[i + 1][0] - k[i][0], u = (t - k[i][0]) / h, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * k[i][1] + (u3 - 2 * u2 + u) * h * m(i) + (3 * u2 - 2 * u3) * k[i + 1][1] + (u3 - u2) * h * m(i + 1);
}
