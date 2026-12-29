// woven labels sewn on the cloth. The ribbon is part of the picture; its text is real text, pinned to the ribbon's corners.
import * as THREE from 'three';
import { G } from './knit.js';
import { pin } from './world.js';
import { mix, clamp, smooth } from './stage.js';
let MATS = {};
function ribbon(color, glow) { return MATS[color + glow] ||= (() => { const m = new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide }); m.emissive.set(color).multiplyScalar(glow); m.onBeforeCompile = s => { Object.assign(s.uniforms, G); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 st;varying vec2 vSt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSt=st;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vSt;uniform sampler2D uFib;').replace('#include <map_fragment>', `{vec2 q=vSt*vec2(150.,150.);float f=max(fwidth(q.x),fwidth(q.y));float w=sin((q.x+floor(q.y)*2.)*1.2566)*.5+.5;float a=mix(.5,w,1.-smoothstep(.5,1.6,f));diffuseColor.rgb*=.93+.10*a;diffuseColor.rgb*=.95+.1*texture2D(uFib,vSt*vec2(.9,1.7)).g;float e=min(vSt.y,uH2-vSt.y);diffuseColor.rgb*=1.-.16*smoothstep(.045,.03,e)*step(.012,e);}`).replace('varying vec2 vSt;uniform sampler2D uFib;', 'varying vec2 vSt;uniform sampler2D uFib;const float uH2=1e5;'); }; return m; })(); }
const eye = new THREE.PerspectiveCamera(36, 16 / 9, .1, 60);
/** a place d in front of a camera at stage pixels x, y, and the turn that faces it */
export function facing({ p, t, x, y, d }) { eye.position.set(...p); eye.up.set(0, 1, 0); eye.lookAt(...t); const k = d * 2 * Math.tan(Math.PI / 10) / 720, v = new THREE.Vector3((x - 640) * k, (360 - y) * k, -d).applyQuaternion(eye.quaternion).add(eye.position); return [[v.x, v.y, v.z], eye.quaternion.clone()]; }
export class Tag {
  /** el: the text; w, h: size in the world; px: width of the text box in stage pixels ; at: position, turn; cam: hung flat before a camera instead: {p, t, x, y (stage pixels of the lower left corner), d, wpx} */
  constructor(W, el, { w, px, at = [0, 0, 0], turn = [0, 0, 0], color = '#F6EEDD', parent, cam, glow = 0, shadow = true }) {
    let q = null; if (cam) { const [p, r] = facing(cam); at = p; q = r; w = cam.wpx * cam.d * 2 * Math.tan(Math.PI / 10) / 720; }
    this.W = W; this.el = el; el.style.width = px + 'px'; el.style.transformOrigin = '0 0'; el.style.position = 'absolute'; el.style.left = el.style.top = '0'; this.px = px; this.ph = el.offsetHeight; const h = this.h = w * this.ph / px; this.w = w;
    const nu = 60, n = (nu + 1) * 2, g = this.g = new THREE.BufferGeometry(), st = [], ix = []; this.pos = new Float32Array(n * 3); for (let i = 0; i <= nu; i++) { st.push(i / nu * w, 0, i / nu * w, h); if (i < nu) { const a = i * 2; ix.push(a, a + 2, a + 1, a + 2, a + 3, a + 1); } } g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('st', new THREE.Float32BufferAttribute(st, 2)); g.setIndex(ix);
    this.nu = nu; this.group = new THREE.Group(); this.mesh = new THREE.Mesh(g, ribbon(color, glow)); this.mesh.castShadow = this.mesh.receiveShadow = shadow; this.mesh.frustumCulled = false; this.group.add(this.mesh); this.group.position.set(...at); if (q) this.group.quaternion.copy(q); else this.group.rotation.set(...turn); parent.add(this.group);
    this.words = []; const box = el.getBoundingClientRect(), sc = box.width / px || 1; const walk = n => [...n.childNodes].forEach(c => { if (c.nodeType === 3) { const f = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach(t => { if (!t) return; if (/^\s+$/.test(t)) return f.appendChild(document.createTextNode(' ')); const s = document.createElement('span'); s.style.display = 'inline-block'; s.textContent = t; f.appendChild(s); this.words.push([s, 0]); }); n.replaceChild(f, c); } else if (c.tagName === 'B') this.words.push([c, 0]); else if (c.nodeType === 1 && c.tagName !== 'BR') walk(c); }); walk(el);
    for (const w of this.words) { const b = w[0].getBoundingClientRect(); w[1] = ((b.left + b.right) / 2 - box.left) / sc / px; } this.c = [0, 0, 0, 0].map(() => new THREE.Vector3()); this.last = -1; this.f = w / px / .0088; this.set(1);
    // four stitches hold it
    const f = this.f = w / px / .0088, sg = new THREE.CapsuleGeometry(.011, .075, 4, 8), sm = new THREE.MeshLambertMaterial({ color: '#C6143C' }); this.sew = []; for (const [x, y, r] of [[.06 * f, .06 * f, .8], [w - .06 * f, .06 * f, -.8], [.06 * f, h - .06 * f, -.8], [w - .06 * f, h - .06 * f, .8]]) { const m = new THREE.Mesh(sg, sm); m.position.set(x, y, .022 * f); m.rotation.z = r; m.scale.setScalar(f); this.group.add(m); this.sew.push(m); }
  }
  /** k: 0 rolled up at the left end, 1 flat */
  set(k) { if (Math.abs(k - this.last) < 1e-4) return; this.last = k; const { w, h, nu, pos } = this, z0 = .012 * (this.f || 1), R = .05 * w / 2.2 + .02 * (this.f || 1); for (let i = 0; i <= nu; i++) { const x = i / nu * w, cut = w * k; let X = x, Z = z0; if (x > cut && k < 1) { const L = x - cut, r = R * (1 + .4 * (1 - k)), a = L / r; X = cut + Math.sin(a) * r * (1 - a * .012); Z = z0 + (1 - Math.cos(a)) * r * (1 - a * .012); } for (let j = 0; j < 2; j++) { const o = (i * 2 + j) * 3; pos[o] = X; pos[o + 1] = j * h; pos[o + 2] = Z; } } this.g.attributes.position.needsUpdate = true; this.g.computeVertexNormals(); }
  /** the middle of the right edge, in the world */
  end() { this.group.updateWorldMatrix(true, true); const v = this.c[0].set(this.w, this.h * .5, .02).applyMatrix4(this.group.matrixWorld); return [v.x, v.y, v.z]; }
  /** call after the camera is set */
  draw(k, on = 1) {
    const vis = on > 0 && k > .002; this.group.visible = vis; if (!vis) { this.el.style.visibility = 'hidden'; return; } this.set(k); this.sew.forEach((s, i) => { s.visible = i % 2 ? k > .98 : true; }); this.group.updateWorldMatrix(true, true); const m = this.group.matrixWorld, { w, h, c } = this, z = .013 * this.f; c[0].set(0, h, z).applyMatrix4(m); c[1].set(w, h, z).applyMatrix4(m); c[2].set(w, 0, z).applyMatrix4(m); c[3].set(0, 0, z).applyMatrix4(m); pin(this.W, this.el, this.px, this.ph, c);
    for (const [s, x] of this.words) { const o = k >= 1 ? 1 : smooth((k - x) * 14); if (s.__o !== o) { s.__o = o; s.style.opacity = o; } }
  }
}
