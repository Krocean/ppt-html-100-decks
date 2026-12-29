/* the glass between the audience and the jar: splashed brine, clinging drops, and words made of that same liquid */
import * as THREE from 'three';
import { quad, textCanvas, sdf } from './fx.js';
import { TONE } from './glsl.js';
const u = value => ({ value }), v2 = (x = 0, y = 0) => new THREE.Vector2(x, y), v4 = (...a) => new THREE.Vector4(...a);
export const RANGE = 40;
export function wordTex(draw) { // draw(g) on 1280 x 720, white on black
  const c = document.createElement('canvas'); c.width = 1280; c.height = 720; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#000'; g.fillRect(0, 0, 1280, 720); g.fillStyle = '#fff'; g.textBaseline = 'alphabetic'; draw(g);
  const s = sdf(c, RANGE), t = new THREE.DataTexture(s.data, 1280, 720, THREE.RGBAFormat); t.flipY = false; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; // row 0 = top: the shader reads with y down
}
const H_FS = `precision highp float; uniform sampler2D tN,tW; uniform float uTime,uDrops,uSplash,uSlide; 
float n(vec2 p){return texture2D(tN,p).r;}
#define OFF vec2(o0/1280.,o0/720.)
float cap(vec2 p,float o0,float cell,float seed,float dens){ vec2 q=p/cell, i=floor(q), f=q-i; float h=0.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 o=vec2(float(x),float(y)); vec4 r=texture2D(tN,(i+o+seed+.5)/256.); vec4 r2=texture2D(tN,(i+o+seed*1.7+41.5)/256.); vec2 c0=o+.2+.6*vec2(r.a,r2.a); vec2 c=c0-f; vec2 w0=(i+c0)*cell; float on=step(1.-dens,fract(r.a*7.3+r2.a*3.1)); float R=(.10+.30*fract(r2.a*9.7))*on*(w0.x>850.&&fract(r.a*13.7)<.72?0.:1.); c.y*=.86; c.x*=1.05; if(R>0.&&((texture2D(tW,w0/vec2(1280.,720.)-OFF).r*255.-128.)/127.*40.>-26.||w0.x<450.&&(w0.y<105.||w0.y>606.))) R=0.; float d=length(c)/max(R,.001); h=max(h,on*R*cell*sqrt(max(0.,1.-d*d))); } return h; }
void main(){ vec2 p=vec2(vUv.x*1280.,(1.-vUv.y)*720.); float h=0.;
  if(uDrops>.001){ h=cap(p,0.,92.,3.,.12*uDrops); h=max(h,cap(p+31.,31.,30.,17.,.13*uDrops)*.9); }
  if(uSplash>0.&&uSplash<1.){ float t=uSplash; vec2 q=p/720.; float col=n(vec2(q.x*.55,.13)), fine=n(vec2(q.x*2.3,.61)); float dr=t*t*(.55+1.5*col+.5*fine);
    vec2 w=vec2(q.x*(1.+t*1.6)+.03*sin(q.y*9.+col*8.),(q.y-dr)*(.85-.55*t)); float a=n(w*.55+.11)*.74+n(w*1.25+.4)*.26; vec2 c=q-vec2(.889,.5); float r=length(c); float open=smoothstep(0.,.10,t); 
    float th=mix(-.25,.78,pow(t,.55)); float s=smoothstep(th,th+.26,a+(1.-open)*(.9-r*1.2)); h=max(h,s*(40.+34.*(n(w*1.5+.2)-.5)+7.*n(w*3.4))*(1.-t*.55)*smoothstep(1.,.85,t)); }
  gl_FragColor=vec4(h/64.,0.,0.,1.); }`;
