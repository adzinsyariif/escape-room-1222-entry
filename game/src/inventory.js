// inventory.js — the four findable items, their vector icons, and the bottom inventory bar.
// Items are drawn, never loaded: the same icon function serves the room, panels and bar.

export const ITEMS = {
  screwdriver: { name: 'Screwdriver', blurb: 'Flat-head, handle worn smooth. Found buried in the plant pot.' },
  uvTorch: { name: 'UV Torch', blurb: 'Keeper\u2019s inspection torch. It makes hidden ink glow.' },
  brassKey: { name: 'Brass Key', blurb: 'Heavy, warm from the drawer. Cut for the door\u2019s top lock.' },
  crank: { name: 'Iron Crank', blurb: 'The dial wheel\u2019s missing handle, kept in the safe.' },
};
export const ITEM_ORDER = ['screwdriver', 'uvTorch', 'brassKey', 'crank'];

export function drawItemIcon(c, id, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s / 48, s / 48); c.lineCap = 'round'; c.lineJoin = 'round';
  if (id === 'screwdriver') {
    c.rotate(-0.7);
    c.fillStyle = '#b8452e'; roundRect(c, -7, -4, 14, 24, 6); c.fill();
    c.fillStyle = '#8f3220'; roundRect(c, -7, 4, 14, 4, 2); c.fill();
    c.fillStyle = '#c9d4d8'; c.fillRect(-2.5, -24, 5, 20);
    c.fillStyle = '#8fa3ab'; c.beginPath(); c.moveTo(-4, -24); c.lineTo(4, -24); c.lineTo(2, -30); c.lineTo(-2, -30); c.closePath(); c.fill();
  } else if (id === 'uvTorch') {
    c.rotate(0.5);
    c.fillStyle = '#2c3440'; roundRect(c, -7, -6, 14, 28, 4); c.fill();
    c.fillStyle = '#48566a'; roundRect(c, -9, -18, 18, 13, 3); c.fill();
    const g = c.createRadialGradient(0, -12, 1, 0, -12, 9);
    g.addColorStop(0, '#e6ccff'); g.addColorStop(0.5, '#9b5de5'); g.addColorStop(1, 'rgba(155,93,229,0)');
    c.fillStyle = g; c.beginPath(); c.arc(0, -12, 9, 0, 7); c.fill();
    c.fillStyle = '#ffd166'; c.fillRect(-2, 2, 4, 7);
  } else if (id === 'brassKey') {
    c.rotate(0.6);
    c.strokeStyle = '#d9a441'; c.lineWidth = 5;
    c.beginPath(); c.arc(0, -14, 9, 0, 7); c.stroke();
    c.strokeStyle = '#b9822e'; c.lineWidth = 2; c.beginPath(); c.arc(0, -14, 5.5, 0, 7); c.stroke();
    c.fillStyle = '#d9a441'; c.fillRect(-2.5, -6, 5, 30);
    c.fillRect(2.5, 12, 9, 5); c.fillRect(2.5, 20, 7, 5);
    c.fillStyle = '#f2cd7e'; c.fillRect(-2.5, -6, 2, 30);
  } else if (id === 'crank') {
    c.strokeStyle = '#7d8a94'; c.lineWidth = 6;
    c.beginPath(); c.moveTo(-14, 14); c.lineTo(2, 14); c.lineTo(2, -6); c.stroke();
    c.fillStyle = '#4a4238'; roundRect(c, -4, -22, 12, 18, 5); c.fill();
    c.fillStyle = '#6b5d4a'; roundRect(c, -4, -22, 5, 18, 3); c.fill();
    c.fillStyle = '#aebac2'; c.beginPath(); c.arc(-14, 14, 6, 0, 7); c.fill();
    c.fillStyle = '#39434c'; c.beginPath(); c.arc(-14, 14, 2.6, 0, 7); c.fill();
  }
  c.restore();
}

export function roundRect(c, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + rr, y); c.arcTo(x + w, y, x + w, y + h, rr); c.arcTo(x + w, y + h, x, y + h, rr);
  c.arcTo(x, y + h, x, y, rr); c.arcTo(x, y, x + w, y, rr); c.closePath();
}

// Bar geometry shared by drawing and click hit-testing (input.js imports slotAt).
export const BAR = { y: 624, h: 96, slotW: 132, slotH: 76, x0: 196, gap: 12 };
export function slotRect(i) { return { x: BAR.x0 + i * (BAR.slotW + BAR.gap), y: BAR.y + 10, w: BAR.slotW, h: BAR.slotH }; }
export function slotAt(px, py) {
  for (let i = 0; i < ITEM_ORDER.length; i++) {
    const r = slotRect(i);
    if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return ITEM_ORDER[i];
  }
  return null;
}

