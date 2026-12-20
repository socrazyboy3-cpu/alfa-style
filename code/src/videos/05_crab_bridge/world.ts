// Crab Bridge layout (metres): rainforest at -z, road along x at z=0, sand + ocean at +z.
// The crab bridge crosses the road along z at x=0; a tunnel entrance sits at x=4.6.
export const ROAD_Z = 1.7;            // road half-width
export const BRIDGE_X = 0;
export const DECK_Y = 3.3;            // visual deck height (real bridge is 5 m; scaled to frame with people)
export const RAMP_Z = 5.2;            // ramp foot distance from road centre
export const TUNNEL_X = 4.6;
/** height of the bridge walking surface at distance z from road centre */
export const bridgeY = (z: number) => {
  const a = Math.abs(z);
  if (a <= ROAD_Z) return DECK_Y;
  if (a >= RAMP_Z) return 0;
  const t = (RAMP_Z - a) / (RAMP_Z - ROAD_Z);
  return DECK_Y * (t * t * (3 - 2 * t));
};
