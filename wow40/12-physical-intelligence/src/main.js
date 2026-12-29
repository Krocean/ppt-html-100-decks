/* 6분 53초 : one cloth, one table, one sun. Nobody is seen, only what the hands do to the cloth. */
import * as THREE from 'three';
import { createStage, sceneBlocks, span, smooth, smoother, easeOut, easeIn, easeInOut, mix, clamp, hash, seeded } from './stage.js';
import { createLook, STONE_VS, STONE_FS, CLOTH_VS, CLOTH_FS } from './look.js';
import { Cloth } from './cloth.js';
import { foldInto, curl, reach } from './fold.js';
import { recording } from './codec.js';
import { felt, stitched, STITCH, CHECK, RINGS } from './text.js';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], PI = Math.PI, SUN = new THREE.Vector3(-.62, .46, .56).normalize();
let gl, look, U, world, cam, table, sheet;
// required, not imported: so a page only unwraps the recordings it opens
const REC = {}, BIN = { A: () => require('./openA.bin'), B: () => require('./openB.bin'), C: () => require('./openC.bin'), relief: () => require('./relief.bin'), twist: () => require('./twist.bin'), c1: () => require('./crum1.bin'), c2: () => require('./crum2.bin'), c5: () => require('./crum5.bin') };
/** does the page of slide `page` (0: one page for all) show any of these scenes? It shows its own, and the one before while the page turns */
const shows = (page, ...ks) => !page || ks.some(k => k === page || k === page - 1);
/** the recordings a page needs: its own scene, the one before, and the turn between them */
const NEED = { 1: ['relief'], 2: ['c1', 'c2', 'c5'], 3: ['twist'], 5: ['c5'], 9: ['relief'], '0>1': ['A', 'B', 'C'], '1>2': ['c1'], '4>5': ['C'], '5>6': ['A'], '6>7': ['C'], '7>8': ['A', 'C'], '8>9': ['A'] };
let toRead = []; function load(page) { const want = new Set(); for (let k = 1; k <= 9; k++) { if (shows(page, k)) (NEED[k] || []).forEach(x => want.add(x)); if (!page || k === page) (NEED[`${k - 1}>${k}`] || []).forEach(x => want.add(x)); } for (const k of want) REC[k] = recording(BIN[k]()); toRead = ['A', 'B', 'C', 'c1', 'c5', 'c2', 'twist'].filter(k => REC[k]).map(k => REC[k]); if (page === 1) for (let i = 4; i < 8; i++) REC.A.frame(i); /* the first picture of the opening */ }
/** a recording is read when a picture asks for it. What nothing has asked for yet (the later parts of the opening, the other heaps) is read bit by bit while the show runs */
function readOn(ms) { while (toRead.length && toRead[0].read(0)) toRead.shift(); if (toRead.length) toRead[0].read(ms); }
/** frame f (0..113) of the long recording, kept in three parts */
function reel(c, f) { const r = f < 38 ? [REC.A, f] : f < 80 ? [REC.B, f - 36] : [REC.C, f - 78]; c.play(r[0], r[1]); const p = c.p; for (let k = 2; k < p.length; k += 3) if (p[k] < .04 && p[k - 1] > -9.2) p[k] = .04; }

/* ---------- opening ---------- */
const curve = pts => { // smooth and never backwards: display time -> frame of the recording
  const n = pts.length, h = [], dl = [], m = []; for (let i = 0; i < n - 1; i++) { h[i] = pts[i + 1][0] - pts[i][0]; dl[i] = (pts[i + 1][1] - pts[i][1]) / h[i]; } m[0] = dl[0]; m[n - 1] = dl[n - 2]; for (let i = 1; i < n - 1; i++) m[i] = dl[i - 1] * dl[i] <= 0 ? 0 : 2 / (1 / dl[i - 1] + 1 / dl[i]);
  return t => { if (t <= pts[0][0]) return pts[0][1]; if (t >= pts[n - 1][0]) return pts[n - 1][1]; let i = 0; while (t > pts[i + 1][0]) i++; const u = (t - pts[i][0]) / h[i], a = pts[i], b = pts[i + 1], u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * a[1] + (u3 - 2 * u2 + u) * h[i] * m[i] + (3 * u2 - 2 * u3) * b[1] + (u3 - u2) * h[i] * m[i + 1]; };
};
const REEL = curve([[0, 5.7], [.3, 9.4], [.82, 21], [1.22, 36], [1.5, 42], [1.74, 47], [2.1, 57], [2.68, 77], [2.98, 88], [3.44, 104], [3.72, 113]]);

/* ---------- small things: the two orange finger tips, the woven label ---------- */
const PLAIN_VS = `varying vec3 vP,vN;varying vec2 vT;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);vT=uv;gl_Position=projectionMatrix*viewMatrix*w;}`;
const RUBBER_FS = `varying vec3 vP,vN,vO;uniform vec3 uC;void main(){vec3 n=normalize(vN);vec3 V=normalize(uEye-vP),H=normalize(V+uSun);float pad=smoothstep(-.86,-.84,vO.y),rib=smoothstep(.1,.02,abs(fract(vO.y*6.5)-.5))*smoothstep(-.62,-.58,vO.y)*smoothstep(.2,.16,vO.y)*smoothstep(.2,.17,abs(vO.x)),seam=smoothstep(.035,.0,abs(vO.y+.85)),screw=smoothstep(.085,.075,length(vO.xy-vec2(0.,-1.35)));
 float sh=shadow(vP,uSun,.05)*gobo(vP),nl=max(dot(n,uSun),0.);vec3 b=mix(vec3(.035,.045,.085),uC,pad);b*=(1.-.45*rib)*(1.-.7*seam);b=mix(b,vec3(.3,.31,.34),screw*.5);
 vec3 c=b*(uSunC*nl*sh+uSkyC*(.35+.45*n.z)+uBounce*(.5-.5*n.z));c+=b*vec3(1.,.45,.1)*uSunC*pow(1.-max(dot(n,V),0.),2.)*.25*sh*pad;c+=pow(max(dot(n,H),0.),mix(60.,30.,pad))*sh*uSunC*mix(.3,.14,pad);gl_FragColor=vec4(grade(c),1.);}`;
function tips() { // two rubber pads, all that is ever seen of the machine
  const o = new THREE.Shape(), w = .23, B = -2.6; o.moveTo(-w, B); o.lineTo(w, B); o.lineTo(w, .18); o.absarc(0, .18, w, 0, PI, false); o.lineTo(-w, B);
  const g = new THREE.ExtrudeGeometry(o, { depth: .1, bevelEnabled: true, bevelThickness: .06, bevelSize: .06, bevelSegments: 6, curveSegments: 20 }); g.translate(0, 0, -.05); const m = look.mat(PLAIN_VS.replace('varying vec2 vT;', 'varying vec2 vT;varying vec3 vO;').replace('vT=uv;', 'vT=uv;vO=position;'), RUBBER_FS, { uC: { value: look.hex('#FF9A1F').multiply(new THREE.Vector3(1.15, .85, .6)) } }), dm = look.depthMat('void main(){gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}');
  const a = [0, 1].map(() => { const x = new THREE.Mesh(g, m), c = new THREE.Mesh(g, dm); x.matrixAutoUpdate = c.matrixAutoUpdate = false; world.add(x); look.casters.add(c); return { x, c }; });
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = V3(1, 1, 1), p = V3(0, 0, 0);
  /** the pinch: where, which way the fingers point (angle on the table), tilt, how far apart */
  return { set(on, x, y, z, ang = 0, tilt = 0, gap = .1, size = 1) { a.forEach(({ x: o, c }, i) => { o.visible = c.visible = on; if (!on) return; const k = i ? -1 : 1; e.set(tilt + k * .12, 0, ang, 'ZXY'); q.setFromEuler(e); p.set(0, 0, k * (gap + .05) * size).applyQuaternion(q); p.x += x; p.y += y; p.z += z; s.setScalar(size); M.compose(p, q, s); o.matrix.copy(M); c.matrix.copy(M); o.matrixWorldNeedsUpdate = c.matrixWorldNeedsUpdate = true; }); } };
}
const LABEL_FS = `varying vec3 vP,vN;varying vec2 vT;uniform sampler2D tL,tWeave;void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;vec4 m=texture2D(tL,vT);vec4 w=texture2D(tWeave,vT*vec2(5.4,3.1));vec2 e=vec2(1./900.,1./512.);float hx=texture2D(tL,vT+vec2(e.x,0.)).r-texture2D(tL,vT-vec2(e.x,0.)).r,hy=texture2D(tL,vT+vec2(0.,e.y)).r-texture2D(tL,vT-vec2(0.,e.y)).r;
 n=normalize(n+vec3((w.xy*2.-1.)*.22-vec2(hx,hy)*.5*(1.-step(.99,m.b)),0.));float sh=mix(1.,shadow(vP,uSun,.05),.3);vec3 cl=vec3(.955,.935,.88)*(.93+.1*w.a);cl=mix(cl,m.b>.5?vec3(1.,.33,.02):vec3(.012,.035,.2),m.r*.96);
 vec3 c=cl*(uSunC*.62*max(dot(n,uSun),0.)*sh+uSkyC*.42+uBounce*.2);gl_FragColor=vec4(grade(c),1.);}`;
/** a woven label. draw(g, w, h) paints the letters in red (thread) and red+blue (orange thread) */
function label(w, h, draw) {
  const c = document.createElement('canvas'); c.width = 900; c.height = Math.round(900 * h / w); const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); draw(g, c.width, c.height); const t = new THREE.CanvasTexture(c); t.anisotropy = 8;
  const geo = new THREE.PlaneGeometry(w, h, 40, 8), m = new THREE.Mesh(geo, look.mat(PLAIN_VS, LABEL_FS, { tL: { value: t }, tWeave: { value: look.weave } }, { side: THREE.DoubleSide })), d = new THREE.Mesh(geo, look.depthMat('void main(){gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}')); world.add(m); look.casters.add(d); m.matrixAutoUpdate = d.matrixAutoUpdate = false; m.frustumCulled = d.frustumCulled = false;
  return { m, d, w, h, on(v) { m.visible = d.visible = v; }, place(M) { for (const o of [m, d]) { o.matrix.copy(M); o.matrixWorldNeedsUpdate = true; } }, /** a strip that comes out of the seam at x = 0 : k 0..1 how far it is out, lift: how much its end stands up */
    bend(x0, y0, z0, k, lift) { const p = geo.attributes.position; let i = 0; const a = []; let x = 0, z = 0, th = 0; for (let n = 0; n <= 40; n++) { const s = n / 40; a.push([x, z]); th = -.55 * Math.exp(-s * 7) + lift * s * s; x += Math.cos(th) * w / 40; z += Math.sin(th) * w / 40; } for (let r = 0; r <= 8; r++) for (let n = 0; n <= 40; n++, i++) { p.setXYZ(i, x0 + a[n][0] - (1 - k) * w, y0 + (.5 - r / 8) * h, Math.max(.02, z0 + a[n][1]) + (r === 4 ? 0 : .004)); } p.needsUpdate = true; geo.computeVertexNormals(); } };
}

const CAM = [0, [.12, -9.4, 17.6, .12, -.12, 0, 24.5], [0, -4.6, 18.6, 0, -.25, 0, 30], [0, -5.5, 16.6, 0, -.35, 0, 34], [0, -5.5, 16.6, 0, -.35, 0, 34], [0, -7.2, 16.4, 0, -.35, 0, 33], [0, -7.4, 15.6, 0, -.3, 0, 34], [.6, -10.4, 5.0, .9, 2.4, .6, 42], [.4, -17.5, 3.0, .4, 0, 4.05, 31], [0, -5.5, 16.6, 0, -.35, 0, 34]];
let BOX = [0, 0, 14, 11, 34];
const lerp = (a, b, u) => a.map((x, i) => mix(x, b[i], u));
function setCam(S, a, par = 1) { camera(a[0] + S.px * .45 * par, a[1] - S.py * .32 * par, a[2], a[3], a[4], a[5], a[6]); }
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
function camera(ex, ey, ez, tx, ty, tz, fov, roll = 0) { cam.fov = fov; cam.position.set(ex, ey, ez); cam.up.set(Math.sin(roll), Math.cos(roll), 1); cam.lookAt(tx, ty, tz); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); U.uEye.value.copy(cam.position); }


