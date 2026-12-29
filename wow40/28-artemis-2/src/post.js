/* post.js : the lens and the film. One multisampled picture in, one picture out. */
import * as THREE from 'three';
import { quad, GLSL } from './fx.js';
export class Post {
  constructor(gl) {
    this.gl = gl; this.rt = new THREE.WebGLRenderTarget(1280, 720, { type: THREE.HalfFloatType, samples: 4, depthBuffer: true });
    this.u = { a: { value: this.rt.texture }, uSunP: { value: new THREE.Vector3() }, uZoom: { value: new THREE.Vector3() }, uBar: { value: new THREE.Vector2(78, 106) }, uTime: { value: 0 }, uFlare: { value: 1 }, uExp: { value: 1 }, uFade: { value: 1 }, uGlint: { value: new THREE.Vector3() }, uWhite: { value: 0 }, uTear: { value: 0 }, uFoot: { value: 0 } };
    this.q = quad(THREE, `precision highp float;uniform sampler2D a;uniform vec3 uSunP,uZoom,uGlint;uniform vec2 uBar;uniform float uTime,uFlare,uExp,uFade,uWhite,uTear,uFoot;${GLSL.hash}${GLSL.noise}${GLSL.dither}
vec3 agx(vec3 c){c=max(c,0.);c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return clamp(c,0.,1.);}
void main(){
  vec2 uv=vUv,px=vec2(uv.x*1280.,(1.-uv.y)*720.);vec3 c;
  if(uZoom.z>.002){vec2 o=.5+.5*uZoom.xy,d=(uv-o)*uZoom.z;float j=hash2(gl_FragCoord.xy)-.5;c=vec3(0.);for(int i=0;i<11;i++)c+=texture2D(a,uv-d*((float(i)+j)/11.)).rgb;c/=11.;}
  else c=texture2D(a,uv).rgb;
  if(uFlare>0.&&uSunP.z>0.){                                // the sun only touches the edge of the lens
    vec2 p=(uv*2.-1.)*vec2(1.7778,1.),s=uSunP.xy*vec2(1.7778,1.);vec2 d=p-s;float r=length(d);
    float on=smoothstep(3.6,1.2,length(s));
    c+=vec3(1.,.90,.74)*(.010/(r*r+.0035)+.055*exp(-r*2.0))*on*uFlare;
    float an=atan(d.y,d.x);c+=vec3(1.,.9,.74)*pow(abs(cos(an*3.+.5)),700.)*(.05/(r+.05))*.9*on*uFlare;
    for(int i=0;i<4;i++){float k=float(i);vec2 g=-s*(.22+.27*k);float q=length(p-g)/(.05+.05*k);c+=mix(vec3(.9,.62,.28),vec3(.22,.45,.9),k/3.)*smoothstep(1.,.86,q)*(.25+.75*q*q)*.022*on*uFlare;}
  }
  if(uGlint.z>0.){vec2 p=((uv*2.-1.)-uGlint.xy)*vec2(1.7778,1.);float r=length(p);c+=vec3(.45,.72,1.)*(.0011/(r*r+.0004)+.0030/(abs(p.y)+.0022)*exp(-abs(p.x)*5.)+.0014/(abs(p.x)+.002)*exp(-abs(p.y)*11.))*uGlint.z;}
  c=agx(c*uExp);c=pow(c,vec3(1./2.2));c=mix(c,vec3(.95,.96,.97),uWhite);
  float g=hash2(gl_FragCoord.xy+floor(uTime*24.)*17.13)-.5;c+=g*.022*(.35+c);
  vec2 q=uv-.5;c*=1.-.32*dot(q,q)*1.6;c*=uFade;
  if(uFoot>0.){float d=length((px-vec2(640.,672.))/vec2(720.,112.));c*=1.-uFoot*(1.-smoothstep(.45,1.35,d));}   // the ground under the words is a little darker
  if(uTear>0.){float n=vnoise(vec2(px.x*.012-uTime*5.,3.))*.6+vnoise(vec2(px.x*.05-uTime*11.,9.))*.3+vnoise(vec2(px.x*.17-uTime*17.,5.))*.16;float hot=smoothstep(.30,.75,n);
    float k=uTear*hot;px.y=px.y<360.?px.y+k*70.*smoothstep(260.,0.,px.y):px.y-k*70.*smoothstep(460.,720.,px.y);
    float ed=min(abs(px.y-uBar.x),abs(px.y-720.+uBar.y));c+=vec3(1.,.42,.10)*exp(-ed*.16)*uTear*(.25+hot);}
  float b=smoothstep(uBar.x-.6,uBar.x+.6,px.y)*(1.-smoothstep(720.-uBar.y-.6,720.-uBar.y+.6,px.y));c*=b;
  gl_FragColor=vec4(dither(c,gl_FragCoord.xy),1.);
}`, this.u);
  }
  resize(res) { this.rt.setSize(Math.round(1280 * res), Math.round(720 * res)); }
  /** what the black bars will cover is never drawn */
  crop(on) { const w = this.rt.width, h = this.rt.height, k = h / 720; this.rt.scissorTest = on; if (on) this.rt.scissor.set(0, Math.floor(105 * k), w, Math.ceil(538 * k)); }
  target(rt) { this.gl.setRenderTarget(rt); this.gl.clear(); }
  finish() { const s = this.u.uSunP.value; if (s.z > 0 && Math.hypot(s.x * 1.7778, s.y) > 3.6) s.z = 0; /* too far outside to be seen: do not work it out */ this.gl.setRenderTarget(null); this.q.render(this.gl, null); }
}
