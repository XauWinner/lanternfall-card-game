// Lanternfall duel rules: three lanes, a telegraphed rival intent the player can counter,
// pair / flush / straight combos, a draft shop and relics that carry between rounds.
// Pure state transitions — main.js animates the events these functions return.

import {
  CARDS, LANES, HOME_LANE_BONUS, PLAYER_MAX_HP, RIVAL_DECKS, RIVAL_HP, RIVAL_NAMES,
  FINAL_ROUND, RELICS, STARTER_DECK, cardById, relicById,
} from './cards.js';

let nextUid = 1;
const instance = (id) => ({ uid: nextUid++, def: cardById(id) });

export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled(state, ids) {
  const pile = ids.map(instance);
  for (let i = pile.length - 1; i > 0; i--) {
    const j = Math.floor(state.rng() * (i + 1));
    [pile[i], pile[j]] = [pile[j], pile[i]];
  }
  return pile;
}

export function newRun(seed) {
  const state = {
    screen: 'title', paused: false, help: false, busy: false,
    seed, rng: makeRng(seed),
    round: 1, turn: 1, coins: 6, relics: [], masterDeck: [...STARTER_DECK],
    endless: false, selected: null, laneCursor: 1, hover: null,
    message: '', comboText: '', offers: [],
    stats: { damageDealt: 0, combos: 0, cardsPlayed: 0, roundsWon: 0, turnsTaken: 0 },
    player: { hp: PLAYER_MAX_HP, maxHp: PLAYER_MAX_HP, shield: 0, energy: 3, maxEnergy: 3, hand: [], deck: [], discard: [] },
    rival: { name: RIVAL_NAMES[0], hp: RIVAL_HP[0], maxHp: RIVAL_HP[0], shield: 0, hand: [], deck: [], discard: [] },
    lanes: LANES.map(() => ({ player: [], rival: [], weakenRival: 0, weakenPlayer: 0 })),
    intent: [], playedThisTurn: [], pendingEnergy: 0,
  };
  return state;
}

const hasRelic = (state, id) => state.relics.includes(id);

export function startRound(state) {
  const roundIndex = Math.min(state.round, FINAL_ROUND) - 1;
  state.turn = 1;
  state.selected = null;
  state.playedThisTurn = [];
  state.pendingEnergy = 0;
  state.lanes = LANES.map(() => ({ player: [], rival: [], weakenRival: 0, weakenPlayer: 0 }));
  state.player.deck = shuffled(state, state.masterDeck);
  state.player.discard = [];
  state.player.hand = [];
  state.player.shield = hasRelic(state, 'tide-charm') ? 4 : 0;
  if (hasRelic(state, 'moon-teacup')) healPlayer(state, 3);
  const rivalHp = state.round <= FINAL_ROUND ? RIVAL_HP[roundIndex] : RIVAL_HP[2] + 8 * (state.round - FINAL_ROUND);
  state.rival = {
    name: RIVAL_NAMES[roundIndex],
    hp: rivalHp, maxHp: rivalHp, shield: 0, hand: [], discard: [],
    deck: shuffled(state, [...RIVAL_DECKS[roundIndex], ...RIVAL_DECKS[roundIndex]]),
  };
  drawCards(state, state.player, 5 + (hasRelic(state, 'star-lens') ? 1 : 0));
  drawCards(state, state.rival, 5);
  beginPlayerTurn(state, true);
  state.screen = 'duel';
  state.message = `Round ${state.round} — ${state.rival.name}. Her intent is face-up: counter it!`;
  state.comboText = '';
}

function beginPlayerTurn(state, firstTurn = false) {
  state.player.maxEnergy = Math.min(3 + state.turn - 1, 6);
  state.player.energy = state.player.maxEnergy + state.pendingEnergy
    + (firstTurn && hasRelic(state, 'brass-compass') ? 1 : 0);
  state.pendingEnergy = 0;
  if (!firstTurn) drawCards(state, state.player, 2);
  chooseIntent(state);
}

