// Title, draft shop, win and loss screens, plus help and pause overlays.
// Each screen shows real game state: your deck, coins, relics and run statistics.

import { CARDS, SUITS, cardById, relicById } from './cards.js';
import { drawCardFace, drawRelicIcon, drawSuitShape, roundRect } from './card-art.js';
import { drawBackground, drawButton, drawEffects, drawHpBar, drawPortrait } from './render-table.js';
import {
  W, H, againButtonRect, endlessButtonRect, shopContinueRect, shopHealRect,
  shopOfferRect, startButtonRect,
} from './layout.js';

const FONT = 'system-ui, sans-serif';

function bigTitle(ctx, text, y, size, colour = '#ffd23c') {
  ctx.save();
  ctx.font = `900 ${size}px ${FONT}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(255,122,60,0.75)';
  ctx.shadowBlur = 34;
  ctx.fillStyle = colour;
  ctx.fillText(text, W / 2, y);
  ctx.shadowBlur = 0;
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(90,40,0,0.8)';
  ctx.strokeText(text, W / 2, y);
  ctx.restore();
}

export function drawTitle(ctx, state, fx, time) {
  drawBackground(ctx, time, 0.18);
  ctx.save();
  // A fanned showcase of real cards behind the title.
  const showcase = ['phoenix-lantern', 'moon-whale', 'old-willow', 'crown-lantern', 'ember-kite']
    .map((id) => cardById(id));
  showcase.forEach((def, i) => {
    const angle = (i - 2) * 0.16;
    const x = W / 2 + (i - 2) * 168;
    const bob = Math.sin(time * 1.6 + i * 1.3) * 7;
    ctx.save();
    ctx.translate(x, 468 + bob);
    ctx.rotate(angle);
    drawCardFace(ctx, def, -82, -112, 164, 224);
    ctx.restore();
  });
  // Portraits sit clear of the fanned showcase cards and their labels.
  drawPortrait(ctx, 126, 298, 68, 'rival');
  ctx.fillStyle = '#ffffff';
  ctx.font = `800 19px ${FONT}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('VESPER', 126, 388);
  ctx.font = `600 16px ${FONT}`;
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fillText('the Dusk Dealer', 126, 412);
  drawPortrait(ctx, W - 126, 298, 68, 'player');
  ctx.fillStyle = '#ffffff';
  ctx.font = `800 19px ${FONT}`;
  ctx.fillText('YOU', W - 126, 388);
  ctx.font = `600 16px ${FONT}`;
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fillText('lantern keeper', W - 126, 412);

  bigTitle(ctx, 'LANTERNFALL', 128, 96);
  ctx.fillStyle = '#ffe9bd';
  ctx.font = `700 27px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('A three-lane card duel under the festival lanterns', W / 2, 196);
  // The four suits, colour and shape.
  Object.values(SUITS).forEach((suit, i) => {
    const cx = W / 2 + (i - 1.5) * 168;
    drawSuitShape(ctx, suit.id, cx - 44, 244, 17, suit.colour);
    ctx.fillStyle = '#ffffff';
    ctx.font = `900 24px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText(suit.name.toUpperCase(), cx - 16, 246);
  });
  ctx.fillStyle = 'rgba(16,10,36,0.78)';
  roundRect(ctx, W / 2 - 430, 462, 860, 116, 18); ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,217,138,0.6)';
  roundRect(ctx, W / 2 - 430, 462, 860, 116, 18); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = `600 20px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('Spend ⚡ to play cards. Higher lane total deals the difference. Home suit +2.', W / 2, 490);
  ctx.fillText('Vesper plays face-up: read her intent, counter the lane, win the difference.', W / 2, 520);
  ctx.fillText('Pair · Flush · Straight combos strike direct. Draft cards & relics between rounds.', W / 2, 550);
  drawButton(ctx, startButtonRect(), '▶  START THE DUEL', { primary: true, hover: state.hover === 'start', fontSize: 31 });
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.font = `600 17px ${FONT}`;
  ctx.fillText('Mouse or keyboard · 1-8 select · Q/W/E play to lane · Space end turn · H help · M mute', W / 2, 706);
  ctx.fillText('Win 3 rounds to claim the Crown Lantern. Your HP, deck and relics carry over.', W / 2, 736);
  drawEffects(ctx, fx);
  ctx.restore();
}

export function drawShop(ctx, state, fx, time) {
  drawBackground(ctx, time, 0.3);
  ctx.save();
  bigTitle(ctx, 'THE LANTERN MARKET', 86, 58);
  ctx.fillStyle = '#ffe9bd';
  ctx.font = `700 24px ${FONT}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(`Round ${state.round} won! Draft for round ${state.round + 1} — everything carries over.`, W / 2, 140);
  ctx.fillStyle = '#ffd23c';
  ctx.font = `900 28px ${FONT}`;
  ctx.fillText(`● ${state.coins} coins`, W / 2, 184);
  drawHpBar(ctx, 92, 158, 230, state.player.hp, state.player.maxHp, '#57c96b');
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = `700 17px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText(`Deck: ${state.masterDeck.length} cards`, 92, 212);
  state.relics.forEach((id, i) => {
    const relic = relicById(id);
    ctx.fillStyle = 'rgba(255,201,60,0.16)';
    ctx.beginPath(); ctx.arc(112 + i * 46, 246, 20, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = '#ffc93c'; ctx.stroke();
    drawRelicIcon(ctx, relic.icon, 112 + i * 46, 246, 13, '#ffc93c');
  });

  state.offers.forEach((offer, i) => {
    const r = shopOfferRect(i);
    const afford = state.coins >= offer.price && !offer.bought;
    ctx.fillStyle = offer.bought ? 'rgba(30,60,40,0.85)' : 'rgba(16,10,36,0.85)';
    roundRect(ctx, r.x, r.y, r.w, r.h, 20); ctx.fill();
    ctx.lineWidth = state.hover === `offer-${i}` && afford ? 4 : 2.5;
    ctx.strokeStyle = offer.bought ? '#57c96b' : afford ? '#ffd98a' : 'rgba(255,255,255,0.3)';
    roundRect(ctx, r.x, r.y, r.w, r.h, 20); ctx.stroke();
    if (offer.kind === 'card') {
      drawCardFace(ctx, cardById(offer.id), r.x + 52, r.y + 24, 160, 212, { dim: offer.bought });
      ctx.fillStyle = '#ffffff';
      ctx.font = `700 17px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('Add to your deck', r.x + r.w / 2, r.y + 258);
    } else if (offer.kind === 'relic') {
      const relic = relicById(offer.id);
      ctx.fillStyle = 'rgba(255,201,60,0.18)';
      ctx.beginPath(); ctx.arc(r.x + r.w / 2, r.y + 104, 62, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = '#ffc93c'; ctx.stroke();
      drawRelicIcon(ctx, relic.icon, r.x + r.w / 2, r.y + 104, 40, '#ffc93c');
      ctx.fillStyle = '#ffffff';
      ctx.font = `900 26px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText(relic.name, r.x + r.w / 2, r.y + 204);
      ctx.font = `600 18px ${FONT}`;
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      wrapCentred(ctx, relic.text, r.x + r.w / 2, r.y + 238, r.w - 36, 24);
    } else {
      ctx.font = `900 74px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#57c96b';
      ctx.fillText('♥', r.x + r.w / 2, r.y + 116);
      ctx.fillStyle = '#ffffff';
      ctx.font = `900 26px ${FONT}`;
      ctx.fillText('Rest & Mend', r.x + r.w / 2, r.y + 204);
      ctx.font = `600 18px ${FONT}`;
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.fillText('Heal 8 HP now.', r.x + r.w / 2, r.y + 238);
    }
    if (offer.bought) {
      ctx.fillStyle = '#57c96b';
      ctx.font = `900 27px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('✓ YOURS', r.x + r.w / 2, r.y + r.h - 32);
    } else {
      drawButton(ctx, { x: r.x + 42, y: r.y + r.h - 62, w: r.w - 84, h: 48 },
        `BUY · ● ${offer.price}`, { primary: afford, disabled: !afford, fontSize: 22, hover: state.hover === `offer-${i}` });
    }
  });

  drawButton(ctx, shopHealRect(), 'REST · HEAL 6 · ● 4', {
    disabled: state.coins < 4 || state.player.hp >= state.player.maxHp,
    hover: state.hover === 'heal', fontSize: 22,
  });
  drawButton(ctx, shopContinueRect(), `NEXT DUEL ▸`, { primary: true, hover: state.hover === 'continue', fontSize: 25 });
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.font = `600 16px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('Keys 1-3 buy · Enter = next duel', W / 2, 712);
  drawEffects(ctx, fx);
  ctx.restore();
}

function wrapCentred(ctx, text, cx, y, maxWidth, lineHeight) {
  ctx.textAlign = 'center';
  const words = text.split(' ');
  let line = '';
  let row = 0;
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      ctx.fillText(line, cx, y + row * lineHeight);
      row += 1;
      line = word;
    } else line = trial;
  }
  if (line) ctx.fillText(line, cx, y + row * lineHeight);
}

