// Rjukan staging: who stands where, doing what, per frame. Ledge shots stand at x = 120 (ground-level stage), square shots around the origin.
import {TOTAL, shotAt, W, cl, ease, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import {LEDGE_X} from '../../engine/kits/valley/valley';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number};
const mix = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, 0, a[2] + (b[2] - a[2]) * t];
// the town in the grey: [who, x, z, act, expr]
const GREY: [PersonP['who'], number, number, PersonP['act'], PersonP['expr']][] = [
  ['rancher', -3.4, 2.4, 'cross', 'tired'], ['woman', 1.6, 3.0, 'cross', 'sad'], ['preacher', 3.6, 5.2, 'idle', 'tired'], ['cop', -4.2, 5.6, 'cross', 'tired'], ['kid', 0.3, 6.6, 'idle', 'sad'], ['grandma', -1.6, 5.0, 'idle', 'tired'],
];
// in the patch (shoulder to shoulder) and the ones waiting at its edge
const IN: [PersonP['who'], number, number][] = [['goldman', -1.0, 3.5], ['woman', 0.05, 3.7], ['kid', 1.1, 3.4], ['preacher', -0.4, 2.3], ['rancher', 0.7, 2.3], ['grandma', -1.5, 2.5]];
const OUT: [PersonP['who'], number, number][] = [['cop', -3.9, 3.6], ['teen', 3.9, 3.9], ['man', 4.6, 2.2], ['shopper', -4.7, 2.2]];
const START: Record<string, V3> = {goldman: [-1.6, 0, 6.8], woman: [0.2, 0, 7.4], kid: [1.8, 0, 6.8], preacher: [-0.6, 0, 6.0], rancher: [0.7, 0, 6.0], grandma: [-3.2, 0, 6.2]};
export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, P: PersonP[] = [], X: string[] = [];
  switch (s.name) {
    case 'hook': P.push({who: 'goldman', p: [LEDGE_X + 2.2, 0, 0.5], act: 'push', expr: 'proud'}); break;
    case 'valley': P.push({who: 'goldman', p: [-0.6, 0, 4.0], act: 'idle', expr: 'tired'}); GREY.forEach(([who, x, z, act, expr]) => P.push({who, p: [x, 0, z], act, expr})); break;
    case 'century': P.push({who: 'magee', p: [-1.0, 0, 4.6], ...seq(lf, [[0, 'idle', 'happy'], [W('century', 'the') + 4, 'present', 'proud']]), gaze: 'cam'}); break;
    case 'aim': X.push('oldmirror'); P.push({who: 'magee', p: [1.3, 0, 4.2], ...seq(lf, [[0, 'think', 'worried'], [W('aim', 'aimed') + 4, 'shrug', 'sad']])}); break;
    case 'artist': P.push({who: 'goldman', p: [0.4, 0, 4.2], act: 'talk', expr: 'happy', talk: true}, {who: 'boss', p: [-1.4, 0, 3.7], act: 'cross', expr: 'smug'}); break;
    case 'mayor': P.push({who: 'boss', p: [0.0, 0, 4.3], ...seq(lf, [[0, 'talk', 'smug'], [W('mayor', 'Next') - 6, 'point', 'smug']]), talk: true},
      {who: 'preacher', p: [1.7, 0, 2.8], act: 'idle', expr: 'smirk'}, {who: 'rancher', p: [-1.9, 0, 2.6], act: 'cross', expr: 'smirk'}, {who: 'goldman', p: [-2.8, 0, 4.6], act: 'slump', expr: 'sad'}); break;
    case 'first': GREY.forEach(([who, x, z, act, expr], i) => P.push({who, p: [x, 0, z], act: i % 2 ? 'talk' : act, expr: i % 2 ? 'smirk' : expr})); break;
    case 'mirrors': P.push({who: 'goldman', p: [LEDGE_X - 1.9, 0, 1.4], ...seq(lf, [[0, 'point', 'proud'], [W('mirrors', 'three'), 'cheer', 'grin']])}); break;
    case 'heli': P.push({who: 'goldman', p: [LEDGE_X + 1.0, 0, 2.6], act: 'point', expr: 'surprised', pointUp: true}); break;
    case 'wait': P.push({who: 'woman', p: [0.5, 0, 4.6], ...seq(lf, [[0, 'think', 'surprised'], [Math.round(lf * 0 + 30), 'shrug', 'worried']])}, {who: 'rancher', p: [-1.9, 0, 3.0], act: 'cross', expr: 'smirk', bg: true}, {who: 'kid', p: [2.2, 0, 3.4], act: 'idle', expr: 'neutral', bg: true}); break;
    case 'redirect': P.push({who: 'goldman', p: [0.0, 0, 4.6], act: 'point', pointUp: true, expr: 'proud', talk: true}, {who: 'woman', p: [1.8, 0, 3.4], act: 'idle', expr: 'surprised'}, {who: 'rancher', p: [-2.0, 0, 3.2], act: 'cross', expr: 'surprised'}); break;
    case 'hand': P.push({who: 'goldman', p: [0.0, 0, 1.9], act: 'present', expr: 'proud', talk: true}, {who: 'woman', p: [-2.3, 0, 3.6], act: 'idle', expr: 'surprised', gaze: [0, 2.2, -8]}, {who: 'kid', p: [2.4, 0, 3.3], act: 'bounce', expr: 'happy', gaze: [0, 2.2, -8]}); break;
    case 'sun2': { const t = ease(cl(lf / 55)); IN.forEach(([who, x, z]) => { const a = START[who], b: V3 = [x, 0, z], moving = t < 0.98;
      P.push({who, p: mix(a, b, t), ...(moving ? {act: 'walk' as const, expr: 'surprised' as const, pace: 1.1} : {act: 'idle' as const, expr: 'happy' as const})}); }); break; }
    case 'turns': IN.forEach(([who, x, z], i) => P.push({who, p: [x, 0, z], act: i % 3 === 0 ? 'bounce' : 'idle', expr: 'happy'}));
      OUT.forEach(([who, x, z]) => P.push({who, p: [x, 0, z], act: 'cross', expr: 'tired', gaze: [0, 1.2, 3.2]})); break;
  }
  autoGaze(P, []);
  return {people: P, carts: [], extra: X, cars: [], meters: [], things: {}, clock: 9, nStoryCars: 0};
}
