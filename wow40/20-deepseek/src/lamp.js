// The lamp: a diver's lantern on a cord. One unit tall. aK: 0 brass, 1 glass, 2 filament, 3 shutter
import * as THREE from 'three';
import { COMMON } from './glsl.js';
export function makeLamp(shared) {
  const P = [], No = [], K = [], I = []; const add = (geo, k, m) => { if (m) geo.applyMatrix4(m); const b = P.length / 3, p = geo.attributes.position, n = geo.attributes.normal; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); No.push(n.getX(i), n.getY(i), n.getZ(i)); K.push(k); } const ix = geo.index; for (let i = 0; i < ix.count; i++) I.push(b + ix.getX(i)); };
  const lathe = (pts, k, seg = 48) => add(new THREE.LatheGeometry(pts.map(q => new THREE.Vector2(q[0], q[1])), seg), k);
  const T = (x, y, z, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1));
  lathe([[.001, -.5], [.17, -.5], [.20, -.485], [.205, -.46], [.19, -.44], [.185, -.42], [.215, -.41], [.225, -.385], [.215, -.36], [.19, -.35], [.16, -.345], [.12, -.33], [.05, -.32], [.001, -.318]], 0);
  lathe([[.001, .215], [.10, .215], [.17, .215], [.215, .225], [.23, .245], [.225, .27], [.205, .285], [.20, .30], [.19, .335], [.155, .375], [.11, .405], [.075, .42], [.07, .435], [.055, .45], [.001, .455]], 0);
  lathe([[.150, -.345], [.172, -.31], [.184, -.22], [.188, -.07], [.184, .08], [.172, .17], [.150, .215]], 1, 56);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + .26; add(new THREE.CylinderGeometry(.0085, .0085, .60, 8, 1), 0, T(Math.cos(a) * .212, -.067, Math.sin(a) * .212)); }
  for (const y of [-.19, .06]) add(new THREE.TorusGeometry(.213, .0075, 8, 56), 0, T(0, y, 0, Math.PI / 2));
  add(new THREE.TorusGeometry(.055, .011, 10, 32), 0, T(0, .50, 0));
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; add(new THREE.SphereGeometry(.0105, 8, 6), 0, T(Math.cos(a) * .222, .258, Math.sin(a) * .222)); }
  add(new THREE.CapsuleGeometry(.030, .16, 6, 14), 2, T(0, -.07, 0));
  { const c = new THREE.CylinderGeometry(.232, .232, .52, 48, 6, true, -Math.PI * .56, Math.PI * 1.12); add(c, 3, T(0, -.067, 0)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(No, 3)); g.setAttribute('aK', new THREE.Float32BufferAttribute(K, 1)); g.setIndex(I);
  const u = { uL: { value: new THREE.Matrix4() }, uPower: { value: 1 }, uLid: { value: 1 }, uGold: { value: 1 }, uCl: { value: 0 }, ...shared };
  const vs = `attribute float aK;uniform mat4 uL;uniform float uLid;varying vec3 vN,vP,vO;varying float vK;void main(){vK=aK;vO=position;vec3 p=position,n=normal;if(aK>2.5){float a=uLid*3.0+.15,c=cos(a),s=sin(a);p.xz=mat2(c,-s,s,c)*p.xz;n.xz=mat2(c,-s,s,c)*n.xz;}vN=mat3(uL)*n;vec4 w=uL*vec4(p,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
  const fs = COMMON + `uniform float uPower,uT,uGold,uCl;varying vec3 vN,vP,vO;varying float vK;
  void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vP);if(dot(n,v)<0.)n=-n;float f=pow(1.-max(0.,dot(n,v)),4.);vec3 r=reflect(-v,n);vec3 c;
    if(vK<.5||vK>2.5){ float sc=vn(vO.xy*vec2(40.,240.))*.6+vn(vO.zy*90.)*.4; vec3 bra=mix(vec3(.55,.30,.11),vec3(.80,.52,.24),sc); float pat=smoothstep(.55,.8,vn(vO.xz*13.+vO.y*9.)); bra=mix(bra,vec3(.10,.24,.22),pat*.55);
      vec3 q=vec3(0.,-.07,0.)-vO; float d=length(q); float in1=vK>2.5?(gl_FrontFacing?0.:.8):max(0.,dot(normalize(vN),normalize(vec3(-vO.x,q.y,-vO.z)))); float lit=(.16+in1)*.05/(d*d+.01)*mix(1.,.42,uCl);
      float env=smoothstep(-.1,1.,r.y)*.10+.5*smoothstep(.86,.97,r.y)*sc+.25*smoothstep(.02,.0,abs(r.y-.12));
      c=bra*(lit*vec3(1.,.66,.32)*1.7*uPower+env*vec3(.10,.42,.60)*.9)+vec3(.05,.35,.5)*f*.35; c+=vec3(1.,.68,.34)*pow(max(0.,1.-abs(r.y+.25)*2.6),6.)*.10*uPower; gl_FragColor=vec4(c*uGold,1.); }
    else if(vK<1.5){ float s=pow(max(0.,1.-abs(dot(n,v))),2.2); float sc=smoothstep(.7,.95,vn(vec2(atan(vO.z,vO.x)*26.,vO.y*7.)));c=vec3(1.,.66,.32)*(.045+.42*s+.07*sc)*uPower+vec3(.1,.5,.65)*smoothstep(.90,.99,abs(sin(atan(r.z,r.x)*1.+.6)))*.12*smoothstep(.3,-.3,vO.y);gl_FragColor=vec4(c,.10); }
    else { c=vec3(1.,.70,.36)*(5.+7.*pow(max(0.,dot(n,v)),2.))*uPower;gl_FragColor=vec4(c,1.); } }`;
  const solid = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, vertexShader: vs, fragmentShader: fs.replace('vec3 c;', 'vec3 c;if(vK>.5&&vK<1.5)discard;'), side: THREE.DoubleSide }));
  const glass = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, vertexShader: vs, fragmentShader: fs.replace('vec3 c;', 'vec3 c;if(vK<.5||vK>1.5)discard;'), side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  solid.frustumCulled = glass.frustumCulled = false; solid.renderOrder = 1; glass.renderOrder = 6;
  // glow and cord
  const gu = { uPos: { value: new THREE.Vector3() }, uSize: { value: 1 }, uPower: u.uPower, uRes: { value: new THREE.Vector2(1280, 720) }, uS: { value: 1 }, uDim: { value: 1 }, ...shared };
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: gu, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
    vertexShader: `uniform vec3 uPos;uniform float uSize;varying vec2 v;void main(){v=position.xy;vec4 p=viewMatrix*vec4(uPos,1.);p.xy+=position.xy*uSize;gl_Position=projectionMatrix*p;}`,
    fragmentShader: `varying vec2 v;uniform float uPower,uT,uDim;void main(){float r=length(v);if(r>1.)discard;float e=1.-r;float a=atan(v.y,v.x);float g=(.9*exp(-r*r*140.)+.16*exp(-r*11.)+.035*e*e)*uDim;g+=.05*exp(-abs(v.x)*60.)*exp(-abs(v.y)*5.)*e;gl_FragColor=vec4(vec3(1.,.66,.33)*g*uPower*e,1.);}` }));
  const cp = [], ci = []; for (let i = 0; i <= 60; i++) { cp.push(-1, i / 60, 0, 1, i / 60, 0); if (i < 60) { const a = i * 2; ci.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } } const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute(cp, 3)); cg.setIndex(ci);
  const cord = new THREE.Mesh(cg, new THREE.ShaderMaterial({ uniforms: gu, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `uniform vec3 uPos;uniform float uS,uT,uPx;varying float vA;varying float vX;void main(){float k=position.y*position.y;float h=.55*uS+k*70.;vec3 w=uPos+vec3(sin(k*3.+uT*.35)*k*1.2,h,cos(k*2.4+uT*.27)*k*1.);vec4 p=viewMatrix*vec4(w,1.);float hw=.008*uS;float mn=.62*-p.z/uPx;vA=(hw<mn?max(.35,hw/mn):.22)*(.05+.95/(1.+(h-.55*uS)*(h-.55*uS)/(uS*uS*5.)));vX=position.x;p.x+=position.x*max(hw,mn);gl_Position=projectionMatrix*p;if(p.z>-.05)gl_Position=vec4(2.,2.,2.,1.);}`,
    fragmentShader: `uniform float uPower;varying float vA,vX;void main(){gl_FragColor=vec4(vec3(1.,.68,.38)*vA*uPower*.75*(1.-.5*vX*vX),1.);}` }));
  glow.frustumCulled = cord.frustumCulled = false; glow.renderOrder = 7; cord.renderOrder = 5;
  const group = new THREE.Group(); group.add(solid, glass, glow, cord); const q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3();
  return { group, u, gu, glow, cord, solid, set(pos, s, power, tilt = 0, tz = 0, yaw = 0, lid = 1, cl = 0) { gu.uDim.value = 1 - .62 * cl; u.uCl.value = cl; u.uLid.value = lid; gu.uPos.value.copy(pos); gu.uS.value = s; u.uPower.value = power; e.set(tilt, yaw, tz, 'ZXY'); q.setFromEuler(e); sc.set(s, s, s); u.uL.value.compose(pos, q, sc); } };
}
