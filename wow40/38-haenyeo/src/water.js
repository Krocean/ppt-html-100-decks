// The sea. One set of uniforms and one set of formulas for every material, so that the water, the bodies and the letters are in the same light.
export const HEAD = /* glsl */`
precision highp float; precision highp sampler2D;
uniform float uT, uTan, uAsp, uLens, uCrit, uChop, uExpo, uSunUp, uCaus, uClear, uHaze, uSkyK, uThin;
uniform vec3 uC, uRt, uUp, uFw, uSun, uSunW, uA, uB, uWat, uSkyT, uSkyM, uSkyH, uSunC;
uniform vec2 uPx;
uniform sampler2D tSea, tNoi, tLine;
uniform vec4 uSafe[6]; uniform float uSafeK[6];
/* what drifts keeps clear of the words */
float safe(vec2 s){ float a=1.; for(int i=0;i<6;i++){ vec2 q=abs(s-uSafe[i].xy)-uSafe[i].zw; a*=1.-uSafeK[i]*(1.-smoothstep(.0,.10,length(max(q,0.)))); } return a; }
vec2 scr(){ return (gl_FragCoord.xy*uPx*2.-1.)*vec2(uAsp,1.); }
float lineY(float x){ return texture(tLine, vec2(x/uAsp*.4+.5,.5)).r; }
/* height of the lens above the water at this pixel, in half screens: < 0 is under water */
float lensH(vec2 s){ return s.y*max(uUp.y,.0)+uC.y/uLens-lineY(s.x); }
/* light scattered into the eye along s metres of water, from depth y0 in direction d */
vec3 inscat(float y0, vec3 d, float s){
  vec3 k=max(uB-uA*d.y, vec3(.010));
  float f=max(dot(d,uSunW),0.); f*=f; f*=f;
  return uWat*exp(uA*min(y0,0.))*(1.-exp(-k*s))/k*uB*(1.+uSunUp*.9*f*f);
}
/* on the long glide from page 4 to page 5 the light travels with the eye: uFol = eye minus its place on page 4 (xy) and on page 5 (zw), uFolK = 0..1 from the first net of light to the second. The body, the kelp and the air do the rushing by */
uniform vec4 uFol; uniform vec2 uFolK;
vec2 seaN1(vec2 p, float k){
  vec4 a=texture(tSea,p*.083+vec2(.011,.007)*uT), b=texture(tSea,p.yx*vec2(-.217,.217)+vec2(-.019,.013)*uT);
  vec2 g=(a.xy-.5)*1.15+(b.yx-.5)*vec2(-1.,1.)*.75*k; return g*uChop;
}
vec2 seaN(vec2 p, float k){ if(uFolK.y<=0.) return seaN1(p,k); return mix(seaN1(p-uFol.xy,k),seaN1(p-uFol.zw,k),uFolK.x); }
float caus1(vec2 p, float lod){
  float a=textureLod(tSea,p*.23+vec2(.021,.013)*uT,lod).w, b=textureLod(tSea,p*-.19+vec2(.017,-.019)*uT+.37,lod).w; return min(a,b);
}
float caus(vec2 p, float sc, float lod){ if(uFolK.y<=0.) return caus1(p*sc,lod); return mix(caus1((p-uFol.xy)*sc,lod),caus1((p-uFol.zw)*sc,lod),uFolK.x); }
vec3 sky(vec3 d, float cl){
  float e=max(d.y,0.), m=max(dot(d,uSun),0.);
  vec3 c=mix(uSkyH,uSkyM,smoothstep(0.,.22,e)); c=mix(c,uSkyT,smoothstep(.12,.95,e));
  if(cl>0.){ vec2 q=d.xz/(e+.16); float n=texture(tNoi,q*vec2(.055,.11)+vec2(.0016,.0)*uT).x*.62+texture(tNoi,q*vec2(.17,.31)+vec2(.003,.001)*uT).y*.38; float k=smoothstep(.47,.74,n)*cl*smoothstep(.0,.12,e); c=mix(c,uSkyH*1.05+uSunC*(.10+.55*pow(m,6.)),k*.62); }
  float hz=exp(-e*7.); c+=uSunC*(.34*pow(m,7.)*(.25+hz)+(cl<0.?0.:.42*pow(m,60.)+1.5*pow(m,700.))); 
  if(cl>=0.) c+=uSunC*16.*smoothstep(.99945,.99972,m);
  return c;
}
/* the far shore: a wide old volcano, and small cones in front of it */
float shore(float a){ float u=abs(a-.60); float h=.165*exp(-pow(u*2.0,1.25))-.012*exp(-pow(u*22.,2.))+.006*(texture(tNoi,vec2(a*.9,.61)).x-.5); h+=.014*texture(tNoi,vec2(a*.11,.21)).x; h=max(h,.034*exp(-pow((a+.62)*7.,2.))+.022*exp(-pow((a+.40)*9.,2.))); return h-.004; }
float glassY(vec2 s){ return uC.y+s.y*uLens*max(uUp.y,0.); }
vec3 medium(vec3 col, vec3 wp, float sd){
  vec3 r=wp-uC; float s=length(r); vec3 d=r/s; s=max(s-uLens/uTan*.98,0.);
  if(sd<0.){ if(wp.y>.012&&uUp.y<.9) discard; return col*exp(-uB*s*uClear)+inscat(min(glassY(scr()),0.),d,s*uThin); }
  if(wp.y<0.){ float w=-wp.y/max(-d.y,.05); vec3 wc=uWat*.45; col=mix(wc,col,exp(-w*vec3(4.2,2.6,2.5))); }
  return mix(col,uSkyH*.9,1.-exp(-s*uHaze));
}
vec3 down(vec3 p, vec3 n){ /* sunlight that reaches a surface under water, with the net of light in it */
  float l=max(dot(n,uSunW),0.); vec2 q=p.xz-uSunW.xz/max(uSunW.y,.2)*p.y; float c=caus(q,1.,clamp(-p.y*.22,0.,4.));
  return exp(uA*min(p.y,0.))*(l*(.42+uCaus*2.6*c)*(uSunC*.55+.45)+.0);
}
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
uniform vec4 uGlow; uniform vec3 uGlowC;
vec3 glow(vec3 p, vec3 n){ vec3 l=uGlow.xyz-p; float d2=dot(l,l); return uGlowC*uGlow.w*(max(dot(n,l)/sqrt(d2),0.)*.9+.1)/(d2*60.+.25); }
`;

