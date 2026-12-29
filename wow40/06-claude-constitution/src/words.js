// words.js : the text as leaves. One leaf stands for fifty words: 580 in January, 331 in December. The same leaves both times, only their places differ.
import { THREE, U, COMMON, V3, canvas, tex } from './core.js';
const W32 = '안전 윤리 지침 도움 역할 성격 규칙 이유 판단 가치 감독 거절 정직 의심 질문 책임 위험 실수 조작 권력 고발 한계 순서 반대 설득 금지 허가 오해 구조 받침 모름 변화'.split(' ');
export const NOW = 580, LEFT = 331;
// ten words are printed in ink where the crown is open: [x, y, word]
export const INKED = [[-30, 282, 8], [160, 236, 13], [-190, 214, 6], [40, 176, 7], [262, 134, 12], [-276, 100, 10], [-100, 96, 9], [150, 78, 11], [-186, -4, 14], [252, 4, 15]];
export class Words {
  constructor(world, rnd, map) {
    const c = canvas(1024, 512), g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 512); g.fillStyle = '#fff'; g.font = '62px Title'; g.textAlign = 'center'; g.textBaseline = 'middle'; W32.forEach((w, i) => g.fillText(w, (i % 8) * 128 + 64, Math.floor(i / 8) * 128 + 66));
    const t = tex(c, { aniso: 4 }), n = NOW, a = [], b = [], d = [], cols = 29, order = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1));[order[i], order[j]] = [order[j], order[i]]; }
    const rank = new Array(n); order.forEach((o, i) => { rank[o] = i; }); const blobs = [[0, 220, 220, 95], [-150, 135, 180, 105], [165, 130, 175, 110], [-40, 70, 170, 85], [70, 284, 150, 48], [-120, 244, 130, 66], [-240, 50, 85, 62], [250, 48, 85, 66], [50, 14, 210, 46]];
    const areas = blobs.map(q => q[2] * q[3]), sum = areas.reduce((x, y) => x + y), PU = new Float64Array(LEFT), PV = new Float64Array(LEFT), clear = (u, v) => INKED.every(q => Math.abs(q[0] - u) > 78 || Math.abs(q[1] - v) > 41);
    let count = 0; for (let i = 0; i < n; i++) {
      const row = Math.floor(i / cols), band = Math.floor(row / 5), x = (i % cols - (cols - 1) / 2) * 20.6 + 34 + (row % 2) * 10 + (rnd() - .5) * 7, y = 300 - row * 27.4 - band * 16 + (rnd() - .5) * 7; const stay = rank[i] < LEFT, big = rank[i] < INKED.length; let u, v, r = 0, id = Math.floor(rnd() * 32);
      if (big) { [u, v, id] = INKED[rank[i]]; } else if (stay) { // best of a few throws: far from the others, clear of the ink
        let best = -1; for (let k = 0; k < 16; k++) { let m = 0, q = rnd() * sum; while (q > areas[m]) q -= areas[m++]; const B = blobs[m], an = rnd() * 6.283, rr = Math.sqrt(rnd()), U0 = B[0] + Math.cos(an) * rr * B[2], V0 = B[1] + Math.sin(an) * rr * B[3]; if (!clear(U0, V0)) { k -= .8; continue; } let nr = 1e18; for (let j = 0; j < count; j++) { const du = (PU[j] - U0) * .55, dv = PV[j] - V0, q2 = du * du + dv * dv; if (q2 < nr) nr = q2; } if (nr > best) { best = nr; u = U0; v = V0; } } PU[count] = u; PV[count++] = v; r = (rnd() - .5) * .75;
      } else { u = (rnd() + rnd() - 1) * 470; v = -296 - rnd() * 24 + Math.max(0, 1 - Math.abs(u) / 330) * 12; r = (rnd() - .5) * 1.5; }
      a.push(x, y, u, v); b.push(r, stay ? 0 : 1, id + (big ? .5 : 0), rnd()); d.push(stay ? .05 + .35 * rnd() : .10 + .52 * rnd());
    }
    const q = new THREE.InstancedBufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0], 3)); q.setIndex([0, 1, 2, 0, 2, 3]); q.setAttribute('a', new THREE.InstancedBufferAttribute(new Float32Array(a), 4)); q.setAttribute('b', new THREE.InstancedBufferAttribute(new Float32Array(b), 4)); q.setAttribute('d', new THREE.InstancedBufferAttribute(new Float32Array(d), 1)); q.instanceCount = n;
    this.u = { ...U, tA: { value: t }, uO: { value: new THREE.Vector4(0, 0, 1, 1) }, uShow: { value: 1 }, uL2: U.uL, uCurl: map.uCurl };
    const VS = `attribute vec4 a,b;attribute float d;uniform vec4 uO;uniform float uTime2,uShow;varying vec2 vU,vQ;varying vec3 vP,vN;varying vec4 vK;${map.glsl}
    void body(){float k=clamp((uO.z-d)/.38,0.,1.);float e=k*k*(3.-2.*k);float f=b.y,big=step(.25,fract(b.z));vec2 q=mix(a.xy,a.zw,e);float fall=f*sin(3.1416*k);q.x+=fall*sin(k*9.+b.w*30.)*46.;if(f>.5)q.y=mix(a.y,a.w,pow(k,1.8));
     float lie=6.+b.w*34.;float z=mix(lie,f>.5?3.+b.w*16.:26.+b.w*52.,e)+sin(3.1416*k)*(f>.5?60.+120.*b.w:90.*b.w+20.)+big*e*34.;
     float ap=clamp((uShow*1.5-b.w*.5),0.,1.);float ro=mix((b.w-.5)*.5,b.x,e)+fall*(b.w-.5)*7.;float fl=fall*sin(k*21.+b.w*40.)*1.1+(1.-f)*sin(3.1416*k)*1.2+(fract(b.w*17.)-.5)*.5*(1.-big*e);
     vec2 s=position.xy*mix(vec2(57.,30.),vec2(72.,40.),big*e);vec3 l=vec3(s.x*cos(fl),s.y,s.x*sin(fl));vec3 n=vec3(-sin(fl),0.,cos(fl));mat2 R=mat2(cos(ro),sin(ro),-sin(ro),cos(ro));l.xy=R*l.xy;n.xy=R*n.xy;
     l*=mix(2.4,1.,ap);z+=(1.-ap)*420.;vec3 P=vec3(uO.xy+q,z)+l;vP=curl(P);vN=normalize(curl(P+n*2.)-vP);float id=floor(b.z);vec2 cell=vec2(mod(id,8.),floor(id/8.));vec2 w=s/mix(41.,67.,big*e);vU=(cell+vec2(w.x+.5,.5-w.y))/vec2(8.,4.);vU.y=1.-vU.y;vQ=s;vK=vec4(f*e,b.w,big*e,max(abs(w.x),abs(w.y)));if(ap<=0.)vP=vec3(0.,0.,-999.);}`;
    const LEAFS = `uniform sampler2D tA;varying vec2 vU,vQ;varying vec4 vK;float blade(){float x=vQ.x/28.5;float h=14.*pow(max(1.-x*x,0.),.72)*(1.+.22*x);return h-abs(vQ.y);}float word(){vec2 c=fract(vec2(vU.x*8.,vU.y*4.));return texture2D(tA,vU).r*step(max(abs(vQ.x)/38.,abs(vQ.y)/22.),1.);}`;
    const mk = (v, f) => new THREE.ShaderMaterial({ uniforms: this.u, side: THREE.DoubleSide, vertexShader: v, fragmentShader: f });
    this.m = new THREE.Mesh(q, mk(VS + 'void main(){body();gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}', COMMON + LEAFS + `varying vec3 vP,vN;void main(){float c=word(),e=blade();float ink=vK.z;if(ink>.5?c<.42:e<0.)discard;vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;float n=texture2D(tN,vQ/120.+vK.y).r;
      vec3 leaf=mix(vec3(.026,.082,.026),vec3(.098,.185,.046),vK.y*vK.y)*(.7+.6*n);leaf=mix(leaf,vec3(.215,.082,.034)*(.6+.7*n),vK.x);leaf*=1.-.35*smoothstep(2.6,0.,e);leaf*=1.-.22*smoothstep(1.1,.2,abs(vQ.y))*step(21.,abs(vQ.x));
      vec3 b=mix(leaf,vec3(.80,.78,.60),smoothstep(.30,.62,c));b=mix(b,INK,step(.5,ink));vec3 d=uCam-vP;float su=sunlit(vP,4.);gl_FragColor=vec4(haze(b*(uSun*max(dot(N,uL),0.)*su+uAmb),vP),coc(length(d)));}`));
    this.s = new THREE.Mesh(q, mk(`uniform vec3 uL2;uniform vec4 uShC;varying float vH;varying vec3 vP,vN;`.replace('varying vec3 vP,vN;', '') + VS + 'void main(){body();vH=vP.z;vec2 q=vP.xy-uL2.xy/uL2.z*vP.z;gl_Position=vec4((q-uShC.xy)/uShC.zw,.5-vP.z/6000.,1.);}', `precision highp float;` + LEAFS + `varying float vH;void main(){if(vH<4.||vK.z>.5||blade()<0.)discard;gl_FragColor=vec4(vH,0.,0.,1.);}`));
    this.m.frustumCulled = this.s.frustumCulled = false; world.scene.add(this.m); world.shScene.add(this.s);
  }
  set(show, x, y, k) { this.m.visible = this.s.visible = show > 0; this.u.uO.value.set(x, y, k, 1); this.u.uShow.value = show; }
}
