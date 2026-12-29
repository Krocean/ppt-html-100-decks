// The few solid things on the plate: a strip of tape, an iron pipe, pressed blocks of sand, a stage light.
import * as THREE from 'three';
import { U, PAL, plane } from './world.js';
import { COMMON } from './glsl.js';
import { PX } from './targets.js';
const lin = h => new THREE.Color(h), L = 'uniform vec3 uL,uKey,uAmb,uLP,uCam;uniform vec4 uPool;', col = h => { const c = lin(h); return `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`; };
const POOL = 'float pool=exp(-dot(vP.xz-uPool.xy,vP.xz-uPool.xy)/(uPool.z*uPool.z))*uPool.w;vec3 V=normalize(uCam-vP),Ld=normalize(uLP-vP*.35);';
export function tape() {
  const own = { uRoll: { value: 1 }, uOp: { value: 1 }, uZ: { value: -.25 } }, g = plane(22, 1.5, 900, 6);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...U, ...own }, vertexShader: COMMON + `uniform float uRoll,uZ;varying vec3 vP,vNn;varying vec2 vS;varying float vC;
    void main(){float s=position.x,v=position.y;vec3 p,n;float R0=.5;if(s<uRoll){p=vec3(s,.012+.02*vn(vec2(s*.8,3.))+.035*sm(.0,1.2,s-uRoll+1.2)*0.,v+uZ+.05*sin(s*.5));n=vec3(0,1,0);vC=0.;}else{float th=(s-uRoll)/R0*1.35;float r=max(R0-.0105*th,.12);p=vec3(uRoll+r*sin(th),R0-r*cos(th)+.012,v+uZ+.05*sin(uRoll*.5)+.012*sin(th*3.));n=normalize(vec3(-sin(th),cos(th),0.));vC=1.;}
    vP=p;vNn=n;vS=vec2(s,v);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader: COMMON + L + `uniform float uRoll,uZ,uOp;varying vec3 vP,vNn;varying vec2 vS;varying float vC;void main(){${POOL}vec3 n=normalize(vNn);if(dot(n,V)<0.)n=-n;n=normalize(n+vec3((vn(vec2(vS.x*1.3,vS.y*.7))-.5)*.16,0.,(vn(vec2(vS.x*.5,vS.y*2.))-.5)*.10));
      vec3 H=normalize(Ld+V);float df=max(dot(n,Ld),0.),sp=pow(max(dot(n,H),0.),46.)*1.4+pow(max(dot(n,H),0.),7.)*.16;float fr=pow(1.-max(dot(n,V),0.),3.);
      vec3 c=${col('#4D2E1F')}*(uKey*df*.42*(.2+pool)+uAmb*.7)+uKey*vec3(.95,.74,.6)*sp*.55*(.2+pool)+uKey*fr*.04;float e=abs(vS.y);c*=1.-.5*sm(.70,.75,e);c+=uKey*.10*sm(.735,.75,e);c*=.92+.16*vn(vec2(vS.x*.4,vS.y*60.));
      if(vC<.5)c*=.55+.45*sm(.0,.9,uRoll-vS.x);gl_FragColor=vec4(c*uOp,1.);}` }));
  m.frustumCulled = false; m.own = own; return m;
}
export function pipe() {
  const G = new THREE.Group(); G.own = { uOp: { value: 1 } };
  for (const s of [-1, 1]) {
    const g = new THREE.CylinderGeometry(.38, .38, 4.2, 40, 1, true, 0, PI2()), sh = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...U, ...G.own }, vertexShader: 'varying vec3 vP,vN2,vO;void main(){vO=position;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN2=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader: COMMON + L + `varying vec3 vP,vN2,vO;uniform float uOp;void main(){${POOL}vec3 n=normalize(vN2);bool back=dot(n,V)<0.;if(back)n=-n;float r=vn(vec2(vO.y*26.,atan(vO.x,vO.z)*9.));n=normalize(n+vec3(0.,(r-.5)*.14,0.));vec3 rf=reflect(-V,n);
        float w1=pow(max(dot(rf,Ld),0.),16.),w2=sm(.55,.95,dot(rf,normalize(vec3(-.2,.75,.65))))*.18,w3=sm(.2,.9,rf.y)*.05;float rim=sm(1.96,2.06,abs(vO.y));float ring=sm(.05,.0,abs(abs(vO.y)-1.86)-.05);
        vec3 c=vec3(.040,.037,.042)*(uKey*max(dot(n,Ld),0.)*(.4+pool)+uAmb)+uKey*vec3(.62,.58,.57)*(w1*1.5+w2+w3)*(.25+pool)*(.75+.5*r);c*=1.+.9*ring+rim*2.;if(back)c*=.18;gl_FragColor=vec4(c*uOp,1.);}` });
    const m = new THREE.Mesh(g, sh); m.frustumCulled = false; const h = new THREE.Group(); m.rotation.set(0, 0, PI2() / 2); m.userData.s = s; h.add(m); h.userData.s = s; if (s < 0) h.rotation.x = Math.PI; G.add(h); m.rotation.order = 'XYZ';
  }
  G.pose = b => { G.visible = b < 1; G.children.forEach(h => { const s = h.userData.s; h.position.set(2.45 + b * 1.8 * s, .30 + 4.6 * b * (1.35 - b), s * 8.6 * b); h.rotation.set((s < 0 ? Math.PI : 0) + s * b * 3.4 + Math.PI / 2, b * 1.1 * s, 0); }); };
  return G;
}
function PI2() { return Math.PI; }
export function blocks() {
  const g = new THREE.BoxGeometry(.95, .2, .95), list = []; [1, 10, 20].forEach((n, c) => { for (let j = 0; j < n; j++) list.push([c, j]); });
  const m = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ uniforms: { ...U }, vertexShader: 'varying vec3 vP,vN2;void main(){vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);vP=w.xyz;vN2=normal;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: COMMON + L + `varying vec3 vP,vN2;void main(){${POOL}vec3 q=vP*58.;vec2 f=abs(vN2.z)>.5?q.xy:abs(vN2.x)>.5?q.zy:q.xz;vec2 a=h22(floor(f)),b=h22(floor(f*2.1+7.));vec3 n=normalize(vN2+(vec3(a,b.x)-.5)*.8);vec3 Lk=normalize(mix(uL,normalize(uLP-vP),.6));
      float ly=fract(vP.y/.25);float ao=sm(.0,.22,ly)*sm(1.0,.80,ly)*.55+.45;float df=max(dot(n,Lk),0.);vec3 c=${col(PAL[0])}*(uKey*df*1.25*(.25+pool)+uAmb*(.5+.3*n.y))*(.62+.5*a.x)*ao;c+=${col(PAL[0])}*uKey*.05*exp(-vP.y*1.5);gl_FragColor=vec4(c,1.);}` }), list.length);
  m.frustumCulled = false; m.list = list; const M = new THREE.Matrix4();
  m.build = f => { let on = false; list.forEach(([c, j], i) => { const k = f(c, j); if (k > .001) on = true; M.makeScale(k, Math.max(k, .001), k); M.setPosition(PX[c], (j + .5) * .25 * (k < 1 ? k : 1) + (k < 1 ? j * .25 * (1 - k) : 0), 0); if (k <= .001) M.makeScale(0, 0, 0); m.setMatrixAt(i, M); }); m.instanceMatrix.needsUpdate = true; m.visible = on; };
  return m;
}
export function beam() {
  const own = { uOp: { value: 0 } }, m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ uniforms: { ...U, ...own }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: COMMON + `uniform float uOp;varying vec2 vU;void main(){float y=1.-vU.y,w=mix(.03,.46,y),x=abs(vU.x-.5)/w;float a=exp(-x*x*2.6)*mix(1.,.16,pow(y,.6))*sm(0.,.1,y)*sm(1.,.72,y);a*=.75+.5*vn(vec2(vU.x*5.+uTime*.05,vU.y*4.-uTime*.08));gl_FragColor=vec4(vec3(1.,.74,.46)*a*uOp,1.);}` }));
  m.frustumCulled = false; m.renderOrder = 7; m.own = own; return m;
}
