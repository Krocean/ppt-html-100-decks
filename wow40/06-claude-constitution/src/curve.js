// curve.js : smooth tracks through keys (monotone cubic: no overshoot, no corners)
export function track(keys) { // [[t, v], ...]
  const n = keys.length, X = keys.map(k => k[0]), Y = keys.map(k => k[1]), d = [], m = new Array(n).fill(0);
  for (let i = 0; i < n - 1; i++) d.push((Y[i + 1] - Y[i]) / (X[i + 1] - X[i])); for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]);
  return t => { if (t <= X[0]) return Y[0]; if (t >= X[n - 1]) return Y[n - 1]; let i = 0; while (t > X[i + 1]) i++; const h = X[i + 1] - X[i], u = (t - X[i]) / h, u2 = u * u, u3 = u2 * u; return Y[i] * (2 * u3 - 3 * u2 + 1) + h * m[i] * (u3 - 2 * u2 + u) + Y[i + 1] * (3 * u2 - 2 * u3) + h * m[i + 1] * (u3 - u2); };
}
/** keys: [{ t, a, b, ... }]: a key may leave a value out; it is then passed through */
export function tracks(keys) { const names = [...new Set(keys.flatMap(k => Object.keys(k)))].filter(n => n !== 't'), f = {}; names.forEach(n => { f[n] = track(keys.filter(k => n in k).map(k => [k.t, k[n]])); }); return t => { const o = {}; for (const n of names) o[n] = f[n](t); return o; }; }
