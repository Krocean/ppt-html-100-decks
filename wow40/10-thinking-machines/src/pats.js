/* what the lights show in scenes 2..9. Header, sign and helpers come from glsl.js */
/* 2: the machine alone (U.y = 0), and with the person inside (U.y = 1) */
export const P2 = `vec4 pat(int b,vec2 c){float z=(float(b)-7.5)*4.;vec3 p=vec3(c-31.5,z);float r=length(p.xy),a=atan(p.y,p.x);float m=max(abs(p.x),max(abs(p.y),abs(z)));
 float h=h3(vec3(c,float(b))*1.31+.5);
 float sp=ss(.35,.95,sin(r*.36-T*9.+a*3.+z*.21));float sp2=ss(.5,.97,sin(p.y*.33+T*8.+sin(a*2.+T)*2.-z*.25));
 float col=step(.70,h2(vec2(c.x+.5,float(b)*3.1)));float rain=col*pow(fract(c.y/64.+T*(.5+h2(vec2(c.x,float(b)+9.))*1.2)),6.);
 float edge=ss(27.,31.,max(abs(p.x),abs(p.y)))*step(.5,fract((a*7.)+T*2.));
 float I=(sp*.75+sp2*.25)*(.12+.88*ss(14.,31.,m))+rain*1.1+edge*.4;I*=(.25+.75*h)*step(.30,h2(c*1.3+float(b)));
 float dp=length(p),w=fract(T*.3125-dp*.030);float calm=(exp(-w*9.)*ss(0.,.06,w)*1.9+.03)*(.35+.65*h)*step(.38,h2(c*1.3+float(b)));
 float am=step(h,U.y*(1.45-dp*.026));I=mix(I,calm,U.y);
 return vec4(I*(1.-am),I*am,0.,1.);}`;
/* 3: a wall of 16 cells of 200 ms. U.x = when the person cuts in (s), U.y = play head (s), U.z = old talk ends */
export const P3 = `float talk(float t,float s){float g=floor(t*52.);float e=.30+.70*pow(vn(vec3(t*5.2,s,2.)),1.3);float syl=.55+.45*sin(t*31.+s*5.+2.*sin(t*9.));return clamp(e*syl*(.55+.6*h2(vec2(g,s))),.07,1.);}
float bar(float y,float c0,float half_,float a){float d=abs(y-c0);return 1.-ss(a*half_,a*half_+.9,d);}
vec4 pat(int b,vec2 c){float t=(float(b)+(floor(c.x/2.)*2.+1.)/64.)*.2,ts=U.x,te=ts+.6,tf=(float(b)+c.x/64.)*.2;float y=c.y;vec4 r=vec4(0.,0.,0.,1.);
 float ph=exp(-max(0.,U.y-tf)*3.2)*step(tf,U.y);
 float gridx=step(c.x,1.);float hx=step(1.,mod(c.x,2.))*0.;float lum=.42+.75*ph;
 /* the person */
 float o1=step(ts,t)*step(t,te);r.g+=o1*bar(y,52.,9.,talk(t,1.))*(lum+.25);
 /* turn by turn: the old talk runs to its end */
 float o2=step(t,U.z),o3=step(U.z+.4,t)*step(t,3.02);r.r+=o2*bar(y,31.,8.,talk(t,5.))*lum*.42+o3*bar(y,31.,8.,talk(t,7.))*(lum+.25);
 /* at the same time: stops and answers 0.4 s after the first word */
 float a=ts+.4;float o4=step(t,a-.04),o5=step(a,t)*step(t,a+1.3);r.r+=o4*bar(y,10.,8.,talk(t,5.))*lum*.42+o5*bar(y,10.,8.,talk(t,7.))*(lum+.25);
 /* the waiting, drawn as a dotted line in the colour of the person */
 float dash=step(.5,fract(c.x/8.));r.g+=(step(ts,tf)*step(tf,U.z+.4)*line(y-31.,1.1)*(1.-o2)+step(ts,tf)*step(tf,a)*line(y-10.,1.1)*0.+step(ts,tf)*step(tf,U.z+.4)*line(y-21.,.6)+step(ts,tf)*step(tf,a)*line(y-0.,.6))*dash*.9;
 r.g+=line(tf*320.-ts*320.,1.2)*step(y,62.)*(.35+.4*step(.5,fract(y/4.)));
 r.r+=gridx*step(.5,fract(y/4.))*.22+line(y-41.5,.4)*.05*step(.5,fract(c.x/4.));
 if(b==0&&c.x>=26.)r=vec4(texelFetch(txt,ivec2(int(c.x)+84,11*64+int(c.y)),0).rg*.9,0.,1.);
 r.rg+=vec2(.03,.0)*step(.965,h2(c+float(b)*7.));return r;}`;
