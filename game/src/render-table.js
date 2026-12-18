// The duel table: a lantern-festival night market, three suit lanes, both hands,
// Vesper's face-up intent with an arrow to its lane, and every total in big numerals.

import { LANES, SUITS, relicById } from './cards.js';
import { lanePower } from './duel.js';
import { drawCardBack, drawCardFace, drawRelicIcon, drawSuitShape, roundRect } from './card-art.js';
import { easeOutCubic } from './effects.js';
import {
  W, H, LANE_X, LANE_TOP, LANE_H, endTurnRect, handCardRect, helpRect, intentRect,
  laneCardRect, laneRect, muteRect, rivalBackRect,
} from './layout.js';
import { isMuted } from './sound.js';

const FONT = 'system-ui, sans-serif';

export function drawBackground(ctx, time, dim = 0) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#191233');
  sky.addColorStop(0.55, '#2a1a4e');
  sky.addColorStop(1, '#3d1e4f');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  // Stars and a low moon.
  ctx.fillStyle = 'rgba(255,246,220,0.8)';
  for (let i = 0; i < 90; i++) {
    const sx = (i * 173) % W;
    const sy = (i * 97) % 300;
    ctx.globalAlpha = 0.25 + ((i * 31) % 60) / 100;
    ctx.beginPath(); ctx.arc(sx, sy, i % 5 === 0 ? 2 : 1.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#ffeec2';
  ctx.beginPath(); ctx.arc(1176, 74, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#241647';
  ctx.beginPath(); ctx.arc(1158, 62, 30, 0, Math.PI * 2); ctx.fill();
  // Rooftop silhouettes along the horizon.
  ctx.fillStyle = '#170f30';
  for (let i = 0; i < 9; i++) {
    const rx = i * 152 - 30;
    const rh = 58 + ((i * 47) % 52);
    ctx.fillRect(rx, 196 - rh, 128, rh + 40);
    ctx.beginPath();
    ctx.moveTo(rx - 14, 196 - rh); ctx.lineTo(rx + 64, 158 - rh); ctx.lineTo(rx + 142, 196 - rh);
    ctx.closePath(); ctx.fill();
  }
  drawLanternStrings(ctx, time);
  // The canal-side table itself.
  const felt = ctx.createLinearGradient(0, 176, 0, 606);
  felt.addColorStop(0, '#173d3a');
  felt.addColorStop(1, '#0f2b33');
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  roundRect(ctx, 58, 186, W - 116, 428, 30); ctx.fill();
  ctx.fillStyle = felt;
  roundRect(ctx, 52, 178, W - 104, 428, 30); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = '#c9973f';
  roundRect(ctx, 52, 178, W - 104, 428, 30); ctx.stroke();
  ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255,220,150,0.35)';
  roundRect(ctx, 64, 190, W - 128, 404, 24); ctx.stroke();
  if (dim > 0) {
    ctx.fillStyle = `rgba(10,6,26,${dim})`;
    ctx.fillRect(0, 0, W, H);
  }
}

function drawLanternStrings(ctx, time) {
  const colours = ['#ff7a3c', '#ffc93c', '#ff6fa5', '#35b6e8', '#57c96b'];
  for (const [x0, y0, x1, y1, sag] of [[-20, 26, 470, 6, 56], [830, 2, 1300, 40, 62]]) {
    ctx.strokeStyle = 'rgba(255,230,180,0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + sag, x1, y1);
    ctx.stroke();
    for (let i = 1; i <= 6; i++) {
      const t = i / 7;
      const lx = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * ((x0 + x1) / 2) + t * t * x1;
      const ly = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (Math.max(y0, y1) + sag) + t * t * y1;
      const sway = Math.sin(time * 1.3 + i * 1.7 + x0) * 3;
      const colour = colours[(i + (x0 > 0 ? 2 : 0)) % colours.length];
      const glow = ctx.createRadialGradient(lx + sway, ly + 18, 2, lx + sway, ly + 18, 34);
      glow.addColorStop(0, colour + 'aa');
      glow.addColorStop(1, colour + '00');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(lx + sway, ly + 18, 34, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = colour;
      ctx.beginPath(); ctx.ellipse(lx + sway, ly + 18, 13, 16, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(90,40,0,0.55)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(lx + sway, ly + 18, 6, 16, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#5a3200';
      ctx.fillRect(lx + sway - 6, ly, 12, 4);
      ctx.fillRect(lx + sway - 6, ly + 32, 12, 4);
    }
  }
}

export function drawButton(ctx, rect, label, opts = {}) {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  roundRect(ctx, rect.x + 3, rect.y + 5, rect.w, rect.h, 16); ctx.fill();
  const grad = ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.h);
  if (opts.disabled) { grad.addColorStop(0, '#5a5570'); grad.addColorStop(1, '#403c55'); }
  else if (opts.primary) { grad.addColorStop(0, '#ffb03c'); grad.addColorStop(1, '#f0721d'); }
  else { grad.addColorStop(0, '#4a3a7d'); grad.addColorStop(1, '#33255e'); }
  ctx.fillStyle = grad;
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 16); ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = opts.hover && !opts.disabled ? '#ffffff' : '#ffd98a';
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 16); ctx.stroke();
  ctx.fillStyle = opts.disabled ? '#b9b4cc' : '#ffffff';
  ctx.font = `900 ${opts.fontSize ?? 27}px ${FONT}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1);
  ctx.restore();
}

export function drawHpBar(ctx, x, y, w, hp, maxHp, colour) {
  ctx.fillStyle = 'rgba(8,5,20,0.75)';
  roundRect(ctx, x, y, w, 30, 15); ctx.fill();
  const frac = Math.max(0, Math.min(1, hp / maxHp));
  if (frac > 0) {
    const grad = ctx.createLinearGradient(x, y, x + w, y);
    grad.addColorStop(0, colour);
    grad.addColorStop(1, '#ffd23c');
    ctx.fillStyle = grad;
    roundRect(ctx, x + 3, y + 3, Math.max(24, (w - 6) * frac), 24, 12); ctx.fill();
  }
  ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffe2a8';
  roundRect(ctx, x, y, w, 30, 15); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 21px ${FONT}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 4;
  ctx.fillText(`♥ ${Math.max(0, hp)} / ${maxHp}`, x + w / 2, y + 16);
  ctx.shadowBlur = 0;
}

// Vesper's portrait: violet hair, gold mask, a sly grin. The player's is a lantern hood.
export function drawPortrait(ctx, cx, cy, r, who, hurt = 0) {
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
  const bg = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
  bg.addColorStop(0, who === 'rival' ? '#5b2a86' : '#14586e');
  bg.addColorStop(1, who === 'rival' ? '#2a1247' : '#0b3040');
  ctx.fillStyle = bg;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  if (who === 'rival') {
    ctx.fillStyle = '#8e4fd6';
    ctx.beginPath(); ctx.ellipse(cx, cy - r * 0.18, r * 0.78, r * 0.95, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd9b8';
    ctx.beginPath(); ctx.ellipse(cx, cy + r * 0.08, r * 0.5, r * 0.62, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffc93c';
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.55, cy - r * 0.28);
    ctx.quadraticCurveTo(cx, cy - r * 0.52, cx + r * 0.55, cy - r * 0.28);
    ctx.quadraticCurveTo(cx + r * 0.4, cy + r * 0.08, cx, cy + r * 0.02);
    ctx.quadraticCurveTo(cx - r * 0.4, cy + r * 0.08, cx - r * 0.55, cy - r * 0.28);
    ctx.fill();
    ctx.fillStyle = '#241243';
    ctx.beginPath(); ctx.ellipse(cx - r * 0.24, cy - r * 0.18, r * 0.09, r * 0.055, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + r * 0.24, cy - r * 0.18, r * 0.09, r * 0.055, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#a63d5e'; ctx.lineWidth = r * 0.07; ctx.lineCap = 'round';
    ctx.beginPath();
    if (hurt > 0) ctx.arc(cx, cy + r * 0.52, r * 0.2, Math.PI * 1.15, Math.PI * 1.85);
    else ctx.arc(cx + r * 0.05, cy + r * 0.3, r * 0.24, Math.PI * 0.15, Math.PI * 0.8);
    ctx.stroke();
    ctx.fillStyle = '#ffc93c';
    ctx.beginPath(); ctx.arc(cx - r * 0.72, cy + r * 0.35, r * 0.1, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + r * 0.72, cy + r * 0.35, r * 0.1, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#f0721d';
    ctx.beginPath(); ctx.ellipse(cx, cy + r * 0.05, r * 0.72, r * 0.92, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffe3c2';
    ctx.beginPath(); ctx.ellipse(cx, cy + r * 0.1, r * 0.48, r * 0.58, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#33255e';
    ctx.beginPath(); ctx.arc(cx - r * 0.19, cy, r * 0.07, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + r * 0.19, cy, r * 0.07, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#a65a2e'; ctx.lineWidth = r * 0.07; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(cx, cy + r * 0.22, r * 0.22, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke();
    ctx.fillStyle = '#ffc93c';
    ctx.beginPath(); ctx.ellipse(cx, cy - r * 0.78, r * 0.2, r * 0.24, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  ctx.lineWidth = 4; ctx.strokeStyle = '#ffd98a';
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
}

function drawLane(ctx, state, laneIndex, time) {
  const lane = LANES[laneIndex];
  const suit = SUITS[lane.suit];
  const rect = laneRect(laneIndex);
  const targeted = state.intent.some((intent) => intent.lane === laneIndex);
  const selected = state.selected !== null;
  ctx.save();
  ctx.fillStyle = targeted ? 'rgba(255,90,90,0.14)' : 'rgba(255,255,255,0.055)';
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 20); ctx.fill();
  ctx.lineWidth = targeted || (selected && state.laneCursor === laneIndex) ? 4 : 2;
  ctx.strokeStyle = targeted ? '#ff6b6b' : selected && state.laneCursor === laneIndex ? '#ffffff' : suit.colour + '99';
  if (targeted) ctx.setLineDash([10, 7]);
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 20); ctx.stroke();
  ctx.setLineDash([]);
  // Header: suit shape, lane name, home bonus.
  drawSuitShape(ctx, lane.suit, rect.x + 30, rect.y + 21, 13, suit.colour);
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 21px ${FONT}`;
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(lane.name, rect.x + 52, rect.y + 22);
  ctx.fillStyle = suit.colour;
  ctx.font = `800 15px ${FONT}`;
  ctx.textAlign = 'right';
  ctx.fillText(`${suit.name} +2`, rect.x + rect.w - 14, rect.y + 22);
  // Empty-slot silhouettes so the lane reads as a place cards go.
  const data = state.lanes[laneIndex];
  for (const side of ['rival', 'player']) {
    if (data[side].length === 0) {
      const slot = laneCardRect(laneIndex, side, 0, 1);
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 6]);
      roundRect(ctx, slot.x, slot.y, slot.w, slot.h, 10); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.font = `700 14px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText(side === 'rival' ? 'VESPER' : 'YOU', slot.x + slot.w / 2, slot.y + slot.h / 2);
    }
    data[side].forEach((card, i) => {
      const r = laneCardRect(laneIndex, side, i, data[side].length);
      const bob = Math.sin(time * 2 + card.uid) * 1.5;
      drawCardFace(ctx, card, r.x, r.y + bob, r.w, r.h);
    });
  }
  // Lane totals: hers top-right, yours bottom-right, winner glowing.
  const mine = lanePower(state, laneIndex, 'player');
  const hers = lanePower(state, laneIndex, 'rival');
  drawTotalBadge(ctx, rect.x + rect.w - 34, rect.y + 66, hers, hers > mine, '#ff6b6b');
  drawTotalBadge(ctx, rect.x + rect.w - 34, rect.y + rect.h - 40, mine, mine > hers, '#57c96b');
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.font = `800 13px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('VS', LANE_X[laneIndex], rect.y + 176);
  ctx.restore();
}

function drawTotalBadge(ctx, cx, cy, value, winning, colour) {
  ctx.save();
  if (winning && value > 0) {
    ctx.fillStyle = colour + '55';
    ctx.beginPath(); ctx.arc(cx, cy, 31, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = value === 0 ? '#3d3a55' : colour;
  ctx.beginPath(); ctx.arc(cx, cy, 25, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 27px ${FONT}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(value), cx, cy + 1);
  ctx.restore();
}

function drawIntent(ctx, state, time) {
  if (!state.intent.length) return;
  ctx.save();
  ctx.fillStyle = '#ff8f8f';
  ctx.font = `900 19px ${FONT}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const first = intentRect(0, state.intent.length);
  const last = intentRect(state.intent.length - 1, state.intent.length);
  ctx.fillText('⚠ VESPER WILL PLAY', (first.x + last.x + last.w) / 2, 16);
  state.intent.forEach((intent, i) => {
    const r = intentRect(i, state.intent.length);
    const pulse = 0.5 + Math.sin(time * 4) * 0.5;
    ctx.fillStyle = `rgba(255,80,80,${0.16 + pulse * 0.16})`;
    roundRect(ctx, r.x - 7, r.y - 7, r.w + 14, r.h + 14, 16); ctx.fill();
    drawCardFace(ctx, intent.card, r.x, r.y, r.w, r.h, { glow: true });
    // Dashed arrow from the intent card down into its target lane.
    const laneCx = LANE_X[intent.lane];
    ctx.strokeStyle = '#ff6b6b';
    ctx.lineWidth = 4;
    ctx.setLineDash([9, 7]);
    ctx.beginPath();
    ctx.moveTo(r.x + r.w / 2, r.y + r.h + 10);
    ctx.quadraticCurveTo(r.x + r.w / 2, LANE_TOP - 16, laneCx, LANE_TOP - 12);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#ff6b6b';
    ctx.beginPath();
    ctx.moveTo(laneCx, LANE_TOP + 2);
    ctx.lineTo(laneCx - 11, LANE_TOP - 16);
    ctx.lineTo(laneCx + 11, LANE_TOP - 16);
    ctx.closePath(); ctx.fill();
    // No lane label here: the arrow, the dashed lane and the centre message
    // already name the target lane (a label collided with the lane header).
  });
  ctx.restore();
}

function drawHud(ctx, state) {
  ctx.save();
  // Rival identity, top-left.
  drawPortrait(ctx, 88, 92, 52, 'rival', state.rival.hp < state.rival.maxHp * 0.35 ? 1 : 0);
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 27px ${FONT}`;
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(state.rival.name, 156, 58);
  drawHpBar(ctx, 156, 80, 300, state.rival.hp, state.rival.maxHp, '#e84a6f');
  if (state.rival.shield > 0) {
    ctx.fillStyle = '#9fd8ff';
    ctx.font = `900 20px ${FONT}`;
    ctx.fillText(`🛡 ${state.rival.shield}`, 466, 96);
  }
  ctx.fillStyle = '#ffd98a';
  ctx.font = `800 18px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText(`ROUND ${state.round}${state.endless ? ' ∞' : ' / 3'} · TURN ${state.turn} · ● ${state.coins} coins`, 156, 134);
  // Rival hand backs, top centre, with a label.
  const backs = Math.max(0, state.rival.hand.length - state.intent.length);
  for (let i = 0; i < backs; i++) {
    const r = rivalBackRect(i, Math.max(backs, 1));
    drawCardBack(ctx, r.x, r.y, r.w, r.h);
  }
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = `800 15px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText("VESPER'S HAND", 640, 30);
  drawIntent(ctx, state, performance.now() / 1000);

  // Player panel in the message band, bottom-left of the table.
  drawPortrait(ctx, 92, 556, 32, 'player');
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 19px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText('YOU', 134, 530);
  drawHpBar(ctx, 134, 542, 178, state.player.hp, state.player.maxHp, '#57c96b');
  if (state.player.shield > 0) {
    ctx.fillStyle = '#9fd8ff';
    ctx.font = `900 19px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText(`🛡${state.player.shield}`, 320, 558);
  }
  // Energy orbs.
  for (let i = 0; i < Math.max(state.player.maxEnergy, state.player.energy); i++) {
    const cx = 144 + i * 29;
    const lit = i < state.player.energy;
    ctx.fillStyle = lit ? '#ffd23c' : 'rgba(255,255,255,0.16)';
    ctx.beginPath(); ctx.arc(cx, 594, 12, 0, Math.PI * 2); ctx.fill();
    if (lit) {
      ctx.fillStyle = '#7a5200';
      ctx.font = `900 14px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('⚡', cx, 595);
    }
  }
  // Energy, labelled with the numbers as well as the orbs.
  ctx.fillStyle = '#ffd23c';
  ctx.font = `900 16px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText(`⚡ ${state.player.energy} / ${state.player.maxEnergy} energy`, 66, 620);
  // Relics carried into this round: icons plus their names, always labelled.
  state.relics.forEach((id, i) => {
    const relic = relicById(id);
    const cx = 92 + i * 44;
    ctx.fillStyle = 'rgba(255,201,60,0.16)';
    ctx.beginPath(); ctx.arc(cx, 648, 19, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = '#ffc93c'; ctx.stroke();
    drawRelicIcon(ctx, relic.icon, cx, 648, 12, '#ffc93c');
  });
  ctx.fillStyle = 'rgba(255,217,138,0.9)';
  ctx.font = `800 13px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText(state.relics.length ? 'RELICS' : 'RELICS — none yet', 66, 680);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = `600 13px ${FONT}`;
  state.relics.slice(0, 3).forEach((id, i) => {
    ctx.fillText(`· ${relicById(id).name}`, 66, 700 + i * 18);
  });
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.font = `700 15px ${FONT}`;
  ctx.fillText(`Deck ${state.player.deck.length} · Discard ${state.player.discard.length}`, 66, 762);

  // Message + combo banner, centre of the band.
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  let msgSize = 21;
  ctx.font = `700 ${msgSize}px ${FONT}`;
  while (msgSize > 14 && ctx.measureText(state.message).width > 600) {
    msgSize -= 1;
    ctx.font = `700 ${msgSize}px ${FONT}`;
  }
  ctx.fillText(state.message, 700, 538);
  if (state.comboText) {
    ctx.fillStyle = '#ffd23c';
    let comboSize = 24;
    ctx.font = `900 ${comboSize}px ${FONT}`;
    while (comboSize > 15 && ctx.measureText(`★ ${state.comboText} ★`).width > 600) {
      comboSize -= 1;
      ctx.font = `900 ${comboSize}px ${FONT}`;
    }
    ctx.fillText(`★ ${state.comboText} ★`, 700, 574);
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.font = `600 16px ${FONT}`;
    ctx.fillText('Click a card, then a lane · Keys 1-8 + Q/W/E · Space = end turn · H = help', 700, 574);
  }
  drawButton(ctx, endTurnRect(), state.busy ? '…' : 'END TURN ▸', {
    primary: true, disabled: state.busy, hover: state.hover === 'end',
  });
  drawButton(ctx, helpRect(), '?', { fontSize: 22, hover: state.hover === 'help' });
  drawButton(ctx, muteRect(), isMuted() ? '✕♪' : '♪', { fontSize: 22, hover: state.hover === 'mute' });
  ctx.restore();
}

function drawHand(ctx, state, time) {
  const hand = state.player.hand;
  hand.forEach((card, i) => {
    const r = handCardRect(i, hand.length);
    const affordable = card.def.cost <= state.player.energy && !state.busy;
    const isSelected = state.selected === i;
    const isHover = state.hover === `hand-${i}`;
    const lift = isSelected ? 22 : isHover && affordable ? 12 : 0;
    const tilt = (i - (hand.length - 1) / 2) * 0.028;
    ctx.save();
    ctx.translate(r.x + r.w / 2, r.y + r.h);
    ctx.rotate(tilt);
    ctx.translate(-r.w / 2, -r.h - lift);
    if (isSelected) {
      ctx.fillStyle = 'rgba(255,210,60,0.4)';
      roundRect(ctx, -8, -8, r.w + 16, r.h + 16, 18); ctx.fill();
    }
    drawCardFace(ctx, card, 0, 0, r.w, r.h, { dim: !affordable, glow: isSelected });
    ctx.restore();
  });
}

export function drawEffects(ctx, fx) {
  ctx.save();
  for (const spark of fx.sparks) {
    ctx.globalAlpha = Math.max(0, 1 - spark.life / spark.ttl);
    ctx.fillStyle = spark.colour;
    if (spark.confetti) {
      ctx.save();
      ctx.translate(spark.x, spark.y);
      ctx.rotate(spark.life * 3 + spark.x);
      ctx.fillRect(-spark.size / 2, -spark.size / 4, spark.size, spark.size / 2);
      ctx.restore();
    } else {
      ctx.beginPath(); ctx.arc(spark.x, spark.y, spark.size, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  for (const ghost of fx.ghosts) {
    const t = easeOutCubic(Math.min(1, ghost.t / ghost.dur));
    const x = ghost.from.x + (ghost.to.x - ghost.from.x) * t;
    const y = ghost.from.y + (ghost.to.y - ghost.from.y) * t - Math.sin(t * Math.PI) * 46;
    const w = ghost.from.w + (ghost.to.w - ghost.from.w) * t;
    const h = ghost.from.h + (ghost.to.h - ghost.from.h) * t;
    const flip = Math.abs(Math.cos(t * Math.PI));
    ctx.save();
    ctx.translate(x + w / 2, y);
    ctx.scale(Math.max(0.08, flip), 1);
    ctx.translate(-w / 2, 0);
    if (t < 0.5 && !ghost.faceUp) drawCardBack(ctx, 0, 0, w, h);
    else drawCardFace(ctx, ghost.card, 0, 0, w, h);
    ctx.restore();
  }
  for (const num of fx.numbers) {
    const t = num.t / num.dur;
    ctx.globalAlpha = t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3;
    ctx.fillStyle = num.colour;
    ctx.font = `900 ${num.big ? 54 : 38}px ${FONT}`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 6;
    ctx.fillText(num.text, num.x, num.y - t * 64);
    ctx.shadowBlur = 0;
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

export function drawTable(ctx, state, fx, time) {
  ctx.save();
  if (fx.shake > 0) {
    ctx.translate((Math.random() - 0.5) * fx.shake, (Math.random() - 0.5) * fx.shake);
  }
  drawBackground(ctx, time);
  for (let lane = 0; lane < 3; lane++) drawLane(ctx, state, lane, time);
  drawHud(ctx, state);
  drawHand(ctx, state, time);
  drawEffects(ctx, fx);
  if (fx.flash > 0) {
    ctx.fillStyle = `rgba(255,240,200,${fx.flash * 0.35})`;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
}