const P_FS = `precision highp float; ${TONE}
uniform sampler2D tB,tB2,tH,tN,tW0,tW1; uniform float uLine,uDn; uniform vec4 uDr[9]; float gDr; uniform float uTime,uWet,uVig,uExp,uDark; uniform vec2 uPx; uniform vec3 uTintC,uGlowC;
/* a word: A = (shown, melt, milk, refraction)  O = (origin x, origin y, ring radius, ring strength)  K = colour of the liquid / paint, depth */
uniform vec4 uA0,uO0,uK0,uA1,uO1,uK1; uniform vec3 uZ0,uZ1;
float word(sampler2D t,vec2 p,vec4 A,vec4 O,vec3 Z){ p=(p-Z.yz)/Z.x+Z.yz; 
  float col=texture2D(tN,vec2(p.x/1280.*.9,.2)).r, fi=texture2D(tN,vec2(p.x/1280.*4.,.7)).r; float m=A.y; vec2 q=p; q.y-=m*m*(140.+900.*col+260.*fi)*smoothstep(-200.,720.,p.y+260.)*1.; 
  vec2 dv=p-O.xy; float r=length(dv); q+=dv/max(r,1.)*sin(r*.045-uTime*11.)*O.w*2.2*exp(-abs(r-O.z)*.006);
  q+=vec2(sin(uTime*1.1+p.y*.02),cos(uTime*.9+p.x*.013))*.7*(1.-A.z);
  float d=(texture2D(t,vec2(q.x/1280.,q.y/720.)).r*255.-128.)/127.*40.;
  float nz=texture2D(tN,p/900.+.3).r; float g=clamp((A.x*1.35-(p.x/1280.)*.0-nz*.35),0.,1.); 
  float drop=-60.; if(gDr>.5){ g=0.; for(int i=0;i<9;i++){ vec4 D=uDr[i]; vec2 e=p-D.xy; g=max(g,smoothstep(0.,-34.,length(e*vec2(1.35,1.))-D.w+nz*22.)*step(1.,D.w)); if(D.z>.5){ float w=.13*sin(uTime*19.+float(i)*2.); drop=max(drop,D.z*(1.+.05*sin(atan(e.y,e.x)*3.+uTime*9.))-length(e*vec2(1.+w,1.-w))); } } }
  d+=3.2*(1.-A.z); d-=(1.-g)*50.; d-=m*(8.+30.*fi); if(A.x<=0.) d=-60.; if(gDr>.5){ float hh=max(16.-abs(d-drop),0.)/16.; d=max(d,drop)+hh*hh*4.; } return d; }
void ink(sampler2D t,vec2 p,vec4 A,vec4 O,vec4 K,vec3 Z,inout vec3 c,vec2 uv){
  if(A.x<=.0||A.y>=1.) return; float d=word(t,p,A,O,Z); float s=word(t,p-mix(vec2(9.,15.),vec2(5.,8.),A.z)*Z.x,A,O,Z);
  c*=1.-.34*smoothstep(-24.,6.,s)*smoothstep(1.5,-1.,d)*smoothstep(.45,1.,A.x)*(1.-A.y);
  if(d<-1.5) return; const float e=1.5; vec2 g=vec2(word(t,p+vec2(e,0.),A,O,Z)-word(t,p-vec2(e,0.),A,O,Z),word(t,p+vec2(0.,e),A,O,Z)-word(t,p-vec2(0.,e),A,O,Z))/(2.*e);
  float W=mix(15.,5.,A.z), x=clamp(d/W,0.,1.), hh=sqrt(max(1.-(1.-x)*(1.-x),0.)), sl=(1.-x)/max(hh,.22); 
  float w1=texture2D(tN,p/520.+uTime*.012).r-.5, w2=texture2D(tN,p/520.+.4-uTime*.01).r-.5; vec2 gn=-g*sl*1.1+vec2(w1,w2)*mix(.7,.12,A.z); vec3 n=normalize(vec3(gn,1.)); 
  vec2 o=vec2(n.x,-n.y)*A.w; vec3 b=texture2D(tB,uv-o*vec2(.5625,1.)).rgb*uExp;
  vec3 liq=b*mix(vec3(1.),K.rgb,clamp(K.a*(.55+.45*hh),0.,1.))+K.rgb*.10; 
  vec3 L=normalize(vec3(-.5,-.62,.6)); float ndl=dot(n,L);
  liq+=uGlowC*pow(clamp(dot(n.xy,vec2(.45,.72)),0.,1.),1.6)*.85*(.5+K.a*.5);               /* light gathered at the lower edge */
  liq=mix(liq,liq*.55,smoothstep(.55,1.,length(n.xy))*.6);
  vec3 h=normalize(L+vec3(0,0,1)); float sp=pow(max(dot(n,h),0.),190.)*2.6+pow(max(dot(n,normalize(vec3(-.30,-.52,1.))),0.),42.)*.42; liq+=vec3(1.,1.,.94)*sp;
  vec3 pai=K.rgb*(1.04+.34*(ndl-.55))*mix(.93,1.,texture2D(tN,p/170.).b)+vec3(1.)*pow(max(dot(n,h),0.),60.)*.10;
  vec3 r=mix(liq,pai,A.z); c=mix(c,r,smoothstep(-1.,1.,d)); }
void main(){ vec2 uv=vUv, p=vec2(uv.x*1280.,(1.-uv.y)*720.); vec3 c;
  float h=0.; vec2 off=vec2(0.); vec3 sp=vec3(0.); 
  if(uWet>.0){ vec2 e=vec2(1.6/1280.,1.6/720.); h=texture2D(tH,uv).r*64.; float hx=(texture2D(tH,uv+vec2(e.x,0)).r-texture2D(tH,uv-vec2(e.x,0)).r)*20., hy=(texture2D(tH,uv+vec2(0,e.y)).r-texture2D(tH,uv-vec2(0,e.y)).r)*20.; vec3 n=normalize(vec3(-hx,-hy,1.)); off=-n.xy*mix(.05,.028,step(h,14.))*smoothstep(0.,2.,h); 
    sp=vec3(1.,1.,.9)*(pow(max(dot(n,normalize(vec3(-.42,.55,1.))),0.),70.)*1.3)*smoothstep(.6,3.,h); sp-=.16*smoothstep(.5,1.,length(n.xy)); sp+=uGlowC*.30*pow(clamp(dot(n.xy,vec2(.4,-.75)),0.,1.),2.); }
  if(uLine>-90.){ float ly=uLine+5.*sin(p.x*.011+uTime*3.1)+2.5*sin(p.x*.029-uTime*4.3), dl=p.y-ly; vec2 q=uv+vec2(0.,(dl>0.?-.020:.026)*exp(-abs(dl)/15.)); c=(dl>0.?texture2D(tB,q).rgb:texture2D(tB2,q).rgb); c*=1.-.62*smoothstep(11.,1.,abs(dl+6.)); c+=vec3(.75,.95,.22)*(1.1*smoothstep(3.2,.4,abs(dl-1.5))+.30*smoothstep(46.,0.,dl)*step(0.,dl)); }
  else c=texture2D(tB,uv+off).rgb*uExp; if(h>0.){ c*=exp(-uTintC*h*.030); c=max(c+sp,0.); }
  gDr=uDn; ink(tW1,p,uA1,uO1,uK1,uZ1,c,uv); gDr=0.; ink(tW0,p,uA0,uO0,uK0,uZ0,c,uv);
  vec2 v=uv-.5; c*=1.-uVig*smoothstep(.25,.95,dot(v,v)*2.2); c*=uDark;
  c+=(texture2D(tN,gl_FragCoord.xy/256.+fract(uTime*7.)).a-.5)*.012;
  gl_FragColor=vec4(dith(srgb(neutral(max(c,0.))),gl_FragCoord.xy),1.); }`;
