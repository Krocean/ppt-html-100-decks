/* post.js : light that spills over (bloom), one tone curve, the eyelids, a little grain */
import * as THREE from 'three';
import { Bloom } from './fx.js';
export function makePost(gl, tile) {
  const b = new Bloom(THREE, gl, {
    levels: 5, samples: 4,
    uniforms: `uniform sampler2D tile;uniform float uShadeB,uShadeT,uVig,uLid,uLidR,uTime,uExp,uWarp;uniform vec2 uLidC;uniform vec4 uBeam;uniform float uBeamK;uniform vec3 uDeep;`,
    finish: `
    float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
    vec3 finish(vec3 c,vec2 uv){
      vec2 p=(uv-.5)*vec2(1.7778,1.);
      c*=uExp;
      if(uBeamK>0.){ /* the beam that leaves the hand of the rower */
        vec2 q=p-uBeam.xy;float r=length(q);float a=acos(clamp(dot(q/(r+1e-4),uBeam.zw),-1.,1.));
        float f=.42*smoothstep(.30,.255,a)*(.62+.38*smoothstep(.2,.0,a))*smoothstep(.0,.02,r)*exp(-r*2.9)+1.1*exp(-r*70.)+.12*exp(-r*14.);
        c+=vec3(1.,.80,.48)*f*uBeamK*(.75+.5*texture2D(tile,q*.8+uTime*.004).g);
      }
      if(uLid<1.29){ /* two lids: arcs that meet in a line. uLidR 1: a round pool of light instead of an eye */
        vec2 q=p-uLidC;vec3 n=texture2D(tile,uv*vec2(1.3,.9)).rgb;float w=mix(.94+max(uLid-.6,0.)*3.,uLid*.9+.001,uLidR);float x=clamp(q.x/w,-1.,1.);
        float arch=mix(pow(max(1.-x*x,0.),.94),sqrt(max(1.-x*x,0.)),uLidR);float h=uLid*mix(.62,.9,uLidR);float y=q.y+mix(.035*(1.-x*x),0.,uLidR);
        float e=arch*h*(y>0.?1.:mix(.8,1.,uLidR))-abs(y);e=mix(e,h-length(q),uLidR);e+=(n.b-.5)*.05*(1.-uLidR)+(n.g-.5)*.02;float soft=mix(.010+.018*uLid,.03,uLidR);
        float m=smoothstep(0.,soft,e)*step(abs(q.x),w);float rim=exp(-abs(e-soft*.5)*38.)*step(.001,arch);
        vec3 lid=uDeep*(.45+.8*(n.b-.35)+.2*n.r)*(1.+1.6*exp(-max(-e,0.)*12.))+c*.07*exp(-max(-e,0.)*22.);
        c=mix(lid,c*(1.-.35*exp(-max(e,0.)*13.)*(1.-uLidR)),m);
      }
      c*=1.-uShadeB*smoothstep(.34,.0,uv.y);c*=1.-uShadeT*smoothstep(.62,1.,uv.y);float v=dot(p,p);c*=1.-uVig*smoothstep(.12,1.05,v);
      float L=max(c.r,max(c.g,c.b));float k=.72;float Lt=L<k?L:k+(1.-k)*(1.-exp(-(L-k)/(1.-k)));vec3 o=c*(Lt/max(L,1e-4));o=mix(o,vec3(Lt),smoothstep(1.,3.2,L)*.6);
      o=mix(12.92*o,1.055*pow(max(o,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,o));
      float g=ign(gl_FragCoord.xy+fract(uTime*7.)*61.);o+=(g-.5)*(.020*(1.-o)+.004);return o;}`
  });
  const u = b.out.mat.uniforms; Object.assign(u, { tile: { value: tile }, uVig: { value: .4 }, uShadeB: { value: 0 }, uShadeT: { value: 0 }, uLid: { value: 1.3 }, uLidR: { value: 0 }, uLidC: { value: new THREE.Vector2() }, uTime: { value: 0 }, uExp: { value: 1 }, uBeam: { value: new THREE.Vector4(0, 0, 1, 0) }, uBeamK: { value: 0 }, uWarp: { value: 0 }, uDeep: { value: new THREE.Vector3(.0035, .006, .018) } });
  return b;
}
