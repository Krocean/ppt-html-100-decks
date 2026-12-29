/* state.js : a page is a plain object of numbers. Pages can be mixed, and one function puts the object into the world. */
import * as THREE from 'three';
import { U, lin, RED, LANE } from './world.js';
import { sunBasis } from './figure.js';
import { mix } from './stage.js';
const v3 = h => { const c = lin(h); return [c.x, c.y, c.z]; };
export const CREAM = v3('#FBEBD9'), PALE = v3('#F7C9AE'), PEACH = v3('#F0A07E'), REDV = v3(RED), WHITEV = v3('#FFF8EE');
export const v = v3;
export const base = () => ({
  cam: [0, 2, 0, 0, 0, 0, 40], sun: [60, 25], sunc: [.93, .885, .8], amb: [.075, .04, .036], haze: [...CREAM, .004], skyC: CREAM, skyT: PALE, disc: 1, red: REDV,
  relief: 1.1, grain: 1, oct: 1, streak: 0, wet: 0, line: [.075, 4, 1], lane: LANE, flood: 0, marks: 1, tri: 1, tick: 10, infield: .6, bend: [0, 0, 0], whip: [0, 0, 0], hill: [0, 128, 192],
  shade: [1, 0, 1e4, .5], shadeK: 0, glow: [0, 0, 10, 0], soft: [.008, .012], figs: [null, null], gaps: [], cross: []
});
/** a page mixed with the next one. e: how far each key has come ( {cam: .3, '*': .5} ) */
export function blend(a, b, e) {
  const o = {}; for (const k in a) {
    if (k === 'figs' || k === 'gaps' || k === 'cross') continue; const u = e[k] ?? e['*'], x = a[k], y = b[k];
    o[k] = typeof x === 'number' ? mix(x, y, u) : x.map((q, i) => mix(q, y[i], Array.isArray(u) ? u[i] ?? u[u.length - 1] : u));
  }
  o.gaps = [...a.gaps, ...b.gaps].slice(0, 4); o.cross = [...a.cross, ...b.cross].slice(0, 3); o.figs = [null, null]; return o;
}
export let sunNow = sunBasis(60, 25);
export function apply(st, { cam, floor, sky }) {
  const [u, h, s, yaw, pitch, roll, fov] = st.cam, D = Math.PI / 180, F = floor.material.uniforms;
  U.uBend.value.set(st.bend[0], st.bend[1], st.bend[2], 0); U.uWhip.value.set(st.whip[0], st.whip[1], st.whip[2], 0); U.uHill.value.set(st.hill[0], st.hill[1], st.hill[2], 0);
  cam.fov = fov; cam.position.set(u, h, -s); cam.rotation.set(pitch * D, -yaw * D, roll * D, 'YXZ'); cam.near = h < .5 ? .01 : h > 20 ? .5 : .06; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); U.uEye.value.set(u, s, 0);
  sunNow = sunBasis(st.sun[0], st.sun[1]); U.uSun.value.set(...sunNow.L); U.uSunX.value.set(...sunNow.X); U.uSunY.value.set(...sunNow.Y);
  U.uSunC.value.set(...st.sunc); U.uAmb.value.set(...st.amb); U.uHaze.value.set(...st.haze); U.uSkyC.value.set(...st.skyC); U.uSkyT.value.set(...st.skyT); U.uRed.value.set(...st.red); sky.material.uniforms.uDisc.value = st.disc;
  U.uRelief.value = st.relief; U.uGrain.value = st.grain; U.uOct.value = st.oct; U.uStreak.value = Math.abs(st.streak); U.uWet.value = st.wet;
  F.uLines.value.set(st.lane, st.line[0], st.line[1], st.line[2]); F.uFlood.value = st.flood; F.uMarks.value = st.marks; F.uTick.value.x = st.tick; F.uTick.value.z = st.tri; F.uInfield.value = st.infield;
  U.uShade.value.set(...st.shade); U.uShadeK.value = st.shadeK; U.uGlow.value.set(...st.glow); U.uFigK.value.z = st.soft[0]; U.uFigK.value.w = st.soft[1];
  for (let i = 0; i < 4; i++) F.uGap.value[i].set(...(st.gaps[i] || [1e5, 1e5, 0, 0])); for (let i = 0; i < 3; i++) F.uCross.value[i].set(...(st.cross[i] || [1e5, .1, 0, 0]));
}
