/* One sky from dawn to night. Colours are written for the eye (sRGB) and stay that way: no tone mapping. */
import * as THREE from 'three';
import { GLSL } from './fx.js';
export const SKY = `
uniform vec3 sTop, sMid, sHor, sGr0, sGr1, sGlow; uniform vec4 sG,sDeep; // sG: glow azimuth, height, width, strength
vec3 skyBase(vec3 d){
  float e=d.y; float az=atan(d.x,-d.z);
  vec3 up=mix(sHor,sMid,smoothstep(0.,.17,e)); up=mix(up,sTop,smoothstep(.1,.52,e));
  vec3 dn=mix(sGr0,sGr1,smoothstep(0.,.3,-e));
  vec3 c=e>0.?up:dn;
  c=mix(c,sDeep.rgb,sDeep.a*smoothstep(.7,.972,-e));
  float da=az-sG.x; da=atan(sin(da),cos(da)); float q=(e-sG.y)*(e>0.?1.:2.4);
  float g=exp(-(da*da/(sG.z*sG.z)+q*q/(sG.z*sG.z*.16)))+.42*exp(-(da*da/(sG.z*sG.z*4.)+q*q/(sG.z*sG.z*.9)));
  c=mix(c,sGlow,clamp(g*sG.w,0.,1.)); float k=exp(-(da*da/(sG.z*sG.z*.05)+q*q/(sG.z*sG.z*.012))); return mix(c,vec3(1.,.97,.88),clamp(k*sG.w*.8,0.,1.));
}`;
export function skyMesh(U) {
  const mat = new THREE.ShaderMaterial({ uniforms: U, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,1.,1.);}',
    fragmentShader: `precision highp float;varying vec2 v;uniform mat4 uCamW;uniform vec2 uTan;uniform vec2 uSh;uniform vec4 uSlit;uniform float uTime,uCloud,uLine,uStars,uPx,uGrain;uniform vec3 uLineC,uCloudC;uniform vec4 uVig;
${SKY}${GLSL.hash}${GLSL.noise}
void main(){
  vec3 d=normalize((uCamW*vec4(v*uTan-uSh,-1.,0.)).xyz); vec3 c=skyBase(d); float az=atan(d.x,-d.z),e=d.y;
  if(uCloud>.001&&e>-.02){ vec2 q=vec2(az*2.6,e*13./(1.+e*2.4)); q.x+=q.y*.22+uTime*.004; float n=vnoise(q*vec2(1.,1.)+3.)*.6+vnoise(q*vec2(2.3,2.6)+vec2(uTime*.006,9.))*.28+vnoise(q*vec2(7.,5.))*.12; float m=smoothstep(.46,.86,n)*smoothstep(.0,.06,e)*(1.-smoothstep(.42,.75,e)); c=mix(c,uCloudC,m*uCloud); }
  if(uSlit.z>.001){ float q=abs(d.x/max(-d.z,.01)-uSlit.x)/uSlit.y; float g=exp(-q*q)+.35/(1.+q*q*.12); c+=vec3(1.,.72,.34)*g*uSlit.z*smoothstep(uSlit.w+.08,uSlit.w-.05,e)*step(-.002,e); c+=vec3(1.,.66,.3)*uSlit.z*.5*step(e,0.)*exp(e*9.)/(1.+q*q*.05/(1.+40.*max(-e,0.))); }
  if(uStars>.001&&e>0.){ vec2 q=vec2(az,e)*vec2(150.,160.); vec2 i=floor(q),f=fract(q)-.5; float h=hash2(i); vec2 o=(hash22(i+7.)-.5)*.7; float s=smoothstep(.985,1.,h)*smoothstep(.12*(.4+h*.0)+.05,.0,length(f-o)); c+=vec3(.95,.92,.82)*s*uStars*(.55+.45*sin(uTime*1.3+h*900.))*smoothstep(0.,.2,e); }
  float px=uPx; float l=abs(e)/px; float ink=.82+.18*vnoise(vec2(az*160.,3.)); float th=.62+.25*vnoise(vec2(az*36.,8.)); c=mix(c,uLineC,uLine*ink*(1.-smoothstep(th,th+1.1,l)));
  float vg=dot(v*vec2(.86,1.),v*vec2(.86,1.)); c=mix(c,uVig.rgb,uVig.a*smoothstep(.25,1.9,vg));
  float g=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); float p=vnoise(v*vec2(420.,236.))-.5; c+=(g-.5)*1./255.+p*uGrain;
  gl_FragColor=vec4(c,1.);
}` });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = -10; return m;
}
