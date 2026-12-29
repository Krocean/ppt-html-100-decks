// Closing values printed in the fact sheet. What lies between two of them is a drawn curve, not a record.
// 1,000 (1989) and 4,000 (2025) are the lines that were crossed: the closing values themselves were not confirmed.
export const CLOSES = [
  ['1980-01-04', 100], ['1989-03-31', 1000], ['2007-07-25', 2004.22], ['2021-01-07', 3031.68], ['2025-10-27', 4000],
  ['2025-12-30', 4214.17], ['2026-01-27', 5084.85], ['2026-02-25', 6083.86], ['2026-05-06', 7384.56], ['2026-05-26', 8047.51],
  ['2026-06-18', 9063.84], ['2026-06-22', 9114.55], ['2026-06-23', 8203.84], ['2026-06-26', 8411.21], ['2026-11-23', 4708.54],
  ['2026-11-24', 5006.03], ['2026-11-25', 4697.51], ['2026-12-18', 5150.48], ['2026-12-21', 5290.34], ['2026-12-24', 5246.43]
];
export const DAY0 = Date.UTC(1980, 0, 4);
export const years = d => (Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10)) - DAY0) / 864e5 / 365.2425;
export const days = (a, b) => Math.round((years(b) - years(a)) * 365.2425);
export const LAST = 5246.43, TOP = 9114.55;
const Y0 = years('2025-10-27'), Y1 = years('2026-12-24');
/** the drawing stretches the last two years: 0..8 = the first 45.8 years, 8..19 = the last 14 months */
export const warp = y => y < Y0 ? 8 * y / Y0 : 8 + (y - Y0) / (Y1 - Y0) * 11;
export const XEND = 19, XTOP = warp(years('2026-06-22'));
/** monotone cubic through the points (no overshoot: the curve never invents a new high or low) */
export function spline(px, py) {
  const n = px.length, d = [], m = [];
  for (let i = 0; i < n - 1; i++) d[i] = (py[i + 1] - py[i]) / (px[i + 1] - px[i]);
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) { if (d[i - 1] * d[i] <= 0) m[i] = 0; else { const a = px[i] - px[i - 1], b = px[i + 1] - px[i], w1 = 2 * b + a, w2 = b + 2 * a; m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]); } }
  return x => {
    if (x <= px[0]) return py[0]; if (x >= px[n - 1]) return py[n - 1];
    let i = 0; while (x > px[i + 1]) i++;
    const h = px[i + 1] - px[i], t = (x - px[i]) / h, t2 = t * t, t3 = t2 * t;
    return py[i] * (2 * t3 - 3 * t2 + 1) + m[i] * h * (t3 - 2 * t2 + t) + py[i + 1] * (3 * t2 - 2 * t3) + m[i + 1] * h * (t3 - t2);
  };
}
export const crest = spline(CLOSES.map(c => warp(years(c[0]))), CLOSES.map(c => c[1] / 1000));
