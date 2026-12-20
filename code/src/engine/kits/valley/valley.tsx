// ENGINE kit: Norwegian valley town for the Rjukan story - snow square, painted houses, mountains, pines, a cliff with sun
// mirrors (+ light beam and sun patch), a cable car, a helicopter, a hand mirror. Flat toon materials, ink comes from the post pass.
// Everything is built from a few shared geometries; layout is deterministic (seeded) so every frame is identical.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';

const R = (s: number) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);
const box = new THREE.BoxGeometry(1, 1, 1), plane = new THREE.PlaneGeometry(1, 1), cyl = new THREE.CylinderGeometry(1, 1, 1, 14), sph = new THREE.SphereGeometry(1, 14, 10);
const cone6 = (() => { const g = new THREE.ConeGeometry(1, 1, 6, 1).toNonIndexed(); g.computeVertexNormals(); return g; })();
const cone8 = new THREE.ConeGeometry(1, 1, 8, 1);
const disc = new THREE.CircleGeometry(1, 48);
const beamG = new THREE.CylinderGeometry(1.25, 1, 1, 18, 1, true);
const gable = (() => { const s = new THREE.Shape(); s.moveTo(-1, 0); s.lineTo(1, 0); s.lineTo(0, 1); s.closePath(); const g = new THREE.ExtrudeGeometry(s, {depth: 1, bevelEnabled: false}); g.translate(0, 0, -0.5); return g; })();
const WALLS = ['#b2391f', '#e8c27a', '#f4ead6', '#2f6f73', '#d0532f', '#8a5a32', '#5b7fb5', '#e8d8b0'];

export function makeMats() {
  const t = (c: string, o: THREE.MeshToonMaterialParameters = {}) => lookToon({color: c, ...o});
  const glow = (c: string, o: number) => new THREE.MeshBasicMaterial({color: c, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide});
  let skyTex: THREE.Texture | null = null;
  if (typeof document !== 'undefined') { const c = document.createElement('canvas'); c.width = 8; c.height = 256; const g = c.getContext('2d')!; const v = g.createLinearGradient(0, 0, 0, 256);
    [[0, '#4f86d4'], [0.45, '#8dbbea'], [0.78, '#cfe2f3'], [1, '#eef1f2']].forEach(([o, col]: any) => v.addColorStop(o, col)); g.fillStyle = v; g.fillRect(0, 0, 8, 256);
    skyTex = new THREE.CanvasTexture(c); skyTex.colorSpace = THREE.SRGBColorSpace; }
  return {
    snow: t('#c6d4e6'), snowLit: t('#f3f7fc'), rock: t('#46536e'), rockDk: t('#343f58'), cap: t('#f1f6fb'), pine: t('#2f5f55'), pine2: t('#3f7a68'), trunk: t('#6b5240'),
    walls: WALLS.map((c) => t(c)), roof: t('#7a3b22'), roofDk: t('#4a2418'), door: t('#4a2418'), glass: t('#ffd890', {emissive: new THREE.Color('#ffb860'), emissiveIntensity: 0.55}),
    mirror: t('#eaf7ff', {emissive: new THREE.Color('#bfe3ff'), emissiveIntensity: 0.35}), mirrorLit: t('#ffffff', {emissive: new THREE.Color('#fff2c0'), emissiveIntensity: 1.0}),
    steel: t('#8a96a8'), frame: t('#2b3446'), cabin: t('#c8432a'), cream: t('#f4ead6'), dark: t('#241726'), heli: t('#d9a21f'),
    sky: new THREE.MeshBasicMaterial({map: skyTex ?? undefined, color: skyTex ? '#ffffff' : '#9cc4ec', side: THREE.BackSide, fog: false, depthWrite: false}),
    beam: glow('#fff1b8', 0), patch: glow('#fff3c4', 0), patch2: glow('#ffffff', 0), ray: glow('#fff7d0', 0),
  };
}
export type VMats = ReturnType<typeof makeMats>;
export const useValleyMats = () => useMemo(makeMats, []);

type V3 = [number, number, number];
const M: React.FC<{g: THREE.BufferGeometry; m: THREE.Material; p?: V3; s?: V3; r?: V3}> = ({g, m, p = [0, 0, 0], s = [1, 1, 1], r = [0, 0, 0]}) => <mesh geometry={g} material={m} position={p} scale={s} rotation={r} castShadow receiveShadow />;

