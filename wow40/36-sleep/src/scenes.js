/* height, tint, crease of every scene. One formula family: dune ridges and quilt puffs. */
export const SCENES = `
float gk=.10; // how round a crest is: rounder far away
float crest(float x){float f=fract(x);const float a=.70;float up=f/a,dn=(1.-f)/(1.-a);up=f<a?up*up*(1.6-.6*up):1.+(up-1.)*1.4;dn=pow(max(dn,0.),1.25);return smin(up,min(dn,2.),gk);}
// moonlit dunes: crests that wander, a gentle back and a steep lee side
float dunes(vec2 p){
  vec2 w=vec2(vn(p*.13+3.1),vn(p*.13+17.7))*2.-1.;vec2 q=p+w*3.4;
  float a=q.x*.155+q.y*.085+.35*sin(q.y*.23+1.);
  float n=vn(p*.16+31.);
  float h=crest(a)*(.35+1.05*n);
  float nr=1.-smoothstep(12.,24.,fd);if(nr>0.){float b=q.y*.30-q.x*.13+1.4*vn(p*.21+51.);h=mix(h,smax(h,crest(b)*(.22+.62*vn(p*.24+71.)),.25),nr);}
  return h;
}
// diamond quilting: puffs between seams, small puckers that pull toward the thread
float quilt(vec2 p,float q){
  vec2 u=vec2(p.x+p.y,p.x-p.y)*.70711/q,f=abs(fract(u+.5)-.5),c=floor(u+.5);
  float puff=pow(clamp(1.-pow(1.-2.*f.x,3.),0.,1.)*clamp(1.-pow(1.-2.*f.y,3.),0.,1.),.62);
  float pk=(vn(vec2(u.y*7.,c.x*7.3+f.x*2.))-.5)*exp(-f.x*9.)+(vn(vec2(u.x*7.,c.y*5.1+f.y*2.+40.))-.5)*exp(-f.y*9.);
  float cr=(vn(p*2.3/q+9.)-.5)*.22;
  return q*(.17*puff+.075*pk*smoothstep(0.,.06,min(f.x,f.y))+.10*cr*puff);
}
float cap(vec2 p,vec2 a,vec2 b,float ra,float rb,float ha,float hb){vec2 d=b-a;float t=clamp(dot(p-a,d)/dot(d,d),0.,1.);float x=length(p-a-d*t)/mix(ra,rb,t);return mix(ha,hb,t)/(1.+x*x*sqrt(x));}
// someone asleep on the side, knees drawn up
vec2 sleeper(vec2 p){ // height, how much of it breathes
  float ch=cap(p,vec2(4.62,-3.9),vec2(5.0,-2.3),.98,1.0,1.72,1.60);
  float h=smax(ch,cap(p,vec2(5.0,-2.2),vec2(5.45,-.5),.92,1.06,1.40,1.92),.6);
  h=smax(h,cap(p,vec2(5.4,-.4),vec2(3.2,1.25),.90,.64,1.80,1.42),.5);
  h=smax(h,cap(p,vec2(3.2,1.25),vec2(5.35,2.75),.56,.46,1.36,.94),.3);
  h=smax(h,cap(p,vec2(5.4,2.8),vec2(6.1,3.15),.46,.40,.92,.86),.25);
  h=smax(h,cap(p,vec2(4.1,-3.4),vec2(3.1,-2.5),.44,.38,1.05,.66),.45);
  return vec2(h,exp(-dot((p-vec2(4.8,-2.9))*vec2(.55,.42),(p-vec2(4.8,-2.9))*vec2(.55,.42))));
}
float pillow(vec2 p,vec2 c,vec2 s,float hgt,float an){vec2 d=p-c;float ca=cos(an),sa=sin(an);d=vec2(d.x*ca-d.y*sa,d.x*sa+d.y*ca)/s;
  if(max(abs(d.x),abs(d.y))>1.25)return 0.;d*=1.+.16*max(1.-abs(d.yx),0.)*abs(d.xy);float r=pow(pow(abs(d.x),3.6)+pow(abs(d.y),3.6),1./3.6);float k=max(1.-r*r,0.);
  float w=vn(p*vec2(1.1,2.4)+c*3.)+.5*vn(p*vec2(2.6,4.4)+c);float cor=exp(-6.*(1.-abs(d.x))*(1.-abs(d.x)))*exp(-6.*(1.-abs(d.y))*(1.-abs(d.y)));
  k=k*k/(k+.05);return hgt*pow(k,.60)*(1.-.18*cor)+.10*pow(k,.5)*(w-.75);}
// long soft folds that run out from the sleeper
float folds(vec2 p){vec2 q=p+vec2(vn(p*.35+5.),vn(p*.35+25.))*1.6;float a=q.x*.40+q.y*.62;float n=vn(p*.3+61.);float f=fract(a);float u=f<.6?f/.6:(1.-f)/.4;return u*u*(3.-2.*u)*n*n;}
float bre(float t){float f=fract(t/6.4);return f<.42?smoothstep(0.,.42,f):1.-smoothstep(.42,1.,f);}
// the one who sleeps: hair loose on the pillow, an ear, the nape. No face.
const vec2 HC=vec2(4.30,-5.85); // the middle of the head; the same place as in hair() of strands.js
void head(vec2 p,float far,inout float h,inout float white,inout float cr){
  vec2 q=p-HC;float qq=dot(q,q);if(qq>9.)return;
  float up=.04*bk*bre(time-.3);
  // the neck runs from the back of the head down to the shoulder, under the cover
  vec2 a=vec2(.02,.30),d=vec2(.42,1.70);float t=clamp(dot(q-a,d)/dot(d,d),0.,1.),nk=length(q-a-d*t),rn=mix(.54,.64,t*t);
  float ny=mix(1.14,1.00,t)+up+sqrt(max(rn*rn-nk*nk,0.))*1.05,sk=smoothstep(rn,rn-.05,nk)*far;
  // the round of the head
  vec2 r2=vec2(q.x*.985+q.y*.17,q.y*.985-q.x*.17)/vec2(.86,1.00);float r=length(r2),dm=smoothstep(1.,.96,r)*far,hy=1.10+up+.84*sqrt(max(1.-r*r,0.));
  // the shade where they touch the pillow
  cr=max(cr,.46*exp(-max(r-1.,0.)*5.)*far*(1.-sk));
  float b=h;if(sk>0.)h=max(h,mix(h,ny,sk));if(dm>0.)h=max(h,mix(h,smax(hy,sk>0.?ny:hy-1.,.18),dm));
  float in1=max(sk,dm);if(in1>0.){
    float hl=smoothstep(.03,-.09,q.y-(.62+.42*smoothstep(-.12,-.48,q.x)-.42*smoothstep(.12,.52,q.x)-.10*q.x))*dm; // the hairline: over the nape, up behind the ear
    white=mix(white,2.,in1);cr=mix(cr,.10+.35*exp(-abs(nk-rn)*9.)*sk*(1.-dm),in1);cr=max(cr,hl*.93);}
}
vec3 S1(vec2 p){
  float pl=max(pillow(p,vec2(4.7,-7.1),vec2(3.55,2.15),2.05,.05),pillow(p,vec2(-3.6,-7.5),vec2(3.9,2.2),2.35,-.05));
  vec2 sl=sleeper(p-vec2(ST.x,ST.x*.3));
  if(U0.x>.5){float h=smax(dunes(p)+.24,sl.x*ST.w+.24,.6);h=smax(h,pl,.08);return vec3(h,clamp(smoothstep(.02,.2,pl),0.,1.),0.);}
  float k=0.,cr=0.,d=0.,dl=0.,tail=0.,eb=0.;
  vec2 u=(p-TX.xy)/(TX.zw*2.)+.5;
  if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){dl=mix(mix(DY.x,DY.y,smoothstep(.31,.36,u.y)),DY.z,smoothstep(.63,.68,u.y));if(dl>0.){vec4 t=texture2D(txt,u);d=t.r;tail=t.b;eb=smoothstep(0.,.10,u.x)*smoothstep(1.,.90,u.x)*smoothstep(0.,.08,u.y)*smoothstep(1.,.92,u.y);k=smoothstep(.0,.55,t.g)*eb;}}
  float bd=sl.x*(1.+.26*br*sl.y);
  float calm=1.-.78*k*dl,on=smoothstep(.35,1.3,bd);
  float ez=p.y+4.62+.16*sin(p.x*1.3+.6)+.22*(vn(p*vec2(.9,.3))-.5)-.35*on-.42*exp(-pow((p.x-4.55)/.62,2.)); // the upper edge of the cover, open around the neck
  float far=smoothstep(.07,-.09,ez);
  float h=bd+.24;
  h+=folds(p)*.40*calm*(1.-.65*on);
  h+=quilt(p,1.15)*calm*(1.-.30*on)*(1.-smoothstep(1.05,.85,ez)*.85);
  float dc=length(p-vec2(4.3,-2.6));h+=.05*bk*bre(time-.14*dc)*(1.-on)*exp(-dc*dc*.012); // the breath runs on through the cover
  if(ST.z>0.){float xf=3.4-11.2*ST.y+.5*sin(p.y*.9),zn=smoothstep(4.2,2.8,p.x)*smoothstep(-4.4,-3.2,p.y)*smoothstep(5.,3.4,p.y);float wb=smoothstep(xf-.2,xf+1.4,p.x);
    vec2 g=p+vec2(vn(p*.55+5.),vn(p*.55+25.))*1.5;float w1=pow(.5+.5*sin(g.x*3.1+g.y*1.7),2.2)*(.35+.9*vn(p*.8+3.)),wv=exp(-pow((p.x-xf-.35)/.55,2.));
    h+=ST.z*zn*(1.-dl*eb)*(.20*w1*wb+.42*wv*(1.-.6*ST.y));}
  h+=.05*exp(-pow((ez-.92)/.07,2.));
  float mat=.05*vn(p*vec2(1.4,.7))-.05; // the sheet
  h=mix(h,mat,far);
  vec2 hd=p-HC;float hh=dot(hd,hd),rh=sqrt(hh),ha=atan(hd.y,hd.x); // the pillow sinks under the weight, swells around it and is drawn into creases
  float dent=.95*exp(-pow(rh/1.18,3.))-.16*exp(-pow((rh-1.75)/.42,2.))+.060*pow(.5+.5*sin(ha*7.+2.5*vn(hd*1.2+3.)),3.)*exp(-pow((rh-1.38)/.42,2.));
  h=smax(h,pl-dent*smoothstep(.2,1.,pl),.08);
  float white=max(smoothstep(.02,.2,pl)*far,far);
  white=max(white,smoothstep(.93,.89,ez)*.95);
  cr=.52*exp(-hh*.30)*(1.-far)*smoothstep(1.05,.90,ez); // the turned-down edge is less bright right by the head
  head(p,far,h,white,cr);
  if(dl>0.){float c=smoothstep(.43,.56,d)*smoothstep(.40,1.,dl);cr=max(cr,c);h-=dl*(.12*smoothstep(.36,.90,d)-.012*smoothstep(.10,.36,d)*(1.-smoothstep(.36,.5,d))+.05*tail*(1.-smoothstep(.36,.46,d)));}
  return vec3(h,white,cr);
}
// one night as a landscape: the front hem is the sleep curve itself
vec3 S2(vec2 p){
  const float zf=3.1;float dz=zf-p.y;
  float x=p.x+(vn(vec2(p.y*.35,p.x*.18))-.5)*1.7*smoothstep(0.,5.,dz)+(vn(vec2(p.y*.12+9.,p.x*.1))-.5)*2.6*smoothstep(2.,14.,dz);
  vec4 f=texture2D(prof,vec2(x/17.+.5,.5));
  float sl=f.b;
  float h=f.r*(1.+.05*br);
  h+=(quilt(p,1.0)*.75+folds(p*1.3)*.20)*smoothstep(0.,.8,dz)*(.55+.45*sl);
  h+=.035*dz*smoothstep(2.,9.,dz)*(1.+vn(p*.3)*2.);
  float hang=smoothstep(0.,-.55,dz);
  h=mix(h,-7.5,hang*hang);
  return vec3(h,f.g*smoothstep(-.05,.05,dz),smoothstep(.02,-.35,dz)*.9);
}
// one closed lid, as wide as a hill; something slides beneath it
vec3 S3(vec2 p){
  const float K=2.02;vec2 q=(p-vec2(1.05,-2.35))/K;q.y+=.030*q.x*q.x; // the same numbers as lashes() in strands.js
  vec2 e=q/vec2(2.45,1.02);float r=length(e);
  vec2 eb=(q-vec2(0.,.05))/vec2(2.55,1.50);float d2=dot(eb,eb),dome=exp(-1.15*pow(d2,1.35)); // the round of the eye goes on under the lower lid
  float h=.86*dome;
  vec2 b=q-vec2(U0.x,U0.y+.02);float bb=dot(b,b)/(.80*.80);h+=.40*exp(-pow(bb,1.4))*smoothstep(1.25,.7,r);
  h+=.40*exp(-pow((q.y+2.35-.08*q.x)/.80,2.))*smoothstep(4.8,1.2,abs(q.x-.3));                    // the brow, only a slope
  float r3=length((q-vec2(.06,.10))/vec2(2.62,1.30)),open=smoothstep(.10,-.35,q.y)*smoothstep(2.9,1.9,abs(q.x-.1));h-=.060*exp(-pow((r3-1.)/.050,2.))*open;h+=.05*smoothstep(1.,1.25,r3)*open; // the fold above
  float lo=smoothstep(-.10,.14,e.y);h-=.030*smoothstep(.985,1.03,r)*exp(-max(r-1.,0.)*5.)*lo;       // the edge of the lid rests on the other
  float cr=.20*exp(-pow((r-1.01)/.05,2.))*lo;
  h=h*1.50+.10*(vn(p*.9+3.)-.5)+.06*folds(p*.9+7.)*smoothstep(1.2,1.8,r)+.012*(vn(p*vec2(.8,4.2))-.5)*dome;
  // a page and a half
  float w=0.;if(p.x>3.2&&p.y>2.&&p.x<6.3)for(int i=0;i<2;i++){vec2 c=i==0?vec2(4.05,3.08):vec2(5.42,2.68),hs=i==0?vec2(.60,.80):vec2(.60,.40);vec2 g=p-c;g=vec2(g.x*.998+g.y*.06,g.y*.998-g.x*.06);vec2 k=abs(g)-hs;float in1=smoothstep(.012,-.012,max(k.x,k.y));
    if(in1>0.){w=max(w,in1);float y=(g.y+hs.y);float ro=y/.062,li=floor(ro);float col=g.x>0.?1.:0.,xx=(g.x>0.?g.x-.03:g.x+.55)/.50;float tx=step(.13,y)*step(y,2.*hs.y-.09)*step(.0,xx)*step(xx,.62+.38*step(.12,h2(vec2(li,col+float(i)*7.))))*smoothstep(.30,.42,abs(fract(ro)-.5)*-1.+.72);
      if(i==0&&y<.13)tx=step(.055,y)*step(y,.095)*step(abs(g.x),.36);cr=max(cr*(1.-in1),tx*.55*in1);h=mix(h,.17+.03*sin(g.x*3.),in1);}
    h-=.05*exp(-max(max(k.x,k.y),0.)*14.)*(1.-in1);}
  return vec3(h,w,cr);
}
float shore(vec2 p){return .085*dot(p,vec2(.42,-.90))+quilt(p,1.5)*1.15+folds(p*.8+3.)*.42;}
// every twenty seconds the water comes
vec3 S4(vec2 p){
  float g=shore(p)-U1.w*exp(-dot(p-U1.xy,p-U1.xy)/1.5);
  float rp=.010*sin(dot(p,vec2(2.1,-4.4))+time*1.1+3.*vn(p*.5))+.012*(vn(p*1.7+vec2(time*.21,-time*.3))-.5);
  float l=U0.x+rp+.05*(vn(p*.45+time*.05)-.5);
  float d=l-g;
  return vec3(max(g,l),d,0.);
}
// two waves that lean toward each other
vec3 S5(vec2 p){
  float s=p.x<0.?-1.:1.,z=p.y;float mz=.95*(vn(vec2(z*.30,s*4.+7.))-.42)+.16*sin(z*.9+time*.22*s+s);
  float X=abs(p.x)-mz*smoothstep(.1,1.2,abs(p.x));float H=(1.7+.7*vn(vec2(z*.34,s*9.))+(s<0.?U0.x:U0.y)*.45);
  const float XC=1.62;float a=clamp((X-.66)/(XC-.66),0.,1.),bk=max(X-XC,0.);
  float h=X<XC?H*pow(a,.62)*(1.-.10*(1.-a)):H*(.22+.78*exp(-bk*bk*.22-bk*.12));h-=.06*exp(-pow((X-XC)/.10,2.));
  float rr=X+.22*vn(vec2(z*.8,X*1.5+s))+.3*sin(z*.5+s*2.);
  h+=.26*crest(rr*1.05)*exp(-bk*.55)*smoothstep(XC,XC+.5,X)*(.5+vn(vec2(z*.5,s*3.+X)));
  h+=.10*(vn(vec2(X*1.4,z*4.6))-.5)*smoothstep(3.4,1.5,X)*smoothstep(.62,.95,X);
  h+=.07*(vn(p*.8+s*20.)-.5)+.05*folds(p*.8+s*4.);
  float cr=0.,w=0.;
  float hem=exp(-pow((X-XC-.012)/.018,2.))*(.55+.45*smoothstep(.35,.6,vn(vec2(z*9.,X*20.))));
  for(int i=0;i<5;i++){vec2 g=p-vec2(0.,-3.0+1.52*float(i));float r=length(g);if(r<.6){h-=.10*exp(-r*r*22.);float on=step(abs(float(i)-U0.z),.4);float bt=smoothstep(.170,.146,r);h+=.15*bt;w=max(w,bt*(.42+.58*on));}}
  w=max(w,hem*.62);
  float dk=smoothstep(-.02,.02,p.x)*(1.-w);
  return vec3(h,dk+w*2.,cr);
}
// one bed with one sleeper, head away from us: g from the middle of its head end, hw half width. Gives height, cover (1) or sheet and pillow (.45), hair, inside
vec4 bed(vec2 g,float len,float sd,float b,float k,float big){ // big: how much larger the head is drawn
  float body=cap(g,vec2(.05,1.35),vec2(.12,2.7),.42,.44,.62,.60)*(1.+.12*b);body=smax(body,cap(g,vec2(.12,2.7),vec2(-.30,3.7),.40,.32,.60,.46),.3);body=smax(body,cap(g,vec2(-.30,3.7),vec2(.25,4.75),.30,.22,.44,.30),.2);body*=mix(1.,.72,(big-1.)*2.);
  float t=.20*sqrt(clamp(-sd/.20,0.,1.))+.035*sin(g.y*7.+g.x*3.)*smoothstep(-.35,0.,sd),cr=0.;
  float c=t+quilt(g+vec2(.0,.2),.6)*.85*k*smoothstep(0.,-.25,sd)+body*smoothstep(0.,-.5,sd);
  if(g.y<.98){float pl=pillow(g,vec2(0.,.52),vec2(.86,.44),.42,0.);c=max(t*.6,pl);vec2 hd=(g-vec2(.04,.62))/vec2(.21,.26)/big;float hr=dot(hd,hd);if(hr<1.){c=max(c,.46+.24*big*sqrt(1.-hr));cr=smoothstep(1.,.8,hr)*(.88+.1*vn(g*vec2(40.,9.)));}}
  return vec4(c,g.y<.98?.45:1.,cr,smoothstep(.02,-.05,sd));}
// noon. twenty-six people lie side by side, each in a bed on the sand: nine, eight and nine
vec3 S6(vec2 p){
  float h=dunes(p*.52+vec2(20.,3.))*1.5*(.10+.90*smoothstep(-10.,-17.,p.y)+.9*smoothstep(4.2,6.,p.y))+.10*vn(p*.5);
  float w=0.,cr=0.;
  if(p.y>-9.9&&p.y<3.4&&abs(p.x)<12.4){
    float row=clamp(floor((p.y+8.9)/3.5),0.,2.),nc=row==1.?8.:9.,cx=clamp(floor(p.x/2.62+nc*.5),0.,nc-1.),k=cx+(row<.5?0.:row<1.5?9.:17.);
    vec2 c=vec2((cx-(nc-1.)*.5)*2.62,-8.75+3.5*row)+vec2(h2(vec2(k,2.))-.5,h2(vec2(k,3.))-.5)*vec2(.16,.12);float an=(h2(vec2(k,4.))-.5)*.10;
    const float K=.60;vec2 g=p-c;g=vec2(g.x*cos(an)+g.y*sin(an),g.y*cos(an)-g.x*sin(an))/K;float fl=h2(vec2(k,6.))<.5?-1.:1.;
    const float LN=5.3,HW=1.12;vec2 q=vec2(abs(g.x)-HW,abs(g.y-LN*.5)-LN*.5);float sd=length(max(q,0.))+min(max(q.x,q.y),0.);
    h-=.10*exp(-max(sd,0.)*4.);
    if(sd<.05){vec4 b=bed(vec2(g.x*fl,g.y),LN,sd,sin(time*1.1+k*2.),.55,1.5);h=mix(h,h+.16+b.x*K*1.25,b.w);w=b.y*b.w;cr=b.z*b.w;}
  }
  float tide=smoothstep(0.,.30,p.y-8.2+U0.z*4.4+.16*p.x*(1.-U0.z*1.4)*-1.+1.3*vn(p*vec2(.42,.6)+4.)+.25*vn(p*2.3+time*.2));h-=.10*tide;
  return vec3(h,tide-w,cr);
}
// three covers, as long as three nights
vec3 S7(vec2 p){
  float h=-.02+.02*vn(p*1.2),w=1.,cr=0.;
  for(int i=0;i<3;i++){float cx=.62+2.86*float(i),len=i==0?U0.x:i==1?U0.y:U0.z;const float hw=1.2;
    vec2 g=vec2(p.x-cx,p.y+3.55);if(abs(g.x)>1.6)continue;
    vec2 k=vec2(abs(g.x)-hw,abs(g.y-len*.5)-len*.5);float sd=length(max(k,0.))+min(max(k.x,k.y),0.);
    if(sd>.6)continue;vec4 b=bed(g,len,sd,sin(time*(.86+.09*float(i))+float(i)*2.),1.,1.);
    h=mix(h,b.x,b.w);cr=max(cr,b.z);w=min(w,1.-b.w);h-=.05*exp(-max(sd,0.)*7.)*(1.-b.w);
    if(sd>0.&&g.y>len-.1&&g.y<7.03&&abs(g.x)<hw){float m=smoothstep(0.,.03,g.y-len)*smoothstep(7.02,6.99,g.y)*smoothstep(hw,hw-.03,abs(g.x));w=mix(w,.80-.38*U0.w*(abs(float(i)-U1.x)<.4?1.:0.),m);}
  }
  return vec3(h,w,cr);
}
// the market sits on the bed
vec3 S8(vec2 p){
  const float q=.70,st=q*.70711;
  vec2 g=(p-vec2(4.35,-1.75))/vec2(3.2,2.6);float gg=dot(g,g),pr=exp(-pow(gg,1.6));
  vec2 v=p-vec2(1.2,.2);float along=dot(v,vec2(-.88,.47)),side=dot(v,vec2(.47,.88));float gr=exp(-side*side*1.3)*smoothstep(-1.6,.6,along)*smoothstep(6.5,1.,along); // the weight runs on toward the buttons
  float cm=mix(.30,1.,smoothstep(-2.6,-.6,p.y+.35*max(p.x-1.,0.)))*mix(1.,.35,smoothstep(4.0,4.6,p.y));float h=quilt(p,q)*.86*cm*(1.-.7*pr)+folds(p*.7+11.)*.30*smoothstep(-.5,-3.,p.y)*smoothstep(-1.,1.5,p.x)+folds(p*.9+4.)*.20-.72*pr*U0.x-.30*gr*U0.x;h+=.34*exp(-pow((length(g)-1.42)/.33,2.))*U0.x;
  float w=0.,cr8=0.;
  // a button in every knot of the quilting: twenty columns of five
  vec2 u=vec2(p.x+p.y,p.x-p.y)*.70711/q,ci=floor(u+.5);vec2 k0=vec2(ci.x+ci.y,ci.x-ci.y);vec2 kp=k0*st;float col=k0.x+13.,row=k0.y+1.;
  if(col>-.5&&col<19.5&&row>-.5&&row<9.5){float r=length(p-kp);float k=col*5.+floor(row*.5);float on=(k==7.||k==21.||k==38.||k==49.||k==62.||k==76.||k==93.)?1.:0.;
    h-=.10*exp(-r*r*22.);float bt=smoothstep(.190,.150,r);h+=.13*bt*(1.-.35*smoothstep(.13,.05,r))+on*.05*bt;w=bt*on;cr8=bt*(1.-on)*.62;if(on>.5)w=max(w,.50*exp(-r*r*9.));}
  return vec3(h,w,cr8);
}
// five waves until morning
const float RZ[5]=float[5](6.00,2.40,-2.20,-8.00,-16.00);const float RH[5]=float[5](1.50,1.66,2.17,3.07,4.43);
vec3 S9(vec2 p){
  float h=0.,w=0.;
  for(int i=0;i<5;i++){float f=float(i),z=RZ[i];float cz=z+.9*(vn(vec2(p.x*.17+f*7.,f*3.))-.5)*1.6+.06*p.x*(mod(f,2.)<.5?1.:-1.);float d=p.y-cz;
    float H=RH[i]*(.86+.28*vn(vec2(p.x*.13+f*11.,2.)))*(1.+.06*sin(time*.42-f*.9));
    float s=d>0.?exp(-d*d/(.9+.3*f)):exp(-d*d/(3.2+.8*f));if(i==4&&U0.y>0.){float x=p.x*.72;float sil=.95*exp(-pow((x+1.7)/.95,2.))+.62*exp(-pow((x-.35)/1.1,2.))+.95*exp(-pow((x-1.75)/.85,2.))+.42*exp(-pow((x-3.6)/.9,2.))+.62*exp(-pow(abs(x+3.55)/.62,2.6));H+=1.25*U0.y*sil*(1.+.05*sin(time*.98));}
    float hh=H*s;
    float lit=max(clamp(U0.x-f,0.,1.),i==4?mix(.17,.62*smoothstep(7.,4.,abs(p.x)),U0.y):.17);float l=exp(-pow((d-.05)/(.10+.04*f),2.))+.11*(d>0.?exp(-d*d/(.5+.3*f)):exp(-d*d/(1.6+.9*f)));if(hh>h){w=l*lit;h=hh;}}
  h=h+quilt(p,1.4)*.22+.10*folds(p);
  return vec3(h,w,0.);
}
`;
export const TINTS = `
  vec4 T5a=A[5],T5b=B[5];float skin=0.;
  if(sa==4)ta=0.;if(sb==4)tb=0.;
  if(sa==5){if(ta>1.05){alb=mix(alb,vec3(.93,.84,.66),min(ta*.5,1.)*(1.-m));em+=vec3(.93,.84,.66)*max(ta*.5-.55,0.)*.7*(1.-m);ta=0.;}}
  if(sb==5&&m>0.){if(tb>m*1.05){alb=mix(alb,vec3(.93,.84,.66),m);tb=0.;}}
  {float b6=(sa==6?max(-ta,0.):0.)+(sb==6&&sa!=6?max(-tb,0.):0.);if(b6>0.){float kc=smoothstep(.62,.86,b6/max(sa==6?1.-m:m,.01)),ks=sa==6?1.-m:m;alb=mix(alb,mix(vec3(.80,.77,.84),vec3(.30,.26,.56),kc),smoothstep(.05,.35,b6)*ks);}ta=max(ta,0.);tb=max(tb,0.);} // sheets and covers on the sand
  {float sk=(sa==1?clamp(g.g-1.,0.,1.)*(1.-m):0.)+(sb==1?clamp(g.b-1.,0.,1.)*m:0.);ta=min(ta,sa==1?1.:9.);tb=min(tb,sb==1?1.:9.);skin=sk;}
  alb=mix(alb,T5a.rgb,clamp(ta,0.,1.));alb=mix(alb,T5b.rgb,clamp(tb,0.,1.));em+=T5a.rgb*ta*T5a.a+T5b.rgb*tb*T5b.a;alb=mix(alb,vec3(.62,.42,.38),skin);
  float k6=(sa==6?ta:0.)+(sb==6&&sa!=6?tb:0.);
  if(sa==6||sb==6){float nk=nap6(P.xz,sa==6?Ua0.xy:Ub0.xy)*(sa==6?1.-m:m);vec4 T6=sa==6?T5a:T5b;alb=mix(alb,T6.rgb,nk*.93);em+=T6.rgb*nk*T6.a;k6=max(k6,nk);}if(k6>.5){vec2 c=P.xz*vec2(5.,3.2),ci=floor(c);float hs=h2(ci+3.);em+=vec3(.95,.86,.75)*step(.90,hs)*smoothstep(.16,.04,length(c-ci-.3-.4*vec2(h2(ci+9.),h2(ci+5.))))*(.4+.9*fract(hs*37.))*k6;}
  float k7=(sa==7?1.-m:0.)+(sb==7?m:0.);if(k7>0.){float inn=1.-(sa==7?g.g:g.b);alb=mix(alb,alb*vec3(1.05,.60,.70),k7*smoothstep(.62,.95,inn)*smoothstep(1.35,1.25,abs(P.x-3.48)));}
  float k4m=1.,dir4=1.;float k4=(sa==4?1.-m:0.)+(sb==4&&sa!=4?m:0.),wd=0.;
  if(k4>0.){k4m=smoothstep(-1.6,2.2,P.x+.25*P.z);dir4=mix(.62,1.,k4m);k4m*=smoothstep(4.4,3.0,P.z);wd=sa==4?g.g:g.b;water=smoothstep(-.004,.012,wd)*k4;float wet=smoothstep(U0.y+.02,U0.y-.10,P.y-max(wd,0.));alb*=(1.-.42*wet*k4)*mix(1.,dir4,k4);M7.x*=1.-.8*wet*k4;}
`;
export const WATER = `
  if(water>0.){
    vec2 q=P.xz;float tt=time;vec2 q0=q+.5*vec2(vn(q*.9+tt*.07),vn(q*.9+31.-tt*.06));vec2 rn=vec2(0.);{float am=.30,fr=2.6,an=.6;for(int i=0;i<6;i++){vec2 d=vec2(cos(an),sin(an));float ph=dot(q0,d)*fr+tt*(.7+.16*fr)+float(i)*1.7;rn+=d*cos(ph+.6*sin(ph*.5))*am;am*=.80;fr*=1.52;an+=2.399;}}
    vec3 wn=normalize(vec3(nn.x*.5+rn.x*.15,1.,nn.y*.5+rn.y*.15));
    float dp=clamp(wd,0.,1.6);vec3 deep=vec3(.021,.020,.066);
    vec3 cc=mix(col*vec3(.72,.76,.95),deep,1.-exp(-dp*4.2));
    vec3 R=reflect(-V,wn);float mu=max(dot(R,MD),0.);float fre=.03+.97*pow(1.-max(dot(wn,V),0.),5.);
    vec3 sk=mix(vec3(.10,.095,.21),vec3(.30,.28,.48),clamp(R.y,0.,1.));
    float cl=1.-WN.x*0.;float mask=k4m;
    cc=mix(cc,sk,fre*.9);cc+=vec3(.95,.86,.70)*(pow(mu,520.)*2.2+pow(mu,60.)*.10)*mask;
    float lace=vn(q*8.+rn*1.6)*.5+vn(q*19.+rn*2.4)*.5;float ed=exp(-wd*34.)*smoothstep(-.004,.006,wd);
    float band=exp(-pow((wd-.10)/.05,2.))*smoothstep(.50,.70,lace)*.55+exp(-pow((wd-.24)/.09,2.))*smoothstep(.54,.76,lace)*.35;
    float foam=clamp(ed*(.55+.6*smoothstep(.35,.6,lace))+band,0.,1.)*(.16+.84*mask);
    cc=mix(cc,vec3(.62,.60,.74)*(.5+.6*sh),foam*.85);
    col=mix(col,cc,water);
  }
`;
/* page 6: the short night that comes over one bed; the same places as in S6 */
export const NAP = `
float nap6(vec2 p,vec2 pick){if(p.y<-9.9||p.y>3.4||abs(p.x)>12.4)return 0.;
  float row=clamp(floor((p.y+8.9)/3.5),0.,2.),nc=row==1.?8.:9.,cx=clamp(floor(p.x/2.62+nc*.5),0.,nc-1.),k=cx+(row<.5?0.:row<1.5?9.:17.);
  float ph=fract(time/6.3+h2(vec2(k,5.)))*6.3,nap=smoothstep(0.,.18,ph)*smoothstep(.75,.50,ph)*step(.5,h2(vec2(k,31.)+floor(time/6.3+h2(vec2(k,5.)))));nap=max(nap,pick.x==k?pick.y:0.);if(nap<=0.)return 0.;
  vec2 g=(p-vec2((cx-(nc-1.)*.5)*2.62,-7.16+3.5*row))/vec2(1.17,1.67);g*=g;g*=g;return nap*smoothstep(1.05,.86,pow(g.x+g.y,.25));}
`;