export const TILE_SEA = /* glsl */`
precision highp float; varying vec2 vUv; uniform float uSeed;
highp uint hu(highp uint x){x^=x>>16;x*=0x7feb352du;x^=x>>15;x*=0x846ca68bu;x^=x>>16;return x;}float h1(float n){return float(hu(uint(int(floor(n*64.+.5))+7919))>>8)/16777216.;}
vec2 h2(vec2 p){ vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); q+=dot(q,q.yzx+33.33); return fract((q.xx+q.yz)*q.zy); }
void main(){ vec2 g=vec2(0.); float h=0.; 
  for(int i=0;i<56;i++){ float f=float(i); float r=1.+floor(pow(h1(f+3.),1.6)*17.); float a=(h1(f*1.7)-.5)*2.6+.6; vec2 k=floor(vec2(cos(a),sin(a))*r+.5); float l=length(k); if(l<.5) continue; float am=.055/pow(l,1.12); float ph=dot(k,vUv)*6.28318+h1(f*3.3)*6.28318; float s=sin(ph),c=cos(ph); float q=exp(s-1.); h+=am*q; g+=k*am*q*c*1.0; }
  float e=1e9,e2=1e9; const float N=7.; vec2 u=vUv; u+=.018*vec2(sin(u.y*6.28318*3.+1.),cos(u.x*6.28318*2.)); u*=N; vec2 b=floor(u);
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 c=b+vec2(float(x),float(y)); vec2 o=h2(mod(c,N)+uSeed)*.9+.05; vec2 d=c+o-u; float m=dot(d,d); if(m<e){e2=e;e=m;} else if(m<e2) e2=m; }
  float w=sqrt(e2)-sqrt(e); float k=exp(-90.*w*w)*.8+exp(-7.*w)*.3;
  gl_FragColor=vec4(g*.55+.5,h,k); }`;

