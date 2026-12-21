# The Ninth Bell — 1 flooded vault, 3 chained locks, clock-hand clue, keypad + dial, 4 named finds, stall-only hints

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![make.fun · rank](https://make.fun/badge/best-escape-room-game-20261221-1600/rank/calonrajaofficial/the-ninth-bell-escape.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![make.fun · reward](https://make.fun/badge/best-escape-room-game-20261221-1600/reward/calonrajaofficial/the-ninth-bell-escape.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

A single-frame canvas escape room. You are locked in a clockmaker's vault
that is slowly flooding: dark teal stone, brass everywhere, and one red bell
hanging over the great clock. The iron door carries three labelled padlocks —
KEYPAD, DIAL, SYMBOLS — and every lock's answer is spoken by another part of
the room.

## The chain

1. **The clock and the bell.** A Brass winding key hides under the rug. Wind
   the great clock and its hands sweep to **9:41** while the red bell tolls
   **nine** times — two numbers that spell one code.
2. **Lock 1, the keypad safe.** Enter `9-4-1` to take the Iron crank and an
   Oil-stained note: *"the dial drinks what the bell counts."*
3. **Lock 2, the flood dial.** Fit the crank and turn exactly **9 ratchet
   clicks** — a tenth click slams the valve shut and resets the counter. The
   water drains and a Cracked lens clatters to the floor.
4. **Lock 3, the symbol levers.** Read the door's engraved plaque through the
   lens — **BELL → WAVE → KEY** — and pull the three levers in that order.
   A wrong lever resets them all. Daylight does the rest.

Four named finds fill the inventory bar (Brass winding key, Iron crank,
Oil-stained note, Cracked lens), the selected item lifts and glows, and the
note can be opened and read at any time. Hints only wake after **45 seconds
without progress**, then offer three tiers per stage (button or `H` key).
Every sound — weighted clicks, the nine bell tolls, keypad beeps, the wrong
buzz, ratchet teeth, draining hiss, the escape chord — is synthesized with
WebAudio. No libraries, no network, no assets: pure canvas 2D.

## Play

Open `game/index.html` in a desktop browser, or serve the folder:

```sh
python3 -m http.server 8932 -d game
# then visit http://localhost:8932/
```

Screenshot states render through the same code: `?shot=cover|keypad|dial|escape`.
Bot playtests use only the public click input: `?bot=solve` escapes the vault,
`?bot=random` clicks 240 seeded random points and does not.

## Source layout

- `game/js/room-scene.js` — the one-frame vault, flood water, door, levers
- `game/js/puzzle-chain.js` — the chained clue logic and final symbols
- `game/js/keypad-lock.js` — Lock 1, the safe keypad
- `game/js/dial-lock.js` — Lock 2, the nine-click flood dial
- `game/js/inventory.js` — the four named finds and their bar
- `game/js/hint-system.js` — stall-only hints, three tiers per stage
- `game/js/audio-feel.js` — synthesized WebAudio feel
- `game/js/main.js` — boot, click routing, screenshot presets, bots

## Disclosure

Built with AI assistance (Muse) for the make.fun escape-room bounty,
directed and reviewed by Dedi Kurniawan of Genta Super B. All artwork and
sound are generated in code at runtime; nothing is copied from a commercial
game.

MIT licensed — see `LICENSE`.
