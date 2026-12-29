// 460 burin lines that never leave the stage: the hairline of 1980, the tree rings, the two stones, the cliff, the river,
// the bridge, the ruled sky and the pillars are the same lines bent into another shape. 0..229 are the main lines, 230..459 the cross lines.
import * as THREE from 'three';
import { U } from './world.js';
import { CLOSES, years } from './data.js';
export const SEG = 150;
const YR = ['1989-03-31', '2007-07-25', '2021-01-07', '2025-10-27', '2026-01-27', '2026-02-25', '2026-05-06', '2026-05-26', '2026-06-18'].map(years);
export const YEND = YR[8];
export const SHAPES = `
uniform vec4 uBase;      // 2: foot of the line x, y, px per 100 points, height shown (points/100)
uniform vec4 uRing;      // 3: centre x, y, px per year, years shown
uniform vec4 uStrip;     // 3: magnified bark: left, bottom, width, px per day
uniform float uPick,uOpen;
uniform vec4 uSt1,uSt2,uPlank;   // 4: stones x, y, radius, turn ; plank: centre x, y, half length, angle
uniform vec4 uCl;        // 5: edge y, foot y, shift, fold
uniform vec4 uRock;      // 6: x, y, radius, strength
uniform vec4 uBr;        // 7: deck y, sag, tower top, -
uniform vec2 uLean;      // 2: how upright the ruler stands (0 = lying on the slope), length of the long ticks
uniform vec4 uPil;       // 9: top y, foot y, bend, share of the two
const float YR[9]=float[9](${YR.map(y => y.toFixed(5)).join(',')});
struct K{vec2 p;float w;vec3 c;float a;};
highp uint hu(highp uint x){x^=x>>16;x*=0x7feb352du;x^=x>>15;x*=0x846ca68bu;x^=x>>16;return x;}float h1(float n){return float(hu(uint(int(floor(n*64.+.5))+7919))>>8)/16777216.;}float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float wob(float t){return 1.+.022*sin(2.*t+.6)+.015*sin(3.*t+2.)+.007*sin(7.*t+1.)+.004*sin(13.*t);}
vec3 lgt=normalize(vec3(-.62,.66,.45));
/* the visible front arc of a slice of a lumpy ball, and its darkness */
K ball(vec4 st,vec3 ax,float h,float s,float pitch){ K o; vec3 e1=normalize(cross(ax,vec3(0.,0.,1.))),e2=cross(ax,e1); if(e2.z<0.) e2=-e2; float r=sqrt(max(0.,1.-h*h)); float q=clamp(-h*ax.z/max(r*e2.z,1e-3),-1.,1.),f0=asin(q),f=mix(f0,3.14159265-f0,s);
  vec3 d=h*ax+r*(cos(f)*e1+sin(f)*e2); float c=cos(st.w),sn=sin(st.w); vec2 q2=mat2(c,-sn,sn,c)*d.xy; float lump=n2(vec2(q2.x*2.1+st.x*.01,q2.y*2.1+d.z*1.7))-.5; float R=1.+lump*.15; vec3 n=normalize(d+vec3(n2(q2*3.1+3.)-.5,n2(q2*3.3+9.)-.5,0.)*.95);
  o.p=st.xy+d.xy*st.z*R; float l=dot(n,lgt); float t=clamp(1.-(l*.92+.12),0.,1.); t+=.35*smoothstep(.45,.0,d.z)*step(0.,-d.y+.2); o.w=pitch*(.14+.86*clamp(t,0.,1.15)); o.a=1.; o.c=uInk; return o; }
float deck(float x){ float u=clamp(x/640.,-1.,1.); return uBr.x-uBr.y*(1.-u*u)*(1.-.25*u*u); }
float cable(float x){ float u=x/520.; if(abs(u)<=1.) return mix(deck(0.)+34.,uBr.z,u*u); return uBr.z-(abs(x)-520.)*1.55; }
/* 6: line k of the river at s (0 = above, 1 = below), pushed aside by the hand */
vec2 river(float k,float s){ float g=k<90.5?0.:k<179.5?1.:2.; float xt=-70.+3.*k,xb=g<.5?-550.+3.*k:g<1.5?-140.+3.*(k-91.):290.+3.*(k-180.);
  float y=mix(395.,-168.,s),q=smoothstep(.30,.95,s),x=mix(xt,xb,q)+7.*sin(s*7.+k*.021)*sin(s*3.14159)+3.*sin(s*17.+k*.05+uTime*.5)*sin(s*3.14159);
  vec2 p=vec2(x,y),d=p-uRock.xy; float L=length(d*vec2(1.,.72)); p.x+=(k<uRock.w?-1.:1.)*uRock.z*exp(-L*L/(uRock.z*uRock.z*.72))*step(.5,uRock.z); return p; }
K shape(int m,float i,float s){
  K o; o.p=vec2(0.); o.w=0.; o.c=uInk; o.a=1.; bool B=i>229.5; float k=B?i-230.:i,u=k/229.; float hk=h1(k+911.);
#if uA==2||uB==2
  if(m==2){ float x0=uBase.x,y0=uBase.y,g=uBase.z,n=min(k+1.,uBase.w);
    if(!B&&k<52.){ bool ten=mod(k+1.,10.)<.5; float L=ten?mix(26.,1070.,uLean.y):13.; o.p=vec2(x0+s*L,y0+n*g); o.w=ten?1.5:1.1; o.c=ten?uUp:uInk; o.a=step(k+1.,uBase.w+.001); }
    else if(!B){ o.p=vec2(x0+(hk-.5)*.8,y0+s*uBase.w*g); o.w=mix(6.,1.3,clamp(uLean.x,0.,1.)); o.c=uUp; }
    else { float t=s*6.2831853,r=2.+7.*sqrt(k/229.); o.p=vec2(x0,y0+uBase.z*.5)+r*vec2(cos(t+k),sin(t+k)); o.w=k<60.?1.:0.; }
    float q=-1.0472*(1.-uLean.x),cq=cos(q),sq=sin(q); vec2 e=o.p-uBase.xy; o.p=uBase.xy+vec2(cq*e.x-sq*e.y,sq*e.x+cq*e.y); return o; }
#endif
#if uA==3||uB==3
  if(m==3){ float t=s*6.2831853+.9; vec2 d=vec2(cos(t),sin(t))*wob(t);
    if(!B){ float y=(k+1.)/5.; float r=y*uRing.z; float live=step(y,uRing.w); o.p=uRing.xy+d*r; float e=n1(y*2.6)*.8+n1(k*1.7+t*1.3)*.5; o.w=(.55+.95*e)*live; if(mod(k+1.,5.)<.5) o.w*=1.9; o.c=mix(uInk,mix(uInk,uRose,.25),.5); return o; }
    if(k<9.){ float y=YR[int(k)]; o.p=uRing.xy+d*y*uRing.z; o.w=(k<4.?3.4:1.5)*step(y,uRing.w+.001); o.c=uUp; return o; }
    if(k<10.){ o.p=uRing.xy+d*uPick*uRing.z; o.w=2.6*uOpen; o.c=uDown; return o; }
    if(k<16.){ int j=int(k-10.); float y=(YR[3+j]-YR[3])*365.2425*uStrip.w; float x=s*uStrip.z; o.p=vec2(uStrip.x+x,uStrip.y+y*uOpen-(x-uStrip.z*.5)*(x-uStrip.z*.5)*.0006); o.w=3.4*smoothstep(0.,.2,uOpen); o.c=uUp; return o; }
    if(k<96.){ float y=(k-16.)/79.*234.*uStrip.w; float x=s*uStrip.z; o.p=vec2(uStrip.x+x,uStrip.y+y*uOpen-(x-uStrip.z*.5)*(x-uStrip.z*.5)*.0006+(n1(x*.02+k)-.5)*1.5); o.w=(.35+.9*n1(k*.7)+.5*n1(x*.03+k*3.))*smoothstep(0.,.3,uOpen); o.c=mix(uInk,uRose,.12); return o; }
    if(k<98.){ bool top=k>96.5; float a=top?-.05:-.075; vec2 q=uRing.xy+vec2(cos(a),sin(a))*wob(a)*(top?${YEND.toFixed(4)}:YR[3])*uRing.z; vec2 e=vec2(uStrip.x-6.,uStrip.y+(top?234.*uStrip.w:0.)-uStrip.z*uStrip.z*.00015); o.p=mix(q,e,s*uOpen); o.w=1.*smoothstep(0.,.1,uOpen); o.c=uUp; return o; }
    o.p=uRing.xy; return o; }
#endif
#if uA==4||uB==4
  if(m==4){
    if(!B){ bool two=k>114.5; float q=(two?k-115.:k)/114.; o=ball(two?uSt2:uSt1,normalize(vec3(two?-.30:.32,.86,.42)),mix(-.985,.985,q),s,(two?uSt2.z:uSt1.z)*2./115.*1.1); return o; }
    if(k<200.){ bool two=k>99.5; float q=(two?k-100.:k)/99.; vec4 st=two?uSt2:uSt1; o=ball(st,normalize(vec3(two?.62:.80,-.42,.45)),mix(-.97,.97,q),s,st.z*2./100.); float d=o.w/(st.z*.02); o.w=st.z*.02*.62*smoothstep(.62,1.05,d); o.c=uInk; return o; }
    float a=uPlank.w; mat2 R=mat2(cos(a),sin(a),-sin(a),cos(a));
    if(k<215.){ float j=k-200.; vec2 q=vec2((s*2.-1.)*uPlank.z,-j*1.05+1.); o.p=uPlank.xy+R*q; o.w=j<1.||j>13.?2.:(1.05*(.35+.65*n1(q.x*.012+j*2.3))); o.c=j<1.?uUp:uInk; return o; }
    float j=(k-215.)/14.; o.p=vec2(uPlank.x+(s*2.-1.)*(8.+j*64.),uPlank.y-16.-j*62.); o.w=j>.97?2.4:mix(1.2,4.6,smoothstep(.35,.8,s)); return o; }
#endif
#if uA==5||uB==5
  if(m==5){
    if(!B){ float x0=(u*2.-1.)*800.+uCl.z, vx=60.; float ed=uCl.x+18.*(n1(x0*.021)-.5)+30.*(n1(x0*.006+4.)-.5);
      float fold=n1(x0*.016+3.)*.55+n1(x0*.05)*.3+n1(x0*.13)*.15; 
      if(s<.2){ float t=s/.2; float q=pow(t,1.7); o.p=vec2(mix(vx+(x0-vx)*.20,x0,q),mix(uCl.x+118.,ed,q)); o.w=mix(.5,1.5,q)*(.5+.8*n1(k*.37+t*3.)); o.c=mix(uInk,uUp,.75); return o; }
      if(s<.82){ float t=(s-.2)/.62; float y=mix(ed,uCl.y,t); float gx=(n2(vec2(x0*.012,y*.006))-.5)*46.*smoothstep(0.,.3,t)*uCl.w; o.p=vec2(x0+gx,y); float f=n2(vec2(x0*.017+y*.0022,y*.0042+7.))*.62+n2(vec2(x0*.055,y*.012))*.38; float dk=smoothstep(.28,.78,f*.75+fold*.32); o.w=6.95*mix(.30,.97,dk)*smoothstep(-.02,.03,t)+1.1; o.c=mix(uDown,uInk,smoothstep(.72,1.,dk)*.6); return o; }
      float t=(s-.82)/.18; o.p=vec2(x0+(x0-vx)*t*.7,uCl.y-t*t*max(190.,uCl.y+394.)-t*26.); o.w=mix(2.2,1.2,t)*(.4+n1(k*.5)); o.c=uDown; return o; }
    float y=mix(uCl.x+4.,uCl.y,k/229.),x=(s*2.-1.)*800.; float gy=(n2(vec2(x*.010+9.,y*.013))-.5)*26.; o.p=vec2(x,y+gy); float f=n2(vec2(x*.017+y*.0022,y*.0042+7.))*.62+n2(vec2(x*.055,y*.012))*.38; o.w=(uCl.x-uCl.y)/229.*1.5*smoothstep(.52,.74,f)*smoothstep(uCl.x+16.,uCl.x-30.,y); o.c=mix(uDown,uInk,.55); return o; }
#endif
#if uA==6||uB==6
  if(m==6){
    float g=k<90.5?0.:k<179.5?1.:2.;
    if(!B){ o.p=river(k,s); float f=fract(s*2.2-uTime*.23+hk+.13*sin(k*.3)); float pu=smoothstep(0.,.10,f)*smoothstep(.42,.10,f); o.w=(1.15+1.05*pu+.35*n1(k*.61))*smoothstep(1.,.985,s); vec3 e=g<.5?uUp:g<1.5?uInk:mix(uGold,uInk,.30); o.c=mix(uDown,e,smoothstep(.58,.86,s)); return o; }
    if(k<51.){ float j=mod(k,17.),gg=floor(k/17.); float c=gg<.5?-415.:gg<1.5?-8.:363.5,W=gg<.5?136.5:gg<1.5?133.5:75.; float r=fract(j/17.+uTime*.05); float t=s*6.2831853; o.p=vec2(c,-172.)+vec2(cos(t),sin(t)*.115)*(W+4.+r*58.); o.w=1.5*(1.-r)*smoothstep(0.,.12,r); o.c=gg<.5?uUp:gg<1.5?uInk:mix(uGold,uInk,.30); return o; }
    o.p=river(k,s); return o; }                              // spare lines: along the river, too thin to see
#endif
#if uA==7||uB==7
  if(m==7){ float x=(s*2.-1.)*660.; vec3 L=mix(uInk,uRose,uDark);
    if(!B&&k<96.){ float j=k/95.; float dp=(n1(x*.012+k*1.3)-.5)*3.*(1.-pow(abs(x/660.),2.)); o.p=vec2(x,deck(x)-j*26.+dp); o.w=j<.005||j>.985?2.2:mod(k,8.)<.5?.6+.8*n1(x*.01+k):0.; o.c=L; return o; }
    if(!B&&k<116.){ float j=k-96.; o.p=vec2(x,cable(x)+(j-9.5)*.55+3.*sin(x*.05+j*.63)*.6); o.w=.95; o.c=mix(uGold,L,.25); return o; }
    if(!B){ float j=(k-116.)/113.; float xx=mix(-512.,512.,j); o.p=vec2(xx,mix(deck(xx),cable(xx),s)); o.w=.85; o.c=mix(L,uInk,.15*uDark); return o; }
    if(k<96.){ float side=k<48.?-1.:1.,j=mod(k,48.)/47.; float tx=side*520.+(j-.5)*28.; o.p=vec2(tx+(j-.5)*16.*(1.-s),mix(-400.,uBr.z+8.,s)); o.w=mod(k,4.)<.5||mod(k,48.)>46.5?.7+1.5*smoothstep(.2,1.,j):0.; o.c=L; return o; }
    if(k<156.){ float side=k<126.?-1.:1.,j=mod(k-96.,30.)/29.; float yy=-46.-j*330.; float ed=side*(590.+18.*n1(yy*.03+side)-j*18.); o.p=vec2(mix(side*680.,ed,s),yy+(n1(s*5.+k)-.5)*8.); o.w=1.+2.6*n1(s*4.+k*.9); o.c=mix(L,uInk,.45*uDark); return o; }
    o.p=vec2((hk-.5)*1200.,-420.); return o; }
#endif
#if uA==8||uB==8
  if(m==8){
    if(!B){ float y=mix(372.,-150.,u),x=(s*2.-1.)*700.; o.p=vec2(x,y+3.*sin(x*.006+y*.02)+2.*(n1(x*.012+k)-.5)); float t=smoothstep(395.,-60.,y); o.w=2.28*mix(1.55,.12,smoothstep(.36,1.,t))*(.90+.2*n1(x*.02+k*7.)); o.c=uInk; return o; }
    o.p=vec2((k/229.*2.-1.)*640.,420.); return o; }
#endif
#if uA==9||uB==9
  if(m==9){ float t0=uPil.x,t1=uPil.y; float W=1160.,big=W*uPil.w*.5,gap=W*(1.-uPil.w)/3.; float y=mix(t0,t1,s);
    if(!B&&k<140.){ float side=k<69.5?0.:1.,j=mod(k,70.)/69.; float th=(j-.5)*3.14159265; float cx=-W*.5+gap+big*.5+side*(big+gap); float cap=1.+.05*exp(-pow((s-.10)*18.,2.))+.06*exp(-pow((.90-s)*18.,2.))-.035*(1.-s)*(1.-s); o.p=vec2(cx+sin(th)*big*.5*cap*.94,y-cos(th)*7.); float fp=fract(th*4.4563+.5); float fl=smoothstep(.10,.30,fp)*smoothstep(1.02,.62,fp); float dk=smoothstep(-1.2,1.2,sin(th+.5)); o.w=mix(.7,big*.94/70.*1.12,clamp(fl*(.42+.62*dk)+.10*dk,0.,1.))*max(.35,cos(th))*smoothstep(.02,.24,uPil.w); o.c=uInk; return o; }
    if(!B){ float j=k-140.,c=floor(j/30.),q=(mod(j,30.)+.5)/30.; float x=-W*.5+c*(big+gap)+q*gap; x+=uPil.z*sin(s*3.14159)*(hk-.5)*26.; o.p=vec2(x,y); o.w=1.05+.5*hk; o.c=mix(uUp,uInk,.35*hk); return o; }
    if(k<72.){ float side=k<36.?0.:1.,j=mod(k,36.); float cx=-W*.5+gap+big*.5+side*(big+gap); float up=j<18.?1.:0.,q=mod(j,18.)/17.; float yy=up>.5?t0-3.-q*24.:t1+3.+q*24.; bool slab=q<.42; float e=clamp((q-.42)/.58,0.,1.); float wd=big*.5*(slab?1.17:mix(1.13,.98,e*e)); float th=(s-.5)*3.14159265; float x1=slab?(s*2.-1.):sin(th); if(q>.41&&q<.48) wd=big*.5*1.17; o.p=vec2(cx+x1*wd,yy-(slab?0.:cos(th)*5.*(1.-0.*e))); o.w=(slab?(q<.03||q>.35?1.8:.75+.8*smoothstep(-.3,1.,x1)):.8+1.*smoothstep(-.6,1.,x1))*smoothstep(.02,.24,uPil.w); o.c=uInk; return o; }
    o.p=vec2(0.,t1); return o; }
#endif
  return o; }
`;
export function makeStrands() {
  const n = SEG + 1, pos = new Float32Array(n * 2 * 3), idx = []; for (let i = 0; i < n; i++) { pos.set([i / SEG, -1, 0], i * 6); pos.set([i / SEG, 1, 0], i * 6 + 3); if (i) idx.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1); }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); const id = new Float32Array(460); for (let i = 0; i < 460; i++) id[i] = i; g.setAttribute('aI', new THREE.InstancedBufferAttribute(id, 1)); g.instanceCount = 460;
  const v4 = (...a) => ({ value: new THREE.Vector4(...a) });
  /* One program for every two neighbouring shapes (uA, uB: which two). With all eight shapes in one program Windows needed seven and a half seconds to translate it */
  const uniforms = { ...U, uMix: { value: 0 }, uStag: { value: .5 }, uSwirl: v4(0, 0, 0, 0), uBase: v4(-470, -300, 12.2, 52.46), uRing: v4(0, 0, 12, 47), uStrip: v4(400, -250, 180, 1.2), uPick: { value: 9 }, uOpen: { value: 1 }, uSt1: v4(-300, 0, 100, 0), uSt2: v4(-100, 0, 100, 0), uPlank: v4(0, -200, 560, 0), uCl: v4(170, -230, 0, 1), uRock: v4(0, 0, 0, 0), uBr: v4(-60, 60, 220, 0), uPil: v4(0, -240, 0, .4458), uAlpha: { value: 1 }, uLean: { value: new THREE.Vector2(1, 1) }, uHuN: { value: 0 }, uLift: { value: 0 }, uAir: { value: 0 }, uMaskT: { value: null }, uMaskAt: v4(0, 0, 1, 1), uMaskA: { value: 0 }, uHu: { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, .01, .01)) } };
  const make = a => new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, uniforms, defines: { uA: a, uB: a + 1 },
    vertexShader: `precision highp float; precision highp int; uniform vec3 uRose,uInk,uUp,uDown,uGold; uniform float uDark,uTime,uMix,uStag,uPx; uniform mat4 uV; uniform vec4 uSwirl; uniform float uLift,uAir; in float aI; out vec3 vC; out float vE,vW,vA; out vec2 vN;
    float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    ${SHAPES}
    void main(){ float s=position.x; float h=h1(aI+4096.5); float ord=mix(h,mod(aI,230.)/229.,uSwirl.w); float mx=clamp(uMix*(1.+uStag)-uStag*ord,0.,1.); mx=mx*mx*mx*(mx*(mx*6.-15.)+10.);
      float ds=s>.9949?-.0045:.0045; K a,b; vec2 a2,b2; if(mx<1.){ a=shape(uA,aI,s); a2=shape(uA,aI,s+ds).p; } if(mx>0.){ b=shape(uB,aI,s); b2=shape(uB,aI,s+ds).p; } if(mx<=0.){ b=a; b2=a2; } else if(mx>=1.){ a=b; a2=b2; }
      vec2 p=mix(a.p,b.p,mx),p2=mix(a2,b2,mx); if(mx>0.&&mx<1.){ float e=4.*mx*(1.-mx); vec2 c=uSwirl.xy; float r=e*uSwirl.z*(.6+.8*h); mat2 R=mat2(cos(r),sin(r),-sin(r),cos(r)); p=c+R*(p-c); p2=c+R*(p2-c); }
      vec2 d=(p2-p)*sign(ds); float l=length(d); d=l>1e-4?d/l:vec2(1.,0.); float w=mix(a.w,b.w,mx); w*=1.-1.6*mx*(1.-mx); if(b.w<.01) w=a.w*(1.-smoothstep(0.,.35,mx)); w=mix(w,max(w,.35)*1.5+.5,uAir*step(.01,w)); float pad=.5*w+1./uPx; vN=p+vec2(-d.y,d.x)*position.y*pad; vE=position.y*pad; vW=w; vC=mix(a.c,b.c,mx); vA=mix(a.a,b.a,mx); vC=mix(vC,mix(uGold,uRose,step(.35,h)),uAir*(1.-uDark)*.95);
      if(abs(uLift)<1e-4) gl_Position=uV*vec4(vN,0.,1.);
      else { float zz=uLift*((h-.5)*620.+230.*sin(s*5.+h*9.)+150.*sin(s*2.+aI*.021)),z2=uLift*((h-.5)*620.+230.*sin((s+ds)*5.+h*9.)+150.*sin((s+ds)*2.+aI*.021)); vec4 c1=uV*vec4(p,zz,1.),c2=uV*vec4(p2,z2,1.); vec2 e=(c2.xy/c2.w-c1.xy/c1.w)*vec2(640.,360.)*sign(ds); float q=length(e); e=q>1e-4?e/q:vec2(1.,0.); gl_Position=c1; gl_Position.xy+=vec2(-e.y,e.x)*position.y*pad/vec2(640.,360.)*c1.w; } }`,
    fragmentShader: `precision highp float; uniform sampler2D uTile,uMaskT; uniform vec4 uMaskAt,uHu[6]; uniform float uMaskA,uPx,uAlpha; uniform int uHuN; in vec3 vC; in float vE,vW,vA; in vec2 vN; out vec4 o;
    void main(){ float w=vW; for(int i=0;i<uHuN;i++){ vec2 q=(vN-uHu[i].xy)/uHu[i].zw; if(abs(q.x)<1.6&&abs(q.y)<1.6){ vec2 a=pow(abs(q),vec2(3.)); w*=smoothstep(.72,1.25,pow(a.x+a.y,.3333)); } }
      if(uMaskA>.001){ vec2 q=(vN-uMaskAt.xy)/uMaskAt.zw+.5; if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){ float t=texture(uMaskT,vec2(q.x,1.-q.y)).r; w*=mix(1.,mix(1.,.0,smoothstep(.47,.52,t)),uMaskA); w+=uMaskA*2.6*smoothstep(.40,.46,t)*smoothstep(.505,.47,t); } }
      float g=texture(uTile,vN*1.3/1024.+.5).r; w*=.86+.28*g; float t=w*uPx; float a=clamp((max(t,1.)*.5-abs(vE)*uPx)+.5,0.,1.)*min(1.,t); a*=vA*uAlpha*(.93+.07*g); if(a<.004) discard; o=vec4(vC,a); }`
  });
  const mesh = new THREE.Mesh(g, make(2)), two = { 2: mesh.material }; mesh.frustumCulled = false; mesh.renderOrder = 15;
  /** shapes a and b with mx between them. A page at rest (a = b) borrows the program of the turn that leads to it */
  mesh.shapes = (a, b, mx) => { const p = a === b ? Math.max(2, a - 1) : a; mesh.material = two[p] ||= make(p); uniforms.uMix.value = a !== b ? mx : a === p ? 0 : 1; }; return mesh;
}
