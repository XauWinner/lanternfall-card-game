// Lanternfall boot and input: canvas scaling, the render loop, mouse + keyboard play,
// and turning duel events into flying cards, damage numbers, sparks and sound.

import {
  buyOffer, canPlay, continueEndless, endTurn, healAtShop, newRun, nextRound,
  playCard, startRound,
} from './duel.js';
import { burstSparks, flyCard, makeEffects, popNumber, rainConfetti, stepEffects } from './effects.js';
import { drawCardFace } from './card-art.js';
import { drawTable } from './render-table.js';
import { drawHelp, drawLoss, drawPaused, drawShop, drawTitle, drawWin } from './render-screens.js';
import { sfx, toggleMute } from './sound.js';
import {
  W, H, LANE_X, againButtonRect, endTurnRect, endlessButtonRect, handCardRect, helpRect,
  inside, intentRect, laneCardRect, laneRect, muteRect, shopContinueRect, shopHealRect,
  shopOfferRect, startButtonRect,
} from './layout.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
// A ?seed= in the URL is used exactly, so a shared link replays the same run;
// only a seedless visit rolls a fresh one.
const hasSeed = params.has('seed');
const seed = hasSeed ? Number(params.get('seed')) || 0 : Math.floor(Math.random() * 1e9);

let state = newRun(seed);
const fx = makeEffects();
let drag = null;
let lastStatus = '';

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
}
window.addEventListener('resize', resize);
resize();

function toGame(event) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / W, rect.height / H);
  const offsetX = (rect.width - W * scale) / 2;
  const offsetY = (rect.height - H * scale) / 2;
  return {
    x: (event.clientX - rect.left - offsetX) / scale,
    y: (event.clientY - rect.top - offsetY) / scale,
  };
}

