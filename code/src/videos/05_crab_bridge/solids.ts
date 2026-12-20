// Solids for the checkers. Camera SOLIDS: only the back tree line (thin pillars/cars/tunnel
// frames are not camera-occluders at subject-centre raycast scale, but people must not stand in them).
type Box = [number, number, number, number, number, number, string];
const FURNITURE: Box[] = [
  [-0.97, -0.63, 0, 3.2, -2.27, -1.93, 'pillar'], [0.63, 0.97, 0, 3.2, -2.27, -1.93, 'pillar'],
  [-0.97, -0.63, 0, 3.2, 1.93, 2.27, 'pillar'], [0.63, 0.97, 0, 3.2, 1.93, 2.27, 'pillar'],
  [3.55, 5.65, 0, 1.45, -2.3, -1.8, 'tunnel'], [3.55, 5.65, 0, 1.45, 1.8, 2.3, 'tunnel'],
  [-6.3, -2.9, 0, 1.3, -1.65, -0.05, 'car'], [4.7, 8.1, 0, 1.3, 0.05, 1.65, 'car'],
];
export const SOLIDS: Box[] = [[-24, 24, 0, 6, -14, -11.5, 'forest']];
export const LOGIC_SOLIDS: Box[] = FURNITURE;
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
