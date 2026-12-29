/* The world is one cloth: a height map drawn in the camera's own wedge of the ground, lit in a second pass, then laid over a mesh. */
export const NOISE = `
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
uniform highp sampler2D NZ; // the four corners of every cell of the same noise, worked out once
float vn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*f*(f*(f*6.-15.)+10.);vec4 c=texelFetch(NZ,ivec2(i)&255,0);vec2 k=mix(c.xz,c.yw,f.x);return mix(k.x,k.y,f.y);}
float smax(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return max(a,b)+h*h*k*.25;}
float smin(float a,float b,float k){return -smax(-a,-b,k);}
`;
export const PATCH = `
uniform vec4 G0,G1; // apex.xz, forward.xz ; near, log(far/near), tan(half width), -
vec2 uv2p(vec2 uv){float al=G1.x*exp(uv.y*G1.y),s=(uv.x*2.-1.)*G1.z*al;return G0.xy+G0.zw*al+vec2(-G0.w,G0.z)*s;}
vec2 p2uv(vec2 p){vec2 d=p-G0.xy;float al=max(dot(d,G0.zw),1e-3),s=dot(d,vec2(-G0.w,G0.z));return vec2(s/(al*G1.z)*.5+.5,log(al/G1.x)/G1.y);}
`;
/* where the next scene has already arrived: a breath that spreads from a point */
export const FRONT = `
uniform vec4 TR; // centre.xz, reach, width
uniform float TP,TK; // how far; the way it spreads: 0 a circle, 1 a split down the middle, 2 patch by patch, 3 sand swept off by a gust
float front(vec2 p){if(TP<=0.)return 0.;if(TP>=1.)return 1.;float d;
  if(TK<.5)d=length(p-TR.xy);
  else if(TK<1.5)d=abs(p.x+.5*sin(p.y*.7))+.35*(vn(p*1.3)-.5);
  else if(TK<2.5){vec2 u=vec2(p.x+p.y,p.x-p.y)*.70711/.6,c=floor(u)+.5;d=length(mix(p,vec2(c.x+c.y,c.x-c.y)*.70711*.6,.86)-TR.xy)+.5*(h2(c)-.5);}
  else{vec2 q=p-TR.xy;d=length(q)+2.4*(vn(p*.42+3.)-.5)+.35*(vn(p*1.1+7.)-.5);}
  float m=clamp((TP*(TR.z+TR.w)-d)/TR.w,0.,1.);return m*m*m*(m*(m*6.-15.)+10.);}
`;
/* X: the program for the turn between scenes X and X + 1, and for scene X + 1 at rest. With all nine scenes in one program Windows needed eight seconds to translate it */
export const heightFrag = (SCENES, X) => `
precision highp float;precision highp int;

uniform float time,br,way; // way: 0 from the first scene to the second, 1 back, 2 the second alone
uniform vec3 DY;  // the three lines of the title, folded in one after the other
uniform vec4 ST;  // the sleeper turns: how far aside, how far the wrinkles have run, how deep, how much of the body shows through the sand
uniform float bk; // how much of the breath is there
float fd;
uniform vec4 SW;  // the swell: centre.xz, radius, height
uniform float swf; // height of the ridge at the front of a page turn
uniform sampler2D txt,prof,boxT;
uniform vec4 TX;  // text plane: centre.xz, half size
uniform vec4 Ua0,Ua1,Ub0,Ub1;vec4 U0,U1; // values of the scenes
${NOISE}${PATCH}${FRONT}
${SCENES}
void main(){
  vec2 p=uv2p(vUv);float m=front(p);fd=length(p-G0.xy);gk=clamp(.03+.021*fd,.06,.7)*(1.+1.4*smoothstep(8.,20.,fd));
  bool back=way>.5;vec3 a=vec3(0.),b=a,x=a,y=a;
  U0=back?Ub0:Ua0;U1=back?Ub1:Ua1;if(way<1.5&&(back?m>0.:m<1.))x=S${X}(p);
  U0=back?Ua0:Ub0;U1=back?Ua1:Ub1;if(way>1.5||(back?m<1.:m>0.))y=S${X + 1}(p);
  if(back){a=y;if(way<1.5)b=x;else if(m>0.)b=y;}else{a=x;b=y;}
  float h=mix(a.x,b.x,m);
  h+=swf*m*(1.-m)*4.;if(TK>2.5&&m>0.&&m<1.)h+=.34*m*(1.-m)*4.*vn(p*.8);
  vec2 q=(p-SW.xy)/SW.z;h+=SW.w*exp(-dot(q,q));
  gl_FragColor=vec4(h,a.y,b.y,mix(a.z,b.z,m));
}`;
export const normalFrag = `
precision highp float;

uniform sampler2D H,boxT;uniform vec3 L;uniform vec2 px;uniform vec4 LS; // softness, reach, ao radius, boxes
${PATCH}${NOISE}
void main(){
  vec2 e=px;vec2 a=vec2(max(vUv.x-e.x,.5*e.x),vUv.y),b=vec2(min(vUv.x+e.x,1.-.5*e.x),vUv.y),c=vec2(vUv.x,max(vUv.y-e.y,.5*e.y)),d=vec2(vUv.x,min(vUv.y+e.y,1.-.5*e.y));
  vec2 pa=uv2p(a),pb=uv2p(b),pc=uv2p(c),pd=uv2p(d);
  vec3 A=vec3(pa.x,texture2D(H,a).r,pa.y),B=vec3(pb.x,texture2D(H,b).r,pb.y),C=vec3(pc.x,texture2D(H,c).r,pc.y),Dd=vec3(pd.x,texture2D(H,d).r,pd.y);
  vec3 n=normalize(cross(B-A,Dd-C));if(n.y<0.)n=-n;
  gl_FragColor=vec4(n.x,n.z,0.,1.);}
`;
export const shadeFrag = `
precision highp float;

uniform sampler2D H,N,boxT;uniform vec3 L;uniform vec2 px;uniform vec4 LS; // softness, reach, ao radius, boxes
${PATCH}${NOISE}
uniform vec4 BX;uniform float bmix;
float hh(vec2 p){float h=texture2D(H,p2uv(p)).r;if(LS.w>0.){vec2 u=(p-BX.xy)/BX.zw;if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){vec4 b=texture2D(boxT,u);h=max(h,mix(b.g,b.r,bmix)*6.*LS.w-.5);}}return h;}
void main(){
  vec2 nn=texture2D(N,vUv).xy;vec3 n=vec3(nn.x,sqrt(max(1.-dot(nn,nn),.0025)),nn.y);
  vec2 p=uv2p(vUv);float h=texture2D(H,vUv).r;
  // soft shadow: walk toward the moon over the height map
  float s=1.,tl=max(length(L.xz),.05),sl=L.y/tl;vec2 dir=L.xz/tl;float j=h2(gl_FragCoord.xy)*.10+.95,al=length(p-G0.xy);
  float t=(.02+al*.006*(1.+1.5*smoothstep(8.,20.,al)))*j;h+=.012+al*mix(.0015,.005,smoothstep(8.,22.,al));
  if(dot(n,L)<-.07)s=0.;else for(int i=0;i<24;i++){float g=hh(p+dir*t);s=min(s,.5+LS.x*(h+sl*t-g)/t);t+=t*.215+.012;if(s<0.||t>LS.y)break;}
  s=clamp(s,0.,1.);s=s*s*(3.-2.*s);
  float ao=0.;for(int i=0;i<6;i++){float an=float(i)*1.0472+j*2.;vec2 v=vec2(cos(an),sin(an));float r=LS.z*(mod(float(i),2.)<.5?.35:1.);ao+=clamp((hh(p+v*r)-h)/r-(n.x*-v.x+n.z*-v.y)/max(n.y,.2)*.75,0.,1.2);}
  ao=1./(1.+ao*.42);
  gl_FragColor=vec4(s,ao,0.,1.);
}`;
export const meshVert = () => `
uniform float SM;uniform int sa,sb;uniform vec3 MD;varying vec4 mist;${LOOK}
uniform sampler2D H;uniform mat4 VP;varying vec2 vUv;varying vec3 P;
${PATCH}
void main(){vUv=uv;vec2 p=uv2p(uv);P=vec3(p.x,texture2D(H,uv).r,p.y);gl_Position=VP*vec4(P,1.);
  // the haze changes so slowly that the corners of the mesh are enough
  vec3 dv=P-eye;float dist=length(dv);dv/=dist;vec4 M3=mix(A[3],B[3],SM);
  mist.rgb=M3.rgb;float fo=1.-exp(-pow(dist*M3.a,1.6));if(SM>0.)fo=max(fo,(sa==6||sb==6?smoothstep(42.,74.,dist):smoothstep(20.,44.,dist))*smoothstep(0.,.25,SM)*smoothstep(1.,.80,SM));
  float hz=mix(A[6].a,B[6].a,SM);if(hz>0.){float mu=max(dot(dv,MD),0.);mu*=mu;float m4=mu*mu;mist.rgb+=hz*vec3(.95,.86,.70)*.10*m4*m4*mu;}
  mist.a=fo;}`;
