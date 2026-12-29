// Big words made of light: a mask that the water forms and carries away, plus grains sampled from the same letters.
import * as THREE from 'three';
import { samplePoints } from './fx.js';
import { seeded } from './stage.js';
import { COMMON } from './glsl.js';
/** o: { lines:[..], size, x, y (left top of the first line, px), leading, spacing (em), align, n } ; n = 0: no grains. A word with a way of its own shows none either */
export function makeWord(o, shared) {
  const K = 1.75, pad = 46, c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }), size = o.size, lh = size * (o.leading || 1.16), font = `400 ${size * K}px Title`;
  g.font = font; if ('letterSpacing' in g) g.letterSpacing = (o.spacing ?? -.03) * size * K + 'px';
  const wd = o.lines.map(l => g.measureText(l).width / K), w = Math.ceil(Math.max(...wd)) + pad * 2, h = Math.ceil(lh * (o.lines.length - 1) + size * 1.2) + pad * 2;
  c.width = Math.ceil(w * K); c.height = Math.ceil(h * K); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#fff'; g.font = font; if ('letterSpacing' in g) g.letterSpacing = (o.spacing ?? -.03) * size * K + 'px'; g.textBaseline = 'alphabetic';
  const al = o.align || 'left'; o.lines.forEach((l, i) => g.fillText(l, (pad + (al === 'left' ? 0 : al === 'right' ? w - pad * 2 - wd[i] : (w - pad * 2 - wd[i]) / 2)) * K, (pad + size * .92 + i * lh) * K));
  const x0 = (al === 'left' ? o.x : al === 'right' ? o.x - (w - pad * 2) : o.x - (w - pad * 2) / 2) - pad, y0 = o.y - pad;
  if (o.paint) o.paint(g, c, K);
  const tex = new THREE.CanvasTexture(c); tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.anisotropy = 4;
  const u = { t: { value: tex }, uU: { value: 0 }, uOut: { value: 0 }, uDir: { value: new THREE.Vector2(0, -1) }, uBox: { value: new THREE.Vector4(x0, y0, w, h) }, uTint: { value: new THREE.Color(.62, .90, 1) }, uGain: { value: 1 }, uOff: { value: new THREE.Vector2() }, uLit: { value: 0 }, uHand: { value: new THREE.Vector4() }, uWay: { value: o.way || 0 }, uSeed: { value: o.x * .013 + o.y * .007 }, ...shared };
  const mat = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: `uniform vec4 uBox;uniform vec2 uOff;varying vec2 v,vP;void main(){v=uv;vP=uBox.xy+uOff+vec2(uv.x,1.-uv.y)*uBox.zw;gl_Position=vec4(vP.x/640.-1.,1.-vP.y/360.,0.,1.);}`,
    fragmentShader: o.frag ? COMMON + o.frag : COMMON + `uniform sampler2D t;uniform float uU,uOut,uT,uGain,uSeed,uLit,uWay;uniform vec2 uDir;uniform vec4 uBox;uniform vec3 uTint,uLampPx;varying vec2 v,vP;
    void main(){ vec2 q=vP*.0105+uSeed; float n=fbm(q*1.4+vec2(0.,uT*.03)); vec2 fl=vec2(fbm(q*1.1+4.1+uT*.05),fbm(q*1.1+9.3-uT*.04))-.5;
      float ord=(vP.x-uBox.x)/uBox.z*.55+n*.45; float a=clamp((uU*1.55-ord)/.55,0.,1.); a=a*a*(3.-2.*a);
      vec2 d=(fl*170.+uDir*150.*(.4+n))*(1.-a)*(1.-a); 
      if(uWay>1.5){ float cl=vn(vec2(vP.x*.011+uSeed*3.,uSeed)); a=clamp(uU*1.6-cl*.38-.22*(vP.x-uBox.x)/uBox.z,0.,1.); a=a*a*(3.-2.*a); d=vec2(sin(vP.y*.035+cl*3.+uT)*22.,uDir.y*130.)*(1.-a)*(1.-a); }
      else if(uWay>.5){ float rw=.5+.5*sin(vP.y*.075+uSeed*9.); d=vec2((uDir.x>=0.?1.:-1.)*(60.+150.*rw)+fl.x*40.,fl.y*18.)*(1.-a)*(1.-a); }
      vec2 uv=v+vec2(d.x,d.y)/uBox.zw; float m=texture2D(t,uv).r; float bl=(1.-a)*3.5; float s=texture2D(t,uv,bl).r;
      m=mix(s*.7,m,smoothstep(.25,.95,a))*smoothstep(0.,.45,a);
      float gr=h21(floor(vP*1.0)),tw=smoothstep(.97,1.,fract(gr*7.3+uT*(.05+.05*gr)));
      float body=.70+.30*fbm(vP*.022+vec2(0.,-uT*.10)); float r=length(vP-uLampPx.xy);
      vec3 c=mix(uTint,vec3(1.),.30)*(.30+.72*body)+vec3(.30,.02,-.30)*uLampPx.z*(1./(1.+r*r*.000022)); float hal=texture2D(t,uv,4.5).r; c+=vec3(.3,.9,1.)*tw*step(.75,gr)*.9;
      if(uLit>0.){ float e=texture2D(t,uv+normalize(vP-uLampPx.xy+.01)*vec2(-1.,1.)*5./uBox.zw).r; float rim=clamp(m-e,0.,1.); c=vec3(1.,.62,.28)*uLampPx.z*(.10/(1.+r*r*.00006)+rim*1.6/(1.+r*r*.00003))*(.6+.8*fbm(vP*.05)); }
      if(uLit>.5){gl_FragColor=vec4(c*m*uGain,0.);return;} gl_FragColor=vec4(c*m*uGain+uTint*vec3(.10,.30,.42)*hal*a*a*(1.-m)*uGain*.45,m*.94*min(1.,uGain)); }` });
  if (o.vert) mat.vertexShader = o.vert;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); mesh.frustumCulled = false;
  const all = (mesh, pts) => ({ mesh, pts, u, o, box: [x0 + pad, y0 + pad, w - pad * 2, h - pad * 2], set(v, dir) { const on = v > 0; mesh.visible = on; if (pts) pts.visible = on && v < 1; u.uU.value = v; if (dir) u.uDir.value.set(dir[0], dir[1]); } });
  // the grains
  const n = o.way ? 0 : o.n ?? 7000; if (!n) return all(mesh, null); const sp = samplePoints(c, n, seeded(7 + o.size)), a = new Float32Array(n * 3), R = seeded(3), r4 = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { a[i * 3] = x0 + (sp[i * 3] * .5 + .5) * w; a[i * 3 + 1] = y0 + (.5 - sp[i * 3 + 1] * .5) * h; a[i * 3 + 2] = (a[i * 3] - x0) / w; for (let k = 0; k < 4; k++) r4[i * 4 + k] = R(); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(a, 3)); geo.setAttribute('aR', new THREE.BufferAttribute(r4, 4));
  const pm = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: COMMON + `attribute vec4 aR;uniform float uU,uOut,uT,uPx1;uniform vec2 uDir;varying vec3 vC;
    void main(){ float a=clamp((uU*1.6-position.z*.5-aR.x*.35)/.75,0.,1.); float e=1.-pow(1.-a,3.); float k=1.-e; vec2 p=position.xy; vec3 s=swirl(vec3(p*.012,aR.y*3.),uT*.6+aR.z*2.);
      p+=(-uDir*(260.+520.*aR.w)+s.xy*(120.+160.*aR.y))*k*k+s.yz*30.*k; float b=smoothstep(0.,.25,a)*(1.-smoothstep(.80,1.,a)); 
      vC=mix(vec3(.12,.78,1.),vec3(1.,.72,.38),step(.90,aR.w))*b*(.09+.95*aR.z*aR.z*aR.z); gl_Position=vec4(p.x/640.-1.,1.-p.y/360.,0.,1.); gl_PointSize=(1.8+3.4*aR.z*aR.z)*uPx1; if(b<=0.)gl_Position=vec4(2.,2.,2.,1.); }`,
    fragmentShader: `varying vec3 vC;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;gl_FragColor=vec4(vC*(1.-r)*(1.-r)*1.3,1.);}` });
  const pts = new THREE.Points(geo, pm); pts.frustumCulled = false;
  return all(mesh, pts);
}
