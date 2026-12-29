// Loose letters: crisp glyphs that fly, march, pile up. The matter that carries one page into the next.
import * as THREE from 'three';
const T = 128, C = 16, EM = 100; // tile, columns, font size inside the tile
/** the ink (alpha) of the first h rows of a canvas -> one byte per texel, the lowest row first, as the picture of a texture of H rows */
export function ink(g, w, h, H = h) {
  const d = new Uint32Array(g.getImageData(0, 0, w, h).data.buffer), a = new Uint8Array(w * H); // a whole texel at once: alpha is its highest byte
  for (let y = 0, i = 0; y < h; y++) for (let k = (H - 1 - y) * w, e = k + w; k < e; k++, i++) a[k] = d[i] >>> 24; return a;
}
export class Letters {
  constructor(n, chars, font) {
    this.n = n; this.index = new Map(); const list = [...new Set([...chars])].filter(c => c !== ' ').slice(0, C * C - 1); list.forEach((c, i) => this.index.set(c, i));
    const c = document.createElement('canvas'); c.width = T * C; const W = T * C, rows = Math.min(C, Math.ceil(list.length / C) + 1); c.height = rows * T; /* only the rows that hold letters are drawn and read back */ const g = c.getContext('2d', { willReadFrequently: true }); g.font = `400 ${EM}px ${font}`; g.textBaseline = 'alphabetic'; g.textAlign = 'center'; this.adv = new Map([[' ', .6]]);
    list.forEach((ch, i) => { this.adv.set(ch, g.measureText(ch).width / EM); g.fillText(ch, (i % C + .5) * T, (Math.floor(i / C) + .5) * T + EM * .349); }); this.solid = C * C - 1; const a = ink(g, W, rows * T, W); for (let y = 0; y < T; y++) a.fill(255, y * W + W - T, y * W + W); // the last tile is full: carets and bars
    const tex = new THREE.DataTexture(a, W, W, THREE.RedFormat); tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter; tex.generateMipmaps = true; tex.anisotropy = 4; tex.needsUpdate = true;
    const geo = new THREE.InstancedBufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0]), 3)); geo.setIndex([0, 1, 2, 0, 2, 3]);
    this.data = new Float32Array(n * 14); this.ib = new THREE.InstancedInterleavedBuffer(this.data, 14); this.ib.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('iP', new THREE.InterleavedBufferAttribute(this.ib, 4, 0)); geo.setAttribute('iX', new THREE.InterleavedBufferAttribute(this.ib, 3, 4)); geo.setAttribute('iY', new THREE.InterleavedBufferAttribute(this.ib, 3, 7)); geo.setAttribute('iC', new THREE.InterleavedBufferAttribute(this.ib, 4, 10)); this.geo = geo;
    const uni = this.uni = { tA: { value: tex }, uL: { value: new THREE.Vector3(1, 1, 0) }, uSh: { value: 0 }, uShC: { value: new THREE.Color(0, 0, 0) } };
    const vs = sh => `in vec4 iP; in vec3 iX; in vec3 iY; in vec4 iC; out vec2 u; out vec4 c; uniform vec3 uL; void main(){ float g=iP.w; vec3 p=iP.xyz+(iX*position.x+iY*position.y)*(g>${C * C - 1.5}?1.:${(T / EM).toFixed(2)}); u=(vec2(mod(g,${C}.),${C - 1}.-floor(g/${C}.))+position.xy*.985+.5)/${C}.; c=iC;
      ${sh ? 'p-=uL*(max(p.y,0.)/uL.y); p.y=0.;' : ''} gl_Position=iC.a<=0.?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(p,1.); }`;
    const fs = sh => `precision highp float; in vec2 u; in vec4 c; out vec4 o; uniform sampler2D tA; uniform float uSh; uniform vec3 uShC; void main(){ float a=texture(tA,u).r, w=fwidth(a); vec2 s=fwidth(u)*${T * C}.; float m=max(s.x,s.y); a=mix(clamp((a-.5)/max(w,.02)+.5,0.,1.),a,smoothstep(.45,1.1,m)); a*=c.a${sh ? '*uSh' : ''}; if(a<.004) discard; o=vec4(${sh ? 'uShC' : 'c.rgb'},a); }`;
    const mk = sh => { const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: uni, vertexShader: vs(sh), fragmentShader: fs(sh), transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, blending: THREE.NormalBlending })); m.frustumCulled = false; const s = new THREE.Scene(); s.add(m); return s; };
    this.scene = mk(false); this.shadow = mk(true); this.used = n;
  }
  id(c) { return this.index.get(c) ?? this.index.get('?') ?? 0; }
  /** centre points of a line of text in px: [{g, x, y, s}] ; y = middle of the capitals */
  line(text, x, y, size, sp = 0) { const o = []; for (const c of text) { const a = (this.adv.get(c) ?? 1) * size; if (c !== ' ') o.push({ g: this.id(c), x: x + a / 2, y, s: size, c }); x += a + sp * size; } o.end = x; return o; }
  render(gl, cam, count) {
    if (!count) return; this.geo.instanceCount = count; this.ib.clearUpdateRanges(); this.ib.addUpdateRange(0, count * 14); this.ib.needsUpdate = true; gl.setRenderTarget(null);
    if (this.uni.uSh.value > 0) gl.render(this.shadow, cam); gl.render(this.scene, cam);
  }
}