export function makeLens(noise) {
  const type = THREE.HalfFloatType, H = new THREE.WebGLRenderTarget(4, 4, { type, depthBuffer: false });
  const blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1, THREE.RGBAFormat); blank.needsUpdate = true;
  const h = quad(THREE, H_FS, { tN: u(noise), tW: u(blank), uTime: u(0), uDrops: u(0), uSplash: u(0), uSlide: u(0) });
  const p = quad(THREE, P_FS, { tB: u(null), tB2: u(null), uLine: u(-99), uDn: u(0), uDr: u(Array.from({ length: 9 }, () => v4())), tH: u(H.texture), tN: u(noise), tW0: u(blank), tW1: u(blank), uTime: u(0), uWet: u(0), uVig: u(.35), uExp: u(1), uDark: u(1), uPx: u(v2()), uTintC: u(new THREE.Vector3(1.1, .45, 3.2)), uGlowC: u(new THREE.Vector3(.85, 1, .25)), uA0: u(v4()), uO0: u(v4()), uK0: u(v4()), uA1: u(v4()), uO1: u(v4()), uK1: u(v4()), uZ0: u(new THREE.Vector3(1, 640, 360)), uZ1: u(new THREE.Vector3(1, 640, 360)) });
  return { H, h, p, U: p.mat.uniforms, hU: h.mat.uniforms, blank,
    resize(w, k) { H.setSize(Math.round(w / 2), Math.round(k / 2)); },
    render(r, src, target = null) { const wet = this.hU.uDrops.value > 0 || (this.hU.uSplash.value > 0 && this.hU.uSplash.value < 1); this.U.uWet.value = wet ? 1 : 0; if (wet) h.render(r, H); this.U.tB.value = src; p.render(r, target); } };
}
