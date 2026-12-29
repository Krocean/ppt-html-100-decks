/* extra.js : what is not a die. Fire (scene 3) and the wires (scene 7). */
import * as THREE from 'three';
import { COMMON } from './world.js';
import { GLSL } from './fx.js';
import { seeded } from './stage.js';
const NOISE = GLSL.hash + `float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash2(i),hash2(i+vec2(1,0)),f.x),mix(hash2(i+vec2(0,1)),hash2(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.7;a*=.5;}return s;}`;
export function makeFire(time) {
  const u = { time, a: { value: 0 }, big: { value: 1 }, small: { value: new THREE.Vector4(1, 0, 0, 0) }, wind: { value: 0 }, dim: { value: 1 }, cold: { value: 1 } };
  const vs = 'varying vec3 w;uniform float flip;void main(){w=position;vec3 p=position;if(flip>.5)p.y=-p.y;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}';
  const red = `varying vec3 w;uniform float time,a,big,wind,dim;${COMMON}${NOISE}
  void main(){vec2 p=w.xy-vec2(-7.6,0.);float H=6.+big*4.4,W=(6.6+big*.35)*mix(.62,1.,smoothstep(0.,.8,p.y));float y=p.y/H;p.x-=wind*y*y*4.;
    float t=time*1.05;vec2 q=vec2(p.x*.21,p.y*.17-t*.95);float n=fb(q);vec2 q2=vec2(p.x*.42+n*2.2,p.y*.30-t*1.7);float m=fb(q2);float f3=fb(vec2(p.x*1.05-m*2.4,p.y*.66-t*2.9));
    float body=1.-abs(p.x+(n-.5)*5.*y)/(W*mix(1.,.34,clamp(y,0.,1.)));
    float f=body*1.05+(n*.75+m*.85+f3*.42-1.02)*(.55+y*1.1)-y*1.02+.18;f=clamp(f,0.,1.25)*smoothstep(-.02,.5,p.y+n*.35-.1);
    float fil=pow(1.-abs(m*2.-1.),5.)*.55+.55;
    vec3 c=RO*vec3(.85,.42,.36)*smoothstep(0.,.62,f)*1.05;c+=AM*vec3(1.1,.72,.5)*pow(clamp(f-.22,0.,1.),1.5)*2.5;c+=vec3(1.,.82,.52)*pow(clamp(f-.62,0.,1.),2.)*3.2;
    c+=VI*.07*smoothstep(0.,.22,f)*smoothstep(.62,.16,f);
    c*=fil;
    // sparks that leave the tips
    for(int i=0;i<2;i++){float k=float(i),s=.85+k*.5;vec2 g=vec2(p.x*s+sin(p.y*.8+k*3.)*.35,p.y*s-t*(2.6+k));vec2 id=floor(g);float h=hash2(id+k*17.);vec2 e=fract(g)-vec2(.25+.5*fract(h*7.),.25+.5*fract(h*13.));float in1=smoothstep(1.,.35,abs(p.x)/(W*.8))*smoothstep(.12,.4,y)*smoothstep(1.35,.6,y);c+=AM*vec3(1.2,.75,.45)*step(.80,h)*exp(-dot(e,e)*vec2(420.,0.).x)*in1*(1.4+sin(t*9.+h*40.)*.5);}
    gl_FragColor=vec4(c*a*dim,1.);}`;
  const blue = `varying vec3 w;uniform float time,cold,wind,dim;uniform vec4 small;${COMMON}${NOISE}
  float fl(vec2 p,float k,float s){float t=time+s*7.;p.x-=(sin(t*1.9)*.05+wind*.35)*p.y*p.y*.5;float h=1.9*(.94+.06*sin(t*3.1));float y=p.y/h;float wd=.40*sqrt(clamp(y+.04,0.,1.))*pow(clamp(1.-y,0.,1.),.62)*2.;return k*(1.-smoothstep(wd*.2,wd+.04,abs(p.x)))*step(0.,p.y)*step(y,1.);}
  void main(){vec2 p=w.xy-vec2(0.,.92);float x[4];x[0]=9.4;x[1]=12.;x[2]=6.8;x[3]=14.6;vec3 c=vec3(0.);for(int i=0;i<4;i++){float k=i==0?small.x:i==1?small.y:i==2?small.z:small.w;vec2 q=p-vec2(x[i],0.);float f=fl(q,k,float(i)),g=fl(q*vec2(1.9,1.65),k,float(i));
    c+=(vec3(.05,.42,1.)*f*f*1.3+TE*pow(f,4.)*.5)*(1.-g*.55)+vec3(.55,.9,1.)*g*g*1.1+VI*.5*smoothstep(0.,.3,f)*smoothstep(.6,.2,f);}gl_FragColor=vec4(c*cold*dim,1.);}`;
  const g1 = new THREE.PlaneGeometry(34, 30); g1.translate(-7.6, 15, -2.4); const g2 = new THREE.PlaneGeometry(13, 4); g2.translate(10.6, 2.9, .2);
  const mk = (g, f, flip) => { const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { ...u, flip: { value: flip }, dim: { value: flip ? .16 : 1 } }, vertexShader: vs, fragmentShader: f, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); m.frustumCulled = false; m.renderOrder = flip ? 1 : 3; return m; };
  const grp = new THREE.Group(); grp.add(mk(g1, red, 0), mk(g2, blue, 0), mk(g1, red, 1), mk(g2, blue, 1)); return { grp, u };
}
export function makeWires(time, W) {
  const rnd = seeded(22), pos = [], at = [], id = [], tri = [];
  // a wire: straight out of the chip, 45 degrees to its lane, straight to the meeting point
  const wire = (pts, U0, U1, r, wd, side) => { let L = 0; const l = [0]; for (let i = 1; i < pts.length; i++) l.push(L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const b = pos.length / 3; pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], c = pts[Math.min(pts.length - 1, i + 1)]; let d1 = [p[0] - a[0], p[1] - a[1]], d2 = [c[0] - p[0], c[1] - p[1]]; if (i === 0) d1 = d2; if (i === pts.length - 1) d2 = d1; const n1 = Math.hypot(...d1) || 1, n2 = Math.hypot(...d2) || 1, m = [d1[0] / n1 + d2[0] / n2, d1[1] / n1 + d2[1] / n2], ml = Math.hypot(...m) || 1, nx = -m[1] / ml, nz = m[0] / ml, k = 1 / Math.max(.6, (nx * -d2[1] + nz * d2[0]) / n2);
      for (const s of [-1, 1]) { pos.push(p[0] + nx * wd * s * k, .14, p[1] + nz * wd * s * k); at.push(U0 + (U1 - U0) * l[i] / L, s, l[i] / L, L); id.push(r, side); } if (i) { const q = b + i * 2; tri.push(q - 2, q - 1, q, q - 1, q + 1, q); } }); };
  const K = 34; for (let k = 0; k < K; k++) { const v = (k + .5) / K * 2 - 1, lane = v * 6.5, r = rnd(), meet = (rnd() - .5) * 5.4, w = rnd() < .16 ? .10 : .055;
    for (const s of [-1, 1]) { const z0 = v * 5.2, out = 12.5, bend = 11.6 - Math.abs(v) * 1.2 - (Math.abs(lane - z0)) - rnd() * .4; wire([[s * out, z0], [s * (bend + Math.abs(lane - z0)), z0], [s * bend, lane], [meet, lane]], s < 0 ? 0 : 1, .5, r, w, s); } }
  for (const s of [-1, 1]) for (let k = 0; k < 11; k++) { const v = (k + .5) / 11 * 2 - 1, r = rnd(); wire([[s * (19 + v * 5.6), -6.5], [s * (19 + v * 5.6), -7.4 - k % 3], [s * (19 + v * 5.6 + 3), -10.4 - k % 3], [s * (19 + v * 5.6 + 3), -18]], s < 0 ? -.2 : 1.2, s < 0 ? -.8 : 1.8, r, .05, s * 2); wire([[s * (19 + v * 5.6), 6.5], [s * (19 + v * 5.6), 7.4 + k % 3], [s * (19 + v * 5.6 + 3), 10.4 + k % 3], [s * (19 + v * 5.6 + 3), 18]], s < 0 ? -.2 : 1.2, s < 0 ? -.8 : 1.8, r, .05, s * 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('at', new THREE.Float32BufferAttribute(at, 4)); g.setAttribute('id', new THREE.Float32BufferAttribute(id, 2)); g.setIndex(tri);
  const u = { time, g: { value: 0 }, a: { value: 1 }, link: { value: 1 }, y: { value: 0 }, Q: W.Q, Qa: W.Qa, vp: W.vp };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'attribute vec4 at;attribute vec2 id;varying vec4 t;varying vec2 d;varying vec2 w;uniform float y;void main(){t=at;d=id;w=position.xz;gl_Position=projectionMatrix*viewMatrix*vec4(position+vec3(0.,y,0.),1.);}',
    fragmentShader: `varying vec4 t;varying vec2 d,w;uniform float time,g,a,link;uniform vec4 Q[4],Qa;uniform vec2 vp;${COMMON}
    void main(){float s=t.z,U=t.x,mid=step(abs(d.y),1.5);float gr=mix(clamp(g*1.4,0.,1.),g,mid);if(s>gr)discard;
      float e=1.-abs(t.y);e=smoothstep(0.,.55,e);vec3 own=d.y<0.?VG:AM;float k=smoothstep(.36,.64,U);vec3 base=mix(own,mix(VG,AM,k),link*mid);
      vec3 c=base*(.13+.05*link);
      float p1=fract(U*1.3-time*.24+d.x),p2=fract(-U*1.3-time*.24+d.x*3.7);float l1=exp(-(1.-p1)*16.),l2=exp(-(1.-p2)*16.);
      float w1=mix(step(d.y,0.),1.,link*mid),w2=mix(step(0.,d.y),1.,link*mid);c+=VG*l1*w1*2.2+AM*l2*w2*1.5;
      float hd=exp(-(gr-s)*t.w*1.4);c+=mix(vec3(1.),own,.35)*hd*mid*(1.8*(1.-link)+.0);
      float md=exp(-abs(U-.5)*t.w*2.6)*link*mid;c+=vec3(1.,.95,.88)*md*(.8+.5*sin(time*2.+d.x*30.));
      vec2 f=gl_FragCoord.xy/vp*vec2(1280.,720.);f.y=720.-f.y;for(int i=0;i<4;i++)c*=1.-(1.-smoothstep(0.,46.,bx(f-Q[i].xy,Q[i].zw)))*Qa[i];
      gl_FragColor=vec4(c*e*a,1.);}` }));
  m.frustumCulled = false; m.renderOrder = 4; return { m, u };
}