export function drawInventoryBar(c, state, t) {
  const grad = c.createLinearGradient(0, BAR.y, 0, 720);
  grad.addColorStop(0, '#18222b'); grad.addColorStop(1, '#0b1118');
  c.fillStyle = grad; c.fillRect(0, BAR.y, 1280, BAR.h);
  c.fillStyle = '#c9a24d'; c.fillRect(0, BAR.y, 1280, 2);
  c.fillStyle = '#0a0f14'; c.fillRect(0, BAR.y + 2, 1280, 2);

  c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillStyle = '#e8dcc0'; c.font = '700 17px Georgia, serif';
  c.fillText('INVENTORY', 26, BAR.y + 30);
  c.fillStyle = '#8fa3ab'; c.font = '12px Georgia, serif';
  c.fillText('click item, then', 26, BAR.y + 52);
  c.fillText('click where to use it', 26, BAR.y + 68);
  c.fillStyle = '#5d707c'; c.font = '11px Georgia, serif';
  c.fillText('keys 1\u20134 select', 26, BAR.y + 84);

  ITEM_ORDER.forEach((id, i) => {
    const r = slotRect(i);
    const held = state.inventory.includes(id);
    const selected = state.selected === id;
    c.fillStyle = selected ? '#31455a' : held ? '#1d2a36' : '#121a22';
    roundRect(c, r.x, r.y, r.w, r.h, 10); c.fill();
    c.strokeStyle = selected ? '#ffd166' : held ? '#c9a24d' : '#2c3a46';
    c.lineWidth = selected ? 3 : 1.6;
    if (selected) { c.save(); c.shadowColor = 'rgba(255,209,102,.8)'; c.shadowBlur = 10 + Math.sin(t * 5) * 4; }
    roundRect(c, r.x, r.y, r.w, r.h, 10); c.stroke();
    if (selected) c.restore();
    if (held) {
      drawItemIcon(c, id, r.x + 34, r.y + r.h / 2, 52);
      c.fillStyle = '#f0e6cc'; c.font = `700 ${ITEMS[id].name.length > 9 ? 12 : 15}px Georgia, serif`; c.textAlign = 'left';
      const words = ITEMS[id].name.split(' ');
      words.forEach((w, k) => c.fillText(w, r.x + 61, r.y + 26 + k * 18));
      c.fillStyle = '#7e939f'; c.font = '11px Georgia, serif';
      c.fillText(`[${i + 1}]`, r.x + 64, r.y + r.h - 12);
    } else {
      c.strokeStyle = '#33434f'; c.lineWidth = 1.4; c.setLineDash([5, 5]);
      roundRect(c, r.x + 8, r.y + 8, r.w - 16, r.h - 16, 8); c.stroke(); c.setLineDash([]);
      c.fillStyle = '#46586a'; c.font = 'italic 13px Georgia, serif'; c.textAlign = 'center';
      c.fillText('not found', r.x + r.w / 2, r.y + r.h / 2);
    }
  });

  // Selected-item readout, right of the slots.
  const rx = BAR.x0 + 4 * (BAR.slotW + BAR.gap) + 6;
  c.textAlign = 'left';
  if (state.selected && ITEMS[state.selected]) {
    c.fillStyle = '#ffd166'; c.font = '700 15px Georgia, serif';
    c.fillText(`Using: ${ITEMS[state.selected].name}`, rx, BAR.y + 26);
    c.fillStyle = '#b9c8cf'; c.font = '12.5px Georgia, serif';
    wrapText(c, ITEMS[state.selected].blurb, rx, BAR.y + 46, 1280 - rx - 18, 16, 3);
  } else {
    c.fillStyle = '#8fa3ab'; c.font = 'italic 13px Georgia, serif';
    wrapText(c, 'Nothing selected. Examine the room \u2014 the keeper hid everything in plain sight.', rx, BAR.y + 30, 1280 - rx - 18, 17, 3);
  }
}

export function wrapText(c, text, x, y, maxW, lineH, maxLines = 99) {
  const words = String(text).split(' ');
  let line = ''; let lines = 0;
  for (const w of words) {
    const trial = line ? `${line} ${w}` : w;
    if (c.measureText(trial).width > maxW && line) {
      c.fillText(line, x, y + lines * lineH); lines++; line = w;
      if (lines >= maxLines) return lines;
    } else line = trial;
  }
  if (line && lines < maxLines) { c.fillText(line, x, y + lines * lineH); lines++; }
  return lines;
}
