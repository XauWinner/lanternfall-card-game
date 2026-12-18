// The Lanternfall card catalogue: four suits told apart by colour AND shape, sixteen
// distinct cards with their own procedural icon, plus the relics drafted between rounds.
// A card definition is plain data; duel.js owns what playing one actually does.

export const SUITS = {
  ember: { id: 'ember', name: 'Ember', shape: 'triangle', colour: '#ff7a3c', deep: '#8a2f12', pale: '#ffe3cf' },
  tide: { id: 'tide', name: 'Tide', shape: 'circle', colour: '#35b6e8', deep: '#0d4d73', pale: '#d8f2fd' },
  leaf: { id: 'leaf', name: 'Leaf', shape: 'diamond', colour: '#57c96b', deep: '#1d5c2e', pale: '#e0f6df' },
  star: { id: 'star', name: 'Star', shape: 'star', colour: '#ffc93c', deep: '#7a5200', pale: '#fff3cf' },
};

// effect keys: draw, heal, shield, energy, weaken (rival power cut in this lane),
// pierce (this card's own contribution ignores shield), coins.
export const CARDS = [
  { id: 'cinder-moth', name: 'Cinder Moth', suit: 'ember', cost: 1, power: 3, icon: 'moth', text: 'A brave little flame.', effect: {} },
  { id: 'ember-kite', name: 'Ember Kite', suit: 'ember', cost: 2, power: 5, icon: 'kite', text: 'Pierce: ignores shield.', effect: { pierce: true } },
  { id: 'forge-bell', name: 'Forge Bell', suit: 'ember', cost: 3, power: 6, icon: 'bell', text: 'Gain 4 shield.', effect: { shield: 4 } },
  { id: 'phoenix-lantern', name: 'Phoenix Lantern', suit: 'ember', cost: 4, power: 9, icon: 'phoenix', text: 'Heal 3. Pierce.', effect: { heal: 3, pierce: true } },
  { id: 'puddle-sprite', name: 'Puddle Sprite', suit: 'tide', cost: 0, power: 2, icon: 'droplet', text: 'Heal 2.', effect: { heal: 2 } },
  { id: 'tide-pearl', name: 'Tide Pearl', suit: 'tide', cost: 1, power: 4, icon: 'pearl', text: 'Gain 3 shield.', effect: { shield: 3 } },
  { id: 'wave-drum', name: 'Wave Drum', suit: 'tide', cost: 2, power: 5, icon: 'drum', text: 'Weaken rival lane by 3.', effect: { weaken: 3 } },
  { id: 'moon-whale', name: 'Moon Whale', suit: 'tide', cost: 4, power: 8, icon: 'whale', text: 'Draw 2 cards.', effect: { draw: 2 } },
  { id: 'acorn-scout', name: 'Acorn Scout', suit: 'leaf', cost: 1, power: 3, icon: 'acorn', text: 'Gain 1 energy.', effect: { energy: 1 } },
  { id: 'thorn-ribbon', name: 'Thorn Ribbon', suit: 'leaf', cost: 2, power: 4, icon: 'thorn', text: 'Weaken 2. Shield 2.', effect: { weaken: 2, shield: 2 } },
  { id: 'fern-stag', name: 'Fern Stag', suit: 'leaf', cost: 3, power: 6, icon: 'stag', text: 'Heal 4.', effect: { heal: 4 } },
  { id: 'old-willow', name: 'Old Willow', suit: 'leaf', cost: 4, power: 9, icon: 'willow', text: 'Gain 6 shield.', effect: { shield: 6 } },
  { id: 'paper-comet', name: 'Paper Comet', suit: 'star', cost: 1, power: 4, icon: 'comet', text: 'Swift and bright.', effect: {} },
  { id: 'star-key', name: 'Star Key', suit: 'star', cost: 2, power: 5, icon: 'key', text: 'Draw 1 card.', effect: { draw: 1 } },
  { id: 'mirror-moth', name: 'Mirror Moth', suit: 'star', cost: 3, power: 6, icon: 'mirror', text: 'Shield 3. Draw 1.', effect: { shield: 3, draw: 1 } },
  { id: 'crown-lantern', name: 'Crown Lantern', suit: 'star', cost: 5, power: 11, icon: 'crown', text: 'The festival crown.', effect: { coins: 3 } },
];

export const cardById = (id) => CARDS.find((card) => card.id === id);

// The deck every run starts with: cheap cards in pairs, so pair and flush combos are
// reachable from the first hand, and the shop is where the heavy cards come from.
export const STARTER_DECK = [
  'cinder-moth', 'cinder-moth', 'puddle-sprite', 'puddle-sprite', 'acorn-scout',
  'paper-comet', 'paper-comet', 'tide-pearl', 'ember-kite', 'wave-drum',
  'thorn-ribbon', 'star-key', 'fern-stag', 'forge-bell',
];

// What Vesper plays each round: the same catalogue, weighted heavier as rounds climb.
export const RIVAL_DECKS = [
  ['cinder-moth', 'puddle-sprite', 'acorn-scout', 'paper-comet', 'tide-pearl', 'ember-kite', 'thorn-ribbon', 'wave-drum', 'star-key', 'fern-stag'],
  ['cinder-moth', 'paper-comet', 'tide-pearl', 'ember-kite', 'wave-drum', 'star-key', 'fern-stag', 'forge-bell', 'mirror-moth', 'old-willow'],
  ['paper-comet', 'ember-kite', 'wave-drum', 'star-key', 'forge-bell', 'mirror-moth', 'fern-stag', 'old-willow', 'moon-whale', 'phoenix-lantern', 'crown-lantern'],
];

export const RELICS = [
  { id: 'brass-compass', name: 'Brass Compass', icon: 'compass', price: 6, text: '+1 energy on turn 1 of each round.' },
  { id: 'moon-teacup', name: 'Moon Teacup', icon: 'teacup', price: 6, text: 'Heal 3 at the start of each round.' },
  { id: 'red-string', name: 'Red String', icon: 'string', price: 5, text: 'Pair combos deal +2 damage.' },
  { id: 'tide-charm', name: 'Tide Charm', icon: 'charm', price: 5, text: 'Start each round with 4 shield.' },
  { id: 'gilded-wick', name: 'Gilded Wick', icon: 'wick', price: 5, text: 'Win 3 extra coins per round.' },
  { id: 'star-lens', name: 'Star Lens', icon: 'lens', price: 6, text: 'Draw 1 extra card on turn 1.' },
];

export const relicById = (id) => RELICS.find((relic) => relic.id === id);

// The three lanes, each favouring one suit: a card played into its home lane gains +2.
export const LANES = [
  { id: 'ember-lane', name: 'EMBER LANE', suit: 'ember' },
  { id: 'tide-lane', name: 'TIDE LANE', suit: 'tide' },
  { id: 'star-lane', name: 'STAR LANE', suit: 'star' },
];

export const HOME_LANE_BONUS = 2;
export const PLAYER_MAX_HP = 36;
export const RIVAL_NAMES = ['Vesper, Dusk Dealer', 'Vesper, Dusk Dealer', 'Vesper, Dusk Dealer'];
export const RIVAL_HP = [20, 26, 30];
export const FINAL_ROUND = 3;
