// hint-system.js — help that only wakes when the player is truly stuck.
// The HINT button stays dim for 45 seconds without progress, then glows;
// each stage of the chain has three tiers, from a nudge to the plain answer.

export const STALL_SECONDS = 45;

export const HINTS = {
  0: [
    'The clockmaker hid small things low. Look where feet would rest.',
    'Something brass glints under the edge of the rug.',
    'Click the rug to take the Brass winding key, select it, then click the great clock.',
  ],
  1: [
    'The clock and the bell just told you a number together.',
    'Nine tolls, and hands resting at 9:41. The safe wants three digits.',
    'Open the keypad safe and enter 9 - 4 - 1, then ENTER.',
  ],
  2: [
    'Read the oil-stained note. It says what the dial drinks.',
    '"The dial drinks what the bell counts." The bell counted nine.',
    'Select the Iron crank, click the flood dial to fit it, then turn exactly 9 clicks and stop.',
  ],
  3: [
    'The drained pipe dropped something glassy onto the floor.',
    'Take the Cracked lens. Old engraving reads best through old glass.',
    'Select the Cracked lens and click the engraved plaque on the iron door.',
  ],
  4: [
    'The plaque named three symbols in an order. Trust the lens.',
    'Bell first, then the wave, then the key.',
    'Pull the levers in order: BELL, then WAVE, then KEY. A wrong lever resets them.',
  ],
  5: ['You are already out. The ninth bell is silent now.'],
};

export function createHintState() {
  return { used: 0, tierByStage: {}, lastProgressAt: 0, message: '' };
}

export function noteProgress(hints, now) {
  hints.lastProgressAt = now;
}

export function secondsStuck(hints, now) {
  return Math.max(0, (now - hints.lastProgressAt) / 1000);
}

export function hintAfterStall(hints, now) {
  return secondsStuck(hints, now) >= STALL_SECONDS;
}

// Asking early is answered honestly, with the wait still to run.
export function requestHint(hints, stage, now) {
  if (!hintAfterStall(hints, now)) {
    const wait = Math.ceil(STALL_SECONDS - secondsStuck(hints, now));
    return { granted: false, text: 'The hint sleeps while you are still exploring — it wakes after 45s stuck (' + wait + 's to go).' };
  }
  const tiers = HINTS[Math.min(stage, 5)];
  const tier = Math.min(hints.tierByStage[stage] || 0, tiers.length - 1);
  hints.tierByStage[stage] = tier + 1;
  hints.used += 1;
  hints.lastProgressAt = now;
  return { granted: true, text: 'Hint ' + (tier + 1) + '/3: ' + tiers[tier] };
}

export const HINT_BUTTON = { x: 1128, y: 16, w: 128, h: 52 };

export function drawHintButton(ctx, hints, now, won) {
  const awake = !won && hintAfterStall(hints, now);
  const b = HINT_BUTTON;
  ctx.save();
  if (awake) {
    ctx.shadowColor = 'rgba(255,205,92,0.95)';
    ctx.shadowBlur = 18 + Math.sin(now / 200) * 8;
  }
  const g = ctx.createLinearGradient(b.x, b.y, b.x, b.y + b.h);
  g.addColorStop(0, awake ? '#8a6420' : '#12333b');
  g.addColorStop(1, awake ? '#5f430f' : '#0a242b');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(b.x, b.y, b.w, b.h, 12);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = awake ? '#ffcd5c' : '#2e6b76';
  ctx.lineWidth = awake ? 3 : 2;
  ctx.stroke();
  ctx.fillStyle = awake ? '#fff3cf' : '#7fa5ad';
  ctx.font = 'bold 25px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('HINT', b.x + b.w / 2 - 12, b.y + b.h / 2 + 1);
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillStyle = awake ? '#ffcd5c' : '#4d727b';
  ctx.fillText('[H]', b.x + b.w - 26, b.y + b.h / 2 + 1);
  ctx.restore();
}
