/* track.js : 상태(숫자와 배열과 물체의 나무)를 시간으로 잇는다. 열쇠마다 멈추지 않고, 지나치지도 않는다(단조 에르미트). */
const isO = x => x && typeof x === 'object' && !Array.isArray(x);
export const clone = o => JSON.parse(JSON.stringify(o));
export function merge(a, b) { const o = Array.isArray(a) ? a.slice() : { ...a }; for (const k in b) o[k] = isO(b[k]) && isO(o[k]) ? merge(o[k], b[k]) : b[k]; return o; }
export function blend(a, b, u) { // straight mix of two states; words and slots switch in the middle
  if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * u; if (Array.isArray(a) && Array.isArray(b)) return a.map((x, i) => blend(x, b[i] ?? x, u));
  if (isO(a) && isO(b)) { const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) o[k] = k in a && k in b ? (k === 'tex' ? (u < .5 ? a[k] : b[k]) : blend(a[k], b[k], u)) : k in a ? a[k] : b[k]; return o; } return u < .5 ? a : b;
}
function leaves(o, p, out) { for (const k in o) { const q = p ? p + '.' + k : k; if (isO(o[k])) leaves(o[k], q, out); else out.push([q, o[k]]); } return out; }
function hermite(ks, t) { // ks: [[time, number], ...]
  const n = ks.length; if (t <= ks[0][0]) return ks[0][1]; if (t >= ks[n - 1][0]) return ks[n - 1][1]; let i = 0; while (t > ks[i + 1][0]) i++;
  const [t0, y0] = ks[i], [t1, y1] = ks[i + 1], h = t1 - t0, d = (y1 - y0) / h, sl = j => { if (j <= 0 || j >= n - 1) return 0; const a = (ks[j][1] - ks[j - 1][1]) / (ks[j][0] - ks[j - 1][0]), b = (ks[j + 1][1] - ks[j][1]) / (ks[j + 1][0] - ks[j][0]); return a * b <= 0 ? 0 : 2 * a * b / (a + b); }, m0 = sl(i), m1 = sl(i + 1), u = (t - t0) / h, u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * y0 + (u3 - 2 * u2 + u) * h * m0 + (-2 * u3 + 3 * u2) * y1 + (u3 - u2) * h * m1;
}
/** keys: [[time, partial state], ...] ; the first and the last one are whole states */
export function makeTrack(keys) {
  const m = new Map(); keys.forEach(([t, s]) => leaves(s, '', []).forEach(([p, x]) => { if (!m.has(p)) m.set(p, []); m.get(p).push([t, x]); }));
  const L = [...m].map(([p, ks]) => { const a = ks[0][1]; if (p.endsWith('tex') || typeof a === 'string') return { path: p.split('.'), step: ks }; if (Array.isArray(a)) return { path: p.split('.'), arr: a.map((_, i) => ks.map(([t, x]) => [t, x[i]])) }; return { path: p.split('.'), num: ks }; });
  return t => { const o = {}; for (const l of L) { let x; if (l.step) { x = l.step[0][1]; for (const [q, v] of l.step) if (t >= q) x = v; } else if (l.arr) x = l.arr.map(k => hermite(k, t)); else x = hermite(l.num, t); let c = o; for (let i = 0; i < l.path.length - 1; i++) c = c[l.path[i]] ||= {}; c[l.path[l.path.length - 1]] = x; } return o; };
}