export const LOOK = `
uniform vec4 A[8],B[8];  // 0 cloth+seams 1 moon+window 2 ambient+sand 3 mist+density 4 zenith+stars 5 tint+tint glow 6 horizon+moon disc 7 sheen, gloss, weave, crease
uniform vec3 L,eye;uniform float time;
`;
export const SKY = `
uniform vec4 MN; // the moon on the screen: centre, size, there or not
vec3 sky(vec3 d,vec2 sc,vec4 z,vec4 hz,vec4 mi,vec3 md){
  float y=clamp(d.y,0.,1.);vec3 c=mix(hz.rgb,z.rgb,1.-exp(-y*4.2));
  float mu=dot(d,md);vec2 mq=(sc-MN.xy)*vec2(16./9.,1.)/MN.z;float disc=MN.w*smoothstep(1.012,.988,length(mq));
  vec3 mc=vec3(.95,.86,.70);
  c+=hz.a*mc*(.30*pow(max(mu,0.),110.)+.13*pow(max(mu,0.),18.)+.03*pow(max(mu,0.),4.));
  if(disc>0.&&hz.a>0.){vec2 q=mq;float sp=vn(q*2.6+4.)*.6+vn(q*6.+9.)*.3;c=mix(c,mc*(1.18-.42*smoothstep(.45,.75,sp)-.18*dot(q,q)),disc*min(hz.a,1.));}
  if(z.a>0.){vec2 q=vec2(atan(d.x,-d.z)*46.,d.y*52.);vec2 i=floor(q);float r=h2(i+7.);if(r>.86){vec2 o=.2+.6*vec2(h2(i+3.),h2(i+11.));float g=length(q-i-o);float a=(r-.86)/.14;c+=z.a*vec3(.9,.86,1.)*smoothstep(.10,.0,g)*a*a*(1.-disc)*(1.-smoothstep(.0,.3,hz.a*pow(max(mu,0.),60.)))*(.75+.25*sin(time*.7+r*90.))*smoothstep(.0,.16,d.y);}}
  return c;
}`;
/* the light of a tall window with one bar across and one down, and how much of it a point gets */
export const WIN = `
uniform vec4 TX;
float win(vec2 g,float soft){
  vec2 u=(g-WN.xy)/WN.zw;u.x+=u.y*.16;float s=.028;
  float a=smoothstep(1.+s,1.-s,abs(u.x))*smoothstep(1.+s,1.-s,abs(u.y));
  a*=1.-.8*smoothstep(.040,.014,abs(u.x-.30)-.007);a*=1.-soft*smoothstep(.050,.020,abs(u.y-.045)-.008);return a;}
float beam(vec3 P){vec2 gp=P.xz-L.xz/max(L.y,.12)*P.y,tq=abs((P.xz-TX.xy)/TX.zw);return win(gp,mix(.35,.8,smoothstep(.9,1.15,max(tq.x,tq.y))));}
`;
export const meshFrag = `
precision highp float;
varying vec2 vUv;varying vec3 P;varying vec4 mist;
uniform sampler2D H,N,SH;uniform int sa,sb;
uniform vec4 WN;   // window light: centre.xz, half size
uniform vec2 NB;
uniform vec4 Q;    // quilt cell of scene a, scene b, softening of the light map, -
uniform vec4 Ua0,Ub0;uniform vec3 MD;uniform float SM;
${NOISE}${PATCH}${FRONT}${LOOK}
${WIN}
vec4 stitch(vec2 p,float q,vec3 ld){ // thread along the seams of the quilt: colour weight, shade, -, -
  vec2 u=vec2(p.x+p.y,p.x-p.y)*.70711/q,c=floor(u+.5),d=(u-c)*q;float best=0.,sh=0.;
  for(int k=0;k<2;k++){float dd=k==0?d.x:d.y,al=(k==0?u.y:u.x)*q;vec2 ax=k==0?vec2(.70711,.70711):vec2(.70711,-.70711);
    float per=.118,f=(fract(al/per)-.5)*per;vec2 g=vec2(dd,max(abs(f)-.030,0.));float r=length(g),w=smoothstep(.017,.011,r);
    float side=clamp(dd/.016,-1.,1.);if(w>best){best=w;sh=.62+.5*side*dot(ax,ld.xz)*-1.;}
  }return vec4(best,sh,0.,0.);}
void main(){
  vec4 g=texture2D(H,vUv),nn=texture2D(N,vUv);{vec2 o=vec2(.4,1.)*NB.xy*Q.z;nn=nn*.4+.3*(texture2D(N,vUv+o)+texture2D(N,vUv-o));nn.zw=texture2D(SH,vUv).xy;}float m=front(P.xz);
  vec4 M0=A[0],M1=A[1],M2=A[2],M3=mix(A[3],B[3],SM),M7=A[7];if(m>0.){M0=mix(M0,B[0],m);M1=mix(M1,B[1],m);M2=mix(M2,B[2],m);M7=mix(M7,B[7],m);}
  vec3 n=vec3(nn.x,sqrt(max(1.-nn.x*nn.x-nn.y*nn.y,.0025)),nn.y),V=eye-P;float dist=length(V);V/=dist;
  float fw=dist*.0016;
  // sand and weave
  float rp=0.;if(M2.a>0.)rp=M2.a*exp(-dist*.16);
  if(rp>.02){float w=dot(P.xz,vec2(9.,27.))+4.*vn(P.xz*1.7)+2.*vn(P.xz*5.);n.xz+=vec2(.32,.95)*cos(w)*.13*rp*(.4+.6*vn(P.xz*.9+4.));}
  float dr=0.;if(M2.a>.6&&dist<26.){vec2 q=vec2(dot(P.xz,vec2(.94,.34)),dot(P.xz,vec2(-.34,.94)));q.y+=.35*sin(q.x*.7+time*.9);dr=smoothstep(.52,.92,vn(vec2(q.x*.55-time*4.6,q.y*3.4)))*(.35+.65*vn(vec2(q.x*2.2-time*9.,q.y*11.)))*smoothstep(26.,8.,dist)*(M2.a-.6)*2.5;} // sand running along the ground
  if(fw<.015){float ge=exp(-fw*110.)*smoothstep(.015,.011,fw);n.xz+=(vec2(vn(P.xz*90.),vn(P.xz*90.+40.))-.5)*.16*ge;}
  float wv=0.;if(M7.z>0.&&fw<.018){vec2 w=P.xz*150.;float f=exp(-fw*fw*2.2e4);wv=(sin(w.x)*sin(w.y))*f*M7.z;}
  n=normalize(n);
  float ndl=dot(n,L),lit=clamp((ndl+.12)/1.12,0.,1.);
  float sh=nn.z*smoothstep(-.02,.1,ndl+.05);
  float w=M1.a>0.?mix(1.,beam(P),M1.a):1.;
  vec3 alb=M0.rgb*(1.+.10*wv)*(.95+.10*vn(P.xz*2.1));
  vec4 U0=sa==4?Ua0:Ub0;
  float ta=g.g*(1.-m),tb=g.b*m;
  vec3 em=vec3(0.);
  float water=0.;
  TINTS
  float cr=clamp(g.a,0.,1.);
  if(M0.a>.01){float q=m<.5?Q.x:Q.y;if(q>0.){vec2 su=vec2(P.x+P.z,P.x-P.z)*.70711/q;su=abs(su-floor(su+.5))*q;if(min(su.x,su.y)<.018&&fw<.16){vec4 st=stitch(P.xz,q,L);float k=st.x*M0.a*exp(-fw*22.)*(1.-cr)*(1.-water)*(1.-.85*clamp(ta+tb,0.,1.)*float(sa==7||sb==7||sa==1||sb==1));alb=mix(alb,alb*1.05+.08,k);lit=mix(lit,clamp(st.y*(.35+.75*lit),0.,1.4),k);}}}
  float amb=nn.w*(.55+.45*n.y);
  vec3 dir=M1.rgb*lit*sh*w;
  vec3 col=alb*(dir+M2.rgb*amb);
  float fr=1.-max(dot(n,V),0.);fr*=fr*fr;
  col+=alb*fr*(M7.x*(dir*1.2+M2.rgb*.8));
  col*=1.-M7.w*cr;
  WATER
  if(TK>.5&&TK<1.5&&m>0.&&m<1.){vec2 q=P.xz;float la=vn(q*5.+time*.4)*.42+vn(q*15.-time*.3)*.33+vn(q*37.+time*.5)*.25,ed=smoothstep(.0,.16,m)*smoothstep(.95,.30,m);col=mix(col,vec3(.66,.64,.78)*(.45+.6*sh),ed*smoothstep(.34,.74,la+.24*ed)*.9);} // foam where the water parts
  col+=em;col+=vec3(.80,.74,.86)*dr*(.10+.62*sh);
  if(TK>2.5&&m>0.&&m<1.)col=mix(col,vec3(.66,.58,.72)*(.30+.72*sh),.62*m*(1.-m)*4.*smoothstep(.12,.55,vn(vec2(atan(P.z-TR.y,P.x-TR.x)*9.,length(P.xz-TR.xy)*.55-time*5.))));
  col=mix(col,mist.rgb,mist.a);
  gl_FragColor=vec4(col,1.);
}`;
export const skyFrag = `
precision highp float;
uniform mat4 IVP;uniform vec3 MD;
${NOISE}${LOOK}${SKY}
uniform float SM;
void main(){vec4 a=IVP*vec4(vUv*2.-1.,1.,1.);vec3 d=normalize(a.xyz/a.w-eye);
  vec4 z=mix(A[4],B[4],SM),h=mix(A[6],B[6],SM),mi=mix(A[3],B[3],SM);
  vec3 c=sky(d,vUv*2.-1.,z,h,mi,MD);float k=smoothstep(.10,-.01,d.y);c=mix(c,mi.rgb+h.a*vec3(.95,.86,.70)*.10*pow(max(dot(d,MD),0.),10.),k*step(.001,mi.a)*.85);
  gl_FragColor=vec4(c,1.);}`;