/* 4: noise that is only noise, until it moves. U.x = distance moved (lights), U.y = is it moving */
export const P4 = `float lit(vec2 c){return step(.60,h2(c+vec2(37.,91.)));}
vec4 pat(int b,vec2 c){vec2 q=vec2(float(b-(b/4)*4),float(b/4))*64.+c;float h=h2(q*1.7+3.);float ep=floor(T*.22+h*9.);float bg=step(.60,h2(q+vec2(ep*3.1,ep*1.7)));
 vec2 t=q-vec2(128.,150.);vec4 tx=vec4(0.);vec2 g=t+vec2(128.,32.);if(g.x>=0.&&g.x<256.&&g.y>=0.&&g.y<64.)tx=texelFetch(txt,ivec2(int(g.x),2*0+uTxt*64+int(g.y)),0);
 float m=max(tx.r,tx.g);float s=floor(U.x);float v=0.;for(int j=0;j<7;j++){float l=lit(vec2(q.x-s+float(j),floor(q.y)));v=max(v,l*(j==0?1.:U.y*exp(-float(j)*.20)));}
 float still=lit(vec2(q.x-s,q.y));
 float I=mix(bg,mix(still,v,U.y),step(.5,m));float hot=m*U.y;bool sure=tx.g>.5;
 float fade=ss(92.,118.,q.y)*mix(1.,.45,ss(176.,200.,q.y))+.02;
 if(sure)return vec4(0.,.88+.12*sin(T*1.7+q.x*.07),0.,1.);
 I*=1.-.72*(1.-m)*ss(17.,11.,abs(q.y-134.))*ss(100.,84.,abs(q.x-128.));I*=mix(.13,1.25,hot)*(.65+.35*h)*mix(fade,1.,step(.5,m));return vec4(I,0.,0.,1.);}`;
/* 5: 975 lamps, 41 awake. aux.r = order of the 975, aux.g = order of the 594. U.x = 0 / 1, the switch */
export const P5 = `float awake(float rk,float n,float k){float c=T/2.6,e=floor(c),f=ss(.80,1.,fract(c));float w0=mod(rk-mod(e*k,n)+n,n),w1=mod(rk-mod((e+1.)*k,n)+n,n);return mix(step(w0,k-.5),step(w1,k-.5),f);}
vec4 pat(int b,vec2 c){if(b!=0)return vec4(0.);vec4 a=texelFetch(aux,ivec2(c),0);float i0=step(0.,a.r),i1=step(0.,a.g);float d=c.x/64.+h2(c)*.12;float k=clamp((U.x*1.3-d)*6.,0.,1.);
 float A=i0>0.?awake(a.r,975.,41.):0.,B=i1>0.?awake(a.g,594.,17.):0.;float body=mix(i0,i1,k);float I=mix(A,B,k)*.95+k*(1.-k)*2.*max(i0,i1)*h2(c+3.);
 return vec4(I,0.,0.,body*2.6);}`;
