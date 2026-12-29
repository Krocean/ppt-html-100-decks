/* section.js : page 3, a cut through the layers. Not anatomy: a picture of two habits. Left of the drop something lies on top, right of it something goes in. */
import { NOISE, OUT } from './glsl.js';
export const SECTION = `varying vec2 vUv;uniform float uTime,uSurf,uBot,uK,uCare,uAl,uKy,uKr,uEdge;${NOISE}${OUT}
vec3 lay(int i){return i<=0?vec3(.96,.56,.36):i==1?vec3(.86,.36,.23):i==2?vec3(.62,.17,.13):i==3?vec3(.37,.075,.080):i==4?vec3(.215,.034,.045):vec3(.115,.014,.024);}
float bnd(int i,float x){float f=float(i);return (i==0?.62:i==1?1.45:i==2?2.55:i==3?3.95:i==4?6.4:9.5)+(.05+.055*f)*sin(x*(.95-.09*f)+f*1.9+uTime*.10)+(.03+.05*f)*sn(vec2(x*.8,f*7.+uTime*.05));}
void main(){vec2 p=vUv*vec2(16.,9.);float sf=uSurf+.07*sin(p.x*.8+uTime*.25)+.05*sn(vec2(p.x*.9,uTime*.12));
 float drip=uBot+.55*sn(vec2(p.x*.7,3.))+1.5*pow(vn(vec2(p.x*1.5,9.)),4.)*-1.;float ab=smoothstep(drip-.02,drip+.03,p.y);vec2 kq=(p-vec2(uK,uKy))/max(uKr,.01);float kr=length(kq);if(ab<=0.&&kr>1.02)discard;
 float d=sf-p.y;float kx=uK+.5*sn(vec2(p.y*.7,uTime*.1))*smoothstep(0.,3.,d);float care=smoothstep(-.55,.55,p.x-kx)*uCare;
 vec3 c=vec3(0.);float al=1.;float px=9./720.;
 if(d>0.){
  int li=0;float lo=0.,hi=bnd(0,p.x);for(int i=0;i<5;i++){float b=bnd(i,p.x);if(d>b){li=i+1;lo=b;hi=bnd(i+1,p.x);}}
  float v=clamp((d-lo)/(hi-lo),0.,1.),fl=float(li);vec3 base=lay(li);base=mix(base,lay(li+1),v*.45);
  float e=d-lo,e2=max(hi-d,0.)+step(9.,d)*3.;v=clamp(v,0.,1.);float glass=exp(-e*7.)*.55+exp(-e*28.)*.5;float dark=exp(-e2*5.)*.30;
  float br=0.;if(li==0){vec2 q=vec2(p.x*1.15,d/.62*4.);float row=floor(q.y);q.x+=.5*mod(row,2.)+.2*sin(row*3.);vec2 f=fract(q)-.5;f.x*=1.;float bx=max(abs(f.x)*1.05-.47,abs(f.y)-.36);br=smoothstep(.02,-.05,length(max(vec2(abs(f.x)*1.1-.40,abs(f.y)-.24),0.))-.12);base=mix(base*.62+vec3(.10,.03,.0)*care,base*(1.02+.12*hash2(vec2(floor(q.x),row))),br);}
  /* the light: outside the drop's side it stops at the top, on the other side it wanders down and comes back out */
  vec2 w=vec2(p.x*.9,d*.55-uTime*.10);w+=.55*vec2(sn(w*1.3+3.),sn(w*1.3+9.));float vein=pow(1.-abs(sn(w*1.25)),4.)*.8+.35*vn(w*2.2);
  float deep=exp(-d*.24),shut=exp(-d*1.25);
  vec3 lit=base*(.55+1.05*deep)+vec3(1.,.42,.10)*deep*(.16+.62*vein)*smoothstep(4.6,1.5,d)+vec3(1.,.42,.10)*deep*.16*smoothstep(8.5,.5,d);
  float gr=0.;{vec2 q=vec2(p.x*1.6,d*1.2-uTime*.22);vec2 ip=floor(q),fp=fract(q)-.5;vec2 h=hash22(ip);float rr=length(fp-(h-.5)*.6);gr=smoothstep(.09,.02,rr)*step(.55,h.x)*deep*smoothstep(4.2,2.8,d);}lit+=vec3(1.,.72,.35)*gr*.8;
  vec3 cov=base*(.30+.35*shut)*vec3(.86,.80,.84);
  c=mix(cov,lit,care);c+=mix(vec3(.30,.15,.12)*.35,vec3(1.,.62,.36),care)*glass*(li==0?.35:.5)*mix(.5,1.,deep);c*=1.-dark;
  c*=1.-.55*(1.-care)*exp(-d*5.);
  /* while it is still rising: the near edge of the slab catches the light */
  if(uEdge>0.)c+=uEdge*(vec3(1.,.80,.62)*exp(-d*13.)*.85+vec3(.55,.22,.14)*exp(-d*3.)*.35);
 }else{
  float h=-d;al=0.;
  /* the coat that covers */
  float end=smoothstep(uK-.10,uK-.75,p.x);float th=(.86+.10*sn(vec2(p.x*.9,2.))+.05*sn(vec2(p.x*2.7,7.)))*sqrt(max(end*(2.-end),0.));
  float a=smoothstep(th+px,th-px,h)*step(.001,end);if(a>0.){float v=h/max(th,.01);vec3 k=mix(vec3(.80,.50,.37),vec3(1.12,.86,.70),smoothstep(0.,.75,v));k+=vec3(1.)*smoothstep(.78,.90,v)*smoothstep(1.02,.94,v)*(.35+.35*vn(vec2(p.x*1.4,1.)));k*=.96+.08*vn(vec2(p.x*3.,h*14.));k=mix(k,vec3(.55,.24,.18),smoothstep(.18,.0,v)*.55);c=k;al=a;}
  /* on the other side: a thin wet film with small domes going down */
  float rt=smoothstep(uK+.1,uK+.9,p.x)*uCare;float cell=floor(p.x/1.3),hx=hash2(vec2(cell,4.));float ph=fract(uTime*.10+hx);float R=(.20+.22*hx)*(1.+ph*.9),hh=(.34+.3*hx)*pow(1.-ph,1.4)*smoothstep(0.,.06,ph);float cx=(cell+.5+.25*(hx-.5))*1.3;float u=(p.x-cx)/R;float dm=.07+hh*sqrt(max(1.-u*u,0.))*1.;float a2=smoothstep(dm+px,dm-px,h)*step(.02,rt)*rt;
  if(a2>0.){float v=h/dm;vec3 k=mix(vec3(1.25,.62,.16),vec3(1.,.42,.08),v);k+=vec3(1.)*smoothstep(.25,.0,abs(u+.35))*smoothstep(.45,.7,v)*smoothstep(.95,.8,v)*.9*step(.1,hh);k+=vec3(1.,.7,.35)*smoothstep(.75,1.,v)*.35;c=mix(c,k,a2);al=max(al,a2);}
 }
 {float g=p.y-uBot+.9*sn(p*vec2(.5,.9)+uTime*.2);c=mix(c,vec3(1.25,.72,.44),exp(-max(g,0.)*.85)*.9*smoothstep(-3.2,-1.6,uBot));}
 /* the drop is the handle */
 {vec2 q=kq;float r=kr;if(r<1.02&&uKr>.01){float z=sqrt(max(1.-r*r,0.));vec3 n=vec3(q,z);float in_=1.-smoothstep(.985,1.01,r);vec3 k=mix(vec3(1.05,.40,.07),vec3(1.35,.78,.28),smoothstep(.5,-.9,q.y+q.x*-.3));k=mix(k,vec3(.55,.13,.03),smoothstep(.62,1.,r)*.62);k+=vec3(1.3,.75,.3)*pow(max(-n.y*.8+n.x*.35,0.),3.)*.7;vec2 s=q-vec2(-.34,.42);s=rot(.5)*s;k+=vec3(1.,.97,.93)*smoothstep(.07,-.05,max(abs(s.x)-.20,abs(s.y)-.11)-.02)*.95;k+=vec3(1.)*smoothstep(.05,.0,abs(r-.86))*smoothstep(.3,.9,q.x)*.35;c=mix(c,k,in_);al=max(al*ab,in_);ab=max(ab,in_);}
 else{float fall=clamp((sf-uKy)*.2,0.,1.);float up=max(p.y-uKy,0.);c+=vec3(1.,.42,.10)*fall*step(0.,d)*(exp(-pow((p.x-uK)/(.55+up*.05),2.))*exp(-up*.28)*step(uKy,p.y)*.55+.55*exp(-max(r-1.,0.)*.9));}}
 if(al<=0.)discard;gl_FragColor=vec4(fin(c),al*ab*uAl);}`;
