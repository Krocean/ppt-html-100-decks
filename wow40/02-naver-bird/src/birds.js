/* How a bird is drawn: wing beat, belly colour, light, air. The numbers of the 65,536 come from flock.js (4 small float textures). */
import * as THREE from 'three';
import { SKY } from './sky.js';
export const SIDE = 256;
export function birdMaterial(U, def, own = {}) {
  return new THREE.ShaderMaterial({
    defines: def, side: THREE.DoubleSide, uniforms: { ...U, ...own },
    vertexShader: `precision highp float;precision highp int;
attribute vec3 ap;attribute vec4 k;
uniform sampler2D t0,t1,t2,t3;uniform int uFirst;uniform vec3 uEye;uniform vec2 uAir;uniform float uHead,uTurn;
${def.SOLO ? 'uniform vec4 o0,o1,o2,o3;' : ''}
varying vec3 vN,vV,vL;varying vec4 vK;varying vec3 vAir;varying float vA,vT,vF,vS;
${SKY}
void main(){
${def.SOLO ? 'vS=1.;' : 'vS=.8+.4*fract(sin(float(gl_InstanceID)*12.9898)*43758.5453);'}
${def.SOLO ? 'vec4 a=o0,b=o1,c=o2,d=o3;' : `int id=gl_InstanceID+uFirst;ivec2 uv=ivec2(id%${SIDE},id/${SIDE});vec4 a=texelFetch(t0,uv,0),b=texelFetch(t1,uv,0),c=texelFetch(t2,uv,0),d=texelFetch(t3,uv,0);`}
  if(a.w<=.01){gl_Position=vec4(2.,2.,2.,1.);return;}
  vec3 f=normalize(b.xyz),r=normalize(cross(f,c.xyz)),u=cross(r,f);
  vec3 p=position; float part=k.x,sd=sign(p.x),ax=abs(p.x),fold=d.z; vec3 n=vec3(0.,1.,0.);
  if(part<1.5&&part>.5){
    float a1=.12+b.w+d.y*sin(d.x),a2=d.y*.8*sin(d.x-1.15)-.1*d.y-b.w*.45; float q=max(ax-.05,0.),w=.42; float an=a1+a2*smoothstep(w*.72,w*1.25,q);
    float xr=q<w?q*cos(a1):w*cos(a1)+(q-w)*cos(a1+a2),yr=q<w?q*sin(a1):w*sin(a1)+(q-w)*sin(a1+a2);
    xr*=1.-.1*max(0.,cos(d.x))*d.y; n=vec3(-sin(an)*sd,cos(an),0.); p=vec3((.05+xr)*sd,yr,p.z-.1*max(0.,cos(d.x))*d.y*q)+n*(position.y-.0);
    if(ax<.05)p=position;
  } else if(part<.5||part>2.5&&part<3.5) n=vec3(sd*sqrt(max(0.,1.-k.z*k.z)),k.z,0.);
  p=mix(p,ap,fold);
  if(part>.5&&part<1.5&&fold>.5) n=normalize(vec3(sd*.75,.7,0.));
#ifdef FEATHERS
  float hd=smoothstep(.22,.31,position.z)*step(2.5,part)*(1.-step(4.5,part))+step(5.5,part);
  if(hd>0.){ vec3 o=vec3(0.,.02,.29),q=p-o; float ct=cos(uTurn*hd),st=sin(uTurn*hd); q=vec3(q.x*ct+q.z*st,q.y,q.z*ct-q.x*st); float ch=cos(uHead*hd),sh=sin(uHead*hd); q=vec3(q.x*ch-q.y*sh,q.x*sh+q.y*ch,q.z); p=o+q; n=vec3(n.x*ch-n.y*sh,n.x*sh+n.y*ch,n.z); }
#endif
  vec3 wp=a.xyz+a.w*(p.x*r+p.y*u+p.z*f);
#ifdef SOLO
  if(part>4.5&&part<5.5){ wp+=k.y*vec3(0.,-1.,0.)*a.w*.17*fold; if(fold<.5)wp=a.xyz; }
#endif
  vN=n.x*r+n.y*u+n.z*f; vV=uEye-wp; vL=wp; vK=k; vA=ax; vT=d.w; vF=fold;
  float dist=length(vV); vec3 dir=-vV/dist; vec4 g=projectionMatrix*viewMatrix*vec4(wp,1.); gl_Position=g;
  float air=1.-exp(-max(dist-uAir.x,0.)/uAir.y); vAir=vec3(air);
}`,
    fragmentShader: `precision highp float;
uniform vec3 uInk,uCoral,uAmb,uSunC,uSun,uLampC,uEye;uniform vec4 uLamp;uniform float uGlowK;
varying vec3 vN,vV,vL;varying vec4 vK;varying vec3 vAir;varying float vA,vT,vF,vS;
${SKY}
void main(){
  vec3 V=normalize(vV),N=normalize(vN); float part=vK.x; float up=dot(N,V)>0.?1.:0.; vec3 Nf=up>.5?N:-N;
  bool wing=part>.5&&part<1.5; float sky=.5+.5*Nf.y;
  vec3 top=uInk+uAmb*(.35+.65*sky)*(wing?.8:.6);
  float inner=1.-smoothstep(.34,.86,vA);
  vec3 under=wing?mix(uInk*1.25+uAmb*.25,uCoral,mix(.16,.96,inner)):mix(top,uCoral,.55);
  vec3 c=up>.5?top:under;
#ifdef FEATHERS
  float w=vK.z,l=vK.y,sd=fract(vK.w*7.13); float lay=vK.w>=60.&&vK.w<98.?1.:0.;
  if(wing||part>1.5&&part<2.5){ float e=smoothstep(.45,1.,abs(w)); float rib=exp(-w*w*260.); float barb=.5+.5*sin((l*46.+abs(w)*9.)*3.1+sd*6.); c*=.86+.26*sd; c*=1.-.24*e*(w<0.?1.:.35); c+=(up>.5?uAmb:uCoral*.5)*(.1*rib+.05*barb*(1.-l)); c=mix(c,c*.72,(1.-lay)*(1.-smoothstep(.0,.34,l))); if(lay>.5&&up>.5)c+=uAmb*.12*(1.-e); if(up<.5&&vK.w<30.)c=mix(c,uCoral*.95+vec3(.12,.08,.02),.35*(1.-l)*inner); if(vF>.5&&vK.w>=19.&&vK.w<60.) c=mix(c,uAmb*1.6+uInk,.25*e); }
  if(part>.5&&part<1.5&&vF<.5){ float lead=1.; }
  if(part<.5||part>2.5&&part<3.5){ float belly=smoothstep(.15,-.75,vK.z); c=mix(top,uCoral*.96+uAmb*.1,belly*(part<.5?.9:.75)*smoothstep(.98,.8,vK.y)); c*=.86+.2*sky; c+=uAmb*.12*pow(max(0.,1.-abs(dot(N,V))),2.); }
  if(part>3.5&&part<4.5)c=mix(uInk,vec3(.42,.3,.2),.55); if(part>4.5&&part<5.5)c=mix(uInk,uCoral,.25); if(part>5.5)c=vK.y<.2?vec3(1.,.96,.88):vec3(.02);
#endif
  float back=pow(max(dot(-V,uSun),0.),3.); c+=uSunC*back*(wing?.34:.08)*(up>.5?.6:1.); c+=uSunC*.35*max(0.,dot(Nf,uSun));
  if(vT>0.)c=mix(c,uCoral*(.8+.35*sky)+uSunC*.1,vT*(wing||part<2.5?1.:.6)*(up>.5?.78:1.)); else c=mix(c,vec3(.96,.93,.86)*(.7+.35*sky),-vT);
  c*=vS;
  if(uLamp.w>0.){ vec3 L=uLamp.xyz-vL; float dl=length(L); c+=uLampC*(.35+.65*max(0.,dot(Nf,L/dl)))*exp(-dl/uLamp.w); }
#ifdef SOLO
  c=mix(c,uInk*.8,smoothstep(300.,120.,length(vV)));
#endif
  c=mix(c,skyBase(-V),vAir.x);
  gl_FragColor=vec4(c,1.);
}` });
}
