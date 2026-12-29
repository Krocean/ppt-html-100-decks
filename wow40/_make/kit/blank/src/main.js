import * as THREE from 'three';
import { createStage, sceneBlocks, split, span, smoother, expoOut, mix } from './stage.js';
const $ = s => document.querySelector(s);
let gl, scene, cam, mat, show, heads = [];
createStage({
  slug: 'blank', total: 3, intro: 4, enter: { default: 1.8 },
  init(S) {
    gl = new THREE.WebGLRenderer({ canvas: $('#gl'), antialias: false, powerPreference: 'high-performance' });
    scene = new THREE.Scene(); cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    mat = new THREE.ShaderMaterial({ uniforms: { t: { value: 0 }, k: { value: 1 }, o: { value: 1 }, a: { value: new THREE.Vector2(16, 9) } },
      vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `varying vec2 v;uniform float t,k,o;void main(){vec2 p=(v-.5)*vec2(16.,9.);float d=0.;for(int i=0;i<5;i++){float f=float(i);d+=.09/length(p-vec2(sin(t*.3+f*1.7+k)*5.,cos(t*.4+f*2.3)*2.6));}vec3 c=mix(vec3(.02,.02,.04),mix(vec3(1.,.35,.1),vec3(.1,.7,.9),k-1.),clamp(d,0.,1.));gl_FragColor=vec4(c*o,1.);}` });
    scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));
    show = sceneBlocks($('#stage')); heads = [...document.querySelectorAll('section')].map(s => [...s.children].flatMap(h => split(h)));
  },
  resize(S) { if (gl) { gl.setPixelRatio(S.res); gl.setSize(1280, 720, false); } },
  draw(S) {
    show(S);
    const k = S.from ? mix(S.from, S.scene, smoother(S.p)) : S.scene;
    mat.uniforms.t.value = S.time; mat.uniforms.k.value = k; mat.uniforms.o.value = S.intro ? smoother(span(S.t, 0, 2)) : 1;
    heads.forEach((cs, i) => { const n = i + 1; cs.forEach((c, j) => { let u = 0; if (n === S.scene) u = S.intro ? expoOut(span(S.t, 1 + j * .08, 2.6 + j * .08)) : S.from ? expoOut(span(S.t, .7 + j * .05, 1.5 + j * .05)) : 1; else if (n === S.from) u = 1 - smoother(span(S.t, 0, .5)); c.style.opacity = u; c.style.transform = `translateY(${((1 - u) * 40).toFixed(2)}px)`; }); });
    gl.render(scene, cam);
  }
});