export const FINISH = `
uniform float tm,grain,dim,vig;uniform vec3 lift;
float n1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 finish(vec3 c,vec2 uv){
  vec2 q=uv-.5;c*=1.-vig*smoothstep(.28,.95,length(q*vec2(1.05,1.1)));c*=dim;
  c=1.-exp(-c*1.22);
  c=mix(c*12.92,1.055*pow(max(c,vec3(.0031308)),vec3(1./2.4))-.055,step(.0031308,c));
  float g=n1(gl_FragCoord.xy+fract(tm*7.)*113.)-.5;c+=g*grain*(1.-.5*c);
  return c;}
`;

/* moonlit sand over the crests; later the same grains are dust in the beam of the window */
export const dustVert = `
attribute vec4 seed;uniform sampler2D H;uniform mat4 VP;uniform float time,psz,mode,amt,GT;uniform vec3 L,eye;uniform vec4 WN;varying float al;
${PATCH}
float hat(vec2 p){return texture2D(H,clamp(p2uv(p),0.,1.)).r;}
void main(){vec3 P;al=0.;
  if(mode<.5){vec2 wd=vec2(.94,.34);float R=9.;vec2 c=eye.xz+G0.zw*R*.86;vec2 q=seed.xy*2.*R+wd*time*(2.3+1.2*seed.w);q.y+=.12*sin(time*2.+seed.z*40.);
    vec2 p=c+mod(q-c,2.*R)-R;float h=hat(p),k=h-.5*(hat(p-wd*.55)+hat(p+wd*.55));vec2 b=p-wd*.45;float h2=hat(b);float up=max(h,h2-.12);
    P=vec3(p.x,up+.02+.30*seed.z*seed.z,p.y);float k2=h2-.5*(hat(b-wd*.55)+hat(b+wd*.55));al=smoothstep(.03,.16,max(k,k2))*(1.-seed.z*.7)*.95*smoothstep(15.,5.,distance(P,eye));}
  else if(mode>1.5){float a=seed.x*6.2832,r=11.*sqrt(seed.y);vec2 rd=vec2(cos(a),sin(a)),o=vec2(1.5,-1.)+rd*r;float ag=GT-.030*r-.10*seed.w;
    if(ag>0.&&ag<.62){vec2 p=o+rd*ag*(3.+5.*seed.z)+vec2(5.,-2.6)*ag*(1.+ag);P=vec3(p.x,hat(o)+.12+(2.6+4.2*seed.z)*ag-3.4*ag*ag+.25*sin(ag*9.+seed.w*40.)*ag,p.y);al=smoothstep(0.,.05,ag)*smoothstep(.62,.22,ag)*(.35+.65*seed.w);}else P=vec3(0.,-9.,0.);}
  else{P=vec3(1.6+6.4*seed.x+.3*sin(time*.11+seed.w*30.),.3+3.6*fract(seed.y+time*.006*(1.+seed.w)),-4.6+8.4*seed.z+.3*sin(time*.09+seed.x*50.));
    vec2 g=P.xz-L.xz/max(L.y,.12)*P.y;vec2 u=(g-WN.xy)/WN.zw;u.x+=u.y*.16;al=smoothstep(1.,.9,abs(u.x))*smoothstep(1.,.9,abs(u.y))*(.35+.65*seed.w)*.8*step(fract(seed.w*7.),.22)*(.6+.4*sin(time*.8+seed.w*60.));}
  al*=amt;gl_Position=VP*vec4(P,1.);float d=max(gl_Position.w,.2);gl_PointSize=clamp(psz*(mode<.5?15.:mode>1.5?52.*(.4+seed.w):26.*(.5+seed.w))/d,1.,psz*8.);if(al<.004)gl_Position=vec4(2.,2.,2.,1.);}`;
