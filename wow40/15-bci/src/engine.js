/* engine.js : paper + ink + electricity. render(frame) draws one moment and remembers nothing. */
import { makeGL } from './gl.js';
import { STROKE_VS, STROKE_FS, FULL_VS, PAPER_FS, DOWN_FS, UP_FS, FINAL_FS, ZONE_FS, GLYPH_VS, GLYPH_FS } from './shaders.js';
export const F = 900;                                  // focal length in px of the 1280x720 picture
export function rot(yaw, pitch, roll) { // world -> camera, column major for GLSL
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), cr = Math.cos(roll), sr = Math.sin(roll);
  const a = [[cy, 0, -sy], [sy * sp, cp, cy * sp], [sy * cp, -sp, cy * cp]]; // yaw (left/right), then pitch (up is +)
  const r = [[cr, sr, 0], [-sr, cr, 0], [0, 0, 1]], m = r.map(q => [0, 1, 2].map(j => q[0] * a[0][j] + q[1] * a[1][j] + q[2] * a[2][j]));
  return [m[0][0], m[1][0], m[2][0], m[0][1], m[1][1], m[2][1], m[0][2], m[1][2], m[2][2]];
}
export function createInk(canvas) {
  const G = makeGL(canvas), { gl } = G, A = ['q', 'a', 'b', 'c'];
  const pStroke = G.program(STROKE_VS, STROKE_FS, A), pPaper = G.program(FULL_VS, PAPER_FS, ['q']), pDown = G.program(FULL_VS, DOWN_FS, ['q']), pUp = G.program(FULL_VS, UP_FS, ['q']), pZone = G.program(FULL_VS, ZONE_FS, ['q']), pFinal = G.program(FULL_VS, FINAL_FS, ['q']), pGlyph = G.program(GLYPH_VS, GLYPH_FS, A);
  const paper = G.target(true); paper.size(1600, 900); G.bind(paper); G.opaque(); pPaper.use(); G.full();
  const ink = G.target(), mips = [0, 1, 2, 3, 4].map(() => G.target()); let W = 0, H = 0, res = 1;
  const zone = new Float32Array(32), zoneK = new Float32Array(8);
  const clearing = z => { zone.fill(0); zoneK.fill(0); z.slice(0, 8).forEach((z, i) => { zone[i * 4] = z.x + z.w / 2 - 640; zone[i * 4 + 1] = 360 - z.y - z.h / 2; zone[i * 4 + 2] = z.w / 2; zone[i * 4 + 3] = z.h / 2; zoneK[i] = z.k ?? 1; }); if (z.some(q => (q.k ?? 1) > .004)) { G.erase(); pZone.use({ uZone: zone, uZoneK: zoneK }); G.full(); } };
  return {
    G, strokes: G.strokes, program: (v, f) => G.program(v, f, A),
    /** a canvas as a texture */
    texture(cv) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, cv); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); return t; },
    /** the sheet of brush letters: shape with mip levels, clock without */
    brush(A) { const mk = (unit, inF, f, src, n, mip) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); if (n) gl.texImage2D(gl.TEXTURE_2D, 0, inF, n, n, 0, f, gl.UNSIGNED_BYTE, src); else gl.texImage2D(gl.TEXTURE_2D, 0, inF, f, gl.UNSIGNED_BYTE, src); if (mip) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); return t; }; return { program: pGlyph, tex: [mk(0, gl.R8, gl.RED, A.canvas, 0, true), mk(1, gl.RGBA8, gl.RGBA, A.clock, A.M, false)] }; },
    resize(r) { res = r; W = Math.round(1280 * r); H = Math.round(720 * r); if (canvas.width !== W) { canvas.width = W; canvas.height = H; } ink.size(W, H); mips.forEach((m, i) => m.size(W >> (i + 1), H >> (i + 1))); },
    render(f) {
      const c = f.cam, R = rot(c.yaw || 0, c.pitch || 0, c.roll || 0), P = [c.x, c.y, c.z];
      G.bind(ink); gl.clearColor(0, 0, 0, 1); G.opaque(); gl.clear(gl.COLOR_BUFFER_BIT);
      const common = { uR: R, uP: P, uF: c.f || F, uPx: res, uTime: f.time, uDof: 0, uFocus: 10, uSway: 0, uFogA: 1e4, uFogB: 2e4, uTail: 2, uTaper: .6, uInner: .55, uHatch: 0, uRun: 0, uRunLen: 9, uInkK: 1, uRim: 3, uErase: 0, uOne: 0, uCut: 0, uSoft: .35, uCore: .5, uWob: 1, uHeat: [0, 1, 0, 0], uShape: 0, uClock: 1, uWet: 1 };
      for (const d of f.draws) {
        if (d.zones) { clearing(d.zones); continue; }
        const p = d.program || pStroke, u = { ...common, ...(d.u || {}) }; p.use(u); if (d.tex) d.tex.forEach((t, i) => G.tex(i, t));
        if (!d.count && d.count !== undefined) continue;
        if (d.thick) { p.set({ uErase: 1 }); G.erase(); d.buf.draw(d.first || 0, d.thick); p.set({ uErase: 0 }); }
        G.max(); d.buf.draw(d.first || 0, d.count);
      }
      // glow: down and up again
      let src = ink; mips.forEach((m, i) => { G.bind(m); G.opaque(); G.tex(0, src.tex); pDown.use({ t: 0, px: [1 / src.w, 1 / src.h], first: i ? 0 : 1 }); G.full(); src = m; });
      for (let i = mips.length - 1; i > 0; i--) { const s = mips[i]; G.bind(mips[i - 1]); G.add(); G.tex(0, s.tex); pUp.use({ t: 0, px: [1 / s.w, 1 / s.h], k: 1 }); G.full(); }
      G.bind(null, W, H); G.opaque(); G.tex(0, ink.tex); G.tex(1, mips[0].tex); G.tex(2, paper.tex);
      const L = f.light; pFinal.use({ uInk: 0, uGlow: 1, uPaper: 2, uSun: [L.sx - 640, 360 - L.sy, L.sr, L.sun], uPan: L.pan || [0, 0, 1], uDusk: L.dusk || 0, uNightC: L.nightC || [0, 0, 0, 0], uDayC: L.dayC || [0, 0, 0, 0], uWash: L.wash || [0, 0, 1, 0], uGlowK: L.glow ?? .5, uVig: L.vig ?? 1, uPx: res }); G.full();
    }
  };
}
