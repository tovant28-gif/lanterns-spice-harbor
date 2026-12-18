// Lanterns of the Spice Harbor — every tuning number, suit and card design in one place.
// The harbour is original: four lantern suits (Ember, Tide, Leaf, Star), no borrowed names,
// art or rules. A card's printed POWER is its headline number; cost is paid in lanterns.

export const FIELD = { width: 1280, height: 720 };

export const SUITS = {
  ember: { name: 'Ember', glyph: '◆', colour: '#ff7a45', deep: '#8f2d12', motto: 'Burn bright' },
  tide: { name: 'Tide', glyph: '≈', colour: '#38c6d9', deep: '#0d5a6e', motto: 'Flow and mend' },
  leaf: { name: 'Leaf', glyph: '♧', colour: '#7ed957', deep: '#2e6b1e', motto: 'Root and shield' },
  star: { name: 'Star', glyph: '★', colour: '#ffd166', deep: '#8a5a00', motto: 'Chart the dark' },
};

/** Card designs. fx keys the engine understands: dmg, shield, heal, draw, burn, energy. */
export const CARD_DESIGNS = [
  { id: 'ember-dart', name: 'Ember Dart', suit: 'ember', cost: 1, power: 3, copies: 4,
    art: 'dart', fx: { dmg: 3 }, text: 'Deal 3 damage.' },
  { id: 'harbour-guard', name: 'Harbour Guard', suit: 'leaf', cost: 1, power: 4, copies: 4,
    art: 'guard', fx: { shield: 4 }, text: 'Gain 4 shield.' },
  { id: 'tide-mend', name: 'Tide Mend', suit: 'tide', cost: 1, power: 3, copies: 3,
    art: 'mend', fx: { heal: 3 }, text: 'Restore 3 life.' },
  { id: 'lantern-spark', name: 'Lantern Spark', suit: 'star', cost: 0, power: 1, copies: 3,
    art: 'spark', fx: { energy: 1, draw: 1 }, text: 'Gain 1 lantern. Draw 1.' },
  { id: 'spice-volley', name: 'Spice Volley', suit: 'ember', cost: 2, power: 5, copies: 3,
    art: 'volley', fx: { dmg: 5 }, text: 'Deal 5 damage.' },
  { id: 'reef-wall', name: 'Reef Wall', suit: 'tide', cost: 2, power: 7, copies: 3,
    art: 'reef', fx: { shield: 7 }, text: 'Gain 7 shield.' },
  { id: 'moonlit-charts', name: 'Moonlit Charts', suit: 'star', cost: 1, power: 2, copies: 3,
    art: 'charts', fx: { draw: 2 }, text: 'Draw 2 cards.' },
  { id: 'captains-gambit', name: "Captain's Gambit", suit: 'star', cost: 2, power: 4, copies: 3,
    art: 'gambit', fx: { dmg: 4, shield: 3 }, text: 'Deal 4 damage. Gain 3 shield.' },
  { id: 'ember-bloom', name: 'Ember Bloom', suit: 'ember', cost: 2, power: 3, copies: 3,
    art: 'bloom', fx: { dmg: 3, burn: 2 }, text: 'Deal 3 damage. Burn 2.' },
  { id: 'tide-blessing', name: 'Tide Blessing', suit: 'tide', cost: 2, power: 5, copies: 2,
    art: 'blessing', fx: { heal: 5, draw: 1 }, text: 'Restore 5 life. Draw 1.' },
  { id: 'warden-seal', name: "Warden's Seal", suit: 'leaf', cost: 3, power: 6, copies: 2,
    art: 'seal', fx: { shield: 6, heal: 2 }, text: 'Gain 6 shield. Restore 2 life.' },
  { id: 'anchor-drop', name: 'Anchor Drop', suit: 'leaf', cost: 3, power: 7, copies: 2,
    art: 'anchor', fx: { dmg: 7, shield: 2 }, text: 'Deal 7 damage. Gain 2 shield.' },
  { id: 'monsoon-surge', name: 'Monsoon Surge', suit: 'tide', cost: 3, power: 8, copies: 2,
    art: 'monsoon', fx: { dmg: 8, draw: 1 }, text: 'Deal 8 damage. Draw 1.' },
  { id: 'starfall', name: 'Starfall', suit: 'star', cost: 4, power: 11, copies: 2,
    art: 'starfall', fx: { dmg: 11 }, text: 'Deal 11 damage.' },
];

export const DESIGN_BY_ID = Object.fromEntries(CARD_DESIGNS.map((d) => [d.id, d]));

export const RULES = {
  startLife: 26,
  openingHand: 5,
  drawPerTurn: 2,
  handLimit: 8,
  startLanterns: 3,
  maxLanterns: 6,
  lanternEveryRounds: 2, // +1 max lantern every second round, up to the cap
  resonanceBonus: 1, // 2nd+ card of a suit in one turn: +1 to its main number
  comboScore: 15, // score for a 3-card same-suit turn ("Harbour Resonance")
};

export const DIFFICULTIES = {
  calm: { name: 'Calm Seas', aiLife: 22, aiLanternBonus: 0, aiSmart: 0.35,
    blurb: 'The Warden plays gently. Learn the harbour.' },
  storm: { name: 'Storm', aiLife: 26, aiLanternBonus: 0, aiSmart: 0.75,
    blurb: 'A fair duel against the Harbor Warden.' },
  tempest: { name: 'Tempest', aiLife: 30, aiLanternBonus: 1, aiSmart: 1,
    blurb: 'The Warden is ruthless and well lit.' },
};

export const BEST_KEY = 'lanterns-spice-harbor-best';