export const dustFrag = `precision highp float;varying float al;uniform float amt;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(.95,.87,.76)*al*smoothstep(1.,.1,r),0.);}`;
export const boxVert = `
attribute vec4 aS;varying vec3 P,N0,Lc,No;varying vec4 S0;
void main(){S0=aS;Lc=position;No=normal;mat4 m=instanceMatrix;vec4 w=m*vec4(position,1.);P=w.xyz;N0=normalize(mat3(m)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`;
export const boxFrag = `
precision highp float;varying vec3 P,N0,Lc,No;varying vec4 S0;uniform sampler2D boxT;uniform vec4 BX;uniform float bmix;uniform float SM;
${NOISE}${LOOK}
float top(vec2 p){vec2 u=(p-BX.xy)/BX.zw;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return -1.;vec4 b=texture2D(boxT,u);return mix(b.g,b.r,bmix)*6.-.5;}
void main(){vec3 B1=mix(A[1],B[1],SM).rgb,B2=mix(A[2],B[2],SM).rgb;vec4 B3=mix(A[3],B[3],SM);vec3 n=normalize(N0),V=normalize(eye-P);vec3 a=abs(Lc)*2.;float e1=max(min(a.x,a.y),max(min(a.y,a.z),min(a.x,a.z)));
  vec3 q=Lc;float up=smoothstep(.55,.75,No.y);vec3 alb=S0.rgb;
  vec2 rb=smoothstep(vec2(.085),vec2(.070),abs(q.xz));float tape=max(rb.x*max(up,step(.4,abs(No.z))),rb.y*max(up,step(.4,abs(No.x))));float bow=0.;{vec2 b=abs(q.xz);float l1=length((b-vec2(.17,.055))/vec2(.14,.075));bow=up*max(smoothstep(1.05,.9,l1),smoothstep(.085,.07,length(q.xz)));bow*=1.-.0*l1;}alb=mix(alb,vec3(.93,.84,.72)*.92,max(tape,bow)*.86);float rl=up*smoothstep(.10,.075,abs(length((abs(q.xz)-vec2(.17,.055))/vec2(.14,.075))-1.05))*(1.-rb.x*.0);alb*=1.-.45*rl;
  float edgeR=max(smoothstep(.012,.002,abs(abs(q.x)-.080)),smoothstep(.012,.002,abs(abs(q.z)-.080)));alb*=1.-.22*edgeR*(1.-bow);alb*=.94+.12*vn(P.xz*3.+P.y*5.+S0.w*40.);alb*=.96+.08*vn(vec2(q.x*60.,q.y*4.)+S0.w*9.);
  float s=1.;float tl=length(L.xz),sl=L.y/tl;vec2 d=L.xz/tl;float j=h2(gl_FragCoord.xy);vec3 o=P+n*.03;for(int i=0;i<20;i++){float t=.05+(float(i)+j*.6)*.15;s=min(s,.5+2.2*(o.y+sl*t-top(o.xz+d*t))/t);}s=clamp(s,0.,1.);
  float ndl=clamp(dot(n,L),0.,1.);float oc=0.;for(int i=0;i<4;i++){float an=float(i)*1.5708+j;vec2 v=vec2(cos(an),sin(an))*.42;oc+=clamp((top(P.xz+n.xz*.25+v)-P.y)/.8,0.,1.);}
  float ao=1./(1.+oc*.55);ao*=.72+.28*smoothstep(-.5,-.2,q.y);
  vec3 col=alb*(B1*ndl*s+B2*ao*(.55+.45*n.y));col+=alb*smoothstep(.86,.99,e1)*.10*(B1*s+.1*B2);
  float dist=length(eye-P);col=mix(col,B3.rgb,1.-exp(-pow(dist*B3.a,1.6)));gl_FragColor=vec4(col,0.);}`;