export function drawCards(state, who, count) {
  for (let i = 0; i < count; i++) {
    if (who.deck.length === 0) {
      if (who.discard.length === 0) return;
      who.deck = shuffled(state, who.discard.map((card) => card.def.id));
      who.discard = [];
    }
    const card = who.deck.pop();
    if (who === state.player && who.hand.length >= 8) who.discard.push(card);
    else who.hand.push(card);
  }
}

function healPlayer(state, amount) {
  state.player.hp = Math.min(state.player.maxHp, state.player.hp + amount);
}

// Vesper commits first and face-up: her strongest card, aimed at its home lane when it has
// one. From round 3 she commits two cards. The player reads it and answers.
function chooseIntent(state) {
  const count = state.round >= FINAL_ROUND ? 2 : 1;
  const sorted = [...state.rival.hand].sort((a, b) => b.def.power - a.def.power);
  state.intent = [];
  const usedLanes = new Set();
  for (const card of sorted) {
    if (state.intent.length >= count) break;
    let lane = LANES.findIndex((l) => l.suit === card.def.suit);
    if (lane < 0 || usedLanes.has(lane)) {
      lane = [0, 1, 2].find((i) => !usedLanes.has(i)) ?? 1;
    }
    usedLanes.add(lane);
    state.intent.push({ card, lane });
  }
}

// A card's contribution in a lane: its power, +2 in its home lane — and Leaf is
// wild, so a Leaf card earns the +2 in every lane, exactly as the help promises.
export function cardContribution(card, laneIndex) {
  const bonus = LANES[laneIndex].suit === card.def.suit || card.def.suit === 'leaf'
    ? HOME_LANE_BONUS : 0;
  return card.def.power + bonus;
}

export function lanePower(state, laneIndex, side) {
  const lane = state.lanes[laneIndex];
  let total = 0;
  for (const card of lane[side]) total += cardContribution(card, laneIndex);
  total -= side === 'rival' ? lane.weakenRival : lane.weakenPlayer;
  return Math.max(0, total);
}

// How much of a lane's winning margin pierces: only the pierce cards' own
// contribution, never the whole lane just because one card pierces.
function pierceAmount(state, laneIndex, side, margin) {
  let pierce = 0;
  for (const card of state.lanes[laneIndex][side]) {
    if (card.def.effect.pierce) pierce += cardContribution(card, laneIndex);
  }
  return Math.min(pierce, margin);
}

export function canPlay(state, handIndex) {
  const card = state.player.hand[handIndex];
  return Boolean(card) && state.screen === 'duel' && !state.busy && card.def.cost <= state.player.energy;
}

// Play a hand card into a lane: pay energy, apply its effect at once, remember it for combos.
export function playCard(state, handIndex, laneIndex) {
  if (!canPlay(state, handIndex)) return null;
  const [card] = state.player.hand.splice(handIndex, 1);
  state.player.energy -= card.def.cost;
  state.lanes[laneIndex].player.push(card);
  state.playedThisTurn.push(card);
  state.stats.cardsPlayed += 1;
  state.selected = null;
  const fx = card.def.effect;
  const notes = [];
  if (fx.shield) { state.player.shield += fx.shield; notes.push(`+${fx.shield} shield`); }
  if (fx.heal) { healPlayer(state, fx.heal); notes.push(`heal ${fx.heal}`); }
  if (fx.energy) { state.player.energy += fx.energy; notes.push(`+${fx.energy} energy`); }
  if (fx.draw) { drawCards(state, state.player, fx.draw); notes.push(`draw ${fx.draw}`); }
  if (fx.weaken) { state.lanes[laneIndex].weakenRival += fx.weaken; notes.push(`weaken ${fx.weaken}`); }
  if (fx.coins) { state.coins += fx.coins; notes.push(`+${fx.coins} coins`); }
  const home = LANES[laneIndex].suit === card.def.suit;
  const wild = card.def.suit === 'leaf';
  const bonusNote = home ? ' (home lane +2!)' : wild ? ' (Leaf wild +2!)' : '';
  state.message = `${card.def.name} → ${LANES[laneIndex].name}${bonusNote}${notes.length ? ' · ' + notes.join(' · ') : ''}`;
  const combo = comboFor(state, state.playedThisTurn);
  const relicNote = combo.names.includes('PAIR') && hasRelic(state, 'red-string') ? ' (incl. Red String +2)' : '';
  state.comboText = combo.names.length ? `COMBO READY: ${combo.names.join(' + ')} = ${combo.damage} damage${relicNote}` : '';
  return { card, lane: laneIndex, home };
}

