// picture finishing: soft lens (depth of field), a little glow, tone, grain. One screen-size target, the rest starts at half size.
import * as THREE from 'three';
const VS = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
function pass(fs, uniforms) {
  const mat = new THREE.ShaderMaterial({ uniforms, vertexShader: VS, fragmentShader: 'varying vec2 vUv;\n' + fs, depthTest: false, depthWrite: false });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); m.frustumCulled = false; const sc = new THREE.Scene(); sc.add(m); return { mat, u: uniforms, sc };
}
const V = v => ({ value: v });
export class Post {
  constructor(gl) {
    this.gl = gl; this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); const type = THREE.HalfFloatType;
    this.a = new THREE.WebGLRenderTarget(4, 4, { type, samples: 4, depthBuffer: true }); this.a.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
    const rt = () => new THREE.WebGLRenderTarget(4, 4, { type, depthBuffer: false });
    this.d = [rt(), rt(), rt(), rt()]; this.e = [rt(), rt(), rt()];
    this.first = pass(`uniform sampler2D t,z;uniform vec2 px;uniform vec4 lens;uniform vec2 nf;
      float lin(float d){return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}
      void main(){vec3 c=vec3(0.);c+=min(texture2D(t,vUv+px*vec2(.6,.6)).rgb,vec3(6.));c+=min(texture2D(t,vUv+px*vec2(-.6,.6)).rgb,vec3(6.));c+=min(texture2D(t,vUv+px*vec2(.6,-.6)).rgb,vec3(6.));c+=min(texture2D(t,vUv-px*.6).rgb,vec3(6.));
      float d=lin(texture2D(z,vUv).r);gl_FragColor=vec4(c*.25,clamp((lens.x-d)/d*lens.y*lens.w,0.,1.));}`, { t: V(null), z: V(null), px: V(new THREE.Vector2()), lens: V(new THREE.Vector4()), nf: V(new THREE.Vector2()) });
    this.down = pass(`uniform sampler2D t;uniform vec2 px;void main(){vec4 a=texture2D(t,vUv)*4.;a+=texture2D(t,vUv+px)+texture2D(t,vUv-px)+texture2D(t,vUv+px*vec2(1.,-1.))+texture2D(t,vUv+px*vec2(-1.,1.));gl_FragColor=a/8.;}`, { t: V(null), px: V(new THREE.Vector2()) });
    this.tent = pass(`uniform sampler2D t;uniform vec2 px;void main(){vec4 a=texture2D(t,vUv+px*vec2(-2.,0.))+texture2D(t,vUv+px*vec2(2.,0.))+texture2D(t,vUv+px*vec2(0.,-2.))+texture2D(t,vUv+px*vec2(0.,2.));a+=2.*(texture2D(t,vUv+px*vec2(-1.,1.))+texture2D(t,vUv+px)+texture2D(t,vUv+px*vec2(1.,-1.))+texture2D(t,vUv-px));gl_FragColor=a/12.;}`, { t: V(null), px: V(new THREE.Vector2()) });
    this.fin = pass(`uniform sampler2D t,z,b1,b2,b3;uniform vec4 lens,ring;uniform vec2 nf;uniform float glow,vig,seed,expo;uniform vec3 tint;
      float lin(float d){return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}
      vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
      float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      void main(){vec2 uv=vUv;
      if(ring.w>.0001){vec2 q=(uv-ring.xy)*vec2(1.7778,1.);float r=length(q);float w=(r-ring.z)*16.;float a=ring.w*exp(-w*w*.35)*cos(w*1.6)/(1.+r*1.5);uv+=normalize(q+1e-5)*a*vec2(.5625,1.);}
      float d=lin(texture2D(z,uv).r);float c=clamp((d>lens.x?d-lens.x:(lens.x-d)*lens.w)/d*lens.y-lens.z,0.,1.);
      vec4 B1=texture2D(b1,uv),B2=texture2D(b2,uv),B3=texture2D(b3,uv);
      c=max(c,clamp(max(B2.a,B1.a)*1.15-.06,0.,1.));
      vec3 A=texture2D(t,uv).rgb;float l=pow(c,.62)*3.;
      vec3 x=mix(A,B1.rgb,clamp(l*1.3,0.,1.));x=mix(x,B2.rgb,clamp(l-1.,0.,1.));x=mix(x,B3.rgb,clamp(l-2.,0.,1.));
      x+=(B3.rgb*.65+B2.rgb*.35)*glow;
      vec2 v=(vUv-.5)*vec2(1.12,1.);x*=1.-vig*smoothstep(.18,.86,dot(v,v)*2.1);
      x=aces(x*expo*tint);x=mix(12.92*x,1.055*pow(max(x,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,x));
      float g=h2(gl_FragCoord.xy+seed)-.5;x+=g*.022*(1.-abs(x.g*2.-1.)*.5);
      gl_FragColor=vec4(x,1.);}`, { t: V(null), z: V(null), b1: V(null), b2: V(null), b3: V(null), lens: V(new THREE.Vector4()), ring: V(new THREE.Vector4()), nf: V(new THREE.Vector2()), glow: V(.1), vig: V(.35), seed: V(0), expo: V(1), tint: V(new THREE.Vector3(1, 1, 1)) });
  }
  resize(w, h) { this.a.setSize(w, h); this.d.forEach((r, i) => r.setSize(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1)))); this.e.forEach((r, i) => r.setSize(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1)))); }
  run(p, src, dst) { p.u.t.value = src; if (p.u.px) p.u.px.value.set(1 / src.image.width, 1 / src.image.height); this.gl.setRenderTarget(dst); this.gl.render(p.sc, this.cam); }
  /** o: { focus, aperture, dead, glow, vig, expo, ring:[x,y,r,amp] } */
  render(scene, cam, o) {
    const gl = this.gl, { a, d, e, first, fin } = this; gl.setRenderTarget(a); gl.render(scene, cam);
    for (const p of [first, fin]) { p.u.z.value = a.depthTexture; p.u.lens.value.set(o.focus, o.aperture, o.dead || 0, o.near ?? 1); p.u.nf.value.set(cam.near, cam.far); }
    this.run(first, a.texture, d[0]); this.run(this.down, d[0].texture, d[1]); this.run(this.down, d[1].texture, d[2]); this.run(this.down, d[2].texture, d[3]);
    this.run(this.tent, d[1].texture, e[0]); this.run(this.tent, d[2].texture, e[1]); this.run(this.tent, d[3].texture, e[2]);
    const u = fin.u; u.b1.value = e[0].texture; u.b2.value = e[1].texture; u.b3.value = e[2].texture; u.glow.value = o.glow; u.vig.value = o.vig; u.expo.value = o.expo; u.seed.value = o.seed || 0; u.ring.value.set(...(o.ring || [0, 0, 0, 0])); this.run(fin, a.texture, null);
  }
}