/** one painted house: wall box, gable roof, door, window grid on its +z face (rotate the group to face the square) */
const House: React.FC<{m: VMats; x: number; z: number; w: number; h: number; d: number; wall: number; ry: number}> = ({m, x, z, w, h, d, wall, ry}) => {
  const cols = Math.max(2, Math.floor(w / 1.7)), rows = h > 5 ? 2 : 1, win: V3[] = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (!(r === 0 && c === Math.floor(cols / 2))) win.push([(c - (cols - 1) / 2) * (w / cols), 1.5 + r * 2.4, d / 2 + 0.02]);
  return (<group position={[x, 0, z]} rotation={[0, ry, 0]}>
    <M g={box} m={m.walls[wall % m.walls.length]} p={[0, h / 2, 0]} s={[w, h, d]} />
    <M g={gable} m={m.roof} p={[0, h, 0]} s={[w / 2 + 0.35, 0.3 * w, d + 0.5]} />
    <M g={box} m={m.door} p={[0, 1.05, d / 2 + 0.02]} s={[1.0, 2.1, 0.06]} />
    {win.map((p, i) => <M key={i} g={plane} m={m.glass} p={p} s={[0.8, 0.9, 1]} />)}
  </group>);
};
type HS = {x: number; z: number; w: number; h: number; d: number; ry: number};
export const HOUSES: HS[] = (() => { const o: HS[] = [], r = R(11), ws = [4.4, 5.2, 4.0, 6.0, 4.6, 5.0, 4.2, 5.4];
  let x = -17; for (let i = 0; i < 7; i++) { const w = ws[i], h = 4.4 + r() * 2.2; o.push({x: x + w / 2, z: -10.5, w, h, d: 5, ry: 0}); x += w + 0.6; }       // back row, fronts at z = -8
  x = -16; for (let i = 0; i < 6; i++) { const w = ws[(i + 2) % 8], h = 4.4 + r() * 2.2; o.push({x: x + w / 2, z: 32.5, w, h, d: 5, ry: Math.PI}); x += w + 1.0; }   // behind the camera, facing the square
  for (let i = 0; i < 3; i++) { const w = 4.6, h = 4.6 + r() * 1.6; o.push({x: -17.5, z: -3 + i * 7, w, h, d: 5, ry: Math.PI / 2}); o.push({x: 17.5, z: -3 + i * 7, w, h, d: 5, ry: -Math.PI / 2}); }
  return o; })();
export const HALL = {x: 0, z: -12.5, w: 9, h: 7.5, d: 6};   // town hall behind the square, front at z = -9.5 (the dot wall is the row's front at z = -8)

const Mountain: React.FC<{m: VMats; x: number; z: number; r: number; h: number; rot?: number}> = ({m, x, z, r, h, rot = 0}) => (<group position={[x, 0, z]} rotation={[0, rot, 0]}>
  <M g={cone6} m={m.rock} p={[0, h / 2, 0]} s={[r, h, r]} /><M g={cone6} m={m.cap} p={[0, h - h * 0.21, 0]} s={[r * 0.43, h * 0.43, r * 0.43]} />
</group>);
const Pine: React.FC<{m: VMats; x: number; z: number; s: number}> = ({m, x, z, s}) => (<group position={[x, 0, z]} scale={s}>
  <M g={cyl} m={m.trunk} p={[0, 0.6, 0]} s={[0.18, 1.2, 0.18]} />
  {[0, 1, 2].map((i) => <M key={i} g={cone8} m={i % 2 ? m.pine2 : m.pine} p={[0, 1.7 + i * 1.05, 0]} s={[1.3 - i * 0.28, 1.7, 1.3 - i * 0.28]} />)}
  <M g={cone8} m={m.cap} p={[0, 3.55, 0]} s={[0.5, 0.7, 0.5]} />
</group>);