/* ribbons that lie on the height map: hair on the pillow, lashes on the cheek */
export const hairVert = `
attribute vec4 at,cl;uniform sampler2D H;uniform mat4 VP;uniform int sa,sb,HK;uniform vec4 Ua0;varying vec3 P,T,S;varying vec4 C;varying float e,u;
${NOISE}${PATCH}${FRONT}uniform vec3 eye;
float hat(vec2 p){return texture2D(H,clamp(p2uv(p),0.,1.)).r;}
void main(){vec2 p=position.xy;float m=front(p);float k=(sa==HK&&!(HK==1&&Ua0.x>.5)?1.-m:0.)+(sb==HK?m:0.);k=smoothstep(.55,.95,k);
  float a=hat(p-at.xy*.06),b=hat(p+at.xy*.06);P=vec3(p.x,.5*hat(p)+.25*(a+b)+position.z,p.y);T=normalize(vec3(at.x*.12,b-a,at.y*.12));
  vec3 V=normalize(eye-P);S=normalize(cross(T,V));P+=S*at.z*cl.a*k;C=vec4(cl.rgb,k);e=at.z;u=at.w;gl_Position=k<.01?vec4(2.,2.,2.,1.):VP*vec4(P,1.);gl_Position.z-=.0015*gl_Position.w;}`;
