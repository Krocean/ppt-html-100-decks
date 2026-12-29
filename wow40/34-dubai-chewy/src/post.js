/* world (half float, distance in alpha) -> half-size disc blur by distance -> bloom -> one finishing pass */
import * as THREE from 'three';
const VS = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const COC = 'uniform vec3 lens;float coc(float z){return clamp(abs(1./lens.x-1./max(z,.01))*lens.y,0.,1.);}';
export class Post {
  constructor(gl) {
    this.gl = gl; const HF = THREE.HalfFloatType, rt = (o = {}) => new THREE.WebGLRenderTarget(4, 4, { type: HF, depthBuffer: false, ...o });
    this.world = rt({ depthBuffer: true, samples: 4 }); this.a = rt(); this.b = rt(); this.m = [rt(), rt(), rt(), rt()];
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2));
    this.mesh = new THREE.Mesh(g); this.mesh.frustumCulled = false; this.s = new THREE.Scene(); this.s.add(this.mesh); this.c = new THREE.Camera(); this.lens = { value: new THREE.Vector3(10, 0, 0) };
    const mk = (f, u, x = {}) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: 'varying vec2 vUv;\n' + f, uniforms: u, depthTest: false, depthWrite: false, ...x });
    this.half = mk(`uniform sampler2D t;uniform vec2 px;${COC}void main(){vec4 a=texture2D(t,vUv+px*vec2(-.5,-.5)),b=texture2D(t,vUv+px*vec2(.5,-.5)),c=texture2D(t,vUv+px*vec2(-.5,.5)),d=texture2D(t,vUv+px*.5);vec3 s=min((a.rgb+b.rgb+c.rgb+d.rgb)*.25,vec3(24.));gl_FragColor=vec4(s,coc(min(min(a.a,b.a),min(c.a,d.a))));}`, { t: { value: null }, px: { value: new THREE.Vector2() }, lens: this.lens });
    this.disc = mk(`uniform sampler2D t;uniform vec2 px;uniform float R;void main(){vec4 c=texture2D(t,vUv);vec3 s=c.rgb;float w=1.;for(int i=0;i<22;i++){float f=float(i)+.5,r=sqrt(f/22.),a=f*2.39996;vec4 q=texture2D(t,vUv+vec2(cos(a),sin(a))*r*R*px);float k=smoothstep(r-.22,r+.05,q.a)*smoothstep(.02,.07,q.a);s+=q.rgb*k;w+=k;}gl_FragColor=vec4(s/w,c.a);}`, { t: { value: null }, px: { value: new THREE.Vector2() }, R: { value: 12 } });
    this.down = mk(`uniform sampler2D t;uniform vec2 px;uniform float th;void main(){vec3 a=texture2D(t,vUv+px*vec2(-1.,-1.)).rgb+texture2D(t,vUv+px*vec2(1.,-1.)).rgb+texture2D(t,vUv+px*vec2(-1.,1.)).rgb+texture2D(t,vUv+px).rgb;a*=.25;if(th>0.){float l=max(a.r,max(a.g,a.b));a*=smoothstep(th,th*2.4,l);}gl_FragColor=vec4(min(a,vec3(20.)),1.);}`, { t: { value: null }, px: { value: new THREE.Vector2() }, th: { value: 0 } });
    this.up = mk(`uniform sampler2D t;uniform vec2 px;void main(){vec3 a=texture2D(t,vUv+px*vec2(-1.,0.)).rgb+texture2D(t,vUv+px*vec2(1.,0.)).rgb+texture2D(t,vUv+px*vec2(0.,-1.)).rgb+texture2D(t,vUv+px*vec2(0.,1.)).rgb;gl_FragColor=vec4(a*.25,1.);}`, { t: { value: null }, px: { value: new THREE.Vector2() } }, { blending: THREE.AdditiveBlending, transparent: true });
    this.out = mk(`uniform sampler2D t,d,b;uniform vec4 look;uniform vec3 tint;${COC}
      vec3 neutral(vec3 c){const float s=.8-.04,ds=.15;float x=min(c.r,min(c.g,c.b)),o=x<.08?x-6.25*x*x:.04;c-=o;float p=max(c.r,max(c.g,c.b));if(p<s)return c;float d=1.-s,n=1.-d*d/(p+d-s);c*=n/p;float g=1.-1./(ds*(p-n)+1.);return mix(c,vec3(n),g);}
      void main(){vec4 w=texture2D(t,vUv);vec4 q=texture2D(d,vUv);float k=smoothstep(.05,.22,max(coc(w.a),q.a*step(.5,q.a)));vec3 c=mix(w.rgb,q.rgb,k)+texture2D(b,vUv).rgb*look.y;
      vec2 v=vUv-.5;c*=look.x*tint*(1.-look.z*dot(v,v)*1.7);c=neutral(c);c=mix(12.92*c,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));
      float n=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));c+=(n-.5)*look.w;gl_FragColor=vec4(c,1.);}`, { t: { value: null }, d: { value: null }, b: { value: null }, look: { value: new THREE.Vector4(1, .5, .5, .012) }, tint: { value: new THREE.Color(1, 1, 1) }, lens: this.lens });
  }
  size(w, h) { this.world.setSize(w, h); const a = w >> 1, b = h >> 1; this.a.setSize(a, b); this.b.setSize(a, b); this.m.forEach((m, i) => m.setSize(a >> (i + 1), b >> (i + 1))); this.disc.uniforms.R.value = 11 * h / 720; }
  go(mat, target) { this.mesh.material = mat; this.gl.setRenderTarget(target); this.gl.render(this.s, this.c); }
  render() {
    const gl = this.gl, ac = gl.autoClear; gl.autoClear = false; const px = (m, t) => m.uniforms.px.value.set(1 / t.width, 1 / t.height);
    this.half.uniforms.t.value = this.world.texture; px(this.half, this.world); this.go(this.half, this.a);
    const blur = this.lens.value.y > .001; if (blur) { this.disc.uniforms.t.value = this.a.texture; px(this.disc, this.a); this.go(this.disc, this.b); } const src = blur ? this.b : this.a;
    let s = src; this.m.forEach((m, i) => { this.down.uniforms.t.value = s.texture; px(this.down, s); this.down.uniforms.th.value = i ? 0 : 1.15; this.go(this.down, m); s = m; });
    for (let i = this.m.length - 1; i > 0; i--) { this.up.uniforms.t.value = this.m[i].texture; px(this.up, this.m[i]); this.go(this.up, this.m[i - 1]); }
    const u = this.out.uniforms; u.t.value = this.world.texture; u.d.value = src.texture; u.b.value = this.m[0].texture; this.go(this.out, null); gl.autoClear = ac;
  }
}
