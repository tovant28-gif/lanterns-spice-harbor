// Boot and game flow: title → duel → win/loss, the Warden's animated turn,
// keyboard + mouse input, and the deterministic screenshot scenes.
//
// ?seed=N fixes both shuffles. ?shot=title|table|win|loss (with &seed=N) stages
// that scene by playing the real engine forward, paints it and sets
// window.__shotReady so a headless browser can photograph the actual game.
import { BEST_KEY } from './config.js';
import {
  beginTurn, chooseAiCard, createGame, endTurn, finalScore, logLine, playCard,
} from './engine.js';
import { floater, hideOverlay, render, showEnd, showHelp, showTitle } from './render.js';
import { isMuted, setMuted, sfx } from './audio.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const baseSeed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

let state = createGame(baseSeed, 'storm');
let banner = '';
let busy = false;
let helpOpen = false;

function readBest() {
  try { return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0; }
  catch { return 0; }
}
function saveBest(value) {
  try { window.localStorage.setItem(BEST_KEY, String(value)); } catch { /* private window */ }
}

function paint() {
  render(state, { onPlay: playFromHand, banner, busy });
}

function fitStage() {
  const stage = document.getElementById('stage');
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
}
window.addEventListener('resize', fitStage);
fitStage();

function announceReport(report) {
  const foeIsWarden = report.sideKey === 'player';
  if (report.combo) {
    banner = '✦ HARBOUR RESONANCE! ✦';
    floater('COMBO +15', 'combo', foeIsWarden);
    sfx.combo();
  } else if (report.resonance) banner = `${report.card.design.name} resonates +1!`;
  else banner = `${report.sideKey === 'player' ? 'You play' : 'Warden plays'} ${report.card.design.name}`;
  if (report.damage || report.soaked) {
    floater(`−${report.damage + report.soaked} ♥`, 'damage', foeIsWarden);
    sfx.hit(report.damage + report.soaked >= 8);
  }
  if (report.shielded) { floater(`+${report.shielded} 🛡`, 'shield', !foeIsWarden); sfx.shield(); }
  if (report.healed) { floater(`+${report.healed} ♥`, 'heal', !foeIsWarden); sfx.heal(); }
  if (report.drawn) sfx.draw();
  if (!report.damage && !report.shielded && !report.healed) sfx.play();
}

function finishIfOver() {
  if (!state.winner) return false;
  busy = false;
  banner = state.winner === 'player' ? '🏮 The harbour glows — you win!' : '🌑 Your light goes out…';
  const score = finalScore(state);
  const best = readBest();
  if (score > best) saveBest(score);
  paint();
  if (state.winner === 'player') sfx.win(); else sfx.lose();
  window.setTimeout(() => showEnd(state, Math.max(best, score), () => startDuel(state.difficultyKey)), 900);
  return true;
}

function playFromHand(card) {
  if (busy || state.phase !== 'play' || state.turn !== 'player') return;
  const report = playCard(state, 'player', card.uid);
  if (!report) { sfx.denied(); banner = 'Not enough lanterns for that card.'; paint(); return; }
  announceReport(report);
  paint();
  finishIfOver();
}

function wardenTurn() {
  busy = true;
  banner = "The Harbor Warden studies the tide…";
  paint();
  const step = () => {
    if (state.winner) { finishIfOver(); return; }
    const card = chooseAiCard(state);
    if (!card) {
      const notes = endTurn(state);
      busy = false;
      banner = notes.length ? notes[0] : `Round ${state.round} — your turn, Lantern Keeper.`;
      sfx.turn();
      paint();
      finishIfOver();
      return;
    }
    const report = playCard(state, 'warden', card.uid);
    if (report) announceReport(report);
    paint();
    if (finishIfOver()) return;
    window.setTimeout(step, 850);
  };
  window.setTimeout(step, 750);
}

function endPlayerTurn() {
  if (busy || state.phase !== 'play' || state.turn !== 'player' || state.winner) return;
  const notes = endTurn(state);
  banner = notes.length ? notes[0] : "Warden's turn…";
  sfx.flip();
  paint();
  if (!finishIfOver()) wardenTurn();
}

function startDuel(difficultyKey) {
  const seed = shot ? baseSeed : Math.floor(Math.random() * 4294967296);
  state = createGame(seed, difficultyKey);
  state.phase = 'play';
  busy = false;
  helpOpen = false;
  hideOverlay();
  beginTurn(state, 'player');
  logLine(state, `The duel begins on ${state.difficulty.name}. Keep your light burning!`);
  banner = 'Your turn — play glowing cards, then End turn.';
  paint();
  sfx.turn();
}

function toTitle() {
  state = createGame(baseSeed, 'storm');
  state.phase = 'title';
  busy = false;
  banner = '';
  beginTurn(state, 'player');
  paint();
  showTitle(readBest(), startDuel);
}

/* ---------- screenshot scenes: the real engine, played forward ---------- */

function greedyCard(side) {
  const affordable = side.hand.filter((c) => c.design.cost <= side.lanterns);
  if (!affordable.length) return null;
  return affordable.sort((a, b) => (b.design.power + b.design.cost) - (a.design.power + a.design.cost))[0];
}

