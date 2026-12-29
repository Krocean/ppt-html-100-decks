// 3D picture (640x360 darkness) -> for every 8x12 cell the glyph whose ink sits in the same places -> glyphs on paper
import * as THREE from 'three';
import { COLS, ROWS } from './page.js';
import { ink } from './letters.js';
const VS = 'out vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const tri = () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2)); return g; };
export const PAL = { paper: [243, 241, 235], ink: [21, 22, 26], blue: [31, 61, 255], del: [220, 47, 30], add: [15, 138, 74] };
const v3 = a => new THREE.Vector3(a[0] / 255, a[1] / 255, a[2] / 255);
const ACOL = 40;
export class Ascii {
  /** solid: something solid is shown on this page ; near: the flat page is seen from close by, or lines write themselves (large glyphs) */
  constructor(gl, page, solid = true, near = true) {
    this.gl = gl; this.page = page; const n = page.glyphs.length; this.arows = Math.ceil(n / ACOL);
    const opt = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false };
    this.rt = new THREE.WebGLRenderTarget(640, 360, { ...opt, samples: 4, depthBuffer: true });
    this.cells = new THREE.WebGLRenderTarget(COLS, ROWS, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false });
    this.big = near ? this.atlas(48, 72, true) : null; this.base = null; this.bw = 0;
    // where the ink of every glyph sits: 2 x 3 regions
    const tw = 24, th = 36, reg = new Uint8Array(page.match * 2 * 4), c = solid && this.draw(tw, th, 0, page.match), d = solid && c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    if (solid) for (let i = 0; i < page.match; i++) {
      const ox = i % ACOL * tw, oy = Math.floor(i / ACOL) * th, s = [0, 0, 0, 0, 0, 0];
      for (let r = 0; r < 6; r++) { let n = 0; const x0 = ox + (r & 1) * 12, y0 = oy + (r >> 1) * 12; for (let y = y0; y < y0 + 12; y++) for (let k = (y * c.width + x0) * 4 + 3, e = k + 48; k < e; k += 4) n += d[k]; s[r] = n / 255; }
      const a = s.map(q => Math.min(255, Math.round(q / 144 * 255 * 1.22))); reg.set([a[0], a[1], a[2], a[3]], i * 4); reg.set([a[4], a[5], 0, 0], (page.match + i) * 4);
    }
    const rt = new THREE.DataTexture(reg, page.match, 2); rt.needsUpdate = true;
    const g = new Uint8Array(COLS * ROWS * 4);
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) { const r = page.rows[y], o = (y * COLS + x) * 4; g[o] = r.g[x] & 255; g[o + 1] = r.g[x] >> 8; g[o + 2] = r.col[x]; g[o + 3] = r.g[x] ? 255 : 0; }
    const pt = new THREE.DataTexture(g, COLS, ROWS); pt.needsUpdate = true;
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); const geo = tri();
    this.mMat = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, uniforms: { tS: { value: this.rt.texture }, tR: { value: rt }, uVar: { value: .012 } }, vertexShader: VS, fragmentShader: `
      precision highp float; in vec2 v; out vec4 o; uniform sampler2D tS,tR; uniform float uVar;
      float h(vec2 p){p=fract(p*vec2(.1031,.1131));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y*17.17);}
      void main(){
        ivec2 id=ivec2(gl_FragCoord.xy); vec2 cell=vec2(id); float r[6]; vec2 col=vec2(0.); float tot=0.;
        for(int j=0;j<3;j++)for(int i=0;i<2;i++){ vec3 a=vec3(0.);
          for(int q=0;q<4;q++){ vec2 px=vec2(cell.x*4.+float(i)*2.+.5+float(q&1), 360.-(cell.y*6.+float(j)*2.+.5+float(q>>1))); a+=texture(tS,px/vec2(640.,360.)).rgb; }
          a*=.25; r[j*2+i]=a.r; col+=a.gb*a.r; tot+=a.r; }
        col/=max(tot,.001); float avg=tot/6.;
        if(avg<.012){o=vec4(0.,0.,0.,0.);return;}
        // lift the difference inside the cell a little, so that edges pick edge-shaped glyphs
        for(int k=0;k<6;k++) r[k]=clamp(avg+(r[k]-avg)*1.35,0.,1.);
        vec4 A=vec4(r[0],r[1],r[2],r[3]); vec2 B=vec2(r[4],r[5]); float best=9.,bi=0.,inv=0.;
        for(int g=0;g<${page.match};g++){ vec4 a=texelFetch(tR,ivec2(g,0),0); vec2 b=texelFetch(tR,ivec2(g,1),0).rg;
          float w=h(cell+vec2(float(g)*7.,float(g)*3.))*uVar; vec4 e=A-a; vec2 f=B-b; float s=dot(e,e)+dot(f,f)+w; if(s<best){best=s;bi=float(g);inv=0.;}
          if(avg>.42){ e=A-1.+a; f=B-1.+b; s=dot(e,e)+dot(f,f)+w; if(s<best){best=s;bi=float(g);inv=1.;} } }
        o=vec4(bi/255.,inv,col); }` });
    this.cMat = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, uniforms: {
      tC: { value: this.cells.texture }, tP: { value: pt }, tA: { value: null }, tB: { value: this.big }, uA: { value: new THREE.Vector2(ACOL, this.arows) }, uB: { value: new THREE.Vector2(8, 12) },
      paper: { value: v3(PAL.paper) }, ink: { value: v3(PAL.ink) }, blue: { value: v3(PAL.blue) }, del: { value: v3(PAL.del) }, add: { value: v3(PAL.add) },
      uZoom: { value: 1 }, uOff: { value: new THREE.Vector2() }, uType: { value: 0 }, uRow: { value: -1 }, uFlat: { value: 0 }, uNight: { value: 0 }, uPx: { value: 1 },
      uDel: { value: -1 }, uDelDir: { value: new THREE.Vector3(0, 1, .2) }, uAdd: { value: 9 }, uAddDir: { value: new THREE.Vector3(0, 1, .2) }, uCaret: { value: new THREE.Vector4() }, uLine: { value: 0 }, uGut: { value: 1 }, uKeep: { value: 0 }, uBlack: { value: -20 }, uGhost: { value: new THREE.Vector2() }
    }, vertexShader: VS, fragmentShader: `
      precision highp float; in vec2 v; out vec4 o; uniform sampler2D tC,tP,tA,tB; uniform vec2 uA,uOff,uB; uniform vec3 paper,ink,blue,del,add,uDelDir,uAddDir; uniform vec4 uCaret; uniform vec2 uGhost;
      uniform float uZoom,uType,uRow,uFlat,uNight,uPx,uDel,uAdd,uLine,uGut,uKeep,uBlack;
      float h(vec2 p){p=fract(p*vec2(.1031,.1131));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y*17.17);}
      vec2 gx,gy; float glyph(float i, vec2 f){ vec2 c=vec2(mod(i,uA.x),floor(i/uA.x)); if(uZoom<=1.02) f=clamp(f,.5/uB,1.-.5/uB); vec2 uv=(c+f)/uA; uv.y=1.-uv.y; return uZoom>1.02? textureGrad(tB,uv,gx,gy).r : textureLod(tA,uv,0.).r; }
      void main(){
        vec2 p=vec2(v.x,1.-v.y)*vec2(1280.,720.); vec2 q=(p-uOff)/(vec2(8.,12.)*uZoom); vec2 id=floor(q), f=clamp(q-id,.012,.988); gx=dFdx(q)/uA; gy=dFdy(q)/uA; ivec2 c=ivec2(id);
        float ni=step((1.-(id.x+.5)/160.)*.86+h(vec2(id.y,5.))*.14,uNight*1.001-.0005); vec3 pa=mix(paper,ink,ni), in_=mix(ink,paper,ni); vec3 col=pa;
        if(id.x>=0.&&id.y>=0.&&id.x<${COLS}.&&id.y<${ROWS}.){
          float r=h(id); bool gut=id.x<5.;
          // the flat page: typed, then flooding in
          if(r<uFlat){ vec4 g=texelFetch(tP,c,0); float idx=floor(g.r*255.+.5)+256.*floor(g.g*255.+.5), k=floor(g.b*255.+.5);
            float w=id.y<.5? uType : clamp((uRow-id.y)*(.28+.3*h(vec2(id.y,3.)))+.0,0.,1.)*170.;
            if(id.x<w&&!gut){ float a=glyph(idx,f); vec3 t=k==1.?blue:k==2.?add:k==3.?mix(ink,paper,.42):k==4.?mix(ink,paper,.5):ink; if(uZoom<1.6){ float s=clamp((1.6-uZoom)/.6,0.,1.); t=mix(t,ink,s*step(.5,k)*(k==4.?.5:.55)); }
              float bk=step(id.y+h(id.yx+3.)*9.-h(vec2(id.y,9.))*8.,uBlack); col=mix(col,mix(t,paper,bk),a); if(bk>.5) col=mix(ink,paper,a*(k==3.?.5:.92)); } }
          else if(!gut) { vec4 g=texelFetch(tC,c,0); float a=glyph(floor(g.r*255.+.5),f); vec3 t=mix(in_,blue,smoothstep(.15,.6,g.b)); t=mix(t,del,smoothstep(.2,.7,g.a)*.9);
            if(ni>.5) t=mix(in_,mix(blue,paper,.16),smoothstep(.15,.6,g.b));
            col = g.g>.5 ? mix(t,pa,a) : mix(pa,t,a); }
          // lines that write themselves: x = how many rows show, y = how far the writing has come (rows)
          if(uGhost.x>0.&&!gut&&p.y<216.){ vec2 gq=p/vec2(16.,24.), gi=floor(gq), gf=clamp(gq-gi,.012,.988); float n=floor(uGhost.y), last=step(7.5,gi.y); vec4 g=texelFetch(tP,ivec2(int(gi.x),int(1.+mod(n+gi.y,58.))),0);
            float idx=floor(g.r*255.+.5)+256.*floor(g.g*255.+.5), k=floor(g.b*255.+.5); vec2 a0=vec2(mod(idx,uA.x),floor(idx/uA.x)), uv=(a0+gf)/uA; uv.y=1.-uv.y; float a=textureGrad(tB,uv,dFdx(p/vec2(16.,24.))/uA,dFdy(p/vec2(16.,24.))/uA).r;
            if(gi.y<8.5&&gi.y<uGhost.x&&(last<.5||gi.x<5.+fract(uGhost.y)*1.25*75.)) col=mix(col,mix(ink,paper,k==3.?.80:.70),a); }
          // a line is struck out, a line is written in
          float u=(id.x+.5)/160.,w=(id.y+.5)/60.;
          float qd=u*uDelDir.x+w*uDelDir.y; if(uDelDir.x<0.)qd-=uDelDir.x; if(uDelDir.y<0.)qd-=uDelDir.y; qd+=(h(vec2(id.y,7.))-.5)*uDelDir.z; float dd=uDel-qd; if(dd>0.&&uKeep>.5&&texelFetch(tC,c,0).b>.4) dd=0.;
          if(dd>.24) col=pa; else if(dd>0.){ float m=smoothstep(.24,.16,dd); col=mix(mix(col,del,.30*m),pa,smoothstep(.14,.24,dd)); if(abs(f.y-.5)<.07) col=mix(col,del,m); }
          float qa=u*uAddDir.x+w*uAddDir.y; if(uAddDir.x<0.)qa-=uAddDir.x; if(uAddDir.y<0.)qa-=uAddDir.y; qa+=(h(vec2(id.y,11.))-.5)*uAddDir.z; float da=uAdd-qa;
          if(da<0.) col=pa; else if(da<.2&&uAdd<8.){ float m=1.-da/.2; col=mix(col,add,.30*m*m+.0); }
        }
        if(id.x>=0.&&id.x<3.&&id.y>=0.&&id.y<60.&&uGut>0.&&(uFlat<1.||(id.y<.5?uType>5.5:uRow>id.y+.4))){ float n=floor(uLine)+id.y+1.; float dv=id.x<.5?100.:id.x<1.5?10.:1.; float dg=mod(floor(n/dv),10.); if(n>=dv) col=mix(pa,mix(in_,pa,.42),glyph(16.+dg,f)*uGut); }
        // the caret of the flat page
        if(uCaret.w>0.){ vec2 cp=uOff+uCaret.xy*vec2(8.,12.)*uZoom; vec2 d=p-cp; if(d.x>=0.&&d.x<uCaret.z*8.*uZoom&&d.y>=.0&&d.y<12.*uZoom) col=mix(col,blue,uCaret.w); }
        o=vec4(col,1.); }` });
    this.mScene = new THREE.Scene(); const m1 = new THREE.Mesh(geo, this.mMat); m1.frustumCulled = false; this.mScene.add(m1);
    this.cScene = new THREE.Scene(); const m2 = new THREE.Mesh(geo, this.cMat); m2.frustumCulled = false; this.cScene.add(m2);
  }
  draw(w, h, from = 0, to = this.page.glyphs.length) {
    const c = document.createElement('canvas'); c.width = ACOL * w; c.height = Math.ceil(to / ACOL) * h; const g = c.getContext('2d', { willReadFrequently: true });
    g.fillStyle = '#000'; g.strokeStyle = '#000'; g.lineJoin = 'round'; g.lineWidth = h * .022; g.textBaseline = 'alphabetic';
    const fs = h * 1.13; g.font = `400 ${fs}px Text`; const base = h * .80;
    for (let i = from; i < to; i++) {
      const q = this.page.glyphs[i], x = i % ACOL * w, y = Math.floor(i / ACOL) * h; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
      if (q.k === 0) { const m = g.measureText(q.c).width; g.translate(x + (w - m) / 2, y + base); g.fillText(q.c, 0, 0); g.strokeText(q.c, 0, 0); }
      else { const f2 = q.k === 1 ? h * .98 : Math.min(h * .96, w * 1.9); g.font = `400 ${f2}px Text`; const m = g.measureText(q.c).width; if (q.k === 1) { g.translate(x + w * .02, y + h * .84); g.scale(w * .96 / m, 1); } else g.translate(x - (q.k === 3 ? w : 0) + (2 * w - m) / 2, y + h * .82); g.fillText(q.c, 0, 0); g.strokeText(q.c, 0, 0); g.font = `400 ${fs}px Text`; }
      g.restore();
    }
    return c;
  }
  atlas(w, h, mip) {
    const c = this.draw(w, h), a = ink(c.getContext('2d'), c.width, c.height);
    const t = new THREE.DataTexture(a, c.width, c.height, THREE.RedFormat); t.unpackAlignment = 1; t.magFilter = THREE.LinearFilter; t.minFilter = mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.generateMipmaps = !!mip; t.needsUpdate = true; return t;
  }
  resize(res) { const w = Math.max(4, Math.round(8 * res)), h = Math.max(6, Math.round(12 * res)); if (this.bw === w) return; this.bw = w; if (this.base) this.base.dispose(); this.base = this.atlas(w, h, false); this.cMat.uniforms.tA.value = this.base; this.cMat.uniforms.uB.value.set(w, h); }
  /** scene (with its camera) -> cells -> screen */
  render(scene, cam, on) {
    const gl = this.gl;
    if (on) { gl.setRenderTarget(this.rt); gl.setClearColor(0x000000, 0); gl.clear(); gl.render(scene, cam); gl.setRenderTarget(this.cells); gl.render(this.mScene, this.cam); this.blank = false; }
    else if (!this.blank) { gl.setRenderTarget(this.cells); gl.setClearColor(0x000000, 0); gl.clear(); this.blank = true; }
    gl.setRenderTarget(null); gl.render(this.cScene, this.cam);
  }
}
