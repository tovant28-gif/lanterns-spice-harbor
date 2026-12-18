// Headless logic tests for the duel engine: node tests/selftest.mjs
import assert from 'node:assert/strict';
import { CARD_DESIGNS, RULES } from '../game/src/config.js';
import {
  applyDamage, beginTurn, buildDeck, canPlay, chooseAiCard, createGame,
  createRandom, drawCards, endTurn, finalScore, lanternsForRound, playCard,
} from '../game/src/engine.js';

let passed = 0;
function check(name, fn) {
  fn();
  passed += 1;
  console.log(`ok ${passed} - ${name}`);
}

check('deck holds every design copy and shuffles deterministically', () => {
  const total = CARD_DESIGNS.reduce((sum, d) => sum + d.copies, 0);
  const a = buildDeck(createRandom(42)).map((c) => c.design.id);
  const b = buildDeck(createRandom(42)).map((c) => c.design.id);
  assert.equal(a.length, total);
  assert.deepEqual(a, b);
  assert.ok(total >= 36, 'a real deck, not a handful of cards');
});

check('every card has a cost, power, suit and readable text', () => {
  for (const design of CARD_DESIGNS) {
    assert.ok(design.cost >= 0 && design.cost <= 4, design.id);
    assert.ok(design.power >= 1, design.id);
    assert.ok(design.text.length > 8, design.id);
  }
});

check('opening hands and lantern growth follow the rules', () => {
  const state = createGame(7, 'storm');
  assert.equal(state.player.hand.length, RULES.openingHand);
  assert.equal(state.warden.hand.length, RULES.openingHand);
  assert.equal(lanternsForRound(1), 3);
  assert.equal(lanternsForRound(3), 4);
  assert.equal(lanternsForRound(9), 6);
  assert.equal(lanternsForRound(99), 6);
});

check('difficulty changes the Warden life and lanterns', () => {
  assert.equal(createGame(1, 'calm').warden.life, 22);
  assert.equal(createGame(1, 'tempest').warden.life, 30);
  const state = createGame(1, 'tempest');
  state.phase = 'play';
  beginTurn(state, 'warden');
  assert.equal(state.warden.lanterns, 4);
});

check('playing a card pays lanterns, discards and deals damage through shield', () => {
  const state = createGame(3, 'storm');
  state.phase = 'play';
  beginTurn(state, 'player');
  const dart = state.player.deck.find((c) => c.design.id === 'ember-dart');
  state.player.hand = [dart];
  state.warden.shield = 2;
  const report = playCard(state, 'player', dart.uid);
  assert.equal(report.soaked, 2);
  assert.equal(report.damage, 1);
  assert.equal(state.warden.life, 25);
  assert.equal(state.player.lanterns, 2);
  assert.equal(state.player.discard.length, 1);
  assert.equal(state.score, 30);
});

check('unaffordable and out-of-turn cards refuse to play', () => {
  const state = createGame(3, 'storm');
  state.phase = 'play';
  beginTurn(state, 'player');
  const starfall = state.player.deck.find((c) => c.design.id === 'starfall');
  state.player.hand = [starfall];
  assert.equal(canPlay(state, 'player', starfall), false);
  assert.equal(playCard(state, 'player', starfall.uid), null);
  assert.equal(playCard(state, 'warden', state.warden.hand[0].uid), null);
});

check('resonance lifts the second same-suit card and three make a combo', () => {
  const state = createGame(5, 'storm');
  state.phase = 'play';
  beginTurn(state, 'player');
  state.player.lanterns = 9;
  const darts = state.player.deck.filter((c) => c.design.id === 'ember-dart').slice(0, 3);
  state.player.hand = [...darts];
  const first = playCard(state, 'player', darts[0].uid);
  const second = playCard(state, 'player', darts[1].uid);
  const third = playCard(state, 'player', darts[2].uid);
  assert.equal(first.resonance, 0);
  assert.equal(second.resonance, 1);
  assert.equal(second.damage + second.soaked, 4);
  assert.equal(third.combo, true);
  assert.equal(state.stats.combos, 1);
});

check('shield, heal caps, burn ticks and draw all resolve', () => {
  const state = createGame(9, 'storm');
  state.phase = 'play';
  beginTurn(state, 'player');
  state.player.lanterns = 9;
  state.player.life = 25;
  const mend = state.player.deck.find((c) => c.design.id === 'tide-blessing');
  state.player.hand = [mend];
  const report = playCard(state, 'player', mend.uid);
  assert.equal(report.healed, 1, 'heal caps at max life');
  assert.equal(report.drawn, 1);
  state.warden.burn = 2;
  endTurn(state);
  assert.equal(state.warden.life, 24, 'burn ticked at Warden turn start');
  assert.equal(state.warden.burn, 0);
});

check('empty deck reshuffles the discard pile and hand limit holds', () => {
  const state = createGame(11, 'storm');
  state.player.deck = [];
  state.player.discard = state.player.hand.splice(0, 3);
  const drawn = drawCards(state, state.player, 2);
  assert.equal(drawn, 2);
  state.player.hand = Array.from({ length: RULES.handLimit }, (_, i) => state.player.deck[i]);
  assert.equal(drawCards(state, state.player, 3), 0);
});

check('the Warden AI takes lethal and never picks an unaffordable card', () => {
  const state = createGame(13, 'tempest');
  state.phase = 'play';
  state.turn = 'warden';
  state.warden.lanterns = 6;
  state.player.life = 4;
  state.player.shield = 0;
  const volley = state.warden.deck.find((c) => c.design.id === 'spice-volley');
  const guard = state.warden.deck.find((c) => c.design.id === 'harbour-guard');
  state.warden.hand = [guard, volley];
  assert.equal(chooseAiCard(state).design.id, 'spice-volley');
  state.warden.lanterns = 0;
  assert.equal(chooseAiCard(state), null);
});

check('a full simulated duel always ends with a winner', () => {
  for (const seed of [1, 2, 3, 4, 5, 99]) {
    const state = createGame(seed, 'storm');
    state.phase = 'play';
    beginTurn(state, 'player');
    let guard = 0;
    while (!state.winner && guard < 400) {
      guard += 1;
      const sideKey = state.turn;
      const side = state[sideKey];
      let cardGuard = 0;
      while (!state.winner && cardGuard < 12) {
        cardGuard += 1;
        const card = sideKey === 'warden'
          ? chooseAiCard(state)
          : side.hand.filter((c) => c.design.cost <= side.lanterns)
            .sort((a, b) => b.design.power - a.design.power)[0];
        if (!card || !playCard(state, sideKey, card.uid)) break;
      }
      if (!state.winner) endTurn(state);
    }
    assert.ok(state.winner, `seed ${seed} finished in ${guard} turns`);
    assert.ok(state.round >= 2 && state.round <= 40, `seed ${seed} round ${state.round}`);
  }
});

check('win and loss set phase, winner and final score', () => {
  const state = createGame(17, 'storm');
  state.phase = 'play';
  applyDamage(state, state.warden, 999);
  assert.equal(state.winner, 'player');
  assert.equal(state.phase, 'over');
  assert.ok(finalScore(state) > 200);
  const lost = createGame(17, 'storm');
  lost.phase = 'play';
  applyDamage(lost, lost.player, 999);
  assert.equal(lost.winner, 'warden');
});

console.log(`\n${passed} passed, 0 failed`);
