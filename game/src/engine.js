// The duel's rules and state, with no drawing and no browser in it, so the same engine
// runs the live game, the screenshot scenes and the headless tests.
//
// A turn: lanterns refill, burn ticks, draw, then play any cards you can afford.
// Playing a second card of a suit you already played this turn resonates (+1 to its
// main number); three of one suit is a Harbour Resonance combo worth score.
// Shield soaks damage before life. First harbour light to go out loses.
import { CARD_DESIGNS, DESIGN_BY_ID, DIFFICULTIES, RULES } from './config.js';

/** mulberry32: the same seed gives the same shuffle, which makes scenes repeatable. */
export function createRandom(seed) {
  let a = seed | 0;
  return function random() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let nextUid = 1;
function makeCard(designId) {
  return { uid: nextUid++, design: DESIGN_BY_ID[designId] };
}

export function buildDeck(random) {
  const deck = [];
  for (const design of CARD_DESIGNS) {
    for (let i = 0; i < design.copies; i += 1) deck.push(makeCard(design.id));
  }
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function makeSide(name, life) {
  return {
    name, life, maxLife: life, shield: 0, burn: 0,
    hand: [], deck: [], discard: [],
    lanterns: 0, maxLanterns: RULES.startLanterns,
    suitsThisTurn: {}, cardsThisTurn: 0, comboDone: false,
  };
}

export function createGame(seed, difficultyKey = 'storm') {
  const random = createRandom(seed);
  const difficulty = DIFFICULTIES[difficultyKey] || DIFFICULTIES.storm;
  const player = makeSide('You — Lantern Keeper', RULES.startLife);
  const warden = makeSide('Harbor Warden', difficulty.aiLife);
  player.deck = buildDeck(random);
  warden.deck = buildDeck(random);
  const state = {
    seed, difficultyKey, difficulty, random,
    player, warden, round: 1, turn: 'player', phase: 'title',
    score: 0, log: [], lastPlayed: null, winner: null,
    stats: { played: 0, damage: 0, combos: 0, biggestHit: 0 },
  };
  drawCards(state, player, RULES.openingHand);
  drawCards(state, warden, RULES.openingHand);
  return state;
}

export function logLine(state, text) {
  state.log.push(text);
  if (state.log.length > 40) state.log.shift();
}

export function drawCards(state, side, count) {
  let drawn = 0;
  for (let i = 0; i < count; i += 1) {
    if (side.hand.length >= RULES.handLimit) break;
    if (side.deck.length === 0) {
      if (side.discard.length === 0) break;
      side.deck = side.discard.splice(0);
      for (let k = side.deck.length - 1; k > 0; k -= 1) {
        const j = Math.floor(state.random() * (k + 1));
        [side.deck[k], side.deck[j]] = [side.deck[j], side.deck[k]];
      }
      logLine(state, `${side.name} reshuffles the discard pile.`);
    }
    side.hand.push(side.deck.pop());
    drawn += 1;
  }
  return drawn;
}

/** Lanterns for a round: 3, growing by 1 every second round up to 6. */
export function lanternsForRound(round, bonus = 0) {
  const grown = RULES.startLanterns + Math.floor((round - 1) / RULES.lanternEveryRounds);
  return Math.min(RULES.maxLanterns, grown) + bonus;
}

function checkWinner(state) {
  if (state.winner) return state.winner;
  if (state.warden.life <= 0) state.winner = 'player';
  else if (state.player.life <= 0) state.winner = 'warden';
  if (state.winner) state.phase = 'over';
  return state.winner;
}

/** Apply raw damage through shield. Returns { soaked, dealt }. */
export function applyDamage(state, target, amount) {
  const soaked = Math.min(target.shield, amount);
  target.shield -= soaked;
  const dealt = amount - soaked;
  target.life = Math.max(0, target.life - dealt);
  checkWinner(state);
  return { soaked, dealt };
}

/** Start `sideKey`'s turn: burn ticks, lanterns refill, draw. Returns event notes. */
export function beginTurn(state, sideKey) {
  const side = state[sideKey];
  const notes = [];
  state.turn = sideKey;
  side.suitsThisTurn = {};
  side.cardsThisTurn = 0;
  side.comboDone = false;
  if (side.burn > 0) {
    const burn = side.burn;
    side.burn = 0;
    const { dealt } = applyDamage(state, side, burn);
    notes.push(`${side.name} burns for ${burn}${dealt < burn ? ' (shield soaked some)' : ''}.`);
    logLine(state, notes[notes.length - 1]);
    if (state.winner) return notes;
  }
  const bonus = sideKey === 'warden' ? state.difficulty.aiLanternBonus : 0;
  side.maxLanterns = lanternsForRound(state.round, bonus);
  side.lanterns = side.maxLanterns;
  if (!(state.round === 1 && sideKey === 'player')) {
    drawCards(state, side, RULES.drawPerTurn);
  }
  return notes;
}

export function canPlay(state, sideKey, card) {
  const side = state[sideKey];
  return state.phase === 'play' && state.turn === sideKey && !state.winner
    && card.design.cost <= side.lanterns;
}

/**
 * Play a card from a side's hand. Returns a report the renderer animates:
 * { card, resonance, combo, damage, soaked, healed, shielded, drawn } or null.
 */
export function playCard(state, sideKey, uid) {
  const side = state[sideKey];
  const foe = sideKey === 'player' ? state.warden : state.player;
  const index = side.hand.findIndex((c) => c.uid === uid);
  if (index === -1) return null;
  const card = side.hand[index];
  if (!canPlay(state, sideKey, card)) return null;
  side.hand.splice(index, 1);
  side.lanterns -= card.design.cost;
  side.discard.push(card);

  const suitCount = (side.suitsThisTurn[card.design.suit] || 0) + 1;
  side.suitsThisTurn[card.design.suit] = suitCount;
  side.cardsThisTurn += 1;
  const resonance = suitCount >= 2 ? RULES.resonanceBonus : 0;

  const fx = card.design.fx;
  const report = {
    card, sideKey, resonance, combo: false,
    damage: 0, soaked: 0, healed: 0, shielded: 0, drawn: 0, burned: 0,
  };
  // Resonance lifts the card's main number: damage first, else shield, else healing.
  const mainKey = fx.dmg ? 'dmg' : fx.shield ? 'shield' : fx.heal ? 'heal' : null;
  const value = (key) => (fx[key] || 0) + (key === mainKey ? resonance : 0);

  if (fx.dmg) {
    const hit = applyDamage(state, foe, value('dmg'));
    report.damage = hit.dealt;
    report.soaked = hit.soaked;
    if (sideKey === 'player') {
      state.stats.damage += hit.dealt + hit.soaked;
      state.stats.biggestHit = Math.max(state.stats.biggestHit, value('dmg'));
      state.score += (hit.dealt + hit.soaked) * 10;
    }
  }
  if (fx.shield) {
    report.shielded = value('shield');
    side.shield += report.shielded;
  }
  if (fx.heal) {
    const before = side.life;
    side.life = Math.min(side.maxLife, side.life + value('heal'));
    report.healed = side.life - before;
  }
  if (fx.burn) {
    report.burned = fx.burn;
    foe.burn += fx.burn;
  }
  if (fx.energy) side.lanterns += fx.energy;
  if (fx.draw) report.drawn = drawCards(state, side, fx.draw);

  if (suitCount >= 3 && !side.comboDone) {
    side.comboDone = true;
    report.combo = true;
    if (sideKey === 'player') {
      state.stats.combos += 1;
      state.score += RULES.comboScore;
    }
    logLine(state, `Harbour Resonance! ${side.name} plays three ${card.design.suit} cards.`);
  }
  if (sideKey === 'player') state.stats.played += 1;
  state.lastPlayed = report;
  logLine(state, describePlay(side, card, report));
  checkWinner(state);
  return report;
}

function describePlay(side, card, report) {
  const bits = [];
  if (report.damage || report.soaked) bits.push(`${report.damage + report.soaked} damage`);
  if (report.shielded) bits.push(`+${report.shielded} shield`);
  if (report.healed) bits.push(`+${report.healed} life`);
  if (report.burned) bits.push(`burn ${report.burned}`);
  if (report.drawn) bits.push(`draw ${report.drawn}`);
  const res = report.resonance ? ' (resonance +1)' : '';
  return `${side.name} plays ${card.design.name}${res}${bits.length ? ` — ${bits.join(', ')}` : ''}.`;
}

/** End the current turn and begin the other side's. Round ticks after the Warden. */
export function endTurn(state) {
  if (state.winner) return [];
  if (state.turn === 'player') return beginTurn(state, 'warden');
  state.round += 1;
  if (state.round > 1) state.score += 5;
  return beginTurn(state, 'player');
}

/**
 * The Harbor Warden's brain. Scores every affordable card: lethal first, healing
 * when hurt, shield when exposed, damage otherwise, draw/energy to keep going.
 * aiSmart blends the best move with a random affordable one.
 */
export function chooseAiCard(state) {
  const ai = state.warden;
  const foe = state.player;
  const affordable = ai.hand.filter((c) => c.design.cost <= ai.lanterns);
  if (affordable.length === 0) return null;
  const scored = affordable.map((card) => {
    const fx = card.design.fx;
    let score = card.design.cost * 1.2;
    if (fx.dmg) {
      score += fx.dmg * 2;
      if (fx.dmg >= foe.life + foe.shield) score += 100; // lethal
      if (fx.burn) score += fx.burn * 1.5;
    }
    if (fx.heal) score += ai.life <= ai.maxLife * 0.45 ? fx.heal * 2.2 : fx.heal * 0.3;
    if (fx.shield) score += ai.shield === 0 ? fx.shield * 1.1 : fx.shield * 0.4;
    if (fx.draw) score += fx.draw * 1.6;
    if (fx.energy) score += 2.5;
    if ((ai.suitsThisTurn[card.design.suit] || 0) >= 1) score += 2; // chase resonance
    if (ai.life <= 8 && fx.dmg && !fx.heal && !fx.shield) score -= 2;
    return { card, score };
  }).sort((a, b) => b.score - a.score);
  if (state.random() > state.difficulty.aiSmart && scored.length > 1) {
    return scored[Math.floor(state.random() * scored.length)].card;
  }
  // A careful Warden holds a heal while nearly full instead of wasting it.
  const best = scored[0].card;
  if (best.design.fx.heal && !best.design.fx.dmg && ai.life > ai.maxLife - 2
      && scored.length > 1) return scored[1].card;
  return best;
}

/** Final score with the win bonus folded in (life kept, rounds spared). */
export function finalScore(state) {
  let total = state.score;
  if (state.winner === 'player') {
    total += 200 + state.player.life * 10 + Math.max(0, 12 - state.round) * 15;
  }
  return total;
}
