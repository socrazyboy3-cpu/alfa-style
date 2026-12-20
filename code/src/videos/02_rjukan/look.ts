// Rjukan look: shaded blue-grey valley by day; the founder's flashback is golden. No street lamps / shafts (the square is not the downtown street).
import type {Tod} from '../../engine/look/look';
export const TOD: [number, Tod][] = [[0, 'day'], [9.71, 'golden'], [16.5, 'day']];
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number], lampPt: [0, 2.25, 0] as [number, number, number], cool: [0, 2.2, 0] as [number, number, number], warm: [0, 2.7, 0] as [number, number, number]};
export const MOOD = (_f: number) => 0;
export const FX_LAMPS: [number, number, number][] = [];
export const FX_SHAFTS: number[][] = [];