/* 6: a sea of light, and a hand. height 24 = cost 100. U.x = how deep the hand is (0..1), U.zw = finger of the visitor, V.x = its strength */
export const P6 = `float cap(vec2 p,vec2 a,vec2 b,float r0,float r1){vec2 q=p-a,d=b-a;float h=clamp(dot(q,d)/dot(d,d),0.,1.);return length(q-d*h)-mix(r0,r1,h);}
float smn(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float hand(vec2 p){p=rot(-.10)*p;float d=length(max(abs(p-vec2(0.,-26.))-vec2(18.,15.),0.))-13.;d=smn(d,cap(p,vec2(-23.,-14.),vec2(-34.,36.),8.4,6.6),5.);d=smn(d,cap(p,vec2(-8.,-8.),vec2(-11.,57.),8.8,7.0),5.);d=smn(d,cap(p,vec2(8.,-8.),vec2(13.,52.),8.7,6.8),5.);d=smn(d,cap(p,vec2(23.,-14.),vec2(35.,31.),7.6,5.8),5.);d=smn(d,cap(p,vec2(18.,-38.),vec2(55.,-6.),9.6,7.6),9.);return d;}
float hgt(vec2 p){float d=hand(p);float in_=ss(3.5,-3.5,d);float w=sin(p.x*.060+T*.9+2.*sin(p.y*.021+T*.35))*sin(p.y*.052-T*.7+1.6*sin(p.x*.018-T*.2));
 float rr=max(d,0.);float ring=sin(rr*.34-T*2.6)*exp(-rr*.045)*1.5*U.x+2.6*exp(-rr*rr*.012)*U.x*step(0.,d);vec2 e=p-U.zw;float l=length(e);float tap=(sin(l*.36-T*7.)*exp(-l*.07)*2.6-7.*exp(-l*l*.012))*V.x;
 return mix(24.+w*1.5+ring+tap,24.*(1.-.85*U.x)+(1.-U.x)*w*1.5+tap*.4,in_);}
vec4 pat(int b,vec2 c){vec2 p=vec2(float(b-(b/4)*4),float(b/4))*64.+c-127.5;float h=hgt(p),hx=hgt(p+vec2(1.,0.))-h,hy=hgt(p+vec2(0.,1.))-h;vec3 n=normalize(vec3(-hx,-hy,1.6));float d=hand(p);
 float in_=ss(1.,-2.,d);
 /* what the eye cannot see: from a light at depth D the line to the eye meets the sea at e. Outside the hand, the sea hides it */
 float D=24.-h;vec2 e=p+(vec2(-36.8,-163.)-p)*D/(128.+D);float vis=mix(1.,ss(1.2,-1.2,hand(e)),ss(2.5,6.,D));
 vec3 R=reflect(normalize(vec3(p.x*.004,1.05,-.85)),n);
 float st=pow(.5+.5*sin(R.y*7.+R.x*4.+R.z*3.),7.)*1.1+.9*pow(.5+.5*sin(R.x*11.-R.y*5.+1.),10.);
 float far=ss(168.,84.,length(p*vec2(.9,1.)));far*=mix(1.,.03,ss(-22.,-66.,p.x+p.y*.10)*ss(-45.,20.,p.y));float I=(.015+st*.62)*far;
 float rim=exp(-abs(d)*.55)*U.x;float far_=ss(-.2,.8,normalize(vec2(hand(p+vec2(1.,0.))-d,hand(p+vec2(0.,1.))-d)+1e-4).y);float wall=ss(2.5,-1.5,d)*ss(-4.,-.5,d)*ss(3.,7.,D)*U.x;
 vec2 q=rot(-.10)*p;float tip=min(min(length(q-vec2(-34.,36.)),length(q-vec2(-11.,57.))),min(min(length(q-vec2(13.,52.)),length(q-vec2(35.,31.))),length(q-vec2(55.,-6.))));
 float whorl=pow(.5+.5*sin(tip*1.35+2.*sin(atan(q.y,q.x)*2.)),2.)*ss(9.5,7.,tip);float palm=pow(.5+.5*sin(length((q-vec2(26.,-44.))*vec2(1.,.8))*.62),3.)*.7+pow(.5+.5*sin(length((q-vec2(-30.,-62.))*vec2(.9,1.))*.55+1.),5.)*.5;
 in_*=mix(.16,1.,ss(-1.,-11.,d));float sun=ss(2.,-7.,hand(p+vec2(-9.,13.)*ss(0.,1.,U.x)));in_*=mix(.10,1.,sun);float A=in_*(.20+mix(palm,whorl*1.2,ss(10.,8.,tip))*.85+.25*pow(.5+.5*sin(d*.30+T*1.6),6.))*U.x;
 float sea=1.-ss(1.,-2.,d)*U.x;float lip=exp(-max(d,0.)*.9)*step(0.,d)*U.x;return vec4((I*sea+lip*(.25+1.5*ss(-.3,1.,dot(normalize(vec2(hand(p+vec2(1.,0.))-d,hand(p+vec2(0.,1.))-d)+1e-4),vec2(.6,-.8)))))*mix(1.,vis,step(d,0.)),(A*.95+wall*far_*.42)*vis,h-24.,mix(1.,vis,step(d,0.)));}`;