export const TILE_NOISE = /* glsl */`
precision highp float; varying vec2 vUv;
vec2 h2(vec2 p){ vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); q+=dot(q,q.yzx+33.33); return fract((q.xx+q.yz)*q.zy); }
float gn(vec2 p, float N, float s){ vec2 i=floor(p),f=p-i,u=f*f*f*(f*(f*6.-15.)+10.); float r[4]; for(int k=0;k<4;k++){ vec2 o=vec2(float(k&1),float(k>>1)); float a=h2(mod(i+o,N)+s).x*6.28318; r[k]=dot(vec2(cos(a),sin(a)),f-o); } return mix(mix(r[0],r[1],u.x),mix(r[2],r[3],u.x),u.y); }
float fb(vec2 p, float N, float s){ float a=1.,v=0.; for(int i=0;i<5;i++){ v+=a*gn(p*N,N,s); N*=2.; a*=.52; s+=9.; } return v*.62+.5; }
void main(){ float e=9.,id=0.; const float N=24.; vec2 u=vUv*N,b=floor(u);
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 c=b+vec2(float(x),float(y)); vec2 o=h2(mod(c,N)+5.); vec2 d=c+.15+o*.7-u; float r=.22+.36*o.y*o.x; float m=length(d)/r; if(m<e){ e=m; id=o.x; } }
  gl_FragColor=vec4(fb(vUv,4.,1.),fb(vUv,5.,40.),fb(vUv,8.,80.),clamp(e*.5,0.,1.)); }`;

