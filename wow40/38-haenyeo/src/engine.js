import * as THREE from 'three';
import { HEAD, WORLD, TILE_SEA, TILE_NOISE } from './water.js';
export const col = h => { const c = new THREE.Color(h); return new THREE.Vector3(c.r, c.g, c.b); };       // hex -> linear
export const U = {
  uFol: { value: new THREE.Vector4() }, uFolK: { value: new THREE.Vector2() }, uT: { value: 0 }, uTan: { value: .6 }, uAsp: { value: 16 / 9 }, uLens: { value: .3 }, uCrit: { value: .75 }, uChop: { value: 1 }, uExpo: { value: 1 }, uSunUp: { value: 1 }, uCaus: { value: 1 }, uClear: { value: 1 }, uHaze: { value: .004 }, uSkyK: { value: 2.4 }, uThin: { value: .6 },
  uC: { value: new THREE.Vector3() }, uRt: { value: new THREE.Vector3(1, 0, 0) }, uUp: { value: new THREE.Vector3(0, 1, 0) }, uFw: { value: new THREE.Vector3(0, 0, -1) }, uSun: { value: new THREE.Vector3(.2, .5, -.8).normalize() },
  uSunW: { value: new THREE.Vector3(0, 1, 0) }, uSafe: { value: Array.from({ length: 6 }, () => new THREE.Vector4()) }, uSafeK: { value: [0, 0, 0, 0, 0, 0] },
  uA: { value: new THREE.Vector3(.46, .150, .142) }, uB: { value: new THREE.Vector3(.24, .080, .086) }, uWat: { value: new THREE.Vector3(.006, .190, .200) },
  uSkyT: { value: col('#07414e') }, uSkyM: { value: col('#2f9a9b') }, uSkyH: { value: col('#ffb985') }, uSunC: { value: new THREE.Vector3(1, .70, .40) },
  uGlow: { value: new THREE.Vector4(0, -99, 0, 0) }, uGlowC: { value: new THREE.Vector3(.55, 1, .86) },
  uPx: { value: new THREE.Vector2(1 / 1280, 1 / 720) }, tSea: { value: null }, tNoi: { value: null }, tLine: { value: null }
};
export const VS = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
let gl, tri, qs, qc;
export function pass(mat, target) { tri.material = mat; gl.setRenderTarget(target || null); gl.render(qs, qc); }
export const fsq = (frag, uniforms = {}, extra = {}) => new THREE.ShaderMaterial({ uniforms, depthTest: false, depthWrite: false, vertexShader: VS, fragmentShader: frag, ...extra });

