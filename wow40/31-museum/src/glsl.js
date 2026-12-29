/* glsl.js : 이 방의 빛과 재질. 빛 두 개(A, B)는 구멍(gobo)과 그림자와 부피를 가진다. */
export const LIGHT = `
uniform mat4 LM[2]; uniform vec3 LP[2]; uniform vec3 LC[2]; uniform vec4 LB[2]; uniform vec4 LR[2]; uniform vec4 LT[2]; uniform vec4 LF[2];
uniform sampler2D tAtlas, tS0, tS1; uniform float uTime;
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+vec2(1,1)),f.x),f.y);}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
// the hole the light comes through. ex: extra softness (for the air)
float gobo(int i, vec2 q, float ex){
  vec4 B=LB[i],R=LR[i]; vec2 p=q-B.xy; float c=cos(R.x),s=sin(R.x); p=mat2(c,-s,s,c)*p; vec2 a=abs(p)-B.zw;
  float db=length(max(a,0.))+min(max(a.x,a.y),0.), de=(length(p/max(B.zw,vec2(1e-4)))-1.)*min(B.z,B.w), d=mix(db,de,R.z), w=R.y+ex, m=min(B.z,B.w);
  float g=(1.-smoothstep(-w,w,d))*(ex>0.?min(1.,(m+R.y)/(m+w)*1.4):1.);
  if(R.w>.001&&g>.001){vec2 t=q*.5+.5; float k=textureLod(tAtlas,LT[i].xy+vec2(t.x,1.-t.y)*LT[i].zw,ex>0.?1.6:.0).r; k*=step(0.,t.x)*step(t.x,1.)*step(0.,t.y)*step(t.y,1.); g*=mix(1.,k,R.w);}
  return g;
}
float shadowTap(int i, vec3 u){return i==0?step(u.z,texture2D(tS0,u.xy).r):step(u.z,texture2D(tS1,u.xy).r);}
// how much of light i arrives at P (hole, falloff, shadow). mode 0: surface (soft shadow), 1: air (one tap)
float reach(int i, vec3 P, float bias, float ex, vec2 fc, int mode){
  if(LC[i].r+LC[i].g<1e-4) return 0.;
  vec4 c=LM[i]*vec4(P,1.); if(c.w<=.02) return 0.; vec3 q=c.xyz/c.w; float g=gobo(i,q.xy,ex); if(g<.0008) return 0.;
  float d=distance(P,LP[i]); g*=(LF[i].x*LF[i].x)/(LF[i].x*LF[i].x+d*d);
  vec3 u=vec3(q.xy*.5+.5,q.z*.5+.5-bias*.3/(c.w*c.w));
  if(any(greaterThan(abs(u.xy-.5),vec2(.5)))) return g;
  if(mode==1) return g*shadowTap(i,u);
  float s=0., a=ign(fc)*6.2831, r=LF[i].y*(.0011); for(int k=0;k<6;k++){float f=float(k),an=a+f*2.39996,l=r*sqrt((f+.5)/6.)*2.; s+=shadowTap(i,vec3(u.xy+vec2(cos(an),sin(an))*l,u.z));} return g*s/6.;
}`;
/** 흙벽 한 장: rg 기울기, b 높이, a 얼룩. 이어 붙는 무늬 */
export const PLASTER = `
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float pn(vec2 p,vec2 r){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);vec2 a=mod(i,r),b=mod(i+1.,r);return mix(mix(h2(a),h2(vec2(b.x,a.y)),f.x),mix(h2(vec2(a.x,b.y)),h2(b),f.x),f.y);}
float fb(vec2 u,vec2 r){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*pn(u*r,r);r*=2.;u+=.17;a*=.5;}return s;}
float H(vec2 u){vec2 w=vec2(fb(u,vec2(3.)),fb(u+.4,vec2(3.)))-.5; vec2 v=u+w*.10; float t=fb(v,vec2(4.,26.)); // the trowel goes sideways
  float r=1.-abs(fb(v+.3,vec2(3.,9.))*2.-1.); float gr=pn(u*256.,vec2(256.))*.6+pn(u*512.,vec2(512.))*.4; float pit=smoothstep(.80,.93,pn(u*90.+w*6.,vec2(90.)));
  vec2 c=u*vec2(34.,60.); vec2 ci=floor(c); float st=0.; { vec2 cf=fract(c)-.5; float a=h2(mod(ci,vec2(34.,60.))); float an=(h2(ci+7.)-.5)*1.4; cf=mat2(cos(an),-sin(an),sin(an),cos(an))*cf; st=step(.72,a)*(1.-smoothstep(.03,.09,abs(cf.y)))*(1.-smoothstep(.25,.4,abs(cf.x))); }
  return t*.55+r*r*.42+gr*.045-pit*.10+st*.05; }
void main(){vec2 e=vec2(1./1024.,0.);float h=H(vUv);vec2 g=vec2(H(vUv+e)-h,H(vUv+e.yx)-h)*1024./64.; gl_FragColor=vec4(clamp(g*.5*.35+.5,0.,1.),h*.8,fb(vUv+.7,vec2(5.)));}`;
export const ROOM_V = `attribute float kind; varying vec3 vP,vN; varying float vK; uniform mat4 uTilt; void main(){vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;vN=normalize(mat3(modelMatrix)*normal);vK=kind;gl_Position=projectionMatrix*viewMatrix*p;}`;
export const ROOM_F = `varying vec3 vP,vN; varying float vK; uniform sampler2D tPl; uniform vec3 uAmb,uFill,uFillD; uniform float uGrid,uEye,uStars; uniform vec4 uFig[2];
${LIGHT}
void main(){
  vec3 N=normalize(vN),V=cameraPosition-vP; float dist=length(V); V/=dist; vec3 T,Bt; vec2 uv; vec3 an=abs(N);
  if(an.y>.6){uv=vP.xz;T=vec3(1,0,0);Bt=vec3(0,0,1);} else if(an.x>an.z){uv=vP.zy;T=vec3(0,0,1);Bt=vec3(0,1,0);} else {uv=vP.xy;T=vec3(1,0,0);Bt=vec3(0,1,0);}
  bool fl=vK>.5&&vK<1.5, pl=vK>1.5&&vK<2.5, ce=vK>2.5;
  vec4 a=texture2D(tPl,uv*(fl||pl?.31:.235)),b=texture2D(tPl,uv.yx*.97+.37); vec2 g=(a.rg-.5)*2.+(b.rg-.5)*1.1; float amp=fl?.55:pl?.16:1.; vec3 n=normalize(N-(T*g.x+Bt*g.y)*amp);
  vec3 wall=mix(vec3(.150,.081,.036),vec3(.245,.140,.066),smoothstep(.25,.75,a.a)); wall*=.30+1.25*a.b*(.6+.8*b.b); wall=mix(wall,wall*vec3(1.25,1.12,.9),smoothstep(.55,.8,b.b)*.5);
  vec3 flo=mix(vec3(.050,.027,.015),vec3(.092,.052,.029),a.a)*(.6+.7*a.b); vec3 al=fl?flo:pl?vec3(.040,.022,.013)*(.8+.4*a.a):ce?wall*.35:wall; float ro=fl?.52:pl?.30:.86;
  float ao=1.; if(fl||pl) for(int i=0;i<2;i++){vec2 d=vP.xz-uFig[i].xy; float r=dot(d,d); ao*=1.-.78*exp(-r*(pl?16.:9.));}
  vec3 c=vec3(0.); vec2 fc=gl_FragCoord.xy;
  for(int i=0;i<2;i++){ vec3 L=LP[i]-vP; L=normalize(L); float nl=dot(n,L); if(nl<=0.||dot(N,L)<=0.) continue; float r=reach(i,vP,.02,0.,fc,0); if(r<=0.) continue;
    vec3 Hh=normalize(L+V); float nh=max(dot(n,Hh),0.),a2=ro*ro*ro*ro,dn=nh*nh*(a2-1.)+1.,D=a2/(3.1416*dn*dn),f=.04+.96*pow(1.-max(dot(V,Hh),0.),5.);
    c+=LC[i]*r*nl*(al+vec3(D*f*.25)); }
  float up=n.y*.5+.5; c+=al*(uAmb*(.5+.8*up)+uFill*max(dot(n,uFillD),0.))*ao;
  if(uGrid>.001&&fl){vec2 q=vP.xz+vec2(.5,.55); vec2 w=fwidth(q)*1.1+.006; vec2 e=abs(fract(q-.5)-.5); float l=1.-min(smoothstep(0.,w.x,e.x),smoothstep(0.,w.y,e.y)); c+=c*l*3.*uGrid+vec3(.030,.019,.010)*l*uGrid;}
  if(ce&&uStars>.001){vec2 q=vP.xz*5.; vec2 id=floor(q); float h=h12(id); vec2 o=vec2(h12(id+3.1),h12(id+8.7))*.7+.15; float d=length(fract(q)-o); c+=vec3(1.,.78,.5)*step(.62,h)*smoothstep(.09+fwidth(q.x),.02,d)*(.35+.65*sin(uTime*.5+h*60.)*.5+.3)*uStars;}
  gl_FragColor=vec4(c,dist);
}`;
export const FIG_V = `attribute vec2 oct, ac; varying vec3 vP,vN,vO; varying vec2 vA; void main(){vec3 n=vec3(oct,1.-abs(oct.x)-abs(oct.y)); if(n.z<0.) n.xy=(1.-abs(n.yx))*vec2(n.x<0.?-1.:1.,n.y<0.?-1.:1.); vec4 p=modelMatrix*vec4(position,1.); vP=p.xyz; vO=position; vN=mat3(modelMatrix)*normalize(n); vA=ac; gl_Position=projectionMatrix*viewMatrix*p;}`;
export const FIG_F = `varying vec3 vP,vN,vO; varying vec2 vA; uniform sampler2D tPl; uniform vec3 uAmb,uFill,uFillD,uRim; uniform float uEye,uTone,uInk; uniform vec4 uPrint; uniform vec4 uKey,uKey2,uDot; uniform float uFig1;
${LIGHT}
void main(){
  vec3 N=normalize(vN),V=cameraPosition-vP; float dist=length(V); V/=dist; vec2 fc=gl_FragCoord.xy;
  vec3 w=abs(N); w=max(w*w-.03,0.); w/=w.x+w.y+w.z; float ld=log2(max(length(dFdx(vO)),length(dFdy(vO)))*1741.+1e-6)-.3, l2=ld+1.64; vec4 t=vec4(0.),t2=t; if(w.x>0.){t+=textureLod(tPl,vO.zy*1.7,ld)*w.x; t2+=textureLod(tPl,vO.zy*5.3+.2,l2)*w.x;} if(w.y>0.){t+=textureLod(tPl,vO.xz*1.7,ld)*w.y; t2+=textureLod(tPl,vO.xz*5.3+.2,l2)*w.y;} if(w.z>0.){t+=textureLod(tPl,vO.xy*1.7,ld)*w.z; t2+=textureLod(tPl,vO.xy*5.3+.2,l2)*w.z;}
  vec2 g=(t.rg-.5)*.05+(t2.rg-.5)*.08; vec3 T=normalize(cross(N,vec3(.31,.93,.17))),B=cross(N,T); vec3 n=normalize(N+T*g.x+B*g.y);
  float ao=vA.x, cu=(vA.y-.5)*2.; float wear=smoothstep(-.10,.55,cu+(t.a-.5)*.9+(t2.b-.35)*.5);
  vec3 F0=mix(vec3(.31,.165,.072),vec3(.66,.36,.145),wear); F0=mix(F0,F0*vec3(.72,.86,.80),smoothstep(.52,.75,t.a)*(1.-wear)*.7); F0*=mix(vec3(1.),vec3(1.12,.95,.82),uTone);
  float ro=mix(.44,.31,wear)+(t2.a-.5)*.16, a2=ro*ro*ro*ro; vec3 df=F0*.17; float so2=smoothstep(.10,.75,ao); float nv=max(dot(n,V),.02), cav=mix(.42,1.,smoothstep(-.6,.2,cu));
  vec3 c=vec3(0.);
  for(int i=0;i<2;i++){ vec3 L=normalize(LP[i]-vP); float nl=dot(n,L); if(nl<=0.) continue; float r=reach(i,vP+N*.010,.010,0.,fc,0); if(r<=0.) continue; vec3 H=normalize(L+V); float nh=max(dot(n,H),0.),dn=nh*nh*(a2-1.)+1.,D=a2/(3.1416*dn*dn),k=ro*ro*.5,G=1./((nl*(1.-k)+k)*(nv*(1.-k)+k)*4.);
    vec3 F=F0+(1.-F0)*pow(1.-max(dot(V,H),0.),5.); c+=LC[i]*r*nl*(df+F*min(D*G,14.))*mix(.55,1.,ao)*cav; }
  for(int i=0;i<2;i++){ vec4 K=i==0?uKey:uKey2; if(K.w<=0.) continue; vec3 L=normalize(K.xyz); float nl=dot(n,L); if(nl>0.){vec3 H=normalize(L+V); float nh=max(dot(n,H),0.),dn=nh*nh*(a2-1.)+1.; c+=vec3(1.,.70,.36)*K.w*nl*(df+F0*min(a2/(3.1416*dn*dn),10.)*.5)*ao*ao*cav;}}
  if(uKey.w+uKey2.w>0.){ float e=pow(1.-max(dot(n,V),0.),uTone>.5?2.6:4.2); c+=vec3(1.,.70,.36)*e*(F0+.10)*so2*smoothstep(-.45,-.05,cu)*(uKey.w*smoothstep(-.35,.5,dot(n,normalize(uKey.xyz)))*step(uKey.z,0.)+uKey2.w*smoothstep(-.35,.5,dot(n,normalize(uKey2.xyz)))); } // 뒤에서 드는 빛의 가는 테두리
  // 몸을 타고 오르던 빛의 선이 손끝과 뺨이 만나는 자리에 남는다
  if(uDot.w>0.){vec3 q=vP-uDot.xyz; float d=length(q), al=dot(q,vec3(.35,.91,-.22)), ln=dot(q,vec3(.93,-.37,0.)); c+=vec3(1.,.74,.40)*uDot.w*(df*2.+F0)*(.35*exp(-d*d/.0014)+2.6*exp(-ln*ln/9e-6)*exp(-d*d/.0060)*smoothstep(.006,-.004,al)+3.*exp(-d*d/.00005))*max(.25+.75*dot(n,V),0.);}
  // the room as a very dim lamp-lit box: what the metal mirrors
  vec3 R=reflect(-V,n); float so=ao*ao; vec3 env=uAmb*(.35+1.6*smoothstep(-.2,.9,R.y))+uFill*pow(max(dot(R,uFillD),0.),5.)*3.2+uRim*pow(1.-nv,3.)*(.35+.65*N.y);
  c+=(F0*env*1.15+df*(uAmb*(.6+.6*n.y)+uFill*max(dot(n,uFillD)*.8+.2,0.)))*so*cav;
  c=mix(c*uFig1,-vec3(clamp(.95-1.6*sqrt(max(c.g,0.)),.12,.95)),uInk);
  gl_FragColor=vec4(c,dist);
}`;
export const DEPTH_V = `void main(){gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}`;
export const DEPTH_F = `void main(){gl_FragColor=vec4(1.);}`;
/** 빛이 지나는 공기 */
export const VOL_F = `uniform sampler2D tCol; uniform mat4 uInv; uniform vec3 uCam; uniform float uFog,uFar; uniform sampler2D tPl;
${LIGHT}
void main(){
  vec4 p=uInv*vec4(vUv*2.-1.,1.,1.); vec3 rd=normalize(p.xyz/p.w-uCam); float D=min(texture2D(tCol,vUv).a,uFar); if(D<=0.) D=uFar; vec3 s=vec3(0.); ivec2 bp=ivec2(gl_FragCoord.xy)&3; int bx=bp.x^bp.y, by=bp.y; float j=(float(((bx&1)<<3)|((by&1)<<2)|((bx&2))|((by&2)>>1))+.5)/16.; const int N=22; 
  for(int k=0;k<N;k++){ float f=(float(k)+j)/float(N), t=D*f*(.35+.65*f), dt=D*(.35+1.3*f)/float(N); vec3 P=uCam+rd*t; 
    vec3 e=vec3(0.);
    for(int i=0;i<2;i++){ if(LF[i].z<=0.) continue; float r=reach(i,P,.01,LF[i].w,vec2(0.),1); if(r>0.){vec3 L=normalize(LP[i]-P); float c=dot(rd,L), ph=.35+.65*.64/pow(1.36-1.2*c,1.5); e+=LC[i]*vec3(1.,.84,.66)*r*LF[i].z*dt*ph;} }
    if(e.r>1e-6) s+=e*textureLod(tPl,P.xz*.11+vec2(uTime*.004,P.y*.13),0.).a*textureLod(tPl,P.xy*.17+vec2(P.z*.09,-uTime*.006),0.).a*4.; }
  gl_FragColor=vec4(s*uFog,1.);
}`;
export const DUST_V = `attribute vec3 pB; attribute vec4 seed; uniform float uMix,uPx,uFocus,uDust,uCoc,uShow,uShowB,uSwirl,uInk,uRoll,uH; uniform vec4 uQ[10]; uniform float uQw[10]; uniform vec3 uMouse; uniform float uAsh,uSelf; uniform vec4 uYr; varying vec4 vC; varying float vS;
${LIGHT}
void main(){
  float d=clamp(uMix*1.45-seed.w*.45,0.,1.); d=d*d*(3.-2.*d); vec3 p=mix(position,pB,d); float k=sin(d*3.14159); p+=k*uSwirl*vec3(sin(seed.x*40.+d*4.),abs(cos(seed.y*31.))*.7,cos(seed.z*37.+d*3.));
  float t=uTime; p+=vec3(sin(t*.11+seed.x*50.)+.5*sin(t*.23+seed.y*70.),sin(t*.09+seed.y*60.)+.4*sin(t*.19+seed.z*44.),cos(t*.10+seed.z*55.))*.045;
  vec4 mv=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv; float z=max(-mv.z,.05); float show=mix(step(float(gl_VertexID),uShow),step(float(gl_VertexID),uShowB),d);
  float out2=step(1999.5,float(gl_VertexID))*uInk, r=(.0008+.0019*seed.x*seed.x*seed.x)*(1.+2.1*out2)*uPx/z, coc=abs(1./z-1./uFocus)*uCoc*uPx, s=r+coc; float px=max(s,.62); float e=min(r*r/(px*px)*1.6+.02*step(2.,coc),1.6);
  vec3 c=vec3(0.); for(int i=0;i<2;i++) c+=LC[i]*reach(i,p,.02,.01,vec2(0.),1); c+=vec3(1.,.72,.40)*uSelf*1.8*step(.9965,seed.x); c=c*uDust*(.25+1.9*seed.y*seed.y)*(.75+.25*sin(t*(.4+seed.z)+seed.x*90.));
  if(uAsh>.001){ float id=float(gl_VertexID); bool now=id<7000.; float hi=now?uYr.w:id<13507.?uYr.z:id<17297.?uYr.y:uYr.x; vec3 a=now?c*vec3(1.15,.86,.60):vec3(.46,.455,.40)*dot(c,vec3(.6,.35,.2)); c=mix(c,a*hi,uAsh); }
  c=mix(c,-vec3(.8+1.4*seed.y),out2); vec2 sp=gl_Position.xy/gl_Position.w*vec2(640.,-360.); float cr=cos(uRoll),sr=sin(uRoll); sp=vec2(cr*sp.x+sr*sp.y,-sr*sp.x+cr*sp.y)+vec2(640.,360.); float qt=1.; for(int i=0;i<10;i++){ vec2 g=max(max(uQ[i].xy-sp,sp-uQ[i].zw),0.); qt*=1.-uQw[i]*(1.-smoothstep(4.,34.,length(g)-s*720./uH)); } vC=vec4(c*e*qt,1.)*show; vS=px; gl_PointSize=min(px*2.+1.5,90.); if(show<.5||z<.12||abs(vC.r)<.0006) gl_Position=vec4(2.,2.,2.,1.);
}`;
export const DUST_F = `varying vec4 vC; varying float vS; void main(){vec2 q=gl_PointCoord*2.-1.; float r=length(q); float w=clamp(2.2/vS,.08,1.); float a=1.-smoothstep(1.-w,1.,r); if(a<=0.) discard; gl_FragColor=vec4(vC.rgb*a,0.);}`;
/** 글자가 뚫린 벽: grow 0 = 글자만, 1 = 벽 전체가 빛 */
export const WALL_F = `varying vec3 vP,vN; varying float vK; varying vec2 vU; uniform vec4 uSlot; uniform float uGrow,uGain; uniform sampler2D tPl; uniform vec3 uFill,uFillD,uRim;
${LIGHT}
void main(){ vec2 uv=uSlot.xy+vec2(vU.x,1.-vU.y)*uSlot.zw; float a=texture2D(tAtlas,uv).r,b=textureLod(tAtlas,uv,5.).r,n=texture2D(tPl,vP.xy*.4).a; float m=smoothstep(.35,.65,a); float o=clamp(uGrow*2.6-1.*(1.-clamp(b*2.2,0.,1.))-n*.55,0.,1.); o=o*o*(3.-2.*o); float r=length((vU-.5)*vec2(1.35,1.3)); o*=smoothstep(.62,.04,r); vec3 c=(vec3(1.,.74,.42)*uGain*m*(1.25-.9*r*r)*(1.+.5*o)+vec3(1.,.60,.26)*o*(.22+.70*exp(-r*r*14.)))*(.75+.5*n); gl_FragColor=vec4(c,distance(vP,cameraPosition)); }`;
export const WALL_V = `varying vec3 vP,vN; varying float vK; varying vec2 vU; void main(){vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;vU=uv;vN=normal;vK=0.;gl_Position=projectionMatrix*viewMatrix*p;}`;
/** 큰 말: 빛이 왼쪽에서 지나가며 밝히고, 나갈 때는 먼지로 삭는다 */
export const WORD_F = `varying vec3 vP,vN; varying float vK; varying vec2 vU; uniform vec4 uSlot,uCol; uniform vec3 uRv; uniform vec2 uAsp,uPool; uniform float uTime; uniform sampler2D tAtlas,tPl;
void main(){ vec2 q=vec2(vU.x,1.-vU.y); float n=texture2D(tPl,vU*uAsp*vec2(.9,.9)+.13).a, g=texture2D(tPl,vU*uAsp*2.6).b; 
  float out1=clamp((uRv.y*1.5-n*.9-(q.x)*.35)*4.,0.,1.); vec2 lift=vec2(-.012,.05)*out1*out1*vec2(g*2.-1.,1.); float a=texture2D(tAtlas,uSlot.xy+(q+lift*vec2(1.,1.))*uSlot.zw).r; if(q.y+lift.y>1.||q.x+lift.x<0.) a=0.;
  float x=uRv.x*1.6-.35; float in1=1.-smoothstep(x-.12,x+.22,q.x+n*.25-.12); float edge=exp(-pow((q.x-x+.02)*9.,2.))*step(uRv.x,.999);
  float dust=step(.62*out1,fract(g*7.3+n*3.1)); a*=in1*mix(1.,dust,step(.001,out1))*(1.-out1); if(uRv.z>0.){float x2=uRv.z*1.6-.35; a*=smoothstep(x2-.12,x2+.22,q.x+n*.25-.12); edge+=exp(-pow((q.x-x2-.05)*9.,2.));} if(a<.003) discard;
  float pool=.80+.42*exp(-dot((q-uPool)*uAsp,(q-uPool)*uAsp)*1.6); vec3 c=uCol.rgb*(.62+.62*g)*pool*(1.+edge*1.6+out1*1.2); gl_FragColor=vec4(c*a,a*uCol.a); }`;
