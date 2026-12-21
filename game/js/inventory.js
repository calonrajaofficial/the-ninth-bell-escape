// inventory.js — the four named finds of the vault and the bar that holds them.
// Every slot keeps its full name readable at a glance: Brass winding key,
// Iron crank, Oil-stained note, Cracked lens. The selected item lifts and glows.

export const ITEMS = [
  { id: 'brass-key', name: 'Brass winding key', short: 'winding key' },
  { id: 'iron-crank', name: 'Iron crank', short: 'crank' },
  { id: 'oil-note', name: 'Oil-stained note', short: 'note' },
  { id: 'cracked-lens', name: 'Cracked lens', short: 'lens' },
];

export const INVENTORY_BAR = { x: 0, y: 600, w: 1280, h: 120 };
export const SLOT = { x0: 24, y: 612, w: 292, h: 94, gap: 16 };

export function slotRect(index) {
  return { x: SLOT.x0 + index * (SLOT.w + SLOT.gap), y: SLOT.y, w: SLOT.w, h: SLOT.h };
}

export function slotCenter(index) {
  const r = slotRect(index);
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}

export function createInventory() {
  return { owned: [], selected: null };
}

export function takeItem(inv, id) {
  if (!inv.owned.includes(id)) inv.owned.push(id);
  inv.selected = id;
  return inv;
}

export function hasItem(inv, id) {
  return inv.owned.includes(id);
}

export function selectItem(inv, id) {
  inv.selected = inv.selected === id ? null : id;
  return inv.selected;
}

export function inventoryHit(x, y) {
  for (let i = 0; i < ITEMS.length; i++) {
    const r = slotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return ITEMS[i].id;
  }
  return null;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Little painted icons, drawn the same way in the bar and inside the room.
export function drawItemIcon(ctx, id, cx, cy, scale) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (id === 'brass-key') {
    ctx.strokeStyle = '#e8b64c';
    ctx.fillStyle = '#c9962e';
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(-26, 0, 17, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(38, 0); ctx.stroke();
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(26, 16); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(38, 0); ctx.lineTo(38, 20); ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(-32, -7, 4, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'iron-crank') {
    ctx.strokeStyle = '#9fb4ba';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(-34, 22); ctx.lineTo(-6, 22); ctx.lineTo(-6, -16); ctx.lineTo(26, -16);
    ctx.stroke();
    ctx.strokeStyle = '#5d7076';
    ctx.lineWidth = 11;
    ctx.beginPath(); ctx.moveTo(26, -16); ctx.lineTo(40, -16); ctx.stroke();
    ctx.fillStyle = '#d7e4e8';
    ctx.beginPath(); ctx.arc(-34, 22, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#33474e';
    ctx.beginPath(); ctx.arc(-34, 22, 3.5, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'oil-note') {
    ctx.rotate(-0.06);
    ctx.fillStyle = '#e9dcbc';
    roundRect(ctx, -34, -26, 68, 52, 4); ctx.fill();
    ctx.strokeStyle = '#b39b62'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.strokeStyle = '#6d5a34'; ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-24, -12 + i * 13);
      ctx.bezierCurveTo(-8, -17 + i * 13, 6, -7 + i * 13, 24, -12 + i * 13);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(122,84,20,0.5)';
    ctx.beginPath(); ctx.ellipse(18, 16, 13, 8, 0.4, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'cracked-lens') {
    const g = ctx.createRadialGradient(-8, -10, 4, 0, 0, 34);
    g.addColorStop(0, 'rgba(210,245,250,0.95)');
    g.addColorStop(0.6, 'rgba(120,200,215,0.55)');
    g.addColorStop(1, 'rgba(40,110,130,0.75)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, 31, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c9962e'; ctx.lineWidth = 6; ctx.stroke();
    ctx.strokeStyle = 'rgba(240,255,255,0.9)'; ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-4, -28); ctx.lineTo(4, -8); ctx.lineTo(-10, 6); ctx.lineTo(2, 26);
    ctx.moveTo(4, -8); ctx.lineTo(24, -16);
    ctx.moveTo(-10, 6); ctx.lineTo(-26, 14);
    ctx.stroke();
    ctx.strokeStyle = '#8a6420'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(22, 22); ctx.lineTo(38, 38); ctx.stroke();
  }
  ctx.restore();
}

export function drawInventory(ctx, inv, now) {
  const grad = ctx.createLinearGradient(0, INVENTORY_BAR.y, 0, 720);
  grad.addColorStop(0, '#0a2e35');
  grad.addColorStop(1, '#041a1f');
  ctx.fillStyle = grad;
  ctx.fillRect(0, INVENTORY_BAR.y, 1280, INVENTORY_BAR.h);
  ctx.fillStyle = '#c9962e';
  ctx.fillRect(0, INVENTORY_BAR.y, 1280, 3);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  ITEMS.forEach((item, i) => {
    const r = slotRect(i);
    const owned = inv.owned.includes(item.id);
    const selected = inv.selected === item.id && owned;
    const lift = selected ? -7 : 0;
    const y = r.y + lift;

    if (selected) {
      ctx.save();
      ctx.shadowColor = 'rgba(255,205,92,0.85)';
      ctx.shadowBlur = 22 + Math.sin(now / 240) * 6;
      ctx.fillStyle = 'rgba(255,205,92,0.16)';
      roundRect(ctx, r.x - 3, y - 3, r.w + 6, r.h + 6, 14);
      ctx.fill();
      ctx.restore();
    }

    const slotGrad = ctx.createLinearGradient(r.x, y, r.x, y + r.h);
    slotGrad.addColorStop(0, owned ? '#14424c' : '#0b272e');
    slotGrad.addColorStop(1, owned ? '#0a2c34' : '#071c21');
    ctx.fillStyle = slotGrad;
    roundRect(ctx, r.x, y, r.w, r.h, 12);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffcd5c' : owned ? '#2e6b76' : '#1b3d44';
    ctx.lineWidth = selected ? 3.5 : 2;
    ctx.stroke();

    // Numbered corner so the four finds read as a counted set.
    ctx.fillStyle = owned ? '#ffcd5c' : '#41666e';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(String(i + 1), r.x + 13, y + 18);

    if (owned) {
      drawItemIcon(ctx, item.id, r.x + 62, y + r.h / 2, 0.92);
      ctx.fillStyle = selected ? '#fff3cf' : '#e8f2f0';
      ctx.font = 'bold 25px Georgia, serif';
      const words = item.name.split(' ');
      if (item.name.length > 15) {
        ctx.fillText(words.slice(0, -1).join(' '), r.x + 118, y + 32);
        ctx.fillText(words[words.length - 1], r.x + 118, y + 63);
      } else {
        ctx.fillText(item.name, r.x + 118, y + r.h / 2);
      }
      if (item.id === 'oil-note') {
        ctx.fillStyle = '#9fd8dc';
        ctx.font = 'italic 16px Georgia, serif';
        ctx.fillText('click to read', r.x + 118, y + 82);
      }
    } else {
      ctx.strokeStyle = '#274b53';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      roundRect(ctx, r.x + 34, y + 20, 56, 54, 10);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#4d727b';
      ctx.font = 'italic 21px Georgia, serif';
      ctx.fillText('not found yet', r.x + 112, y + r.h / 2);
    }
  });
  ctx.textAlign = 'left';
}