/** the town: sky dome, snow ground, houses, hall, mountains around, pines, the cliff the mirrors sit on */
export const Valley: React.FC<{m: VMats}> = ({m}) => {
  const trees = useMemo(() => { const r = R(5), o: {x: number; z: number; s: number}[] = [];
    while (o.length < 70) { const x = (r() - 0.5) * 150, z = -16 - r() * 40; if (Math.abs(x) < 24 && z > -26) continue; o.push({x, z, s: 1.2 + r() * 1.6}); }
    for (let i = 0; i < 14; i++) { const x = (r() > 0.5 ? 1 : -1) * (24 + r() * 24), z = 4 + r() * 22; o.push({x, z, s: 1.2 + r() * 1.2}); } return o; }, []);
  return (<group>
    <mesh geometry={sph} material={m.sky} scale={[380, 380, 380]} />
    <M g={plane} m={m.snow} p={[0, 0, -20]} s={[220, 200, 1]} r={[-Math.PI / 2, 0, 0]} />
    {HOUSES.map((h, i) => <House key={i} m={m} {...h} wall={i * 3 + 1} />)}
    <House m={m} x={HALL.x} z={HALL.z} w={HALL.w} h={HALL.h} d={HALL.d} wall={5} ry={0} />
    {/* north cliff (the mirrors' wall), flanking mountains, back ranges */}
    <M g={box} m={m.rock} p={[0, 31, -64]} s={[150, 62, 22]} /><M g={box} m={m.cap} p={[0, 62.4, -64]} s={[150, 1.2, 22]} /><M g={box} m={m.rockDk} p={[0, 52, -52.6]} s={[26, 1.4, 6]} />
    {[[-70, -30, 34, 62], [70, -30, 36, 58], [-110, 10, 40, 70], [110, 10, 40, 66], [-45, -75, 38, 80], [45, -75, 38, 76], [0, -110, 60, 95], [-120, -60, 50, 85], [120, -60, 50, 90]].map(([x, z, r, h], i) => <Mountain key={i} m={m} x={x} z={z} r={r} h={h} rot={i} />)}
    {trees.map((t, i) => <Pine key={i} m={m} {...t} />)}
  </group>);
};
/** the plateau the people stand on when they haul the mirrors up (a ground-level stage 120 m east of the square) */
export const LEDGE_X = 120;
export const Ledge: React.FC<{m: VMats}> = ({m}) => (<group position={[LEDGE_X, 0, 0]}>
  <M g={plane} m={m.snowLit} p={[0, 0.01, 0]} s={[60, 50, 1]} r={[-Math.PI / 2, 0, 0]} />
  <M g={box} m={m.rock} p={[0, 9, -16]} s={[60, 18, 6]} /><M g={box} m={m.cap} p={[0, 18.2, -16]} s={[60, 0.9, 6]} />
  {[[-34, -22, 14, 30], [30, -26, 16, 34], [-8, -44, 22, 44], [52, -10, 12, 22], [-52, -6, 12, 20]].map(([x, z, r, h], i) => <Mountain key={i} m={m} x={x} z={z} r={r} h={h} rot={i * 2} />)}
  {[[-14, 6], [-11, 9], [15, 7], [19, 4], [-20, 2]].map(([x, z], i) => <Pine key={i} m={m} x={x} z={z} s={1.5 + (i % 3) * 0.3} />)}
</group>);

/** a mirror on a stand. `n` = unit face normal (world), size = panel width; lit adds a bright face. */
export const Mirror: React.FC<{m: VMats; p: V3; n: V3; w: number; lit?: number; post?: number}> = ({m, p, n, w, lit = 0, post = 1}) => {
  const q = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...n).normalize()), [n[0], n[1], n[2]]);
  const h = w * 0.75;
  return (<group position={p}>
    <M g={cyl} m={m.steel} p={[0, -post / 2 - h * 0.1, 0]} s={[w * 0.05, post + h * 0.2, w * 0.05]} />
    <group quaternion={q}>
      <M g={box} m={m.frame} s={[w * 1.06, h * 1.08, w * 0.05]} />
      <M g={plane} m={lit > 0.5 ? m.mirrorLit : m.mirror} p={[0, 0, w * 0.027]} s={[w, h, 1]} />
    </group>
  </group>);
};

