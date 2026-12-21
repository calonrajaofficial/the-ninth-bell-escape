// main.js — boots The Ninth Bell: canvas, click routing, the render loop,
// screenshot presets (?shot=cover|keypad|dial|escape, same code, mid-story
// states) and bot playtests (?bot=solve|random) that play only through the
// public click input a human uses.

import { createAudioFeel } from './audio-feel.js';
import { renderRoom, LAYOUT } from './room-scene.js';
import { createState, advanceChain, tickChain, OBJECTIVES } from './puzzle-chain.js';
import { takeItem, slotCenter } from './inventory.js';
import { keyCenter } from './keypad-lock.js';
import { DIAL } from './dial-lock.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const audio = createAudioFeel();
const params = new URLSearchParams(location.search);

let state = createState(performance.now());

function handleClick(x, y) {
  audio.wake();
  advanceChain(state, x, y, audio, performance.now());
  if (state.restartRequested) {
    state = createState(performance.now());
  }
}

canvas.addEventListener('pointerdown', (event) => {
  const rect = canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) * (1280 / rect.width);
  const y = (event.clientY - rect.top) * (720 / rect.height);
  handleClick(x, y);
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'h' || event.key === 'H') {
    // Same path as clicking the HINT button.
    handleClick(1192, 42);
  }
  if (state.keypadOpen && /^[0-9]$/.test(event.key)) {
    const c = keyCenter(event.key);
    handleClick(c.x, c.y);
  }
  if (state.keypadOpen && event.key === 'Enter') {
    const c = keyCenter('ENTER');
    handleClick(c.x, c.y);
  }
});

// ---- Screenshot presets: real states of the same game, mid-story. ----

function presetBase() {
  state = createState(performance.now() - 96000);
  state.elapsed = 96;
  state.clockWound = true;
  state.clockAnim = 1;
  state.bellShown = 9;
  state.bellStartedAt = performance.now() - 6000;
  takeItem(state.inv, 'brass-key');
}

function applyShot(name) {
  if (name === 'cover') {
    presetBase();
    state.safeOpen = true;
    takeItem(state.inv, 'iron-crank');
    takeItem(state.inv, 'oil-note');
    state.inv.selected = 'iron-crank';
    state.crankFitted = true;
    state.dialClicks = 4;
    state.stage = 3;
    state.objective = OBJECTIVES[3];
    state.waterY = 516;
    state.waterTarget = 516;
    state.message = 'The bell tolled ×9, the safe gave up its crank and note — now the flood dial drinks.';
  } else if (name === 'keypad') {
    presetBase();
    state.inv.selected = 'brass-key';
    state.keypadOpen = true;
    state.keypadEntry = '94';
    state.stage = 2;
    state.objective = OBJECTIVES[2];
    state.waterY = 524;
    state.waterTarget = 524;
    state.message = 'Nine tolls, hands at 9:41 — the keypad waits for its third digit.';
  } else if (name === 'dial') {
    presetBase();
    state.safeOpen = true;
    takeItem(state.inv, 'iron-crank');
    takeItem(state.inv, 'oil-note');
    state.inv.selected = 'oil-note';
    state.crankFitted = true;
    state.dialClicks = 7;
    state.noteOpen = true;
    state.stage = 3;
    state.objective = OBJECTIVES[3];
    state.waterY = 520;
    state.waterTarget = 520;
    state.message = 'Seven ratchet clicks of nine — “the dial drinks what the bell counts.”';
  } else if (name === 'escape') {
    presetBase();
    state.safeOpen = true;
    takeItem(state.inv, 'iron-crank');
    takeItem(state.inv, 'oil-note');
    takeItem(state.inv, 'cracked-lens');
    state.inv.selected = 'cracked-lens';
    state.crankFitted = true;
    state.dialClicks = 9;
    state.dialSolved = true;
    state.lensDropped = true;
    state.plaqueRead = true;
    state.leverSeq = ['BELL', 'WAVE', 'KEY'];
    state.won = true;
    state.stage = 7;
    state.objective = OBJECTIVES[7];
    state.elapsed = 214;
    state.hints.used = 1;
    state.waterY = 592;
    state.waterTarget = 604;
    state.message = 'BELL, WAVE, KEY — the last padlock falls and daylight pours in. You are out!';
  }
}

// ---- Bot playtests through the public click input only. ----

function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function reportBot(mode, clicks) {
  const verdict = 'BOT ' + mode
    + ' won=' + state.won
    + ' stage=' + state.stage
    + ' clicks=' + clicks
    + ' hints=' + state.hints.used
    + ' items=' + state.inv.owned.length + '/4';
  document.title = verdict;
  statusEl.textContent = verdict;
}

function runSolveBot() {
  const steps = [];
  const click = (x, y, wait) => steps.push({ x, y, wait: wait || 160 });
  click(LAYOUT.rug.x + LAYOUT.rug.w - 40, LAYOUT.rug.y + 28, 220); // take brass key
  const keySlot = slotCenter(0);
  click(keySlot.x, keySlot.y); // select it
  click(LAYOUT.clock.x, LAYOUT.clock.y, 500); // wind the clock, bell tolls x9
  click(LAYOUT.safe.x + 120, LAYOUT.safe.y + 150, 300); // open keypad
  ['9', '4', '1', 'ENTER'].forEach((label) => {
    const c = keyCenter(label);
    click(c.x, c.y, 220);
  });
  const crankSlot = slotCenter(1);
  click(crankSlot.x, crankSlot.y); // select crank
  click(DIAL.x, DIAL.y, 260); // fit crank
  for (let i = 0; i < 9; i++) click(DIAL.x, DIAL.y, 200); // nine clicks, then hold
  steps.push({ waitOnly: 1500 }); // valve gives, lens drops
  click(LAYOUT.lensFloor.x, LAYOUT.lensFloor.y, 260); // take lens
  const lensSlot = slotCenter(3);
  click(lensSlot.x, lensSlot.y); // select lens
  click(LAYOUT.plaque.x + LAYOUT.plaque.w / 2, LAYOUT.plaque.y + 48, 300); // read plaque
  LAYOUT.levers.forEach((lever) => click(lever.x + lever.w / 2, lever.y + lever.h / 2, 300));

  let clicks = 0;
  let index = 0;
  function next() {
    if (index >= steps.length) {
      reportBot('solve', clicks);
      return;
    }
    const step = steps[index++];
    if (!step.waitOnly) {
      handleClick(step.x, step.y);
      clicks += 1;
    }
    setTimeout(next, step.waitOnly || step.wait);
  }
  setTimeout(next, 350);
}

function runRandomBot() {
  const random = mulberry32(20261221);
  let clicks = 0;
  function next() {
    if (clicks >= 240) {
      reportBot('random', clicks);
      return;
    }
    handleClick(20 + random() * 1240, 100 + random() * 600);
    clicks += 1;
    setTimeout(next, 12);
  }
  setTimeout(next, 350);
}

// ---- Boot ----

const shot = params.get('shot');
if (shot) applyShot(shot);
const bot = params.get('bot');
if (bot === 'solve') runSolveBot();
if (bot === 'random') runRandomBot();

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(80, now - lastFrame);
  lastFrame = now;
  tickChain(state, audio, now, dt);
  renderRoom(ctx, state, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
