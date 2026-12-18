// Fixed 1280x800 table geometry, shared by the renderers and by mouse hit-testing,
// so what the player sees is exactly what they can click.

export const W = 1280;
export const H = 800;

export const LANE_X = [322, 640, 958];
export const LANE_W = 296;
export const LANE_TOP = 188;
export const LANE_H = 326;

export const laneRect = (i) => ({ x: LANE_X[i] - LANE_W / 2, y: LANE_TOP, w: LANE_W, h: LANE_H });

// Cards played into a lane: rival row on top, player row below, centred as a group.
export function laneCardRect(lane, side, index, count) {
  const w = 94; const h = 128;
  const gap = count > 2 ? 72 : 102;
  const startX = LANE_X[lane] - ((count - 1) * gap) / 2 - w / 2;
  return { x: startX + index * gap, y: side === 'rival' ? LANE_TOP + 38 : LANE_TOP + 188, w, h };
}

// The player's fanned hand along the bottom edge.
export function handCardRect(index, count) {
  const w = 150; const h = 198;
  const spread = Math.min(146, count > 1 ? 730 / (count - 1) : 0);
  const startX = W / 2 - ((count - 1) * spread) / 2 - w / 2;
  const lift = Math.abs(index - (count - 1) / 2) * 4;
  return { x: startX + index * spread, y: H - h - 18 + lift, w, h };
}

export const rivalBackRect = (index, count) => {
  const w = 76; const h = 104;
  const spread = 62;
  const startX = 640 - ((count - 1) * spread) / 2 - w / 2;
  return { x: startX + index * spread, y: 44, w, h };
};

export const intentRect = (index, count) => {
  const w = 118; const h = 160;
  return { x: 1078 + index * (w + 14) - (count - 1) * 66, y: 30, w, h };
};

export const endTurnRect = () => ({ x: 1052, y: 522, w: 196, h: 64 });
export const muteRect = () => ({ x: 1212, y: 744, w: 52, h: 40 });
export const helpRect = () => ({ x: 1152, y: 744, w: 52, h: 40 });

export const startButtonRect = () => ({ x: W / 2 - 170, y: 588, w: 340, h: 76 });
export const againButtonRect = () => ({ x: W / 2 - 170, y: 612, w: 340, h: 72 });
export const endlessButtonRect = () => ({ x: W / 2 - 170, y: 696, w: 340, h: 56 });

export const shopOfferRect = (index) => ({ x: 196 + index * 312, y: 238, w: 264, h: 330 });
export const shopHealRect = () => ({ x: 330, y: 612, w: 280, h: 62 });
export const shopContinueRect = () => ({ x: 670, y: 612, w: 280, h: 62 });

export const inside = (rect, x, y) => x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
