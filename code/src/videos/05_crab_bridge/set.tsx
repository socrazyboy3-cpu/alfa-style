// Crab Bridge set: rainforest edge, a road turning red with marching crabs, stopped cars,
// barriers, the grid crab bridge over the road (crabs climbing), a tunnel, sand and ocean.
// Everything is a function of frame f (deterministic, seeded) so chunks match.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {shotAt, cl, ease, type V3} from '../../engine/core/clock';
import type {Tod} from '../../engine/look/look';
import {lookToon} from '../../engine/look/look';
import type {Stage} from './stage';
import {ROAD_Z, DECK_Y, RAMP_Z, TUNNEL_X, bridgeY} from './world';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: '05_crab_bridge/voice.wav', bed: null};

const R = (s: number) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);
const box = new THREE.BoxGeometry(1, 1, 1), plane = new THREE.PlaneGeometry(1, 1);
const cyl = new THREE.CylinderGeometry(1, 1, 1, 10), sph = new THREE.SphereGeometry(1, 12, 9);
const cone = new THREE.ConeGeometry(1, 1, 8);
const disc = new THREE.CircleGeometry(1, 24);

function makeMats() {
  const t = (c: string, o: THREE.MeshToonMaterialParameters = {}) => lookToon({color: c, ...o});
  let skyTex: THREE.Texture | null = null;
  if (typeof document !== 'undefined') { const c = document.createElement('canvas'); c.width = 8; c.height = 256; const g = c.getContext('2d')!;
    const v = g.createLinearGradient(0, 0, 0, 256);
    [[0, '#3f7fd0'], [0.45, '#7db8ea'], [0.78, '#c4e4f6'], [1, '#eef6ee']].forEach(([o, col]: any) => v.addColorStop(o, col)); g.fillStyle = v; g.fillRect(0, 0, 8, 256);
    skyTex = new THREE.CanvasTexture(c); skyTex.colorSpace = THREE.SRGBColorSpace; }
  return {
    sky: new THREE.MeshBasicMaterial({map: skyTex ?? undefined, color: skyTex ? '#ffffff' : '#8fc4ec', side: THREE.BackSide, fog: false, depthWrite: false}),
    grass: t('#4d9a4a'), grassDk: t('#35703c'), leaf: t('#2e7d46'), leaf2: t('#43a35c'), leaf3: t('#1f5c36'), trunk: t('#6b4a30'),
    road: t('#3c414d'), roadEdge: t('#e8e4da'), dash: t('#f2c234'), sand: t('#eed9a4'), sea: t('#1f7fc4'), seaFoam: t('#eaf7ff'),
    crab: t('#d8261c'), crabDk: t('#a81610'), crabLt: t('#f04a30'),
    steel: t('#5a6a7a'), steelDk: t('#33404e'), grid: t('#7d8fa3'),
    barrier: t('#f2762a'), barrierW: t('#f6f2ea'),
    carA: t('#2f6fb2'), carB: t('#c8432a'), tyre: t('#1c1c22'), glass: t('#bfe6f4', {emissive: new THREE.Color('#7fc4e8'), emissiveIntensity: 0.35}),
    cream: t('#f4ead6'), dark: t('#14161c'), sign: t('#f2c234'),
  };
}
type Mats = ReturnType<typeof makeMats>;
export const useSetData = () => useMemo(makeMats, []);
type P = {d: Mats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
const M: React.FC<{g: THREE.BufferGeometry; m: THREE.Material; p?: V3; s?: V3; r?: V3}> = ({g, m, p = [0, 0, 0], s = [1, 1, 1], r = [0, 0, 0]}) =>
  <mesh geometry={g} material={m} position={p} scale={s} rotation={r} castShadow receiveShadow />;

/** one red crab, marching toward +z (ry rotates). Legs wiggle with f. s = body width in m. */
const Crab: React.FC<{d: Mats; p: V3; ry?: number; s?: number; f: number; ph: number; pitch?: number}> = ({d, p, ry = 0, s = 0.42, f, ph, pitch = 0}) => {
  const wig = Math.sin(f * 0.55 + ph * 6.28) * 0.35, bob = Math.abs(Math.sin(f * 0.55 + ph * 6.28)) * 0.02;
  const leg = (side: number, i: number) => {
    const a = wig * (i % 2 ? 1 : -1);
    return <M key={side + '' + i} g={box} m={d.crabDk}
      p={[side * s * 0.62, s * 0.16, (i - 1) * s * 0.34]} s={[s * 0.55, s * 0.09, s * 0.09]} r={[0, side * 0.5 + a * 0.4, side * -0.35]} />;
  };
  return (<group position={[p[0], p[1] + bob, p[2]]} rotation={[pitch, ry, 0]}>
    <M g={sph} m={d.crab} p={[0, s * 0.30, 0]} s={[s * 0.58, s * 0.30, s * 0.46]} />
    <M g={sph} m={d.crabLt} p={[0, s * 0.42, s * 0.08]} s={[s * 0.44, s * 0.20, s * 0.34]} />
    {[-1, 1].map((side) => <group key={side}>
      <M g={sph} m={d.crab} p={[side * s * 0.42, s * 0.34, s * 0.55]} s={[s * 0.24, s * 0.20, s * 0.30]} />
      <M g={cone} m={d.crabDk} p={[side * s * 0.46, s * 0.40, s * 0.82]} s={[s * 0.13, s * 0.34, s * 0.13]} r={[Math.PI / 2.4, 0, side * -0.3]} />
      <M g={cyl} m={d.dark} p={[side * s * 0.16, s * 0.62, s * 0.34]} s={[s * 0.035, s * 0.30, s * 0.035]} r={[0.3, 0, side * -0.15]} />
      <M g={sph} m={d.dark} p={[side * s * 0.20, s * 0.78, s * 0.42]} s={[s * 0.07, s * 0.07, s * 0.07]} />
      {[0, 1, 2].map((i) => leg(side, i))}
    </group>)}
  </group>);
};

type CrabSpec = {x: number; off: number; s: number; ph: number; lane: number};
const stream = (n: number, seed: number, x0: number, x1: number): CrabSpec[] => {
  const r = R(seed), o: CrabSpec[] = [];
  for (let i = 0; i < n; i++) o.push({x: x0 + r() * (x1 - x0), off: r(), s: 0.34 + r() * 0.22, ph: r(), lane: r()});
  return o;
};
/** crabs marching -z -> +z over a z span, wrapping; speed m/s */
const March: React.FC<{d: Mats; f: number; specs: CrabSpec[]; z0: number; z1: number; speed?: number; y?: (x: number, z: number) => number; ry?: number}> =
  ({d, f, specs, z0, z1, speed = 0.55, y, ry = 0}) => (<>
    {specs.map((c, i) => {
      const span = z1 - z0, u = ((c.off + (f / 30) * speed / span) % 1 + 1) % 1, z = z0 + u * span;
      const x = c.x + Math.sin(f * 0.05 + c.ph * 9) * 0.08;
      return <Crab key={i} d={d} f={f} ph={c.ph} s={c.s} ry={ry + Math.sin(c.ph * 7) * 0.15}
        p={[x, y ? y(x, z) : 0, z]} pitch={y ? Math.atan2((y(x, z + 0.3) - y(x, z - 0.3)), 0.6) * -0.8 : 0} />;
    })}
  </>);

const Tree: React.FC<{d: Mats; x: number; z: number; s: number; v: number}> = ({d, x, z, s, v}) => (<group position={[x, 0, z]} scale={s}>
  <M g={cyl} m={d.trunk} p={[0, 1.1, 0]} s={[0.16, 2.2, 0.16]} />
  <M g={sph} m={v % 3 === 0 ? d.leaf : v % 3 === 1 ? d.leaf2 : d.leaf3} p={[0, 3.0, 0]} s={[1.5, 1.25, 1.5]} />
  <M g={sph} m={d.leaf2} p={[-0.9, 2.4, 0.3]} s={[0.95, 0.8, 0.95]} />
  <M g={sph} m={d.leaf} p={[0.9, 2.5, -0.2]} s={[1.0, 0.85, 1.0]} />
  <M g={sph} m={d.leaf3} p={[0.1, 3.9, 0]} s={[0.95, 0.8, 0.95]} />
</group>);

const Car: React.FC<{d: Mats; p: V3; ry: number; m: THREE.Material}> = ({d, p, ry, m}) => (<group position={p} rotation={[0, ry, 0]}>
  <M g={box} m={m} p={[0, 0.52, 0]} s={[3.4, 0.62, 1.55]} />
  <M g={box} m={m} p={[-0.15, 1.02, 0]} s={[1.8, 0.55, 1.4]} />
  <M g={box} m={d.glass} p={[-0.15, 1.04, 0]} s={[1.86, 0.42, 1.44]} />
  <M g={box} m={d.cream} p={[1.72, 0.55, 0.45]} s={[0.06, 0.22, 0.34]} /><M g={box} m={d.cream} p={[1.72, 0.55, -0.45]} s={[0.06, 0.22, 0.34]} />
  {[[-1.15, 0.78], [1.15, 0.78], [-1.15, -0.78], [1.15, -0.78]].map(([x, z], i) =>
    <M key={i} g={cyl} m={d.tyre} p={[x, 0.34, z]} s={[0.34, 0.22, 0.34]} r={[Math.PI / 2, 0, 0]} />)}
</group>);


/** labelled sign board (olliebababomb lesson: on-screen numbers/labels make consequences concrete) */
const SignBoard: React.FC<{text: string; sub?: string; p: V3; w?: number; ry?: number; bg?: string; fg?: string}> =
  ({text, sub, p, w = 1.9, ry = 0, bg = '#f2c234', fg = '#241726'}) => {
    const mat = useMemo(() => {
      if (typeof document === 'undefined') return new THREE.MeshBasicMaterial({color: bg});
      const c = document.createElement('canvas'); c.width = 512; c.height = sub ? 256 : 192;
      const g = c.getContext('2d')!;
      g.fillStyle = bg; g.fillRect(0, 0, 512, c.height);
      g.strokeStyle = fg; g.lineWidth = 14; g.strokeRect(10, 10, 492, c.height - 20);
      g.fillStyle = '#d8261c'; g.beginPath(); g.ellipse(256, sub ? 62 : 52, 52, 34, 0, 0, 6.29); g.fill();
      g.fillStyle = fg; g.textAlign = 'center'; g.font = '900 62px Arial, sans-serif';
      g.fillText(text, 256, sub ? 168 : 150);
      if (sub) { g.font = '900 54px Arial, sans-serif'; g.fillText(sub, 256, 232); }
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
      return new THREE.MeshBasicMaterial({map: tex});
    }, [text, sub, bg, fg]);
    const h = w * (sub ? 0.5 : 0.375);
    return (<group position={p} rotation={[0, ry, 0]}>
      <mesh geometry={plane} material={mat} scale={[w, h, 1]} />
      <M g={box} m={mat} p={[0, 0, -0.04]} s={[w, h, 0.05]} />
    </group>);
  };

/** the grid crab bridge: two ramps + deck over the road, side rails, cross-grid, pillars */
const Bridge: React.FC<{d: Mats}> = ({d}) => {
  const segs: {z: number; y: number; pitch: number}[] = [];
  for (let z = -RAMP_Z; z <= RAMP_Z; z += 0.55) {
    const y = bridgeY(z), pitch = Math.atan2(bridgeY(z + 0.3) - bridgeY(z - 0.3), 0.6);
    segs.push({z, y, pitch});
  }
  return (<group>
    {segs.map((s, i) => (<group key={i} position={[0, s.y, s.z]} rotation={[-s.pitch, 0, 0]}>
      <M g={box} m={d.grid} p={[0, -0.05, 0]} s={[1.9, 0.09, 0.58]} />
      <M g={box} m={d.steelDk} p={[-0.92, 0.28, 0]} s={[0.09, 0.62, 0.58]} />
      <M g={box} m={d.steelDk} p={[0.92, 0.28, 0]} s={[0.09, 0.62, 0.58]} />
      <M g={box} m={d.steel} p={[-0.92, 0.60, 0]} s={[0.12, 0.09, 0.58]} />
      <M g={box} m={d.steel} p={[0.92, 0.60, 0]} s={[0.12, 0.09, 0.58]} />
      {[-0.6, -0.3, 0, 0.3, 0.6].map((x, j) => <M key={j} g={box} m={d.steelDk} p={[x, 0.015, 0]} s={[0.07, 0.04, 0.58]} />)}
    </group>))}
    {[-2.1, 2.1].map((z) => [-0.8, 0.8].map((x) =>
      <M key={z + '' + x} g={cyl} m={d.steel} p={[x, bridgeY(z) / 2 - 0.1, z]} s={[0.17, bridgeY(z), 0.17]} />))}
    {/* sign on the deck */}
    <SignBoard text="CRAB BRIDGE" sub="5 METRES UP" p={[0, DECK_Y + 1.38, 0]} w={2.1} />
    <M g={cyl} m={d.steelDk} p={[-0.7, DECK_Y + 0.45, 0]} s={[0.05, 0.7, 0.05]} />
    <M g={cyl} m={d.steelDk} p={[0.7, DECK_Y + 0.45, 0]} s={[0.05, 0.7, 0.05]} />
  </group>);
};

/** tunnel entrance: dark arch through the road verge at TUNNEL_X */
const Tunnel: React.FC<{d: Mats; z: number; flip: boolean}> = ({d, z, flip}) => (<group position={[TUNNEL_X, 0, z]} rotation={[0, flip ? Math.PI : 0, 0]}>
  <M g={box} m={d.steel} p={[-0.85, 0.55, 0]} s={[0.35, 1.1, 0.5]} />
  <M g={box} m={d.steel} p={[0.85, 0.55, 0]} s={[0.35, 1.1, 0.5]} />
  <M g={box} m={d.steel} p={[0, 1.25, 0]} s={[2.05, 0.35, 0.5]} />
  <M g={plane} m={d.dark} p={[0, 0.55, -0.18]} s={[1.4, 1.1, 1]} />
  <M g={box} m={d.sign} p={[0, 1.62, 0.1]} s={[0.9, 0.4, 0.07]} />
  <M g={disc} m={d.crab} p={[0, 1.62, 0.15]} s={[0.16, 0.13, 1]} />
</group>);

const Barrier: React.FC<{d: Mats; x0: number; x1: number; z: number}> = ({d, x0, x1, z}) => {
  const n = Math.max(1, Math.round((x1 - x0) / 1.1)), o = [];
  for (let i = 0; i < n; i++) {
    const x = x0 + (i + 0.5) * (x1 - x0) / n, w = (x1 - x0) / n;
    o.push(<group key={i} position={[x, 0, z]}>
      <M g={box} m={i % 2 ? d.barrierW : d.barrier} p={[0, 0.32, 0]} s={[w, 0.55, 0.12]} />
      <M g={box} m={d.steelDk} p={[-w / 2 + 0.06, 0.3, 0]} s={[0.09, 0.62, 0.09]} />
    </group>);
  }
  return <>{o}</>;
};

const TREES = (() => { const r = R(23), o: {x: number; z: number; s: number; v: number}[] = [];
  for (let i = 0; i < 46; i++) { const x = (r() - 0.5) * 44, z = -4.2 - r() * 9; if (Math.abs(x) < 2.2 && z > -7) continue; o.push({x, z, s: 0.9 + r() * 0.9, v: i}); }
  for (let i = 0; i < 10; i++) o.push({x: (i % 2 ? 1 : -1) * (13 + r() * 9), z: -2 + r() * 7, s: 0.9 + r() * 0.7, v: i + 3});
  return o; })();
const ROAD_CRABS = stream(46, 41, -7.5, 7.5);
const FOREST_CRABS = stream(34, 53, -6.5, 6.5);
const BRIDGE_CRABS = stream(26, 67, -0.62, 0.62);
const TUNNEL_CRABS = stream(10, 71, TUNNEL_X - 0.45, TUNNEL_X + 0.45);
const SEA_CRABS = stream(30, 83, -6.5, 6.5);

export const SetBefore: React.FC<P> = ({d, f}) => {
  const s = shotAt(f), name = s.name;
  const showBridgeCrabs = ['hook', 'lockin', 'rehook1', 'body2', 'rehook2', 'closing', 'cta'].includes(name);
  const wave = Math.sin(f * 0.06) * 0.25;
  return (<group>
    <mesh geometry={sph} material={d.sky} scale={[380, 380, 380]} />
    {/* ground: grass, rainforest floor, sand, sea */}
    <M g={plane} m={d.grass} p={[0, 0, -2]} s={[90, 34, 1]} r={[-Math.PI / 2, 0, 0]} />
    <M g={plane} m={d.grassDk} p={[0, 0.012, -8.5]} s={[90, 13, 1]} r={[-Math.PI / 2, 0, 0]} />
    <M g={plane} m={d.sand} p={[0, 0.015, 5.6]} s={[90, 4.4, 1]} r={[-Math.PI / 2, 0, 0]} />
    <M g={plane} m={d.sea} p={[0, 0.03, 13.5]} s={[90, 12, 1]} r={[-Math.PI / 2, 0, 0]} />
    {[7.6, 9.2, 11.0].map((z, i) => <M key={i} g={plane} m={d.seaFoam} p={[wave * (i + 1), 0.045 + i * 0.004, z]} s={[90, 0.32, 1]} r={[-Math.PI / 2, 0, 0]} />)}
    {/* road */}
    <M g={plane} m={d.road} p={[0, 0.025, 0]} s={[90, ROAD_Z * 2, 1]} r={[-Math.PI / 2, 0, 0]} />
    <M g={plane} m={d.roadEdge} p={[0, 0.032, -ROAD_Z + 0.12]} s={[90, 0.14, 1]} r={[-Math.PI / 2, 0, 0]} />
    <M g={plane} m={d.roadEdge} p={[0, 0.032, ROAD_Z - 0.12]} s={[90, 0.14, 1]} r={[-Math.PI / 2, 0, 0]} />
    {Array.from({length: 25}, (_, i) => (i - 12) * 2.2).map((x, i) =>
      <M key={i} g={plane} m={d.dash} p={[x, 0.034, 0]} s={[1.1, 0.16, 1]} r={[-Math.PI / 2, 0, 0]} />)}
    {TREES.map((t, i) => <Tree key={i} d={d} {...t} />)}
    <Bridge d={d} />
    <Tunnel d={d} z={-ROAD_Z - 0.35} flip={false} />
    <Tunnel d={d} z={ROAD_Z + 0.35} flip={true} />
    {/* funnel barriers on the rainforest side, gap at the bridge + tunnel */}
    <Barrier d={d} x0={-9} x1={-1.25} z={-2.45} />
    <Barrier d={d} x0={1.25} x1={3.4} z={-2.45} />
    <Barrier d={d} x0={5.8} x1={9} z={-2.45} />
    {/* labelled consequence signs */}
    <SignBoard text="CRABS" sub="CROSSING" p={[-6.6, 1.35, 2.7]} w={1.7} ry={0.25} />
    <M g={cyl} m={d.steelDk} p={[-6.6, 0.55, 2.62]} s={[0.06, 1.1, 0.06]} />
    <SignBoard text="MILLIONS" sub="ON THE MOVE" p={[7.6, 1.35, -2.9]} w={1.9} ry={-0.2} bg="#f6f2ea" />
    <M g={cyl} m={d.steelDk} p={[7.6, 0.55, -2.98]} s={[0.06, 1.1, 0.06]} />
    <SignBoard text="ROAD" sub="CLOSED" p={[-8.6, 1.2, -2.9]} w={1.6} ry={0.15} bg="#d8261c" fg="#ffffff" />
    <M g={cyl} m={d.steelDk} p={[-8.6, 0.5, -2.98]} s={[0.06, 1.0, 0.06]} />
    {/* stopped cars (crabs have right of way) */}
    <Car d={d} p={[-4.6, 0, -0.85]} ry={0} m={d.carA} />
    <Car d={d} p={[6.4, 0, 0.85]} ry={Math.PI} m={d.carB} />
    {/* crab streams */}
    <March d={d} f={f} specs={FOREST_CRABS} z0={-8.5} z1={-2.3} speed={0.5} />
    <March d={d} f={f} specs={ROAD_CRABS} z0={-2.6} z1={3.4} speed={0.55} />
    {showBridgeCrabs && <March d={d} f={f} specs={BRIDGE_CRABS} z0={-RAMP_Z - 0.6} z1={RAMP_Z + 0.6} speed={0.62}
      y={(_x, z) => bridgeY(z) + 0.03} />}
    <March d={d} f={f} specs={TUNNEL_CRABS} z0={-3.6} z1={3.6} speed={0.6} />
    <March d={d} f={f} specs={SEA_CRABS} z0={3.6} z1={8.2} speed={0.5} />
  </group>);
};
export const SetAfter: React.FC<P> = () => null;