export const WORLD = /* glsl */`
uniform float uRay, uRn, uSkyCl, uGlit; uniform vec4 uMoon;

void main(){
  vec2 s=scr(); float sd=lensH(s); vec3 d=normalize(uRt*s.x*uTan+uUp*s.y*uTan+uFw); vec3 c;
  float men=exp(-pow(sd*46.,2.));
  if(sd<0.){
    float oy=min(glassY(s),-.05), T=90.; vec3 p; 
    d=normalize(d+uUp*men*-.25);
    c=vec3(0.);
    if(d.y>.004){
      T=min(-oy/d.y,90.); p=vec3(uC.x,oy,uC.z)+d*T; float f=1./(1.+T*.035);
      vec2 g=seaN(p.xz,f)*mix(.55,1.,f); vec3 n=normalize(vec3(-g.x,1.,-g.y)); float cs=max(dot(d,n),1e-3), sn=sqrt(max(1.-cs*cs,0.)), r=sn/uCrit;
      vec3 rf=d-2.*cs*n; rf.y=-abs(rf.y); vec3 cr=inscat(-.02,normalize(rf),40.)*vec3(.55,.92,1.);
      vec3 sk=vec3(0.); float F=1.;
      if(r<1.06){ vec3 tn=(d-n*cs)/uCrit; vec3 rr=vec3(r)*vec3(1.030,1.,.972); 
        vec3 w=vec3(1.)-smoothstep(vec3(.965),vec3(1.012),rr); float q=min(r,.9995); vec3 od=normalize(tn*(q/max(r,1e-3))+n*sqrt(1.-q*q)); od.y=max(od.y,.002); sk=sky(od,uSkyCl)*uSkyK, uThin; 
        sk*=1.+.9*exp(-pow((r-.93)*13.,2.)); F=pow(1.-sqrt(max(1.-q*q,0.)),5.); c=mix(cr,sk*(1.-F)+cr*F,w); }
      else c=cr;
      c+=uSunC*.05*exp(-pow((r-1.)*9.,2.))*uSunUp;
      c*=exp(-uB*T*uClear)*smoothstep(.0,.03+.03*uLens,d.y);
    }
    c+=inscat(oy,d,T);
    if(uRay>0.){ float L=min(T,uRay>1.?20.:15.), dt=L/uRn, j=.5, a=0.; vec2 sl=uSunW.xz/max(uSunW.y,.25); vec3 acc=vec3(0.);
      for(int i=0;i<8;i++){ float wi=min(uRn-float(i),1.); if(wi<=0.) break; float t=(float(i)+j)*dt; float y=oy+d.y*t; vec2 q=uC.xz+d.xz*t-sl*y; float k=caus(q,.34,2.2); acc+=pow(k,1.6)*exp(uA*y*.8-uB*t)*dt*wi; }
      float ph=.25+1.4*pow(max(dot(d,uSunW),0.),3.); c+=acc*uRay*ph*uWat*1.5*(uSunC*.5+.5)*mix(.40,1.,safe(s)); }
  } else {
    float oy=max(uC.y,.05); 
    if(d.y>-.0005){ c=sky(d,uSkyCl); float a=atan(d.x,-d.z), h=shore(a), e=d.y; float w=smoothstep(h+.0016,h-.0016,e); vec3 m=mix(uSkyM*.30+uSkyT*.25,uSkyH*.80,exp(-e*26.)*.85+.05); c=mix(c,m,w*.88);
      if(uMoon.w>0.){ vec2 q=(s-uMoon.xy)/uMoon.z; float r=length(q), k=smoothstep(1.02,.97,r); vec4 cr=texture(tNoi,q*.13+.3); float lit=.74+.36*cr.x-.30*smoothstep(.50,.66,cr.y)+.10*(1.-r*r); c=mix(c,mix(uSkyM*1.05,vec3(1.,1.02,.95),.82)*lit,k*uMoon.w); c+=vec3(.5,.6,.55)*uMoon.w*exp(-max(r-1.,0.)*2.6)*.16*(1.-k); } }
    else { float T=min(oy/-d.y,4000.); vec3 p=uC+d*T; float f=1./(1.+T*.05); vec2 g=seaN(p.xz,f)*mix(.14,.62,f); g+=(texture(tSea,p.xz*vec2(.63,.71)+vec2(.05,-.04)*uT).xy-.5)*.42*uChop/(1.+T*.16); g+=(texture(tSea,p.zx*vec2(1.9,-1.7)+vec2(-.09,.07)*uT).yx-.5)*.20*uChop/(1.+T*.4); vec3 n=normalize(vec3(-g.x,1.,-g.y)); float cs=max(dot(-d,n),0.); float F=.02+.98*pow(1.-cs,5.); vec3 r=reflect(d,n); r.y=abs(r.y)+.02; vec3 sk=sky(normalize(r),oy>5.?-1.:0.);
      vec3 b=uWat*(.42+.9*texture(tSea,p.xz*.083).z); c=mix(b,min(sk,vec3(uGlit)),F); c=mix(c,uSkyH*.95,smoothstep(120.,3500.,T)*.7);
      if(oy>5.){ float az=atan(d.x,-d.z)-atan(uSun.x,-uSun.z), tn=-d.y; float w=.035+.16*smoothstep(.05,.55,tn); vec2 q=vec2(d.x/tn*.30,1./tn*2.3); float sp=texture(tNoi,q*vec2(.31,.83)+vec2(.006,.021)*uT).x+texture(tNoi,q*vec2(-.52,1.31)+vec2(.011,-.017)*uT).y; float g2=exp(-pow(az/w,2.))*(.08+1.9*smoothstep(1.06,1.22,sp))*exp(-tn*2.6); c+=uSunC*g2*.95; } }
  }
  /* the skin of the water on the glass: it climbs a little, bends the light, and holds a bright thread */
  float has=smoothstep(.2,.8,uUp.y), sq=texture(tNoi,vec2(s.x*.21+uT*.012,uT*.01)).x; float th=.020+.030*smoothstep(.42,.66,sq);
  float bd=smoothstep(th,th*.35,sd)*step(0.,sd), dk=exp(-pow((sd-th*.55)/(th*.33),2.));
  c=mix(c,mix(uSkyH*.55+uWat*.5,uWat*1.1,smoothstep(0.,th,sd)),bd*.85*has); c*=1.-.55*dk*has;
  c+=(uSkyH*.9+vec3(.12))*has*(exp(-pow((sd+.0015)*300.,2.))*1.1+exp(-pow((sd-th)*260.,2.))*.35*step(0.,sd)+.30*exp(-pow((sd+.022)*70.,2.))*smoothstep(.45,.6,sq));
  gl_FragColor=vec4(max(c,0.),1.);
}`;
