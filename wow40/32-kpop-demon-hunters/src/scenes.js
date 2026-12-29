/* the other rooms of the same house: room (2, 9), silk (3), old paper (4), doors (5) */
import { THREE, COMMON, col, tex, canvas, textSDF, NIGHT, MAGENTA, GOLD, INK, JADE } from './lib.js';
import { seeded, mix, clamp, smooth, span, blurred } from './stage.js';
import { quad } from './fx.js';
import { geoNaturalEarth1, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import world from 'world-atlas/countries-110m.json';

const RAY = `uniform mat4 ivp; uniform vec3 ro; vec3 ray(){ vec4 q=ivp*vec4(vUv*2.-1.,1.,1.); return normalize(q.xyz/q.w-ro); }`;
export function setRay(u, cam) { cam.updateMatrixWorld(); u.ivp.value.copy(cam.projectionMatrixInverse).premultiply(cam.matrixWorld); u.ro.value.setFromMatrixPosition(cam.matrixWorld); }
const rayU = () => ({ ivp: { value: new THREE.Matrix4() }, ro: { value: new THREE.Vector3() } });

/* ---------- the map: every land but one ---------- */
export function mapTexture(shown) { // shown: false = only the place of the dot
  const W = 2048, H = 845, p = geoNaturalEarth1().rotate([-152, 0]).scale(W / 5.55).translate([W / 2, H * .565]), k = p([127.8, 36.4]), dot = [k[0] / W * 8, (.5 - k[1] / H) * 3.3]; if (!shown) return { t: null, dot };
  const c = canvas(W, H), g = c.getContext('2d'), f = feature(world, world.objects.countries); f.features = f.features.filter(x => x.id !== '410' && x.id !== '408'); g.fillStyle = '#000'; g.fillRect(0, 0, W, H); blurred(g, 4, q => { q.fillStyle = '#fff'; q.beginPath(); geoPath(p, q)(f); q.fill(); });
  return { t: tex(c, { flip: true }), dot };
}
export function makeRoom(U) {
  return quad(THREE, COMMON + RAY + `uniform vec3 lamp; uniform float fy,lit,cst,half_; uniform vec3 tint; void main(){ vec3 d=ray(); vec3 c; float t=(fy-ro.y)/d.y; vec3 w=${col(NIGHT)};
    if(d.y<0.&&t<60.){ vec3 p=ro+d*t; float gr=N(p.xz*vec2(.05,.5)).r*.6+N(p.xz*vec2(.2,2.)).b*.4; c=w*(.05+.10*gr)+${col(INK)}*.25; vec2 q=p.xz-vec2(lamp.x*.8,1.4); float l=exp(-dot(q*vec2(.30,.42),q*vec2(.30,.42))); c+=tint*l*lit*(.10+.12*gr); float sh=smoothstep(.0,.9,p.z)+smoothstep(half_-.2,half_+.7,abs(p.x-cst)); c*=mix(.18,1.,sat(sh)); c*=exp(-max(0.,-p.z)*.25); vec3 wl=w*.18; c=mix(c,wl,smoothstep(1.5,13.,-p.z)); }
    else { float y=d.y*8.; c=w*(.18*exp(-max(y,0.)*.40)+.012); c+=tint*lit*.05*exp(-length((d.xy-vec2(lamp.x*.09,.05))*vec2(1.2,2.))*3.4); }
    gl_FragColor=vec4(c,1.); }`, { ...U, ...rayU(), lamp: { value: new THREE.Vector3() }, fy: { value: -1.15 }, lit: { value: 1 }, cst: { value: 0 }, half_: { value: 3.8 }, tint: { value: new THREE.Vector3(1, .62, .40) } });
}

/* ---------- 3 silk ---------- */
export function makeSilk(U) {
  const ttl = textSDF([{ t: '숨기지', size: 214, x: 330, y: 148, sp: -.05 }, { t: '않기로 했다', size: 192, x: 512, y: 334, sp: -.05 }], { w: 1024, h: 576, r: 30 });
  const rc = canvas(320, 180), rg = rc.getContext('2d', { willReadFrequently: true }); rg.fillStyle = '#000'; rg.fillRect(0, 0, 320, 180); const rt = tex(rc, { flip: true, mip: false });
  const q = quad(THREE, COMMON + `uniform sampler2D ttl,rub; uniform float cover,open_,asp,zoom; 
  vec2 W(vec2 a){ return a+vec2(.10*sin(a.y*1.1+time*.33),.07*sin(a.x*.8+time*.41)); }
  float hgt(vec2 a,out float s,out float k){ vec2 b=W(a); vec2 uv=vec2(a.x/8.,a.y/4.5+.5); s=(texture2D(ttl,uv).r*255.-128.)/127.; k=inkD(vec2(b.x/9.5+.13-time*.0035,.5-b.y/5.));
    float ph=a.x*1.75+a.y*.62+1.15*sin(a.y*.62+a.x*.21+time*.10)+.70*sin(a.x*.83-a.y*.47+1.7-time*.07); float w1=.5+.5*sin(ph); float ph2=ph*1.9+1.3*sin(a.y*.9-a.x*.35+.6)+a.y*.5; float w2=.5+.5*sin(ph2); float f=w1*w1*(.62+.25*sin(a.y*.7+a.x*.5)); float g=w2*w2*w2*(.30+.18*sin(a.x*.7+a.y*1.1+2.)); float body=sin(time*.8+a.x*.5)*.05*cos(a.x*.42-1.5);
    return f*.62+g*.55+.10*N(a*.05).r+body+.13*smoothstep(-.75,.12,s)+.085*smoothstep(-.5,.35,k); }
  void main(){ vec2 a=vec2(vUv.x*8.,(vUv.y-.5)*4.5); a=vec2(4.,0.)+(a-vec2(4.,0.))*zoom; float s,k,s1,k1; float e=.022; float h=hgt(a,s,k),hx=hgt(a+vec2(e,0.),s1,k1),hy=hgt(a+vec2(0.,e),s1,k1);
    vec3 n=normalize(vec3(-(hx-h)/e*.95,-(hy-h)/e*.95,1.)); vec3 L=normalize(vec3(ptr.x*1.3-.55,-ptr.y*1.1+.75,.85)); vec3 V=vec3(0.,0.,1.),H=normalize(L+V); float dl=max(dot(n,L),0.);
    float th=N(a*vec2(5.5,.42)).b*.5+N(a*vec2(.42,5.5)).b*.5; vec3 T=normalize(vec3(.96,.28,0.)-n*dot(vec3(.96,.28,0.),n)); float tH=dot(T,H); float sp=pow(max(0.,1.-tH*tH),28.)*pow(max(dot(n,H),0.),7.);
    vec3 c=mix(${col(NIGHT)}*.55,${col(MAGENTA)}*1.05,pow(dl,1.7)); c+=vec3(1.,.24,.42)*sp*.62*(.55+.9*th); c*=.80+.36*th; c+=vec3(.9,.02,.30)*.09*pow(1.-n.z,1.5);
    // what is under it darkens the cloth
    float si=smoothstep(-.10,.16,k+(N(a*1.3).b-.5)*.1); c*=1.-.62*si;
    // where the cloth is worn through
    vec4 nn=N(a*vec2(.9,1.4)); float rb=texture2D(rub,(a/vec2(8.,4.5)+vec2(0.,.5))+(nn.rg-.5)*.03).r; float r1=smoothstep(.36,.52,rb+(nn.b-.5)*.30); float r2=smoothstep(-.035,.02,s+(N(a*2.2).b-.5)*.05); float r=max(r1,r2)*open_;
    float hair=N(vec2(a.x*1.9+a.y*.3,a.y*.22+a.x*.05)).b; float hair2=N(vec2(a.x*6.+a.y*.7,a.y*.5)).b; vec3 f=mix(vec3(.85,.17,.008),vec3(1.05,.56,.10),hair*.7+hair2*.45-.05)*(1.05+.35*dl); f+=vec3(1.,.72,.34)*pow(hair2,5.)*1.1;
    float ik=smoothstep(-.03,.05,k+(N(a*1.1).b-.5)*.16+(hair2-.5)*.10); f=mix(f,vec3(.006,.003,.007)+vec3(.05,.02,.02)*hair2*.4,ik*mix(1.,.60,r2));
    f*=1.-.55*(1.-smoothstep(0.,.26,max(s*r2,(rb-.45)*1.2)))*.8;
    f=mix(f*vec3(.13,.05,.10),f,r2); float edge=r*(1.-r)*4.; c=mix(c,f,r); c+=vec3(1.,.45,.30)*edge*.42;
    c*=mix(1.,.30,smoothstep(-.95,-2.0,a.y)); c*=1.-.35*smoothstep(2.6,4.6,length(a-vec2(4.,.2)));
    if(cover>-1.){ float d=k+cover*1.25+(N(a*.9).b-.5)*.30; float v=smoothstep(-.03,.05,d); c*=1.-.55*smoothstep(-.4,0.,d); c=mix(c,vec3(.0035,.0015,.004),v); }
    gl_FragColor=vec4(c,1.); }`, { ...U, ttl: { value: ttl }, rub: { value: rt }, cover: { value: -2 }, open_: { value: 1 }, asp: { value: 1.78 }, zoom: { value: 1 } });
  let key = '';
  q.rub = list => { const k = list.length + ':' + (list[list.length - 1] || 0) + ':' + (list[0] || 0); if (k === key) return; key = k; rg.globalCompositeOperation = 'source-over'; rg.fillStyle = '#000'; rg.fillRect(0, 0, 320, 180); rg.globalCompositeOperation = 'lighten';
    for (let i = 0; i < list.length; i++) { const v = list[i], x = (v % 1000) / 1000 * 320, y = Math.floor(v / 1000) / 562 * 180, a = rg.createRadialGradient(x, y, 2, x, y, 24); a.addColorStop(0, '#fff'); a.addColorStop(.55, '#aaa'); a.addColorStop(1, '#000'); rg.fillStyle = a; rg.fillRect(x - 24, y - 24, 48, 48); }
    rt.needsUpdate = true; const d = rg.getImageData(0, 0, 320, 180).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 112) n++; q.share = n / 57600; };
  q.share = 0; return q;
}