/** the light that hangs over the ring */
export function makeLamp() {
  const g = new THREE.ConeGeometry(1, 1, 64, 1, true); g.translate(0, -.5, 0); const u = { a: { value: 0 }, lp: { value: new THREE.Vector3() }, by: { value: 0 } };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying float k;varying vec3 n,w;uniform vec3 lp;void main(){k=-position.y;n=vec3(sin(uv.x*6.28318),0.,cos(uv.x*6.28318));vec3 p=mix(lp,vec3(position.x*7.4/max(k,.001),0.,position.z*7.4/max(k,.001)),k);w=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
    fragmentShader: 'varying float k;varying vec3 n,w;uniform float a;void main(){vec3 v=normalize(cameraPosition-w);v.y=0.;float f=pow(abs(dot(normalize(n+vec3(1e-4)),normalize(v))),1.6);gl_FragColor=vec4(vec3(1.,.93,.80)*f*a*(.028*(1.-k)*(1.-k)+.35*exp(-k*26.)),1.);}' })); m.frustumCulled = false; m.renderOrder = 5;
  const b = new THREE.Mesh(new THREE.SphereGeometry(.34, 24, 12), new THREE.ShaderMaterial({ uniforms: u, vertexShader: 'uniform vec3 lp;void main(){gl_Position=projectionMatrix*viewMatrix*vec4(position*vec3(1.,.5,1.)+lp,1.);}', fragmentShader: 'uniform float a;void main(){gl_FragColor=vec4(vec3(6.,5.5,4.6)*a,1.);}' })); b.frustumCulled = false;
  const grp = new THREE.Group(); grp.add(m, b); return { grp, u };
}
