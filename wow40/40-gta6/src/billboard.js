/* billboard.js : scene 1. The roadside billboard. */
import * as THREE from 'three';
import { neon } from './neon.js';
import { Solid, board, glowMap, car } from './props.js';
import { glyph } from './neon.js';
const WD = 46, HT = 21, BX = 29.5, BY = 7.2, BS = 952;
export function buildBillboard(scene) {
  const G = new THREE.Group(); G.position.set(BX, BY + HT / 2, -BS); G.rotation.y = -.17; scene.add(G);
  const L1 = { t: '하루,', size: 7.0, x: -21.0, y: 3.5 }, num = v => ({ t: v, size: 14.6, x: -21.6, y: -7.2, sp: -.03, r: 1.15 }), L3 = { t: '달러', size: 8.2, x: 8.6, y: -6.7 };
  const a = neon({ lines: [L1, L3], color: '#ff4f9a', rim: '#ff9a45', r: .026, depth: .085, hot: .6, body: '#1d0a26' });
  const nA = neon({ lines: [num('37.9억')], color: '#ff7a2a', rim: '#ff2f7c', r: .022, depth: .075, hot: .42, body: '#1a0722' }), nB = neon({ lines: [num('23.6억')], color: '#1fd0dc', rim: '#1fa5b0', hot: .5, r: .021, depth: .075, body: '#0a1626' });
  [a, nA, nB].forEach(m => { m.position.z = .32; G.add(m); });
  const st = m => m.userData.glyphs.flatMap(q => glyph(q.c).s.map(s => { const o = []; for (let i = 0; i < s.p.length; i += 2) o.push([q.x + s.p[i] * q.k, q.y + s.p[i + 1] * q.k]); if (s.c) o.push(o[0]); return o; }));
  const gA = glowMap(WD, HT, [st(a), st(nA), st(nB)]);
  const face = board(WD, HT, 24,  (g, w, h) => {
    const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#260b3a'); q.addColorStop(.6, '#1a072b'); q.addColorStop(1, '#12041f'); g.fillStyle = q; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += w / 11.5) { g.fillStyle = 'rgba(10,2,20,.35)'; g.fillRect(x, 0, 2, h); g.fillStyle = 'rgba(255,190,220,.10)'; g.fillRect(x + 2, 0, 1, h); }
    g.strokeStyle = '#ff9a55'; g.lineWidth = 5; g.strokeRect(13, 13, w - 26, h - 26); g.strokeStyle = 'rgba(255,190,220,.5)'; g.lineWidth = 1.5; g.strokeRect(21, 21, w - 42, h - 42);
  }, { glow: gA });
  G.add(face); face.userData.u.uSelf.value = .30; face.userData.u.uGlowM.value.set(1, 1, .03, .13, .22, .62, .34, .12, .68).multiplyScalar(12);
  const s = new Solid(), dk = '#1c0f22', md = '#2c1732';
  for (const y of [-HT / 2 - .25, HT / 2 + .25]) s.box(0, y, .05, WD + 1.1, .5, .7, md); for (const x of [-WD / 2 - .3, WD / 2 + .3]) s.box(x, 0, .05, .5, HT + 1, .7, md);
  s.box(0, 0, -.35, WD, HT, .3, dk); for (let i = 0; i <= 8; i++) { const x = -WD / 2 + i * WD / 8; s.box(x, 0, -.9, .28, HT, .5, dk); }
  for (const x of [-17, -5.7, 5.7, 17]) { s.box(x, -HT / 2 - 4, -1.6, .85, 9, .85, dk); s.beam([x, -HT / 2 - 7, -1.6], [x + 6, -HT / 2, -1.6], .28, dk); }
  s.box(0, -HT / 2 - 1.0, 1.0, WD + 1, .14, 1.7, dk); for (let i = 0; i <= 26; i++) s.box(-WD / 2 + i * WD / 26, -HT / 2 - .45, 1.8, .06, 1.1, .06, dk); s.box(0, -HT / 2 + .1, 1.8, WD, .07, .07, dk);
  for (let i = 0; i < 6; i++) { const x = -WD / 2 + 4 + i * 7.6; s.beam([x, HT / 2, .2], [x, HT / 2 + 1.6, 2.8], .12, dk); s.box(x, HT / 2 + 1.55, 3.1, 1.5, .3, .6, md); }
  const steel = s.mesh(); G.add(steel);
  const tags = ['회사 추정', '센서타워 추정'].map((word, i) => { const tag = board(11.4, 2.5, 64, (g, w, h) => { g.fillStyle = i ? '#39c6cf' : '#ffa045'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2a0c36'; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = '#2a0c36'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = (i ? 92 : 104) + 'px Text'; g.lineWidth = 3; g.strokeText(word, w / 2, h / 2 + 6); g.fillText(word, w / 2, h / 2 + 6); }, { self: .55 }); tag.position.set(WD / 2 - 6.6, HT / 2 - 2.6, .5); tag.rotation.z = -.035; G.add(tag); return tag; });
  const subs = [['GTA VI 출시일(11월 19일)까지', '전 세계 소비자가 낸 돈, 예약분 포함'], ['같은 날을 두고 조사 회사', '센서타워가 어림한 값']].map(L => { const m = board(24.6, 4.2, 36, (g, w, h) => { g.fillStyle = '#ffd9e8'; g.textBaseline = 'alphabetic'; g.font = '50px Text'; g.fillText(L[0], 4, 62); g.fillText(L[1], 4, 132); }, { self: .55, alpha: true }); m.position.set(-WD / 2 + 15.4 + 12.3, HT / 2 - 3.75, .25); G.add(m); return m; });
  // a motel behind it
  const mo = new Solid(); const Y0 = -BY - HT / 2; mo.box(20, Y0 + 2.6, -34, 74, 5.2, 9, '#241026'); mo.box(20, Y0 + 5.4, -33, 77, .5, 12, '#3a1a3c'); for (let i = 0; i < 15; i++) { const x = -14 + i * 4.8; mo.box(x, Y0 + 1.6, -29.4, 1.5, 3, .1, '#120816'); const on = [1, 1, 0, 1, 0, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1][i]; mo.box(x + 2.1, Y0 + 2.2, -29.4, 1.5, 1.5, .12, on ? '#ffa050' : '#1a0c1e', on ? 1.6 : 0); mo.box(x - 1.2, Y0 + 2.6, -27.2, .16, 5.2, .16, '#1c0c20'); } mo.box(20, Y0 + 5.42, -26.9, 77, .13, .13, '#17b9c6', 5);
  const motel = mo.mesh(); G.add(motel);
  const plates = [['회사 추정 37.9억', '#ff629f'], ['센서타워 추정 23.6억', '#22c8d2']].map(([t, c], i) => { const w = i ? 14 : 12.4; const m = board(w, 2.5, 40, (g, W, H) => { g.fillStyle = '#1a0829'; g.fillRect(0, 0, W, H); g.strokeStyle = c; g.lineWidth = 5; g.strokeRect(8, 8, W - 16, H - 16); g.fillStyle = '#ffe6f2'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '52px Text'; g.fillText(t, W / 2, H / 2 + 3); }, { self: .4 }); m.position.set(i ? 14.4 : .2, -HT / 2 - 3.1, 1.95); G.add(m); return m; });
  const c = car(); c.position.set(3.4, 0, -(BS - 22)); scene.add(c);
  return { G, plates, update(P, light, S) {
    G.visible = P.s > 380 && P.s < 1000; c.visible = P.s > 500 && P.s < 1000; if (!G.visible) return; const v = P.bbv, on = P.bb; const f = on;
    a.userData.u.uOn.value = f; nA.userData.u.uOn.value = f; nA.userData.u.uK.value = 1 - v; nB.userData.u.uK.value = v; nB.userData.u.uOn.value = 1; nA.userData.u.uGlass.value = 1 - v * .85; nB.userData.u.uGlass.value = v; nB.visible = v > .01; nA.visible = v < .99; nA.position.z = .32 - 1.8 * v; nB.position.z = .32 - 1.8 * (1 - v); // one number sinks into the board, the other comes out
    const k = Math.min(1, on * 1.2) ** 2;
    const flip = (m, i) => { const q = i ? v * 2 - 1 : 1 - v * 2; m.visible = q > .02; m.scale.y = Math.max(.02, q); }; tags.forEach(flip); subs.forEach(flip);
    plates[0].userData.u.uSelf.value = .1 + .75 * (1 - v); plates[1].userData.u.uSelf.value = .1 + .75 * v; face.userData.u.uGlow.value.setRGB(k, k * (1 - v), v); light(0, BX - 12, BY + 6, -BS + 7, v > .5 ? '#22c8d2' : '#ff5a78', k * .5, 16); light(1, BX + 8, BY + 6, -BS + 7, '#ff4f90', k * .4, 16);
  } };
}
