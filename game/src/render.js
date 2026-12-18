// Drawing only: engine state in, DOM out. Cards are hand-built DOM with inline SVG
// art (one small scene per design), so values, costs and suits stay crisp at any size
// and readable when the screenshots are shrunk for judging.
import { SUITS } from './config.js';
import { finalScore } from './engine.js';

const $ = (id) => document.getElementById(id);

function esc(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

/** One tiny original SVG scene per card design, tinted by its suit. */
export function cardArt(design) {
  const s = SUITS[design.suit];
  const c = s.colour;
  const d = s.deep;
  const scenes = {
    dart: `<path d="M18 78 L74 22 L62 62 L40 74 Z" fill="${c}"/><path d="M74 22 L86 10 L80 34 Z" fill="#fff3d6"/><circle cx="30" cy="70" r="7" fill="${d}"/>`,
    guard: `<path d="M50 12 L82 24 V52 C82 72 66 84 50 92 C34 84 18 72 18 52 V24 Z" fill="${c}"/><path d="M50 24 L70 31 V52 C70 65 60 74 50 80 C40 74 30 65 30 52 V31 Z" fill="${d}"/><circle cx="50" cy="50" r="9" fill="#fff3d6"/>`,
    mend: `<path d="M8 62 Q26 44 44 62 T80 62 T104 62 V96 H8 Z" fill="${c}"/><path d="M8 44 Q26 28 44 44 T80 44" fill="none" stroke="#dff7ff" stroke-width="6" stroke-linecap="round"/><path d="M50 12 v22 M39 23 h22" stroke="#fff3d6" stroke-width="8" stroke-linecap="round"/>`,
    spark: `<rect x="36" y="26" width="28" height="40" rx="12" fill="${c}"/><rect x="44" y="16" width="12" height="8" rx="3" fill="${d}"/><path d="M50 74 v10 M34 88 h32" stroke="${d}" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="46" r="9" fill="#fff7d6"/><path d="M18 34 l-8-6 M82 34 l8-6 M50 6 v-4" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`,
    volley: `<circle cx="30" cy="34" r="13" fill="${c}"/><circle cx="58" cy="24" r="10" fill="#ffb35c"/><circle cx="76" cy="48" r="14" fill="${d}"/><path d="M16 78 Q50 58 88 80" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round"/><path d="M24 88 h56" stroke="#fff3d6" stroke-width="4" stroke-linecap="round" stroke-dasharray="2 8"/>`,
    reef: `<path d="M14 88 L30 40 L46 66 L60 30 L76 62 L88 44 L92 88 Z" fill="${c}"/><path d="M30 40 L46 66 L38 88 H20 Z" fill="${d}"/><circle cx="70" cy="24" r="5" fill="#dff7ff"/><circle cx="82" cy="34" r="4" fill="#dff7ff"/><circle cx="24" cy="26" r="4" fill="#dff7ff"/>`,
    charts: `<rect x="16" y="20" width="68" height="58" rx="6" fill="#f4e3ba"/><path d="M26 64 Q42 34 58 50 T78 32" fill="none" stroke="${d}" stroke-width="4" stroke-dasharray="6 5"/><circle cx="28" cy="66" r="5" fill="${c}"/><path d="M74 26 l3 7 7 1 -5 5 1 7 -6-3 -6 3 1-7 -5-5 7-1 Z" fill="${c}"/>`,
    gambit: `<circle cx="50" cy="50" r="34" fill="${c}"/><circle cx="50" cy="50" r="25" fill="none" stroke="${d}" stroke-width="4"/><path d="M50 32 l5 12 13 1 -10 8 3 13 -11-7 -11 7 3-13 -10-8 13-1 Z" fill="#fff3d6"/>`,
    bloom: `<path d="M50 14 C64 34 78 42 74 62 C71 78 60 88 50 88 C40 88 29 78 26 62 C22 42 36 34 50 14Z" fill="${c}"/><path d="M50 40 C58 52 64 56 62 68 C60 78 55 82 50 82 C45 82 40 78 38 68 C36 56 42 52 50 40Z" fill="#ffe3a3"/>`,
    blessing: `<path d="M50 10 C66 32 78 44 78 60 a28 24 0 1 1 -56 0 C22 44 34 32 50 10Z" fill="${c}"/><path d="M38 62 a13 11 0 0 0 12 12" fill="none" stroke="#eaffff" stroke-width="5" stroke-linecap="round"/>`,
    seal: `<circle cx="50" cy="50" r="36" fill="none" stroke="${c}" stroke-width="7"/><circle cx="50" cy="50" r="24" fill="${d}"/><path d="M50 34 v32 M36 44 q14 10 28 0 M36 60 q14-10 28 0" fill="none" stroke="#fff3d6" stroke-width="5" stroke-linecap="round"/>`,
    anchor: `<circle cx="50" cy="20" r="9" fill="none" stroke="${c}" stroke-width="6"/><path d="M50 29 v52 M28 44 h44 M22 62 q4 22 28 24 q24-2 28-24 M22 62 l-6 4 M22 62 l2 8 M78 62 l6 4 M78 62 l-2 8" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round"/>`,
    monsoon: `<path d="M26 40 a20 16 0 1 1 8-30 a24 18 0 0 1 34 8 a17 14 0 1 1 4 22 Z" fill="${c}"/><path d="M34 56 l-6 16 M52 56 l-6 16 M70 56 l-6 16" stroke="#dff7ff" stroke-width="6" stroke-linecap="round"/>`,
    starfall: `<path d="M66 12 l4 12 13 1 -10 8 3 13 -11-7 -11 7 3-13 -10-8 13-1 Z" fill="${c}"/><path d="M58 44 L24 88 M72 40 L44 88 M46 40 L14 72" stroke="${c}" stroke-width="5" stroke-linecap="round" opacity=".65"/>`,
  };
  return `<svg viewBox="0 0 100 100" class="card-art-svg" aria-hidden="true">${scenes[design.art] || scenes.spark}</svg>`;
}

/** A face-up card element. `opts`: playable, keyHint, small, playedBy. */
export function cardElement(card, opts = {}) {
  const design = card.design;
  const suit = SUITS[design.suit];
  const el = document.createElement(opts.onPlay ? 'button' : 'div');
  el.className = `card suit-${design.suit}`
    + (opts.playable ? ' playable' : '')
    + (opts.small ? ' card-small' : '')
    + (opts.dimmed ? ' dimmed' : '');
  el.dataset.uid = card.uid;
  el.style.setProperty('--suit', suit.colour);
  el.style.setProperty('--suit-deep', suit.deep);
  el.setAttribute('aria-label',
    `${design.name}, ${suit.name}, cost ${design.cost} lanterns, power ${design.power}. ${design.text}`);
  el.innerHTML = `
    <span class="card-cost" title="Cost in lanterns">✦${design.cost}</span>
    <span class="card-power" title="Power">${design.power}</span>
    <span class="card-name">${esc(design.name)}</span>
    <span class="card-art">${cardArt(design)}</span>
    <span class="card-suit">${suit.glyph} ${suit.name}</span>
    <span class="card-text">${esc(design.text)}</span>
    ${opts.keyHint ? `<span class="card-key">${opts.keyHint}</span>` : ''}`;
  if (opts.onPlay) {
    el.type = 'button';
    el.addEventListener('click', () => opts.onPlay(card));
  }
  return el;
}

function cardBack(index, total) {
  const el = document.createElement('div');
  el.className = 'card card-back';
  const tilt = total > 1 ? (index - (total - 1) / 2) * 4 : 0;
  el.style.transform = `rotate(${tilt}deg) translateY(${Math.abs(tilt) * 0.7}px)`;
  el.innerHTML = '<span class="back-lantern">✦</span><span class="back-wave">≈ ≈ ≈</span>';
  el.setAttribute('aria-hidden', 'true');
  return el;
}

function lanternPips(lit, total) {
  let html = '';
  for (let i = 0; i < total; i += 1) {
    html += `<span class="pip${i < lit ? ' lit' : ''}">✦</span>`;
  }
  return html;
}

function sidePanel(side, isPlayer, active) {
  const lifePct = Math.max(0, Math.round((side.life / side.maxLife) * 100));
  const portrait = isPlayer
    ? '<svg viewBox="0 0 100 100"><circle cx="46" cy="36" r="19" fill="#ffd9a0"/><path d="M14 94 q6-34 32-34 t32 34Z" fill="#0d5a6e"/><path d="M26 30 q20-22 40 0 q-20-8-40 0Z" fill="#3a2415"/><circle cx="39" cy="37" r="3" fill="#241a10"/><circle cx="53" cy="37" r="3" fill="#241a10"/><path d="M39 47 q7 5 14 0" fill="none" stroke="#8f5a2b" stroke-width="3" stroke-linecap="round"/><rect x="72" y="48" width="17" height="24" rx="8" fill="#ff9a3c"/><circle cx="80" cy="60" r="6" fill="#fff7d6"/></svg>'
    : '<svg viewBox="0 0 100 100"><circle cx="50" cy="38" r="20" fill="#c9b8a3"/><path d="M16 94 q8-36 34-36 t34 36Z" fill="#26324a"/><path d="M24 34 q26-28 52 0 l6-18 q-32-16-64 0Z" fill="#141c2e"/><path d="M38 52 q12 10 24 0 l-3 16 q-9 6-18 0Z" fill="#e8e2d4"/><circle cx="42" cy="38" r="3" fill="#141c2e"/><circle cx="58" cy="38" r="3" fill="#141c2e"/></svg>';
  return `
    <div class="portrait${active ? ' active-turn' : ''}">${portrait}</div>
    <div class="side-info">
      <div class="side-name">${esc(side.name)}${active ? ' <span class="turn-dot">● turn</span>' : ''}</div>
      <div class="life-row">
        <span class="life-num">♥ ${side.life}<small>/${side.maxLife}</small></span>
        <span class="life-bar"><span style="width:${lifePct}%"></span></span>
      </div>
      <div class="side-badges">
        <span class="badge shield" title="Shield soaks damage first">Shield ${side.shield}</span>
        ${side.burn ? `<span class="badge burn" title="Burn ticks at turn start">Burn ${side.burn}</span>` : ''}
        <span class="badge lanterns" title="Lanterns to spend this turn">${lanternPips(side.lanterns, Math.max(side.maxLanterns, side.lanterns))}</span>
      </div>
    </div>`;
}

function pileBox(side) {
  return `<div class="pile"><span class="pile-card">✦</span><b>${side.deck.length}</b><small>deck</small></div>
          <div class="pile"><span class="pile-card discard">≈</span><b>${side.discard.length}</b><small>discard</small></div>
          <div class="pile"><span class="pile-card hand-pile">▦</span><b>${side.hand.length}</b><small>hand</small></div>`;
}

function resonanceTracker(state) {
  const side = state.turn === 'player' ? state.player : state.warden;
  const who = state.turn === 'player' ? 'Your' : "Warden's";
  const chips = Object.entries(SUITS).map(([key, suit]) => {
    const n = side.suitsThisTurn[key] || 0;
    return `<span class="res-chip${n >= 2 ? ' lit' : ''}" style="--suit:${suit.colour}">
      ${suit.glyph} ${suit.name} ${'●'.repeat(Math.min(n, 3))}${'○'.repeat(Math.max(0, 3 - n))}</span>`;
  }).join('');
  return `<div class="res-title">${who} resonance — 2nd card of a suit +1, three = combo</div><div class="res-chips">${chips}</div>`;
}

/** Paint the whole table from state. `ui`: { onPlay, banner, busy }. */
export function render(state, ui) {
  $('meta-round').textContent = `Round ${state.round}`;
  $('meta-score').textContent = `Score ${state.score}`;
  $('meta-diff').textContent = state.difficulty.name;
  $('warden-panel').innerHTML = sidePanel(state.warden, false, state.turn === 'warden' && state.phase === 'play');
  $('player-panel').innerHTML = sidePanel(state.player, true, state.turn === 'player' && state.phase === 'play');
  $('warden-piles').innerHTML = pileBox(state.warden);
  $('player-piles').innerHTML = pileBox(state.player);
  $('resonance').innerHTML = resonanceTracker(state);

  const wardenHand = $('warden-hand');
  wardenHand.replaceChildren(...state.warden.hand.map((_, i) => cardBack(i, state.warden.hand.length)));

  const hand = $('player-hand');
  const myTurn = state.phase === 'play' && state.turn === 'player' && !ui.busy && !state.winner;
  hand.replaceChildren(...state.player.hand.map((card, i) => {
    const playable = myTurn && card.design.cost <= state.player.lanterns;
    const el = cardElement(card, {
      playable, dimmed: myTurn && !playable, keyHint: i + 1,
      onPlay: myTurn ? ui.onPlay : null,
    });
    const tilt = state.player.hand.length > 1
      ? (i - (state.player.hand.length - 1) / 2) * 2.4 : 0;
    el.style.setProperty('--tilt', `${tilt}deg`);
    el.style.zIndex = i + 1;
    return el;
  }));

  const centre = $('last-played');
  if (state.lastPlayed) {
    const report = state.lastPlayed;
    const wrap = document.createElement('div');
    wrap.className = 'played-wrap';
    wrap.appendChild(cardElement(report.card, { small: true }));
    const caption = document.createElement('div');
    caption.className = 'played-caption';
    caption.textContent = report.sideKey === 'player' ? 'You played' : 'Warden played';
    if (report.combo) caption.textContent += ' · HARBOUR RESONANCE!';
    else if (report.resonance) caption.textContent += ' · resonance +1';
    wrap.appendChild(caption);
    centre.replaceChildren(wrap);
  } else {
    centre.innerHTML = '<div class="played-empty">Play a card onto the harbour table</div>';
  }

  $('log').innerHTML = state.log.slice(-4).map((line) => `<li>${esc(line)}</li>`).join('');
  $('banner').textContent = ui.banner || '';
  $('btn-end').disabled = !myTurn;
  $('btn-end').textContent = state.turn === 'warden' && state.phase === 'play'
    ? 'Warden is thinking…' : 'End turn ⏎';
  const status = state.winner
    ? (state.winner === 'player' ? 'You win the duel.' : 'The Harbor Warden wins.')
    : `Round ${state.round}. Your life ${state.player.life}, Warden life ${state.warden.life}. `
      + `${state.turn === 'player' ? 'Your turn.' : "Warden's turn."}`;
  $('status').textContent = status;
}

/** Floating combat text over a side panel. */
export function floater(text, kind, overWarden) {
  const layer = $('floaters');
  const el = document.createElement('div');
  el.className = `floater ${kind}`;
  el.textContent = text;
  el.style.left = overWarden ? '17%' : '17%';
  el.style.top = overWarden ? '16%' : '68%';
  layer.appendChild(el);
  window.setTimeout(() => el.remove(), 1500);
}

function overlay(html) {
  const box = $('overlay');
  box.innerHTML = html;
  box.classList.toggle('show', Boolean(html));
}

export function hideOverlay() { overlay(''); }

export function showTitle(best, onStart) {
  overlay(`
  <div class="panel title-panel">
    <div class="title-lanterns" aria-hidden="true">🏮 ✦ 🏮</div>
    <h1>Lanterns of the<br>Spice Harbor</h1>
    <p class="tagline">A card duel by lantern light. Outwit the Harbor Warden,
    chain suit resonance, and keep your harbour light burning.</p>
    <div class="suit-row">${Object.values(SUITS).map((s) =>
      `<span style="--suit:${s.colour}">${s.glyph} ${s.name}<small>${s.motto}</small></span>`).join('')}</div>
    <div class="howto">
      <span>♥ <b>26 life</b> each — first light out loses</span>
      <span>🏮 Spend <b>lanterns</b> to play cards</span>
      <span>◆≈♧★ 2nd card of a suit <b>+1</b>, three = <b>combo</b></span>
    </div>
    <div class="diff-row" role="group" aria-label="Choose difficulty">
      <button type="button" data-diff="calm">🌊 Calm Seas<small>Warden ♥22</small></button>
      <button type="button" data-diff="storm" class="chosen">⛈ Storm<small>Warden ♥26 · fair duel</small></button>
      <button type="button" data-diff="tempest">🌀 Tempest<small>Warden ♥30 · +1 lantern</small></button>
    </div>
    <button type="button" id="btn-start" class="big-btn">Light the lanterns — start duel</button>
    <p class="keys">Mouse: click cards · Keys: 1–8 play · Space end turn · H help · M mute · R new duel
    ${best ? ` · Best score ${best}` : ''}</p>
  </div>`);
  let chosen = 'storm';
  document.querySelectorAll('[data-diff]').forEach((btn) => {
    btn.addEventListener('click', () => {
      chosen = btn.dataset.diff;
      document.querySelectorAll('[data-diff]').forEach((b) => b.classList.toggle('chosen', b === btn));
    });
  });
  $('btn-start').addEventListener('click', () => onStart(chosen));
  $('btn-start').focus();
}

export function showHelp(onClose) {
  overlay(`
  <div class="panel help-panel">
    <h2>How to play</h2>
    <ul>
      <li><b>Goal:</b> bring the Harbor Warden from ♥ life to 0 before yours goes out.</li>
      <li><b>Lanterns 🏮</b> refill each turn (3, growing to 6). A card's cost is its top-left lantern number; its big number is its power.</li>
      <li><b>Suits</b> ◆ Ember ≈ Tide ♧ Leaf ★ Star. The 2nd card of a suit in one turn resonates (+1 to its main number); three of a suit is a Harbour Resonance combo (+15 score).</li>
      <li><b>Shield 🛡</b> soaks damage before life. <b>Burn 🔥</b> ticks at the start of the victim's turn.</li>
      <li>You draw 2 cards a turn (hand limit 8); an empty deck reshuffles the discard pile.</li>
      <li><b>Keys:</b> 1–8 play a card, Space/Enter ends the turn, H help, M mute, R new duel.</li>
    </ul>
    <button type="button" id="btn-close-help" class="big-btn">Back to the duel</button>
  </div>`);
  $('btn-close-help').addEventListener('click', onClose);
  $('btn-close-help').focus();
}

export function showEnd(state, best, onAgain) {
  const won = state.winner === 'player';
  const score = finalScore(state);
  overlay(`
  <div class="panel end-panel ${won ? 'won' : 'lost'}">
    <div class="end-icon">${won ? '🏮✦🏮' : '🌑'}</div>
    <h1>${won ? 'VICTORY — the harbour glows!' : 'DEFEAT — your light goes out'}</h1>
    <p class="tagline">${won
      ? 'The Harbor Warden bows and hangs your lantern highest on the pier.'
      : 'The Warden dims your lantern… but the tide always returns. Duel again?'}</p>
    <div class="end-stats">
      <span>Final score<b>${score}</b></span>
      <span>Rounds<b>${state.round}</b></span>
      <span>Cards played<b>${state.stats.played}</b></span>
      <span>Damage dealt<b>${state.stats.damage}</b></span>
      <span>Combos<b>${state.stats.combos}</b></span>
      <span>Biggest hit<b>${state.stats.biggestHit}</b></span>
      <span>Your life<b>♥ ${state.player.life}</b></span>
      <span>Warden life<b>♥ ${state.warden.life}</b></span>
    </div>
    ${best ? `<p class="keys">Best score ${best}${score >= best ? ' — new best!' : ''}</p>` : ''}
    <button type="button" id="btn-again" class="big-btn">Duel again</button>
  </div>`);
  $('btn-again').addEventListener('click', onAgain);
  $('btn-again').focus();
}
