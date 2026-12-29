/* field.js : what the cream does, scene by scene. Every function gives the displacement, the serum on top, the colour and the gloss of one point. */
export const FIELD = {
  uniforms: THREE => ({
    uA: { value: 1 }, uB: { value: 1 }, uM: { value: 0 }, uMv: { value: new THREE.Vector4() },
    tT1: { value: null }, uT1: { value: new THREE.Vector4(-6, -3, 12, 6) }, uFill: { value: 9 }, uCar: { value: 1 }, uFold: { value: 1 }, uSet: { value: 1 }, uCalm: { value: new THREE.Vector4(-7.3, -6.6, 14.6, 11) },
    uSw: { value: new THREE.Vector4(99, 0, 0, 0) }, uCr: { value: new THREE.Vector4(0, 0, 0, 0) }, uMilk: { value: 0 }, uAmb0: { value: 0 },
    uStr: { value: Array.from({ length: 16 }, () => new THREE.Vector4()) }, uStN: { value: 0 },
    uDry: { value: new Float32Array(7) }, uWh: { value: new THREE.Vector4(0, 0, 0, 0) }, uTilt: { value: new THREE.Vector4() }, uLay: { value: 0 }, uD8: { value: new THREE.Vector4(3, 0, 1, 1) }, uKeep: { value: new Float32Array(10) }, uPoke: { value: new THREE.Vector4(0, 0, 0, 0) },
    tT9: { value: null }, uT9: { value: new THREE.Vector4(-7, -1, 9, 5) }, uCar9: { value: 1 }, uGl9: { value: 0 },
    cPeach: { value: new THREE.Vector3() }, cCream: { value: new THREE.Vector3() }, cApri: { value: new THREE.Vector3() }, cAmber: { value: new THREE.Vector3() }, cOmi: { value: new THREE.Vector3() }
  }),
  glsl: `
struct F{vec3 o;float s;vec3 a;float g;};
uniform float uM;uniform vec4 uMv;uniform sampler2D tT1;uniform vec4 uT1;uniform float uFill,uCar,uFold,uSet;uniform vec4 uCalm;uniform float uMilk,uAmb0;uniform vec4 uSw,uCr;uniform vec4 uStr[16];uniform int uStN;
uniform vec3 cPeach,cCream,cApri,cAmber,cOmi;
/* one fold of cream: rises slowly, rounds over at the crest, slides down fast */
float fold(float x){float i=floor(x),f=x-i;float up=smoothstep(0.,.62,f),dn=1.-smoothstep(.48,1.,f);return up*dn*1.22;}
/* streaks a spatula leaves along its way: q across, s along */
float streak(float q,float s){return (vn(vec2(q*2.6,s*.14))-.5)*.72+(vn(vec2(q*6.4+7.,s*.17))-.5)*.20+(vn(vec2(q*15.+3.,s*.2))-.5)*.035;}
/* a whirl of cream ending in a horn: c centre, R foot, H height */
vec4 horn(vec2 p,vec2 c,float R,float H,float turn){vec2 q=p-c;float r=length(q)/R;if(r>1.25)return vec4(0.);float a=atan(q.y,q.x)/6.28318;
  float body=pow(max(1.-r,0.),1.35);float t=r*2.7-a+turn;float f=fract(t);float rg=smoothstep(0.,.62,f)*(1.-smoothstep(.62,1.,f));
  float z=H*body+rg*.34*R*.42*smoothstep(0.,.18,r)*smoothstep(1.2,.72,r);float tip=smoothstep(.36,0.,r);z+=H*.42*tip*tip;
  vec2 lean=vec2(.55,.10)*tip*tip*tip*R*.26;return vec4(lean,z,1.-smoothstep(.25,1.24,r));}
float rectD(vec2 p,vec4 r){vec2 c=r.xy+r.zw*.5,d=abs(p-c)-r.zw*.5;return length(max(d,0.))+min(max(d.x,d.y),0.);}

/* 1 : the cover. Folds like a mountain range; in the calm middle the words, pressed in, full of serum */
float land1(vec2 p){
  vec2 w=p+vec2(sn(p*.21+3.),sn(p*.21+21.))*.9;
  float d=w.y*.40+.50*sin(w.x*.30+.9)+.07*w.x;
  float big=fold(d+.30)*(.85+.95*smoothstep(1.,7.,p.y));
  return big+streak(d*2.0,w.x*.8)*.16;
}
F f1(vec2 p){
  F f;f.s=0.;f.a=cPeach;f.g=.82;vec3 o=vec3(0.);
  float e=rectD(p,uCalm);
  float calm=smoothstep(2.1,-.35,e);
  float h=land1(p)*uFold*(1.-calm);
  float soft=.10*sn(p*vec2(.30,.42)+4.)*calm*uFold,st=streak(p.y*.8+.10*sin(p.x*.5),p.x*.6)*.10*calm*uFold;
  /* letters */
  vec2 q=(p-uT1.xy)/uT1.zw;float in_=0.;
  if(uCar>0.&&q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.){
    vec4 t=texture(tT1,q);float d=t.r+.045;
    float D=.46*uCar;in_=smoothstep(-.045,.115,d);
    float rim=.055*uCar*exp(-pow((d+.15)/.13,2.));
    st*=1.-smoothstep(-.30,-.02,d)*uCar;h+=rim-D*in_;
    float fr=smoothstep(0.,.10,uFill-t.g);
    float top=-.085*uCar+.125*(1.-exp(-max(d,0.)*7.))*uCar+.007*sin(p.x*1.6+uTime*.8)*sin(p.y*1.3-uTime*.6);
    f.s=max(0.,top-(rim-D*in_))*fr*smoothstep(-.01,.05,d);
  }
  h+=soft+st;
  if(uFold>0.){vec4 k=horn(p,vec2(6.55,5.0),3.5,2.1,.2);h=mix(h,h*.25,k.w)+k.z*uFold;o.xy+=k.xy*uFold;}
  /* the opening: on the right of uSw.x still untouched milk, on the left the way of the spatula */
  if(uSw.y>0.){
    float rg=streak(p.x*.55+.10*sin(p.y*.4),p.y*.5)*1.15+.40*sn(vec2(p.y*.16,p.x*.50));
    h=mix(rg,h,uSet);o.xy*=uSet;f.s*=uSet;
    float hs=f.s;vec3 oa=o;oa.z=h;
    float mk=.20*sn(p*.26+vec2(uTime*.10,-uTime*.07))+.09*sn(p*.62+vec2(-uTime*.16,uTime*.1)+9.);
    h=mk;o=vec3(0.);f.s=0.;
    /* crown: the milk stands up around the drop */
  if(uCr.z>0.){
    float r=length(p-vec2(uSw.z,uSw.w)),an=atan(p.y-uSw.w,p.x-uSw.z),R=uCr.x;
    float k=.5+.5*sin(an*13.+1.2*sin(an*3.)+.7);k=pow(k,1.6);float wall=gau((r-R)/(.20+.10*(1.-k)));
    float H=uCr.y*(.55+.75*k*(.7+.3*sin(an*5.+2.)));
    float z=wall*H;h+=z*uCr.z;h-=.55*uCr.z*(1.-smoothstep(R*.55,R,r));h+=.22*uCr.z*sin((r-R)*4.2)*exp(-max(r-R,0.)*.55)*smoothstep(R,R+.3,r);
    vec2 rd=normalize(p-vec2(uSw.z,uSw.w)+1e-4);o.xy+=rd*z*z*.16*uCr.z;
    float am=(1.-smoothstep(R*.35,R*1.02,r))*uCr.w;f.s=max(f.s,am*(.30+.10*sn(p*1.3+uTime*.3)));
  }
    float x=uSw.x-p.y+.7*sin(p.x*.22+.5)+.4*sin(p.x*.5+2.);float pass=smoothstep(.05,-.35,x);
    h=mix(h,oa.z,pass);o.xy=mix(o.xy,oa.xy,pass);f.s=mix(f.s,hs,pass);
    float lump=.86+.30*vn(vec2(p.x*.20,uSw.x*.10+3.)),w=x<1.35?gau((x-1.35)/.72):gau((x-1.35)/1.5);
    float rl=x+.35*sn(vec2(p.x*.22,2.))+.12*sin(p.x*.7);h+=(w*3.7*lump+streak(p.x*.7,x)*.16*w+.20*w*(1.-w*.6)*sin(rl*5.2)*smoothstep(-.4,1.2,x))*uSw.y;o.y-=(w*w*w*2.4*lump+.16*w*cos(rl*5.2)*smoothstep(-.4,1.2,x))*uSw.y;
    /* the face of the wave hangs in thick folds, one lying on the next */
    float fo=w*13.+1.1*sn(vec2(p.x*.24,5.))+.5*sn(vec2(p.x*.7,8.));o.y-=.46*sin(fo)*5.*w*w*(1.-w)*(x<1.35?1.:.4)*uSw.y;f.g=mix(f.g,-.75,smoothstep(.03,.4,w)*uSw.y);f.a=mix(f.a,vec3(1.,.90,.82),smoothstep(.05,.5,w)*uSw.y);f.s*=1.-w*uSw.y;
  }
  /* marks of the finger */
  float bd=9.,bk=0.,bq=0.;for(int i=0;i<uStN;i++){vec4 a=uStr[i];if(a.w<=0.||i==0)continue;vec4 b=uStr[i-1];if(b.w<=0.||length(a.xy-b.xy)>4.)continue;float u;float d=seg(p,b.xy,a.xy,u);float k=mix(b.w,a.w,u);vec2 dir=normalize(a.xy-b.xy+1e-4);float qx=dot(p-b.xy,vec2(-dir.y,dir.x));if(d<bd){bd=d;bk=k;bq=qx;}}
  if(bk>0.){float in_=smoothstep(.64,.36,bd);h=mix(h,-.20+streak(bq*2.2,0.)*.20,in_*bk);h+=.17*gau((bd-.70)/.17)*bk;f.s*=1.-in_*bk*.9;}
  o.z=h;f.o=o;
  f.a=mix(cPeach,cCream,.35);
  return f;
}
uniform float uGl9,uDry[7],uKeep[10],uLay,uCar9;uniform vec4 uWh,uTilt,uD8,uPoke,uT9;uniform sampler2D tT9;
vec3 tone7(int i){return i==0?vec3(.105,.036,.020):i==1?vec3(.215,.075,.038):i==2?vec3(.385,.150,.075):i==3?vec3(.565,.265,.145):i==4?vec3(.740,.425,.265):i==5?vec3(.865,.610,.450):vec3(.950,.780,.660);}
/* the colours of make-up: omija, coral, dried rose, brick, (skin), mauve, deep pink */
vec3 trend7(int i){return i==0?vec3(.205,.025,.044):i==1?vec3(.70,.13,.09):i==2?vec3(.46,.15,.19):i==3?vec3(.47,.052,.018):i==5?vec3(.50,.33,.46):vec3(.72,.20,.28);}
/* swatch i at height y (-1..1): number 4 is skin, all tones running into each other */
vec3 swat(int i,float y){if(i!=4)return trend7(i);float s=clamp(.5-y*.52,0.,.9999)*6.;int k=int(s);return mix(tone7(k),tone7(k+1),smoothstep(0.,1.,fract(s)));}
/* cracks of something dried: x = distance to the nearest crack, y = the number of the piece */
vec2 crack(vec2 p){vec2 ip=floor(p),fp=fract(p);float a=9.,b=9.,id=0.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 o=vec2(float(i),float(j)),h=hash22(ip+o),r=o+h-fp;float d=length(r);if(d<a){b=a;a=d;id=h.x;}else if(d<b)b=d;}return vec2(b-a,id);}
float smear(vec2 p,vec2 c,vec2 hs,float sd,out vec2 q){q=(p-c)/hs;q.x+=.10*sin(q.y*2.1+sd*7.)+.05*sn(vec2(q.y*3.,sd*9.));float tail=.22*vn(vec2(q.x*5.+sd*31.,1.5))*step(q.y,0.);vec2 d=abs(vec2(q.x,q.y+tail*.5))-vec2(.72,.80-tail);return (length(max(d,0.))+min(max(d.x,d.y),0.)-.22)*hs.x;}
/* 2 : seven swatches on a white card. Six dry out and crack, one stays wet */
F f2(vec2 p){
  F f;f.s=0.;f.o=vec3(0.,0.,.0035*sn(p*vec2(9.,11.))+.03*sn(p*.25));f.a=cCream*vec3(.99,.97,.95);f.g=.12;
  int i=int(clamp(floor((p.x+7.35)/2.1),0.,6.));float fi=float(i);vec2 c=vec2(-6.3+2.1*fi,-1.75+.12*sin(fi*2.4)),q;
  float d=smear(p,c,vec2(.80,2.15),fi*.37+.1,q),in_=smoothstep(.02,-.10,d),dry=uDry[i];
  float h=(.34+.10*(1.-q.x*q.x)+streak(q.x*1.5+fi*5.,q.y*2.)*.42+.16*gau((q.y-.95)/.22)+.10*gau((d+.10)/.10))*in_;
  vec3 a=swat(i,q.y);vec2 k=crack(p*vec2(2.3,1.9)+fi*13.);float cr=smoothstep(.10,.0,k.x)*in_*smoothstep(.35,.9,dry);
  h*=1.-.42*dry;h-=cr*.17;h+=dry*in_*(.05*gau((k.x-.14)/.10)+.05*(k.y-.5));
  float gr=dot(a,vec3(.3,.5,.2));vec3 da=mix(a,vec3(gr)*vec3(1.05,.98,.92),.20)*.94+.045;a=mix(a*.92,da,dry);a=mix(a,cCream*.80,cr*.8);
  f.o.z=mix(f.o.z,h,in_);f.a=mix(f.a,a,smoothstep(.02,-.03,d));f.g=mix(f.g,mix(1.,.0,dry),in_);
  f.s=in_*(1.-dry)*(.045+.03*vn(p*2.2+uTime*.15))*.24;
  return f;
}
/* 4 : milk with the colours of rice, bean and ginseng running through it; uWh = depth of the whirl, turn, x, y */
F f4(vec2 p){
  F f;f.s=0.;vec2 c=uWh.zw,q=p-c;float r=length(q);float tw=uWh.y*exp(-r*.16)*1.4;vec2 w=c+rot(tw)*q;
  vec2 g=w*.33+vec2(sn(w*.42+uTime*.035),sn(w*.42+11.-uTime*.03))*1.2;g+=vec2(sn(g*1.7+4.),sn(g*1.7+9.))*.45;
  float a=smoothstep(.10,.75,vn(g*1.15+2.)),b=smoothstep(.52,.86,vn(g*1.6+17.)),y=smoothstep(.55,.92,vn(g*1.35+31.));
  float far=smoothstep(1.5,7.5,length((p-vec2(3.,0.))*vec2(.9,1.)));float am=mix(.35,1.,uWh.x);
  f.a=mix(cPeach,cApri,.10+.30*a);f.a=mix(f.a,cAmber*1.05,y*.55*am);if(uPoke.w>0.){vec2 e=abs(p-vec2(.18,-.22))-vec2(3.45,2.65);float dd=length(max(e,0.))+min(max(e.x,e.y),0.);f.a*=mix(vec3(1.),vec3(.62,.38,.30),smoothstep(.45,-.35,dd)*uPoke.w);}f.a=mix(f.a,vec3(.55,.13,.13),b*.38*am);
  float h=.10*sn(w*.5+uTime*.06)+.05*a+.03*sn(w*1.7);h-=uWh.x*3.2*exp(-r*r*.10);h+=uWh.x*.16*sin(atan(q.y,q.x)*3.+r*2.2-uWh.y*5.)*exp(-r*.22)*smoothstep(.2,2.,r);
  if(uPoke.z>0.){float d=length(p-uPoke.xy);h+=-.35*uPoke.z*gau(d/.8)+.10*uPoke.z*sin(d*5.-uTime*5.)*exp(-d*.9);}
  f.o=vec3(0.,0.,h);f.g=.9;return f;
}
/* 5 : the back of a cosmetics box: smooth white card */
F f5(vec2 p){F f;f.s=0.;f.o=vec3(0.,0.,.0025*sn(p*9.)+.05*sn(p*.3));f.a=mix(cCream,cPeach,.10);f.g=.45;return f;}
/* 6 : a white dish with two hollows on a table the colour of omija. The area of a pool is the money; uTilt = left radius, right radius, stream, tilt */
F f6(vec2 p){
  F f;f.s=0.;float RX=7.35,RY=4.35;vec2 e=p/vec2(RX,RY);float rr=pow(pow(abs(e.x),2.6)+pow(abs(e.y),2.6),1./2.6);
  float wob=.012*sn(p*.45);rr+=wob;
  float table=.05*sn(vec2(p.x*.2,p.y*.9));
  vec3 ta=mix(cOmi*.50,cOmi*.80,vn(vec2(p.x*.10+3.,p.y*1.1))*.7+.3*vn(vec2(p.x*.2,p.y*4.)));
  float in_=smoothstep(1.045,.975,rr);
  vec2 CL=vec2(-3.02,0.),CR=vec2(3.02,0.);float bl=dot(p-CL,p-CL)/12.96,br=dot(p-CR,p-CR)/12.96;
  float bed=min(min(bl,br),1.35);bed=smin(smin(bl,br,.35),1.12,.30)*.85;
  float rim=gau((rr-.96)/.045)*.55;float h=.10+bed*.8+rim;
  float dish=mix(table-.1,h,in_);
  f.a=mix(ta,cCream*vec3(1.,.985,.96),in_);f.a=mix(f.a,cApri*.9,gau((rr-.965)/.016)*.75*in_);f.g=mix(.28,1.,in_);
  float aL=uTilt.x/3.6,aR=uTilt.y/3.6;float lv=.5*bl,edge=.13;
  vec2 pl=p-CL,pr=p-CR;float dl=length(pl)-uTilt.x,dr=length(pr)-uTilt.y;
  float w=.02*sin(p.x*1.3+uTime*.9)+.02*sin(p.y*1.7-uTime*.7);
  /* two round pools, so close that they all but touch. uTilt.w = 1: no figure for the left one, only a dashed line */
  float du=smin(dl+4.*uTilt.w,dr,.12);float sd=min(dl+4.*uTilt.w,dr);
  float sm=smoothstep(.09,-.09,du)*(.10+.40*(1.-exp(min(sd,0.)*.75))+w*.4)*step(.05,uTilt.x);
  float an=atan(pl.y,pl.x)/6.28318*34.;f.a=mix(f.a,vec3(.40,.10,.10),uTilt.w*in_*smoothstep(.075,.045,abs(dl))*smoothstep(.31,.27,abs(fract(an)-.5)));
  f.s=sm*in_;
  f.o=vec3(0.,0.,dish);return f;
}
/* 7 : the shelf */
F f7(vec2 p){F f;f.s=0.;f.o=vec3(0.,0.,.03*sn(p*.5));f.a=mix(cPeach,cApri,.25);f.g=.75;return f;}
/* 8 : bare skin, every tone from one side to the other; uLay = how many coats */
F f8(vec2 p){
  F f;f.s=0.;float t=pow(clamp((p.x+8.6)/17.2+.05*sn(p*.25+3.)+.02*p.y,0.,1.),1.65)*6.;int i=int(floor(t));float fr=smoothstep(0.,1.,fract(t));f.a=mix(tone7(min(i,6)),tone7(min(i+1,6)),fr);
  float h=.16*sn(p*.22+7.)+.05*sn(p*.7);
  vec2 q=p-uD8.xy;float L=uLay;
  for(int k=0;k<10;k++){float on=clamp(L-float(k),0.,1.);if(on<=0.)break;float fk=float(k);vec2 c=vec2(cos(fk*2.4),sin(fk*2.4))*.22*fk*.35;float R=uD8.z*(1.35+.17*fk);float d=length((q-c)*rot(fk))-R-.10*sin(atan(q.y,q.x)*3.+fk*2.)-.05*sn(q*2.+fk);
    float m=smoothstep(.10,-.12,d)*on;h+=m*.035+.016*gau((d+.12)/.12)*on;f.a=mix(f.a,f.a*mix(vec3(1.01,.93,.83),vec3(.80,.72,.66),smoothstep(3.,9.,fk)),m*mix(.97,.75,fk/9.));f.a=mix(f.a,vec3(.33,.25,.21),m*.17*smoothstep(3.,8.,fk));}
  f.o=vec3(0.,0.,h);f.g=mix(.42,.20,smoothstep(3.,10.,L));return f;
}
/* 9 : evening. What was pressed in is dry; ten strokes wait on the right */
F f9(vec2 p){
  F f;f.s=0.;f.a=mix(cApri*vec3(1.05,1.12,1.15),cOmi*.55,smoothstep(-2.7,1.9,p.x*.18-p.y*1.05+2.2*smoothstep(1.2,4.5,p.x)));f.g=.66;
  float h=.34*sn(p*vec2(.15,.22)+5.)+streak(p.y*.5+.15*sin(p.x*.35),p.x*.4)*.07;
  vec2 q=(p-uT9.xy)/uT9.zw;
  if(q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.&&uCar9>0.){float d=texture(tT9,q).r-.005;h+=uCar9*(.035*gau((d+.13)/.11)-.17*smoothstep(-.02,.09,d));f.a=mix(f.a,vec3(.115,.010,.020),smoothstep(-.012,.022,d)*uCar9*.94);}
  float y=(p.y+3.05)/.66;int i=int(clamp(floor(y),0.,9.));float fi=float(i),k=uKeep[i];
  if(p.x>1.6&&k>.001){vec2 c=vec2(5.05,-3.05+.66*(fi+.5)),lq;vec2 hs=vec2(.25,2.75);vec2 pp=vec2(p.y-c.y,p.x-c.x);float d=smear(pp,vec2(0.),hs,fi*.29+.2,lq);float cut=smoothstep(.0,.25,(k*1.12-.06)*5.8-(p.x-2.1));float in_=smoothstep(.02,-.10,d)*cut;
    h+=(.24+streak(lq.x*1.2+fi*3.,lq.y*2.)*.34+.10*(1.-lq.x*lq.x))*in_;f.a=mix(f.a,mix(vec3(1.3,1.0,.84),trend7(int(mod(fi*2.+1.,4.)))*1.5,.50),in_);f.g=mix(f.g,.9,in_);if((i==2||i==5||i==8)&&uGl9>0.)f.s=uGl9*in_*(.10+.05*sin(p.x*1.1-uTime*.8));}
  f.o=vec3(0.,0.,h);return f;
}
F lerpF(F a,F b,float m){F f;f.o=mix(a.o,b.o,m);f.s=mix(a.s,b.s,m);f.a=mix(a.a,b.a,m);f.g=mix(a.g,b.g,m);return f;}
F field(vec2 p){
  F a=F(vec3(0.),0.,vec3(0.),0.),b=a;if(uM<1.)a=FA(p);if(uM>0.)b=FB(p);if(uM<=0.)return a;if(uM>=1.)return b;   /* FA, FB: the two scenes of this program (world.js) */
  float u=uM,m=smoothstep(0.,1.,u);
  if(uMode==1){ /* the sheet of cream splits into seven columns and shrinks into the swatches; the card shows between them */
    float i=clamp(floor((p.x+7.35)/2.1),0.,6.);vec2 c=vec2(-6.3+2.1*i,-1.75+.12*sin(i*2.4)),q;float d=smear(p,c,vec2(.80,2.15),i*.37+.1,q);
    float un=smoothstep(.12,1.,u);float gx=abs(p.x-c.x)-1.02,gap=smoothstep(.10,.42,u);float g=mix(9.,0.,un*un*(3.-2.*un)+.0);float col=max(d-g,mix(-9.,gx+gap*.10+.10*sn(vec2(p.y*.9,i*3.)),step(.001,gap)*1.)-mix(.45,.0,gap));
    float on=smoothstep(.03,-.10,col);float rim=.22*gau((col+.22)/.20)*smoothstep(.1,.3,u)*(1.-smoothstep(.75,1.,u));
    float k=smoothstep(.30,.92,u);F r=b;float ink=smoothstep(.02,-.10,d);vec3 ta=swat(int(i),q.y);
    r.o=mix(vec3(0.,0.,b.o.z*(1.-ink)),mix(a.o,vec3(0.,0.,mix(.40,b.o.z,ink)),k)+vec3(0.,0.,rim),on);r.o=mix(r.o,b.o,smoothstep(.85,1.,u));
    r.s=mix(a.s*(1.-smoothstep(.05,.35,u)),b.s,k)*on;r.a=mix(cCream*vec3(.99,.97,.95),mix(a.a,ta*.92,smoothstep(.12,.62,u-.03*i)),smoothstep(.03,-.03,col));r.a=mix(r.a,b.a,smoothstep(.8,1.,u));r.g=mix(.12,mix(a.g,b.g,k),on);return r;}
  if(uMode==4){float r=length(p-uWh.zw);float d=r-mix(-1.5,15.,smoothstep(.42,1.,u))+.8*sn(p*.8);m=smoothstep(.5,-.5,d);F f=lerpF(a,b,m);f.o.z+=.30*gau((d-.4)/.5)*(1.-smoothstep(.85,1.,u));return f;}
  if(uMode==5){float r=length(p-vec2(-.2,-.6));float d=r-mix(-1.,16.,smoothstep(.0,.80,u))-14.*smoothstep(.70,1.,u)+1.3*sn(p*.6)+.3*sn(p*1.4);float mc=smoothstep(1.2,-1.2,d),mh=smoothstep(.0,1.,clamp(u*1.5-.35-r*.012*(1.-u*u),0.,1.));F f=lerpF(a,b,mh);f.a=mix(a.a,b.a,mc);f.g=mix(a.g,b.g,mc);f.s=b.s*smoothstep(.45,.85,u);return f;}
  if(uMode==7){float d=length(p-vec2(0.,-2.))-mix(-1.,22.,u)+sn(p*.4)*2.;m=smoothstep(2.,-2.,d);F f=lerpF(a,b,m);f.o.z+=(1.3*gau(d/1.6)+.5*sn(p*.35+u*3.)*(1.-u))*sin(u*3.1416);return f;}
  if(uMode==8){ /* the drop goes in: a wet rim runs outward, and behind it it is evening and the words are there */
    float r=length(p-uD8.xy),g=smoothstep(.02,.10,u),R=mix(.6,20.,pow(smoothstep(.04,.95,u),1.25));float d=r-R+(.45*sn(p*.42+3.)+.12*sn(p*1.3))*smoothstep(1.,5.,R);
    /* dusk first dims the skin ahead of the rim, the evening itself follows a wide soft step behind it */
    m=max(smoothstep(.1,-.5,d+.5)*g,smoothstep(.94,1.,u));F f=lerpF(a,b,m);float dk=max(smoothstep(-1.2,-6.2,d),smoothstep(.80,1.,u));f.a=mix(a.a*mix(vec3(1.),vec3(.74,.55,.52),smoothstep(0.,.5,u)),b.a,dk);
    float ed=(1.-smoothstep(.80,.97,u))*g;f.o.z+=.10*gau((d+.15)/.45)*ed;f.s+=(.20*smoothstep(.05,-.45,d)*smoothstep(-5.2,-.8,d)+.08*gau((d+.35)/.35))*ed;f.g=mix(f.g,1.,gau((d+1.4)/1.6)*ed);return f;}
  return lerpF(a,b,m);
}
`
};
