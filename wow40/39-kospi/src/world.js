// The engraver's bench: paper, the mountain of the index, the crest line, the 230 strands, engraved numerals.
// Everything printed lives in "note px": origin in the middle of the 1280x720 picture, y up. uV carries note px to the screen.
import * as THREE from 'three';
import { sdf } from './fx.js';
import { crest, XTOP, XEND } from './data.js';

export const COL = { rose: '#F2DFD9', ink: '#1D2947', up: '#C8223F', down: '#1A52AC', gold: '#B78F3E' };
const srgb = h => { const n = parseInt(h.slice(1), 16); return new THREE.Vector3((n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); };
export const X0 = -2.5, X1 = 22.5, Z0 = -5, Z1 = 11;
export const PDIST = 1500;

/* shared uniforms */
export const U = {
  uV: { value: new THREE.Matrix4() }, uTime: { value: 0 }, uPx: { value: 1 },        // uPx: device px per note px
  uRose: { value: srgb(COL.rose) }, uInk: { value: srgb(COL.ink) }, uUp: { value: srgb(COL.up) }, uDown: { value: srgb(COL.down) }, uGold: { value: srgb(COL.gold) },
  uTile: { value: null }, uDark: { value: 0 }, uPlate: { value: 0 }
};
const COMMON = `
precision highp float;
uniform vec3 uRose,uInk,uUp,uDown,uGold; uniform sampler2D uTile; uniform float uDark,uTime,uPx,uPlate;
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 rose(vec2 p){                                         // the sheet: three soft inks melting into each other, clouds, grain, fibres
  vec4 a=texture(uTile,p/1024.+.5),b=texture(uTile,p*.27/1024.+.13);
  vec3 c=mix(uRose,vec3(.957,.905,.80),smoothstep(-.1,1.,sin(p.x*.0042+p.y*.0019+.9))*.55);
  c=mix(c,vec3(.80,.845,.90),smoothstep(.2,1.,sin(p.x*.0036-p.y*.0022-2.1))*.5);
  c*=1.+(b.b-.5)*.09; c*=1.+(a.r-.5)*.085;
  c=mix(c,mix(uGold,uInk,.4),a.a*.20);
  vec3 d=uInk*(.92+(b.b-.5)*.34)*(1.+(a.r-.5)*.16);
  return mix(c,d,uDark);
}
float grain(vec2 p){return texture(uTile,p/1024.+.5).r;}
`;

/* ---------- paper tile: grain, coloured fibres, clouds ---------- */
function tile() {
  const n = 1024, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d', { willReadFrequently: true });
  let s = 7; const R = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  g.clearRect(0, 0, n, n); g.lineCap = 'round';
  for (let i = 0; i < 150; i++) { const x = R() * n, y = R() * n, a = R() * 6.28, l = 8 + R() * 22, b = (R() - .5) * 14; for (const [ox, oy] of [[0, 0], [n, 0], [-n, 0], [0, n], [0, -n]]) { g.strokeStyle = i & 1 ? 'rgba(0,255,0,.85)' : 'rgba(0,1,0,.85)'; g.lineWidth = .7 + R() * .5; g.beginPath(); g.moveTo(x + ox, y + oy); g.quadraticCurveTo(x + ox + Math.cos(a) * l / 2 - Math.sin(a) * b, y + oy + Math.sin(a) * l / 2 + Math.cos(a) * b, x + ox + Math.cos(a) * l, y + oy + Math.sin(a) * l); g.stroke(); } }
  const f = g.getImageData(0, 0, n, n).data, out = new Uint8Array(n * n * 4);
  // soft noise on m x m points that repeats; the picture asks for it row by row: along a row only the weights of two rows of points change
  const lat = m => {
    const v = new Float32Array(m * m); for (let i = 0; i < m * m; i++) v[i] = R();
    const at = new Int32Array(n), next = new Int32Array(n), a = new Float64Array(n), up = new Float64Array(n), low = new Float64Array(n), row = new Float64Array(n); let J = -1;
    for (let x = 0; x < n; x++) { const X = x * m / n, i = X | 0, q = X - i; at[x] = i; next[x] = (i + 1) % m; a[x] = q * q * (3 - 2 * q); }
    const line = (to, j) => { for (let x = 0, k = j * m; x < n; x++) { const q = a[x]; to[x] = v[k + at[x]] * (1 - q) + v[k + next[x]] * q; } };
    return y => { const Y = y * m / n, j = Y | 0; let b = Y - j; b = b * b * (3 - 2 * b); const c = 1 - b; if (j !== J) { J = j; line(up, j); line(low, (j + 1) % m); } for (let x = 0; x < n; x++) row[x] = up[x] * c + low[x] * b; return row; };
  };
  const a8 = lat(8), a19 = lat(19), a64 = lat(64), a256 = lat(256), a512 = lat(512);
  for (let y = 0, i = 0, z = s | 0; y < n; y++) {
    const r8 = a8(y), r19 = a19(y), r64 = a64(y), r256 = a256(y), r512 = a512(y);
    for (let x = 0; x < n; x++, i += 4) { z = Math.imul(z, 1664525) + 1013904223 | 0; out[i] = 255 * (.34 * r512[x] + .3 * r256[x] + .16 * r64[x] + .2 * ((z >>> 0) / 4294967296)); out[i + 1] = f[i + 1]; out[i + 2] = 255 * (.6 * r8[x] + .4 * r19[x]); out[i + 3] = f[i + 3]; }
  }
  const t = new THREE.DataTexture(out, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}

/* ---------- the note: one full-screen quad, note px found by the inverse of uV ---------- */
const GUI = `
/* guilloche: K sine curves r = rm + A cos(n th + phase); the inverse gives two families of lines at once.
   fr < 1 keeps only a bundle of the K phases, thick in its middle: open petals instead of a closed band */
float gui(float y,float s,float A,float n,float K,float rot,float hw,float px,float ds,float fr){
  float c=y/A; if(abs(c)>=.9995) return 0.; float q=sqrt(1.-c*c),psi=acos(c),k=K/6.2831853;
  float g=k*sqrt(n*n*ds*ds+1./(A*A*q*q)); float a=(psi-n*s-rot)*k,b=(-psi-n*s-rot)*k; float ia=floor(a+.5),ib=floor(b+.5);
  float ua=mod(ia,K)/K/fr,ub=mod(ib,K)/K/fr; float wa=fr<1.?(ua<1.?.45+1.0*sin(ua*3.14159):0.):1., wb=fr<1.?(ub<1.?.45+1.0*sin(ub*3.14159):0.):1.;
  float da=abs(a-ia)/g,db=abs(b-ib)/g; float e=clamp((hw*wa-da)/px+.5,0.,1.)*step(.01,wa),f=clamp((hw*wb-db)/px+.5,0.,1.)*step(.01,wb); return max(e,f)*smoothstep(.0,.05,q);
}
float ring(vec2 p,float rm,float A,float n,float K,float rot,float hw,float px,float fr){float r=length(p);if(abs(r-rm)>A)return 0.;return gui(r-rm,atan(p.y,p.x),A,n,K,rot,hw,px,1./r,fr);}
`;
const paperMat = () => new THREE.ShaderMaterial({
  glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false,
  uniforms: { ...U, uHinv: { value: new THREE.Matrix3() }, uHalf: { value: new THREE.Vector2(610, 326) }, uDesk: { value: 0 }, uFrame: { value: 0 }, uSun: { value: new THREE.Vector4(0, 0, 200, 0) }, uSunRot: { value: 0 }, uTilt: { value: new THREE.Vector2() }, uUnder: { value: 0 }, uHush: { value: new THREE.Vector4(0, 0, 1, 1) }, uFlash: { value: 0 }, uHush2: { value: new THREE.Vector4(0, 0, 1, 1) }, uRib: { value: new THREE.Vector4(-10, 326, 18, 0) }, uRibT: { value: null }, uRibS: { value: new THREE.Vector3(100, 20, .33) }, uGap: { value: 0 }, uZoom: { value: new THREE.Vector3(0, 0, 1) }, uZc: { value: new THREE.Vector2() } },
  vertexShader: `out vec3 vH;out vec2 vS;uniform mat3 uHinv;void main(){vH=uHinv*vec3(position.xy,1.);vS=position.xy*vec2(640.,360.);gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader: COMMON + GUI + `
  in vec3 vH; in vec2 vS; out vec4 o; uniform vec2 uHalf,uTilt; uniform float uDesk,uFrame,uSunRot,uUnder,uFlash; uniform vec4 uSun,uHush,uHush2,uRib; uniform sampler2D uRibT; uniform vec3 uRibS; uniform float uGap; uniform vec3 uZoom; uniform vec2 uZc;
  float box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
  void main(){
    vec2 p=vH.xy/vH.z; float px=max(length(dFdx(p)),length(dFdy(p)));
    vec3 c=rose(p); vec2 p0=p; float px0=px; p=(p-uZoom.xy)/uZoom.z+uZc; px/=uZoom.z; float d=box(p,uHalf,7.);
    vec3 ink=mix(uInk,uRose,uDark);
    if(uUnder>.001){                                       // the pale background ruling: long waves in the three soft inks
      vec2 hq=(p-uHush.xy)/uHush.zw; float hush=smoothstep(.75,1.25,length(hq));
      float w=p.y+9.*sin(p.x*.011+sin(p.y*.012)*1.7)+5.*sin(p.x*.031+p.y*.02), f=abs(fract(w/7.)-.5)*7.;
      float w2=p.y-11.*sin(p.x*.009+2.+sin(p.y*.010)*1.4), f2=abs(fract(w2/9.)-.5)*9.;
      vec3 uc=mix(vec3(.84,.62,.50),mix(vec3(.80,.62,.30),vec3(.40,.55,.78),smoothstep(-40.,420.,p.x)),smoothstep(-520.,60.,p.x));
      float a=clamp((.55-f)/px+.5,0.,1.)*.34+clamp((.45-f2)/px+.5,0.,1.)*.22;
      c=mix(c,uc,a*uUnder*mix(.25,1.,hush));
    }
    if(uSun.w>.001){                                       // the turning rosette
      vec2 q=p-uSun.xy; float R=uSun.z,r=length(q)/R; if(r<1.08){ vec2 u=q/R; float x=px/R,t=uSunRot,h=max(.30/R,.00105);
        float th=atan(u.y,u.x); vec2 ua=u*(1.+.075*cos(11.*th+t*2.)),ub=u*(1.-.085*cos(11.*th+t*2.)),uc=u*(1.+.045*cos(11.*th+t*2.));      // eleven petals: closed rings with a scalloped edge, no rays
        float g1=ring(ua,.145,.075,11.,8.,t*1.2,h,x,1.),g2=ring(ub,.30,.10,11.,14.,-t*.9,h,x,1.),g3=ring(ua,.49,.12,11.,18.,t*.6,h*1.1,x,1.),g4=ring(ub,.72,.15,11.,22.,-t*.42,h*1.15,x,1.),g5=ring(uc,.93,.055,33.,14.,t*.3,h,x,1.),g6=0.;
        float a=max(max(max(g1,g2),max(g3,g4)),max(g5,g6*.8)); a*=mix(.10,1.,smoothstep(.75,1.25,length((p-uHush2.xy)/uHush2.zw))); float in1=mix(1.,smoothstep(40.,46.,-d),uFrame); a*=in1;
        vec3 rc=mix(uGold,mix(uGold,uInk,.35),smoothstep(.45,1.,r)); rc=mix(rc,uInk,smoothstep(.86,1.,r)*.30); rc=mix(rc,mix(uGold,uRose,.35),uDark);
        c=mix(c,mix(c,uGold,.22),smoothstep(1.,.2,r)*uSun.w*in1); c=mix(c,rc,a*uSun.w);
      } }
    if(uFrame>.001){                                       // border: two woven bands, corner rosettes
      float e=-d, a=0.; vec2 b=uHalf; bool vert=(b.x-abs(p.x))<(b.y-abs(p.y)); float s=vert?p.y:p.x;
      a=max(a,gui(e-24.,s,8.5,.062831853*2.,12.,sin(uTime*.05)*2.,.42,px,1.,1.)); a=max(a,gui(e-24.,s,11.,.062831853,16.,-sin(uTime*.05)*2.,.34,px,1.,1.)*.8);
      if(!vert&&p.y<0.) a*=mix(1.,smoothstep(122.,130.,abs(p.x)),uGap); a=max(a,clamp((.7-abs(e-10.))/px+.5,0.,1.)); a=max(a,clamp((.38-abs(e-37.5))/px+.5,0.,1.)); a=max(a,clamp((.38-abs(e-40.5))/px+.5,0.,1.));
      vec2 cq=abs(p)-b+vec2(33.); vec2 cp=cq; float cr=length(cp);
      if(cr<36.){ a=0.; float t=uTime*.12; vec2 v=cp/34.; float x=px/34.,cs=cos(11.*atan(v.y,v.x)+t); a=max(ring(v*(1.+.08*cs),.70,.16,11.,9.,t,.012,x,1.),max(ring(v*(1.-.10*cs),.42,.11,11.,6.,-t,.011,x,1.),ring(v,.17,.08,11.,4.,t,.011,x,1.))); a*=smoothstep(35.5,34.,cr); a=max(a,clamp((.6-abs(cr-34.8))/px+.5,0.,1.)); }
      vec3 fc=mix(uInk,mix(uGold,uInk,.25),.5+.5*sin(p.x*.006+p.y*.004)); fc=mix(fc,uRose,uDark*.85);
      c=mix(c,fc,a*uFrame*smoothstep(-2.,0.,e));
    }
    if(uRib.w>1.){                                         // a cloth bookmark that hangs over the upper edge of the sheet
      vec2 q=p-uRib.xy; float hw=uRib.z,ax=abs(q.x),dn=-q.y,L=uRib.w;
      if(ax<hw+16.&&dn<L+18.){ float sh=smoothstep(11.,-3.,box(q-vec2(4.,-5.)+vec2(0.,L*.5-4.),vec2(hw,L*.5),2.)); c*=1.-.30*sh;
        float e=max(ax-hw,dn-L+13.-13.*ax/hw), a=clamp(.5-e/px,0.,1.); float wv=.5+.5*sin(q.y*2.2+sin(q.x*2.2)*1.2); vec3 k=uInk*(1.02+.16*wv*smoothstep(1.2,.5,px)+.10*sin(q.y*.022+1.));
        k=mix(k,uGold,clamp((.6-abs(ax-hw+3.6))/px+.5,0.,1.)*.9);
        vec2 tq=vec2((dn-L+22.)/uRibS.x+1.,.5-q.x/uRibS.y); if(tq.x>0.&&tq.x<1.&&tq.y>0.&&tq.y<1.){ float td=(texture(uRibT,tq).r-.5019)*32.*uRibS.z; k=mix(k,vec3(.97,.92,.86),clamp(td/px+.5,0.,1.)); }
        c=mix(c,k,a); } }
    if(uDesk>.001){                                        // the table under the note
      bool off=vH.z<.03; float sx=length(dFdx(vS)); vec2 g=vS; vec3 k=mix(uInk*.62,uInk*1.02,smoothstep(900.,60.,length(g-vec2(-240.,240.))));
      float w=g.y+26.*sin(g.x*.008+.6)+14.*sin(g.x*.019+g.y*.01); float l=abs(fract(w/11.)-.5)*11.; k=mix(k,uInk*1.55,clamp((.5-l)/sx+.5,0.,1.)*.38);
      k*=1.+(grain(g*1.7)-.5)*.22;
      float sh=smoothstep(60.,-26.,box(p-vec2(16.,-26.)-uTilt*vec2(18.,12.),uHalf,20.)); if(!off) k*=1.-.72*sh;
      float edge=off?1.:clamp(d/px+.5,0.,1.); c*=1.-.10*smoothstep(26.,0.,-d)*0.; 
      c=mix(c,k,edge*uDesk); c+=(1.-edge)*uDesk*.10*smoothstep(3.,0.,-d)*vec3(1.,.95,.92);
      c*=1.+(1.-edge)*uDesk*(.055*sin(p.x*.0052+uTilt.x*2.4+.7)-.02+.03*(p.y/uHalf.y));       // a gentle bend of the sheet in the light
    }
    c+=uFlash; o=vec4(c+(h21(gl_FragCoord.xy)-.5)/255.,1.);
  }`
});

/* ---------- the mountain ---------- */
const BW = 1536, BH = 640;
const HEIGHT = `
precision highp float; precision highp sampler2D; out vec4 o; uniform sampler2D uR; const float X0=${X0.toFixed(2)},X1=${X1.toFixed(2)},Z0=${Z0.toFixed(2)},Z1=${Z1.toFixed(2)};
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float R(float x){float u=clamp((x-X0)/(X1-X0),0.,1.)*2047.;float i=floor(u);return mix(texelFetch(uR,ivec2(int(i),0),0).r,texelFetch(uR,ivec2(min(int(i)+1,2047),0),0).r,u-i);}
/* the massif: exact height on the crest z = 0, buttresses reaching out of it, a foot that runs into the plain */
float body(vec2 p){ float z=abs(p.y),x=p.x; float b=(vn(vec2(x*.55,1.7))-.5)*1.5+(vn(vec2(x*1.3,9.7))-.5)*.7; float r=R(x);
  float rr=mix(r,R(x+(vn(vec2(z*.7,3.))-.5)*1.2*min(z,2.)),.7*smoothstep(0.,1.,z));
  float w=1.0+rr*.60+b*(.55+.10*rr)*smoothstep(0.,1.5,rr); float d=z/max(w,.3);
  float h=rr*pow(max(0.,1.-min(d,1.)),1.32); h+=.10*smoothstep(1.4,.3,d)*vn(p*1.3)*min(z*1.5,1.)*min(1.,.3+rr*.4); return h; }
/* directed ripples that never break: every cell carries a wave aligned with the slope, the blended pair is normalised */
vec2 rip(vec2 p,vec2 dir){ vec2 i=floor(p),f=fract(p),s=vec2(0.); for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++){vec2 g=vec2(float(a),float(b)),c=g+h22(i+g)-f;float w=exp(-dot(c,c)*2.4);float t=dot(c,dir)*6.2831853;s+=w*vec2(cos(t),sin(t));} return s/max(length(s),1e-4)*min(1.,length(s)*2.2); }
`;
function bake(gl) {
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; const sc = new THREE.Scene(); sc.add(quad);
  const line = new Float32Array(2048 * 4); for (let i = 0; i < 2048; i++) { const x = X0 + (X1 - X0) * i / 2047; line[i * 4] = x < 0 ? .1 * Math.max(0, 1 + x / 2.5) : crest(x); }
  const rt = new THREE.DataTexture(line, 2048, 1, THREE.RGBAFormat, THREE.FloatType); rt.needsUpdate = true;
  const mk = (type, f) => new THREE.WebGLRenderTarget(BW, BH, { type, format: THREE.RGBAFormat, minFilter: f, magFilter: f, depthBuffer: false });
  const A = mk(THREE.FloatType, THREE.NearestFilter), B = mk(THREE.HalfFloatType, THREE.LinearFilter), vs = 'void main(){gl_Position=vec4(position.xy,0.,1.);}';
  const m1 = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { uR: { value: rt } }, vertexShader: vs, fragmentShader: HEIGHT + `
  void main(){ vec2 uv=(gl_FragCoord.xy-.5)/vec2(${BW - 1}.,${BH - 1}.); vec2 p=vec2(mix(X0,X1,uv.x),mix(Z0,Z1,uv.y)); float e=.05; float h=body(p),r=R(p.x);
    vec2 g=vec2(body(p+vec2(e,0.))-body(p-vec2(e,0.)),body(p+vec2(0.,e))-body(p-vec2(0.,e)))/(2.*e);
    float z=abs(p.y), keep=smoothstep(0.02,.75,z), amp=.17*smoothstep(.0,3.2,r)*(.35+.65*r/9.)*3.3, fr=.42, gul=0.; float live=smoothstep(.02,.5,h);
    for(int i=0;i<6;i++){ float s=length(g); vec2 dir=vec2(g.y,-g.x)/max(s,.02); /* across the slope */ vec2 n=rip(p*fr+float(i)*17.3,dir*1.); float m=keep*live*min(1.,s*1.1);
      h+=amp*m*(n.x-1.)*.5; gul+=m*(.5-.5*n.x)*pow(.62,float(i)); g+=-n.y*dir*amp*m*fr*3.14159*.62; amp*=.50; fr*=1.95; }
    o=vec4(h,gul/2.2,0.,1.); }` });
  const m2 = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { uR: { value: A.texture } }, vertexShader: vs, fragmentShader: `precision highp float; precision highp sampler2D; uniform sampler2D uR; out vec4 o;
  void main(){ ivec2 c=ivec2(gl_FragCoord.xy),m=ivec2(${BW - 1},${BH - 1}); vec2 q=texelFetch(uR,c,0).rg; float l=texelFetch(uR,clamp(c-ivec2(1,0),ivec2(0),m),0).r,r=texelFetch(uR,clamp(c+ivec2(1,0),ivec2(0),m),0).r,d=texelFetch(uR,clamp(c-ivec2(0,1),ivec2(0),m),0).r,u=texelFetch(uR,clamp(c+ivec2(0,1),ivec2(0),m),0).r;
    o=vec4(q.x,(r-l)/${(2 * (X1 - X0) / (BW - 1)).toFixed(6)},(u-d)/${(2 * (Z1 - Z0) / (BH - 1)).toFixed(6)},q.y); }` });
  quad.material = m1; gl.setRenderTarget(A); gl.render(sc, cam); quad.material = m2; gl.setRenderTarget(B); gl.render(sc, cam); gl.setRenderTarget(null);
  A.dispose(); rt.dispose(); m1.dispose(); m2.dispose(); return B.texture;
}

export const PIC = { value: new THREE.Matrix4() };          // world -> picture clip
const HATCH = `
/* one family of burin lines. q: cycles; the pitch on the paper stays near "pitch" px at any distance: when the camera comes closer, new lines grow between the old ones */
float hatchG(float q,float slope,float dark,float pitch,float pxl){ float g=slope/pxl; g=max(g,1e-6); float l=log2(g*pitch),k=ceil(l),f=k-l; /* f 0..1 */
  float s=exp2(-k),u=q*s,sp=pitch*exp2(f)*1.; float w=dark*.5; float i=floor(u+.5),d=abs(u-i)*sp; float a=clamp((w*pitch-d)*pxl+.5,0.,1.);
  float u2=u+.5,d2=abs(u2-floor(u2+.5))*sp; float w2=w*smoothstep(.12,.9,f); a=max(a,clamp((w2*pitch-d2)*pxl+.5,0.,1.)*step(.02,w2)); return a; }
float hatch(float q,float dark,float pitch,float pxl){ return hatchG(q,length(vec2(dFdx(q),dFdy(q))),dark,pitch,pxl); }
`;
function terrain(tex) {                                       // tex null: this page never shows the mountain
  const nx = tex ? 560 : 2, nz = tex ? 130 : 2, pos = new Float32Array(nx * nz * 3), idx = new Uint32Array((nx - 1) * (nz - 1) * 6);
  for (let j = 0, k = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const t = j / (nz - 1) * 2 - .62, z = Math.sign(t) * Math.pow(Math.abs(t), 1.55) * (t < 0 ? 5 / Math.pow(.62, 1.55) : 11 / Math.pow(1.38, 1.55)); pos[k++] = X0 + (X1 - X0) * i / (nx - 1); pos[k++] = 0; pos[k++] = z; }
  for (let j = 0, k = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1; idx[k++] = a; idx[k++] = c; idx[k++] = b; idx[k++] = b; idx[k++] = c; idx[k++] = d; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1));
  const m = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, side: THREE.DoubleSide, transparent: true,
    uniforms: { ...U, uPic: PIC, uH: { value: tex }, uFront: { value: 99 }, uLag: { value: 1.4 }, uVig: { value: 1 }, uVR: { value: new THREE.Vector4(572, 500, -258, -195) }, uFade: { value: 1 }, uKeep: { value: 1 }, uPitch: { value: 4.6 }, uGrow: { value: 1 }, uKick: { value: 0 }, uMask: { value: null }, uMAt: { value: new THREE.Vector4(0, 0, 1, 1) }, uLatent: { value: 0 }, uGleamT: { value: 0 }, uL: { value: new THREE.Vector3(-.74, .44, .50).normalize() } },
    vertexShader: `precision highp float; precision highp sampler2D; uniform mat4 uV,uPic; uniform sampler2D uH; uniform float uFront,uLag,uGrow; out vec2 vT; out vec3 vP; out vec3 vC; out float vG;
    void main(){ vec3 p=position; vT=vec2((p.x-(${X0.toFixed(2)}))/${(X1 - X0).toFixed(2)},(p.z-(${Z0.toFixed(2)}))/${(Z1 - Z0).toFixed(2)}); float h=textureLod(uH,vT,0.).r;
      float g=clamp((uFront-p.x-abs(p.z)*.10)/uLag,0.,1.); g=1.-pow(1.-g,3.); g*=uGrow; vG=g; p.y=h*g; vP=p; vec4 c=uPic*vec4(p,1.); vC=vec3(c.xy*vec2(640.,360.),c.w);
      gl_Position=uV*vec4(c.x*640.,c.y*360.,0.,c.w); gl_Position.z=c.z*.7*uV[3][3]; }`,
    fragmentShader: COMMON + HATCH + `
    in vec2 vT; in vec3 vP; in vec3 vC; in float vG; out vec4 o; uniform highp sampler2D uH; uniform vec3 uL; uniform sampler2D uMask; uniform vec4 uMAt,uVR; uniform float uGleamT,uLatent,uKick,uGrow,uVig,uFade,uPitch,uKeep;
    void main(){ if(vG<.004) discard; vec2 p=vC.xy/vC.z; vec4 t=texture(uH,vT); vec3 N=normalize(vec3(-t.y*min(vG,1.3),1.,-t.z*min(vG,1.3)));
      float side=smoothstep(${(XTOP - .12).toFixed(3)},${(XTOP + .16).toFixed(3)},vP.x);
      float dif=max(dot(N,uL),0.), gul=t.a; float steep=1.-N.y;
      float dark=1.03-1.02*pow(dif,.8)+gul*.62*steep; dark*=.35+.65*smoothstep(.02,.5,steep+gul*.3); dark+=.16*side; dark=clamp(dark,0.,1.25);
      float wob=(texture(uTile,vP.xz*.21+vP.y*.13).b-.5);
      float px=1./max(length(vec2(dFdx(p.x),dFdy(p.x))),1e-4);
      /* faces turned left are cut one way, faces turned right the other way */
      float qa=dot(vP,vec3(.80,.62,.74))+wob*.10, qb=dot(vP,vec3(-.86,.58,.70))+wob*.10, qc=dot(vP,vec3(.05,1.,.30))+wob*.06;
      float turn=smoothstep(-.16,.16,N.x), pit=uPitch*max(1.,.70/px);
      float vig=mix(1.,smoothstep(uVR.x,uVR.y,abs(p.x))*smoothstep(uVR.z,uVR.w,p.y),uVig); float ends=smoothstep(-1.6,.6,vP.x)*(1.-smoothstep(${XEND.toFixed(2)},${(XEND + 1.1).toFixed(2)},vP.x+abs(vP.z)*.0)); 
      float foot=smoothstep(0.02,.35,t.r*vG); float rim=ends*vig*uFade; float gr=.86+.28*grain(p*1.3);
      float lat=0.; if(uLatent>.002){ vec2 q=(p-uMAt.xy)/uMAt.zw+.5; if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.) lat=smoothstep(.47,.53,texture(uMask,vec2(q.x,1.-q.y)).r)*uLatent; }
      dark+=uKick*(.35+.4*side); float dk=(dark*.80+.045)*mix(.35,1.,foot)*rim; dk=mix(dk,.95,lat);
      float A=hatch(qa*8.,dk*mix(1.,.12,turn)*gr,pit,px), B=hatch(qb*8.,dk*mix(.10,1.,turn)*gr,pit,px), C=0.,gc=length(vec2(dFdx(qc),dFdy(qc)))*8.; if(dark>.52&&px>.55) C=hatchG(qc*8.,gc,(smoothstep(.52,1.1,dark)*.62)*rim*gr,pit*1.05,px)*smoothstep(.55,1.05,px);          // in a small window the cross cuts give way to a flat tone
      vec3 base=rose(p); vec3 main=mix(uUp,uDown,side); main=mix(main,uInk,smoothstep(3.6,.6,vP.y)*(1.-side)*.72*smoothstep(9.,5.,vP.x));
      vec3 wash=mix(base,main,(.05+mix(.34,.17,smoothstep(.55,1.05,px))*smoothstep(.2,1.,dark))*rim*foot);
      float a=max(A,B); vec3 c=mix(wash,main,a*.96); c=mix(c,mix(main,uInk,.82),C*.93);
      if(lat>0.){ float sh=.5+.5*sin(p.x*.014+uGleamT*7.); vec3 gd=mix(uGold*.62,vec3(.93,.76,.40),pow(sh,3.)); float fl=abs(fract((p.y-p.x*.25)/3.6)-.5)*3.6; c=mix(c,mix(base,gd,.35+.65*clamp((1.25-fl)*px+.5,0.,1.)),lat*.96); } /* the lit rim of each spur stays paper */
      o=vec4(c,smoothstep(0.,.10,foot*rim*vG)); if(o.a<.01) discard; }`
  });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 30; return mesh;
}

/* ---------- the crest: the index itself ---------- */
function crestLine(use) {
  const n = use ? 1600 : 2, px = new Float32Array(n), xs = []; let L = 0; const N = use ? 9000 : 1, acc = [0]; let ox = 0, oy = crest(0);
  for (let i = 1; i <= N; i++) { const x = XEND * i / N, y = crest(x); L += Math.hypot(x - ox, y - oy); acc.push(L); ox = x; oy = y; }
  for (let i = 0, k = 0; i < n; i++) { const t = L * i / (n - 1); while (k < N && acc[k + 1] < t) k++; const f = k >= N ? 0 : (t - acc[k]) / (acc[k + 1] - acc[k] || 1); xs.push(XEND * Math.min(N, k + f) / N); }
  const p = new Float32Array(n * 2 * 3), q = new Float32Array(n * 2 * 3), a = new Float32Array(n * 2 * 3), id = [];
  for (let i = 0; i < n; i++) { const x = xs[i], y = crest(x), i2 = Math.min(i + 1, n - 1), i0 = i2 - 1, dx = xs[i2] - xs[i0], dy = crest(xs[i2]) - crest(xs[i0]); for (let s = 0; s < 2; s++) { const k = (i * 2 + s) * 3; p.set([x, y, 0], k); q.set([x + dx, y + dy, 0], k); a.set([i / (n - 1), s ? 1 : -1, dy >= 0 ? 1 : 0], k); } if (i) id.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aN', new THREE.BufferAttribute(q, 3)); g.setAttribute('aS', new THREE.BufferAttribute(a, 3)); g.setIndex(id);
  const m = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, transparent: true, depthTest: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { ...U, uPic: PIC, uHead: { value: 1 }, uW: { value: 2.6 }, uA: { value: 1 }, uGrow: { value: 1 }, uJit: { value: 0 } },
    vertexShader: `uniform mat4 uV,uPic; uniform float uW,uGrow,uJit,uTime,uHead; in vec3 aN,aS; out vec3 vS; out float vE; out vec2 vN;
    vec3 f(vec3 p){p.y*=uGrow;p.y+=uJit*smoothstep(uHead-.05,uHead,aS.x)*sin(uTime*70.+p.x*30.)*.06;return p;}
    void main(){ vec4 a=uPic*vec4(f(position),1.),b=uPic*vec4(f(aN),1.); vec2 pa=a.xy/a.w*vec2(640.,360.),pb=b.xy/b.w*vec2(640.,360.); vec2 d=pb-pa; d/=max(length(d),1e-5); float w=uW*.5+1.; vec2 n=vec2(-d.y,d.x)*aS.y*w; vS=aS; vE=aS.y*w; vN=pa+n;
      gl_Position=uV*vec4(a.xy*vec2(640.,360.)+n*a.w,0.,a.w); gl_Position.z=(a.z-.0009*a.w)*.7*uV[3][3]; }`,
    fragmentShader: COMMON + `in vec3 vS; in float vE; in vec2 vN; out vec4 o; uniform float uHead,uW,uA;
    void main(){ if(vS.x>uHead) discard; float a=clamp((uW*.5*(.9+.25*grain(vN*2.))-abs(vE))*uPx+.5,0.,1.); vec3 c=mix(uDown,uUp,step(.5,vS.z)); o=vec4(c,a*uA); }`
  });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 40;
  const at = u => xs[Math.max(0, Math.min(n - 1, Math.round(u * (n - 1))))], find = x => { let i = 0; while (i < n - 1 && xs[i] < x) i++; return i / (n - 1); };
  return { mesh, at, find };
}

/* ---------- engraved numerals and titles ---------- */
const NONE = { data: new Uint8Array(4), w: 1, h: 1 };
/** o.use false: a page that never shows it needs only its size */
export function engraved(lines, o = {}) {
  const size = o.size || 128, pad = 28, c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }), font = `${size}px Title`; g.font = font; if ('letterSpacing' in g) g.letterSpacing = (o.track ?? -.02) * size + 'px';
  const lh = size * (o.leading || 1.12), w = Math.max(...lines.map((l, i) => g.measureText(l).width + (o.indent ? o.indent[i] : 0))); c.width = Math.ceil(w) + pad * 2; c.height = Math.ceil(lh * lines.length) + pad * 2; const k = c.getContext('2d', { willReadFrequently: true });
  const use = o.use !== false; if (use) { k.fillStyle = '#000'; k.fillRect(0, 0, c.width, c.height); k.fillStyle = '#fff'; k.font = font; if ('letterSpacing' in k) k.letterSpacing = (o.track ?? -.02) * size + 'px'; k.textBaseline = 'middle'; lines.forEach((l, i) => k.fillText(l, pad + (o.indent ? o.indent[i] : 0), pad + lh * (i + .5) + size * .04)); }
  const s = use ? sdf(c, 16) : NONE, t = new THREE.DataTexture(s.data, s.w, s.h); t.magFilter = t.minFilter = THREE.LinearFilter; t.flipY = true; t.needsUpdate = true;
  // DataTexture ignores flipY for typed arrays in some drivers: the shader flips instead
  t.flipY = false;
  const m = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, transparent: true, depthTest: false, depthWrite: false,
    uniforms: { ...U, uT: { value: t }, uSize: { value: new THREE.Vector2(c.width, c.height) }, uAt: { value: new THREE.Vector4(0, 0, 1, 1) }, uCol: { value: srgb(o.color || COL.ink) }, uCol2: { value: srgb(o.color2 || COL.up) }, uShow: { value: 1 }, uA: { value: 1 }, uExt: { value: o.ext ?? 9 }, uFine: { value: o.fine ?? .34 }, uSquash: { value: 1 } },
    vertexShader: `uniform mat4 uV; uniform vec2 uSize; uniform vec4 uAt; uniform float uSquash; out vec2 vU,vN; void main(){ vU=position.xy+.5; vec2 p=position.xy*uSize*uAt.z; p.y*=uSquash; vN=p+uAt.xy; gl_Position=uV*vec4(vN,0.,1.); }`,
    fragmentShader: COMMON + `in vec2 vU,vN; out vec4 o; uniform sampler2D uT; uniform vec2 uSize; uniform vec4 uAt; uniform vec3 uCol,uCol2; uniform float uShow,uA,uExt,uFine;
    float S(vec2 q){ return (texture(uT,vec2(q.x,1.-q.y)).r-.5019)*32.*uAt.z; }                                    // px from the edge, inside > 0
    void main(){ vec2 e=1./(uSize*uAt.z); float d=S(vU), px=uPx; float mE=texture(uTile,vN/420.+.3).b; float cut=smoothstep(0.,.16,uShow*1.16-(vU.x*.72+(1.-vU.y)*.2+mE*.08)); 
      float edge=clamp(d*px+.5,0.,1.);
      /* shade: the letter dragged to the lower right, cut in fine slanted lines */
      float x=0.; for(int i=1;i<=7;i++){ float k=float(i)/7.*uExt; x=max(x,clamp((S(vU+vec2(-k,k)*e)-.2)*px+.5,0.,1.)); }
      float ln=abs(fract((vN.x+vN.y)/3.4)-.5)*3.4; float sh=x*clamp((.62-ln)*px+.5,0.,1.); 
      float gap=clamp((d+2.4)*px+.5,0.,1.);                                                                       // a hair of bare paper round the letter
      /* body: solid ink, with thin bare lines opening towards the light */
      float light=smoothstep(.05,1.,vU.y)*uFine; float hl=abs(fract(vN.y/3.6)-.5)*3.6; float open=clamp((light*1.5-hl)*px+.5,0.,1.)*smoothstep(1.6,3.2,d);
      float body=edge*(1.-open*.86);
      vec3 c=mix(uCol2,rose(vN),gap*(1.-edge)); c=mix(c,uCol,body); float a=max(max(sh*(1.-gap),gap*max(x,edge)*.94),edge); if(edge>.5&&body<.5) c=mix(rose(vN),uCol,.16+body);
      a*=cut*uA*(.93+.07*grain(vN*1.4)); if(a<.004) discard; o=vec4(c,a); }`
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); mesh.frustumCulled = false; mesh.renderOrder = o.order || 50; mesh.userData = { w: c.width, h: c.height, map: t };
  /** x, y: stage px of the left (or centre) / middle of the text, k: scale */
  mesh.place = (x, y, k = 1, align = 'left') => { m.uniforms.uAt.value.set(x - 640 + (align === 'center' ? 0 : align === 'right' ? -(c.width / 2 - pad) * k : (c.width / 2 - pad) * k), 360 - y, k, k); return mesh; };
  return mesh;
}

/* the numbering machine: digit wheels, each column shows a real number (3.4 = between 3 and 4) */
export function wheels(cols, size, use = true) {
  const cw = Math.ceil(size * .66), ch = Math.ceil(size * 1.08), c = document.createElement('canvas'), k = c.getContext('2d', { willReadFrequently: true }); c.width = cw; c.height = ch * 10; k.fillStyle = '#000'; k.fillRect(0, 0, cw, ch * 10); k.fillStyle = '#fff'; k.font = `${size}px Title`; k.textAlign = 'center'; k.textBaseline = 'middle';
  if (use) for (let i = 0; i < 10; i++) k.fillText(String(i), cw / 2, ch * (i + .5) + size * .04);
  const s = use ? sdf(c, 12) : NONE, t = new THREE.DataTexture(s.data, s.w, s.h); t.magFilter = t.minFilter = THREE.LinearFilter; t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true;
  const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, transparent: true, depthTest: false, depthWrite: false,
    uniforms: { ...U, uT: { value: t }, uD: { value: new THREE.Vector4() }, uAt: { value: new THREE.Vector4(0, 0, 1, 1) }, uCell: { value: new THREE.Vector2(cw, ch) }, uA: { value: 1 }, uSpin: { value: new THREE.Vector4() } },
    vertexShader: `uniform mat4 uV; uniform vec2 uCell; uniform vec4 uAt; out vec2 vU,vN; void main(){ vU=vec2((position.x+.5)*${cols}.,.5-position.y); vN=position.xy*vec2(uCell.x*${cols}.,uCell.y)*uAt.z+uAt.xy; gl_Position=uV*vec4(vN,0.,1.); }`,
    fragmentShader: COMMON + `in vec2 vU,vN; out vec4 o; uniform sampler2D uT; uniform vec4 uD,uAt,uSpin; uniform vec2 uCell; uniform float uA;
    float S(vec2 u,float dg){ return texture(uT,vec2(u.x,(dg+u.y)/10.)).r; }
    void main(){ int i=int(clamp(floor(vU.x),0.,3.)); float dg=i==0?uD.x:i==1?uD.y:i==2?uD.z:uD.w,sp=i==0?uSpin.x:i==1?uSpin.y:i==2?uSpin.z:uSpin.w; vec2 u=vec2(fract(vU.x),vU.y);
      float y=(u.y-.5)*2., cyl=asin(clamp(y*.92,-1.,1.))/1.168; u.y=.5+cyl*.5;                                    // the wheel is round
      float v=0.; for(int k=0;k<5;k++) v+=S(vec2(u.x,u.y+(float(k)/4.-.5)*sp*.5),dg); v/=5.; float d=(v-.5019)*24.*uAt.z;
      float soft=mix(1.,.12,clamp(sp*2.,0.,1.)); float a=clamp(d*uPx*soft+.5,0.,1.); float ln=abs(fract(vN.y/5.)-.5)*5.; float th=mix(2.6,1.05,smoothstep(-.9,.9,-y)); float body=clamp((th-ln)*uPx+.5,0.,1.);
      float rim=clamp((2.2-abs(d-1.3))*uPx*.8+.5,0.,1.); a*=max(body,rim*(1.-clamp(sp*2.,0.,1.))); a*=smoothstep(1.,.82,abs(y)); o=vec4(uInk,a*uA); }` });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); mesh.frustumCulled = false; mesh.renderOrder = 10; return mesh;
}

/** mountain: does this page show the mountain and its crest line? */
export function makeWorld(canvas, mountain = true) {
  const gl = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', alpha: false }); gl.outputColorSpace = THREE.LinearSRGBColorSpace; gl.autoClear = true;
  U.uTile.value = tile(); const tex = mountain ? bake(gl) : null;
  const scene = new THREE.Scene(), cam = new THREE.Camera();
  const pm = paperMat(), paper = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), pm); paper.frustumCulled = false; paper.renderOrder = 0; scene.add(paper);
  const hill = terrain(tex); scene.add(hill); const line = crestLine(mountain); scene.add(line.mesh);
  const P = new THREE.Matrix4(), M = new THREE.Matrix4(), E = new THREE.Euler(), H = new THREE.Matrix3(), pc = new THREE.PerspectiveCamera(20, 16 / 9, .1, 400), tgt = new THREE.Vector3(), up = new THREE.Vector3();
  P.set(1 / 640, 0, 0, 0, 0, 1 / 360, 0, 0, 0, 0, -1 / 4000, 0, 0, 0, -1 / PDIST, 1);
  const W = {
    gl, scene, cam, paper: pm.uniforms, hill, hillU: hill.material.uniforms, line, lineU: line.mesh.material.uniforms, pc,
    /** the pose of the note; returns the same pose as a CSS transform for the text printed on it */
    note(n) {
      E.set(n.rx || 0, n.ry || 0, n.rz || 0, 'XYZ'); M.makeRotationFromEuler(E); const s = n.s ?? 1; M.scale(tgt.set(s, s, s)); M.setPosition(n.x || 0, n.y || 0, n.z || 0);
      U.uV.value.multiplyMatrices(P, M); const v = U.uV.value.elements; H.set(v[0], v[4], v[12], v[1], v[5], v[13], v[3], v[7], v[15]).invert(); pm.uniforms.uHinv.value.copy(H); U.uPx.value = W.res * s;
      const e = M.elements, f = x => +x.toFixed(6); return `perspective(${PDIST}px) matrix3d(${[e[0], -e[1], e[2], 0, -e[4], e[5], -e[6], 0, e[8], -e[9], e[10], 0, e[12], -e[13], e[14], 1].map(f).join(',')})`;
    },
    /** the camera inside the picture */
    shoot(c) { pc.fov = c.fov; pc.position.set(c.x, c.y, c.z); up.set(Math.sin(c.roll || 0), Math.cos(c.roll || 0), 0); pc.up.copy(up); pc.near = c.near || .15; pc.far = 300; pc.updateProjectionMatrix(); pc.lookAt(tgt.set(c.tx, c.ty, c.tz)); pc.updateMatrixWorld(); PIC.value.multiplyMatrices(pc.projectionMatrix, pc.matrixWorldInverse); },
    /** stage px of a point of the picture (flat note) */
    project(x, y, z) { tgt.set(x, y, z).applyMatrix4(PIC.value); return [640 + tgt.x * 640, 360 - tgt.y * 360]; },
    res: 1, size(r) { W.res = r; gl.setPixelRatio(r); gl.setSize(1280, 720, false); }, render() { gl.render(scene, cam); },
  };
  return W;
}
