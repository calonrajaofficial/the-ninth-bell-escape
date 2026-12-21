// room-scene.js — the whole vault in one side-view frame: flooded clockmaker's
// room, great clock in the middle, keypad safe left, flood dial on its pipe,
// iron door with three labelled padlocks right, symbol levers beside it and
// the red bell hanging over everything. Dark teal, brass, one red accent.

import { drawInventory, drawItemIcon } from './inventory.js';
import { drawDial } from './dial-lock.js';
import { drawKeypadPanel } from './keypad-lock.js';
import { drawHintButton } from './hint-system.js';

export const LAYOUT = {
  clock: { x: 505, y: 290, r: 118 },
  safe: { x: 44, y: 228, w: 254, h: 298 },
  rug: { x: 326, y: 504, w: 292, h: 56 },
  bell: { x: 706, y: 168 },
  door: { x: 984, y: 128, w: 252, h: 434 },
  plaque: { x: 1066, y: 206, w: 156, h: 92 },
  levers: [
    { id: 'BELL', x: 900, y: 186, w: 64, h: 92 },
    { id: 'WAVE', x: 900, y: 292, w: 64, h: 92 },
    { id: 'KEY', x: 900, y: 398, w: 64, h: 92 },
  ],
  lensFloor: { x: 664, y: 540 },
  restart: { x: 392, y: 440, w: 240, h: 56 },
};

export function locksOpened(state) {
  return (state.safeOpen ? 1 : 0) + (state.dialSolved ? 1 : 0) + (state.won ? 1 : 0);
}

export function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function labelPlate(ctx, text, cx, cy, fontPx, fg, border) {
  ctx.save();
  ctx.font = 'bold ' + fontPx + 'px Georgia, serif';
  const w = ctx.measureText(text).width + 26;
  ctx.fillStyle = 'rgba(4,24,28,0.9)';
  rr(ctx, cx - w / 2, cy - fontPx * 0.82, w, fontPx * 1.64, 8);
  ctx.fill();
  ctx.strokeStyle = border || '#c9962e';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = fg || '#ffcd5c';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, cx, cy + 1);
  ctx.restore();
  return w;
}

function drawWall(ctx, now) {
  const wall = ctx.createLinearGradient(0, 84, 0, 600);
  wall.addColorStop(0, '#0e3a42');
  wall.addColorStop(0.55, '#0a2c34');
  wall.addColorStop(1, '#062026');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 84, 1280, 516);

  // Stone courses, damp stains creeping down from the ceiling.
  ctx.strokeStyle = 'rgba(46,107,118,0.35)';
  ctx.lineWidth = 2;
  for (let y = 140; y < 510; y += 52) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke();
    for (let x = (y % 104 === 36 ? 70 : 150); x < 1280; x += 160) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 52); ctx.stroke();
    }
  }
  for (let i = 0; i < 7; i++) {
    const x = 90 + i * 180;
    const stain = ctx.createLinearGradient(x, 118, x, 330);
    stain.addColorStop(0, 'rgba(3,20,24,0.55)');
    stain.addColorStop(1, 'rgba(3,20,24,0)');
    ctx.fillStyle = stain;
    ctx.fillRect(x, 118, 46 + (i % 3) * 22, 212);
  }

  // Clockmaker's gears mounted on the wall, turning very slowly.
  drawGear(ctx, 356, 196, 46, now / 9000, '#8a6420');
  drawGear(ctx, 424, 158, 30, -now / 6500, '#6d4e10');
  drawGear(ctx, 846, 188, 38, now / 8000, '#7c5a1c');

  // Shelf of spare clock faces above the safe.
  ctx.fillStyle = '#4a2f16';
  ctx.fillRect(36, 196, 272, 12);
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(36, 196, 272, 4);
  [86, 158, 232].forEach((x, i) => {
    ctx.fillStyle = '#e9dcbc';
    ctx.beginPath(); ctx.arc(x, 168, 27 - i * 3, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a6420'; ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = '#33474e'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    const a = i * 2.1 + 0.6;
    ctx.beginPath(); ctx.moveTo(x, 168); ctx.lineTo(x + Math.cos(a) * 15, 168 + Math.sin(a) * 15); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, 168); ctx.lineTo(x + Math.cos(a + 2.4) * 20, 168 + Math.sin(a + 2.4) * 20); ctx.stroke();
  });

  // Stone floor.
  const floor = ctx.createLinearGradient(0, 500, 0, 600);
  floor.addColorStop(0, '#123f48');
  floor.addColorStop(1, '#071e24');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 500, 1280, 100);
  ctx.strokeStyle = 'rgba(70,140,150,0.4)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 500); ctx.lineTo(1280, 500); ctx.stroke();
  for (let x = 40; x < 1280; x += 128) {
    ctx.beginPath(); ctx.moveTo(x, 500); ctx.lineTo(x - 26, 600); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, 548); ctx.lineTo(1280, 548); ctx.stroke();
}