function statLine(ctx, label, value, y) {
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = `700 21px ${FONT}`;
  ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
  ctx.fillText(label, W / 2 - 24, y);
  ctx.fillStyle = '#ffd23c';
  ctx.font = `900 25px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText(String(value), W / 2 + 24, y);
}

export function drawWin(ctx, state, fx, time) {
  drawBackground(ctx, time, 0.12);
  ctx.save();
  // The Crown Lantern, huge and glowing, above the champion.
  const cx = W / 2; const cy = 290 + Math.sin(time * 1.8) * 6;
  const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 210);
  glow.addColorStop(0, 'rgba(255,201,60,0.55)');
  glow.addColorStop(1, 'rgba(255,201,60,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(cx, cy, 210, 0, Math.PI * 2); ctx.fill();
  drawCardFace(ctx, cardById('crown-lantern'), cx - 96, cy - 128, 192, 256);
  drawPortrait(ctx, cx - 252, 300, 66, 'player');
  drawPortrait(ctx, cx + 252, 300, 66, 'rival', 1);
  ctx.fillStyle = '#ffffff';
  ctx.font = `800 18px ${FONT}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('CHAMPION', cx - 252, 388);
  ctx.fillText('VESPER BOWS', cx + 252, 388);
  bigTitle(ctx, '★ YOU WIN THE FESTIVAL ★', 96, 62);
  ctx.fillStyle = '#ffe9bd';
  ctx.font = `italic 700 24px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('“Three rounds, and not one lantern of yours went dark. The crown is yours.” — Vesper', W / 2, 152);
  ctx.fillStyle = 'rgba(16,10,36,0.8)';
  roundRect(ctx, W / 2 - 300, 428, 600, 176, 18); ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,217,138,0.6)';
  roundRect(ctx, W / 2 - 300, 428, 600, 176, 18); ctx.stroke();
  statLine(ctx, 'Rounds won', `${state.stats.roundsWon} / 3`, 460);
  statLine(ctx, 'Damage dealt', state.stats.damageDealt, 496);
  statLine(ctx, 'Combos landed', state.stats.combos, 532);
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.font = `700 15px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(`Final HP ♥ ${Math.max(0, state.player.hp)} · Deck ${state.masterDeck.length} cards · Relics ${state.relics.length} · ● ${state.coins}`, W / 2, 576);
  drawButton(ctx, againButtonRect(), '↻  PLAY AGAIN', { primary: true, hover: state.hover === 'again', fontSize: 29 });
  drawButton(ctx, endlessButtonRect(), '∞  ENDLESS FESTIVAL', { hover: state.hover === 'endless', fontSize: 23 });
  drawEffects(ctx, fx);
  ctx.restore();
}

