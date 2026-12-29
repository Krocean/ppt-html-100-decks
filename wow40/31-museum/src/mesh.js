/* mesh.js : 형상을 작게 담고 되돌리는 약속. sculpt.mjs(담기)와 world.js(되돌리기)가 함께 쓴다 */
const inHole = ({ h, lo, hole: b }, i, j, k) => { const x = lo[0] + (i + .5) * h, y = lo[1] + (j + .5) * h, z = lo[2] + (k + .5) * h; return x > b[0] && y > b[1] && z > b[2] && x < b[3] && y < b[4] && z < b[5]; };
export function faces(bits, n, g) { // bits: 1 = 안쪽. 읽을 때(world.js)와 똑같은 순서로 돈다
  const [nx, ny, nz] = n, y = nx + 1, z = y * (ny + 1), vi = new Int32Array(bits.length).fill(-1), at = new Int32Array(bits.length), some = new Uint8Array((ny + 1) * (nz + 1)); let nv = 0;
  for (let i = bits.indexOf(1); i >= 0; ) { const w = i / y | 0; some[w] = 1; i = bits.indexOf(1, (w + 1) * y); } // 안쪽이 하나라도 있는 줄
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) { const w = j + k * (ny + 1); if (!(some[w] | some[w + 1] | some[w + ny + 1] | some[w + ny + 2])) continue; let a = y * j + z * k, l = bits[a] + bits[a + y] + bits[a + z] + bits[a + z + y]; // 이웃한 칸은 가운데 네 점을 함께 쓴다
    for (let i = 0; i < nx; i++, a++) { const b = a + 1, r = bits[b] + bits[b + y] + bits[b + z] + bits[b + z + y], m = l + r; l = r; if (m !== 0 && m !== 8 && !(g && inHole(g, i, j, k))) { vi[a] = nv; at[nv++] = a; } } }
  const cell = new Uint16Array(nv * 3); for (let v = 0, c = 0; v < nv; v++) { const a = at[v], q = a / y | 0, k = q / (ny + 1) | 0; cell[c++] = a - q * y; cell[c++] = q - k * (ny + 1); cell[c++] = k; }
  const I = new Uint32Array(nv * 18); let t = 0; // 면 하나를 네 점이 나누고, 점 하나에 모서리는 열둘까지: 면은 점의 세 배를 넘지 않는다
  const quad = (a, b, c, d, f) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; I[t] = I[t + 3] = a; if (f) { I[t + 1] = b; I[t + 2] = I[t + 4] = c; I[t + 5] = d; } else { I[t + 1] = I[t + 5] = c; I[t + 2] = b; I[t + 4] = d; } t += 6; };
  for (let v = 0; v < nv; v++) { if (cell[v * 3] === 0 || cell[v * 3 + 1] === 0 || cell[v * 3 + 2] === 0) continue; const a = at[v], s = bits[a]; // 부호가 바뀌는 자리는 언제나 점이 있는 칸이다: 온 격자를 다시 돌지 않는다
    if (s !== bits[a + 1]) quad(vi[a - y - z], vi[a - z], vi[a], vi[a - y], s);
    if (s !== bits[a + y]) quad(vi[a - 1 - z], vi[a - 1], vi[a], vi[a - z], s);
    if (s !== bits[a + z]) quad(vi[a - 1 - y], vi[a - y], vi[a], vi[a - 1], s); }
  return { nv, cell, I: I.subarray(0, t) };
}
export function meshOct(P, I, nv) { // 면에서 구한 법선(팔면체 좌표)
  const N = new Float64Array(nv * 3), O = new Int16Array(nv * 2); for (let t = 0; t < I.length; t += 3) { const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3, ex = P[b] - P[a], ey = P[b + 1] - P[a + 1], ez = P[b + 2] - P[a + 2], fx = P[c] - P[a], fy = P[c + 1] - P[a + 1], fz = P[c + 2] - P[a + 2], x = ey * fz - ez * fy, y = ez * fx - ex * fz, z = ex * fy - ey * fx; N[a] += x; N[a + 1] += y; N[a + 2] += z; N[b] += x; N[b + 1] += y; N[b + 2] += z; N[c] += x; N[c + 1] += y; N[c + 2] += z; }
  for (let i = 0; i < nv; i++) { let x = N[i * 3], y = N[i * 3 + 1], z = N[i * 3 + 2]; const s = Math.abs(x) + Math.abs(y) + Math.abs(z) || 1; x /= s; y /= s; if (z < 0) { const a = (1 - Math.abs(y)) * (x < 0 ? -1 : 1), b = (1 - Math.abs(x)) * (y < 0 ? -1 : 1); x = a; y = b; } O[i * 2] = Math.round(x * 127); O[i * 2 + 1] = Math.round(y * 127); } return O;
}
/** figA.bin, figB.bin 을 점과 면으로 되돌린다: 조각 수, 그리고 조각마다 [칸 크기, 시작점, 칸 수, 비워 둘 자리], 안팎 부호, 점의 자리와 법선과 그늘 */
export function unpack(u8) {
  const D = new DataView(u8.buffer, u8.byteOffset), F = o => D.getFloat32(o, true), W = o => D.getUint32(o, true), out = []; let o = 4, tv = 0, ti = 0;
  for (let p = W(0); p--;) {
    const g = { h: F(o), lo: [F(o + 4), F(o + 8), F(o + 12)], n: [W(o + 16), W(o + 20), W(o + 24)], hole: [0, 1, 2, 3, 4, 5].map(q => F(o + 28 + q * 4)) }, { h, lo, n } = g, N = (n[0] + 1) * (n[1] + 1) * (n[2] + 1), bits = new Uint8Array(N); o += 52; for (let i = 0, p = o; i < N; p++) { const b = u8[p]; if (b === 0) { i += 8; continue; } for (let q = 0; q < 8 && i < N; q++, i++) bits[i] = b >> q & 1; } o += (N + 7) >> 3;
    const { nv, cell, I } = faces(bits, n, g), P = new Float32Array(nv * 3), P2 = new Float64Array(nv * 3), oct = new Int8Array(nv * 2), ac = new Uint8Array(nv * 2);
    for (let q = 0; q < 3; q++) for (let i = 0; i < nv; i++) P[i * 3 + q] = P2[i * 3 + q] = lo[q] + (cell[i * 3 + q] + .5) * h + (u8[o++] - 128) / 32 * h;
    const m = meshOct(P2, I, nv); for (let q = 0; q < 2; q++) for (let i = 0; i < nv; i++) oct[i * 2 + q] = m[i * 2 + q] + u8[o++]; for (let q = 0; q < 2; q++) { let s = 0; for (let i = 0; i < nv; i++) { s = s + u8[o++] & 63; ac[i * 2 + q] = s << 2; } }
    out.push({ P, oct, ac, I, at: tv }); tv += nv; ti += I.length;
  }
  const pos = new Float32Array(tv * 3), oct = new Int8Array(tv * 2), ac = new Uint8Array(tv * 2), ix = new Uint32Array(ti); let k = 0; for (const p of out) { pos.set(p.P, p.at * 3); oct.set(p.oct, p.at * 2); ac.set(p.ac, p.at * 2); const I = p.I, at = p.at; for (let i = 0; i < I.length; i++) ix[k++] = I[i] + at; } return { pos, oct, ac, ix };
}
