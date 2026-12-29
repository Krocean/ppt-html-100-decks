/* gl.js : a very small WebGL2 layer. Everything in this deck is one kind of thing: a pen stroke (a capsule with two
 * radii), drawn as an instance. Strokes are joined with MAX blending, so they never need sorting and never show a seam. */
export function makeGL(canvas) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
  if (!gl) throw new Error('WebGL2 is not available');
  const half = !!gl.getExtension('EXT_color_buffer_float') || !!gl.getExtension('EXT_color_buffer_half_float'); gl.getExtension('OES_texture_float_linear');
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, '#version 300 es\nprecision highp float;precision highp int;\n' + src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) + '\n' + src.split('\n').map((l, i) => (i + 3) + ' ' + l).join('\n').slice(0, 6000)); return s; };
  const program = (vs, fs, attrs) => {
    const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); (attrs || []).forEach((a, i) => gl.bindAttribLocation(p, i, a)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i), name = a.name.replace(/\[0\]$/, ''); u[name] = { l: gl.getUniformLocation(p, a.name), t: a.type }; }
    const set = o => { for (const k in o) { const x = u[k]; if (!x) continue; const v = o[k]; switch (x.t) { case gl.FLOAT: v.length ? gl.uniform1fv(x.l, v) : gl.uniform1f(x.l, v); break; case gl.FLOAT_VEC2: gl.uniform2fv(x.l, v); break; case gl.FLOAT_VEC3: gl.uniform3fv(x.l, v); break; case gl.FLOAT_VEC4: gl.uniform4fv(x.l, v); break; case gl.FLOAT_MAT3: gl.uniformMatrix3fv(x.l, false, v); break; default: gl.uniform1i(x.l, v); } } };
    return { p, u, set, use(o) { gl.useProgram(p); if (o) set(o); return this; } };
  };
  const target = (type8) => { const t = { tex: gl.createTexture(), fb: gl.createFramebuffer(), w: 0, h: 0 }; t.size = (w, h) => { w = Math.max(2, w | 0); h = Math.max(2, h | 0); if (w === t.w && h === t.h) return; t.w = w; t.h = h; gl.bindTexture(gl.TEXTURE_2D, t.tex); if (half && !type8) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.tex, 0); }; return t; };
  const bind = (t, w, h) => { gl.bindFramebuffer(gl.FRAMEBUFFER, t ? t.fb : null); gl.viewport(0, 0, t ? t.w : w, t ? t.h : h); };
  const tex = (unit, t) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); };
  const tri = gl.createVertexArray(), tb = gl.createBuffer(); gl.bindVertexArray(tri); gl.bindBuffer(gl.ARRAY_BUFFER, tb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const full = () => { gl.bindVertexArray(tri); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  const corner = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, corner); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, -1, 1, -1, 0, 1, 1, 1]), gl.STATIC_DRAW);
  /** instances of 12 floats: a.xyz ra | b.xyz rb | da db id seed */
  const strokes = (data, dynamic) => {
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, data, dynamic ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); const vaos = {};
    const vao = first => vaos[first] || (vaos[first] = (() => { const v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, corner); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, buf); for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(1 + i); gl.vertexAttribPointer(1 + i, 4, gl.FLOAT, false, 48, first * 48 + i * 16); gl.vertexAttribDivisor(1 + i, 1); } return v; })());
    return { n: data.length / 12, draw(first = 0, count = this.n - first) { if (count < 1) return; gl.bindVertexArray(vao(first)); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count); }, update(d) { gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW); this.n = d.length / 12; } };
  };
  return { gl, program, target, bind, tex, full, strokes, max() { gl.enable(gl.BLEND); gl.blendEquation(gl.MAX); gl.blendFunc(gl.ONE, gl.ONE); }, erase() { gl.enable(gl.BLEND); gl.blendEquation(gl.FUNC_ADD); gl.blendFunc(gl.ZERO, gl.ONE_MINUS_SRC_ALPHA); }, add() { gl.enable(gl.BLEND); gl.blendEquation(gl.FUNC_ADD); gl.blendFunc(gl.ONE, gl.ONE); }, opaque() { gl.disable(gl.BLEND); } };
}
