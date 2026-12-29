/* post.js : what the microscope adds. Depth decides the glow of edges and the dark of crevices; a slow scan line makes the picture sharp. */
import * as THREE from 'three';
import { quad } from './fx.js';
export class Scope {
  constructor(r, noise) {
    this.r = r; const type = r.extensions.has('EXT_color_buffer_float') || r.extensions.has('EXT_color_buffer_half_float') ? THREE.HalfFloatType : THREE.UnsignedByteType;
    const rt = (e = {}) => new THREE.WebGLRenderTarget(4, 4, { type, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, ...e });
    this.input = rt({ depthBuffer: true, samples: 4 }); this.d = [0, 1, 2, 3, 4].map(() => rt()); this.u = [0, 1, 2, 3].map(() => rt());
    this.down = quad(THREE, `uniform sampler2D t;uniform vec2 px;void main(){vec4 a=texture2D(t,vUv)*4.;a+=texture2D(t,vUv+px)+texture2D(t,vUv+px*vec2(-1.,1.))+texture2D(t,vUv+px*vec2(1.,-1.))+texture2D(t,vUv-px);gl_FragColor=min(a/8.,vec4(20.));}`, { t: { value: null }, px: { value: new THREE.Vector2() } });
    this.up = quad(THREE, `uniform sampler2D t,s;uniform vec2 px;uniform float k;void main(){vec4 a=texture2D(t,vUv+px*vec2(-1.,0.))+texture2D(t,vUv+px*vec2(1.,0.))+texture2D(t,vUv+px*vec2(0.,-1.))+texture2D(t,vUv+px*vec2(0.,1.));a+=2.*(texture2D(t,vUv+px*.5)+texture2D(t,vUv-px*.5)+texture2D(t,vUv+px*vec2(.5,-.5))+texture2D(t,vUv+px*vec2(-.5,.5)));gl_FragColor=mix(texture2D(s,vUv),a/12.,k);}`, { t: { value: null }, s: { value: null }, px: { value: new THREE.Vector2() }, k: { value: .55 } });
    this.out = quad(THREE, `uniform sampler2D a,d1,d2,w,n,num;uniform vec4 numR;uniform vec2 px;uniform float time,seed,warp,noise,glow,expo,vig,flash;uniform vec3 scan;uniform vec3 blur;uniform vec2 smear;uniform vec4 crush;
      vec3 tone(vec3 c){c=max(c,0.);return 1.-exp(-c*(1.+c*.35));}
      void main(){vec2 p=vUv-.5;float asp=px.y/px.x;vec2 q=p*vec2(asp,1.);float r2=dot(q,q);
        vec2 uv=.5+p*(1.+warp*(r2-.32))/1.046;
        float y=1.-vUv.y,ds=y-scan.x;float line=scan.y;                                      // scan.x: where the beam is (0 = top)
        uv.x+=line*.004*exp(-abs(ds)*60.)*sin(y*900.+time*60.)+line*.0012*sin(y*230.+time*21.)*step(0.,ds);
        float b=mix(blur.x,blur.y,smoothstep(-.004,.03,ds)*step(.001,line)+0.);b=max(b,blur.z);
        vec4 c0=texture2D(a,uv),c1=.25*(texture2D(d1,uv+px*vec2(1.,.6))+texture2D(d1,uv+px*vec2(-.6,1.))+texture2D(d1,uv-px*vec2(1.,.6))+texture2D(d1,uv-px*vec2(-.6,1.))),c2=texture2D(d2,uv),c3=texture2D(w,uv);
        if(abs(smear.x)>1e-4){float jt=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;vec2 sd=(uv-vec2(.5,.5)+vec2(0.,smear.y))*smear.x;vec4 s=vec4(0.);for(int i=0;i<6;i++){s+=texture2D(d1,uv-sd*((float(i)+.5+jt)/6.));}c0=s/6.;}
        vec3 c=c0.rgb;c=b<.33?mix(c,c1.rgb,b*3.):b<.66?mix(c1.rgb,c2.rgb,b*3.-1.):mix(c2.rgb,c3.rgb,min(b*3.-2.,1.));
        float D=mix(c0.a,c1.a,min(b*2.,1.));float near=clamp((c2.a-D)*16.,-1.,1.),wide=clamp((c3.a-D)*16.,-1.,1.);   // log2 depth: 1 = twice as far
        float occ=max(-near,0.)*1.1+max(-wide,0.)*.95;c*=exp(-occ*crush.x);c*=1.+crush.y*max(near,0.)*1.2+crush.y*max(wide,0.)*.5;
        c+=c3.rgb*glow+c2.rgb*glow*.35;c*=expo;c=tone(c);
        if(numR.w>.001){vec2 un=.5+(uv-.5)*1.046;vec2 nq=(un-numR.xy)/vec2(.8,.8*.25*asp);float nm=0.;if(nq.x>0.&&nq.x<1.&&nq.y>0.&&nq.y<1.){nm=smoothstep(.4,.6,texture2D(num,nq).r);float nh=texture2D(num,nq,4.).r;c*=1.-nh*.5*numR.w*(1.-nm);}float gl0=dot(texture2D(d2,numR.xy+.18+(un-numR.xy-.18)*.34).rgb,vec3(.33));c=mix(c,vec3(.80+.2*tone(vec3(gl0*1.4)).r),nm*numR.w);}
        c*=1.-vig*smoothstep(.12,.95,r2);
        float g=dot(c,vec3(.3,.55,.15));float f=floor(time*13.);vec2 nu=gl_FragCoord.xy/512.;float n1=texture2D(n,nu+vec2(fract(f*.377),fract(f*.619))).a-.5,n2=texture2D(n,nu*.5+vec2(fract(f*.713),fract(f*.231))).a-.5;
        float amp=noise*(1.+b*2.2)*(.16+1.3*sqrt(g));c+=(n1*.7+n2*1.05)*amp;
        c+=(texture2D(n,vec2(fract(f*.171),y*1.4)).a-.5)*.05*(.12+sqrt(g))*(1.+b);                         // line noise of the slow beam
        c*=1.-.035*step(.5,fract(gl_FragCoord.y*.25));
        float bl=exp(-abs(ds)*420.)+.32*exp(-abs(ds)*42.)*step(ds,0.);c+=line*bl*vec3(.62,.70,.68);
        c=mix(c,vec3(.95),flash);c=max(c,0.);{float hi=max(c.r,max(c.g,c.b)),lo=min(c.r,min(c.g,c.b));c=mix(vec3(dot(c,vec3(.3,.55,.15))),c,smoothstep(.10,.24,(hi-lo)/(hi+.02)));}c=mix(c*vec3(.95,.99,1.05),c*vec3(1.015,1.005,.985),smoothstep(0.,.75,g));c+=vec3(.0032,.0036,.0040)*(1.-g);
        c=mix(12.92*c,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));
        gl_FragColor=vec4(c+(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.,1.);}`,
      { a: { value: null }, d1: { value: null }, d2: { value: null }, w: { value: null }, n: { value: noise }, num: { value: null }, numR: { value: new THREE.Vector4(.03, .12, 1, 0) }, px: { value: new THREE.Vector2() }, time: { value: 0 }, seed: { value: 0 }, warp: { value: .06 }, noise: { value: .05 }, glow: { value: .22 }, expo: { value: 1 }, vig: { value: .5 }, flash: { value: 0 }, scan: { value: new THREE.Vector3(-1, 0, 0) }, blur: { value: new THREE.Vector3(0, 0, 0) }, smear: { value: new THREE.Vector2() }, crush: { value: new THREE.Vector4(1.6, .5, 0, 0) } });
    this.v = this.out.mat.uniforms;
  }
  resize(w, h) { this.input.setSize(w, h); this.d.forEach((m, i) => m.setSize(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1)))); this.u.forEach((m, i) => m.setSize(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1)))); }
  render(scene, cam) {
    const r = this.r; r.setRenderTarget(this.input); r.setClearColor(0x000000, 1); r.clear(); r.render(scene, cam); let s = this.input;
    this.d.forEach(m => { this.down.mat.uniforms.t.value = s.texture; this.down.mat.uniforms.px.value.set(1 / s.width, 1 / s.height); this.down.render(r, m); s = m; });
    for (let i = 3; i >= 0; i--) { const t = i === 3 ? this.d[4] : this.u[i + 1]; const q = this.up.mat.uniforms; q.t.value = t.texture; q.s.value = this.d[i].texture; q.px.value.set(1 / t.width, 1 / t.height); q.k.value = i ? .62 : .8; this.up.render(r, this.u[i]); }
    const v = this.v; v.a.value = this.input.texture; v.d1.value = this.d[0].texture; v.d2.value = this.u[1].texture; v.w.value = this.u[0].texture; v.px.value.set(1 / this.input.width, 1 / this.input.height); this.out.render(r, null);
  }
}