function autoTurn(sideKey) {
  let guard = 0;
  while (!state.winner && guard < 12) {
    guard += 1;
    const card = sideKey === 'warden' ? chooseAiCard(state) : greedyCard(state.player);
    if (!card) break;
    if (!playCard(state, sideKey, card.uid)) break;
  }
  if (!state.winner) endTurn(state);
}

function stageTable() {
  state = createGame(baseSeed, 'storm');
  state.phase = 'play';
  beginTurn(state, 'player');
  logLine(state, 'The duel begins on Storm. Keep your light burning!');
  // Three full rounds of real play, then stop mid-turn in round 4 with a card
  // on the table and resonance lit, so the cover shows the whole game at once.
  for (let round = 0; round < 3 && !state.winner; round += 1) {
    autoTurn('player');
    if (!state.winner) autoTurn('warden');
  }
  if (state.winner) { // a freak seed: restage gentler so the table is mid-duel
    state = createGame(baseSeed + 7, 'calm');
    state.phase = 'play';
    beginTurn(state, 'player');
    autoTurn('player'); autoTurn('warden');
  }
  // Play up to two cards this turn, preferring a same-suit pair for resonance.
  const bySuit = {};
  for (const card of state.player.hand) (bySuit[card.design.suit] ||= []).push(card);
  const pair = Object.values(bySuit).find((cards) => cards.length >= 2
    && cards[0].design.cost + cards[1].design.cost <= state.player.lanterns);
  if (pair) { playCard(state, 'player', pair[0].uid); playCard(state, 'player', pair[1].uid); }
  else { const card = greedyCard(state.player); if (card) playCard(state, 'player', card.uid); }
  banner = `Round ${state.round} — your turn, Lantern Keeper.`;
}

function forceCard(side, designId) {
  const zones = [side.hand, side.deck, side.discard];
  for (const zone of zones) {
    const index = zone.findIndex((c) => c.design.id === designId);
    if (index !== -1) {
      const [card] = zone.splice(index, 1);
      side.hand.unshift(card);
      return card;
    }
  }
  return side.hand[0];
}

function stageEnd(won) {
  stageTable();
  if (won) {
    state.warden.life = 6;
    state.warden.shield = 0;
    state.player.lanterns = 6;
    const card = forceCard(state.player, 'starfall');
    const report = playCard(state, 'player', card.uid);
    if (report) banner = 'Starfall! The Warden\'s light goes out.';
  } else {
    state.player.life = 5;
    state.player.shield = 0;
    state.turn = 'warden';
    state.warden.lanterns = 6;
    state.warden.maxLanterns = 6;
    const card = forceCard(state.warden, 'monsoon-surge');
    const report = playCard(state, 'warden', card.uid);
    if (report) banner = 'Monsoon Surge overwhelms your harbour…';
  }
  paint();
  showEnd(state, readBest(), () => startDuel(state.difficultyKey));
}

function runShot(name) {
  if (name === 'title') toTitle();
  else if (name === 'win') stageEnd(true);
  else if (name === 'loss') stageEnd(false);
  else { stageTable(); paint(); }
  let painted = 0;
  const tick = () => {
    painted += 1;
    if (painted < 3) requestAnimationFrame(tick);
    else window.__shotReady = true;
  };
  requestAnimationFrame(tick);
}

/* ---------- input ---------- */

document.getElementById('btn-end').addEventListener('click', endPlayerTurn);
document.getElementById('btn-restart').addEventListener('click', () => {
  if (state.phase === 'play') startDuel(state.difficultyKey); else toTitle();
});
document.getElementById('btn-mute').addEventListener('click', (event) => {
  setMuted(!isMuted());
  event.currentTarget.textContent = isMuted() ? '♪ Muted' : '♪ Sound';
});
document.getElementById('btn-help').addEventListener('click', () => {
  if (helpOpen) return;
  helpOpen = true;
  showHelp(() => {
    helpOpen = false;
    if (state.phase === 'title') showTitle(readBest(), startDuel);
    else if (state.winner) showEnd(state, readBest(), () => startDuel(state.difficultyKey));
    else hideOverlay();
  });
});

window.addEventListener('keydown', (event) => {
  if (event.repeat) return;
  const code = event.code;
  if (code === 'KeyM') { document.getElementById('btn-mute').click(); return; }
  if (code === 'KeyH') { document.getElementById('btn-help').click(); return; }
  if (code === 'KeyR' && state.phase === 'play') { startDuel(state.difficultyKey); return; }
  if (state.phase === 'title' && (code === 'Space' || code === 'Enter')) {
    event.preventDefault(); startDuel('storm'); return;
  }
  if (state.winner && (code === 'Space' || code === 'Enter')) {
    event.preventDefault(); startDuel(state.difficultyKey); return;
  }
  if (code === 'Space' || code === 'Enter') { event.preventDefault(); endPlayerTurn(); return; }
  const digit = /^Digit([1-8])$/.exec(code);
  if (digit) {
    const card = state.player.hand[Number(digit[1]) - 1];
    if (card) playFromHand(card);
  }
});

if (shot) runShot(shot);
else toTitle();
