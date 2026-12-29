/* wall.js : the opening. A ribbed steel wall across the road, "13년" cut out of it, two glass tubes round every letter. */
import * as THREE from 'three';
import { mat } from './base.js';
import { windowWall, FRAG_TUBE, neon } from './neon.js';
import { Solid } from './props.js';
export const S9 = 7046;
import { sdf } from './fx.js';
export function buildWall(scene) {
  const D = .9, start = [.0, .72, 1.02], dur = [.55, .62, .5];
  const w = windowWall({ lines: [{ g: ['1w', '3w'], size: 20.5, x: -18.6, y: 2.2 }, { g: ['년w'], size: 18.2, x: 3.6, y: 2.6 }], w: 70, h: 46, thick: D, r: .0068, start, dur, key: 'w', turn: [.35, .1, .6] });
  const letters = [0, 1, 2], X0 = -24, X1 = 24, Y0 = -2, Y1 = 22, TW = 768, TH = 384;
  const maps = letters.map(l => { const c = document.createElement('canvas'); c.width = TW; c.height = TH; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#000'; g.fillRect(0, 0, TW, TH); g.fillStyle = '#fff'; g.beginPath(); w.infos[l].cs.forEach(p => { p.forEach((q, i) => { const x = (q[0] - X0) / (X1 - X0) * TW, y = TH - (q[1] - Y0) / (Y1 - Y0) * TH; i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); }); g.fill('evenodd'); return sdf(c, 120).data; });
  const d = new Uint8Array(TW * TH * 4); for (let i = 0; i < TW * TH; i++) { const y = Math.floor(i / TW), j = ((TH - 1 - y) * TW + i % TW) * 4; for (let k = 0; k < 3; k++) d[i * 4 + k] = maps[k][j]; d[i * 4 + 3] = 255; }
  const tx = new THREE.DataTexture(d, TW, TH); tx.minFilter = tx.magFilter = THREE.LinearFilter; tx.needsUpdate = true;
  const u = { uT: { value: 9 }, uC: { value: new THREE.Color('#ff3f8a') }, uC2: { value: new THREE.Color('#ff9a3c') }, uOnL: { value: new THREE.Vector3() }, uOnM: { value: new THREE.Vector3() }, uSd: { value: tx }, uGate: { value: 0 }, uKW: { value: 1 }, uHot: { value: .9 } };
  const V = `attribute vec4 aA;varying vec4 vA;varying vec3 vN,vP,vO;void main(){vA=aA;vO=position;vec4 w=modelMatrix*vec4(position,1.);vN=normal;vN.y*=uFlip;w.xyz=bend(w.xyz);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
  const wall = new THREE.Mesh(w.wall, mat(V, `varying vec4 vA;varying vec3 vN,vP,vO;uniform vec3 uC,uC2,uOnL,uOnM;uniform sampler2D uSd;uniform float uGate;
vec3 dist(vec2 p){vec2 q=(p-vec2(${X0}.,${Y0}.))/vec2(${X1 - X0}.,${Y1 - Y0}.);vec3 s=texture2D(uSd,clamp(q,0.,1.)).rgb;vec2 o=max(max(vec2(${X0}.,${Y0}.)-p,p-vec2(${X1}.,${Y1}.)),0.);return abs(s-.502)*${(240 / TW * (X1 - X0)).toFixed(3)}+length(o)*.9;}
void main(){vec3 Vw=normalize(uCam-vP);float k=vA.z;vec2 p=vO.xy;vec3 c;vec3 dd=dist(p);if(uGate>.5&&(abs(p.x)>21.6||p.y>19.2||p.y<.4))discard;
 if(k<.5){float rib=.62,x=p.x/rib,fx=fract(x)-.5;float sl=smoothstep(.10,.2,abs(fx))*(1.-smoothstep(.30,.42,abs(fx)));vec3 n=normalize(vec3(sign(fx)*sl*1.1,0.,1.));
  vec4 a=texture2D(uNoise,p*vec2(.05,.021)),b=texture2D(uNoise,p*vec2(.33,.05)),g=texture2D(uNoise,p*.31);n.xy+=(g.rb-.5)*.12;n=normalize(n);
  float seam=smoothstep(.03,.0,abs(fract(p.y/5.6+.2)-.5)*5.6-.0)+smoothstep(.05,.0,abs(fract(p.x/(rib*9.))-.5)*rib*9.);
  vec2 rv=vec2(fract(p.x/(rib*3.))*rib*3.-rib*1.5,fract(p.y/1.4)*1.4-.7);float riv=smoothstep(.075,.05,length(rv));
  float run=smoothstep(.45,.75,b.a)*.7+.3;vec3 al=mix(vec3(.10,.055,.095),vec3(.20,.11,.15),a.r)*(.55+.6*g.b)*run*(1.-.6*clamp(seam,0.,1.))*(1.+riv*.5);float rust=smoothstep(.56,.72,a.a+.12*g.r);al=mix(al,vec3(.16,.055,.035),rust*.7);
  vec2 e=vec2(.35,0.);vec3 gx=dist(p+e.xy)-dist(p-e.xy),gy=dist(p+e.yx)-dist(p-e.yx);vec3 L=vec3(0.);
  for(int i=0;i<3;i++){float d=dd[i];vec2 to=-normalize(vec2(gx[i],gy[i])+1e-4);vec3 ld=normalize(vec3(to*min(d,3.5),.42));float nl=max(dot(n,ld),0.)*.8+.2;float f1=1./(.20+d*d*.62)+.022*exp(-d*.12);float f2=1./(.35+(d-.4)*(d-.4)*.8);vec3 h=normalize(ld+normalize(Vw*vec3(1.,uFlip,1.)));float sp=pow(max(dot(n,h),0.),42.)*(.5+b.g);
   L+=(uC*uOnL[i]*f1*1.0+uC2*uOnM[i]*f2*.35)*(al*nl*3.2+sp*.34*(1.-rust));}
  c=L+al*.0035;c*=smoothstep(-.2,1.6,p.y)*.75+.25;if(uGate>.5){vec3 N=vec3(n.x,n.y*uFlip,n.z);c+=al*(ambient(N)*.8+uHorS*.12*max(0.,n.x*.6+n.y*.5+.2)*uSky);c=fog(c,vP);}}
 else{float dp=clamp(-vO.z/${D.toFixed(2)},0.,1.);vec3 on=vec3(0.);for(int i=0;i<3;i++)on+=(uC*uOnL[i]*.5+uC2*uOnM[i]*.7)/(1.+dd[i]*dd[i]*30.);vec3 al=vec3(.22,.13,.17)*(.6+.6*texture2D(uNoise,vP.zy*.4+vP.x).r);c=al*on*(1.-dp*.6)+al*(uHorS*.8+uMid*.5)*uSky*smoothstep(.15,1.,dp)*1.1;}
 gl_FragColor=vec4(c,1.);}`, u)); wall.frustumCulled = false;
  const tubes = new THREE.Mesh(w.tubes, mat(V, `varying vec4 vA;varying vec3 vN,vP,vO;uniform vec3 uC,uC2,uOnL;uniform float uT;${FRAG_TUBE}
void main(){vec3 Vw=normalize(uCam-vP),N=normalize(vN);float in1=vA.z;float t=uT-vA.y;vec3 du=vec3(${dur.join(',')});float D=du[int(vA.w+.5)]*(in1>.5?.72:.6);
 float L=in1>.5?uOnL[int(vA.w+.5)]:step(0.,t);float head=t/D;float u=vA.x;float on;
 if(vA.w<.5&&in1>.5){on=uOnL.x;}else{on=smoothstep(head+.004,head-.012,u);}
 float tip=exp(-abs(u-head)*70.)*step(0.,t)*step(head,1.02);if(vA.w<.5&&in1>.5)tip=0.;on*=uKW;
 vec3 cc=in1>.5?uC:uC2;vec3 c=tube(cc,dot(N,Vw),clamp(on,0.,1.),N,Vw,vP);c+=tip*vec3(3.5,2.4,2.8);if(uGate>.5)c=fog(c,vP);gl_FragColor=vec4(c,1.);}`.replace('uniform float uT;', 'uniform float uT,uGate,uKW;'), u)); tubes.frustumCulled = false;
  const G = new THREE.Group(); G.add(wall, tubes); scene.add(G);
  const legs = new THREE.Group(); G.add(legs); const s = new Solid(), DK = '#3a2440'; for (const x of [-21.6, 21.6]) s.box(x, 9.8, -.2, .5, 19.4, .9, DK); for (const y of [.2, 19.4]) s.box(0, y, -.2, 43.7, .5, .9, DK); for (const x of [-22.9, 22.9]) { s.box(x, 6.2, -.8, .8, 27, .8, DK); for (const y of [1.2, 9.8, 18.4]) s.box(x - Math.sign(x) * .6, y, -.8, 1.4, .34, .34, DK); } s.box(-9.4, 20.0, -.3, 25, .2, .2, DK); s.box(0, -5.35, -.4, 46, .26, .26, DK);
  legs.add(s.mesh()); const q1 = neon({ lines: [{ t: '우리는 무엇을', size: 5.4, x: -21.4, y: 20.6 }], color: '#ff4f9a', rim: '#ff9a45', r: .026, hot: .6, body: '#0a0410', milk: 2.3 }), q2 = neon({ lines: [{ t: '동안 만들 수 있을까', size: 5.4, x: 21.6, y: -4.6, align: 'r' }], color: '#ff4f9a', rim: '#ff9a45', r: .026, hot: .6, body: '#0a0410', milk: 2.3 }); legs.add(q1, q2);
  // the flight goes through the middle of the 3
  const three = w.glyphs[1], pt = [three.x + .50 * 1000 * three.k, three.y + .33 * 1000 * three.k];
  const flick = t => t < .06 ? 0 : t < .16 ? .75 : t < .24 ? .08 : t < .40 ? .5 * (1 - (t - .24) / .3) : t < .66 ? 0 : t < .72 ? .9 : t < .78 ? .25 : 1;
  return {
    hole: { x: pt[0], y: pt[1] }, update(P, light) {
      const dawn = P.s > 6300; G.visible = (P.s < 26 && P.ig < 50) || dawn; if (!G.visible) return; u.uGate.value = dawn ? 1 : 0; G.position.set(0, dawn ? 6.6 : 0, dawn ? -S9 : 0); G.scale.setScalar(1); legs.visible = dawn;
      if (dawn) { u.uT.value = 60; u.uKW.value = P.w9; u.uOnL.value.setScalar(P.w9); u.uOnM.value.setScalar(P.w9); light(0, -10, 13, -S9 + 6, '#ff3f8a', P.w9 * .5, 11); light(1, 6, 13, -S9 + 6, '#ff3f8a', P.w9 * .5, 11); q1.userData.u.uK.value = q2.userData.u.uK.value = P.w9; return; }
      const t = P.ig; u.uT.value = t; u.uKW.value = 1;
      const part = (i, k) => Math.min(1, Math.max(0, (t - start[i] - k * dur[i]) / (dur[i] * .66))); const f0 = flick(t);
      u.uOnL.value.set(f0, part(1, 0), part(2, 0)); u.uOnM.value.set(t > .72 ? Math.min(1, (t - .8) / .3) > 0 ? Math.min(1, (t - .8) / .3) : 0 : 0, part(1, .22), part(2, .22));
      const L = u.uOnL.value; light(0, -12, 7, 1.2, '#ff3f8a', L.x * .55, 11); light(1, -1.5, 7, 1.2, '#ff3f8a', L.y * .6, 11); light(2, 11, 7, 1.2, '#ff3f8a', L.z * .55, 11);
    }
  };
}
