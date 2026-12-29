// The eye: a flat shader glued to the head by a 2x2 matrix (see main.js), in units of half the length of the lid opening.
import * as THREE from 'three';
import { quad } from './fx.js';
import { COMMON } from './glsl.js';
/** tileable skin: gradient of the folds (rg), height (b), pores (a) */
export function skinTexture(gl) {
  const rt = new THREE.WebGLRenderTarget(1024, 1024, { type: THREE.HalfFloatType, depthBuffer: false, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true });
  const q = quad(THREE, COMMON + `
  float tn(vec2 p,float P){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 a=mod(i,P),b=mod(i+1.,P);return mix(mix(h21(a),h21(vec2(b.x,a.y)),f.x),mix(h21(vec2(a.x,b.y)),h21(b),f.x),f.y);}
  float cell(vec2 p,float P){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=h22(mod(i+g,P));float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return b-a;}
  float H(vec2 u){vec2 w=vec2(tn(u*6.,6.),tn(u*6.+3.,6.))-.5;vec2 v=u+w*.055+.02*vec2(tn(u*19.,19.),tn(u*19.+7.,19.));
    float c1=cell(v*9.,9.),c2=cell(v*23.,23.),c3=cell(v*61.,61.);
    float h=.55*smoothstep(0.,.35,c1)+.27*smoothstep(0.,.4,c2)+.13*smoothstep(0.,.5,c3)+.35*tn(u*4.,4.)+.2*tn(u*11.,11.)+.05*tn(u*170.,170.);return h;}
  void main(){const float e=1./900.;float h=H(vUv);vec2 g=vec2(H(vUv+vec2(e,0.))-h,H(vUv+vec2(0.,e))-h)/e;gl_FragColor=vec4(g*.02,h,tn(vUv*240.,240.));}`);
  q.render(gl, rt); gl.setRenderTarget(null); q.mat.dispose(); return rt.texture;
}
export const EYE_FRAG = COMMON + `
uniform sampler2D uSkin;uniform vec2 uC;uniform mat2 uInv;uniform float uOpen,uZoom,uFade,uR,uGlow,uWave,uT,uPupil,uEn;uniform vec2 uGaze;uniform vec3 uL;uniform float uLI,uSkinG,uSp; // uSkinG: how much of the lamp the skin takes, uSp: how far and how wide the mirror of the lamp is
// half height of the opening above / below the middle line
float up(float x){float q=max(0.,1.-x*x);return .47*uOpen*pow(q,.62)*(1.-.18*x)-.02;}
float lo(float x){float q=max(0.,1.-x*x);return .43*uOpen*pow(q,.75)*(1.+.12*x)+.02;}
float ridge(float x){x=fract(x)*2.-1.;return 1.-x*x;}
float H(vec2 p,out vec4 tx){ // skin relief near the lids: long folds that follow the opening
  float r=length(p*vec2(.86,1.38)-vec2(0.,.03)), an=atan(p.y*1.5,p.x);
  vec2 w=vec2(vn(p*3.1+3.),vn(p*3.1+9.))-.5;
  tx=texture2D(uSkin,p*.135+w*.015);
  float f=r+.34*w.x+.07*sin(an*3.+1.)+.10*(vn(p*7.)-.5);
  float near=smoothstep(3.6,.7,r);
  float br=vn(p*vec2(2.1,3.7)+17.); float h=.15*ridge(f*3.1+.15)*near*(.35+.9*br)+.060*ridge(f*7.3+.9*w.y+.3)*near*(1.3-br)+.15*tx.b;
  float y=p.y>0.?p.y-up(clamp(p.x,-1.,1.)):-p.y-lo(clamp(p.x,-1.,1.)); float k=smoothstep(1.25,.8,abs(p.x));
  h+=.17*exp(-pow((y-.105)/.075,2.))*k*(p.y>0.?1.25:.8)-.10*exp(-pow((y-.24)/.035,2.))*k;            // swollen lid and the crease behind it
  return h;
}
void main(){
  vec2 p=uInv*(gl_FragCoord.xy-uC); float R=length(p*vec2(.8,1.)); float A=uFade*(1.-smoothstep(uR*.55,uR,R)); if(A<.003)discard;
  float x=p.x,yu=up(clamp(x,-1.,1.)),yl=-lo(clamp(x,-1.,1.)); float in1=min(yu-p.y,p.y-yl); float px=1.5*length(uInv[0]);
  float inside=abs(x)<1.&&uOpen>.01?smoothstep(-px,px,in1):0.;
  vec3 col=vec3(0.);
  vec3 L=uL-vec3(p,.0); float d2=dot(L,L);
  if(inside<1.){
    vec4 t0,t1,t2; const float e=.012; float h=H(p,t0),hx=H(p+vec2(e,0.),t1),hy=H(p+vec2(0.,e),t2);
    vec3 n=normalize(vec3(-(hx-h)/e*1.35-t0.r*2.0,-(hy-h)/e*1.35-t0.g*2.0,1.));
    vec3 l=normalize(L-vec3(0.,0.,h)); float dif=max(0.,dot(n,l)),bk=max(0.,dot(n,normalize(l+vec3(0.,0.,1.))));
    float at=uLI/(d2+.35); float occ=smoothstep(.10,.34,h+.05);
    vec3 alb=mix(vec3(.040,.066,.090),vec3(.135,.165,.180),smoothstep(.45,1.2,t0.b))*(.72+.5*t0.a);
    float wi=smoothstep(1.02,.94,abs(x)); alb=mix(alb,vec3(.20,.13,.11),.55*smoothstep(.16,.0,-in1)*step(.02,uOpen)*wi);              // the wet rim of the lid
    col=alb*vec3(1.,.70,.40)*dif*at*occ*1.75; col+=vec3(1.,.78,.5)*pow(bk,46.)*at*.42*(.4+t0.a)*occ; 
    float wet=exp(-pow((in1+.018)/.012,2.))*step(p.y,.1)*wi; col+=vec3(1.,.8,.55)*wet*at*.5*smoothstep(.4,.9,bk)*step(.05,uOpen);
    col*=uSkinG;
    // the first lights of the skin
    if(uWave>0.){ float r=length(p); for(int k=0;k<2;k++){ float s=k==0?17.:7.; vec2 c=p*s,i=floor(c),o=h22(i+float(k)*31.),f=fract(c)-.2-.6*o; float hh=h21(i+5.+float(k)*9.); float on=step(.42,hh);
        float fr=uWave-r*(1.+.25*hh); float g=smoothstep(0.,.10,fr)*(.24+.20*exp(-fr*2.2)+.35*sin(uT*2.+hh*40.)); float q=dot(f,f); 
        col+=mix(vec3(.10,.72,1.),vec3(.45,1.,.62),step(.86,hh))*on*max(0.,g)*(exp(-q*(k==0?90.:260.))*(1.2+4.*hh*hh))*(k==0?.8:2.2); }
      float rn=vn(p*2.3+uT*.2); float ring=exp(-pow((uWave-r+.7*(rn-.5))/.10,2.)); col+=vec3(.03,.36,.55)*ring*(.02+.55*pow(clamp(t0.b*.8,0.,1.),4.))*uGlow; col*=1.-.55*smoothstep(0.,1.2,uWave-r); }
  }
  if(inside>0.){
    vec2 q=p-vec2(.0,.015); float RR=1.16, z=sqrt(max(.02,RR*RR-dot(q,q))); vec3 n=normalize(vec3(q,z));
    vec2 g=q-uGaze; // the iris lies deeper than the cornea
    float ir=length(g), an=atan(g.y,g.x), IR=.455;
    vec2 pq=g/vec2(1.42,1.); pq.y+=.09*g.x*g.x; float pr=length(pq), P=uPupil; float pup=smoothstep(P+.012,P-.012,pr+.010*vn(vec2(an*7.,2.)));
    float u=clamp((ir-P)/(IR-P),0.,1.);
    float fa=an+.045*sin(ir*19.+vn(vec2(an*3.,1.))*4.);
    float f1=vn(vec2(fa*26.,ir*5.)),f2=vn(vec2(fa*61.+9.,ir*9.)),f3=vn(vec2(fa*13.+3.,ir*17.)); float fib=pow(f1,1.5)*.9+pow(f2,2.)*.75+.35*f3;
    vec3 iris=mix(vec3(.23,.105,.030),vec3(.085,.105,.10),smoothstep(.15,.95,u+.25*(f3-.5)))*(.25+1.5*fib);
    iris+=vec3(.42,.21,.06)*exp(-pow((u-.16-.07*f1)/.10,2.))*(.35+fib); iris*=1.-.75*smoothstep(.80,1.,u);
    vec3 l=normalize(L-vec3(0.,0.,z-.9)); float dif=max(0.,dot(n,l)); 
    float ca=max(0.,dot(normalize(g+1e-4),-normalize(uL.xy+1e-4))); float caus=pow(ca,2.5)*smoothstep(.1,.42,ir);    // light gathered by the cornea on the far side
    float at=uLI/(d2+.35);
    vec3 ball=iris*(.35*dif+1.9*caus+.12)*at*vec3(1.,.80,.58);
    vec3 glow=mix(vec3(.02,.42,.70),vec3(.35,1.,.95),fib*fib)*(.04+.95*fib*fib*fib)*smoothstep(1.02,.7,u); ball=mix(ball,ball*.45,uGlow*mix(uGlow,1.,uSp)); ball+=glow*uGlow*(.30+1.2*exp(-u*4.5));
    ball*=1.-pup;
    ball+=vec3(.03,.5,.75)*uGlow*exp(-pow((pr-P)/.014,2.))*1.1;
    float scl=smoothstep(IR-.012,IR+.02,ir); float vein=pow(ridge(fbm(p*vec2(5.,9.)+vec2(fbm(p*6.),0.))*2.6),14.);
    vec3 sc=mix(vec3(.060,.040,.030),vec3(.085,.020,.012),vein*.5)*(.10+.9*dif)*at*(.7+.6*fbm(p*3.)); sc*=mix(1.,.35,smoothstep(.0,.35,ir-IR)); ball=mix(ball,sc,scl);
    ball*=1.-.82*smoothstep(.17,.0,yu-p.y)*step(0.,p.y+.2);                                                       // shadow of the upper lid
    ball*=smoothstep(-.02,.07,in1);
    // the mirror of the wet cornea: the lamp, its cord, a trace of water light
    vec3 h=normalize(l+vec3(0.,0.,1.)); vec2 hp=(n.xy-h.xy*mix(.50,.92,uSp)); vec2 hq=hp*vec2(30.,21.)*mix(1.55,1.,uSp); float sp=exp(-dot(hq,hq)); 
    ball+=vec3(1.,.70,.36)*(sp*mix(5.,9.,uSp)+.35*uSp*exp(-dot(hp,hp)*70.)+.10*(1.-uSp)*exp(-dot(hp,hp)*190.))*min(at,3.)*.8; ball+=vec3(1.,.75,.45)*exp(-pow(hp.x*150.,2.))*step(0.,hp.y)*exp(-hp.y*5.)*.30*min(at,3.);
    ball+=vec3(.02,.10,.16)*smoothstep(.35,.95,n.y+.35+.05*sin(q.x*9.+uT))*.35*(.3+uGlow);
    float line=exp(-pow((p.y-yl-.022-.004*sin(x*30.))/.010,2.)); ball+=vec3(1.,.80,.55)*line*at*.35*smoothstep(1.,.3,abs(x-uL.x*.25));
    col=mix(col,ball,inside);
  }
  gl_FragColor=vec4(col*A,A);
}`;