const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0);
/** a soft cone of light from `a` to `b` (radius r at the mirror, a little wider at the end), additive */
export const Beam: React.FC<{m: VMats; a: V3; b: V3; r: number; level: number}> = ({m, a, b, r, level}) => {
  if (level <= 0.001) return null;
  _a.set(...a); _b.set(...b); const d = _b.clone().sub(_a), L = d.length(), q = new THREE.Quaternion().setFromUnitVectors(_up, d.normalize());
  const mid = _a.clone().add(_b).multiplyScalar(0.5);
  return <mesh geometry={beamG} material={m.beam} position={mid} quaternion={q} scale={[r, L, r]} renderOrder={2} />;
};
/** the sunlit oval on the square */
export const Patch: React.FC<{m: VMats; p: V3; rx: number; rz: number; level: number}> = ({m, p, rx, rz, level}) => {
  const tgt = useMemo(() => new THREE.Object3D(), []);
  m.patch.opacity = 0.62 * level; m.patch2.opacity = 0.5 * level;
  if (level <= 0.001) return null;
  tgt.position.set(p[0], 0, p[2]);
  return (<group>
    <mesh geometry={disc} material={m.patch} position={[p[0], 0.03, p[2]]} rotation={[-Math.PI / 2, 0, 0]} scale={[rx, rz, 1]} renderOrder={1} />
    <mesh geometry={disc} material={m.patch2} position={[p[0], 0.04, p[2]]} rotation={[-Math.PI / 2, 0, 0]} scale={[rx * 0.62, rz * 0.62, 1]} renderOrder={1} />
    <primitive object={tgt} />
    <spotLight position={[p[0], 16, p[2] + 14]} target={tgt} angle={0.34} penumbra={0.8} intensity={110 * level} color={'#fff0c8'} />
  </group>);
};
/** cable car: two stations, a cable and one red cabin at parameter t (0 bottom .. 1 top) */
export const CABLE_A: V3 = [-24, 6, -12], CABLE_B: V3 = [-44, 46, -50];
export const CableCar: React.FC<{m: VMats; t: number}> = ({m, t}) => {
  const A = new THREE.Vector3(...CABLE_A), B = new THREE.Vector3(...CABLE_B), d = B.clone().sub(A), L = d.length(), q = new THREE.Quaternion().setFromUnitVectors(_up, d.clone().normalize());
  const P = A.clone().add(d.clone().multiplyScalar(t)), mid = A.clone().add(B).multiplyScalar(0.5);
  return (<group>
    <mesh geometry={cyl} material={m.dark} position={mid} quaternion={q} scale={[0.07, L, 0.07]} />
    <M g={box} m={m.walls[0]} p={[A.x, 3, A.z]} s={[5, 6, 4]} /><M g={gable} m={m.roof} p={[A.x, 6, A.z]} s={[3, 1.6, 4.4]} />
    <M g={box} m={m.walls[2]} p={[B.x, B.y - 1, B.z]} s={[5, 4, 4]} /><M g={box} m={m.rockDk} p={[B.x, B.y - 4, B.z]} s={[8, 4, 6]} />
    <group position={P}>
      <M g={cyl} m={m.dark} p={[0, -0.5, 0]} s={[0.06, 1.0, 0.06]} />
      <M g={box} m={m.cabin} p={[0, -2.0, 0]} s={[2.6, 1.8, 1.8]} /><M g={box} m={m.cream} p={[0, -1.4, 0]} s={[2.7, 0.35, 1.9]} />
      {[-0.7, 0.7].map((x, i) => <M key={i} g={plane} m={m.glass} p={[x, -1.95, 0.91]} s={[0.8, 0.7, 1]} />)}
    </group>
  </group>);
};
/** helicopter with a mirror hanging from a cable; spin = rotor angle */
export const Heli: React.FC<{m: VMats; p: V3; spin: number; tilt?: number}> = ({m, p, spin, tilt = 0}) => (<group position={p} rotation={[0, 0, tilt]}>
  <M g={sph} m={m.heli} s={[1.6, 1.0, 1.0]} /><M g={box} m={m.heli} p={[-2.3, 0.2, 0]} s={[2.6, 0.28, 0.28]} /><M g={box} m={m.dark} p={[-3.5, 0.6, 0]} s={[0.12, 1.0, 0.5]} />
  <M g={plane} m={m.glass} p={[0.9, 0.15, 0.51]} s={[0.9, 0.6, 1]} /><M g={cyl} m={m.dark} p={[0, 1.05, 0]} s={[0.1, 0.5, 0.1]} />
  <group position={[0, 1.3, 0]} rotation={[0, spin, 0]}><M g={box} m={m.dark} s={[6.2, 0.05, 0.28]} /><M g={box} m={m.dark} s={[0.28, 0.05, 6.2]} /></group>
  <M g={box} m={m.dark} p={[0, -1.0, 0.5]} s={[2.4, 0.07, 0.07]} /><M g={box} m={m.dark} p={[0, -1.0, -0.5]} s={[2.4, 0.07, 0.07]} />
  <M g={cyl} m={m.dark} p={[0, -2.6, 0]} s={[0.03, 3.2, 0.03]} />
  <Mirror m={m} p={[0, -5.0, 0]} n={[0, 0.2, 1]} w={3.2} post={0.01} />
</group>);
/** hand mirror (disc on a handle) at p facing n */
export const HandMirror: React.FC<{m: VMats; p: V3; n: V3}> = ({m, p, n}) => {
  const q = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...n).normalize()), [n[0], n[1], n[2]]);
  return (<group position={p} quaternion={q}><M g={cyl} m={m.frame} r={[Math.PI / 2, 0, 0]} s={[0.25, 0.04, 0.25]} /><M g={cyl} m={m.mirrorLit} r={[Math.PI / 2, 0, 0]} p={[0, 0, 0.025]} s={[0.21, 0.02, 0.21]} /><M g={box} m={m.trunk} p={[0, -0.34, 0]} s={[0.05, 0.4, 0.04]} /></group>);
};
/** a bright dot of light on a wall (additive disc facing +z) */
export const Dot: React.FC<{m: VMats; p: V3; r: number}> = ({m, p, r}) => { m.ray.opacity = 0.95; return <mesh geometry={disc} material={m.ray} position={p} scale={[r, r, 1]} renderOrder={3} />; };
export const ray = (m: VMats, a: V3, b: V3, level: number) => { m.beam.opacity = 0.16 * level; return <Beam m={m} a={a} b={b} r={0.05} level={level} />; };
