// Solids for the checkers: houses and the hall (x0 x1 y0 y1 z0 z1 name). Mountains/cliff are far from every camera; the cliff wall is listed so no camera ends inside it.
import {HOUSES, HALL} from '../../engine/kits/valley/valley';
type Box = [number, number, number, number, number, number, string];
const hb = (h: {x: number; z: number; w: number; h: number; d: number; ry: number}, i: number): Box => { const sw = Math.abs(Math.sin(h.ry)) > 0.5, hx = (sw ? h.d : h.w) / 2, hz = (sw ? h.w : h.d) / 2; return [h.x - hx, h.x + hx, 0, h.h + 1.5, h.z - hz, h.z + hz, 'house ' + i]; };
export const SOLIDS: Box[] = [...HOUSES.map(hb), [-HALL.w / 2, HALL.w / 2, 0, HALL.h + 2.5, HALL.z - HALL.d / 2, HALL.z + HALL.d / 2, 'hall'], [-75, 75, 0, 63, -75, -53, 'cliff']];
export const LOGIC_SOLIDS: Box[] = SOLIDS.filter((b) => b[6] !== 'cliff');
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
