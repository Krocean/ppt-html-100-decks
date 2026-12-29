/* cast.js : the six actors, their places, and how they hang when the strings are cut (the physics starts from here) */
import { field } from './glyph.js';
export const SY = 1.62, NAME = ['a', 'g', 'e', 'n', 'c', 'y'], GAP = .1;
const w = NAME.map(c => field(c, SY).w), tot = w.reduce((a, b) => a + b, 0) + GAP * 5; let x = -tot / 2;
export const HOME = NAME.map((c, i) => { const r = x + w[i] / 2; x += w[i] + GAP; return r; });
export const WIDTH = tot;
/** position of the middle of the body and turn, speed, spin at the cut */
export const CUT = [
  { y: .26, r: [-.12, .25, .10], v: [-.2, .6, .15], s: [-2.6, .5, .5] },
  { y: .30, r: [.05, -.2, -.14], v: [.35, .4, .2], s: [.6, -.7, -2.6] },
  { y: .42, r: [.16, .2, .10], v: [.1, .3, .5], s: [3.1, .3, -.6] },
  { y: .24, r: [-.05, -.25, .12], v: [.1, .7, -.1], s: [-1.2, .9, 2.4] },
  { y: .44, r: [-.1, .2, -.12], v: [.3, .2, .2], s: [-2.9, .6, -1.4] },
  { y: .28, r: [.12, -.2, .1], v: [.15, .5, .35], s: [2.4, -.5, -2.0] }
];
