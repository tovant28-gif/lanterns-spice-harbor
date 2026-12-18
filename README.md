# Lanterns of the Spice Harbor — a card duel

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/tovant28-gif/lanterns-spice-harbor/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/tovant28-gif/lanterns-spice-harbor/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

An original card game built for the make.fun bounty
**“Make the best card game”**
(https://make.fun/bounty/best-card-game-20261218-0000).

You are the **Lantern Keeper** of a spice harbour at night. Duel the
**Harbor Warden** across a lantern-lit table: spend lanterns to play cards,
chain suit resonance, hide behind shield and burn, and bring the Warden's
life to zero before your own harbour light goes out.

## Play it

```sh
node serve.ts            # serves game/ on http://localhost:8080
```

then open http://localhost:8080 in a desktop browser. The game is static
files under `game/` with no build step and no network requests: every script,
style and sound (WebAudio synthesis) ships in this repository.

## How to play

| Control | Action |
|---|---|
| Click a glowing card | Play it |
| 1–8 | Play the card in that hand slot |
| Space / Enter | End your turn |
| H | Help · M mute · R new duel |

- **Life ♥ 26** each (Warden 22/26/30 by difficulty: Calm Seas, Storm, Tempest).
  First light out loses; win and loss screens show the full duel stats.
- **Lanterns ✦** are your energy: 3 a turn, growing to 6. A card's cost is its
  top-left ✦ number; its big number is its power.
- **Four original suits** — ◆ Ember, ≈ Tide, ♧ Leaf, ★ Star — across 14 card
  designs and a 39-card deck each: damage, shield, healing, burn, draw and
  lantern tricks, all with hand-drawn inline SVG art.
- **Resonance:** the 2nd card of a suit in one turn gets +1 to its main number;
  three of a suit is a **Harbour Resonance** combo worth score.
- **Shield** soaks damage before life; **burn** ticks at the victim's turn
  start. You draw 2 a turn (hand limit 8); an empty deck reshuffles discard.
- The **Harbor Warden AI** hunts lethal, heals when hurt, shields when exposed
  and chases its own resonance — smarter and better lit on higher difficulties.
- Score, round, deck/discard/hand counts and a harbour log stay on screen;
  your best score is kept in the browser.

Deterministic play: `?seed=N` fixes both shuffles;
`?shot=table|title|win|loss&seed=N` stages a screenshot scene by playing the
real engine forward.

## What is in this folder

| Path | What it is |
|---|---|
| `game/index.html` + `game/style.css` | The harbour table page and its styling |
| `game/src/config.js` | Suits, the 14 card designs, rules, difficulties |
| `game/src/engine.js` | Pure duel rules: deck, turns, resonance, burn, Warden AI |
| `game/src/render.js` | DOM cards with inline SVG art, panels, overlays |
| `game/src/main.js` | Flow, input, the Warden's animated turn, shot scenes |
| `game/src/audio.js` | WebAudio synth sound effects, no audio files |
| `main.ts` | Node 22 hand-in: copies `game/` + `screenshots/` to the output and writes `dossier.json` via the vendored kit library |
| `vendor/makefun-game.ts` | The kit library, copied unchanged from the make.fun kit |
| `serve.ts` | Tiny static server for local play-testing |
| `shots.json` | The 4 screenshot scenes |
| `screenshots/` | 4 real renders: table (cover), title, victory, defeat |
| `tests/selftest.mjs` | Headless engine tests (`node tests/selftest.mjs`) |
| `LICENSE` | MIT |

Everything in the game — names, suits, art, sounds, story — is original.
No external assets, no CDN, no network requests at all.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