/* ---------- 1: the folded sheet ---------- */
const REST = 9, SQ = .92, EDGE = [-6.05, -3.84, .74, .67], TW = 11.7, TH = 7.3, SC = .725, DY = 1.09, NU = 176, NV = 102; let pinch, tag, tag9, top_, still, topFlat, topRel, topDig, near1, last1 = '';
const breathe = t => { const u = (t % 7.4) / 7.4; return smoother(span(u, .1, .3)) * (1 - smoother(span(u, .5, .72))); };
/** the packet as it lies: the folded sheet, its top layer without anything under it, and with the figures under it */
function prep() {
  if (!still) { const keep = sheet.p; sheet.p = new Float32Array(keep.length); foldInto(sheet, 1, 1, { settle: 1 }); still = sheet.p; sheet.p = keep; for (let k = 0; k < still.length; k += 3) { still[k + 1] *= SQ; still[k + 2] = Math.max(.02, still[k + 2]); }
    topFlat = new Float32Array(NU * NV * 3); let H = new Float32Array(NU * NV); // how high the sheet lies under every point of the top layer
    for (let k = 0; k < still.length; k += 3) { const a = Math.round((still[k] / TW + .5) * (NU - 1)), b = Math.round((still[k + 1] / TH + .5) * (NV - 1)), z = still[k + 2]; for (let j = Math.max(0, b - 1); j <= Math.min(NV - 1, b + 1); j++) for (let i = Math.max(0, a - 1); i <= Math.min(NU - 1, a + 1); i++) if (z > H[j * NU + i]) H[j * NU + i] = z; }
    const H0 = H.slice(); let G = new Float32Array(H.length); for (let n = 0; n < 8; n++) { for (let j = 0, k = 0; j < NV; j++) { const up = j ? NU : 0, dn = j < NV - 1 ? NU : 0; for (let i = 0; i < NU; i++, k++) { const m = (H[i ? k - 1 : k] + H[i < NU - 1 ? k + 1 : k] + H[k - up] + H[k + dn]) / 4, h = H0[k]; G[k] = h > m ? h : m; } } const o = H; H = G; G = o; }
    for (let j = 0, k = 0; j < NV; j++) for (let i = 0; i < NU; i++, k++) { topFlat[k * 3] = (i / (NU - 1) - .5) * TW; topFlat[k * 3 + 1] = (j / (NV - 1) - .5) * TH; topFlat[k * 3 + 2] = H[k] + .016; } }
  if (!topRel && REC.relief) { topRel = new Float32Array(NU * NV * 3); topDig = new Uint8Array(NU * NV); const r = REC.relief.frame(0), k0 = REC.relief.s, sc = SC; for (let j = 0, k = 0; j < NV; j++) for (let i = 0; i < NU; i++, k++) { const x = topFlat[k * 3], y = topFlat[k * 3 + 1], X = x / sc, Y = (y - DY) / sc, fx = (X / 24.5 + .5) * 255, fy = (Y / 17 + .5) * 159, a = Math.floor(fx), b = Math.floor(fy), u = fx - a, v = fy - b, q = (b * 256 + a) * 3, m = smooth((TW / 2 - Math.abs(x)) / .28) * smooth((TH / 2 - Math.abs(y)) / .18) * smooth((Y + 3.95) / .5); for (let c = 0; c < 3; c++) { const g = (r[q + c] * (1 - u) + r[q + 3 + c] * u) * (1 - v) + (r[q + 768 + c] * (1 - u) + r[q + 771 + c] * u) * v; topRel[k * 3 + c] = m * (c === 0 ? g * k0 * sc - X * sc : c === 1 ? g * k0 * sc - Y * sc : Math.max(0, g * k0 - .04) * sc); } topDig[k] = X < -3.35 ? 0 : X < -1.55 ? 1 : X < 2.95 ? 2 : 3; }
    for (let n = 0; n < 2; n++) { const c = topRel.slice(); for (let j = 1; j < NV - 1; j++) for (let i = 1; i < NU - 1; i++) for (let e = 0; e < 3; e++) { const q = (j * NU + i) * 3 + e, w = NU * 3; topRel[q] = c[q] * .36 + (c[q - 3] + c[q + 3] + c[q - w] + c[q + w]) * .12 + (c[q - w - 3] + c[q - w + 3] + c[q + w - 3] + c[q + w + 3]) * .04; } } }
}
/** the top layer with every figure risen by g[0..3] */
function rise(g) { const p = top_.p; for (let k = 0, q = 0; q < p.length; k++, q += 3) { const w = g[topDig[k]], v = Math.min(1, w); p[q] = topFlat[q] + topRel[q] * v; p[q + 1] = topFlat[q + 1] + topRel[q + 1] * v; p[q + 2] = topFlat[q + 2] + topRel[q + 2] * w; } }
/** 0: the figures stand. 1: whoever held them from below has let go. Held while pressed, back with a spring */
const sunk = S => { const u = S.user, t = S.time - u.at1; return u.on1 ? mix(u.v1, 1, smoother(t / 1.25)) : t > 1.6 ? 0 : u.v1 * (1 - spring(t / 1.1)); };
const spring = u => u <= 0 ? 0 : u >= 1.45 ? 1 : 1 - Math.cos(u * PI * 1.9) * Math.exp(-u * 4.6) * (1 - u / 1.45);
const FALL = [0, .1, .2, .34];
function scene1(S, t, live = 1, fly = null) { mood(1); prep(); if (!fly) t += .2;
  const reeling = t < 3.92; G0(S, .5 * smoother(span(t, 4.4, 5.6)));
  const up = smoother(span(t, 4.9, 5.2)), dn = smoother(span(t, 1.45, 2.0)) * (1 - smoother(span(t, 3.0, 3.4))), sl = .5 + .5 * Math.sin(S.time * .5); // the beam: it creeps up and down the figures
  if (reeling) U.uSill.value.set(.18, .62 + .06 * sl, dn); else U.uSill.value.set(.62 + .03 * sl, 1.02 + .07 * sl, fly ? fly.k : up);
  table.material.uniforms.uSill.value.set(1, 2, U.uSill.value.z * .5);
  const v = sunk(S) * live, lift = breathe(Math.max(0, S.time)) * .5 * live * smoother(span(t, 6.2, 6.7)) + v * (.55 + S.user.c1), held = t >= 6.7 && !fly, id1 = v.toFixed(4) + '|' + lift.toFixed(4);
  if (held) { // nothing moves but the corner, and the figures while they are pressed down
    const fresh = key !== '1', c1 = 1.1 + lift * 1.6, r1 = .5 + lift * .25; corners(); if (!topNow) { rise([1, 1, 1, 1]); topNow = top_.p.slice(); }
    if (fresh) { sheet.p.set(still); curl(sheet, ...EDGE, c1, r1, .44); sheet.finish(); } else if (id1 !== last1) corner(sheet, still, near1[0], c1, r1);
    if (v || fresh || +last1.split('|')[0]) { if (v) rise(FALL.map(f => 1 - clamp(v * 1.34 - f, -1, 1))); else top_.p.set(topNow); curl(top_, ...EDGE, c1, r1, .44); top_.finish(); } else if (id1 !== last1) corner(top_, topNow, near1[1], c1, r1);
    key = '1'; last1 = id1;
  } else {
    if (reeling) reel(sheet, REEL(t - .2));
    else if (fly) { foldInto(sheet, fly.a, fly.b, { wave: fly.w, time: fly.t, settle: fly.s }); const c = Math.cos(fly.r), n = Math.sin(fly.r), sq = mix(1, SQ, smoother(fly.b)); for (let k = 0, p = sheet.p; k < sheet.N; k++) { const q = k * 3, x = p[q], y = p[q + 1] * sq; p[q] = x * c - y * n + fly.x; p[q + 1] = x * n + y * c + fly.y; p[q + 2] += fly.z; } }
    else {
      const a = span(t, 4.0, 4.52), b = span(t, 4.34, 4.9), air = 1 - smoother(span(t, 4.62, 5.02));
      foldInto(sheet, a, b, { wave: .5 * air * (1 - .55 * a), time: t, settle: smoother(span(t, 4.7, 5.05)) });
      const px = mix(-15, 0, easeOut(span(t, 3.9, 4.6), 2.6)), py = mix(5, 0, easeOut(span(t, 3.9, 4.7), 2.2)), pz = 3.6 * (1 - easeIn(span(t, 4.42, 5.0), 2.1)), ro = -.62 * (1 - smoother(span(t, 3.95, 4.8))), ti = .5 * (1 - smoother(span(t, 3.95, 4.7))), p = sheet.p, c = Math.cos(ro), s = Math.sin(ro), cT = Math.cos(ti), sT = Math.sin(ti), sq = mix(1, SQ, smoother(b));
      const thud = Math.exp(-Math.max(0, t - 4.98) * 9) * smoother(span(t, 4.93, 5.0));
      for (let k = 0; k < sheet.N; k++) { const q = k * 3; let x = p[q], y = p[q + 1] * sq, z = p[q + 2]; if (thud > .003) z *= 1 + thud * .5 * Math.sin(x * .9 + t * 20) * Math.min(1, Math.abs(y) / 4); const x1 = x * cT + z * sT, z1 = z * cT - x * sT; p[q] = x1 * c - y * s + px; p[q + 1] = x1 * s + y * c + py; p[q + 2] = Math.max(.02, z1 + pz); }
    }
    if (!reeling) curl(sheet, ...EDGE, (1.1 + lift * 1.6) * smoother(span(t, 4.98, 5.5)), .5 + lift * .25, .44);
    sheet.finish();
    if (t > 5.0 && topRel) { const T = t - 5.04; rise(FALL.map(f => spring((T - f * 1.5) / .62))); curl(top_, ...EDGE, (1.1 + lift * 1.6) * smoother(span(t, 4.98, 5.5)), .5 + lift * .25, .44); top_.finish(); }
  }
  sheet.visible(true); top_.visible(t > 5.0); top_.u.uMark.value = span(t, 5.9, 6.62);
  /* finger tips: at the corner that is lifted, then resting by the packet */
  { const u = smoother(span(t, 5.1, 5.9)), h = 1.1 + lift * 1.6, ex = EDGE[0] + .74 * (h * .62), ey = EDGE[1] + .67 * (h * .62); pinch.set(t > 5.1, mix(-13, ex, u), mix(-9, ey, u), mix(5, .98 + lift * .55, u), -.76 + Math.sin(S.time * .7) * .04, -.32, .09, 1.35); }
  { const k = smoother(span(t, 5.3, 6.1)); tag.on(k > 0); if (k > 0) { M1.makeRotationZ(-.05); M1.setPosition(3.42 + 3.4 * (1 - k), -2.72, 0); tag.place(M1); tag.bend(0, 0, .96, 1, .05 + .05 * Math.sin(S.time * .9) * live + .9 * (1 - k)); } }
  const c0 = smoother(span(t, .2, 2.3)), c1 = smoother(span(t, 3.3, 5.0)), back = smoother(span(t, 3.3, 4.2)) * 4.2, near = smoother(span(t, 4.7, 6.1)), C = CAM[1];
  if (!fly) setCam(S, [mix(0, C[0], c1), mix(mix(-4.6, -5.5, c0), C[1], c1), mix(mix(17.4, 16.2, c0) + back, C[2], near), mix(0, C[3], c1), mix(-.35, C[4], c1), 0, mix(34, C[6], near)], near);
  BOX = [0, 0, 14, 11, 34];
}
let topNow;
/** the points a lifted corner can move, and the ones whose light changes with them */
function corners() { if (near1 || !topRel) return; const a = sheet.p, b = top_.p; sheet.p = still.slice(); rise([1, 1, 1, 1]); near1 = [reach(sheet, ...EDGE, 4.0, .44), reach(top_, ...EDGE, 4.0, .44)]; sheet.p = a; }
function corner(c, from, r, s0, R) { const p = c.p; for (let e = 0; e < r.move.length; e++) { const q = r.move[e] * 3; p[q] = from[q]; p[q + 1] = from[q + 1]; p[q + 2] = from[q + 2]; } curl(c, ...EDGE, s0, R, .44, r.move); c.finishAt(r.near); }


/* ---------- things of the other pages ---------- */
const INST_VS = `varying vec3 vP,vN;varying vec2 vT;varying float vS;attribute float aS;void main(){mat4 M=modelMatrix*instanceMatrix;vec4 w=M*vec4(position,1.);vP=w.xyz;vN=normalize(mat3(M)*normal);vT=uv;vS=aS;gl_Position=projectionMatrix*viewMatrix*w;}`;
const INST_D = 'void main(){gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);}', PLAIN_D = 'void main(){gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}';
const T8 = 'vec3 lite(vec3 b,vec3 n,float sh){return b*(uSunC*max(dot(n,uSun),0.)*sh+uSkyC*(.34+.3*n.z)+uBounce*(.5-.5*n.z));}';
let crum; const P = {}, off = [];
const vis = (o, v) => { o.visible = v; };
const add = (geo, mat, depth, inst) => { const m = inst ? new THREE.InstancedMesh(geo, mat, inst) : new THREE.Mesh(geo, mat), d = depth ? (inst ? new THREE.InstancedMesh(geo, look.depthMat(INST_D), inst) : new THREE.Mesh(geo, look.depthMat(PLAIN_D))) : null; m.frustumCulled = false; world.add(m); if (d) { d.frustumCulled = false; look.casters.add(d); } const o = { m, d, visible(v) { m.visible = v; if (d) d.visible = v; }, at(x, y, z) { m.position.set(x, y, z); if (d) d.position.set(x, y, z); } }; off.push(o); return o; };
const write = (lines, size, o) => { const f = felt(look, lines, size, o); world.add(f.mesh); off.push(f); return f; };