/** 덜어 낼 진열장(받침과 유리) */
export const CASE_V = `attribute vec4 inst; varying vec3 vP,vN; varying vec3 vL; varying float vS; uniform float uKeep; uniform vec3 uDim; void main(){ float s=clamp((uKeep*1.12-inst.w)*9.,0.,1.); s=s*s*(3.-2.*s); vS=s; vec3 p=position*uDim; p.y=p.y*max(s,.0001); p.y-= (1.-s)*.02; vL=position; vN=normal; vP=p+vec3(inst.x,0.,inst.y); vP.y+=inst.z*s; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); if(s<.002) gl_Position=vec4(2.,2.,2.,1.);}`;
export const CASE_F = `varying vec3 vP,vN,vL; varying float vS; uniform float uGlass; uniform vec3 uAmb,uFill,uFillD;
${LIGHT}
void main(){ vec3 V=cameraPosition-vP; float dist=length(V); V/=dist; vec3 c=vec3(0.),N=normalize(vN);
  for(int i=0;i<2;i++){vec3 L=normalize(LP[i]-vP); float nl=dot(N,L); float r=reach(i,vP,.02,.02,vec2(0.),1); c+=LC[i]*r*(uGlass>.5?.028+.25*pow(max(dot(N,normalize(L+V)),0.),40.):max(nl,0.)*.10);}
  if(uGlass>.5){ vec3 a=abs(vL-vec3(0.,.5,0.)); a=vec3(a.x,a.y,a.z)*2.; vec3 e=smoothstep(vec3(.93),vec3(.985),a); float k=max(max(min(e.x,e.y),min(e.y,e.z)),min(e.x,e.z)); float f=pow(1.-abs(dot(N,V)),2.); c+=vec3(1.,.72,.42)*(k*.30+f*.030+.010)*vS; gl_FragColor=vec4(c,0.); }
  else { c+=vec3(.12,.065,.032)*(uAmb*(.6+.8*N.y)+uFill*max(dot(N,uFillD),0.)); gl_FragColor=vec4(c,dist);} }`;