function drawGear(ctx, x, y, r, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  for (let i = 0; i < 10; i++) {
    ctx.save();
    ctx.rotate((i / 10) * Math.PI * 2);
    ctx.fillRect(-6, -r - 8, 12, 16);
    ctx.restore();
  }
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath(); ctx.arc(0, 0, r * 0.55, 0, Math.PI * 2); ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.strokeStyle = color;
  ctx.lineWidth = 7;
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 8, Math.sin(a) * 8);
    ctx.lineTo(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55);
    ctx.stroke();
  }
  ctx.restore();
}

function drawPipes(ctx, state, now) {
  // Drain pipe: down the wall to the dial, then along the floor to the door.
  ctx.save();
  ctx.lineCap = 'round';
  const pipe = ctx.createLinearGradient(736, 0, 800, 0);
  pipe.addColorStop(0, '#173d46');
  pipe.addColorStop(0.5, '#2e6b76');
  pipe.addColorStop(1, '#12333b');
  ctx.strokeStyle = pipe;
  ctx.lineWidth = 34;
  ctx.beginPath(); ctx.moveTo(768, 118); ctx.lineTo(768, 432); ctx.stroke();
  ctx.lineWidth = 26;
  ctx.beginPath(); ctx.moveTo(768, 540); ctx.lineTo(984, 540); ctx.stroke();
  ctx.strokeStyle = '#c9962e';
  ctx.lineWidth = 5;
  [210, 300, 540].forEach((y) => {
    ctx.beginPath(); ctx.moveTo(748, y); ctx.lineTo(788, y); ctx.stroke();
  });
  // A leaking joint sprays while the vault is still flooded.
  if (!state.dialSolved) {
    ctx.strokeStyle = 'rgba(159,216,220,0.75)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      const sway = Math.sin(now / 130 + i * 1.7) * 7;
      ctx.beginPath();
      ctx.moveTo(750, 300);
      ctx.quadraticCurveTo(706 + sway, 356, 690 + sway * 1.6, 452 + i * 9);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(220,250,252,0.9)';
    for (let i = 0; i < 8; i++) {
      const px = 686 + Math.sin(now / 90 + i * 2.3) * 16;
      const py = 462 + ((now / 6 + i * 23) % 34);
      ctx.beginPath(); ctx.arc(px, py, 2.6, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

function drawSafe(ctx, state) {
  const s = LAYOUT.safe;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 8;
  const body = ctx.createLinearGradient(s.x, s.y, s.x + s.w, s.y + s.h);
  body.addColorStop(0, '#1d4a54');
  body.addColorStop(0.55, '#12333b');
  body.addColorStop(1, '#0a242b');
  ctx.fillStyle = body;
  rr(ctx, s.x, s.y, s.w, s.h, 16);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = '#c9962e';
  ctx.lineWidth = 4;
  ctx.stroke();

  labelPlate(ctx, 'KEYPAD SAFE', s.x + s.w / 2, s.y + 30, 25);

  if (state.safeOpen) {
    // Door swung open: dark interior, the code still glowing 9-4-1.
    ctx.fillStyle = '#03141a';
    rr(ctx, s.x + 26, s.y + 58, s.w - 92, s.h - 96, 10);
    ctx.fill();
    ctx.strokeStyle = '#2e6b76'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#12333b';
    ctx.fillRect(s.x + 34, s.y + 168, s.w - 108, 8);
    // Ghost outlines of what the safe gave up: crank and note.
    ctx.save();
    ctx.globalAlpha = 0.4;
    drawItemIcon(ctx, 'iron-crank', s.x + 72, s.y + 128, 0.72);
    drawItemIcon(ctx, 'oil-note', s.x + 140, s.y + 128, 0.72);
    ctx.restore();
    ctx.fillStyle = '#9fd8dc';
    ctx.font = 'italic 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('crank + note taken', s.x + 106, s.y + 196);
    ctx.fillText('the safe stands open', s.x + 106, s.y + 224);
    // Open door panel on its hinge.
    const doorG = ctx.createLinearGradient(s.x + s.w - 66, s.y, s.x + s.w, s.y);
    doorG.addColorStop(0, '#2a5d68');
    doorG.addColorStop(1, '#173d46');
    ctx.fillStyle = doorG;
    rr(ctx, s.x + s.w - 62, s.y + 52, 52, s.h - 84, 9);
    ctx.fill();
    ctx.strokeStyle = '#c9962e'; ctx.lineWidth = 3; ctx.stroke();
    labelPlate(ctx, '9-4-1', s.x + s.w / 2, s.y + s.h - 26, 26, '#b8f0cd', '#3f9e68');
  } else {
    // Closed: mini keypad, display, handle wheel.
    ctx.fillStyle = '#03181c';
    rr(ctx, s.x + 52, s.y + 58, 150, 48, 9);
    ctx.fill();
    ctx.strokeStyle = '#2e6b76'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = '#ffcd5c';
    ctx.font = 'bold 32px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const shown = (state.keypadEntry || '').padEnd(3, '–').split('').join(' ');
    ctx.fillText(shown, s.x + s.w / 2, s.y + 83);
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 3; col++) {
        const kx = s.x + 58 + col * 52;
        const ky = s.y + 122 + row * 40;
        const g = ctx.createLinearGradient(kx, ky, kx, ky + 32);
        g.addColorStop(0, '#2a5d68'); g.addColorStop(1, '#173d46');
        ctx.fillStyle = g;
        rr(ctx, kx, ky, 42, 32, 7);
        ctx.fill();
        ctx.strokeStyle = '#3d7c88'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#e8f2f0';
        ctx.font = 'bold 19px Georgia, serif';
        const miniLabels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '↵'];
        ctx.fillText(miniLabels[row * 3 + col], kx + 21, ky + 17);
      }
    }
    ctx.strokeStyle = '#c9962e';
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(s.x + s.w - 34, s.y + 196, 21, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(s.x + s.w - 55, s.y + 196); ctx.lineTo(s.x + s.w - 13, s.y + 196);
    ctx.moveTo(s.x + s.w - 34, s.y + 175); ctx.lineTo(s.x + s.w - 34, s.y + 217);
    ctx.stroke();
  }

  // Rivets.
  ctx.fillStyle = '#e8b64c';
  [[s.x + 16, s.y + 16], [s.x + s.w - 16, s.y + 16], [s.x + 16, s.y + s.h - 16], [s.x + s.w - 16, s.y + s.h - 16]]
    .forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 5.5, 0, Math.PI * 2); ctx.fill(); });
  ctx.restore();
}