function build2() {
  const B = 6.0, geo = new THREE.BoxGeometry(B + .5, B + .5, .3); geo.translate(0, 0, .15);
  P.board = add(geo, look.mat(PLAIN_VS, `varying vec3 vP,vN;varying vec2 vT;uniform sampler2D tCrumple;uniform vec2 uAt;${T8}void main(){vec3 n=normalize(vN);vec2 q=(vP.xy-uAt)/${B.toFixed(1)}*8.+4.;vec4 a=texture2D(tCrumple,vP.xy*vec2(.05,.4)),e=texture2D(tCrumple,vP.xy*.9);bool in8=q.x>0.&&q.y>0.&&q.x<8.&&q.y<8.&&n.z>.5;vec3 b=vec3(.03,.045,.16);if(in8){float ck=mod(floor(q.x)+floor(q.y),2.);b=mix(vec3(.022,.035,.15),vec3(.74,.68,.56),ck)*(.86+.3*a.a);vec2 g=min(fract(q),1.-fract(q));float w=.012+fwidth(q.x);b*=mix(.45,1.,smoothstep(0.,w,min(g.x,g.y)));}n=normalize(n+vec3((e.xy*2.-1.)*.03,0.));float sh=shadow(vP,uSun,.03)*gobo(vP);vec3 c=lite(b,n,sh);vec3 H=normalize(normalize(uEye-vP)+uSun);c+=pow(max(dot(n,H),0.),60.)*sh*.25;gl_FragColor=vec4(grade(c),1.);}`, { uAt: { value: new THREE.Vector2(-4.7, 1.25) } }), true);
  P.board.at(-4.7, 1.25, 0);
  const L = pts => new THREE.LatheGeometry(pts.map(a => new THREE.Vector2(a[0], a[1])), 28).rotateX(PI / 2), base = [[.0, 0], [.27, 0], [.28, .05], [.24, .1], [.25, .14], [.16, .2]];
  const pawn = L([...base, [.1, .4], [.17, .45], [.09, .48], [.15, .56], [.16, .64], [.12, .73], [0, .77]]), bish = L([...base, [.1, .62], [.19, .67], [.1, .71], [.16, .82], [.15, .93], [.06, 1.06], [.06, 1.12], [0, 1.15]]), king = L([...base, [.12, .8], [.21, .86], [.11, .91], [.2, 1.18], [.17, 1.22], [.07, 1.27], [.06, 1.36], [0, 1.38]]), queen = L([...base, [.12, .74], [.2, .8], [.11, .85], [.15, 1.02], [.24, 1.16], [.17, 1.13], [.1, 1.19], [.08, 1.25], [0, 1.28]]), rook = L([...base, [.15, .58], [.21, .64], [.21, .84], [.15, .84], [.15, .76], [0, .76]]);
  const set = [[pawn, [[1, 2, 1], [2, 1, 1], [3, 3, 1], [5, 1, 1], [6, 2, 1], [1, 5, 0], [3, 4, 0], [4, 6, 0], [6, 5, 0], [7, 6, 0]]], [bish, [[2, 3, 1], [5, 5, 0]]], [king, [[6, 0, 1], [6, 7, 0]]], [queen, [[3, 0, 1], [3, 7, 0]]], [rook, [[4, 0, 1], [0, 7, 0], [4, 7, 0]]]], M = new THREE.Matrix4(), fs = `varying vec3 vP,vN;varying vec2 vT;varying float vS;${T8}void main(){vec3 n=normalize(vN),b=mix(vec3(.025,.04,.17),vec3(.8,.74,.62),vS);float sh=shadow(vP,uSun,.05)*gobo(vP);vec3 c=lite(b,n,sh);vec3 H=normalize(normalize(uEye-vP)+uSun);c+=pow(max(dot(n,H),0.),70.)*sh*uSunC*.3;gl_FragColor=vec4(grade(c),1.);}`;
  P.men = set.map(([g, at]) => { g.setAttribute('aS', new THREE.InstancedBufferAttribute(new Float32Array(at.map(a => a[2])), 1)); const o = add(g, look.mat(INST_VS, fs), true, at.length); at.forEach(([c, r], i) => { M.makeScale(1.05, 1.05, 1.05); M.setPosition(-4.7 + (c - 3.5) * B / 8, 1.25 + (r - 3.5) * B / 8, .3); o.m.setMatrixAt(i, M); o.d.setMatrixAt(i, M); }); return o; });
  P.t2a = write(['체스는 쉽고,'], 1.02, { at: [-7.75, -3.55, .03] }); P.t2b = write(['빨래는 어렵다'], 1.02, { at: [1.6, -3.55, .03] });
}
function build4() {
  // six hands of six bodies, one thread
  P.hands = [[-6.7, 2.35, 'two'], [-2.35, 2.95, 'five'], [2.35, 2.95, 'soft'], [6.7, 2.35, 'three'], [-6.9, -1.35, 'cup'], [6.9, -1.35, 'hook']].map(h => ({ x: h[0], y: h[1], k: h[2] })); P.knot = [0, -.75];
  const R = [-10, -5.6, 10, 5.6], Z = 1.4;
  P.art4 = stitched(R, (g, k, w, h) => {
    const X = x => (x - R[0]) * k, Y = y => (R[3] - y) * k; g.strokeStyle = g.fillStyle = '#fff'; g.lineCap = g.lineJoin = 'round';
    const [kx, ky] = P.knot; for (const q of P.hands) {
      const a = Math.atan2(q.y - ky, q.x - kx) * .82 + (q.x < 0 ? Math.sign(q.y - ky) * PI * .18 : 0), c = Math.cos(a), s = Math.sin(a), at = (u, v) => [X(q.x + (u * c - v * s) * Z), Y(q.y + (u * s + v * c) * Z)];
      const seg = (p, lw = .2) => { g.lineWidth = lw * Z * k; g.beginPath(); p.forEach((z, i) => g[i ? 'lineTo' : 'moveTo'](...at(...z))); g.stroke(); }, poly = p => { g.lineWidth = .07 * Z * k; g.beginPath(); p.forEach((z, i) => g[i ? 'lineTo' : 'moveTo'](...at(...z))); g.closePath(); g.fill(); g.stroke(); }, dot = (u, v, r, col = '#fff') => { g.fillStyle = col; g.beginPath(); g.arc(...at(u, v), r * Z * k, 0, 7); g.fill(); g.fillStyle = '#fff'; };
      const wr = q.k === 'five' ? -1.12 : -1.02, [ex, ey] = at(wr, 0), [kX, kY] = [X(kx), Y(ky)], ax = at(wr - .9, 0); // running stitch from the knot to the wrist
      g.lineWidth = .075 * k; g.setLineDash([.24 * k, .17 * k]); g.beginPath(); g.moveTo(ex, ey); g.bezierCurveTo(ax[0], ax[1], kX + (ex - kX) * .34, kY + (ey - kY) * .12, kX, kY); g.stroke(); g.setLineDash([]);
      if (q.k === 'two') { poly([[-.9, -.2], [-.56, -.2], [-.56, .2], [-.9, .2]]); poly([[-.4, -.74], [-.2, -.74], [-.2, .74], [-.4, .74]]); for (const v of [-1, 1]) { seg([[.02, v * .68], [.42, v * .74]], .22); seg([[.66, v * .7], [1.06, v * .34]], .2); dot(-.3, v * .5, .07, '#000'); } }
      if (q.k === 'three') { poly([[-.9, -.17], [-.72, -.17], [-.72, .17], [-.9, .17]]); dot(-.28, 0, .34); dot(-.28, 0, .13, '#000'); for (const v of [-1, 0, 1]) { seg([[.2, v * .34], [.52, v * .62]], .2); seg([[.74, v * .62], [1.14, v * .3]], .16); } }
      if (q.k === 'five') { poly([[-.98, -.3], [-.16, -.46], [-.1, .4], [-.98, .28]]); for (let i = 0; i < 4; i++) { const v = -.4 + i * .27, sp = (i - 1.5) * .11, L = [.34, .42, .4, .3][i]; let u = .12, w = v; for (let j = 0; j < 3; j++) { const l = L * [.62, .5, .36][j]; seg([[u, w], [u + l, w + sp * l * 2]], .165 - j * .012); u += l + .2; w += sp * (l + .2) * 2; } } seg([[-.62, .52], [-.4, .74]], .17); seg([[-.22, .88], [.02, 1.0]], .15); }
      if (q.k === 'cup') { seg([[-.86, -.1], [-.86, .1]], .2); [[-.58, .22], [-.32, .34], [-.06, .46]].forEach(z => seg([[z[0], -z[1]], [z[0], z[1]]], .13)); poly([[.16, -.44], [.62, -.86], [.8, -.86], [.8, .86], [.62, .86], [.16, .44]]); g.lineWidth = .06 * k; g.strokeStyle = '#000'; g.beginPath(); g.moveTo(...at(.56, -.7)); g.lineTo(...at(.56, .7)); g.stroke(); g.strokeStyle = '#fff'; }
      if (q.k === 'hook') { seg([[-.88, 0], [-.6, 0]], .24); const p = [[-.32, 0], [.1, 0]]; for (let i = 0; i <= 26; i++) { const t = -PI / 2 + i / 26 * PI * 1.3; p.push([.3 + Math.cos(t) * .62, .62 + Math.sin(t) * .62]); } for (let i = 1; i < p.length; i++) seg([p[i - 1], p[i]], .22 - .13 * Math.max(0, i - 14) / 14); }
      if (q.k === 'soft') { seg([[-.9, -.17], [-.9, .17]], .16); const f = t => [-.62 + t * 1.75, .3 * Math.sin(t * 5.6) * (.35 + t)]; for (let i = 0; i <= 160; i++) { const t = i / 160; dot(...f(t), .25 - .17 * t); } for (let i = 0; i < 6; i++) { const t = .08 + i * .15, e = f(t); dot(e[0], e[1] + (.09 - .05 * t) * (i & 1 ? 1 : 1), .062 - .03 * t, '#000'); } }
    }
    { const cx = X(kx), cy = Y(ky), B = (x, y) => [cx + x * k, cy - y * k]; g.beginPath(); for (let i = 0; i <= 120; i++) { const a = i / 120 * PI * 2, c = Math.cos(a), s = Math.sin(a), r = 1 + .045 * Math.abs(Math.sin(a * 5.5 + .3)) - .1 * Math.exp(-((Math.abs(s) - 1) ** 2) * 60) * (Math.abs(c) < .3 ? 1 : 0); g[i ? 'lineTo' : 'moveTo'](...B(c * .88 * r, s * .68 * r)); } g.closePath(); g.fill(); // two halves, seen from above, and their furrows
      g.strokeStyle = '#000'; const L = (w, ...p) => { g.lineWidth = w * k; g.beginPath(); g.moveTo(...B(...p[0])); for (let i = 1; i < p.length; i += 2) g.quadraticCurveTo(...B(...p[i]), ...B(...p[i + 1])); g.stroke(); };
      L(.062, [0, .74], [.05, .4], [0, .1], [-.05, -.3], [0, -.74]); for (const s of [-1, 1]) { L(.052, [s * .2, .62], [s * .16, .34], [s * .42, .36], [s * .62, .4], [s * .56, .16]); L(.052, [s * .16, .12], [s * .42, .2], [s * .38, -.02], [s * .34, -.2], [s * .62, -.14], [s * .8, -.1], [s * .86, .08]); L(.052, [s * .16, -.2], [s * .22, -.42], [s * .44, -.38], [s * .62, -.36], [s * .58, -.54]); } g.strokeStyle = '#fff'; }
    g.fillStyle = '#fff'; g.textBaseline = 'alphabetic'; g.font = `${1.02 * k}px Title`; g.textAlign = 'center'; try { g.letterSpacing = `${-.03 * k}px`; } catch { } g.fillText('몸은 여럿, 두뇌는 하나', X(0), Y(-3.72));
  }, 92);
  const u = sheet.u; u.tMark2.value = P.art4.tex; u.uMarkR2.value.copy(P.art4.rect);
  // how much every point of the sheet belongs to a hand ; sin(11 a + x) without the angle a: (cos a, sin a) to the eleventh power
  P.pull = new Float32Array(sheet.N * 3); const uv = sheet.uv, [KX, KY] = P.knot, own = [...P.hands, { x: KX, y: KY, s: .7 }].map(q => ({ c: q.x + (q.x - KX) * .06, e: q.y + (q.y - KY) * .06, g: q.s || 1, sx: Math.sin(q.x), cx: Math.cos(q.x) }));
  for (const { c, e, g, sx, cx } of own) for (let k = 0, n = sheet.N; k < n; k++) {
    const rx = uv[k * 2] - c, ry = uv[k * 2 + 1] - e, r2 = rx * rx + ry * ry; if (r2 > 45) continue; const r = Math.sqrt(r2), w = Math.exp(-r2 / 1.5) * g * .42, a = r > 0 ? rx / r : 1, b = r > 0 ? ry / r : 0;
    const a2 = a * a - b * b, b2 = 2 * a * b, a3 = a2 * a - b2 * b, b3 = a2 * b + b2 * a, a4 = a2 * a2 - b2 * b2, b4 = 2 * a2 * b2, a8 = a4 * a4 - b4 * b4, b8 = 2 * a4 * b4, C = a8 * a3 - b8 * b3, N = a8 * b3 + b8 * a3, m = r >= .5 ? 1 : r2 * 4 * (3 - 4 * r), q = k * 3;
    P.pull[q] -= rx * w; P.pull[q + 1] -= ry * w; P.pull[q + 2] += Math.exp(-r2 / 2.6) * .62 * g + .17 * (N * cx + C * sx) * m * Math.exp(-r2 / 2.4);
  }
  for (let q = 2, p = P.pull; q < p.length; q += 3) if (p[q] < -.03) p[q] = -.03;
}
/** the words that are sewn into a sheet */
function sewn(S) {
  if (shows(S.page, 1, 9)) { P.art1 = stitched([-4.6, -2.68, 3.5, -1.72], (g, k, w, h) => { g.textBaseline = 'alphabetic'; g.font = `${.56 * k}px Title`; try { g.letterSpacing = `${-.02 * k}px`; } catch { } g.fillText('로봇이 절반까지 해내는 일의 길이', .12 * k, .72 * k); }, 150); top_.u.tMark.value = P.art1.tex; top_.u.uMarkR.value.copy(P.art1.rect); top_.u.uMarkC.value = look.hex('#FFFFFF'); }
  if (shows(S.page, 3)) P.art3 = stitched([-8.5, -2.6, .9, 3.3], (g, k, w, h) => { g.textBaseline = 'alphabetic'; g.font = `${1.5 * k}px Title`; try { g.letterSpacing = `${-.045 * k}px`; } catch { } ['현실에는', '깔끔한', '추상화가 없다'].forEach((l, i) => g.fillText(l, .25 * k, (1.55 + i * 1.78) * k)); }, 104);
  if (!S.page || S.page === 8) P.art7 = stitched([-1.4, -6.3, 1.4, -.3], (g, k, w, h) => { g.translate(w / 2, h / 2); g.rotate(-PI / 2); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${1.02 * k}px Title`; try { g.letterSpacing = `${-.04 * k}px`; } catch { } g.fillText('7분의 값은', 0, 0); }, 190);
}
const RING = [-6.3, -3.15, 0, 3.15, 6.3], RINGY = -1.05;
function build5() { P.t5 = write(['한 잔이 아니라,', '다시 한 잔'], 1.3, { at: [-7.7, 3.55, .03] }); }
/* a heap of raw coffee, a cone as steep as beans will stand: as much room for every bean on the left as on the right, so twice the beans is twice the heap */
function heap(n, seed, cx, cy) {
  const r = seeded(seed), R = Math.cbrt(n * .0145 / .42), H = .42 * R / 1.047 * 1.05, out = [], X = new Float64Array(n), Y = new Float64Array(n), Z = new Float64Array(n); let d = .225, miss = 0;
  const taken = (x, y, z, d2) => { for (let i = out.length - 1; i >= 0; i--) { const a = X[i] - x, b = Y[i] - y, c = (Z[i] - z) * 1.25; if (a * a + b * b + c * c < d2) return true; } return false; };
  while (out.length < n) { const a = r() * 6.283, q = Math.sqrt(r()) * R, x = Math.cos(a) * q, y = Math.sin(a) * q, top = H * (1 - q / R) ** .9, z = .08 + r() * top; if (r() > .12 + top / H * 1.5) continue; if (taken(x, y, z, d * d)) { if (++miss > 400) { d *= .97; miss = 0; } continue; } miss = 0;
    const s = 1 - z / (top + .1), g = z < .16, o = out.length; X[o] = x; Y[o] = y; Z[o] = z; out.push({ x, y, z, a: r() * 6.28, t: g ? 0 : (r() - .5) * 1.1, u: g ? 0 : (r() - .5) * 1.1, s: .8 + r() * .14, r: r(), q: r(), side: seed }); }
  out.sort((a, b) => a.z + a.r * .25 - b.z - b.r * .25); out.forEach((b, k) => { b.d = k / n; if (k % 31 === 5) { const j = (k - 5) / 31, J = Math.floor((n - 6) / 31) + 1, an = (j + .5) / J * 2.5 - 1.25 + (j % 2 ? PI : 0) + (b.q - .5) * .3, l = R + .3 + 1.0 * ((j * .618 + .2) % 1); b.x = Math.cos(an) * l; b.y = Math.sin(an) * l * .8; b.z = .085; b.t = b.u = 0; } b.x += cx; b.y += cy; });
  return out;
}
const N6 = 240, dummy = new THREE.Object3D();
function build6() {
  const g = new THREE.SphereGeometry(.2, 16, 10); g.scale(1, .74, .56); P.beans = [...heap(N6, 5, -4.6, -1.55), ...heap(N6 * 2, 6, 3.6, -1.25)].sort((a, b) => b.z - a.z); /* the upper ones are drawn first: what they hide is never shaded */ const n = P.beans.length; g.setAttribute('aS', new THREE.InstancedBufferAttribute(new Float32Array(P.beans.map(b => b.q)), 1));
  P.bean = add(g, look.mat(`varying vec3 vP,vN,vO;varying float vS;attribute float aS;void main(){mat4 M=modelMatrix*instanceMatrix;vec4 w=M*vec4(position,1.);vP=w.xyz;vO=position;vN=normalize(mat3(M)*normal);vS=aS;gl_Position=projectionMatrix*viewMatrix*w;}`, `varying vec3 vP,vN,vO;varying float vS;${T8}void main(){vec3 n=normalize(vN),b=mix(vec3(.80,.72,.52),vec3(.92,.86,.70),vS);float gr=smoothstep(.03,.008,abs(vO.y+.012*sin(vO.x*22.)))*step(.02,vO.z);b*=1.-.72*gr;float sh=shadow(vP,uSun,.05)*gobo(vP);vec3 c=lite(b,n,sh);vec3 H=normalize(normalize(uEye-vP)+uSun);c+=pow(max(dot(n,H),0.),24.)*sh*uSunC*.05;gl_FragColor=vec4(grade(c),1.);}`), true, n); P.bean.m.renderOrder = -1;
  P.t6 = write(['넘어져 본 로봇이', '두 배를 해냈다'], 1.22, { at: [-7.9, 3.7, .34], color: '#FBF8F1', drop: .5, dy: -.22 });
}
/** beans in the air: q 0 (none has left) .. 1 (all lie) ; carry: they ride on the sheet that is pulled away */
function pour(q, carry) {
  const S6 = P.beans, B = P.bean; for (let i = 0; i < S6.length; i++) { const b = S6[i], t0 = b.d * .62 + b.r * .04, u = span(q, t0, t0 + .3), v = 1 - u; let x = b.x, y = b.y, z = b.z + CL6, ra = 0;
    if (v > 0) { const fall = u < .74 ? 1 - (u / .74) ** 2 : 0, hop = u >= .74 ? .22 * Math.sin((u - .74) / .26 * PI) : 0; z += fall * (1.5 + b.q * .7) + hop; x += Math.min(1, v / .9) * (b.side === 5 ? -1 : 1) * 8.5; y += v * (b.r - .7) * 1.6; ra = v * 9 * (b.q - .3); }
    if (carry) { const I = clamp(Math.round((b.x / 24.5 + .5) * 255), 0, 255), J = clamp(Math.round((b.y / 17 + .5) * 159), 0, 159), k = J * 256 + I, p = sheet.p; x = p[k * 3] + (b.x - ((I / 255 - .5) * 24.5)); y = p[k * 3 + 1] + (b.y - (J / 159 - .5) * 17); z = p[k * 3 + 2] + b.z + carry * b.r * 2.4 * smooth(p[k * 3 + 2] / 2); ra = carry * 5 * b.q; }
    dummy.position.set(x, y, z); dummy.rotation.set(b.t + ra, b.u + ra * .6, b.a + ra * .3); dummy.scale.setScalar(u <= 0 && !carry ? .0001 : b.s); dummy.updateMatrix(); B.m.setMatrixAt(i, dummy.matrix); B.d.setMatrixAt(i, dummy.matrix); }
  B.m.instanceMatrix.needsUpdate = B.d.instanceMatrix.needsUpdate = true;
}
const CL6 = .2, K7 = .25, Y7 = -3.7, X7 = [-3.05, -.75, 2.0], S7 = [8, 39, 413];
const RIB_VS = `attribute vec4 aN;varying vec3 vP,vN;varying vec2 vC;varying float vA;uniform float uF,uL,uTime;void main(){float s=position.y,r0=.22,rem=max(uL-uF,0.),R=sqrt(r0*r0+rem*.028);vec3 q=position,m=vec3(0.,0.,1.);if(s>uF&&rem>.001){float d=s-uF,a=d/R,rr=max(R-.028*a/6.2832,r0*.7);q.y=uF+sin(a)*rr;q.z=R-cos(a)*rr+.03;m=vec3(0.,-sin(a),cos(a));}else{float w=.05*sin(s*.8+position.x)*smoothstep(0.,1.5,uF-s);q.z=.035+max(0.,w)*.6;m.y=-.03*cos(s*.8+position.x);float e=smoothstep(1.1,0.,uL-s)*step(uL-.01,uF);q.z+=.0;}vec4 w=modelMatrix*vec4(q,1.);vP=w.xyz;vN=m;vA=0.;vC=uv;gl_Position=projectionMatrix*viewMatrix*w;}`;
function build7() {
  P.rib = X7.map((x, i) => { const L = S7[i] * K7, W = 1.7, n = Math.max(30, Math.min(900, Math.round(L * 8))), g = new THREE.PlaneGeometry(W, L, 4, n); g.translate(0, L / 2, 0); const uv = g.attributes.uv, p = g.attributes.position; for (let k = 0; k < uv.count; k++) uv.setXY(k, p.getX(k), p.getY(k) - L / 2); g.setAttribute('aN', new THREE.BufferAttribute(new Float32Array(p.count * 4), 4));
    const u = { ...sheet.u, uF: { value: L }, uL: { value: L }, uHem: { value: .16 }, uSize: { value: new THREE.Vector2(W, L) }, uMark: { value: 0 }, uMark2: { value: 0 }, uGrid: { value: 0 }, uFront: { value: -999 }, uPrint: { value: 0 }, uA: { value: look.hex(['#FBF8F1', '#101F6E', '#1C40D8'][i]).multiply(i ? new THREE.Vector3(.74, .76, .92) : new THREE.Vector3(.74, .74, .74)) }, uMarkC: { value: look.hex(i ? '#FBF8F1' : '#1C40D8') }, uB: { value: look.hex(i ? '#101F6E' : '#8d8676') }, uThin: { value: .3 } };
    const m = new THREE.Mesh(g, look.mat(RIB_VS, CLOTH_FS, u, { side: THREE.DoubleSide })), d = new THREE.Mesh(g, look.depthMat(RIB_VS.replace(/void main/, 'void main'), u)); m.frustumCulled = d.frustumCulled = false; m.position.set(x, Y7, 0); d.position.copy(m.position); world.add(m); look.casters.add(d); const o = { m, d, u, L, visible(v) { m.visible = d.visible = v; } }; off.push(o); return o; });
  P.n7 = [write(['8초'], 1.05, { at: [X7[0] - .85, Y7 + 2.25, .03], drop: .8, color: '#101F6E' }), write(['39초'], 1.5, { at: [X7[1] - 1.55, Y7 + 10.2, .03], drop: .8, color: '#101F6E' }), write(['6분 53초'], 4.0, { at: [X7[2] + 3.2, Y7 + 104.2, 1.55], align: .5, wall: true, clear: true, sun: SUN8, color: '#FBF8F1' })]; // stands where the third ribbon ends
  P.flag = add(new THREE.BoxGeometry(17.4, .3, 5.6).translate(0, 0, 2.9), look.mat(PLAIN_VS, `varying vec3 vP,vN;varying vec2 vT;uniform sampler2D tWeave,tCrumple;void main(){vec4 w=texture2D(tWeave,vP.xz*.5),e=texture2D(tCrumple,vP.xz*.11);vec2 q=min(vT,1.-vT)*vec2(17.4,5.6);float a=min(q.x,q.y),s=step(abs(a-.42),.07)*step(.35,fract((q.x<q.y?vT.y*5.6:vT.x*17.4)*1.1));vec3 b=mix(vec3(.012,.04,.55)*(.8+.3*w.b+.3*(e.b-.5)),vec3(.8,.77,.7),s);gl_FragColor=vec4(grade(b*(uSunC*.8+uSkyC*.4)),1.);}`), false); P.flag.at(X7[2] + 3.2, Y7 + 104.4, .2);
  P.w7 = ['π0.5', 'π0.7', 'π1'].map((w, i) => write([w], .5, { at: [X7[i], Y7 - .56, .03], align: .5, color: '#101F6E' }));
  P.m7 = (/* the page of slide 8 leaves from the start of the road */ S.page === 8 ? [1] : [1, 2, 3, 4, 5, 6]).map(m => write([m + '분'], 1.05, { at: [X7[2] - 3.1, Y7 + m * 15 - .4, .03], drop: .8, color: '#5b5a63' }));
  P.n7[0].mesh.scale.y = 1.35; P.n7[1].mesh.scale.y = 1.9;  P.m7.forEach(m => { m.mesh.scale.y = 2; }); // drawn long, as letters on a road are
}
const T8H = .035, N8 = [56, 110, 206], X8 = [-5.1, -.9, 4.6], SUN8 = new THREE.Vector3(-.58, -.52, .6).normalize();
function build8() {
  const n = N8[0] + N8[1] + N8[2], sh = new THREE.Shape(), D = 1.25, r = T8H * .5; sh.moveTo(-D + r, -r); sh.lineTo(D, -r); sh.lineTo(D, r); sh.lineTo(-D + r, r); for (let i = 1; i < 6; i++) { const a = PI / 2 + i / 6 * PI; sh.lineTo(-D + r + Math.cos(a) * r, Math.sin(a) * r); } // front edge is the fold
  const g = new THREE.ExtrudeGeometry(sh, { depth: 3.7, steps: 10, bevelEnabled: false }); g.translate(0, 0, -1.85); { const p = g.attributes.position, m = g.attributes.normal; for (let k = 0; k < p.count; k++) { const y = p.getX(k), z = p.getY(k), x = p.getZ(k); p.setXYZ(k, x, y, z); m.setXYZ(k, m.getZ(k), m.getX(k), m.getY(k)); } }
  const s = new Float32Array(n), c = new Float32Array(n), id = new Float32Array(n), M = new THREE.Matrix4(); let k = 0; const R = seeded(8);
  const vs = `attribute float aS,aC,aI;uniform float uQ,uTime;varying vec3 vP,vN;varying float vS,vC2,vI;void main(){vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);float x=position.x;w.z+=.05*sin(x*.8+aC*2.+.6)*smoothstep(0.,30.,aI)+.012*sin(x*2.1+aS*9.)+.008*sin(x*5.+aS*30.);w.y+=.05*sin(x*1.3+aS*20.);float e=clamp((aI/206.+.12-uQ*1.12)/.12,0.,1.);w.z+=e*e*1.1;vP=w.xyz;vN=mat3(instanceMatrix)*normal;vS=aS;vC2=aC;vI=aI;gl_Position=projectionMatrix*viewMatrix*w;}`;
  const u = { uQ: { value: 1 }, uHi: { value: -1 }, uHs: { value: -1 }, uCol: { value: [look.hex('#D9D2C4'), look.hex('#101F6E'), look.hex('#1C40D8')].map(v => v.multiplyScalar(.85)) } };
  const m = new THREE.InstancedMesh(g, look.mat(vs, `varying vec3 vP,vN;varying float vS,vC2,vI;uniform vec3 uCol[3];uniform float uHi,uHs;uniform sampler2D tCrumple,tWeave;${T8}void main(){vec3 n=normalize(vN);vec3 b=vC2<.5?uCol[0]:vC2<1.5?uCol[1]:uCol[2];vec4 e=texture2D(tCrumple,vec2(vP.x*.35+vS*7.,vS*13.+vP.z*.6)),w=texture2D(tWeave,vec2(vP.x*1.4,vP.z*1.4+vS));b*=.68+.5*vS+(e.b-.5)*.5;b*=.72+.5*w.b;if(abs(vI-uHi)<.5&&abs(vC2-uHs)<.5)b=vec3(1.,.33,.02);n=normalize(n+vec3((e.xy*2.-1.)*.35,0.).xzy);float sh=shadow(vP,uSun,.06)*gobo(vP);float ao=smoothstep(-1.1,.55,n.z)*.8+.2;vec3 c=lite(b,n,sh)*ao;gl_FragColor=vec4(grade(c),1.);}`, u), n), d = new THREE.InstancedMesh(g, look.depthMat(vs, { uQ: u.uQ, uTime: U.uTime }), n);
  N8.forEach((q, j) => { for (let i = 0; i < q; i++, k++) { s[k] = R(); c[k] = j; id[k] = i; M.makeRotationZ((R() - .5) * .035); M.setPosition(X8[j] + (R() - .5) * .1, 0, (i + .5) * T8H); m.setMatrixAt(k, M); d.setMatrixAt(k, M); } });
  g.setAttribute('aS', new THREE.InstancedBufferAttribute(s, 1)); g.setAttribute('aC', new THREE.InstancedBufferAttribute(c, 1)); g.setAttribute('aI', new THREE.InstancedBufferAttribute(id, 1)); m.frustumCulled = d.frustumCulled = false; world.add(m); look.casters.add(d); P.st = { m, d, u, visible(v) { m.visible = d.visible = v; } }; off.push(P.st);
  P.core = N8.map((q, j) => { const o = add(new THREE.BoxGeometry(3.4, 2.1, 1).translate(0, 0, .5), look.mat(PLAIN_VS, 'varying vec3 vP,vN;varying vec2 vT;uniform vec3 uC;void main(){gl_FragColor=vec4(grade(uC*.12),1.);}', { uC: { value: u.uCol.value[j] } }), false); o.at(X8[j], 0, 0); return o; }); // nothing shines through between two layers
  const wall = new THREE.PlaneGeometry(120, 40).rotateX(PI / 2); P.wall = add(wall, look.mat(PLAIN_VS, `varying vec3 vP,vN;varying vec2 vT;uniform sampler2D tCrumple;uniform vec3 uStone;void main(){vec4 a=texture2D(tCrumple,vP.xz*.03),b=texture2D(tCrumple,vP.xz*.21);vec3 s=uStone*(.9+.2*a.a)*(.97+.06*b.b);vec3 n=normalize(vec3((b.x-.5)*.14,-1.,(b.y-.5)*.14));float sh=shadow(vP,uSun,.05);float w=smoothstep(-1.,3.,vP.z);vec3 c=s*(uSunC*max(dot(n,uSun),0.)*sh+uSkyC*(.34+.16*w)+uBounce*.3);c*=mix(.72,1.,smoothstep(0.,1.4,vP.z));gl_FragColor=vec4(grade(c),1.);}`, { uStone: { value: look.hex('#D8D1C5') } }), false); P.wall.at(0, 2.6, 0);
  P.t8 = write(['56억에서', '206억 달러로'], 1.12, { at: [-7.0, 2.52, 7.5], wall: true, sun: SUN8, color: '#1C40D8' });
}
function build9() { P.t9 = write(['한 시간짜리 일을 해내는 날,', '무엇을 맡길까?'], 1.36, { at: [-8.2, 2.75, .03] }); }

/** the first page is lit lower and harder, so that the figures under the cloth stand out ; k 1 there, 0 on the other pages */
const SUN1 = new THREE.Vector3(-.66, .52, .42).normalize(), mood = k => { U.uSun.value.copy(SUN).lerp(SUN1, k).normalize(); U.uSunC.value.set(2.75, 2.6, 2.35).multiplyScalar(1 + .95 * k); U.uSkyC.value.set(.36, .44, .62).multiplyScalar(1 - .35 * k); };
/* ---------- the pictures at rest ---------- */
const G0 = (S, a) => { U.uGobo.value = a; U.uGoboO.value.set(-1.1 + Math.sin(S.time * .13) * .35, .5 + Math.sin(S.time * .09) * .25); };
const flat = (c, z = .05, w = 0) => { for (let k = 0, p = c.p; k < c.N; k++) { const x = c.uv[k * 2], y = c.uv[k * 2 + 1]; p[k * 3] = x; p[k * 3 + 1] = y; p[k * 3 + 2] = z + (w ? w * (.5 + .3 * Math.sin(x * .7 + y * .9 + 1) + .2 * Math.sin(x * 1.5 - y * 1.1) + .25 * Math.sin(y * 2.3 + x * .4)) : 0); } };
let lie; const spread = () => { if (!lie) { flat(sheet, .04, .16); lie = sheet.p.slice(); } return lie; }; /* the tablecloth at rest */
let key = ''; /* what the big sheet shows now: nothing is worked out twice */
const M1 = new THREE.Matrix4(), M2 = new THREE.Matrix4(), REC2 = ['c1', 'c2', 'c5'];
const id = new THREE.Matrix4();
function heap2(S, f, n, x, y, z) { const r = REC[REC2[n % 3]]; if (!r) { crum.visible(false); return; } crum.play(r, f); crum.finish(); M1.makeRotationZ(n * 2.399 + .4 * (n % 3)); const s = .79 + .17 * smooth((20 - f) / 20); M1.scale(V3(s, s, s)); M1.setPosition(x, y, z); crum.place(M1); crum.visible(true); }
const X2 = [4.75, 1.15];
function toss2(S, u, n) { const F = 21, a = REC[REC2[(n - 1) % 3]], b = REC[REC2[n % 3]]; if (!a || !b) return heap2(S, 44, n, X2[0], X2[1], 0); const f = u < .4 ? mix(44, F, smoother(u / .4)) : mix(F, 44, smooth((u - .4) / .6)), w = smoother(span(u, .28, .54)); crum.play(a, f); buf2 ||= new Float32Array(crum.N * 3); buf2.set(crum.p); crum.play(b, f); blend(buf2, crum.p, w, crum.p); crum.finish(); const g = k => k * 2.399 + .4 * (k % 3); M1.makeRotationZ(mix(g(n - 1), g(n), smoother(u))); M1.scale(V3(.79, .79, .79)); M1.setPosition(X2[0], X2[1], 0); crum.place(M1); crum.visible(true); }
let buf2;
function rest2(S, fall = null) {
  setCam(S, CAM[2]); G0(S, .0); P.board.visible(true); P.men.forEach(m => m.visible(true)); P.t2a.visible(true); P.t2b.visible(true); P.t2a.u.uIn.value = P.t2b.u.uIn.value = 1; crum.u.uPrint.value = 1;
  if (fall) return; const n = S.user.k2, u = (S.time - S.user.at2) / 2.1;
  if (u >= 0 && u < 1 && n > 0) { const up = u < .38, w = up ? smoother(u / .38) : 0; toss2(S, u, n); } else heap2(S, 44, n, X2[0], X2[1], 0);
}
const calm = p => { const { nu, nv, uv } = sheet; for (let j = 0; j < nv; j++) { const y = uv[j * nu * 2 + 1]; if (y > -2.4) break; const m = smoother((y + 3.9) / 1.5), l = 1 - m; for (let k = j * nu, e = k + nu; k < e; k++) { const q = k * 3; p[q] = uv[k * 2] * l + p[q] * m; p[q + 1] = y * l + p[q + 1] * m; p[q + 2] = .05 * l + p[q + 2] * m; } } };
function rest3(S, w = S.user.w3, raw) { table.visible = false; setCam(S, CAM[3]); G0(S, .55); bent(S.user.w3); const u = sheet.u; u.uGrid.value = 1; u.uMark.value = 1; u.uFront.value = -99; u.uRip.value = .035; const k = '3:' + w; if (key !== k) { REC.twist ? sheet.play(REC.twist, w * 16) : flat(sheet); calm(sheet.p); if (!raw) sheet.finish(); key = k; } sheet.visible(true); }
const grip = S => { const u = smoother((S.time - S.user.at4) / .7); return S.user.g4 ? u : 1 - u; };
function rest4(S, g = grip(S)) { table.visible = false; setCam(S, CAM[4]); G0(S, .7); const u = sheet.u; u.uGrid.value = 0; u.uMark2.value = 1; u.uMark.value = 1; u.uFront.value = 99; u.uRip.value = .03; const k = '4:' + g; if (key !== k) { shape4(g); sheet.finish(); key = k; } sheet.visible(true); }
function shape4(g) { flat(sheet, .05); if (g > 0) for (let k = 0, p = sheet.p, q = P.pull; k < sheet.N * 3; k++) p[k] += q[k] * g * .8; }
function wet(S, s, a = 1) { const u = table.material.uniforms; u.uRings.value = s; u.uWet.value = a; }
function rag(S, f, x, y, z) { const r = REC.c5; if (!r) { crum.visible(false); return; } crum.u.uPrint.value = 0; crum.play(r, f); crum.finish(); M1.makeRotationZ(1.9 + x * .16); M1.scale(V3(.47, .47, .47)); M1.setPosition(x, y, z); crum.place(M1); crum.visible(true); }
const ragX = s => mix(RING[0] - 2.2, RING[4] - 1.4, clamp(s / 5));
function rest5(S, noRag) { setCam(S, CAM[5]); G0(S, .75); wet(S, S.user.s5); P.t5.visible(true); P.t5.u.uIn.value = 1; if (!noRag) rag(S, 44, ragX(S.user.s5) + .02 * Math.sin(S.time), RINGY - 1.5 + .3 * Math.sin(ragX(S.user.s5) * 2.6), 0); }
function rest6(S, q = null, noCloth) {
  setCam(S, CAM[6]); G0(S, .6); const u = sheet.u; u.uGrid.value = u.uMark.value = u.uMark2.value = 0; u.uFront.value = -99; u.uRip.value = 0; if (!noCloth && key !== '6') { spread(); sheet.p.set(lie); sheet.finish(); key = '6'; } sheet.visible(true);
  const t = (S.time - S.user.at6) / 2.6; pour(q ?? (t >= 0 && t < 1 ? t : 1)); P.bean.visible(true); P.t6.visible(true); P.t6.u.uIn.value = P.t6.u.uAlpha.value = 1; P.t6.mesh.position.z = .34;
}
function rest7(S, f = 1) {
  const y = smoother(S.user.s7) * 91; const c = CAM[7].slice(); c[1] += y; c[4] += y; const z = smooth(S.user.s7 * 8) * smooth((1 - S.user.s7) * 8); c[2] += z * .5; c[5] += z * .9; setCam(S, c); G0(S, 0); U.uFog.value = .014; BOX = [1, y + 6, 26, 20, 50];
  P.rib.forEach((r, i) => { r.visible(true); r.u.uF.value = r.L * clamp(f); }); P.n7.forEach(n => { n.visible(true); }); P.flag.visible(f > .5); { const e = smoother(span(S.user.s7, .04, .62)), v = mix(1, .47, e), x = X7[2] + 3.2 - 5.4 * e, g = P.n7[2].mesh; P.flag.m.position.set(x, Y7 + 104.4, .2); P.flag.m.scale.setScalar(v); g.position.set(x, Y7 + 104.2, .2 + 1.35 * v); g.scale.setScalar(v); } const seen = smooth(S.user.s7 * 7); P.m7.forEach((n, i) => n.visible(i < 1 || seen > .01)); P.w7.forEach(n => { n.visible(true); n.u.uAlpha.value = smooth((f - .7) / .3); }); [[P.n7[0], .5], [P.n7[1], .72], [P.n7[2], .9], ...P.m7.map((m, i) => [m, .6, (i < 1 ? 1 : seen) * (i === 5 ? 1 - smooth(span(S.user.s7, .72, .82)) : 1)])].forEach(([n, a, w = 1]) => { const q = clamp((f - a) / (1 - a)); n.u.uIn.value = q; n.u.uAlpha.value = smooth(q * 2) * w; });
}
function rest8(S, q = 1) { U.uSun.value.copy(SUN8); setCam(S, CAM[8]); G0(S, 0); BOX = [0, 0, 13, 13, 40]; P.st.visible(true); P.wall.visible(true); P.t8.visible(true); P.t8.u.uIn.value = 1; P.st.u.uQ.value = q; P.st.u.uHi.value = q === 1 ? S.user.h8 : -1; P.st.u.uHs.value = S.user.j8; P.core.forEach((o, j) => { o.visible(true); o.m.scale.z = Math.max(.01, Math.min(N8[j], (q * 1.12 - .12) * 206 - 3) * T8H - .06); }); }
/** the last table: the packet of the first page again, its label left blank. Something without a name moves under the cloth; k 0..1 brings in what is not the folded sheet itself */
const M9 = new THREE.Matrix4().makeRotationZ(-.12).scale(new THREE.Vector3(.6, .6, .6)).setPosition(4.55, -2.62, 0), M9i = M9.clone().invert(), HAND = { x: 0, y: 0, w: 0 };
function rest9(S, k = 1) {
  setCam(S, CAM[9]); G0(S, .35); P.t9.visible(true); P.t9.u.uIn.value = 1; if (k <= 0) return; prep();
  const t = S.time, v = ray.set(S.x / 640 - 1, 1 - S.y / 360, .5).unproject(cam).sub(cam.position); v.multiplyScalar((.4 - cam.position.z) / v.z).add(cam.position).applyMatrix4(M9i);
  const near = S.x > 0 && S.y > 0 && Math.abs(v.x) < 6.4 && Math.abs(v.y) < 4.2 && k >= 1, d = Math.min(.1, S.dt || 0), e = 1 - Math.exp(-d * 5); HAND.w += ((near ? 1 : 0) - HAND.w) * e; if (near) { HAND.x += (clamp(v.x, -4.2, 4.6) - HAND.x) * e; HAND.y += (clamp(v.y, -.3, 2.4) - HAND.y) * e; }
  const x0 = mix(.4 + 2.5 * Math.sin(t * .37), HAND.x, HAND.w), y0 = mix(.8 + .95 * Math.sin(t * .53 + 1), HAND.y, HAND.w), A = smoother(k) * (1.05 + .12 * Math.sin(t * 1.3)), lift = breathe(Math.max(0, t)) * .5;
  corners(); if (k >= 1 && key === '9') corner(sheet, still, near1[0], 1.1 + lift * 1.6, .5 + lift * .25); else { sheet.p.set(still); curl(sheet, ...EDGE, (1.1 + lift * 1.6) * smoother(k), .5 + lift * .25, .44); sheet.finish(); } key = k >= 1 ? '9' : '';
  const p = top_.p; for (let q = 0; q < p.length; q += 3) { const x = topFlat[q], y = topFlat[q + 1], dx = x - x0, dy = (y - y0) * 1.12, r2 = dx * dx + dy * dy, g = Math.exp(-r2 * r2 / 3.6), s = Math.exp(-r2 / 3.4); p[q] = x - dx * s * .1 * A; p[q + 1] = y - dy * s * .1 * A; p[q + 2] = topFlat[q + 2] + A * (g + .05 * Math.sin(Math.atan2(dy, dx) * 9 + t * .4) * s * clamp(r2)); }
  top_.u.uMark.value = smooth(k); curl(top_, ...EDGE, (1.1 + lift * 1.6) * smoother(k), .5 + lift * .25, .44); top_.finish(); sheet.place(M9); top_.place(M9); sheet.visible(true); top_.visible(true);
  U.uSill.value.set(.36, .66, .85 * smoother(k)); M1.makeTranslation(3.42 + 3.4 * (1 - smoother(k)), -2.72, 0).premultiply(M9); tag9.on(true); tag9.place(M1); tag9.bend(0, 0, .96, 1, .05 + .05 * Math.sin(t * .9) + .9 * (1 - smoother(k)));
  { const h = 1.1 + lift * 1.6, u = smoother(k), c = ray.set(EDGE[0] + .74 * h * .62, EDGE[1] + .67 * h * .62, .98 + lift * .55).applyMatrix4(M9); pinch.set(true, mix(-3, c.x, u), mix(-8, c.y, u), mix(4, c.z, u), -.88 + Math.sin(t * .7) * .04, -.32, .09, .81); }
  BOX = [0, 0, 14, 11, 34];
}
function rest(k, S) { if (k === 1) scene1(S, REST); else [0, 0, rest2, rest3, rest4, rest5, rest6, rest7, rest8, rest9][k](S); }

/* ---------- the turns: cover, and uncover ---------- */
const REF = new THREE.PerspectiveCamera(), Q = new THREE.Matrix4(); let buf, bufB;
/** the sheet as the lens sees it on the opening page, brought before the lens of this page */
function lens(roll, s = .2, flip = 1, c = sheet) { REF.position.set(0, -5.5, 16.6); REF.up.set(0, 1, 0); REF.lookAt(0, -.35, 0); REF.updateMatrixWorld(); M1.copy(REF.matrixWorld).invert(); M2.makeRotationZ(roll); M2.scale(V3(s * flip, s * flip, s)); Q.copy(cam.matrixWorld).multiply(M2).multiply(M1); c.place(Q); }
const axis = (c, z) => { const u = (c[2] - z) / (c[2] - c[5]); return [mix(c[0], c[3], u), mix(c[1], c[4], u)]; };
const plain = () => { const u = sheet.u; u.uGrid.value = u.uMark.value = u.uMark2.value = 0; u.uFront.value = -99; u.uRip.value = 0; };
function blend(a, b, w, out) { for (let k = 0; k < out.length; k++) out[k] = a[k] + (b[k] - a[k]) * w; }
/* the blanket's wave, looked up instead of worked out: its height E and ripple R by distance from the crest */
let wave3; const table3 = (nu, uv) => { const E = new Float32Array(2305), R = new Float32Array(2305), sx = new Float32Array(nu), cx = new Float32Array(nu); for (let i = 0; i < 2305; i++) { const s = i / 64 - 18; E[i] = Math.exp(-s * s / 6.5); R[i] = .1 * Math.sin(s * 1.4) * Math.exp(-s * s / 30); } for (let i = 0; i < nu; i++) { sx[i] = Math.sin(uv[i * 2] * .3); cx[i] = Math.cos(uv[i * 2] * .3); } return { E, R, sx, cx }; };
const TURN = {
  1(S, p) { // the packet opens upwards, swallows the lens, and drops as a sheet of squares
    const c = lerp(CAM[1], CAM[2], smoother(span(p, .1, .8)));
    if (p < .44) { const t = mix(6.75, 5.0, smooth(span(p, 0, .2))), u = smoother(span(p, .14, .44)), h = u * (c[2] - 8.2), [ax, ay] = axis(c, h); key = '';
      scene1(S, t, 1, { a: 1 - smoother(span(p, .2, .42)), b: 1 - smoother(span(p, .13, .34)), w: .5 * Math.sin(PI * span(p, .12, .5)), t: S.time, k: 1 - smooth(span(p, 0, .2)), s: 1 - smooth(span(p, .1, .25)), r: .35 * u, x: ax * u, y: ay * u, z: h }); G0(S, .62 * (1 - u)); setCam(S, c, 1); BOX = [0, 0, 14, 11, 40]; if (p > .2) { tag.on(p < .3); pinch.set(false); } if (p > .3) tag.on(false); mood(1 - smoother(span(p, .05, .85)));
    } else { rest2(S, 1); mood(1 - smoother(span(p, .05, .85))); setCam(S, c); const f = 44 * easeInOut(span(p, .46, .98), 1.15), w = smoother(span(p, .46, .8)), h = c[2] - 8.2 - 11.2, [ax, ay] = axis(c, c[2] - 8.2); heap2(S, f, S.user.k2, mix(ax, X2[0], w), mix(ay, X2[1], w), mix(h, 0, smooth(span(p, .44, .7)))); crum.u.uPrint.value = smoother(span(p, .44, .58)); BOX = [0, 0, 14, 11, 40]; const q = span(p, .62, 1); P.t2a.u.uIn.value = span(q, 0, .8); P.t2b.u.uIn.value = span(q, .2, 1); }
  },
  2(S, p) { // the crumple springs open and is the next page
    const c = lerp(CAM[2], CAM[3], smoother(span(p, .2, .85)));
    if (p < .42) { rest2(S, 1); setCam(S, c); const w = smoother(span(p, .06, .4)), [ax, ay] = axis(c, c[2] - 8.2); heap2(S, 44 * (1 - smoother(span(p, 0, .4))), S.user.k2, mix(X2[0], ax, w), mix(X2[1], ay, w), mix(0, c[2] - 19.4, smooth(span(p, .16, .42)))); crum.u.uPrint.value = 1 - smoother(span(p, .26, .4)); BOX = [0, 0, 14, 11, 40]; }
    else { table.visible = false; const d = smoother(span(p, .42, .86)), h = mix(c[2] - 8.2, 0, d), W = smoother(span(p, .66, 1)) * S.user.w3, [ax, ay] = axis(c, h); rest3(S, W, 1); key = ''; const a = 1.1 * Math.sin(PI * span(p, .42, .9)); for (let k = 0, q = sheet.p; k < sheet.N; k++) { const x = sheet.uv[k * 2], y = sheet.uv[k * 2 + 1]; q[k * 3] += ax * (1 - d); q[k * 3 + 1] += ay * (1 - d); q[k * 3 + 2] += h + a * (Math.sin(x * .55 + p * 9) * .6 + Math.sin(y * .7 - p * 7) * .5); } sheet.finish(); setCam(S, c); G0(S, .55 * d); const u = sheet.u; u.uGrid.value = smoother(span(p, .5, .75)); u.uMark.value = span(p, .62, .98); u.uRip.value = .035 * span(p, .8, 1); BOX = [0, 0, 14, 11, 40]; }
  },
  3(S, p) { // shaken like a blanket: one wave takes the grid away and leaves the hands
    const X = mix(-20, 20, easeInOut(p, 1.35)); rest3(S, S.user.w3 * (1 - smoother(span(p, .1, .62))), 1); key = ''; const g = grip(S) * smoother(span(p, .7, 1)), q = sheet.p, H = 6.2 * Math.sin(PI * clamp(p)) ** .6;
    if (g) for (let i = 0, n = sheet.N * 3, u = P.pull, v = g * .8; i < n; i++) q[i] += u[i] * v;
    const { nu, nv, uv } = sheet; wave3 ||= table3(nu, uv); const { E, R, sx, cx } = wave3;
    for (let j = 0; j < nv; j++) { const y = uv[j * nu * 2 + 1], o = X + .28 * y + .5 * Math.sin(y * .5), sy = Math.sin(y * 1.9) * .12, cy = Math.cos(y * 1.9) * .12;
      for (let i = 0, k = j * nu; i < nu; i++, k++) { const s = uv[k * 2] - o, f = (s + 18) * 64; if (f < 0 || f >= 2303) continue; const a = f | 0, u = f - a, e = (E[a] + (E[a + 1] - E[a]) * u) * H, z = k * 3; q[z + 2] += e * (1 + sy * cx[i] + cy * sx[i]) + (R[a] + (R[a + 1] - R[a]) * u) * H; q[z] -= .22 * s * e; } }
    sheet.finish(); const u = sheet.u; u.uFront.value = X - .3; u.uMark2.value = 1; u.uRip.value = mix(.035, .03, p); G0(S, mix(.55, .7, p)); setCam(S, lerp(CAM[3], CAM[4], p));
  },
  4(S, p) { // and the cloth is whipped off the table
    const f = mix(91, 113, easeIn(span(p, .08, .74), 1.25)), w = smoother(span(p, 0, .24)); rest5(S, true); setCam(S, lerp(CAM[4], CAM[5], smoother(span(p, .3, 1)))); G0(S, mix(.7, .75, p)); if (p < .8 && REC.C) { reel(sheet, f); if (w < 1) { buf.set(sheet.p); shape4(grip(S)); blend(sheet.p, buf, w, sheet.p); } sheet.finish(); key = ''; const u = sheet.u; u.uMark2.value = 1; u.uFront.value = 99; u.uRip.value = .03 * (1 - w); u.uGrid.value = 0; sheet.visible(true); }
    const q = span(p, .5, 1); if (q > 0) { const e = 1 - smoother(q), x = ragX(S.user.s5) + .02 * Math.sin(S.time); rag(S, 44 * easeInOut(span(q, .05, 1), 1.1), x + 7 * e, RINGY - 1.5 + .3 * Math.sin(ragX(S.user.s5) * 2.6) + 3 * e, 2.4 * e); }
  },
  5(S, p) { // a tablecloth is thrown over it, and the coffee comes down
    const c = lerp(CAM[5], CAM[6], smoother(p)), f = mix(1.5, 37, smooth(span(p, 0, .58)) * .55 + span(p, 0, .58) * .45); if (p < .3) { rest5(S); } else { rest6(S, span(p, .17, .86), true); P.t6.u.uIn.value = span(p, .7, 1); P.t6.u.uAlpha.value = smooth(span(p, .7, .8)); } setCam(S, c); G0(S, mix(.75, .6, p));
    plain(); sheet.u.uStain.value = smooth(span(p, .16, .42)) * (1 - smooth(span(p, .6, .9))); if (REC.A) reel(sheet, f); const w = smoother(span(p, .36, .7)); if (w > 0) { if (!lie) { buf.set(sheet.p); spread(); sheet.p.set(buf); } blend(sheet.p, lie, w, sheet.p); } sheet.finish(); key = ''; sheet.visible(p > .004); BOX = [0, 0, 14, 11, 40];
  },
  6(S, p) { // the cloth goes, beans and all; the lens comes down to the table while three ribbons run out
    const c = lerp(CAM[6], CAM[7], smoother(span(p, .34, 1))); if (p > .3) { rest7(S, smoother(span(p, .4, 1))); U.uFog.value *= span(p, .4, .9); } const y0 = p > .3 ? smoother(S.user.s7) * 91 * span(p, .5, 1) : 0; c[1] += y0; c[4] += y0;
    if (p < .72 && REC.C) { rest6(S, 1, true); reel(sheet, mix(91, 113, easeIn(span(p, .06, .66), 1.25))); const w = smoother(span(p, 0, .2)); if (w < 1) { if (!lie) { buf.set(sheet.p); spread(); sheet.p.set(buf); } blend(lie, sheet.p, w, sheet.p); } sheet.finish(); key = ''; pour(1, w); P.t6.visible(p < .07); P.t6.u.uAlpha.value = 1 - smooth(span(p, 0, .06)); P.t6.mesh.position.z = .34 + 2.4 * smooth(span(p, 0, .05)); }
    setCam(S, c); G0(S, .6 * (1 - span(p, 0, .5))); BOX = p > .5 ? [1, 6, 26, 20, 50] : [0, 0, 14, 11, 40];
  },
  7(S, p) { side(S, p, 7, 8, -PI / 2, q => rest8(S, mix(.6, 1, span(q, .62, .97)))); },
  8(S, p) { // the cloth comes down over the three stacks and takes their shape; then the same cloth folds itself up into the packet of the first page
    if (p < .42) {
      rest8(S); plain(); key = ''; daylight(8, 9, smoother(span(p, .26, .42)));
      if (REC.A) reel(sheet, mix(1, 24, easeOut(span(p, 0, .3), 1.3))); else flat(sheet, 0); const w = smoother(span(p, .16, .32)), b = smoother(span(p, .15, .33)) * 1, q = sheet.p, uv = sheet.uv, H = stacks();
      for (let k = 0, i = 0; k < sheet.N; k++, i += 3) { q[i] += (uv[k * 2] - q[i]) * w; q[i + 1] += (uv[k * 2 + 1] - q[i + 1]) * w; q[i + 2] += (.03 - q[i + 2]) * w + H[k] * b; }
      sheet.finish(); sheet.visible(p > .004); lens(0, .2); sheet.cast.visible = false; return; }
    const q = span(p, .42, 1), k = span(q, .8, 1); rest9(S, k); if (k > 0) return; setCam(S, CAM[9], smooth(q * 3)); plain(); key = ''; mood(0);
    foldInto(sheet, span(q, 0, .46), span(q, .26, .72), { wave: .5 * Math.sin(PI * span(q, 0, .78)), time: S.time, settle: smoother(span(q, .56, .8)) }); const e = smoother(span(q, .06, .78)), sq = mix(1, SQ, smoother(span(q, .26, .72))), z = 1.6 * Math.sin(PI * e), off = .15 * (1 - smooth(q * 2.2)), pr = 1 - smoother(span(q, .02, .42)), H = stacks(); if (pr > 0) for (let k = 0, i = 2, s = sheet.p; k < sheet.N; k++, i += 3) s[i] += H[k] * pr; for (let i = 1, s = sheet.p; i < s.length; i += 3) { s[i] *= sq; s[i + 1] = Math.max(.02, s[i + 1] + z) + off; }
    M1.makeRotationZ(-.12 * e); const g = mix(1, .6, e); M1.scale(V3(g, g, g)); M1.setPosition(4.55 * e, -2.62 * e, 0); sheet.finish(); sheet.place(M1); sheet.visible(true); BOX = [0, 0, 14, 11, 34];
  }
};
/** the light turns with the lens, not at the cut */
function daylight(a, b, w) { const e = [a, b].map(k => { REF.position.set(...CAM[k].slice(0, 3)); REF.up.set(0, 1, 1); REF.lookAt(...CAM[k].slice(3, 6)); REF.updateMatrixWorld(); const m = M1.copy(REF.matrixWorld).invert(); return [(k === 8 ? SUN8 : SUN).clone().transformDirection(m), V3(0, 0, 1).transformDirection(m)]; }); if (w > 0) { U.uSun.value.copy(e[0][0]).lerp(e[1][0], w).transformDirection(cam.matrixWorld); U.uUp.value.copy(e[0][1]).lerp(e[1][1], w).transformDirection(cam.matrixWorld); } }
/** what the three stacks press into a cloth that hangs over them, as the lens sees it */
let press; function stacks() { if (press) return press; press = new Float32Array(sheet.N); const c = CAM[9]; zc.fov = c[6]; zc.position.set(c[0], c[1], c[2]); zc.up.set(0, 1, 1); zc.lookAt(c[3], c[4], c[5]); zc.updateProjectionMatrix(); zc.updateMatrixWorld(); const at = (x, y) => { ray.set(x / 640 - 1, 1 - y / 360, .5).unproject(zc).sub(zc.position).multiplyScalar(-zc.position.z / ray.z).add(zc.position); return [ray.x, ray.y]; }, R = [[46, 384, 514], [384, 690, 366], [802, 1130, 107]].map(([a, b, y]) => { const p = at(a, y), q = at(b, y); return [p[0], q[0], p[1]]; });
  const uv = sheet.uv; for (let i = 0; i < 3; i++) { const [a, b, t] = R[i]; for (let k = 0, n = sheet.N; k < n; k++) { const x = uv[k * 2], y = uv[k * 2 + 1], l = x - a, r = b - x, u = t - y; let e = l < r ? l : r; if (u < e) e = u; const out = e < 0 ? -e : 0; if (out > 12) continue; const h = e > .3 ? 1.8 : Math.max(e > -.45 ? 1.8 * smoother((e + .45) / .75) : 0, .9 * Math.exp(-out * 1.1) + (out > 0 ? .1 * Math.sin(x * 2.1 + y * 1.4 + i) * Math.exp(-out * .7) * smooth(out * 2) : 0)); if (h > press[k]) press[k] = h; } } return press; }
/** cover from one side, uncover to the other, in front of the lens */
function side(S, p, a, b, roll, then) {
  const sw = .46; if (p < sw) rest(a, S); else then(p); plain(); key = ''; const box = BOX, u = sheet.u; daylight(a, b, smoother(span(p, .24, .56))); U.uGobo.value *= p < sw ? 1 - span(p, 0, .2) : smooth(span(p, .5, .95));
  if (!REC.A || !REC.C) flat(sheet, 0, .8);
  else if (p < .6) { reel(sheet, mix(1, 25, easeOut(span(p, 0, .5), 1.7))); if (p > .44) { buf.set(sheet.p); reel(sheet, 93); blend(buf, sheet.p, smoother(span(p, .44, .6)), sheet.p); } }
  else reel(sheet, mix(93, 113, easeIn(span(p, .6, .91), 1.2)));
  u.tMark.value = P.art7.tex; u.uMarkR.value.copy(P.art7.rect); u.uMark.value = 1;
  sheet.finish(); sheet.visible(p > .004 && p < .93); lens(roll, .2, 1.95); sheet.cast.visible = false; BOX = box;
}
/** from anywhere to anywhere (a page picked by number): a plain sheet drawn across, by whichever cloth the picture behind does not use */
function jump(S, a, b, p) {
  const lost = (NEED[a] || []).some(k => !REC[k]); // in the show every page carries only its neighbours' recordings: a page that cannot be drawn here is under the cloth from the start
  const at = p < .5 && !lost ? a : b, big = [1, 3, 4, 6, 9].includes(at), c = big ? crum : sheet, box = (rest(at, S), BOX), k = big ? 2.3 : 1; if (!big) { plain(); key = ''; } else c.u.uPrint.value = 0; flat(c, 0, 0); const x = (p < .5 ? (lost ? 0 : mix(25, 0, smoother(p * 2))) : mix(0, -25, smoother(p * 2 - 1))) / k;
  for (let i = 0, s = c.p; i < s.length; i += 3) { const u = s[i] * k, v = s[i + 1] * k; s[i + 2] += (Math.sin(u * .45 + p * 9) * .7 + Math.sin(v * .3 + u * .2 - p * 5) * .5 + Math.sin(u * 1.1 + v * .35) * .16) * (big ? .6 : 1); s[i] += x + Math.sin(v * .4 + p * 4) * .5 / k; } c.finish(); lens(.12, .2, k, c); c.visible((p > .001 || lost) && p < .999); c.cast.visible = false; BOX = box;
}

/* where words stand, in px of the page: the shade of the window keeps clear of them */
const ZONES = { 1: [[140, 150, 890, 460], [1000, 410, 1262, 690]], 3: [[70, 130, 660, 520], [70, 570, 1240, 700]], 4: [[90, 40, 1210, 520], [70, 520, 1240, 700]], 5: [[130, 70, 680, 260], [740, 60, 1200, 230], [120, 260, 1180, 300], [560, 660, 1240, 700]], 6: [[120, 50, 700, 250], [780, 50, 1230, 240], [80, 600, 1240, 700]], 9: [[120, 130, 1080, 420], [80, 440, 860, 700]] };
const zone = {}, ray = V3(0, 0, 0), zc = new THREE.PerspectiveCamera(34, 16 / 9, .1, 100);
function zones(k) { if (zone[k]) return zone[k]; const c = CAM[k]; zc.fov = c[6]; zc.position.set(c[0], c[1], c[2]); zc.up.set(0, 1, 1); zc.lookAt(c[3], c[4], c[5]); zc.updateProjectionMatrix(); zc.updateMatrixWorld(); return zone[k] = (ZONES[k] || []).map(z => { let a = 99, b = 99, d = -99, e = -99; for (const [x, y] of [[z[0], z[1]], [z[2], z[1]], [z[0], z[3]], [z[2], z[3]]]) { ray.set(x / 640 - 1, 1 - y / 360, .5).unproject(zc).sub(zc.position); const u = -zc.position.z / ray.z, X = zc.position.x + ray.x * u, Y = zc.position.y + ray.y * u; a = Math.min(a, X); d = Math.max(d, X); b = Math.min(b, Y); e = Math.max(e, Y); } return [(a + d) / 2, (b + e) / 2, (d - a) / 2, (e - b) / 2]; }); }
function keep(S) { const w = U.uKeepW.value; w.fill(0); let i = 0; const put = (k, v) => { if (v > 0) for (const z of zones(k)) { U.uKeep.value[i].fromArray(z); w[i++] = v; } }; const p = S.settled || !S.from ? 1 : S.p; put(S.scene, S.intro && !S.settled ? smooth(span(S.t, 4.2, 5)) : p >= 1 ? 1 : smoother(p)); if (S.from && p < 1) put(S.from, 1 - smoother(p)); }

/* ---------- words on the page ---------- */
let secs = [], ro = {};
function words(S) {
  const set = (k, v) => { const e = secs[k]; if (!e) return; v = clamp(v); if (e.__v !== v) { e.__v = v; e.style.opacity = v.toFixed(3); e.style.transform = v < 1 ? `translateY(${((1 - v) * 14).toFixed(1)}px)` : 'none'; } };
  if (S.intro && !S.settled) set(1, span(S.t, 5.8, 6.4)); else { set(S.scene, S.settled ? 1 : smooth(span(S.p, S.scene === 8 && S.from === 7 ? .89 : .78, 1))); if (S.from && !S.settled) set(S.from, 1 - smooth(span(S.p, 0, S.from === 4 || S.from === 3 ? .14 : .065))); }
  const put = (k, v) => { if (ro[k] && ro[k].__t !== v) { ro[k].__t = v; ro[k].textContent = v; } };
  const k = S.scene; if (k === 1 || S.from === 1) put('n1', S.user.on1 ? '놓으면 다시 솟는다' : '꾹 누르면 숫자가 꺼진다'); if (k === 2 || S.from === 2) put('n2', S.user.k2 + 1); if (k === 3 || S.from === 3) { put('n3', bent(S.user.w3)); if (cells) put('m3', cells.all); } if (k === 5 || S.from === 5) { const i = clamp(Math.ceil(S.user.s5) - 1, 0, 4); put('n5', ['뽑고', '재고', '바꾸고', '닦고', '다시'][i]); }
  if (k === 7 || S.from === 7) { const s = Math.round(smoother(S.user.s7) * 413); put('n7', (s >= 60 ? Math.floor(s / 60) + '분 ' : '') + (s % 60) + '초'); }
  if (k === 8 || S.from === 8) { const h = S.user.h8; const j = S.user.j8; put('n8', j < 0 ? '한 겹 1억 달러' : ['56억 달러', '약 110억 달러', '206억 달러'][j]); put('m8', j < 0 ? '더미를 가리켜 보세요' : `${['2025-11, 견줄 기준', '약 2.0배\n2025-11 대비\n우리 계산', '약 3.7배\n2025-11 대비\n우리 계산'][j]}\n${h + 1}번째 겹`); }
}
/** the squares right of the words that are wholly on the screen; which of them are out of square now (angle more than 6 degrees off, or a side changed by more than 8 %). Counted in the picture itself, and shown in orange thread */
let cells, cellTex, cellKey; const CW = 24, CH = 10;
function bent(w) { w = Math.round(w * 40) / 40; if (cellKey === w || !REC.twist) return cells ? cells.n : 0; cellKey = w;
  if (!cells) { const c = CAM[3]; zc.fov = c[6]; zc.position.set(c[0], c[1], c[2]); zc.up.set(0, 1, 1); zc.lookAt(c[3], c[4], c[5]); zc.updateProjectionMatrix(); zc.updateMatrixWorld(); cells = { n: 0, all: 0, on: [] }; for (let y = -3; y < 5; y++) for (let x = 1; x < 12; x++) if ([[0, 0], [1, 0], [0, 1], [1, 1]].every(([i, j]) => { ray.set(x + i, y + j, .05).project(zc); return Math.abs(ray.x) < 1 && Math.abs(ray.y) < 1; })) { cells.on.push([x, y]); cells.all++; } }
  const f = Math.min(15.999, w * 16), r = REC.twist, i0 = Math.floor(f), u = f - i0, d0 = r.frame(i0), d1 = r.frame(i0 + 1), at = (x, y) => { const i = Math.round((x / 24.5 + .5) * 255), j = Math.round((y / 17 + .5) * 159), k = (j * 256 + i) * 3, X = sheet.uv[k / 3 * 2], Y = sheet.uv[k / 3 * 2 + 1], c = smoother((Y + 3.9) / 1.5), g = e => (d0[k + e] * (1 - u) + d1[k + e] * u) * r.s; return [mix(X, g(0), c), mix(Y, g(1), c), mix(.05, g(2), c), X, Y]; };
  const D = cellTex.image.data; D.fill(0); cells.n = 0; for (const [x, y] of cells.on) { const a = at(x, y), b = at(x + 1, y), c = at(x, y + 1), p = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], lu = Math.hypot(...p), lv = Math.hypot(...v), co = (p[0] * v[0] + p[1] * v[1] + p[2] * v[2]) / lu / lv; if (Math.abs(co) > .105 || Math.abs(lu / Math.hypot(b[3] - a[3], b[4] - a[4]) - 1) > .08 || Math.abs(lv / Math.hypot(c[3] - a[3], c[4] - a[4]) - 1) > .08) { cells.n++; D[(y + CH / 2) * CW + x + CW / 2] = 255; } } cellTex.needsUpdate = true; return cells.n; }

let blocks;
const S = createStage({
  slug: '12-physical-intelligence', total: 9, intro: 6.5, res: 1.5,
  enter: { default: 2.2, 2: 2.6, 3: 2.2, 4: 2.0, 5: 1.9, 6: 2.6, 7: 2.6, 8: 2.4, 9: 2.6, '2>1': 2.4, '9>1': 1.8 },
  user: { c1: 0, on1: 0, at1: -99, v1: 0, k2: 0, at2: -99, w3: .8, g4: 0, at4: -99, s5: 5, at6: -99, s7: 0, h8: -1, j8: -1 },
  async init(S) {
    gl = new THREE.WebGLRenderer({ canvas: $('#gl'), antialias: true, powerPreference: 'high-performance', alpha: false });
    gl.outputColorSpace = THREE.LinearSRGBColorSpace; { const g = c => { c = c * (1 + c * .12) / (1 + c * .82); return 1.055 * c ** (1 / 2.4) - .055; }; gl.setClearColor(new THREE.Color().setRGB(g(1.5), g(1.4), g(1.24)), 1); }; gl.autoClear = true;
    load(S.page); look = createLook(gl); U = look.U; world = new THREE.Scene(); cam = new THREE.PerspectiveCamera(34, 16 / 9, .1, 700);
    table = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), look.mat(STONE_VS, STONE_FS.replace('void main(){', `uniform float uRings,uWet;
${RINGS}
void main(){`).replace('/*WET*/', `float wt=0.,film=0.,edg=0.,wg=0.;vec2 wn=vec2(0.);if(uWet>0.){for(int i=0;i<5;i++){float inn,ed;vec2 sl;float g=ringAt(p+(d.xy-.5)*.05,i,inn,sl,ed);float on=clamp(uRings-float(i),0.,1.);float last=step(uRings-1.001,float(i))*on;float age=clamp(uRings-float(i)-1.,0.,4.);float v=g*on*mix(.62-.07*age,1.,last);if(v>wt){wt=v;wn=sl;edg=ed*on;wg=g*last;}film=max(film,inn*on*mix(.05,.16,last)*(.6+.8*b.a));}wt*=uWet;s*=mix(vec3(1.),vec3(.66,.46,.28),wt);s*=mix(vec3(1.),vec3(.42,.27,.17),max(wg*.95,edg*.55)*uWet);s*=mix(vec3(1.),vec3(.72,.56,.40),film*uWet);}`).replace('/*OVER*/', `if(uWet>0.&&wg>0.){vec3 wv=normalize(vec3(wn*.75,1.));c+=uWet*wg*(pow(max(dot(wv,H),0.),70.)*sh*uSunC*1.5+uSkyC*(.10+.9*pow(1.-max(dot(wv,V),0.),2.)));}`), { uStone: { value: look.hex('#D8D1C5') }, uTint: { value: new THREE.Vector3(1, 1, 1) }, uSill: { value: new THREE.Vector3(0, 1, 0) }, uRings: { value: 0 }, uWet: { value: 0 } })); table.frustumCulled = false; world.add(table);
    sheet = new Cloth(look, 256, 160, 24.5, 17, { glsl: STITCH }); world.add(sheet.mesh); buf = new Float32Array(sheet.N * 3);
    top_ = new Cloth(look, NU, NV, TW, TH, { glsl: { ...STITCH, OVER: ' c+=mk*uMarkC*vec3(.60,.57,.50)*(.8+.35*n.x+.2*n.y);' }, u: { uHem: { value: 0 } } }); world.add(top_.mesh);
    crum = new Cloth(look, 132, 132, 9.2, 9.2, { glsl: CHECK, u: { uHem: { value: .22 } } }); world.add(crum.mesh);
    pinch = tips(); const tagOf = (big, small, fs = .0745) => label(3.35, 1.62, (g, w, h) => { g.fillStyle = '#f00'; g.textBaseline = 'alphabetic'; const L = w * .075; g.font = `${Math.round(w * .218)}px Title`; big(g, L, h * .445, w, h); g.font = `${Math.round(w * fs)}px Text`; g.strokeStyle = '#f00'; g.lineWidth = 1.6; small.forEach((l, i) => { g.fillText(l, L + 4, h * (.72 + i * .17)); g.strokeText(l, L + 4, h * (.72 + i * .17)); }); }); if (shows(S.page, 1)) tag = tagOf((g, x, y) => g.fillText('6분 53초', x, y), ['사람이 원격 조종할 때', '걸리는 시간 기준']); if (shows(S.page, 9)) tag9 = tagOf((g, L, y, w, h) => { const b = h * .7; g.strokeStyle = '#f00'; g.lineWidth = 9; g.setLineDash([24, 14]); [.05, .5].forEach(a => g.strokeRect(a * w, b - w * .185, w * .2, w * .215)); g.setLineDash([]); g.font = `${Math.round(w * .2)}px Title`; g.fillText('분', w * .275, b); g.fillText('초', w * .725, b); }, []);
    cellTex = new THREE.DataTexture(new Uint8Array(CW * CH), CW, CH, THREE.RedFormat); cellTex.needsUpdate = true; sheet.u.tCell = { value: cellTex }; sheet.u.uStain = sheet.mat.uniforms.uStain = { value: 0 }; top_.mat.uniforms.uStain = { value: 0 }; sheet.mat.uniforms.tCell = sheet.u.tCell; top_.mat.uniforms.tCell = sheet.u.tCell;
    sewn(S); [[build2, 2], [build4, 4], [build5, 5], [build6, 6], [build7, 7], [build8, 8], [build9, 9]].forEach(([f, k]) => { if (shows(S.page, k)) f(); });
    $$('[data-scene]').forEach(e => { secs[+e.dataset.scene] = e; }); $$('[data-ro]').forEach(e => { ro[e.dataset.ro] = e; }); blocks = sceneBlocks(document); touch(S);
  },
  resize(S) { if (!gl) return; gl.setPixelRatio(1); gl.setSize(Math.round(1280 * S.res), Math.round(720 * S.res), false); },
  draw(S) {
    if (S.active && toRead.length && (S.settled || S.intro)) readOn(2);
    U.uTime.value = S.time % 1000; mood(0); U.uUp.value.set(0, 0, 1); U.uFog.value = 0; look.U.uExpo.value = 1; sheet.place(id); crum.place(id); top_.place(id); U.uSill.value.set(0, 1, 0); table.material.uniforms.uSill.value.set(0, 1, 0); sheet.visible(false); crum.visible(false); top_.visible(false); tag?.on(false); tag9?.on(false); pinch.set(false); off.forEach(o => o.visible(false)); table.material.uniforms.uWet.value = 0; const u = sheet.u; u.uRip.value = 0; u.uStain.value = 0; table.visible = true; u.uMark.value = u.uMark2.value = u.uGrid.value = 0; u.uFront.value = -99; if (P.art3) { u.tMark.value = P.art3.tex; u.uMarkR.value.copy(P.art3.rect); } BOX = [0, 0, 14, 11, 34];
    if (S.intro && !S.settled) { key = ''; scene1(S, S.t); } else if (S.settled || !S.from) rest(S.scene, S); else { const a = S.from, b = S.scene; if (Math.abs(a - b) === 1) { const lo = Math.min(a, b); TURN[lo](S, b > a ? S.p : 1 - S.p); } else jump(S, a, b, S.p); }
    keep(S); look.shadowPass(...BOX); gl.render(world, cam); blocks(S); words(S);
  }
});
/* ---------- hands on ---------- */
function touch(S) {
  let d = null; const on = () => S.settled || S.p > .9;
  window.addEventListener('pointerdown', () => { if (!on()) return; const k = S.scene; d = { k, x: S.x, y: S.y, w3: S.user.w3, s7: S.user.s7 }; if (k === 1) { S.user.v1 = sunk(S); S.user.c1 = 0; S.user.on1 = 1; S.user.at1 = S.time; }
    if (k === 2 && S.x > 660 && S.y < 590 && S.time - S.user.at2 > 2.1) { S.user.k2++; S.user.at2 = S.time; } if (k === 4) { S.user.g4 = S.user.g4 ? 0 : 1; S.user.at4 = S.time; } if (k === 6 && S.time - S.user.at6 > 2.6) S.user.at6 = S.time; if (k === 5) S.user.s5 = rub(S.x); S.touch(); });
  window.addEventListener('pointermove', () => { if (S.scene === 8 && on()) { const e = cam, v = V3(S.x / 640 - 1, 1 - S.y / 360, .5).unproject(e).sub(e.position), z = e.position.z + v.z * ((-1.25 - e.position.y) / v.y), n = Math.floor(z / T8H), x = e.position.x + v.x * ((-1.25 - e.position.y) / v.y), j = X8.findIndex((a, i) => Math.abs(x - a) < 1.95 && n >= 0 && n < N8[i]); S.user.j8 = j; S.user.h8 = j < 0 ? -1 : n; S.touch(); }
    if (!d || d.k !== S.scene) return; const dx = S.x - d.x, dy = S.y - d.y; if (d.k === 1) S.user.c1 = clamp((dx - dy) / 1200, 0, .16); if (d.k === 3) S.user.w3 = clamp(d.w3 + dx / 520); if (d.k === 5) S.user.s5 = rub(S.x); if (d.k === 7) S.user.s7 = clamp(d.s7 - dy / 900 + dx / 900); S.touch(); });
  const end = () => { if (d && d.k === 1 && S.user.on1) { S.user.v1 = sunk(S); S.user.on1 = 0; S.user.at1 = S.time; S.touch(); } d = null; }; window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
}
const rub = x => clamp((x - 150) / 190, .02, 5);
