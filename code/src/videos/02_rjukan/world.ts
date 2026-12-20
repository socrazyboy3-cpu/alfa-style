// Shared story constants: where the mirrors, the sun patch and the people's zones are (metres).
import type {V3} from '../../engine/core/clock';
import {LEDGE_X} from '../../engine/kits/valley/valley';
export const PATCH: V3 = [0, 0, 3];
export const SUN = (step = 0): V3 => { const x = 0.18 + 0.07 * step, y = 0.38, z = 0.9, l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; };
/** mirror unit normal = bisector of (to the sun) and (to the target) */
export function normalFor(p: V3, target: V3, step = 0): V3 {
  const s = SUN(step), t: V3 = [target[0] - p[0], target[1] - p[1], target[2] - p[2]], l = Math.hypot(...t), u: V3 = [t[0] / l, t[1] / l, t[2] / l];
  const n: V3 = [s[0] + u[0], s[1] + u[1], s[2] + u[2]], k = Math.hypot(...n); return [n[0] / k, n[1] / k, n[2] / k];
}
export const CLIFF_W = 7;
export const CLIFF_M: V3[] = [[-9, 54.7, -49.5], [0, 54.7, -49.5], [9, 54.7, -49.5]];
export const LEDGE_M: V3[] = [[LEDGE_X - 4, 2.0, -1.5], [LEDGE_X, 2.0, -1.5], [LEDGE_X + 4, 2.0, -1.5]];
export const LEDGE_W = 3.2;
export const OLD_M: V3 = [2.4, 1.0, 3.2];
export const DOT_Z = -7.96;          // front wall of the back row of houses
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
