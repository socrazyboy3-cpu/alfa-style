// Crab Bridge staging (Kallaway format shots): hook, lockin, body1, rehook1, body2, rehook2, closing, cta.
import {TOTAL, shotAt, W, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number};
export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, P: PersonP[] = [];
  switch (s.name) {
    case 'hook':
      P.push({who: 'rancher', p: [2.6, 0, 2.9], ...seq(lf, [[0, 'point', 'proud'], [W('hook', 'crabs'), 'cheer', 'grin']]), pointUp: true, gaze: 'cam'});
      break;
    case 'lockin':
      P.push({who: 'rancher', p: [-3.4, 0, -3.1], act: 'present', expr: 'happy', gaze: 'cam'});
      P.push({who: 'kid', p: [-2.2, 0, -2.9], act: 'bounce', expr: 'surprised', gaze: [0, 0.3, -5]});
      break;
    case 'body1':
      P.push({who: 'man', p: [-4.4, 0, 1.15], ...seq(lf, [[0, 'cross', 'tired'], [W('body1', 'stop'), 'shrug', 'worried']])});
      P.push({who: 'rancher', p: [-2.7, 0, 2.6], act: 'point', expr: 'smug', gaze: [-4.4, 1, 0]});
      break;
    case 'rehook1':
      P.push({who: 'rancher', p: [2.5, 0, 2.7], ...seq(lf, [[0, 'talk', 'happy'], [W('rehook1', 'five'), 'point', 'proud']]), pointUp: true, talk: true, gaze: 'cam'});
      break;
    case 'body2':
      P.push({who: 'rancher', p: [-2.8, 0, 3.0], act: 'present', expr: 'proud', gaze: 'cam'});
      P.push({who: 'kid', p: [3.1, 0, 3.2], act: 'bounce', expr: 'grin', gaze: [0, 3.4, 0]});
      break;
    case 'rehook2':
      P.push({who: 'man', p: [6.2, 0, -0.6], act: 'cross', expr: 'tired'});
      P.push({who: 'rancher', p: [-2.6, 0, -3.2], act: 'point', expr: 'happy', gaze: [-5, 0.3, -2.4]});
      P.push({who: 'woman', p: [-3.9, 0, -3.4], act: 'idle', expr: 'surprised', gaze: [-5, 0.3, -2.4]});
      break;
    case 'closing':
      P.push({who: 'kid', p: [-1.8, 0, 5.4], act: 'cheer', expr: 'grin', gaze: [0, 0.3, 8]});
      P.push({who: 'woman', p: [-3.1, 0, 4.8], act: 'idle', expr: 'happy', gaze: [0, 0.3, 8]});
      P.push({who: 'rancher', p: [1.9, 0, 5.0], act: 'present', expr: 'happy', gaze: [0, 0.3, 8]});
      break;
    case 'cta':
      P.push({who: 'rancher', p: [1.9, 0, 5.0], act: 'talk', expr: 'happy', talk: true, gaze: 'cam'});
      P.push({who: 'kid', p: [-1.8, 0, 5.4], act: 'bounce', expr: 'grin', gaze: 'cam'});
      break;
  }
  autoGaze(P, []);
  return {people: P, carts: [], extra: [], cars: [], meters: [], things: {}, clock: 9, nStoryCars: 0};
}
export type {V3};
