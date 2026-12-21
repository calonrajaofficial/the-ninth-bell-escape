// puzzle-chain.js — the chained clue logic of The Ninth Bell. Each lock's
// answer is spoken by another part of the room: the clock hands and the nine
// tolls give the keypad code, the note turns that count into dial clicks,
// and the cracked lens reveals the lever order on the door plaque.

import { createInventory, takeItem, hasItem, selectItem, inventoryHit } from './inventory.js';
import { createHintState, noteProgress, requestHint, HINT_BUTTON } from './hint-system.js';
import { pressKey, keypadHit } from './keypad-lock.js';
import { turnDial, dialHit, DIAL } from './dial-lock.js';
import { LAYOUT } from './room-scene.js';

export const LEVER_ORDER = ['BELL', 'WAVE', 'KEY'];

export const OBJECTIVES = [
  'Search the room — something brass is hidden low.',
  'Wind the great clock with the Brass winding key.',
  'The bell tolled ×9 and the hands rest at 9:41 — open the keypad safe.',
  'Read the note, fit the Iron crank, and turn the flood dial.',
  'Take the Cracked lens the drained pipe dropped.',
  'Read the door plaque through the Cracked lens.',
  'Pull the symbol levers in the order the plaque named.',
  'Escaped — daylight, dry stone, silence.',
];

export function createState(now) {
  const hints = createHintState();
  hints.lastProgressAt = now;
  return {
    stage: 0,
    inv: createInventory(),
    hints,
    clockWound: false,
    clockAnim: 0,
    bellShown: 0,
    bellStartedAt: 0,
    safeOpen: false,
    keypadOpen: false,
    keypadEntry: '',
    crankFitted: false,
    dialClicks: 0,
    dialSolved: false,
    dialHoldUntil: 0,
    lensDropped: false,
    plaqueRead: false,
    leverSeq: [],
    noteOpen: false,
    won: false,
    elapsed: 0,
    startedAt: now,
    waterY: 528,
    waterTarget: 528,
    message: 'Water is seeping into the clockmaker’s vault. Three locks guard the iron door.',
    objective: OBJECTIVES[0],
    particles: [],
    shakeUntil: 0,
  };
}

function say(state, text) {
  state.message = text;
}

function progress(state, stage, now) {
  state.stage = stage;
  state.objective = OBJECTIVES[Math.min(stage + (stage === 0 ? 0 : 0), OBJECTIVES.length - 1)];
  noteProgress(state.hints, now);
}

function burst(state, x, y, color, count) {
  const now = performance.now();
  for (let i = 0; i < (count || 18); i++) {
    const a = Math.random() * Math.PI * 2;
    const speed = 0.4 + Math.random() * 1.5;
    state.particles.push({
      x, y,
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed - 0.7,
      r: 2 + Math.random() * 3.4,
      color,
      born: now,
      life: 620 + Math.random() * 520,
    });
  }
}