export const LN = 512, lineData = new Uint16Array(LN * 4);
export function makeEngine(canvas) {
  gl = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', alpha: false }); gl.autoClear = false; gl.outputColorSpace = THREE.LinearSRGBColorSpace; gl.toneMapping = THREE.NoToneMapping; gl.info.autoReset = false;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2));
  tri = new THREE.Mesh(g, null); tri.frustumCulled = false; qs = new THREE.Scene(); qs.add(tri); qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const half = gl.extensions.has('EXT_color_buffer_float') || gl.extensions.has('EXT_color_buffer_half_float'), type = half ? THREE.HalfFloatType : THREE.UnsignedByteType;
  const tile = (frag, n, u) => { const t = new THREE.WebGLRenderTarget(n, n, { type: half ? THREE.HalfFloatType : THREE.UnsignedByteType, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, anisotropy: 4 }); const m = fsq(frag, u); pass(m, t); m.dispose(); return t.texture; };
  U.tSea.value = tile(TILE_SEA, 512, { uSeed: { value: 3 } }); U.tNoi.value = tile(TILE_NOISE, 512, {});
  const lt = new THREE.DataTexture(lineData, LN, 1, THREE.RGBAFormat, THREE.HalfFloatType); lt.minFilter = lt.magFilter = THREE.LinearFilter; lt.needsUpdate = true; U.tLine.value = lt;
  const rt = (o = {}) => new THREE.WebGLRenderTarget(8, 8, { type, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, ...o });
  const main = rt({ depthBuffer: true, samples: 4 }), mips = [rt(), rt(), rt(), rt(), rt()];
  const own = { uRay: { value: 1 }, uRn: { value: 8 }, uSkyCl: { value: 1 }, uGlit: { value: 6 }, uMoon: { value: new THREE.Vector4(0, 0, .1, 0) } };
  const world = fsq(HEAD + WORLD, { ...U, ...own }, { depthTest: true, vertexShader: 'varying vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,.99999,1.);}' });
  const down = fsq(`varying vec2 vUv;uniform sampler2D t;uniform vec2 px;uniform float th;void main(){vec3 a=texture(t,vUv+px*vec2(1.,1.)).rgb+texture(t,vUv+px*vec2(-1.,1.)).rgb+texture(t,vUv+px*vec2(1.,-1.)).rgb+texture(t,vUv-px).rgb;a*=.25;if(th>0.){float l=max(a.r,max(a.g,a.b));a*=smoothstep(th,th*2.4,l);}gl_FragColor=vec4(min(a,vec3(30.)),1.);}`, { t: { value: null }, px: { value: new THREE.Vector2() }, th: { value: 0 } });
  const up = fsq(`varying vec2 vUv;uniform sampler2D t;uniform vec2 px;void main(){vec3 a=(texture(t,vUv+px*vec2(-1.,1.)).rgb+texture(t,vUv+px).rgb+texture(t,vUv+px*vec2(1.,-1.)).rgb+texture(t,vUv-px).rgb)*2.;a+=texture(t,vUv+px*vec2(2.,0.)).rgb+texture(t,vUv-px*vec2(2.,0.)).rgb+texture(t,vUv+px*vec2(0.,2.)).rgb+texture(t,vUv-px*vec2(0.,2.)).rgb;gl_FragColor=vec4(a/12.,1.);}`, { t: { value: null }, px: { value: new THREE.Vector2() } }, { transparent: true, blending: THREE.AdditiveBlending });
  const fin = fsq(HEAD + `varying vec2 vUv;uniform sampler2D a,b,tFog;uniform float uBloom,uFlash,uVig,uFog,uDim,uMask,uFoot,uTop;uniform vec3 uTint;
    vec3 curve(vec3 x){ return mix(x,.62+.38*(1.-exp(-(x-.62)/.38)),step(.62,x)); }
    void main(){ vec2 uv=vUv; vec3 c=texture(a,uv).rgb; vec3 g=texture(b,uv).rgb;
      if(uFog>0.){ vec4 f=texture(tFog,uv); f.r*=f.a; vec4 f2=texture(tFog,uv+vec2(.0014,-.0025)); f2.r*=f2.a; float k=f.r*uFog; float n=texture(tNoi,uv*vec2(7.1,4.)).w, m=texture(tNoi,uv*vec2(1.7,1.)).y; vec2 q=(uv-.5)*vec2(16./9.,1.); vec3 fg=mix(vec3(.50,.76,.70),vec3(.80,.93,.87),uv.y*.75+.25*m)*(.90+.10*smoothstep(.0,.5,n)); vec3 blur=g*1.2; float cover=k*(.86+.12*m); c=mix(c,mix(blur,fg,.84),cover); float edge=clamp((f.r-f2.r)*1.5,-1.,1.)*uFog; c+=edge*vec3(.20,.22,.21); }
      c+=g*uBloom; vec2 q=vUv-.5; c*=1.-uVig*smoothstep(.12,.62,dot(q,q)*1.35); c+=c*uFlash*5.+g*uFlash*.6+vec3(.55,.62,.58)*uFlash; c=mix(c,vec3(1.25,1.3,1.22),uFlash*uFlash); c*=(1.-uFoot*smoothstep(.20,.02,vUv.y))*(1.-uTop*smoothstep(.46,.66,vUv.y)*smoothstep(1.05,.30,vUv.x)); c*=uExpo*uTint; c*=1.-uDim; c=curve(max(c,0.)); c=mix(12.92*c,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c)); 
      if(uMask>0.){ vec2 q=(vUv*2.-1.)*vec2(16./9.,1.)/mix(2.2,1.,uMask); float nose=q.y<0.?1.+.115*exp(-pow(q.x/.24,2.)):1.; float r=pow(pow(abs(q.x)/1.735,3.9)+pow(abs(q.y*nose)/.965,3.9),1./3.9); float e=fwidth(r); float k=smoothstep(1.-e,1.+e,r); vec4 n=texture(tNoi,vUv*vec2(5.,3.)); vec3 rb=vec3(.045,.115,.125)*(.75+.5*n.y)*(1.+.8*exp(-pow((r-1.014)*90.,2.)))*(1.-.5*smoothstep(1.02,1.12,r)); c=mix(c*(1.-.35*smoothstep(.955,1.,r)),rb,k); }
      c+=(ign(gl_FragCoord.xy)-.5)*(1.6/255.); c+=(fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5453)-.5)*.012; gl_FragColor=vec4(c,1.); }`,
    { ...U, a: { value: null }, b: { value: null }, tFog: { value: null }, uBloom: { value: .3 }, uFlash: { value: 0 }, uVig: { value: .35 }, uFog: { value: 0 }, uMask: { value: 0 }, uFoot: { value: 0 }, uTop: { value: 0 }, uDim: { value: 0 }, uTint: { value: new THREE.Vector3(1, 1, 1) } });
  const cam = new THREE.PerspectiveCamera(60, 16 / 9, .05, 900), scene = new THREE.Scene(), sea = new THREE.Mesh(g, world); sea.frustumCulled = false; sea.renderOrder = 1000; scene.add(sea);
  const e = { gl, cam, scene, main, own, fin: fin.uniforms, half,
    resize(res) { gl.setPixelRatio(1); const w = Math.round(1280 * res), h = Math.round(720 * res); gl.setSize(w, h, false); main.setSize(w, h); mips.forEach((m, i) => m.setSize(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1)))); U.uPx.value.set(1 / w, 1 / h); e.h = h; },
    render() {
      gl.info.reset(); gl.setRenderTarget(main); gl.clear(true, true, true); gl.render(scene, cam);
      let src = main; mips.forEach((m, i) => { down.uniforms.t.value = src.texture; down.uniforms.px.value.set(.5 / src.width, .5 / src.height).multiplyScalar(i ? 1 : 1); down.uniforms.th.value = 0; pass(down, m); src = m; });
      for (let i = mips.length - 1; i > 0; i--) { up.uniforms.t.value = mips[i].texture; up.uniforms.px.value.set(.5 / mips[i].width, .5 / mips[i].height); pass(up, mips[i - 1]); }
      fin.uniforms.a.value = main.texture; fin.uniforms.b.value = mips[0].texture; pass(fin, null);
    } };
  return e;
}
/** the sun as it is seen from under water (bent), or on its real line (bend = 0: a low sun whose rays fan out below the line) */
export function setSun(x, y, z, bend = 1) { const s = U.uSun.value.set(x, y, z).normalize(), k = U.uCrit.value, w = U.uSunW.value.set(s.x * k, 0, s.z * k); w.y = Math.sqrt(1 - w.x * w.x - w.z * w.z); w.lerp(s, 1 - bend).normalize(); }
const eu = new THREE.Euler(0, 0, 0, 'YXZ');
/** c: {x,y,z,pitch,yaw,roll (degrees),fov,lens} */
export function setCamera(cam, c) {
  const k = Math.PI / 180; cam.position.set(c.x, c.y, c.z); cam.quaternion.setFromEuler(eu.set(c.pitch * k, c.yaw * k, c.roll * k, 'YXZ')); if (cam.fov !== c.fov) { cam.fov = c.fov; cam.updateProjectionMatrix(); } cam.updateMatrixWorld(true);
  const e = cam.matrixWorld.elements; U.uRt.value.set(e[0], e[1], e[2]); U.uUp.value.set(e[4], e[5], e[6]); U.uFw.value.set(-e[8], -e[9], -e[10]); U.uC.value.copy(cam.position); U.uTan.value = Math.tan(c.fov * k / 2); U.uLens.value = c.lens;
}