/* ---------- 4 old paper ---------- */
function minhwa() { // pine, footprints: painted once
  const W = 1600, H = 900, c = canvas(W, H), g = c.getContext('2d'), R = seeded(41); g.lineCap = 'round'; g.lineJoin = 'round';
  const wob = (pts, w, color, a = 1) => { g.globalAlpha = a; g.strokeStyle = color; for (let i = 1; i < pts.length; i++) { g.lineWidth = w * (.7 + .6 * R()); g.beginPath(); g.moveTo(...pts[i - 1]); g.lineTo(pts[i][0] + (R() - .5), pts[i][1] + (R() - .5)); g.stroke(); } g.globalAlpha = 1; };
  const curve = (p, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, m = 1 - t; return [0, 1].map(k => m * m * m * p[0][k] + 3 * m * m * t * p[1][k] + 3 * m * t * t * p[2][k] + t * t * t * p[3][k]); });
  const limb = (p, w0, w1) => { const L = curve(p, 60), l = [], r = []; L.forEach((q, i) => { const n = L[Math.min(i + 1, 60)], o = L[Math.max(i - 1, 0)], dx = n[0] - o[0], dy = n[1] - o[1], d = Math.hypot(dx, dy) || 1, w = mix(w0, w1, i / 60) * (1 + .18 * Math.sin(i * .7) + .1 * (R() - .5)); l.push([q[0] - dy / d * w, q[1] + dx / d * w]); r.unshift([q[0] + dy / d * w, q[1] - dx / d * w]); });
    g.beginPath(); l.concat(r).forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](...q)); g.closePath(); g.fillStyle = '#6b2f1c'; g.globalAlpha = .82; g.fill(); g.globalAlpha = 1; g.save(); g.clip();
    for (let i = 2; i < 60; i += 1.4) { const q = L[Math.floor(i)], w = mix(w0, w1, i / 60); for (let j = -1; j <= 1; j++) { g.strokeStyle = 'rgba(20,8,10,.55)'; g.lineWidth = 2; g.beginPath(); g.ellipse(q[0] + j * w * .62 + (R() - .5) * 5, q[1] + (R() - .5) * 6 + j * 4, w * .3, w * .24, R() * 3, 0, 5.2); g.stroke(); } } g.restore(); wob(l, 3.4, '#160a0e', .9); wob(r, 3.4, '#160a0e', .9); };
  const fan = (x, y, s, a0) => { g.save(); g.translate(x, y); g.rotate(a0); g.beginPath(); g.ellipse(0, 0, s, s * .72, 0, Math.PI, 0); g.closePath(); const gr = g.createRadialGradient(0, 0, s * .1, 0, 0, s); gr.addColorStop(0, 'rgba(12,58,56,.95)'); gr.addColorStop(.7, 'rgba(24,120,112,.88)'); gr.addColorStop(1, 'rgba(31,168,161,.62)'); g.fillStyle = gr; g.fill(); for (let i = 0; i <= 26; i++) { const t = Math.PI + i / 26 * Math.PI, k = .9 + R() * .22; g.strokeStyle = 'rgba(9,20,24,.78)'; g.lineWidth = 1.5 + R(); g.beginPath(); g.moveTo(Math.cos(t) * s * .08, Math.sin(t) * s * .06); g.lineTo(Math.cos(t) * s * k, Math.sin(t) * s * .72 * k); g.stroke(); } g.restore(); };
  // the pine hangs in from the upper right corner
  limb([[1680, -60], [1500, 60], [1370, 40], [1180, 118]], 44, 12); limb([[1452, 38], [1420, 130], [1330, 160], [1290, 232]], 20, 7); limb([[1600, 0], [1620, 120], [1540, 210], [1560, 330]], 26, 9); limb([[1250, 88], [1200, 60], [1150, 40], [1100, 52]], 9, 5);
  for (const f of [[1110, 72, 62, -.1], [1190, 132, 74, .05], [1255, 74, 66, 0], [1335, 52, 74, .1], [1300, 238, 66, -.05], [1372, 176, 72, .1], [1440, 92, 76, 0], [1530, 116, 80, .1], [1545, 236, 70, -.1], [1580, 336, 82, .05], [1492, 330, 54, -.1], [1034, 66, 40, -.1]]) fan(...f);
  // a bird walked here, and nobody saw it
  const foot = (x, y, s, a, al) => { g.save(); g.translate(x, y); g.rotate(a); g.strokeStyle = '#130a10'; g.globalAlpha = al; for (const [t, l] of [[-.62, .86], [0, 1.06], [.62, .86], [Math.PI, .62]]) { const n = 9; for (let i = 0; i < n; i++) { const u = i / n; g.lineWidth = s * (.17 * (1 - u) + .06) * (1 + .3 * (R() - .5)); g.beginPath(); g.moveTo(Math.sin(t) * s * l * u, -Math.cos(t) * s * l * u); g.lineTo(Math.sin(t) * s * l * (u + .13), -Math.cos(t) * s * l * (u + .13)); g.stroke(); } } g.globalAlpha = 1; g.restore(); };
  const path = curve([[1590, 850], [1380, 700], [1160, 880], [960, 760]], 13); path.forEach((p, i) => { const n = path[Math.min(i + 1, 13)], o = path[Math.max(0, i - 1)], a = Math.atan2(n[1] - o[1], n[0] - o[0]) + Math.PI / 2, s = i % 2 ? 1 : -1; foot(p[0] + Math.cos(a) * s * 15, p[1] + Math.sin(a) * s * 15, 27, a, .92 - .035 * (13 - i)); });
  return tex(c, { flip: true });
}
export function makePaper(U) {
  const art = minhwa(), u = { ...U, art: { value: art }, age: { value: 1 }, lift: { value: 0 } };
  const q = quad(THREE, COMMON + `uniform sampler2D art; uniform float age; void main(){ vec2 a=vec2(vUv.x*8.,(vUv.y-.5)*4.5); float f1=N(a*vec2(.12,.9)).b,f2=N(a*vec2(1.1,.16)+.3).b,cl=N(a*.055).r,st=N(a*.09+.5).g; vec3 c=mix(vec3(.60,.30,.095),vec3(.83,.55,.255),cl*.8+.25*f1); c*=.90+.12*f1+.12*f2;
    c*=mix(1.,.62,smoothstep(.52,.72,st)*.55); float ring=smoothstep(.012,.0,abs(st-.55)); c*=1.-.22*ring; vec2 e=abs(vUv-.5)*2.; float ed=max(pow(e.x,5.),pow(e.y,4.)); c*=mix(vec3(1.),vec3(.50,.26,.16),ed*.8);
    float pu=fract(a.x); float fold=min(pu,1.-pu); float sg=mod(floor(a.x),2.)*2.-1.; c*=1.+sg*.075*(1.-2.*abs(pu-.5)*.4); c*=1.-.42*smoothstep(.020,.0,fold)-.10*smoothstep(.16,.0,fold); c+=vec3(.16,.09,.04)*smoothstep(.012,.0,abs(fold-.022));
    float cr=smoothstep(.0035,.0,abs(N(a*vec2(.35,.021)+.1).r-.5))*step(.55,N(a*.4).g); c*=1.-.25*cr;
    vec4 p=texture2D(art,vUv+(N(a*1.3).rg-.5)*.0016); float wear=smoothstep(.74,.60,N(a*.7).b+.12*cr); c=mix(c,pow(p.rgb/max(p.a,.001),vec3(2.2)),p.a*(.62+.38*wear)*.94);
    vec2 L=vec2(ptr.x*4.+4.,-ptr.y*2.25); c*=.62+.52*exp(-dot(a-mix(vec2(3.4,.8),L,.5),a-mix(vec2(3.4,.8),L,.5))*.055); gl_FragColor=vec4(c,1.); }`, u);
  // the tail
  const n = 72, pos = new Float32Array((n + 1) * 2 * 3), uv = new Float32Array((n + 1) * 2 * 2), id = []; for (let i = 0; i <= n; i++) { uv.set([i / n, -1, i / n, 1], i * 4); if (i < n) id.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(id);
  const vs = `varying vec2 vS; varying vec2 vA; uniform vec2 off; void main(){ vS=uv; vA=position.xy; gl_Position=projectionMatrix*viewMatrix*vec4(position.xy+off,position.z,1.); }`;
  const body = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, depthTest: false, depthWrite: false, uniforms: { ...U, off: { value: new THREE.Vector2() } }, vertexShader: vs, fragmentShader: COMMON + `varying vec2 vS,vA; void main(){ float s=vS.x*7.2,v=vS.y; float hair=N(vec2(s*.9-abs(v)*.55,v*1.1+3.)).b; float hf=N(vec2(s*2.6-abs(v)*1.2,v*2.4)).b; float tip=smoothstep(.86,1.,vS.x); float lim=(1.-.17*hair-.10*hf)*sqrt(max(0.,1.-tip*tip)); float a=smoothstep(lim,lim-.05,abs(v)); if(a<.01) discard;
     float w=s*1.55+abs(v)*abs(v)*.55+(hair-.5)*.5; float b=abs(fract(w)-.5)*2.; float wide=mix(.44,.60,vS.x)-.24*sin(floor(w)*2.4)*.3; float k=smoothstep(wide-.07,wide+.07,1.-b+(hf-.5)*.28); k=max(k,smoothstep(.83,.86,vS.x+(hf-.5)*.05));
     vec3 c=mix(vec3(.80,.24,.018),vec3(1.,.55,.13),hair*.6+hf*.5); c=mix(c,vec3(1.,.80,.52),smoothstep(-.15,-.95,v)*.55); c=mix(c,vec3(.010,.005,.010)+.03*hf,k); c*=1.08-.50*v*v*step(0.,v)-.22*v*v; float ol=smoothstep(lim-.13,lim-.05,abs(v)); c=mix(c,vec3(.012,.006,.010),ol*.9); gl_FragColor=vec4(c,a); }` }));
  const shade = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, depthTest: false, depthWrite: false, uniforms: { off: { value: new THREE.Vector2(.10, -.16) } }, vertexShader: vs, fragmentShader: `precision highp float; varying vec2 vS,vA; void main(){ float a=smoothstep(1.,.30,abs(vS.y))*smoothstep(1.,.94,vS.x); gl_FragColor=vec4(.07,.02,.03,a*.55); }` }));
  body.frustumCulled = shade.frustumCulled = false; shade.renderOrder = 1; body.renderOrder = 3;
  // the letter
  const letter = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { ...U }, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: COMMON + `varying vec2 vUv; float box(vec2 p,vec2 b){vec2 d=abs(p)-b;return length(max(d,0.))+min(max(d.x,d.y),0.);} void main(){ vec2 p=(vUv-.5)*1.5; float d=box(p+(N(p*.5).rg-.5)*.012,vec2(.30,.50)); float a=smoothstep(.006,-.006,d); float sh=smoothstep(.16,-.06,box(p-vec2(.06,-.08),vec2(.28,.48)))*.42; float fib=N(p*vec2(.7,2.4)).b; vec3 c=vec3(.93,.80,.62)*(.86+.2*fib); float f1=p.x+.10-p.y*.12; c*=1.-.28*smoothstep(.03,.0,abs(f1))*step(p.y,.6)-.10*step(f1,0.); c*=1.-.16*smoothstep(.02,.0,abs(p.y-.24)); float band=smoothstep(.006,-.004,box(p-vec2(0.,-.04),vec2(.302,.055))); c=mix(c,vec3(.92,.05,.20)*(.8+.3*fib),band); float seal=smoothstep(.006,-.004,length(p-vec2(.02,-.04))-.105+.012*fib); c=mix(c,vec3(.95,.44,.03)*(.8+.4*fib),seal); float cr=smoothstep(.012,.0,abs(abs(p.x-.02)-.034))*step(abs(p.y+.04),.055)+smoothstep(.012,.0,abs(abs(p.y+.04)-.034))*step(abs(p.x-.02),.055); c=mix(c,vec3(.35,.10,.02),cr*seal*.8); float e=smoothstep(-.016,-.004,d); c*=1.-.35*e; gl_FragColor=vec4(mix(vec3(.06,.02,.03),c,a),max(a,sh)); }` })); letter.renderOrder = 4;
  const scene = new THREE.Scene(); scene.add(shade, body, letter); const cam = new THREE.OrthographicCamera(-4, 4, 2.25, -2.25, -10, 10);
  return { q, scene, cam, letter, pos(S, time, grow = 1, lean = 0) { // a slow, heavy sway; the tip is late
    const K = [[-5.4, -1.35], [-4.5, -1.62], [-2.7, -1.86], [-.6, -1.55], [1.15, -.95], [2.35, -.18], [2.25, .72], [1.25, .98], [.42, .52], [.05, .1]], m = K.length - 3, P = g.attributes.position.array, pts = [], tx = S.px, ty = -S.py;
    for (let i = 0; i <= n; i++) { const s = i / n, f = Math.min(m - 1e-4, s * m), a = Math.floor(f), t = f - a, c = k => { const [p0, p1, p2, p3] = [K[a][k], K[a + 1][k], K[a + 2][k], K[a + 3][k]]; return .5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t * t * t); };
      const q = s * s, w1 = Math.sin(time * .9 - s * 3.4), w2 = Math.sin(time * .47 - s * 2.2 + 1); pts.push([c(0) + q * (.20 * w2 + .34 * tx) - .05 * w1 * s, c(1) + (.03 + .20 * s) * w1 * (1 - .4 * s) + q * (.12 * w2 + .26 * ty), 0]); }
    for (let i = 0; i <= n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)]; pts[i][2] = Math.atan2(b[1] - a[1], b[0] - a[0]); }
    for (let i = 0; i <= n; i++) { const s = i / n, w = mix(.42, .27, s) * (s > .8 ? 1 + .16 * Math.sin((s - .8) * 15.7) : 1), [px, py, pa] = pts[i], nx = -Math.sin(pa) * w, ny = Math.cos(pa) * w; P[i * 6] = px - nx; P[i * 6 + 1] = py - ny; P[i * 6 + 3] = px + nx; P[i * 6 + 4] = py + ny; }
    g.attributes.position.needsUpdate = true; const e = pts[Math.round(n * .965)]; letter.position.set(e[0] - .02, e[1] - .42, 0); letter.rotation.z = -.10 + Math.sin(time * .9 - 3.1) * .13; } };
}