/* 7: sixteen boards, sixteen rules. aux.b = own order, aux.a = everybody's order (the first board). U.x = 1: each its own; U.y = grown */
export const P7 = `vec4 pat(int b,vec2 c){vec4 a=texelFetch(aux,ivec2(int(float(b-(b/4)*4))*64+int(c.x),(b/4)*64+int(c.y)),0);float hb=h1(float(b)+.5),h=h2(c+float(b)*13.);
 float k=clamp((U.x*1.5-hb*.4-h*.08)*5.,0.,1.);float ar=mix(a.a,a.b,step(.5,k));float on=step(ar,1.01)*step(ar,U.y*1.05);
 float ph=mix(T*.11,T*(.07+.08*hb)+hb,k);float w=fract(ar-ph);float I=on*(.26+.95*exp(-w*7.));
 float warm=mix(0.,.955,k);float am=step(h,warm);
 float ht=on*mix(3.,3.+9.*(1.-ar)*(.3+.7*hb),k)+exp(-w*7.)*on*1.6;I+=k*(1.-k)*2.*h;
 return vec4(I*(1.-am),I*am,ht,1.);}`;
/* 8: three towers, one floor = one board. sure = filled, only talked about = outline */
export const P8 = `vec4 pat(int b,vec2 c){if(b>10)return vec4(0.);int tw=b<2?0:b<7?1:2;float row=float(tw==0?b:tw==1?b-2:b-7);float y=row*64.+c.y;if(b==1){y=c.y+12.8;if(c.y<51.)return vec4(0.);}float top=tw==0?76.8:tw==1?320.:256.;float h=h2(c+float(b)*31.);
 float side=min(c.x,63.-c.x);float I=0.,A=0.;
 if(tw==0){float in_=step(y,top);float bk=step(mod(c.x+floor(y/4.)*3.,8.),6.)*step(mod(y,4.),2.);I=in_*(.30+.45*bk)*(.7+.3*sin(T*1.3+y*.10+h*2.))+in_*step(top-3.,y)*.9;}
 else if(tw==1){float ol=max(step(side,1.),step(top-2.,y));float gone=step(.52,vn(vec3(c.x*.10,y*.045,3.)));I=ol*(.10+.30*gone*step(.3,h));float f=fract(y/64.*.5+T*.16+h2(vec2(c.x,7.))*3.);I+=step(.88,h2(vec2(c.x,2.)))*pow(1.-f,8.)*.55*step(y,300.);}
 else{float per=side<=1.?y:c.x;float ol=max(step(side,1.),step(top-2.,y));float d=step(.45,fract(per/12.-T*.55));I=ol*d*.95;float sc=exp(-abs(y-mod(T*52.,300.))*.10);I+=sc*.35*step(.5,h)+.05*step(.86,h);}
 return vec4(I,A,0.,1.);}`;
export const MORE = [P2, P3, P4, P5, P6, P7, P8];