/** 청동 조각: 바닥에 누운 네모 한 장마다 둥근 조각과 손의 무늬를 그린다 */
export const COIN_V = `attribute vec4 inst; varying vec2 vQ; varying vec3 vP; varying vec4 vI; varying vec3 vR0,vR1; varying float vD; uniform float uN,uRad,uFall;
${LIGHT}
void main(){ float id=float(gl_InstanceID); float age=clamp((uN-id)/max(uN*.10,14.),0.,1.); float fall=(1.-age)*uFall; float a=inst.z*6.2831; vec2 q=position.xz; vQ=q; vec3 p=vec3(q.x,0.,q.y)*uRad*1.04; float tl=(inst.w-.5)*.34+fall*2.6*(inst.z-.5), t2=(fract(inst.w*7.)-.5)*.34+fall*2.1; p.y+=p.x*sin(tl)+p.z*sin(t2); p+=vec3(inst.x,.012+.02*fract(inst.w*13.)+fall*fall*2.6,inst.y); vP=p; vI=vec4(inst.z,inst.w,tl,t2);
  vec3 C=vec3(inst.x,.03,inst.y); vR0=LC[0]*reach(0,C,.02,.01,vec2(0.),1); vR1=LC[1]*reach(1,C,.02,.01,vec2(0.),1); vD=distance(p,cameraPosition); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); if(id>=uN||vD<.25) gl_Position=vec4(2.,2.,2.,1.); }`;
