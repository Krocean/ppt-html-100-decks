// Letters cut into the plate and filled with pale metal. They lie in the picture: same perspective, same light.
import * as THREE from 'three';
import { U, PAL } from './world.js';
import { COMMON } from './glsl.js';
export function decal(o) { // o: { x, z, w, h (units), px (pixels per unit), draw(g, W, H), rot, on: false = not needed on this page }
  const c = document.createElement('canvas'); c.width = Math.round(o.w * o.px); c.height = Math.round(o.h * o.px); const g = c.getContext('2d'); g.fillStyle = '#fff'; if (o.on !== false) o.draw(g, c.width, c.height, o.px);
  const t = new THREE.CanvasTexture(c); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 8;
  const own = { tx: { value: t }, uOn: { value: 1 }, uSweep: { value: 1 }, uSpx: { value: new THREE.Vector2(1 / c.width, 1 / c.height) }, uCol: { value: new THREE.Color(o.color || '#F3DFB4') }, uGain: { value: o.gain || 1 } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(o.w, o.h), new THREE.ShaderMaterial({ uniforms: { ...U, ...own }, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
    vertexShader: 'varying vec2 vU;varying vec3 vP;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: COMMON + `varying vec2 vU;varying vec3 vP;uniform sampler2D tx;uniform float uOn,uSweep,uGain;uniform vec2 uSpx;uniform vec3 uCol,uL,uKey,uCam,uLP;uniform vec4 uPool;
    void main(){vec2 d=normalize(vec2(uL.x,-uL.z))*uSpx*2.2;float a=texture2D(tx,vU).a,b=texture2D(tx,vU+d).a,c=texture2D(tx,vU-d).a;
      float hl=vn(vec2(vP.x*2.,vP.z*120.))*.6+vn(vec2(vP.x*7.,vP.z*260.))*.4;float s=vU.x*1.0+(h21(floor(vP.xz*40.))-.5)*.08;float on=sm(s-.02,s+.02,uSweep*1.14-.05);float hot=exp(-pow((uSweep*1.14-.05-s)*16.,2.))*step(uSweep,.999);
      vec3 V=normalize(uCam-vP),L=normalize(uLP-vP*.35),H=normalize(L+V);float sp=exp(-H.x*H.x*22.)*.5;
      vec3 col=uCol*(.42+.30*hl+sp*.5)*uGain;float lip=clamp(a-b,0.,1.),lit=clamp(a-c,0.,1.);col*=1.-.75*lip;col+=uCol*lit*.6;col+=vec3(1.,.25,.5)*hot*1.6;
      float al=max(a,0.)*on*uOn;gl_FragColor=vec4(col,al);if(al<.004)discard;}` }));
  m.rotation.x = -Math.PI / 2; if (o.rot) m.rotation.z = o.rot; m.position.set(o.x, .004, o.z); m.frustumCulled = false; m.renderOrder = 1; m.own = own; return m;
}