function drawClock(ctx, state, now) {
  const c = LAYOUT.clock;
  ctx.save();
  // Pendulum case below the dial.
  ctx.fillStyle = '#3a2410';
  rr(ctx, c.x - 46, c.y + 78, 92, 138, 12);
  ctx.fill();
  ctx.strokeStyle = '#8a6420'; ctx.lineWidth = 3.5; ctx.stroke();
  const swing = state.clockWound ? Math.sin(now / 520) * 0.34 : 0.05;
  ctx.strokeStyle = '#c9962e';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(c.x, c.y + 92);
  ctx.lineTo(c.x + Math.sin(swing) * 104, c.y + 92 + Math.cos(swing) * 104);
  ctx.stroke();
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.arc(c.x + Math.sin(swing) * 104, c.y + 92 + Math.cos(swing) * 104, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a6420'; ctx.lineWidth = 3; ctx.stroke();

  // Brass rim and cream face.
  ctx.shadowColor = 'rgba(0,0,0,0.65)';
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 8;
  const rim = ctx.createRadialGradient(c.x - 40, c.y - 46, 20, c.x, c.y, c.r + 16);
  rim.addColorStop(0, '#e8b64c');
  rim.addColorStop(0.75, '#a87c22');
  rim.addColorStop(1, '#6d4e10');
  ctx.fillStyle = rim;
  ctx.beginPath(); ctx.arc(c.x, c.y, c.r + 15, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  const face = ctx.createRadialGradient(c.x - 30, c.y - 36, 16, c.x, c.y, c.r);
  face.addColorStop(0, '#fdf6dd');
  face.addColorStop(0.8, '#ecdfba');
  face.addColorStop(1, '#d9c48f');
  ctx.fillStyle = face;
  ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#6d4e10'; ctx.lineWidth = 3; ctx.stroke();

  // Minute ticks and the four great numerals.
  ctx.strokeStyle = '#4a3a1c';
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    const big = i % 5 === 0;
    ctx.lineWidth = big ? 5 : 2;
    ctx.beginPath();
    ctx.moveTo(c.x + Math.cos(a) * (c.r - (big ? 20 : 12)), c.y + Math.sin(a) * (c.r - (big ? 20 : 12)));
    ctx.lineTo(c.x + Math.cos(a) * (c.r - 6), c.y + Math.sin(a) * (c.r - 6));
    ctx.stroke();
  }
  ctx.fillStyle = '#2e2410';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('12', c.x, c.y - c.r + 44);
  ctx.fillText('3', c.x + c.r - 38, c.y);
  ctx.fillText('6', c.x, c.y + c.r - 42);
  ctx.fillText('9', c.x - c.r + 38, c.y);

  // Hands: stopped at twelve until wound, then they settle at 9:41.
  const t = state.clockAnim;
  const hourA = (-Math.PI / 2) + t * ((9 + 41 / 60) / 12) * Math.PI * 2;
  const minA = (-Math.PI / 2) + t * (41 / 60) * Math.PI * 2 + t * Math.PI * 4;
  ctx.strokeStyle = '#1c2a30';
  ctx.lineCap = 'round';
  ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(c.x + Math.cos(hourA) * 64, c.y + Math.sin(hourA) * 64); ctx.stroke();
  ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(c.x + Math.cos(minA) * 94, c.y + Math.sin(minA) * 94); ctx.stroke();
  ctx.fillStyle = '#a52a21';
  ctx.beginPath(); ctx.arc(c.x, c.y, 11, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#6d4e10'; ctx.lineWidth = 3; ctx.stroke();

  if (state.clockWound) labelPlate(ctx, '9:41', c.x, c.y + c.r + 34, 30);
  else labelPlate(ctx, 'THE GREAT CLOCK', c.x, c.y + c.r + 34, 21);
  ctx.restore();
}

function drawBell(ctx, state, now) {
  const b = LAYOUT.bell;
  ctx.save();
  // Beam and rope.
  ctx.fillStyle = '#3a2410';
  ctx.fillRect(b.x - 96, 118, 192, 16);
  ctx.fillStyle = '#5d3a1a';
  ctx.fillRect(b.x - 96, 118, 192, 5);
  const tolling = state.bellShown > 0 && state.bellShown < 9;
  const swing = tolling ? Math.sin(now / 210) * 0.16 : Math.sin(now / 1400) * 0.02;
  ctx.translate(b.x, 134);
  ctx.rotate(swing);
  ctx.strokeStyle = '#c9b083';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 22); ctx.stroke();
  // The one red thing in the room.
  const bellG = ctx.createLinearGradient(-44, 20, 44, 96);
  bellG.addColorStop(0, '#d8452f');
  bellG.addColorStop(0.55, '#a52a21');
  bellG.addColorStop(1, '#701a13');
  ctx.fillStyle = bellG;
  ctx.beginPath();
  ctx.moveTo(-16, 22);
  ctx.bezierCurveTo(-40, 34, -44, 66, -50, 88);
  ctx.lineTo(50, 88);
  ctx.bezierCurveTo(44, 66, 40, 34, 16, 22);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#4d100b';
  ctx.lineWidth = 3.5;
  ctx.stroke();
  ctx.fillStyle = '#e8b64c';
  ctx.fillRect(-52, 86, 104, 9);
  ctx.beginPath(); ctx.arc(0, 108, 11, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a6420'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = 'rgba(255,220,200,0.5)';
  ctx.beginPath(); ctx.ellipse(-24, 52, 9, 22, 0.25, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  if (state.bellShown > 0) {
    labelPlate(ctx, 'BELL TOLLED ×' + state.bellShown, b.x, 284, 24, '#ffd9d2', '#d8452f');
  } else {
    labelPlate(ctx, 'THE RED BELL', b.x, 284, 20, '#ffd9d2', '#a52a21');
  }
}

function drawRugAndKey(ctx, state, now) {
  const r = LAYOUT.rug;
  ctx.save();
  // Woven rug, one corner turned up over the hiding place.
  const rugG = ctx.createLinearGradient(r.x, r.y, r.x + r.w, r.y + r.h);
  rugG.addColorStop(0, '#5e2a2e');
  rugG.addColorStop(0.5, '#74363a');
  rugG.addColorStop(1, '#4a2023');
  ctx.fillStyle = rugG;
  rr(ctx, r.x, r.y, r.w, r.h, 8);
  ctx.fill();
  ctx.strokeStyle = '#c9962e';
  ctx.lineWidth = 3;
  rr(ctx, r.x + 9, r.y + 8, r.w - 18, r.h - 16, 6);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,205,92,0.55)';
  ctx.lineWidth = 2;
  for (let x = r.x + 34; x < r.x + r.w - 20; x += 36) {
    ctx.beginPath();
    ctx.moveTo(x, r.y + r.h / 2 - 11);
    ctx.lineTo(x + 12, r.y + r.h / 2);
    ctx.lineTo(x, r.y + r.h / 2 + 11);
    ctx.lineTo(x - 12, r.y + r.h / 2);
    ctx.closePath();
    ctx.stroke();
  }
  if (!state.inv.owned.includes('brass-key')) {
    // Turned-up corner with a brass glint beneath.
    ctx.fillStyle = '#8a444a';
    ctx.beginPath();
    ctx.moveTo(r.x + r.w - 74, r.y + r.h);
    ctx.lineTo(r.x + r.w, r.y + r.h);
    ctx.lineTo(r.x + r.w, r.y + 12);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#c9962e'; ctx.lineWidth = 2.5; ctx.stroke();
    const glint = 0.65 + Math.sin(now / 300) * 0.35;
    ctx.save();
    ctx.globalAlpha = glint;
    drawItemIcon(ctx, 'brass-key', r.x + r.w - 40, r.y + r.h - 15, 0.62);
    ctx.restore();
    labelPlate(ctx, 'something glints', r.x + r.w - 66, r.y - 16, 17, '#ffe9a8');
  }
  ctx.restore();
}

function drawPadlock(ctx, x, y, open, label) {
  ctx.save();
  ctx.strokeStyle = open ? '#7fd8a8' : '#9fb4ba';
  ctx.lineWidth = 7;
  ctx.beginPath();
  if (open) ctx.arc(x + 8, y - 16, 16, Math.PI * 0.95, Math.PI * 2.25);
  else ctx.arc(x, y - 14, 16, Math.PI, Math.PI * 2);
  ctx.stroke();
  const g = ctx.createLinearGradient(x - 26, y, x + 26, y + 44);
  g.addColorStop(0, open ? '#2e7d4f' : '#8a6420');
  g.addColorStop(1, open ? '#1d5535' : '#5f430f');
  ctx.fillStyle = g;
  rr(ctx, x - 27, y - 14, 54, 46, 9);
  ctx.fill();
  ctx.strokeStyle = open ? '#b8f0cd' : '#ffcd5c';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = '#04181c';
  ctx.beginPath(); ctx.arc(x, y + 4, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(x - 3, y + 6, 6, 13);
  ctx.fillStyle = open ? '#b8f0cd' : '#ffe9a8';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x, y + 48);
  ctx.restore();
}

function drawSymbol(ctx, id, x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  if (id === 'BELL') {
    ctx.beginPath();
    ctx.moveTo(-size * 0.32, -size * 0.42);
    ctx.bezierCurveTo(-size * 0.62, -size * 0.1, -size * 0.66, size * 0.22, -size * 0.78, size * 0.4);
    ctx.lineTo(size * 0.78, size * 0.4);
    ctx.bezierCurveTo(size * 0.66, size * 0.22, size * 0.62, -size * 0.1, size * 0.32, -size * 0.42);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath(); ctx.arc(0, size * 0.62, size * 0.16, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'WAVE') {
    for (let row = -1; row <= 1; row++) {
      ctx.beginPath();
      for (let px = -size; px <= size; px += 4) {
        const py = row * size * 0.42 + Math.sin((px / size) * Math.PI * 1.6) * size * 0.2;
        if (px === -size) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  } else {
    ctx.beginPath(); ctx.arc(-size * 0.45, 0, size * 0.42, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-size * 0.05, 0); ctx.lineTo(size * 0.95, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(size * 0.55, 0); ctx.lineTo(size * 0.55, size * 0.45); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(size * 0.95, 0); ctx.lineTo(size * 0.95, size * 0.58); ctx.stroke();
  }
  ctx.restore();
}

function drawDoor(ctx, state, now) {
  const d = LAYOUT.door;
  ctx.save();
  // Stone arch frame.
  ctx.fillStyle = '#0d2f37';
  rr(ctx, d.x - 14, d.y - 14, d.w + 28, d.h + 14, 18);
  ctx.fill();
  ctx.strokeStyle = '#2e6b76'; ctx.lineWidth = 3; ctx.stroke();

  if (state.won) {
    // Daylight beyond: warm sky, distant rooftops, light spilling in.
    const sky = ctx.createLinearGradient(d.x, d.y, d.x, d.y + d.h);
    sky.addColorStop(0, '#fff3cf');
    sky.addColorStop(0.55, '#ffd98a');
    sky.addColorStop(1, '#f0a95c');
    ctx.fillStyle = sky;
    rr(ctx, d.x, d.y, d.w, d.h, 12);
    ctx.fill();
    ctx.fillStyle = '#fffbe8';
    ctx.beginPath(); ctx.arc(d.x + d.w - 62, d.y + 84, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(122,74,32,0.85)';
    ctx.beginPath();
    ctx.moveTo(d.x, d.y + d.h);
    ctx.lineTo(d.x, d.y + 300); ctx.lineTo(d.x + 62, d.y + 252); ctx.lineTo(d.x + 118, d.y + 300);
    ctx.lineTo(d.x + 176, d.y + 262); ctx.lineTo(d.x + d.w, d.y + 308); ctx.lineTo(d.x + d.w, d.y + d.h);
    ctx.closePath(); ctx.fill();
    const spill = ctx.createLinearGradient(d.x, d.y + d.h, d.x - 330, d.y + d.h);
    spill.addColorStop(0, 'rgba(255,217,138,0.5)');
    spill.addColorStop(1, 'rgba(255,217,138,0)');
    ctx.fillStyle = spill;
    ctx.beginPath();
    ctx.moveTo(d.x, d.y + d.h - 30);
    ctx.lineTo(d.x - 330, 600);
    ctx.lineTo(d.x + 40, 600);
    ctx.lineTo(d.x + 60, d.y + d.h - 30);
    ctx.closePath(); ctx.fill();
    // Door leaf swung wide against the wall.
    ctx.fillStyle = '#173d46';
    rr(ctx, d.x + d.w - 34, d.y + 8, 30, d.h - 16, 8);
    ctx.fill();
    ctx.strokeStyle = '#c9962e'; ctx.lineWidth = 3; ctx.stroke();
  } else {
    const iron = ctx.createLinearGradient(d.x, d.y, d.x + d.w, d.y + d.h);
    iron.addColorStop(0, '#24525e');
    iron.addColorStop(0.5, '#173d46');
    iron.addColorStop(1, '#0f3038');
    ctx.fillStyle = iron;
    rr(ctx, d.x, d.y, d.w, d.h, 12);
    ctx.fill();
    ctx.strokeStyle = '#c9962e'; ctx.lineWidth = 4; ctx.stroke();
    // Iron bands and rivets.
    ctx.fillStyle = 'rgba(4,24,28,0.55)';
    [d.y + 66, d.y + 196, d.y + 326].forEach((y) => ctx.fillRect(d.x + 8, y, d.w - 16, 20));
    ctx.fillStyle = '#e8b64c';
    for (let y = d.y + 26; y < d.y + d.h - 10; y += 54) {
      [d.x + 20, d.x + d.w - 20].forEach((x) => {
        ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
      });
    }
    // Wheel handle.
    ctx.strokeStyle = '#9fb4ba';
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(d.x + d.w - 62, d.y + 336, 34, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(d.x + d.w - 96, d.y + 336); ctx.lineTo(d.x + d.w - 28, d.y + 336);
    ctx.moveTo(d.x + d.w - 62, d.y + 302); ctx.lineTo(d.x + d.w - 62, d.y + 370);
    ctx.stroke();
  }

  labelPlate(ctx, state.won ? 'THE WAY OUT' : 'IRON DOOR', d.x + d.w / 2, d.y + 32, 25);

  // Engraved plaque: unreadable scratches until the lens reads it.
  const p = LAYOUT.plaque;
  if (!state.won) {
    const pg = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);
    pg.addColorStop(0, '#8a6420');
    pg.addColorStop(1, '#5f430f');
    ctx.fillStyle = pg;
    rr(ctx, p.x, p.y, p.w, p.h, 10);
    ctx.fill();
    ctx.strokeStyle = '#ffcd5c'; ctx.lineWidth = 3; ctx.stroke();
    if (state.plaqueRead) {
      drawSymbol(ctx, 'BELL', p.x + 34, p.y + 36, 17, '#fff3cf');
      drawSymbol(ctx, 'WAVE', p.x + p.w / 2, p.y + 36, 17, '#bfeef2');
      drawSymbol(ctx, 'KEY', p.x + p.w - 36, p.y + 36, 17, '#ffe9a8');
      ctx.fillStyle = '#fff3cf';
      ctx.font = 'bold 17px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('BELL → WAVE → KEY', p.x + p.w / 2, p.y + 74);
    } else {
      ctx.strokeStyle = 'rgba(255,243,207,0.75)';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(p.x + 20, p.y + 20 + i * 17);
        ctx.bezierCurveTo(p.x + 58, p.y + 11 + i * 17, p.x + 100, p.y + 29 + i * 17, p.x + p.w - 20, p.y + 18 + i * 17);
        ctx.stroke();
      }
      ctx.fillStyle = '#ffe9a8';
      ctx.font = 'italic 16px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('too fine to read', p.x + p.w / 2, p.y + p.h - 14);
    }
  }

  // The three labelled padlocks down the door's left edge.
  drawPadlock(ctx, d.x + 44, d.y + 110, state.safeOpen, 'KEYPAD');
  drawPadlock(ctx, d.x + 44, d.y + 226, state.dialSolved, 'DIAL');
  drawPadlock(ctx, d.x + 44, d.y + 342, state.won, 'SYMBOLS');
  ctx.restore();
}

function drawLevers(ctx, state, now) {
  ctx.save();
  labelPlate(ctx, 'SYMBOL LEVERS', 932, 166, 17);
  LAYOUT.levers.forEach((lever) => {
    const pressed = state.leverSeq.includes(lever.id);
    const plate = ctx.createLinearGradient(lever.x, lever.y, lever.x + lever.w, lever.y + lever.h);
    plate.addColorStop(0, pressed ? '#2e7d4f' : '#173d46');
    plate.addColorStop(1, pressed ? '#1d5535' : '#0a242b');
    ctx.fillStyle = plate;
    rr(ctx, lever.x, lever.y, lever.w, lever.h, 11);
    ctx.fill();
    ctx.strokeStyle = pressed ? '#b8f0cd' : '#c9962e';
    ctx.lineWidth = pressed ? 3.5 : 2.5;
    ctx.stroke();
    if (pressed) {
      ctx.save();
      ctx.shadowColor = 'rgba(127,216,168,0.9)';
      ctx.shadowBlur = 16;
      ctx.strokeRect(lever.x + 2, lever.y + 2, lever.w - 4, lever.h - 4);
      ctx.restore();
    }
    drawSymbol(ctx, lever.id, lever.x + lever.w / 2, lever.y + 27, 16,
      pressed ? '#eafff1' : lever.id === 'BELL' ? '#ff8a76' : lever.id === 'WAVE' ? '#9fd8dc' : '#ffcd5c');
    // Slot and handle: up when waiting, thrown down when pressed in order.
    ctx.fillStyle = '#04181c';
    rr(ctx, lever.x + lever.w / 2 - 6, lever.y + 48, 12, 34, 6);
    ctx.fill();
    const hy = pressed ? lever.y + 76 : lever.y + 54;
    ctx.strokeStyle = '#d7e4e8';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(lever.x + lever.w / 2, lever.y + 82);
    ctx.lineTo(lever.x + lever.w / 2, hy);
    ctx.stroke();
    ctx.fillStyle = pressed ? '#7fd8a8' : '#d8452f';
    ctx.beginPath(); ctx.arc(lever.x + lever.w / 2, hy, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = pressed ? '#eafff1' : '#ffe9a8';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(lever.id, lever.x + lever.w / 2, lever.y + lever.h - 9);
  });
  ctx.restore();
}

export function drawFloodWater(ctx, state, now) {
  const level = state.waterY;
  if (level >= 600) return;
  ctx.save();
  const g = ctx.createLinearGradient(0, level, 0, 600);
  g.addColorStop(0, 'rgba(64,170,185,0.55)');
  g.addColorStop(0.35, 'rgba(24,110,128,0.62)');
  g.addColorStop(1, 'rgba(8,60,76,0.78)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, 600);
  for (let x = 0; x <= 1280; x += 16) {
    const y = level + Math.sin(x / 58 + now / 420) * 4.5 + Math.sin(x / 23 - now / 260) * 2;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(1280, 600);
  ctx.closePath();
  ctx.fill();
  // Bright wave crest and drifting foam flecks.
  ctx.strokeStyle = 'rgba(210,250,252,0.85)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = 0; x <= 1280; x += 16) {
    const y = level + Math.sin(x / 58 + now / 420) * 4.5 + Math.sin(x / 23 - now / 260) * 2;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.fillStyle = 'rgba(230,252,253,0.7)';
  for (let i = 0; i < 26; i++) {
    const x = ((i * 173 + now / 28) % 1300) - 10;
    const y = level + 12 + ((i * 37) % Math.max(10, 588 - level));
    ctx.beginPath(); ctx.ellipse(x, y, 9, 2.6, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawDust(ctx, now) {
  ctx.save();
  ctx.fillStyle = 'rgba(255,243,207,0.5)';
  for (let i = 0; i < 42; i++) {
    const x = (i * 211 + Math.sin(now / 1600 + i) * 26 + 1280) % 1280;
    const y = 130 + ((i * 97 + now / 90) % 420);
    ctx.globalAlpha = 0.16 + 0.3 * Math.abs(Math.sin(now / 900 + i * 1.3));
    ctx.beginPath(); ctx.arc(x, y, 1.8, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawParticles(ctx, state, now) {
  ctx.save();
  state.particles = state.particles.filter((p) => now - p.born < p.life);
  state.particles.forEach((p) => {
    const age = (now - p.born) / p.life;
    const x = p.x + p.vx * age * 60;
    const y = p.y + p.vy * age * 60 - age * age * 26;
    ctx.globalAlpha = 1 - age;
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(x, y, p.r * (1 - age * 0.5), 0, Math.PI * 2); ctx.fill();
  });
  ctx.restore();
}

function drawNoteOverlay(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(2,14,17,0.5)';
  ctx.fillRect(0, 84, 1280, 516);
  const x = 96, y = 148, w = 452, h = 348;
  ctx.shadowColor = 'rgba(0,0,0,0.7)';
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 10;
  const paper = ctx.createLinearGradient(x, y, x + w, y + h);
  paper.addColorStop(0, '#f2e6c4');
  paper.addColorStop(1, '#dcc491');
  ctx.fillStyle = paper;
  rr(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = '#b39b62'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = 'rgba(122,84,20,0.32)';
  ctx.beginPath(); ctx.ellipse(x + w - 44, y + h - 40, 38, 20, 0.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + 40, y + 36, 22, 13, -0.3, 0, Math.PI * 2); ctx.fill();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#5d4a22';
  ctx.font = 'bold 25px Georgia, serif';
  ctx.fillText('OIL-STAINED NOTE', x + w / 2, y + 46);
  ctx.strokeStyle = '#b39b62'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + 60, y + 72); ctx.lineTo(x + w - 60, y + 72); ctx.stroke();
  ctx.fillStyle = '#3d2f14';
  ctx.font = 'italic bold 34px Georgia, serif';
  ctx.fillText('“the dial drinks', x + w / 2, y + 126);
  ctx.fillText('what the bell counts”', x + w / 2, y + 172);
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillStyle = '#6d5a34';
  ctx.fillText('— scratched under the oil,', x + w / 2, y + 232);
  ctx.fillText('in the clockmaker’s hand', x + w / 2, y + 264);
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillStyle = '#8a6420';
  ctx.fillText('click anywhere to put it away', x + w / 2, y + h - 32);
  ctx.restore();
}

function drawHeader(ctx, state, now) {
  const g = ctx.createLinearGradient(0, 0, 0, 84);
  g.addColorStop(0, '#0d333c');
  g.addColorStop(1, '#062026');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 84);
  ctx.fillStyle = '#c9962e';
  ctx.fillRect(0, 82, 1280, 2.5);

  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffcd5c';
  ctx.font = 'bold 47px Georgia, serif';
  ctx.fillText('THE NINTH BELL', 26, 36);
  ctx.fillStyle = '#9fd8dc';
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillText('escape the flooded clockmaker’s vault · 3 chained locks', 28, 68);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#e8f2f0';
  ctx.font = 'bold 27px Georgia, serif';
  ctx.fillText('⏱ ' + formatTime(state.elapsed), 1112, 30);
  ctx.fillStyle = locksOpened(state) === 3 ? '#7fd8a8' : '#ffcd5c';
  ctx.font = 'bold 23px Georgia, serif';
  ctx.fillText('🔒 LOCKS ' + locksOpened(state) + '/3', 1112, 63);
  drawHintButton(ctx, state.hints, now, state.won);

  // Objective strip: always one clear next step.
  ctx.fillStyle = 'rgba(4,24,28,0.92)';
  ctx.fillRect(0, 84, 1280, 34);
  ctx.fillStyle = '#c9962e';
  ctx.fillRect(0, 116, 1280, 2);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.fillText('Next: ' + state.objective, 26, 102);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#7fa5ad';
  ctx.font = 'italic 18px Georgia, serif';
  ctx.fillText(state.won ? 'the water is falling, the bell is silent' : 'the water is rising…', 1254, 102);
}

function drawMessageBar(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(3,18,22,0.9)';
  ctx.fillRect(0, 560, 1280, 40);
  ctx.fillStyle = '#2e6b76';
  ctx.fillRect(0, 560, 1280, 2);
  ctx.fillStyle = '#e8f2f0';
  ctx.font = '21px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.message, 640, 581);
  ctx.restore();
}

function drawWinBanner(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(3,18,22,0.35)';
  ctx.fillRect(0, 118, 1280, 442);
  // Banner sits left of centre so the open door and lit levers stay visible.
  const x = 232, y = 196, w = 560, h = 330;
  const cx = x + w / 2;
  ctx.shadowColor = 'rgba(0,0,0,0.75)';
  ctx.shadowBlur = 36;
  ctx.shadowOffsetY = 12;
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#14424c');
  g.addColorStop(1, '#08262e');
  ctx.fillStyle = g;
  rr(ctx, x, y, w, h, 22);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = '#ffcd5c';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffcd5c';
  ctx.font = 'bold 76px Georgia, serif';
  ctx.fillText('ESCAPED!', cx, y + 76);
  ctx.fillStyle = '#e8f2f0';
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText('Daylight. Dry stone. The ninth bell lets you go.', cx, y + 136);
  ctx.font = 'bold 28px Georgia, serif';
  ctx.fillStyle = '#9fd8dc';
  ctx.fillText('Time ' + formatTime(state.elapsed) + '   ·   Hints used ' + state.hints.used + '   ·   Locks 3/3', cx, y + 188);
  drawSymbol(ctx, 'BELL', cx - 84, y + 228, 18, '#ff8a76');
  drawSymbol(ctx, 'WAVE', cx, y + 228, 18, '#9fd8dc');
  drawSymbol(ctx, 'KEY', cx + 84, y + 228, 18, '#ffcd5c');
  const r = LAYOUT.restart;
  const bg = ctx.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
  bg.addColorStop(0, '#a87c22');
  bg.addColorStop(1, '#6d4e10');
  ctx.fillStyle = bg;
  rr(ctx, r.x, r.y, r.w, r.h, 14);
  ctx.fill();
  ctx.strokeStyle = '#ffcd5c'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#fff3cf';
  ctx.font = 'bold 27px Georgia, serif';
  ctx.fillText('↻  PLAY AGAIN', r.x + r.w / 2, r.y + r.h / 2 + 1);
  ctx.restore();
}

export function renderRoom(ctx, state, now) {
  ctx.save();
  if (now < state.shakeUntil) {
    const k = (state.shakeUntil - now) / 420;
    ctx.translate(Math.sin(now / 26) * 7 * k, Math.cos(now / 31) * 4 * k);
  }
  drawWall(ctx, now);
  drawPipes(ctx, state, now);
  drawSafe(ctx, state);
  drawClock(ctx, state, now);
  drawBell(ctx, state, now);
  drawRugAndKey(ctx, state, now);
  // Flood water rises over the floor and rug, but the door, levers and dial
  // labels stay crisp above it so every lock remains readable at a glance.
  drawFloodWater(ctx, state, now);
  drawDoor(ctx, state, now);
  drawLevers(ctx, state, now);
  drawDial(ctx, state, now);

  // The cracked lens where the drained pipe dropped it.
  if (state.lensDropped && !state.inv.owned.includes('cracked-lens')) {
    const l = LAYOUT.lensFloor;
    ctx.save();
    ctx.shadowColor = 'rgba(159,216,220,0.95)';
    ctx.shadowBlur = 18 + Math.sin(now / 240) * 7;
    drawItemIcon(ctx, 'cracked-lens', l.x, l.y, 0.85);
    ctx.restore();
    labelPlate(ctx, 'Cracked lens', l.x, l.y - 52, 19, '#dff7fa', '#3d7c88');
  }

  drawDust(ctx, now);
  drawParticles(ctx, state, now);

  // Vignette: the vault presses in at the edges.
  const v = ctx.createRadialGradient(640, 360, 380, 640, 360, 820);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(1,10,13,0.55)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 84, 1280, 516);
  ctx.restore();

  drawHeader(ctx, state, now);
  drawMessageBar(ctx, state);
  drawInventory(ctx, state.inv, now);
  if (state.noteOpen) drawNoteOverlay(ctx);
  if (state.keypadOpen) drawKeypadPanel(ctx, state, now);
  if (state.won) drawWinBanner(ctx, state);
}
