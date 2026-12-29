/* What the edible things are made of. Every kind has a shader text of its own, made here from the same frame: a card that finds all kinds in one text (tried) keeps room for the longest of them in every point and draws four times slower on a Mac,
 * and Windows cannot share the work of translating one long text between its processors. The text of a kind must be the same on every page of a Mac, whatever that page shows: all pieces stand here, none comes from the scenes. */
import { NOISE, BACK } from './glsl.js';
import { SWING } from './tubes.js';
import { seeded } from './stage.js';
export const PH = 1.72, X5 = -2.62, U5 = 1.13;            // the boards: how high one is, where the first day of the groove begins, how wide a day is
export const HH = 4.62, GX = -3.10, GD = .158;             // height of the hill; first grain of a row and the way to the next one
/** bites taken out of the board one after the other: x, y, when */
export const EB = (() => { const r = seeded(41), l = []; for (let i = 0; i < 15; i++) { const x = (i % 5 - 2) * 3.1 + (r() - .5) * .7, y = (Math.floor(i / 5) - 1) * 2.75 + (r() - .5) * .7; l.push([x, y, (Math.abs(x + 5.5) / 12 + r() * .35) * .62]); } return l.map(b => b.map(v => +v.toFixed(3))); })();
const n3 = v => v.toFixed(3);
/* A kind: vert moves `transformed`; skin changes diffuseColor, rf (roughness), cao (how much light gets in) and bends `normal`; emit adds to outgoingLight when the light is computed. keep: what emit wants to know of skin.
 * Two places, c0 and c1, wait for that through the light. First come the raw things, then the ones with cooked maps, then the ones with holes (`discard`). uKind is the number of the kind: the loops count with it, because Windows
 * writes out every loop whose end it knows. grain, crumb and berry are drawn many at a time (class Many in mats.js). */