export const hairFrag = `
precision highp float;varying vec3 P,T,S;varying vec4 C;varying float e,u;uniform sampler2D N,SH;uniform vec4 WN;uniform float SM;
${NOISE}${PATCH}${LOOK}${WIN}
void main(){vec4 M1=mix(A[1],B[1],SM),M2=mix(A[2],B[2],SM),M3=mix(A[3],B[3],SM);vec2 uv=p2uv(P.xz),nn=texture2D(N,uv).xy;vec2 s=texture2D(SH,uv).xy;
  vec3 V=normalize(eye-P),t=normalize(T),g=vec3(nn.x,sqrt(max(1.-dot(nn,nn),.02)),nn.y);vec3 n=normalize(g+normalize(S)*e*.75);
  float w=M1.a>0.?mix(1.,beam(P),M1.a):1.,d=clamp((dot(n,L)+.35)/1.35,0.,1.)*mix(s.x,1.,.10);float th=dot(t,normalize(L+V)),sp=pow(max(1.-th*th,0.),40.)+.35*pow(max(1.-th*th,0.),9.);
  float root=mix(.55,1.,smoothstep(.0,.22,u));vec3 c=C.rgb*root*(M1.rgb*w*d*1.25+M2.rgb*(.35+.65*s.y)*1.5)+M1.rgb*w*s.x*sp*.050*vec3(1.,.84,.80)*root;
  c=mix(c,M3.rgb,1.-exp(-pow(length(eye-P)*M3.a,1.6)));gl_FragColor=vec4(c,1.);}`;