function inside(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function checkFinalSymbols(state, leverId, audio, now) {
  if (!state.plaqueRead) {
    say(state, 'The levers are stiff with rust — you do not know their order yet. The plaque might say.');
    audio.clickWeight();
    return false;
  }
  const expected = LEVER_ORDER[state.leverSeq.length];
  if (leverId !== expected) {
    state.leverSeq = [];
    state.shakeUntil = now + 420;
    say(state, 'Wrong lever — all three slam back. The plaque said BELL → WAVE → KEY.');
    audio.wrongBuzz();
    return false;
  }
  state.leverSeq.push(leverId);
  audio.leverClunk(true);
  burst(state, 932, 240 + state.leverSeq.length * 114, '#7fd8a8', 14);
  if (state.leverSeq.length === LEVER_ORDER.length) {
    state.won = true;
    state.waterTarget = 604;
    progress(state, 7, now);
    say(state, 'BELL, WAVE, KEY — the last padlock falls and daylight pours in. You are out!');
    audio.escapeChord();
    burst(state, 1100, 320, '#ffcd5c', 42);
    burst(state, 640, 300, '#bfeef2', 30);
    return true;
  }
  say(state, leverId + ' lever thrown and holding (' + state.leverSeq.length + '/3). Next: ' + LEVER_ORDER[state.leverSeq.length] + '.');
  return true;
}

export function advanceChain(state, x, y, audio, now) {
  // Overlays take the click first.
  if (state.noteOpen) {
    state.noteOpen = false;
    audio.clickWeight();
    say(state, '“The dial drinks what the bell counts.” Nine tolls… nine clicks.');
    return;
  }
  if (state.keypadOpen) {
    const label = keypadHit(x, y);
    if (!label) { audio.clickWeight(); return; }
    const result = pressKey(state, label, audio);
    if (result === 'open') {
      state.safeOpen = true;
      takeItem(state.inv, 'iron-crank');
      takeItem(state.inv, 'oil-note');
      state.inv.selected = 'oil-note';
      progress(state, 3, now);
      say(state, '9-4-1 — the safe swings open! Inside: an Iron crank and an Oil-stained note.');
      audio.pickupSparkle();
      burst(state, 171, 360, '#ffcd5c', 26);
    } else if (result === 'wrong') {
      say(state, 'Wrong code — the keypad buzzes. What did the clock and bell tell you?');
    } else if (result === 'closed') {
      say(state, 'You step back from the keypad safe.');
    }
    return;
  }

  if (state.won) {
    if (inside(x, y, LAYOUT.restart)) {
      state.restartRequested = true;
      audio.clickWeight();
    }
    return;
  }

  // Hint button.
  if (inside(x, y, HINT_BUTTON)) {
    // Chain stages 0-7 map onto the five hint chapters of the puzzle.
    const hintStage = [0, 0, 1, 2, 3, 4, 4, 5][Math.min(state.stage, 7)];
    const hint = requestHint(state.hints, hintStage, now);
    say(state, hint.text);
    audio.clickWeight();
    return;
  }

  // Inventory bar.
  const itemId = inventoryHit(x, y);
  if (itemId) {
    if (!hasItem(state.inv, itemId)) {
      say(state, 'That slot is still empty — the vault has not given it up yet.');
      audio.clickWeight();
      return;
    }
    if (itemId === 'oil-note') {
      state.inv.selected = 'oil-note';
      state.noteOpen = true;
      audio.clickWeight();
      return;
    }
    const selected = selectItem(state.inv, itemId);
    audio.clickWeight();
    say(state, selected
      ? 'Selected: ' + itemId.replace(/-/g, ' ') + '. Now click where it belongs.'
      : 'Put away. Click an item to select it, then click where it belongs.');
    return;
  }

  // The rug hides the winding key.
  if (inside(x, y, LAYOUT.rug) && !hasItem(state.inv, 'brass-key')) {
    takeItem(state.inv, 'brass-key');
    progress(state, 1, now);
    say(state, 'Under the rug: a Brass winding key, still warm from the maker’s hand.');
    audio.pickupSparkle();
    burst(state, LAYOUT.rug.x + LAYOUT.rug.w - 40, LAYOUT.rug.y + 30, '#ffcd5c', 22);
    return;
  }

  // The great clock.
  const c = LAYOUT.clock;
  if (Math.hypot(x - c.x, y - c.y) <= c.r + 18) {
    if (state.clockWound) {
      say(state, 'The hands rest at 9:41 and the red bell tolled ×9. Two numbers, one code…');
      audio.clickWeight();
    } else if (hasItem(state.inv, 'brass-key')) {
      state.clockWound = true;
      state.bellStartedAt = now;
      progress(state, 2, now);
      say(state, 'The key turns… the hands sweep to 9:41 and the red bell tolls NINE times!');
      audio.bellToll(9);
      burst(state, LAYOUT.bell.x, 220, '#ff8a76', 30);
    } else {
      say(state, 'The great clock is stopped at twelve. Its winding hole wants a brass key.');
      audio.clickWeight();
    }
    return;
  }

  // The keypad safe.
  if (inside(x, y, LAYOUT.safe)) {
    if (state.safeOpen) {
      say(state, 'The safe stands open, code 9-4-1 still glowing. Crank and note are yours.');
      audio.clickWeight();
    } else if (!state.clockWound) {
      say(state, 'A keypad safe. Three digits — but the room has not told you them yet.');
      state.shakeUntil = now + 300;
      audio.wrongBuzz();
    } else {
      state.keypadOpen = true;
      state.keypadEntry = '';
      say(state, 'The keypad wakes. Nine tolls, hands at 9:41…');
      audio.clickWeight();
    }
    return;
  }

  // The flood dial.
  if (dialHit(x, y)) {
    if (state.dialSolved) {
      say(state, 'The dial rests at nine clicks. The pipe is dry and the water is falling.');
      audio.clickWeight();
      return;
    }
    if (!state.crankFitted) {
      if (hasItem(state.inv, 'iron-crank')) {
        state.crankFitted = true;
        state.inv.selected = 'iron-crank';
        say(state, 'The Iron crank seats into the dial with a clunk. Now turn it — count carefully.');
        audio.leverClunk(true);
        burst(state, DIAL.x, DIAL.y, '#9fd8dc', 16);
      } else {
        say(state, 'A flood dial with an empty square socket. It wants a crank handle.');
        audio.clickWeight();
      }
      return;
    }
    const result = turnDial(state, audio);
    if (result === 'reset') {
      say(state, 'A tenth click! The valve slams shut and the counter resets to 0/9.');
    } else if (result === 'holding') {
      say(state, 'Nine clicks — the valve strains… hold, do not turn again!');
    } else {
      say(state, 'Ratchet click ' + state.dialClicks + '/9. The pipe groans; the water shivers.');
    }
    return;
  }

  // The dropped lens.
  if (state.lensDropped && !hasItem(state.inv, 'cracked-lens')
      && Math.hypot(x - LAYOUT.lensFloor.x, y - LAYOUT.lensFloor.y) <= 56) {
    takeItem(state.inv, 'cracked-lens');
    progress(state, 5, now);
    say(state, 'A Cracked lens, dropped from the pipe. Old glass for old engraving.');
    audio.pickupSparkle();
    burst(state, LAYOUT.lensFloor.x, LAYOUT.lensFloor.y, '#bfeef2', 22);
    return;
  }

  // The engraved plaque on the door.
  if (inside(x, y, LAYOUT.plaque)) {
    if (state.plaqueRead) {
      say(state, 'Through the lens: BELL → WAVE → KEY. The levers wait beside the door.');
      audio.clickWeight();
    } else if (hasItem(state.inv, 'cracked-lens')) {
      state.plaqueRead = true;
      progress(state, 6, now);
      say(state, 'Through the Cracked lens the engraving sharpens: BELL → WAVE → KEY.');
      audio.pickupSparkle();
      burst(state, LAYOUT.plaque.x + LAYOUT.plaque.w / 2, LAYOUT.plaque.y + 48, '#ffe9a8', 24);
    } else {
      say(state, 'Fine engraving on the plaque — too small to read with bare eyes.');
      audio.clickWeight();
    }
    return;
  }

  // Symbol levers.
  for (const lever of LAYOUT.levers) {
    if (inside(x, y, lever)) {
      checkFinalSymbols(state, lever.id, audio, now);
      return;
    }
  }

  // The iron door itself.
  if (inside(x, y, LAYOUT.door)) {
    const left = 3 - ((state.safeOpen ? 1 : 0) + (state.dialSolved ? 1 : 0));
    say(state, 'The iron door does not move. ' + left + ' of its 3 padlocks still hold: KEYPAD, DIAL, SYMBOLS.');
    state.shakeUntil = now + 300;
    audio.wrongBuzz();
    return;
  }

  // The red bell.
  if (Math.hypot(x - LAYOUT.bell.x, y - 200) <= 70) {
    say(state, state.clockWound
      ? 'The red bell hangs silent now. It counted nine — remember that.'
      : 'A red bell above the vault. It only speaks when the clock is wound.');
    audio.clickWeight();
    return;
  }

  audio.clickWeight();
  say(state, 'Damp stone, ticking silence. The room’s clues answer each other — follow the chain.');
}

// Per-frame chain upkeep: bell counter, clock sweep, dial valve, water level.
export function tickChain(state, audio, now, dt) {
  if (!state.won) state.elapsed = Math.max(0, (now - state.startedAt) / 1000);

  if (state.clockWound && state.clockAnim < 1) {
    state.clockAnim = Math.min(1, state.clockAnim + dt / 1600);
  }
  if (state.bellStartedAt && state.bellShown < 9) {
    state.bellShown = Math.min(9, Math.floor((now - state.bellStartedAt) / 420) + 1);
  }

  if (state.dialHoldUntil && now >= state.dialHoldUntil && !state.dialSolved) {
    state.dialSolved = true;
    state.dialHoldUntil = 0;
    state.lensDropped = true;
    state.waterTarget = 566;
    progress(state, 4, now);
    say(state, 'The valve gives! Water hisses away down the pipe — and something glassy clatters to the floor.');
    audio.waterHiss();
    burst(state, DIAL.x, DIAL.y + 40, '#9fd8dc', 34);
    burst(state, LAYOUT.lensFloor.x, LAYOUT.lensFloor.y, '#bfeef2', 18);
  }

  // Flood water creeps up while locked in, falls once the dial is drained.
  if (!state.dialSolved && !state.won) {
    state.waterTarget = Math.max(492, 528 - state.elapsed * 0.55);
  }
  const speed = state.waterTarget > state.waterY ? dt * 0.012 : dt * 0.03;
  if (Math.abs(state.waterTarget - state.waterY) > 0.4) {
    state.waterY += Math.sign(state.waterTarget - state.waterY) * Math.min(speed, Math.abs(state.waterTarget - state.waterY));
  }
}