export const COIN_F = `varying vec2 vQ; varying vec3 vP; varying vec4 vI; varying vec3 vR0,vR1; varying float vD; uniform vec3 uAmb,uFill,uFillD,LP[2]; uniform sampler2D tPl; uniform float uPrint;
void main(){ float r=length(vQ); float w=fwidth(r); if(r>1.) discard; float far=smoothstep(.5,.05,w);
  float a=vI.x*6.2831; vec2 q=mat2(cos(a),-sin(a),sin(a),cos(a))*vQ; float ty=fract(vI.y*5.3); // 고리, 소용돌이, 활: 능선 번호 하나로
  vec2 k=(q-vec2(.05,-.08))*vec2(1.,.82); float num=ty<.45?length(k)*6.5-atan(k.y,k.x)/6.2831*1.:ty<.75?(q.y-.55*exp(-q.x*q.x*5.))*6.5:length(vec2(q.x*1.15,max(-q.y+.15,0.)*.35+max(q.y-.15,0.)))*6.5; num+=(texture2D(tPl,q*.12+vI.xy).a-.5)*2.2;
  float in2=smoothstep(.80,.70,r); vec2 g=vec2(dFdx(num),dFdy(num)); vec2 Jx=dFdx(q),Jy=dFdy(q); float det=Jx.x*Jy.y-Jx.y*Jy.x; vec2 dn=vec2(g.x*Jy.y-g.y*Jx.y,-g.x*Jy.x+g.y*Jx.x)/(abs(det)<1e-9?1e-9:det); float fz=smoothstep(.75,.25,fwidth(num)); vec2 rg=-sin(num*6.2831)*normalize(dn+1e-5)*.42*in2*fz*uPrint; rg=mat2(cos(a),sin(a),-sin(a),cos(a))*rg;
  float bev=smoothstep(.80,.86,r)-smoothstep(.93,1.,r)*2.2; vec2 nb=vQ/max(r,.01)*bev*-.55*far; vec3 n=normalize(vec3(nb.x+rg.x-sin(vI.z),1.,nb.y+rg.y-sin(vI.w)));
  vec3 V=normalize(cameraPosition-vP),c=vec3(0.); float t=texture2D(tPl,vP.xz*2.3+vI.xy).a; vec3 F0=mix(vec3(.26,.125,.052),vec3(.70,.385,.155),smoothstep(.3,.7,t+vI.y*.3-.1)); float ro=mix(.44,.30,t),a2=ro*ro*ro*ro;
  for(int i=0;i<2;i++){vec3 L=normalize(LP[i]-vP),H=normalize(L+V); float nl=max(dot(n,L),0.),nh=max(dot(n,H),0.),dd=nh*nh*(a2-1.)+1.; c+=(i==0?vR0:vR1)*nl*(F0*.26+F0*min(a2/(3.1416*dd*dd),9.)*.42);}
  vec3 R=reflect(-V,n); c+=F0*(uAmb*(.4+1.4*smoothstep(-.1,.9,R.y))+uFill*pow(max(dot(R,uFillD),0.),4.)*2.4); c*=mix(.45,1.,smoothstep(1.,.90,r)); c*=1.-.62*in2*fz*uPrint*smoothstep(-.15,.75,-cos(num*6.2831)); gl_FragColor=vec4(c,vD); }`;
export const HOUSE_V = `varying vec3 vL; varying vec3 vP; void main(){vL=position;vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`;
export const HOUSE_F = `varying vec3 vL,vP; uniform float uOn,uInk; void main(){vec3 a=abs(vL)*2.; vec3 w=fwidth(vL)*2.6; vec3 e=smoothstep(vec3(1.)-w*1.4-.002,vec3(1.)-w*.4,a); float k=max(max(min(e.x,e.y),min(e.y,e.z)),min(e.x,e.z)); if(k*uOn<.01) discard; gl_FragColor=vec4(mix(vec3(1.,.80,.50),vec3(-2.2),uInk)*k*uOn,0.);}`;