// Combos among the cards played this turn: a pair of equal power, three of a suit,
// three in a run. They stack, each extra combo beyond the first adds +2 more, and
// the total is direct damage when the turn resolves.
export function comboFor(state, played) {
  const names = [];
  let damage = 0;
  const powers = played.map((card) => card.def.power);
  if (powers.some((p, i) => powers.indexOf(p) !== i)) {
    names.push('PAIR');
    damage += 3 + (hasRelic(state, 'red-string') ? 2 : 0);
  }
  const suits = played.map((card) => card.def.suit);
  if (suits.some((s) => suits.filter((x) => x === s).length >= 3)) {
    names.push('FLUSH');
    damage += 5;
  }
  const unique = [...new Set(powers)].sort((a, b) => a - b);
  if (unique.some((p) => unique.includes(p + 1) && unique.includes(p + 2))) {
    names.push('STRAIGHT');
    damage += 5;
  }
  // Scaling: chaining combos pays — +2 for each combo beyond the first.
  if (names.length > 1) damage += 2 * (names.length - 1);
  return { names, damage };
}

// `pierce` is an amount, not a flag: that much of the damage ignores shield,
// the rest is absorbed as usual. Combo damage passes its full amount.
function damageRival(state, amount, pierce, events, lane) {
  let dealt = amount;
  const shielded = amount - Math.min(pierce, amount);
  if (shielded > 0 && state.rival.shield > 0) {
    const absorbed = Math.min(state.rival.shield, shielded);
    state.rival.shield -= absorbed;
    dealt -= absorbed;
  }
  state.rival.hp -= dealt;
  state.stats.damageDealt += dealt;
  events.push({ type: 'damage', target: 'rival', amount: dealt, lane, pierce: pierce > 0 });
}

function damagePlayer(state, amount, pierce, events, lane) {
  let dealt = amount;
  const shielded = amount - Math.min(pierce, amount);
  if (shielded > 0 && state.player.shield > 0) {
    const absorbed = Math.min(state.player.shield, shielded);
    state.player.shield -= absorbed;
    dealt -= absorbed;
  }
  state.player.hp -= dealt;
  events.push({ type: 'damage', target: 'player', amount: dealt, lane, pierce: pierce > 0 });
}

