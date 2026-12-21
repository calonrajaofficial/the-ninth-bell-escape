// dial-lock.js — Lock 2: the flood dial on the vault's drain pipe.
// "The dial drinks what the bell counts": fit the Iron crank and turn exactly
// nine ratchet clicks. One click too many and the valve slams back to zero.

export const DIAL = { x: 768, y: 424, r: 74 };
export const DIAL_TARGET = 9;

export function dialHit(x, y) {
  const dx = x - DIAL.x;
  const dy = y - DIAL.y;
  return dx * dx + dy * dy <= (DIAL.r + 26) * (DIAL.r + 26);
}

// One turn of the crank. Returns 'turned', 'holding' (nine reached, valve
// about to give), 'reset' (a tenth click ruined it) or 'no-crank'.
export function turnDial(state, audio) {
  if (!state.crankFitted) return 'no-crank';
  if (state.dialSolved) return 'turned';
  state.dialClicks += 1;
  if (state.dialClicks > DIAL_TARGET) {
    state.dialClicks = 0;
    state.dialHoldUntil = 0;
    state.shakeUntil = performance.now() + 420;
    audio.wrongBuzz();
    return 'reset';
  }
  audio.ratchetClick(state.dialClicks);
  if (state.dialClicks === DIAL_TARGET) {
    // The valve strains for a breath: a tenth click now undoes everything.
    state.dialHoldUntil = performance.now() + 950;
    return 'holding';
  }
  return 'turned';
}

export function drawDial(ctx, state, now) {
  const { x, y, r } = DIAL;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Pipe collar behind the wheel.
  ctx.fillStyle = '#0d2f37';
  ctx.beginPath(); ctx.arc(x, y, r + 17, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2e6b76';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Nine teeth around the rim, lighting up one by one as clicks land.
  for (let i = 0; i < DIAL_TARGET; i++) {
    const a = -Math.PI / 2 + (i / DIAL_TARGET) * Math.PI * 2;
    const tx = x + Math.cos(a) * (r + 8);
    const ty = y + Math.sin(a) * (r + 8);
    const lit = i < state.dialClicks || state.dialSolved;
    ctx.fillStyle = lit ? '#ffcd5c' : '#274b53';
    ctx.beginPath(); ctx.arc(tx, ty, lit ? 7 : 5.5, 0, Math.PI * 2); ctx.fill();
  }

  // The wheel itself turns one tooth per click.
  const angle = (state.dialClicks / DIAL_TARGET) * Math.PI * 2
    + (state.dialSolved ? Math.sin(now / 900) * 0.02 : 0);
  ctx.translate(x, y);
  ctx.rotate(angle);
  const wheel = ctx.createRadialGradient(-18, -20, 8, 0, 0, r);
  wheel.addColorStop(0, '#3d7c88');
  wheel.addColorStop(0.7, '#1d4a54');
  wheel.addColorStop(1, '#0f3038');
  ctx.fillStyle = wheel;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9962e';
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.strokeStyle = '#9fd8dc';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 16, Math.sin(a) * 16);
    ctx.lineTo(Math.cos(a) * (r - 12), Math.sin(a) * (r - 12));
    ctx.stroke();
  }
  ctx.rotate(-angle);

  // Hub, and the crank handle once the Iron crank is fitted.
  ctx.fillStyle = '#c9962e';
  ctx.beginPath(); ctx.arc(0, 0, 19, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6d4e10';
  ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill();
  if (state.crankFitted) {
    const hx = Math.cos(angle - Math.PI / 2) * (r - 6);
    const hy = Math.sin(angle - Math.PI / 2) * (r - 6);
    ctx.strokeStyle = '#d7e4e8';
    ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(hx, hy); ctx.stroke();
    ctx.fillStyle = '#5d3a1a';
    ctx.beginPath(); ctx.arc(hx, hy, 13, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#2e1c0a';
    ctx.lineWidth = 3;
    ctx.stroke();
  } else {
    // Empty square socket waiting for the crank.
    ctx.fillStyle = '#04181c';
    ctx.fillRect(-10, -10, 20, 20);
    ctx.strokeStyle = '#ffcd5c';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(-10, -10, 20, 20);
  }
  ctx.restore();

  // Label plate under the wheel: name and counted clicks, always readable.
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const label = state.dialSolved
    ? 'FLOOD DIAL · DRAINED'
    : 'FLOOD DIAL · ' + state.dialClicks + '/' + DIAL_TARGET + ' CLICKS';
  ctx.font = 'bold 21px Georgia, serif';
  const w = ctx.measureText(label).width + 30;
  ctx.fillStyle = 'rgba(4,24,28,0.88)';
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y + r + 24, w, 34, 9);
  ctx.fill();
  ctx.strokeStyle = state.dialSolved ? '#7fd8a8' : '#c9962e';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = state.dialSolved ? '#b8f0cd' : '#ffcd5c';
  ctx.fillText(label, x, y + r + 42);
  ctx.restore();
}