const GLARE = 'vec3 vd=normalize(vViewPosition),rr=reflect(-vd,normal);float bx=smoothstep(.25,.6,rr.y)*smoothstep(1.,.8,rr.y)*smoothstep(-.9,-.4,rr.x)*smoothstep(.5,.0,rr.x);outgoingLight+=uKey*bx*c0;';
const PLACE = 'vR=aD;place(transformed,transformedNormal);vNormal=normalize(transformedNormal);';
const RAW = {
  plain: {},
  floor: { emit: 'outgoingLight*=vec3(.42,.36,.32);' },
  grain: { vert: PLACE, skin: 'diffuseColor.rgb*=vR.rgb;' },
  crumb: { vert: PLACE, skin: 'diffuseColor.rgb*=(.62+.7*vn(vO*4.5))*vR.rgb;normal=normalize(normal+.55*(vn3(vO*7.,4.,9.)-.5));' },
  /* pulled marshmallow: fine strands along the thread, folds round it, light that comes through where it is thin, cocoa on what looks up */
  dough: { keep: { wetq: 'c0', thin: 'c1' },
    vert: 'vR=vec4(cos(uv.y*6.283185307),sin(uv.y*6.283185307),uv.x,aA.w);transformed+=normal*aA.w*.30*(vn(vec3(vR.xy*1.05,uv.x*.42))-.5)*smoothstep(.03,.12,aA.w);' + SWING,
    skin: `vec3 qq=vec3(normalize(vR.xy),vR.z),tg=vec3(-qq.y,qq.x,0.)*.07;float big=smoothstep(.015,.075,vR.w),f0=0.,dA=0.,dU=0.;for(int i=0;i<(big>0.?5:1);i++){float s=i%2==1?1.:-1.,f=fb(i==0?qq:qq+s*(i<3?tg:vec3(0.,0.,.12)));if(i==0)f0=f;else if(i<3)dA+=s*f;else dU+=s*f;}thin=smoothstep(.19,.05,vR.w);wetq=smoothstep(.52,.70,vn(vec3(qq.xy*1.6,qq.z*.8+20.)));rf=mix(.50,.20,wetq*.8);cao=mix(1.,.55+.42*f0,big);diffuseColor.rgb*=mix(vec3(1.,.88,.74),vec3(1.),smoothstep(.45,1.0,f0));
      if(big>0.){vec3 p1=dFdx(vViewPosition),p2=dFdy(vViewPosition);float u1=dFdx(vR.z),u2=dFdy(vR.z),t1=qq.x*dFdx(vR.y)-qq.y*dFdx(vR.x),t2=qq.x*dFdy(vR.y)-qq.y*dFdy(vR.x),dt=t1*u2-t2*u1;vec3 bt=p1*u2-p2*u1,bu=p2*t1-p1*t2;float l1=length(bt),l3=length(bu);if(l1>1e-12&&l3>1e-12){bt*=-sign(dt)/l1;bu*=-sign(dt)/l3;normal=normalize(normal-big*(bt*dA*2.1+bu*dU*.5));}
      float upn=dot(normal,(viewMatrix*vec4(0.,1.,0.,0.)).xyz),co=0.;vec3 nc=vnn(vO*vec3(3.6,3.6,6.),vO*62.,vO*150.);co=smoothstep(.0,.9,upn)*big*smoothstep(.045,.10,vR.w)*smoothstep(.40,.72,nc.x)*smoothstep(.40,.66,nc.y*.6+nc.z*.4);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.115,.044,.020)*(.7+.6*vn(vO*60.)),co*.86);rf=mix(rf,.95,co);wetq*=1.-co;}`,
    emit: `vec3 vd=normalize(vViewPosition),rr=reflect(-vd,normal);float bx=smoothstep(.30,.56,rr.y)*smoothstep(1.,.84,rr.y)*smoothstep(-.90,-.50,rr.x)*smoothstep(.40,.0,rr.x),ed=pow(1.-clamp(dot(vd,normal),0.,1.),2.2);outgoingLight+=uKey*bx*(.10+.26*wetq)*(1.-.6*thin)+diffuseColor.rgb*vec3(1.,.52,.22)*uKey*(ed*.30+thin*(.08+.12*(1.-ed)));if(uPale>0.)outgoingLight=mix(outgoingLight,vec3(dot(outgoingLight,vec3(.36,.52,.12)))*vec3(1.08,.97,.82),uPale*.6);` },
  /* the plate has every face twice, once turned over (uv.y + 2): the light sees the turned normal, the look-up of the shadow the one of the front */
  plate: { keep: { lr: 'c0' },
    vert: 'if(uv.y>1.5)vNormal=-vNormal;if(uMelt>0.){float a=atan(position.z,position.x);float w=(vn(vec3(cos(a)*1.6,sin(a)*1.6,2.))-.5)*1.3+(vn(vec3(cos(a)*4.,sin(a)*4.,6.))-.5)*.6;transformed.xz*=1.+w*uMelt;transformed.y=mix(transformed.y,.05+.03*(1.-smoothstep(6.,8.,length(position.xz))),uMelt);}',
    skin: `vec2 q=vec2((vO.x-uAt.x)/uAt.z+.5,.5-(vO.z-uAt.y)/uAt.w);vec3 na=vnn(vO*3.,vO*9.,vO*2.),nb=vnn(vO*1.1,vO*1.4,vO*6.);float d=-1.,wob=(na.x-.5)*.10+(na.y-.5)*.05;bool inq=q.x>.0&&q.x<1.&&q.y>0.&&q.y<1.&&uSauce>0.;if(inq)d=su(q)+wob*.8+.06;
      float run=clamp(uSauce*1.5-q.x*.5-.12*na.z,0.,1.),th=mix(.95,0.,smoothstep(0.,1.,run)),aw=.035;d-=th;float cov=inq?smoothstep(-aw,aw,d):0.,sh=inq?smoothstep(-.42,.05,su(q+vec2(-.006,.010))-th)*.32:0.;
      diffuseColor.rgb*=1.-.05*nb.x;diffuseColor.rgb*=1.-sh*(1.-cov);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.052,.015,.0065),cov);rf=mix(.22,.10,cov);lr=length(vO.xz)+.5*(nb.y-.5)+.12*(nb.z-.5);float irn=uRing.y>0.?smoothstep(uRing.x-.12,uRing.x+.5,lr):uIron;if(irn>0.){diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.040,.016,.009)*(.8+.4*vn(vO*7.)),irn);rf=mix(rf,.80,irn);}
      if(cov>.01){vec2 e=vec2(.0016,.0032);float a=su(q+vec2(e.x,0.))-su(q-vec2(e.x,0.)),b=su(q+vec2(0.,e.y))-su(q-vec2(0.,e.y)),k=(1.-smoothstep(.0,.62,d))*2.6+.25;vec3 w=normalize(vec3(-a*k*3.,1.,b*k*3.)+vec3(vn(vO*5.)-.5,0.,vn(vO*5.+9.)-.5)*.22);normal=normalize(mix(normal,(viewMatrix*vec4(w,0.)).xyz,cov));}`,
    emit: 'if(uRing.y>0.){float rg=lr-uRing.x-.25,hot=exp(-rg*rg*(rg<0.?40.:.9))*min(1.,uRing.y*1.6);outgoingLight=mix(outgoingLight,outgoingLight*vec3(1.,.55,.35),hot*.6)+vec3(1.5,.24,.03)*hot*(.6+.6*vn(vO*4.));}' },
  /* front of a board, with writing (uHas) or without */
  sign: { skin: `float edge=${n3(PH / 2)}-abs(vO.y),gr=vn(vec3(vO.xy*vec2(1.2,3.),1.))*.12+vn(vec3(vO.xy*30.,3.))*.06;diffuseColor.rgb=mix(cU,cA,uLit)*(.92+gr);diffuseColor.rgb*=smoothstep(.0,.05,edge)*.35+.65;rf=.30+gr;
      if(uHas>0.){float d=su(vB),cov=smoothstep(-.05,.05,d),sh=smoothstep(-.75,.15,su(vB+vec2(-.0035,.030)))*.55;diffuseColor.rgb*=1.-sh*(1.-cov);diffuseColor.rgb=mix(diffuseColor.rgb,mix(cU,cB,.35+.65*uLit)*(.96+.04*gr),cov);rf=mix(rf,.13,cov);
      if(cov>.01){vec2 e=vec2(.0009,.0065);float a=su(vB+vec2(e.x,0.))-su(vB-vec2(e.x,0.)),b=su(vB+vec2(0.,e.y))-su(vB-vec2(0.,e.y)),k=1.-smoothstep(.1,.75,d);normal=normalize(normal+k*cov*vec3(-a,-b,0.)*2.2);}}` },
  /* side of a board: a groove of as many days as it has bulges, filled with raspberry up to uLen */
  groove: { keep: { gel: 'c0', dome: 'c1' },
    skin: `vec2 P=vO.xy;vec3 nn=vnn(vec3(P*vec2(40.,60.),2.3),vec3(P*2.6,uTime*.25),vec3(P*2.6+7.,uTime*.25));float t=tr(P),gd=ge(t,P),inT=uHas*smoothstep(.012,-.012,t),sh=uHas*smoothstep(.02,-.05,t)*smoothstep(-.34,.02,tr(P+vec2(-.10,.16))),n1=nn.x;gel=uHas*step(.004,uLen)*smoothstep(.010,-.010,gd);dome=smoothstep(0.,.30,-gd);
      diffuseColor.rgb*=mix(vec3(1.),vec3(.93,.80,.72),inT);diffuseColor.rgb*=1.-.42*sh;diffuseColor.rgb*=.985+.02*n1;
      vec3 rb1=mix(vec3(.70,.030,.075),vec3(.34,.006,.022),dome);rb1=mix(vec3(.80,.62,.55),rb1,uOn*.86+.14);diffuseColor.rgb=mix(diffuseColor.rgb,rb1,gel);rf=mix(.40+.15*n1,.13,gel);
      float dt=1.;for(int i=1;i<6;i++){dt=min(dt,length(P-vec2(${n3(X5)}+float(i)*${n3(U5)},.66)));}float dts=uHas*smoothstep(.034,.022,dt);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.20,.13),dts*.8);
      vec2 gT=vec2(0.),gG=vec2(0.);for(int i=0;i<uKind-GROOVE+4;i++){float s=i%2==0?1.:-1.;vec2 o=i<2?vec2(s*.012,0.):vec2(0.,s*.012);float a=s*tr(P+o),b=s*ge(s*a,P+o);if(i<2){gT.x+=a;gG.x+=b;}else{gT.y+=a;gG.y+=b;}}gT/=.024;gG/=.024;vec2 sl=-gT*(1.2*exp(-pow((t+.05)/.055,2.))-.7*exp(-pow((t-.05)/.05,2.)))*uHas*(1.-gel),wv=vec2(nn.y-.5,nn.z-.5)*.05;sl+=gel*(gG*1.35*pow(1.-dome,1.5)+wv);normal=normalize(normalMatrix*normalize(vec3(sl,1.)));`,
    emit: 'outgoingLight+=vec3(.55,.03,.07)*gel*uKey*(.10+.25*pow(1.-dome,2.))*uOn;' },
  print: { skin: 'diffuseColor.rgb*=texture2D(tP,vB).rgb;' },
  tag: { skin: 'diffuseColor.rgb*=texture2D(tP,vec2(vO.x/1.8+.5,vO.y+.5)).rgb*(.95+.08*vn(vec3(vO.xy*60.,1.)));' },
  cream: { vert: 'transformed+=normal*aA.w*.16*smoothstep(.35,.6,uv.x)*sin(uv.x*11.+aA.z-uTime*1.3)*smoothstep(1.,.90,uv.x);' + SWING,
    skin: 'float cn=vn(vO*24.);diffuseColor.rgb*=.86+.28*vn(vO*6.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.40,.33,.09),smoothstep(.74,.86,cn)*.6);c0=.22;', emit: GLARE },
  puddle: { skin: 'diffuseColor.rgb*=.86+.28*vn(vO*5.);c0=.22;', emit: GLARE }
}, COOKED = {
  fill: { skin: 'c0=.20*smoothstep(.50,.26,rf)*cao;', emit: GLARE },
  bite: { vert: 'float el=length(position.xy/vec2(4.12,2.22));transformed.xy*=1.+(uB-1.)*smoothstep(2.4,1.,el);' },
  hill: { vert: 'transformed.y=position.y*uUp;if(uSlide>0.){float k=clamp(uSlide*1.6-.35*vn(position*.8)-(1.-position.y/5.)*.25,0.,1.);k=k*k*(3.-2.*k);transformed.y=mix(position.y,-.12,k);transformed.xz+=vec2(-.2,1.6)*sin(k*3.1416)*position.y*.7;}',
    skin: `float bd=abs(vO.y-${n3(HH * 15 / 28 - .02)}),fb2=fwidth(vO.y);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.035,.07),uBand*smoothstep(.030+fb2,.030,bd)*step(length(vO.xz),4.));` },
  /* the small sweets: aD = how each is turned (a quaternion), its length - 1 = how far it is a raspberry already. vUse.z, vUse.w: that and its size */
  berry: { vert: 'float be=length(aD)-1.;transformed=mix(transformed,normalize(transformed)*vec3(1.,.96,1.),be);' + PLACE + 'vR=aD/(1.+be);vUse.zw=vec2(be,length(vec3(aA.x,aB.x,aC.x)));',
    skin: 'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.52,.014,.045),vUse.z);rf=mix(rf,.08,vUse.z);cao=mix(cao,1.,vUse.z);normal=normalize(mix(normalize(normalMatrix*turned(kn)),normalMatrix*turned(normalize(vO)),vUse.z));', emit: 'outgoingLight+=vec3(.5,.02,.06)*vUse.z*uKey*.16;' },
  /* the sweet: aA, tN2 and tA2 are the crust it has before it turns soft */
  shell: { keep: { mm: 'c0' }, vert: 'transformed=mix(aA.xyz,position,uSoft);vO=transformed;',
    skin: `if(uSoft<1.){vec4 a2=texture2D(tA2,vB),n2=texture2D(tN2,vB);diffuseColor.rgb*=mix(a2.rgb*a2.rgb/max(kA.rgb*kA.rgb,vec3(1e-4)),vec3(1.),uSoft);rf=mix(a2.a,rf,uSoft);cao=mix(n2.a,cao,uSoft);normal=normalize(normalMatrix*(mix(n2.xyz,kN.xyz,uSoft)*2.-1.));}mm=smoothstep(.70,.73,vB.y);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.872,.745)*max(max(diffuseColor.r,diffuseColor.g),diffuseColor.b),mm*uPale);
      if(uMicro>0.&&vB.y<.62){vec3 mi=vn3(vO*95.,9.,18.)*.6+vn3(vO*260.,9.,18.)*.4-.5;normal=normalize(normal+mi*.55*uMicro);rf=clamp(rf+.35*uMicro*(vn(vO*120.)-.4),.1,1.);}`,
    emit: 'if(uGlowIn>0.&&vB.y<.62){float v=exp(-abs(vO.x)*3.2)*smoothstep(.50,.12,cao);outgoingLight+=vec3(.55,1.,.05)*v*uGlowIn;}if(uPale>0.)outgoingLight=mix(outgoingLight,vec3(dot(outgoingLight,vec3(.36,.52,.12)))*vec3(1.08,.98,.84),mm*uPale*.62);outgoingLight+=diffuseColor.rgb*uKey*(mm*(.05+.13*pow(clamp((dot(normal,uL)+.8)/1.8,0.,1.),2.))*mix(.5,1.,cao)+(1.-mm)*uSoft*.10*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.));' }
}, HOLES = {
  /* the wall of chocolate pours down (uPour), sets (uWet) and goes in three bites (uC) */
  wall: { keep: { lw: 'c0' },
    vert: 'transformed.z=mix(position.z,.0,uWet>=1.?1.:smoothstep(0.,1.,uWet*1.95-.95*clamp(position.y*.125+.5,0.,1.)));',
    skin: `float yf=fr(vO.x);if(uPour<1.&&vO.y<yf)discard;float cd=min(one1(vO.xy,vec2(2.25,-.25),uC.x,0.),min(one1(vO.xy,vec2(-.1,.25),uC.y,2.),one1(vO.xy,vec2(-2.45,-.1),uC.z,4.)));if(cd<0.)discard;
      float lip=uPour<1.?exp(-max(vO.y-yf,0.)/.20):0.;lw=smoothstep(0.,1.,uWet*1.95-.95*clamp(vO.y*.125+.5,0.,1.)-.10*(vn(vO*1.3)-.5)*step(uWet,.999));if(uWet>=1.)lw=1.;rf=mix(rf,.22,lw);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.062,.019,.0085),lw);cao=mix(cao,1.,lw);
      float rm=smoothstep(.34,.30,cd);vec3 rc=mix(vec3(.80,.68,.54),mix(vec3(.2,.3,.02),vec3(.45,.6,.06),vn(vec3(vO.xy*7.,1.))),smoothstep(.20,.17,cd+.03*vn(vec3(vO.xy*9.,2.))));diffuseColor.rgb=mix(diffuseColor.rgb,rc,rm);rf=mix(rf,.4,rm);
      if(uWet>0.){vec2 wq=vO.xy*vec2(1.5,.42)+vec2(0.,uPour*2.6);vec3 sm=normalize(vec3((vn(vec3(wq*vec2(1.,.4),2.))-.5)*.80,(vn(vec3(wq*.5+9.,3.))-.5)*.16,1.));normal=normalize(mix(normal,sm,lw));nonPerturbedNormal=mix(nonPerturbedNormal,vec3(0.,0.,1.),lw);}if(lip>.01){float s=(fr(vO.x+.05)-fr(vO.x-.05))*10.;normal=normalize(normal+lip*2.4*vec3(s*.8,-1.,0.));}`,
    emit: `if(lw>.01){float rn=0.;for(int i=0;i<5;i++){float fi=float(i),x0=-5.1+fi*2.45+.7*sin(fi*5.3)+.16*sin(vO.y*.9+fi*2.+uPour*5.);float dx=vO.x-x0,wd=.05+.035*sin(vO.y*1.7+fi*3.+uPour*9.);rn+=exp(-dx*dx/(wd*wd))*smoothstep(.25,.75,vn(vec3(fi*7.,vO.y*.55+uPour*3.5,1.)));}vec3 vd=normalize(vViewPosition),rr=reflect(-vd,normal);float bx=smoothstep(.0,.5,rr.y)*smoothstep(1.,.6,rr.y);outgoingLight+=lw*uKey*(bx*.13+rn*vec3(1.,.93,.84)*.42);}` },
  /* the wrapper: a zigzag cut at both ends, the question pressed into it */
  paper: { skin: `if(abs(vO.x)>6.14+.11*abs(fract(vO.z*3.2)*2.-1.))discard;float d=su(vB),wear=vn(vec3(vB*vec2(520.,300.),1.))*.5+vn(vec3(vB*vec2(90.,50.),1.))*.5,cov=smoothstep(-.12,.10,d)*uInk,fold=smoothstep(.35,.8,cao);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.90,.77)*(.93+.07*wear),cov*(.90+.10*fold));rf=mix(rf,.5,cov);if(uEat>0.&&uEat<1.){float e=eaten(vec2(vO.x+.10,-vO.z-.16));diffuseColor.rgb*=mix(.35,1.,smoothstep(-.02,.42,-e));}
      if(uInk>0.){vec2 e=vec2(.0008,.0014),g=vec2(su(vB+vec2(e.x,0.))-su(vB-vec2(e.x,0.)),su(vB+vec2(0.,e.y))-su(vB-vec2(0.,e.y)));float k=exp(-d*d*7.);normal=normalize(normal+(viewMatrix*vec4(vec3(g.x,0.,-g.y)*k*1.1*uInk,0.)).xyz);}` },
  /* the board of chocolate with a dent for every grain (uDent); it has no maps. It is eaten away (uEat) */
  slab: { skin: `vec2 P=vO.xy;float ed=9.;if(uEat>0.){ed=eaten(P);if(ed<0.)discard;}float n1=fbm(vec3(P*.55,1.));rf=mix(.34,.66,uDent)+.10*n1;diffuseColor.rgb*=.86+.3*n1;
      vec2 cell=vec2((P.x-(${n3(GX)}))/${n3(GD)},(1.55-P.y)/.88);float rr=clamp(floor(cell.y+.5),0.,4.);vec2 c=vec2(clamp(floor(cell.x+.5),0.,49.),rr);float ly=(1.55-rr*.88)-P.y,ln=ly>0.?-.12:.12;vec2 q=vec2(P.x-(${n3(GX)}+c.x*${n3(GD)}),ly+ln),tb=abs(vec2(P.x-.78,ly))-vec2(4.06,.29)+.12;float dl=length(q),dent=uDent*smoothstep(.075,.03,dl),td=length(max(tb,0.))+min(max(tb.x,tb.y),0.)-.12,tray=uDent*smoothstep(.012,-.012,td),bev=uDent*exp(-td*td*900.);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.020,.0062,.0030),tray*.85);diffuseColor.rgb*=1.-.5*dent;float rim=smoothstep(.20,.17,ed);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.75,.62,.48),vec3(.20,.085,.04),smoothstep(.03,.09,ed)),rim);rf=mix(rf,.7,rim);
      vec2 sl=(vec2(vn(vec3(P*1.1,4.)),vn(vec3(P*1.1,8.)))-.5)*.10+uDent*q*(smoothstep(.09,.06,dl)*smoothstep(.0,.05,dl))*-3.;sl+=bev*vec2(sign(P.x-.78)*step(tb.y,tb.x),sign(ly)*-1.*step(tb.x,tb.y))*-.4;normal=normalize(normalMatrix*normalize(vec3(sl,1.)));` }
};
const KIND = { ...RAW, ...COOKED, ...HOLES }, names = Object.keys(KIND), at = k => names.indexOf(k);
/** number of a kind */
export const kindOf = k => { if (!(k in KIND)) throw new Error('no such kind: ' + k); return at(k); };
/** everything a kind can be told, and what it is if nobody says it. A program keeps the last value it was given, so every material brings all of them. tN, tA: cooked maps; tP: writing or print */
export const TOLD = {
  float: { uSss: 0, uTime: 0, uBgZ: 0, uPale: 0, uSoft: 1, uMicro: 0, uGlowIn: 0, uMelt: 0, uSauce: 0, uIron: 0, uLit: 0, uHas: 0, uLen: 0, uOn: 0, uB: 1, uUp: 1, uSlide: 0, uBand: 0, uPour: 1, uWet: 0, uEat: 0, uDent: 0, uInk: 0 },
  vec2: { uHaze: 0, uRing: 0 }, vec3: { uL: 0, uKey: 0, uSssC: 0, cA: 0, cB: 0, cU: 0, uC: 0 }, vec4: { uAt: 0 }, sampler2D: { tN: null, tA: null, tN2: null, tA2: null, tP: null }
};
const told = (...types) => types.map(t => `uniform ${t} ${Object.keys(TOLD[t]).join()};`).join('') + 'uniform int uKind;\n' + names.map((n, i) => `#define ${n.toUpperCase()} ${i}\n`).join('');
/* distance to the edge of a letter; the folds of dough; how a groove and its filling are shaped; three noises that make a direction (a loop, as in the folds of the dough: vn is long, and the card makes its code anew wherever it is called); a direction turned with its sweet | how far the wall has come down; a bite; all bites */
const HEAD = `float su(vec2 q){return (texture2D(tP,q).r-.502)*2.;}
`, HEAD1 = `vec3 vnn(vec3 a,vec3 b,vec3 c){vec3 r=vec3(0.);for(int i=0;i<min(uKind,3);i++){float v=vn(i==0?a:i==1?b:c);if(i==0)r.x=v;else if(i==1)r.y=v;else r.z=v;}return r;}
vec3 vn3(vec3 p,float a,float b){return vnn(p,p+a,p+b);}
float fb(vec3 q){vec3 n=vnn(vec3(q.xy*1.05,q.z*.42),vec3(q.xy*2.7,q.z),vec3(q.xy*6.4,q.z*1.5+9.));return n.x*1.15+n.y*.42+n.z*.17;}
float rb(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}float sx(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return max(a,b)+h*h*k*.25;}
float tr(vec2 p){float x=p.x-(${n3(X5)});float c=clamp(floor(x/${n3(U5)}),0.,5.);float a=length(vec2(x-(c+.5)*${n3(U5)},p.y))-${n3(U5 / 2 - .012)};float b=rb(vec2(x-${n3(3 * U5)},p.y),vec2(${n3(3 * U5 - .3)},.20),.2);float h=max(.24-abs(a-b),0.)/.24;return min(a,b)-h*h*.06;}
float ge(float t,vec2 p){float e=${n3(X5)}+uLen*${n3(U5)};return sx(t+.05,p.x-e,.16);}
vec3 turned(vec3 v){v.y*=.92;vec3 t=2.*cross(vR.xyz,v);return (v+vR.w*t+cross(vR.xyz,t))*vUse.w;}
`, HEAD2 = `float fr(float x){return mix(4.3,-7.0,uPour)-(vn(vec3(x*.95,1.,3.))*2.3+vn(vec3(x*2.3,4.,3.))*.8-1.5)*smoothstep(0.,.12,uPour);}
float one1(vec2 p,vec2 c,float k,float s){vec2 q=p-c;float a=atan(q.y,q.x);return k<=0.?9.:length(q*vec2(.95,1.))-k*(2.45+.13*pow(abs(sin(a*7.+s)),.6)+.10*sin(a*3.+s));}
const vec3 EB[15]=vec3[15](${EB.map(b => `vec3(${b.map(n3).join()})`).join()});float eaten(vec2 p){float d=9.;for(int i=0;i<15;i++){float k=clamp((uEat-EB[i].z)/.16,0.,1.);k=1.-pow(1.-k,3.);if(k<=0.)continue;vec2 q=p-EB[i].xy;float a=atan(q.y,q.x);d=min(d,length(q)-k*(2.56+.17*pow(abs(sin(a*8.+float(i))),.6)));}return d;}
`;
/** one stage of a kind, with the two places it may keep something in */
const piece = (part, kind) => { const { [part]: c = '', keep: h } = KIND[kind]; return c && h ? c.replace(new RegExp(`\\b(${Object.keys(h).join('|')})\\b`, 'g'), n => h[n]) : c; };
/* four places for what a kind wants to know of a corner point or of a copy: aA, aB, aC = the rows of the matrix that puts a copy in its place, aD = its colour or turn (Many); aA: threads (tubes.js), crust (shell) */
const GIVEN = `attribute vec4 aA,aB,aC,aD;
void place(inout vec3 p,out vec3 n){vec3 m=normal/(aA.xyz*aA.xyz+aB.xyz*aB.xyz+aC.xyz*aC.xyz);n=normalMatrix*vec3(dot(aA.xyz,m),dot(aB.xyz,m),dot(aC.xyz,m));vec4 q=vec4(p,1.);p=vec3(dot(aA,q),dot(aB,q),dot(aC,q));}
`;
const VARY = 'varying vec4 vUse,vR;varying vec3 vO;\n#define vB vUse.xy\n', MAPS = 'vec4 kA=texture2D(tA,vB),kN=texture2D(tN,vB);diffuseColor.rgb*=kA.rgb*kA.rgb;rf=kA.a;cao=kN.a;vec3 kn=kN.xyz*2.-1.;normal=normalize(normalMatrix*kn);\n';
/** the two shader texts of three.js with one kind in them */
export function skin(vertex, fragment, kind) {
  const put = (s, list) => { for (const [a, b] of list) { if (!s.includes(a)) throw new Error('not in the shader: ' + a); s = s.replace(a, () => b); } return s; }, inc = n => `#include <${n}>`;
  return [put(vertex, [
    [inc('common'), `${inc('common')}\n${VARY}${told('float')}${NOISE}${GIVEN}`],
    [inc('begin_vertex'), `${inc('begin_vertex')}\nvUse=vec4(uv,0.,0.);vR=vec4(0.);vO=position;\n${piece('vert', kind)}`]
  ]), put(fragment, [
    [inc('common'), `${inc('common')}\n${VARY}${told('float', 'vec2', 'vec3', 'vec4', 'sampler2D')}uniform mat3 normalMatrix;\n${BACK}${NOISE}${HEAD}${kind in HOLES ? HEAD2 : HEAD1}`],
    [inc('normal_fragment_maps'), `float cao=1.,rf=roughness,c0=0.,c1=0.;\n${kind in RAW || kind === 'slab' ? '' : MAPS}${piece('skin', kind)}\nroughnessFactor=clamp(rf,.05,1.);`],
    // a lamp that is off costs nothing: `inner` burns only while the sweet glows
    [inc('lights_fragment_begin'), `#undef RE_Direct\n#define RE_Direct(l,p,n,v,c,m,r) if(l.visible)RE_Direct_Physical(l,p,n,v,c,m,r)\n${inc('lights_fragment_begin')}`],
    [inc('aomap_fragment'), 'reflectedLight.indirectDiffuse*=cao;reflectedLight.indirectSpecular*=cao*cao;reflectedLight.directDiffuse*=mix(1.,cao,.55);reflectedLight.directSpecular*=smoothstep(.1,.7,cao);'],
    [inc('opaque_fragment'), `if(uSss>0.){float wr=clamp((dot(normal,uL)+.75)/1.75,0.,1.),ed=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);outgoingLight+=diffuseColor.rgb*uSssC*uSss*uKey*(wr*wr*.75+.25*ed*ed)*mix(.4,1.,cao);}\n${piece('emit', kind)}
{float hz=smoothstep(uHaze.x,uHaze.y,vViewPosition.z);if(hz>0.)outgoingLight=mix(outgoingLight,back(gl_FragCoord.xy),hz);}\n${inc('opaque_fragment')}`],
    [inc('dithering_fragment'), `gl_FragColor.a=${kind === 'floor' ? 'uBgZ' : 'vViewPosition.z'};`]
  ])];
}
