// keypad-lock.js — Lock 1: the brass keypad on the clockmaker's safe.
// The clock hands and the nine tolls spell the code; this panel takes it.
// Big steel keys, a glowing three-digit display, a buzz for the wrong code.

export const SAFE_CODE = '941';
export const KEYPAD_PANEL = { x: 646, y: 100, w: 470, h: 452 };

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'ENTER'];

export function keyRect(index) {
  const col = index % 3;
  const row = Math.floor(index / 3);
  return {
    x: KEYPAD_PANEL.x + 42 + col * 136,
    y: KEYPAD_PANEL.y + 188 + row * 64,
    w: 122,
    h: 54,
  };
}

export function keyCenter(label) {
  const index = KEYS.indexOf(label);
  const r = keyRect(index);
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}

export function keypadHit(x, y) {
  for (let i = 0; i < KEYS.length; i++) {
    const r = keyRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return KEYS[i];
  }
  const p = KEYPAD_PANEL;
  if (x >= p.x + p.w - 54 && x <= p.x + p.w - 14 && y >= p.y + 14 && y <= p.y + 54) return 'CLOSE';
  return null;
}

// Returns 'open', 'wrong', 'typing' or 'closed' so the chain can react.
export function pressKey(state, label, audio) {
  if (label === 'CLOSE') {
    state.keypadOpen = false;
    audio.clickWeight();
    return 'closed';
  }
  if (label === 'C') {
    state.keypadEntry = '';
    audio.clickWeight();
    return 'typing';
  }
  if (label === 'ENTER') {
    if (state.keypadEntry === SAFE_CODE) {
      state.keypadOpen = false;
      return 'open';
    }
    state.keypadEntry = '';
    state.shakeUntil = performance.now() + 420;
    audio.wrongBuzz();
    return 'wrong';
  }
  if (state.keypadEntry.length < 3) {
    state.keypadEntry += label;
    audio.keypadBeep(Number(label));
  } else {
    audio.wrongBuzz();
  }
  return 'typing';
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function drawKeypadPanel(ctx, state, now) {
  const p = KEYPAD_PANEL;
  ctx.save();
  ctx.fillStyle = 'rgba(2,14,17,0.55)';
  ctx.fillRect(0, 84, 1280, 516);

  ctx.shadowColor = 'rgba(0,0,0,0.7)';
  ctx.shadowBlur = 34;
  ctx.shadowOffsetY = 10;
  const body = ctx.createLinearGradient(p.x, p.y, p.x + p.w, p.y + p.h);
  body.addColorStop(0, '#1d4a54');
  body.addColorStop(0.5, '#12333b');
  body.addColorStop(1, '#0a242b');
  ctx.fillStyle = body;
  roundRect(ctx, p.x, p.y, p.w, p.h, 20);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = '#c9962e';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Rivets in the corners, like the safe door it belongs to.
  ctx.fillStyle = '#e8b64c';
  [[p.x + 24, p.y + 24], [p.x + p.w - 24, p.y + 24], [p.x + 24, p.y + p.h - 24], [p.x + p.w - 24, p.y + p.h - 24]]
    .forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill(); });

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffcd5c';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText('KEYPAD SAFE', p.x + p.w / 2, p.y + 44);
  ctx.fillStyle = '#9fd8dc';
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillText('Lock 1 of 3 — three digits the room already told you', p.x + p.w / 2, p.y + 76);

  // Close cross.
  ctx.strokeStyle = '#e8f2f0';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(p.x + p.w - 44, p.y + 24);
  ctx.lineTo(p.x + p.w - 24, p.y + 44);
  ctx.moveTo(p.x + p.w - 24, p.y + 24);
  ctx.lineTo(p.x + p.w - 44, p.y + 44);
  ctx.stroke();

  // Display: three slots, filled digits glowing brass.
  const disp = { x: p.x + 85, y: p.y + 102, w: 300, h: 70 };
  ctx.fillStyle = '#03181c';
  roundRect(ctx, disp.x, disp.y, disp.w, disp.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#2e6b76';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  for (let i = 0; i < 3; i++) {
    const cx = disp.x + 62 + i * 88;
    const digit = state.keypadEntry[i];
    ctx.fillStyle = digit ? '#ffcd5c' : '#274b53';
    ctx.font = 'bold 52px Georgia, serif';
    ctx.fillText(digit || '–', cx, disp.y + disp.h / 2 + 2);
    if (!digit && i === state.keypadEntry.length && Math.sin(now / 260) > 0) {
      ctx.fillStyle = '#9fd8dc';
      ctx.fillRect(cx - 17, disp.y + disp.h - 14, 34, 4);
    }
  }

  KEYS.forEach((label, i) => {
    const r = keyRect(i);
    const isEnter = label === 'ENTER';
    const isClear = label === 'C';
    const g = ctx.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
    if (isEnter) { g.addColorStop(0, '#a87c22'); g.addColorStop(1, '#6d4e10'); }
    else if (isClear) { g.addColorStop(0, '#6e2a24'); g.addColorStop(1, '#471a15'); }
    else { g.addColorStop(0, '#2a5d68'); g.addColorStop(1, '#173d46'); }
    ctx.fillStyle = g;
    roundRect(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.fill();
    ctx.strokeStyle = isEnter ? '#ffcd5c' : '#3d7c88';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = '#f4fbfa';
    ctx.font = isEnter ? 'bold 25px Georgia, serif' : 'bold 32px Georgia, serif';
    ctx.fillText(label, r.x + r.w / 2, r.y + r.h / 2 + 1);
  });

  ctx.restore();
}