let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  if (!state.paused) stepEffects(fx, dt);
  const scale = Math.min(canvas.width / W, canvas.height / H);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#141021';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, (canvas.width - W * scale) / 2, (canvas.height - H * scale) / 2);
  const time = now / 1000;
  if (state.screen === 'title') drawTitle(ctx, state, fx, time);
  else if (state.screen === 'shop') drawShop(ctx, state, fx, time);
  else if (state.screen === 'win') drawWin(ctx, state, fx, time);
  else if (state.screen === 'loss') drawLoss(ctx, state, fx, time);
  else drawTable(ctx, state, fx, time);
  if (drag && state.screen === 'duel') {
    drawCardFace(ctx, drag.card, drag.x - 66, drag.y - 92, 132, 176, { glow: true });
  }
  if (state.help) drawHelp(ctx);
  else if (state.paused) drawPaused(ctx);
  if (state.message !== lastStatus) {
    lastStatus = state.message;
    status.textContent = state.message;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// ---- actions ---------------------------------------------------------------

function startRun() {
  state = newRun(hasSeed ? seed : Math.floor(Math.random() * 1e9));
  startRound(state);
  sfx.deal();
  setTimeout(() => sfx.deal(), 140);
  setTimeout(() => sfx.deal(), 280);
}

function doPlay(handIndex, laneIndex) {
  const from = handCardRect(handIndex, state.player.hand.length);
  const card = state.player.hand[handIndex];
  const result = playCard(state, handIndex, laneIndex);
  if (!result) {
    sfx.click();
    return false;
  }
  const count = state.lanes[laneIndex].player.length;
  flyCard(fx, card, from, laneCardRect(laneIndex, 'player', count - 1, count));
  burstSparks(fx, LANE_X[laneIndex], 430, '#ffd23c', 14, 150);
  sfx.play();
  if (state.comboText) sfx.combo();
  return true;
}

function presentEvents(events) {
  for (const event of events) {
    if (event.type === 'damage' && event.amount > 0) {
      if (event.target === 'rival') {
        const x = event.lane >= 0 ? LANE_X[event.lane] : W / 2;
        popNumber(fx, x, event.lane >= 0 ? 250 : 330, `-${event.amount}`, '#ffd23c', event.amount >= 8);
        burstSparks(fx, x, 280, '#ff7a3c', 24, 240);
        sfx.hit();
      } else {
        const x = event.lane >= 0 ? LANE_X[event.lane] : W / 2;
        popNumber(fx, x, 470, `-${event.amount}`, '#ff6b6b', event.amount >= 8);
        burstSparks(fx, x, 450, '#ff6b6b', 20, 220);
        fx.shake = Math.min(16, 5 + event.amount);
        sfx.hurt();
      }
    } else if (event.type === 'combo') {
      popNumber(fx, W / 2, 300, `${event.names.join(' + ')}!`, '#ffd23c', true);
      fx.flash = 0.8;
      sfx.combo();
    } else if (event.type === 'clash') {
      popNumber(fx, LANE_X[event.lane], 360, 'CLASH', '#ffffff');
      burstSparks(fx, LANE_X[event.lane], 360, '#ffffff', 16, 180);
    } else if (event.type === 'round-won') {
      sfx.coin();
    }
  }
  if (state.screen === 'win') {
    rainConfetti(fx, W, 150);
    sfx.win();
  } else if (state.screen === 'loss') {
    sfx.lose();
  }
}

function doEndTurn() {
  if (state.screen !== 'duel' || state.busy) return;
  state.busy = true;
  state.selected = null;
  // Vesper's intent cards fly into their lanes first, then the lanes resolve.
  state.intent.forEach((intent, i) => {
    const count = state.lanes[intent.lane].rival.length + 1;
    flyCard(fx, intent.card, intentRect(i, state.intent.length),
      laneCardRect(intent.lane, 'rival', count - 1, count));
  });
  sfx.rivalPlay();
  setTimeout(() => {
    const events = endTurn(state);
    presentEvents(events);
    setTimeout(() => { state.busy = false; }, 520);
  }, 480);
}

// ---- mouse -----------------------------------------------------------------

function hoverAt(x, y) {
  if (state.screen === 'title') return inside(startButtonRect(), x, y) ? 'start' : null;
  if (state.screen === 'win') {
    if (inside(againButtonRect(), x, y)) return 'again';
    if (inside(endlessButtonRect(), x, y)) return 'endless';
    return null;
  }
  if (state.screen === 'loss') return inside(againButtonRect(), x, y) ? 'again' : null;
  if (state.screen === 'shop') {
    for (let i = 0; i < state.offers.length; i++) {
      if (inside(shopOfferRect(i), x, y)) return `offer-${i}`;
    }
    if (inside(shopHealRect(), x, y)) return 'heal';
    if (inside(shopContinueRect(), x, y)) return 'continue';
    return null;
  }
  if (state.screen === 'duel') {
    if (inside(endTurnRect(), x, y)) return 'end';
    if (inside(helpRect(), x, y)) return 'help';
    if (inside(muteRect(), x, y)) return 'mute';
    for (let i = state.player.hand.length - 1; i >= 0; i--) {
      if (inside(handCardRect(i, state.player.hand.length), x, y)) return `hand-${i}`;
    }
  }
  return null;
}

canvas.addEventListener('pointermove', (event) => {
  const { x, y } = toGame(event);
  state.hover = hoverAt(x, y);
  if (drag) { drag.x = x; drag.y = y; }
});

canvas.addEventListener('pointerdown', (event) => {
  const { x, y } = toGame(event);
  if (state.help) { state.help = false; return; }
  if (state.paused) { state.paused = false; return; }
  if (state.screen === 'duel' && !state.busy) {
    for (let i = state.player.hand.length - 1; i >= 0; i--) {
      if (inside(handCardRect(i, state.player.hand.length), x, y)) {
        if (canPlay(state, i)) {
          state.selected = i;
          drag = { handIndex: i, card: state.player.hand[i], x, y, moved: false };
          sfx.select();
        } else {
          state.message = `Not enough energy for ${state.player.hand[i].def.name} (cost ${state.player.hand[i].def.cost}).`;
          sfx.click();
        }
        return;
      }
    }
  }
});

canvas.addEventListener('pointerup', (event) => {
  const { x, y } = toGame(event);
  if (drag) {
    const wasDrag = Math.abs(y - handCardRect(drag.handIndex, state.player.hand.length).y) > 60;
    const handIndex = drag.handIndex;
    drag = null;
    if (wasDrag) {
      for (let lane = 0; lane < 3; lane++) {
        if (inside(laneRect(lane), x, y)) { doPlay(handIndex, lane); return; }
      }
      return; // dropped back: card stays selected
    }
    return; // plain click: selection only, lane click comes next
  }
  if (state.help || state.paused) return;
  if (state.screen === 'title' && inside(startButtonRect(), x, y)) { startRun(); return; }
  if (state.screen === 'win') {
    if (inside(againButtonRect(), x, y)) startRun();
    else if (inside(endlessButtonRect(), x, y)) { continueEndless(state); sfx.coin(); }
    return;
  }
  if (state.screen === 'loss' && inside(againButtonRect(), x, y)) { startRun(); return; }
  if (state.screen === 'shop') {
    for (let i = 0; i < state.offers.length; i++) {
      if (inside(shopOfferRect(i), x, y)) {
        if (buyOffer(state, i)) sfx.coin(); else sfx.click();
        return;
      }
    }
    if (inside(shopHealRect(), x, y)) { if (healAtShop(state)) sfx.shield(); else sfx.click(); return; }
    if (inside(shopContinueRect(), x, y)) { nextRound(state); sfx.deal(); }
    return;
  }
  if (state.screen === 'duel') {
    if (inside(endTurnRect(), x, y)) { doEndTurn(); return; }
    if (inside(helpRect(), x, y)) { state.help = true; return; }
    if (inside(muteRect(), x, y)) { toggleMute(); sfx.click(); return; }
    if (state.selected !== null && !state.busy) {
      for (let lane = 0; lane < 3; lane++) {
        if (inside(laneRect(lane), x, y)) { doPlay(state.selected, lane); return; }
      }
    }
  }
});

// ---- keyboard --------------------------------------------------------------

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'm') { toggleMute(); return; }
  if (key === 'h') { state.help = !state.help; return; }
  if (key === 'escape') {
    if (state.help) state.help = false;
    else if (state.screen === 'duel') state.paused = !state.paused;
    return;
  }
  if (key === 'p' && state.screen === 'duel') { state.paused = !state.paused; return; }
  if (state.help || state.paused) return;

  if (state.screen === 'title' && (key === 'enter' || key === ' ')) { startRun(); return; }
  if (state.screen === 'win') {
    if (key === 'enter') startRun();
    if (key === 'e') continueEndless(state);
    return;
  }
  if (state.screen === 'loss' && key === 'enter') { startRun(); return; }
  if (state.screen === 'shop') {
    if (key >= '1' && key <= '3') { if (buyOffer(state, Number(key) - 1)) sfx.coin(); }
    if (key === 'enter' || key === ' ') { nextRound(state); sfx.deal(); }
    return;
  }
  if (state.screen !== 'duel' || state.busy) return;
  if (key >= '1' && key <= '8') {
    const index = Number(key) - 1;
    if (state.player.hand[index]) {
      if (canPlay(state, index)) { state.selected = index; sfx.select(); }
      else state.message = `Not enough energy for ${state.player.hand[index].def.name}.`;
    }
    return;
  }
  const laneKeys = { q: 0, w: 1, e: 2 };
  if (key in laneKeys) {
    state.laneCursor = laneKeys[key];
    if (state.selected !== null) doPlay(state.selected, laneKeys[key]);
    return;
  }
  if (key === 'arrowleft') state.laneCursor = Math.max(0, state.laneCursor - 1);
  else if (key === 'arrowright') state.laneCursor = Math.min(2, state.laneCursor + 1);
  else if (key === 'enter' && state.selected !== null) doPlay(state.selected, state.laneCursor);
  else if (key === ' ') { event.preventDefault(); doEndTurn(); }
});

