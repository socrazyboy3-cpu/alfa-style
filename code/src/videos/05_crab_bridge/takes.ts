// Crab Bridge camera (Kallaway format): hook, lock-in, body 1, rehook 1, body 2, rehook 2, closing, CTA.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
export const PROPS: Props = {
  hook: [[0, 1.1, 0], [4.6, 2.0, 3.2]],
  bridge: [[0, 2.0, 0], [1.6, 2.4, 5.4]],
  deck: [[0, 3.5, 0], 1.8],
  ramp: [[0, 1.8, -3.4], [1.4, 1.9, 2.2]],
  forest: [[-1, 0.7, -4.6], [4.2, 1.4, 2.6]],
  roadCrabs: [[1.5, 0.5, 0], [4.4, 1.1, 2.4]],
  car: [[-4.6, 0.8, -0.4], [2.2, 1.1, 1.6]],
  tunnel: [[4.6, 0.8, -1.2], [1.5, 1.1, 2.0]],
  barrier: [[-4.6, 0.7, -2.2], [3.6, 1.1, 1.6]],
  sea: [[0, 0.7, 6.2], [4.4, 1.3, 2.6]],
};
export const TAKES: Take[] = [
  {name: 'hook', why: 'HOOK: red crabs carpet the road, bridge behind, ranger points up', keys: [
    K(R.hook, 'prop:hook', 'WS', -18, 16, 44, {push: 1.06}),
    K(T('hook', 'bridge'), 'prop:deck', 'MS', 14, 6, 42, {move: 'arc', lead: 0.25, dur: 0.7, push: 1.05})]},
  {name: 'lockin', why: 'LOCK-IN: rainforest stream, road cutting through, wide promise shot', keys: [
    K(R.lockin, 'prop:forest', 'WS', 12, 20, 44, {push: 1.04}),
    K(T('lockin', 'road'), 'prop:roadCrabs', 'WS', -16, 20, 44, {move: 'arc', lead: 0.3, dur: 0.9}),
    K(T('lockin', 'rebuilt'), 'prop:bridge', 'WS', 20, 14, 44, {move: 'arc', lead: 0.3, dur: 0.9, push: 1.04})]},
  {name: 'body1', why: 'BODY 1: red carpet pours out, cars stop, migration does not', keys: [
    K(R.body1, 'prop:roadCrabs', 'WS', -22, 22, 44, {push: 1.04}),
    K(T('body1', 'Cars'), ['prop:car', 'man'], 'MS', 18, 10, 42, {move: 'arc', lead: 0.3, dur: 0.8})]},
  {name: 'rehook1', why: 'REHOOK 1: ranger, then camera rises with crabs up the ramp', keys: [
    K(R.rehook1, 'rancher', 'MS', 16, 4, 40, {push: 1.05}),
    K(T('rehook1', 'five'), 'prop:ramp', 'MS', -16, 12, 42, {move: 'arc', lead: 0.3, dur: 0.9, push: 1.05})]},
  {name: 'body2', why: 'BODY 2: whole bridge with crabs on grid, then tunnel + barriers', keys: [
    K(R.body2, 'prop:bridge', 'WS', 24, 14, 44, {push: 1.05}),
    K(T('body2', 'tunnels'), 'prop:tunnel', 'MS', -14, 12, 42, {move: 'arc', lead: 0.3, dur: 0.8}),
    K(T('body2', 'barriers'), 'prop:barrier', 'WS', 14, 18, 44, {move: 'arc', lead: 0.3, dur: 0.8})]},
  {name: 'rehook2', why: 'REHOOK 2: roads close, people give way', keys: [
    K(R.rehook2, 'prop:barrier', 'WS', 14, 18, 44, {push: 1.04}),
    K(T('rehook2', 'People'), ['rancher', 'woman'], 'MS', -12, 6, 40, {move: 'arc', lead: 0.3, dur: 0.8})]},
  {name: 'closing', why: 'CLOSING: red carpet reaches the sea, loop to hook wording', keys: [
    K(R.closing, 'prop:sea', 'WS', -14, 20, 44, {push: 1.05})]},
  {name: 'cta', why: 'CTA: ranger asks the question to camera', keys: [
    K(R.cta, 'rancher', 'MCU', 10, 2, 38, {push: 1.06})]},
];
export const KICKS: Kick[] = [{t: 0, a: 1, z: 0.02}];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