/* ---------- 5 doors ---------- */
export function makeDoors(U) {
  return quad(THREE, COMMON + RAY + `uniform sampler2D A,B; uniform float kA,kB,grow,slide,lamps,gleam,shut; 
  #define FY -2.25
  float FW=.004;
  float bar(float x,float w){ float f=FW; return smoothstep(w+f,w-f,abs(x)); }
  float lamp1(float i){ float off=smoothstep(i*.105,i*.105+.045,shut); float on=1.-off; return on*lamps*(.92+.08*sin(time*(1.3+i*.17)+i*2.)); }
  /* light that comes through the wall at p (x -4..4, y FY..2.25): r how much, g 1 = open */
  float slideX(){ return slide*1.9; }
  vec4 wall(vec2 p,float lod){ vec3 c=vec3(0.); float i=floor(p.x+4.); float u=fract(p.x+4.); float ins=step(-4.,p.x)*step(p.x,4.); 
    if(p.y<1.72&&p.y>FY+.10&&ins>.5){ float e=4.-slideX(); if(p.x>e) return vec4(0.,0.,0.,1.); if(p.x>e-1.){ i=7.; u=p.x-e+1.; } } float mid=i==7.&&p.y<1.72?3.5-slideX():i-3.5;
    float l=lamp1(i); if(i==7.) l=lamps*mix(1.,.55,slide); l*=ins; vec4 fb=N(p*vec2(.21,.17)+i*.13); fb.b=mix(fb.r,N(p*vec2(1.3,1.1)).b,.28); float hot=exp(-dot(p-vec2(mid,-.1),p-vec2(mid,-.1))*.55); vec3 paper=mix(vec3(.95,.36,.10),vec3(1.,.66,.30),hot)*(.35+1.05*hot)*(.86+.26*fb.b)*l; float sh=ink(vec2(p.x/8.6+.33+time*.0045+.004*sin(time*.5),.5-p.y/4.9),.02,.30,.05); float nr=smoothstep(-4.2,4.,p.x); paper+=mix(vec3(.075,.012,.040),vec3(.50,.085,.070),nr*nr)*(.82+.36*fb.b)*(1.-.86*sh*mix(.25,1.,smoothstep(-.6,2.4,p.x)))*(1.-.35*smoothstep(.6,2.2,abs(p.y)));
    if(kA>0.) paper=mix(paper,texture2D(A,vec2(p.x/8.+.5,p.y/4.5+.5)).rgb*(1.+.35*l*(1.-kA)),kA);
    float g=grow; float y=p.y; float fr=max(bar(u,.052*g),bar(1.-u,.052*g)); float bf=FW*6.; float ribs=smoothstep(.085*g+bf,.085*g-bf,abs(fract(u*6.+.5)-.5)); 
    float gy=max(max(smoothstep(.30,.29,abs(y-1.28)),smoothstep(.36,.35,abs(y-.02))),smoothstep(.24,.23,abs(y+1.12))); float hr=smoothstep(.085*g+bf,.085*g-bf,abs(fract(y*7.)-.5))*gy; float wood=max(fr,max(ribs,hr)); float pan=smoothstep(FY+.62*g+.004,FY+.62*g-.004,y)*step(.001,g); float rail=max(max(bar(y-1.74,.085*g),bar(y-(FY+.62),.05*g)),bar(y-FY,.14*g)); float top=smoothstep(1.80,1.82,y); 
    vec3 w=mix(vec3(.030,.010,.008),vec3(.075,.026,.014),N(p*vec2(.6,.08)).b); w+=vec3(.55,.18,.05)*l*.045; float k=max(max(wood,rail),pan); k*=smoothstep(0.,.25,g); vec3 ww=w; if(pan>.5) ww*=.8+.5*smoothstep(.03,.0,abs(max(abs(u-.5)/.36,abs(y-FY-.33)/.21)-1.)*.3); 
    c=mix(paper,ww,k); float bleed=l*.10*(1.-pan); c+=vec3(1.,.40,.12)*bleed*k; return vec4(c,0.); }
  vec3 beyond(vec2 uv,vec3 d){ vec3 g=mix(vec3(1.,.50,.16),vec3(1.,.10,.34),sat(length((uv-.5)*vec2(1.2,.8))*1.2))*1.5; vec2 dd=d.xy/max(-d.z,.05); g=mix(vec3(1.,.46,.10),vec3(.95,.03,.26),smoothstep(-.10,.22,dd.y))*.62; for(int i=0;i<3;i++){ float f=float(i); vec2 q=dd*(13.+f*9.)+vec2(f*3.7,time*(.10+.05*f)); vec2 id=floor(q); vec2 o=fract(q)-.5-(vec2(h2(id+f),h2(id+9.+f))-.5)*.5; float rr=.20+.16*h2(id+4.); g+=mix(vec3(1.,.55,.14),vec3(1.,.85,.6),h2(id+2.))*smoothstep(rr,rr*.75,length(o))*step(.35,h2(id+1.))*(.55+.4*sin(time*1.3+h2(id)*20.)); } vec3 b=texture2D(B,vUv).rgb; return mix(g,b,kB); }
  void main(){ vec3 d=ray(); vec3 c=vec3(0.); vec3 Lp=vec3(3.15,.9,-3.2); float tw=-ro.z/d.z,tf=(FY-ro.y)/d.y; vec3 hit;
    if(ro.z<=0.02){ gl_FragColor=vec4(beyond(vUv,d),1.); return; }
    if(tf>0.&&tf<tw){ vec3 p=ro+d*tf; hit=p; float pl=fract(p.x*1.6+.0); vec4 gr=N(vec2(p.x*1.6*.4+floor(p.x*1.6)*.37,p.z*.05)); vec3 wd=mix(vec3(.030,.010,.007),vec3(.10,.034,.014),gr.b)*(.8+.4*h1(floor(p.x*1.6))); wd*=1.-.6*smoothstep(.03,.0,min(pl,1.-pl));
      vec3 r=vec3(d.x,-d.y,d.z); vec3 rp=p; float t2=-rp.z/r.z; vec2 w=(rp+r*t2).xy; FW=.02+.01*p.z; w+=(gr.rg-.5)*.012*p.z; vec4 q=wall(w,p.z); vec3 refl=q.a>.5?vec3(1.,.42,.22)*1.6:q.rgb; float fr=.10+.55*pow(1.-max(-d.y,0.),4.); c=wd*.35+refl*fr*(.45+.75*gr.b)*exp(-p.z*.10);
      // the light that falls through the open door
      vec3 ld=p-Lp; float s=-Lp.z/ld.z; vec2 lw=Lp.xy+ld.xy*s; float soft=.02+.05*p.z; float x0=4.-slideX(); float open=smoothstep(x0-soft,x0+soft,lw.x)*smoothstep(3.97+soft,3.97-soft,lw.x)*smoothstep(1.72+soft,1.72-soft,lw.y); float lat=smoothstep(2.95,3.05,lw.x)*(1.-open)*.0; c+=(wd*7.+.05)*vec3(1.,.50,.20)*(open*2.3+lat)*gleam*slide*exp(-p.z*.10)*(.8+.5*gr.b);
      for(int i=0;i<8;i++){ float f=float(i); float cx=f-3.5; float l=(i==7?.5*lamps:lamp1(f)); c+=wd*5.*vec3(1.,.42,.12)*l*exp(-pow((p.x-cx)*1.05,2.)-p.z*.75)*.35*grow; }
    } else { vec3 p=ro+d*tw; hit=p; FW=max(.0012,tw*.00055); vec4 q=wall(p.xy,0.); if(abs(p.x)>4.) q=vec4(vec3(.012,.004,.006),0.); c=q.a>.5?beyond(vUv,d)*gleam:q.rgb; if(q.a<.5){ float ed=4.-slideX(); c+=vec3(1.,.40,.16)*slide*gleam*.30*exp(-abs(p.x-ed)*3.2)*step(p.x,ed)*step(p.y,1.75); } }
    // dust in the shaft
    float L=length(hit-ro),j=N(gl_FragCoord.xy/512.).a,v=0.; for(int i=0;i<9;i++){ vec3 p=ro+d*L*(float(i)+j)/9.; vec3 ld=p-Lp; float s=-Lp.z/ld.z; vec2 lw=Lp.xy+ld.xy*s; float x0=4.-slideX(); float so=.03+.04*p.z; v+=smoothstep(x0-so,x0+so,lw.x)*smoothstep(3.97+so,3.97-so,lw.x)*smoothstep(1.72+so,1.72-so,lw.y)*exp(-p.z*.22)*(.6+.8*N(p.xy*.11+vec2(time*.004,p.z*.1)).r); }
    c+=vec3(1.,.36,.18)*v/9.*.62*gleam*slide*(1.-kB);
    gl_FragColor=vec4(c,1.); }`, { ...U, ...rayU(), A: { value: null }, B: { value: null }, kA: { value: 0 }, kB: { value: 0 }, grow: { value: 1 }, slide: { value: .8 }, lamps: { value: 1 }, gleam: { value: 1 }, shut: { value: 1 } });
}

