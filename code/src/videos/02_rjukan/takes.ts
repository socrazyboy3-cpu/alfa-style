// Rjukan camera: one continuous take per beat. Subjects: characters, 'arms:who', or named PROPS.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
import {LEDGE_X} from '../../engine/kits/valley/valley';
import {CLIFF_M, LEDGE_M, OLD_M} from './world';
export const PROPS: Props = {
  ledgeMirrors: [[LEDGE_X, 1.9, -1.5], [8, 2, 2]], mirror1: [[LEDGE_M[0][0], 2.0, -1.5], 2.2], mirror2: [[LEDGE_M[1][0], 2.0, -1.5], 2.2], mirror3: [[LEDGE_M[2][0], 2.0, -1.5], 2.2],
  heli: [[LEDGE_X + 7, 8, -0.5], 4], square: [[0, 0.8, 3], [6, 1.5, 4]], patch: [[0, 0.3, 3], [3.2, 1.2, 2.2]],
  cliff: [[0, 46, -52.4], [7, 8, 3]], cliffMirror1: [CLIFF_M[0], 6], cliffMirror2: [CLIFF_M[1], 6], beam: [[0, 20, -18], [5, 10, 5]],
  cableMid: [[-30, 22, -24], [6, 10, 6]], oldMirror: [OLD_M, 1.3],
};
export const TAKES: Take[] = [
  {name: 'hook', why: 'low angle on the hauler, arc out to the mirrors, then up at the third mirror flashing the sun', keys: [
    K(R.hook, 'goldman', 'MS', 25, -2, 40, {push: 1.06}),
    K(T('hook', 'mountain'), 'prop:ledgeMirrors', 'WS', -25, -3, 44, {move: 'arc', lead: 0.3, dur: 0.9}),
    K(T('hook', 'sun'), 'prop:mirror3', 'MS', 10, -3, 40, {move: 'arc', lead: 0.3, dur: 0.7, push: 1.05})]},
  {name: 'valley', why: 'high angle down on the grey square, slow pull back', keys: [K(R.valley, 'prop:square', 'WS', 0, 32, 44, {push: 0.97})]},
  {name: 'grey', why: 'low angle up the shadowed cliff, slow push', keys: [K(R.grey, 'prop:cliff', 'WS', 0, -40, 46, {push: 1.06})]},
  {name: 'century', why: 'flashback: the founder with his idea, push in', keys: [K(R.century, 'magee', 'MS', 20, 3, 40, {push: 1.06})]},
  {name: 'aim', why: 'the little mirror cannot stay aimed, then the founder shrugs', keys: [
    K(R.aim, ['prop:oldMirror', 'magee'], 'MS', -20, 6, 42, {push: 1.04}),
    K(T('aim', 'aimed'), 'magee', 'MCU', 15, 0, 38, {move: 'arc', lead: 0.2, dur: 0.6})]},
  {name: 'cable', why: 'low angle on the cable car climbing into the sun', keys: [K(R.cable, 'prop:cableMid', 'WS', 20, -10, 46, {push: 1.03})]},
  {name: 'artist', why: 'two-shot: the artist pitches, the mayor folds his arms', keys: [K(R.artist, ['goldman', 'boss'], 'MS', 15, 4, 40, {push: 1.05})]},
  {name: 'mayor', why: 'the mayor laughs, then a low-angle arc on the sunsets line', keys: [
    K(R.mayor, 'boss', 'MS', 15, 3, 38, {push: 1.05}),
    K(T('mayor', 'Next'), 'boss', 'MCU', -12, -4, 36, {move: 'arc', lead: 0.3, dur: 0.7, push: 1.06})]},
  {name: 'first', why: 'up at the first mirror, then pull back to the grey square', keys: [
    K(R.first, 'prop:cliffMirror1', 'MS', 0, -28, 44, {push: 1.05}),
    K(T('first', 'square'), 'prop:square', 'WS', 10, 22, 44, {move: 'pullpush', lead: 0.4, dur: 1.0, push: 0.95})]},
  {name: 'mirrors', why: 'travel along the row: one, two, three', keys: [
    K(R.mirrors, 'prop:mirror1', 'MS', 20, -3, 40),
    K(T('mirrors', 'two'), 'prop:mirror2', 'MS', -15, -3, 40, {move: 'arc', lead: 0.2, dur: 0.5}),
    K(T('mirrors', 'three'), 'prop:mirror3', 'MS', 10, -3, 40, {move: 'arc', lead: 0.2, dur: 0.5})]},
  {name: 'heli', why: 'low angle up at the helicopter lowering the mirror', keys: [K(R.heli, 'prop:heli', 'MS', 0, -14, 46, {push: 1.05})]},
  {name: 'wait', why: 'close on the woman asking', keys: [K(R.wait, 'woman', 'MCU', -10, -3, 36, {push: 1.06})]},
  {name: 'redirect', why: 'wide on the beam coming down from the cliff, then the square', keys: [
    K(R.redirect, 'prop:beam', 'WS', 30, 6, 46, {push: 1.02}),
    K(T('redirect', 'redirects'), 'prop:square', 'WS', -15, 14, 44, {move: 'arc', lead: 0.3, dur: 0.9})]},
  {name: 'hand', why: 'hands and the hand mirror, the dot on the wall behind', keys: [K(R.hand, 'arms:goldman', 'MCU', 0, 2, 38, {push: 1.04})]},
  {name: 'auto', why: 'the mirrors re-aim, ticking', keys: [K(R.auto, 'prop:cliffMirror2', 'MS', 0, -30, 42, {push: 1.04})]},
  {name: 'sun2', why: 'high angle: the town walks into the patch', keys: [K(R.sun2, 'prop:patch', 'WS', -8, 28, 44, {push: 1.04})]},
  {name: 'turns', why: 'shoulder to shoulder, then pull back to show the queue in the grey', keys: [
    K(R.turns, ['goldman', 'woman', 'kid'], 'MS', 0, 5, 40, {push: 1.04}),
    K(T('turns', 'take'), 'prop:patch', 'WS', 12, 26, 44, {move: 'pullpush', lead: 0.4, dur: 1.0, push: 0.9})]},
];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
