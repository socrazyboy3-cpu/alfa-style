// Rjukan set: the valley town + mirrors, beams, sun patch, cable car, helicopter, hand mirror. Everything is a function of the shot + local time.
import React from 'react';
import * as THREE from 'three';
import {shotAt, cl, ease, type V3} from '../../engine/core/clock';
import type {Tod} from '../../engine/look/look';
import {useValleyMats, Valley, Ledge, Mirror, Beam, Patch, CableCar, Heli, HandMirror, Dot, type VMats} from '../../engine/kits/valley/valley';
import type {Stage} from './stage';
import {PATCH, SUN, normalFor, CLIFF_M, CLIFF_W, LEDGE_M, LEDGE_W, OLD_M, DOT_Z} from './world';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: '02_rjukan/voice.wav', bed: null};
export const useSetData = () => useValleyMats();
type P = {d: VMats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

/** state of the world in a shot: how many cliff mirrors stand, how strong the beam is, the cabin position, the tick of the computer */
export function world(f: number) {
  const s = shotAt(f), n = s.name, tl = s.lf / 30;
  const order = ['hook', 'valley', 'grey', 'century', 'aim', 'cable', 'artist', 'mayor', 'first', 'mirrors', 'heli', 'wait', 'redirect', 'hand', 'auto', 'sun2', 'turns'];
  const i = order.indexOf(n);
  const cliff = i < order.indexOf('first') ? 0 : n === 'first' ? 1 : 3;
  const lit = n === 'first' ? 1 : cliff === 3 && i >= order.indexOf('redirect') ? 1 : 0;
  const beam = n === 'redirect' ? ease(cl((tl - 0.9) / 0.6)) : i > order.indexOf('redirect') ? 1 : 0;
  const cabin = n === 'cable' ? 0.12 + 0.76 * ease(cl(tl / 2.0)) : 0.4;
  const step = n === 'auto' ? (tl > 1.9 ? 2 : tl > 0.95 ? 1 : 0) : i > order.indexOf('auto') ? 2 : 0;
  const ledgeN = n === 'hook' ? 3 : n === 'mirrors' ? (tl < 0.8 ? 1 : tl < 1.5 ? 2 : 3) : n === 'heli' ? 2 : 0;
  return {n, tl, cliff, lit, beam, cabin, step, ledgeN, s};
}
export const SetBefore: React.FC<P> = ({d, f, st}) => {
  const w = world(f), mirrors: React.ReactNode[] = [];
  CLIFF_M.slice(0, w.cliff).forEach((p, i) => mirrors.push(
    <Mirror key={'c' + i} m={d} p={p} n={normalFor(p, [PATCH[0] + (i - 1) * 0.7, 0, PATCH[2]], w.step)} w={CLIFF_W} lit={w.lit} post={1.5} />,
    <Beam key={'b' + i} m={d} a={p} b={[PATCH[0] + (i - 1) * 0.7, 0.2, PATCH[2]]} r={3.2} level={w.beam} />));
  d.beam.opacity = 0.17 * w.beam;
  const old = st.extra.includes('oldmirror'), wob = w.tl * 9;
  const dotX = -3 + 6 * ease(cl(w.tl / 2.4)), dotY = 2.0 + 0.8 * Math.sin(w.tl * 3);
  const hm: V3 = [0.42, 1.02, 2.3];
  return (<>
    <Valley m={d} />
    {mirrors}
    <Patch m={d} p={PATCH} rx={2.7} rz={1.8} level={w.beam} />
    <CableCar m={d} t={w.cabin} />
    {old && <>
      <Mirror m={d} p={OLD_M} n={normalFor(OLD_M, [Math.sin(wob) * 5, 0, 0.5 + Math.cos(wob * 0.8) * 3], 0)} w={1.2} lit={1} post={0.8} />
      <Beam m={d} a={OLD_M} b={[Math.sin(wob) * 5, 0.1, 0.5 + Math.cos(wob * 0.8) * 3]} r={0.35} level={0.6} /></>}
    {w.n === 'hand' && <>
      <HandMirror m={d} p={hm} n={[0.2, 0.05, 1]} />
      <Dot m={d} p={[dotX, dotY, DOT_Z]} r={0.5} />
      <Beam m={d} a={hm} b={[dotX, dotY, DOT_Z]} r={0.06} level={0.9} /></>}
    <Ledge m={d} />
    {LEDGE_M.slice(0, w.ledgeN).map((p, i) => <Mirror key={'l' + i} m={d} p={p} n={normalFor(p, PATCH, 0)} w={LEDGE_W} lit={w.n === 'hook' && i === 2 ? 1 : 0} post={1.2} />)}
    {w.n === 'heli' && <Heli m={d} p={[LEDGE_M[2][0] + 14 - 14 * ease(cl(w.tl / 1.4)), 9.5 - 2 * ease(cl(w.tl / 1.4)), LEDGE_M[2][2] + 1]} spin={w.tl * 38} tilt={-0.12 * (1 - ease(cl(w.tl / 1.4)))} />}
  </>);
};
export const SetAfter: React.FC<P> = () => null;