// End the turn: Vesper plays her face-up intent exactly as telegraphed, each lane's
// stronger side deals the difference, combos land, then a fresh intent is dealt.
export function endTurn(state) {
  const events = [];
  state.stats.turnsTaken += 1;
  for (const intent of state.intent) {
    const at = state.rival.hand.indexOf(intent.card);
    if (at >= 0) state.rival.hand.splice(at, 1);
    state.lanes[intent.lane].rival.push(intent.card);
    const fx = intent.card.def.effect;
    if (fx.shield) state.rival.shield += fx.shield;
    if (fx.heal) state.rival.hp = Math.min(state.rival.maxHp, state.rival.hp + fx.heal);
    if (fx.weaken) state.lanes[intent.lane].weakenPlayer += fx.weaken;
    if (fx.draw) drawCards(state, state.rival, fx.draw);
    events.push({ type: 'rival-play', card: intent.card, lane: intent.lane });
  }
  state.intent = [];
  for (let lane = 0; lane < 3; lane++) {
    const mine = lanePower(state, lane, 'player');
    const hers = lanePower(state, lane, 'rival');
    if (mine > hers) {
      damageRival(state, mine - hers, pierceAmount(state, lane, 'player', mine - hers), events, lane);
    } else if (hers > mine) {
      damagePlayer(state, hers - mine, pierceAmount(state, lane, 'rival', hers - mine), events, lane);
    } else if (mine > 0) {
      events.push({ type: 'clash', lane });
    }
  }
  const combo = comboFor(state, state.playedThisTurn);
  if (combo.damage > 0) {
    state.stats.combos += combo.names.length;
    events.push({ type: 'combo', names: combo.names, damage: combo.damage });
    damageRival(state, combo.damage, combo.damage, events, -1);
    if (combo.names.includes('FLUSH')) state.pendingEnergy += 1;
  }
  for (const lane of state.lanes) {
    state.player.discard.push(...lane.player);
    state.rival.discard.push(...lane.rival);
    lane.player = []; lane.rival = []; lane.weakenRival = 0; lane.weakenPlayer = 0;
  }
  state.playedThisTurn = [];
  state.comboText = '';
  state.selected = null;

  // Losing is checked first: if both fall in the same resolution the keeper
  // falls too — a mutual knockout is a loss, never a win at negative HP.
  if (state.player.hp <= 0) {
    state.screen = 'loss';
    state.message = state.rival.hp <= 0
      ? 'Both fall — but the crown stays with Vesper.'
      : 'Your lanterns gutter out…';
    events.push({ type: 'run-lost' });
    return events;
  }
  if (state.rival.hp <= 0) {
    state.stats.roundsWon += 1;
    const purse = 8 + state.round * 2 + (hasRelic(state, 'gilded-wick') ? 3 : 0);
    state.coins += purse;
    events.push({ type: 'round-won', purse });
    if (state.round >= FINAL_ROUND && !state.endless) {
      state.screen = 'win';
      state.message = 'The Crown Lantern is yours!';
    } else {
      openShop(state);
      state.message = `Round ${state.round} won! +${purse} coins. Draft before the next duel.`;
    }
    return events;
  }
  drawCards(state, state.rival, Math.max(0, 5 - state.rival.hand.length));
  state.turn += 1;
  beginPlayerTurn(state);
  state.message = `Turn ${state.turn}. Vesper's next intent is face-up — answer it.`;
  return events;
}

// The between-round draft: two cards and a relic (or a heal), bought with coins won.
// Everything bought carries into every later round — deck, relics and HP all persist.
export function openShop(state) {
  const pool = CARDS.filter((card) => card.cost >= 2);
  const offers = [];
  const picked = new Set();
  while (offers.length < 2) {
    const card = pool[Math.floor(state.rng() * pool.length)];
    if (picked.has(card.id)) continue;
    picked.add(card.id);
    offers.push({ kind: 'card', id: card.id, price: 3 + card.cost * 2, bought: false });
  }
  const relicsLeft = RELICS.filter((relic) => !state.relics.includes(relic.id));
  if (relicsLeft.length) {
    const relic = relicsLeft[Math.floor(state.rng() * relicsLeft.length)];
    offers.push({ kind: 'relic', id: relic.id, price: relic.price, bought: false });
  } else {
    offers.push({ kind: 'heal', id: 'heal', price: 5, bought: false });
  }
  state.offers = offers;
  state.screen = 'shop';
}

export function buyOffer(state, index) {
  const offer = state.offers[index];
  if (!offer || offer.bought || state.coins < offer.price) return false;
  state.coins -= offer.price;
  offer.bought = true;
  if (offer.kind === 'card') {
    state.masterDeck.push(offer.id);
    state.message = `${cardById(offer.id).name} joins your deck (${state.masterDeck.length} cards).`;
  } else if (offer.kind === 'relic') {
    state.relics.push(offer.id);
    state.message = `${relicById(offer.id).name} is yours for the rest of the run.`;
  } else {
    healPlayer(state, 8);
    state.message = 'Warm tea, mended lanterns: heal 8.';
  }
  return true;
}

export function healAtShop(state) {
  if (state.coins < 4 || state.player.hp >= state.player.maxHp) return false;
  state.coins -= 4;
  healPlayer(state, 6);
  state.message = 'You rest by the canal: heal 6.';
  return true;
}

export function nextRound(state) {
  state.round += 1;
  healPlayer(state, 4);
  startRound(state);
}

export function continueEndless(state) {
  state.endless = true;
  openShop(state);
  state.message = 'Endless festival: draft, then face Vesper again.';
}

export { CARDS, LANES, cardById, relicById };