/* ---------- eight leaves that turn: A on the front, B on the back ---------- */
export function makeFlip(U) {
  const mk = hor => { const g = new THREE.PlaneGeometry(hor ? 8 : 1, hor ? .5625 : 4.5, hor ? 16 : 6, 2); const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...U, A: { value: null }, B: { value: null }, hor: { value: hor ? 1 : 0 } }, vertexShader: `varying vec2 vU,vL; varying vec3 vN; varying float vI; uniform float hor; void main(){ vL=uv; vI=float(gl_InstanceID); vec2 q=hor>.5?vec2(uv.x,(vI+uv.y)/8.):vec2((vI+uv.x)/8.,uv.y); vU=q; vN=normalize(mat3(instanceMatrix)*vec3(0.,0.,1.)); gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.); }`,
    fragmentShader: COMMON + `varying vec2 vU,vL; varying vec3 vN; varying float vI; uniform sampler2D A,B; uniform float hor; void main(){ bool f=gl_FrontFacing; vec2 q=vU; if(!f){ if(hor>.5) q.y=(vI+1.-vL.y)/8.; else q.x=(vI+1.-vL.x)/8.; } vec3 c=f?texture2D(A,vU).rgb:texture2D(B,q).rgb; float z=abs(vN.z); vec3 n=f?vN:-vN; float s=hor>.5?n.y:n.x; c*=mix(.16+.55*max(0.,s+.3),1.,smoothstep(.55,1.,z)); float k=hor>.5?vL.y:vL.x; float e=min(k,1.-k); c=mix(c,vec3(1.,.42,.06)*(.45+.9*sat(s+.35)),smoothstep(.030,.012,e)*smoothstep(1.,.985,z)); gl_FragColor=vec4(c,1.); }` }); const im = new THREE.InstancedMesh(g, m, 8); im.frustumCulled = false; const s = new THREE.Scene(); s.add(im); return { im, m, s }; };
  const V = mk(false), Hh = mk(true), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), E = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1);
  return { V, H: Hh, set(o, fn) { for (let i = 0; i < 8; i++) { const r = fn(i); E.set(r.rx || 0, r.ry || 0, 0); Q.setFromEuler(E); P.set(r.x, r.y, r.z); M.compose(P, Q, one); o.im.setMatrixAt(i, M); } o.im.instanceMatrix.needsUpdate = true; } };
}