export function drawLoss(ctx, state, fx, time) {
  drawBackground(ctx, time, 0.55);
  ctx.save();
  drawPortrait(ctx, W / 2, 268, 92, 'rival');
  bigTitle(ctx, 'YOUR LANTERNS FALL', 104, 64, '#c9a2ff');
  ctx.fillStyle = '#e8ddff';
  ctx.font = `italic 700 24px ${FONT}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('“Read my intent, little keeper. I always tell you where the blow lands.” — Vesper', W / 2, 162);
  // The player's best cards, dimmed, as a reminder of the run.
  const shown = state.masterDeck.slice(-4).map((id) => cardById(id));
  shown.forEach((def, i) => {
    ctx.save();
    ctx.translate(W / 2 + (i - 1.5) * 168, 434);
    ctx.rotate((i - 1.5) * 0.07);
    drawCardFace(ctx, def, -72, -98, 144, 196, { dim: true });
    ctx.restore();
  });
  ctx.fillStyle = 'rgba(16,10,36,0.85)';
  roundRect(ctx, W / 2 - 300, 540, 600, 64, 14); ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,217,138,0.6)';
  roundRect(ctx, W / 2 - 300, 540, 600, 64, 14); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  const lossLine = `Fell in round ${state.round} · Damage dealt ${state.stats.damageDealt} · Combos ${state.stats.combos} · Cards played ${state.stats.cardsPlayed}`;
  let lossSize = 20;
  ctx.font = `700 ${lossSize}px ${FONT}`;
  while (lossSize > 13 && ctx.measureText(lossLine).width > 560) {
    lossSize -= 1;
    ctx.font = `700 ${lossSize}px ${FONT}`;
  }
  ctx.fillText(lossLine, W / 2, 562);
  const pips = '●'.repeat(Math.min(3, state.stats.roundsWon))
    + '○'.repeat(Math.max(0, 3 - state.stats.roundsWon));
  ctx.fillStyle = '#ffd98a';
  ctx.font = `800 17px ${FONT}`;
  ctx.fillText(`Round progress ${pips}  ${state.stats.roundsWon} / 3 rounds won`, W / 2, 590);
  drawButton(ctx, againButtonRect(), '↻  TRY AGAIN', { primary: true, hover: state.hover === 'again', fontSize: 29 });
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.font = `600 16px ${FONT}`;
  ctx.fillText('Tip: a home-lane card gains +2. A flush or straight strikes for 5 through shield.', W / 2, 716);
  drawEffects(ctx, fx);
  ctx.restore();
}

export function drawHelp(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(8,5,22,0.82)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#221747';
  roundRect(ctx, W / 2 - 470, 92, 940, 616, 24); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#ffd98a';
  roundRect(ctx, W / 2 - 470, 92, 940, 616, 24); ctx.stroke();
  bigTitle(ctx, 'HOW TO PLAY', 152, 48);
  const lines = [
    ['READ HER INTENT', 'Vesper commits face-up, with an arrow to her lane. Counter it, weaken it, or race the other lanes.'],
    ['PLAY CARDS', 'Click a card then a lane (or drag). Keys 1-8 select, Q / W / E play left / mid / right. ⚡ is energy.'],
    ['HOME LANES +2', 'Ember ▲, Tide ● and Star ★ cards gain +2 power in their own lane. Leaf ◆ is wild — strong anywhere.'],
    ['WIN THE DIFFERENCE', 'End turn (Space): Vesper plays her intent, each lane\'s stronger side deals the difference. Shield absorbs it; a Pierce card\'s own power ignores shield.'],
    ['COMBOS STRIKE DIRECT', 'Cards played in one turn: PAIR (equal power) 3 dmg · FLUSH (3 of a suit) 5 dmg + energy · STRAIGHT (3 in a run) 5 dmg. They stack, +2 per extra combo!'],
    ['DRAFT & CARRY OVER', 'Win a round for coins. Buy cards and relics at the Lantern Market; HP, deck and relics persist. Beat round 3 to win.'],
    ['KEYS', 'Space end turn · H help · P / Esc pause · M mute · Enter confirm.'],
  ];
  let y = 212;
  for (const [head, body] of lines) {
    ctx.fillStyle = '#ffd23c';
    ctx.font = `900 21px ${FONT}`;
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(head, W / 2 - 420, y);
    ctx.fillStyle = '#ffffff';
    ctx.font = `600 19px ${FONT}`;
    wrapCentred(ctx, body, W / 2, y + 30, 840, 24);
    y += head === 'KEYS' ? 58 : 68;
  }
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.font = `600 16px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('Press H or Esc, or click, to close', W / 2, 682);
  ctx.restore();
}

export function drawPaused(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(8,5,22,0.72)';
  ctx.fillRect(0, 0, W, H);
  bigTitle(ctx, 'PAUSED', H / 2 - 30, 72, '#ffffff');
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = `700 23px ${FONT}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('The lanterns wait. Press P or Esc to resume.', W / 2, H / 2 + 36);
  ctx.restore();
}

export { CARDS };
