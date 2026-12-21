// room-art.js — the whole chart room drawn as canvas vector art, one frame, no images.
// Uneasy palette: deep teal walls, sickly lamp-green, brass, rust red, black sea water.
// HOTSPOTS is the single source of click geometry, shared with input.js.

import { drawItemIcon, roundRect } from './inventory.js';

export const HOTSPOTS = [
  { id: 'window', label: 'Barred window', x: 58, y: 100, w: 184, h: 188 },
  { id: 'chart', label: 'Tide chart', x: 56, y: 308, w: 200, h: 152 },
  { id: 'logbook', label: 'Keeper\u2019s logbook', x: 296, y: 366, w: 118, h: 42 },
  { id: 'plant', label: 'Plant pot', x: 490, y: 312, w: 88, h: 98 },
  { id: 'drawer', label: 'Screwed drawer', x: 390, y: 426, w: 172, h: 70 },
  { id: 'painting', label: 'Storm painting', x: 594, y: 112, w: 220, h: 196 },
  { id: 'clock', label: 'Stopped clock', x: 836, y: 92, w: 120, h: 158 },
  { id: 'safe', label: 'Safe \u00b7 keypad', x: 804, y: 402, w: 172, h: 162 },
  { id: 'doorKey', label: 'Door lock 1 \u00b7 brass key', x: 1026, y: 196, w: 158, h: 76 },
  { id: 'doorDial', label: 'Door lock 2 \u00b7 dial wheel', x: 1026, y: 288, w: 158, h: 128 },
  { id: 'doorBolt', label: 'Door lock 3 \u00b7 bolt lever', x: 1026, y: 436, w: 158, h: 84 },
  { id: 'door', label: 'The door \u00b7 3 locks', x: 1000, y: 92, w: 228, h: 512 },
];

const INK = '#0d151c';

function plaque(c, x, y, text) {
  c.font = '700 11px Georgia, serif';
  const w = c.measureText(text).width + 16;
  c.fillStyle = '#2a2118'; roundRect(c, x - w / 2, y, w, 19, 4); c.fill();
  c.strokeStyle = '#c9a24d'; c.lineWidth = 1; roundRect(c, x - w / 2, y, w, 19, 4); c.stroke();
  c.fillStyle = '#e8dcc0'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(text, x, y + 10);
}

function lockLamp(c, x, y, open, t) {
  const g = c.createRadialGradient(x, y, 1, x, y, 15);
  g.addColorStop(0, open ? '#b6ffc9' : '#ffb3a0');
  g.addColorStop(0.45, open ? '#2ecc71' : '#c0392b');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, 15, 0, 7); c.fill();
  c.fillStyle = open ? '#27ae60' : '#922b21';
  c.beginPath(); c.arc(x, y, 6.5, 0, 7); c.fill();
  c.strokeStyle = '#d9a441'; c.lineWidth = 1.6; c.stroke();
  c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.arc(x - 2, y - 2, 1.8, 0, 7); c.fill();
  if (!open && Math.sin(t * 2.4) > 0.86) { c.fillStyle = 'rgba(255,120,90,.35)'; c.beginPath(); c.arc(x, y, 10, 0, 7); c.fill(); }
}

export function drawRoom(c, state, t) {
  drawWallsAndFloor(c, state, t);
  drawWindow(c, t);
  drawTideChart(c, state);
  drawPainting(c, state, t);
  drawClock(c, state, t);
  drawShelf(c);
  drawDesk(c, state, t);
  drawSafe(c, state, t);
  drawDoor(c, state, t);
  drawAtmosphere(c, state, t);
  drawHover(c, state);
}

function drawWallsAndFloor(c, state, t) {
  const wall = c.createLinearGradient(0, 54, 0, 504);
  wall.addColorStop(0, '#1d3038'); wall.addColorStop(0.6, '#16262e'); wall.addColorStop(1, '#101d24');
  c.fillStyle = wall; c.fillRect(0, 54, 1280, 450);
  // Vertical wall boards with damp stains.
  for (let x = 0; x < 1280; x += 64) {
    c.fillStyle = x % 128 === 0 ? 'rgba(255,255,255,.025)' : 'rgba(0,0,0,.06)';
    c.fillRect(x, 54, 62, 450);
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x + 62, 54, 2, 450);
  }
  for (let i = 0; i < 9; i++) {
    const sx = 90 + i * 137, sy = 70 + (i * 53) % 120;
    const g = c.createRadialGradient(sx, sy, 4, sx, sy, 70);
    g.addColorStop(0, 'rgba(8,20,18,.5)'); g.addColorStop(1, 'rgba(8,20,18,0)');
    c.fillStyle = g; c.beginPath(); c.ellipse(sx, sy + 60, 34, 86, 0, 0, 7); c.fill();
  }
  // Wainscot rail.
  c.fillStyle = '#24343a'; c.fillRect(0, 470, 1280, 34);
  c.fillStyle = '#c9a24d'; c.fillRect(0, 470, 1280, 2);
  c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(0, 500, 1280, 4);
  // Floorboards in shallow perspective.
  const floor = c.createLinearGradient(0, 504, 0, 624);
  floor.addColorStop(0, '#3a2e22'); floor.addColorStop(1, '#241a12');
  c.fillStyle = floor; c.fillRect(0, 504, 1280, 120);
  c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 2;
  for (let i = -6; i <= 14; i++) {
    c.beginPath(); c.moveTo(640 + i * 70, 504); c.lineTo(640 + i * 128, 624); c.stroke();
  }
  [528, 556, 590].forEach((y) => { c.beginPath(); c.moveTo(0, y); c.lineTo(1280, y); c.stroke(); });
  // Rug, faded rust pattern.
  c.save(); c.translate(620, 578); c.scale(1, 0.32);
  c.fillStyle = '#5d2f28'; c.beginPath(); c.arc(0, 0, 300, 0, 7); c.fill();
  c.strokeStyle = '#c9a24d'; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 272, 0, 7); c.stroke();
  c.strokeStyle = 'rgba(232,220,192,.4)'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 220, 0, 7); c.stroke();
  c.restore();
  // Seawater seeping under the door, wider the longer you take.
  const seep = Math.min(190, 60 + state.elapsed * 0.55);
  const pg = c.createRadialGradient(1110, 612, 6, 1110, 612, seep);
  pg.addColorStop(0, 'rgba(70,140,150,.55)'); pg.addColorStop(1, 'rgba(70,140,150,0)');
  c.fillStyle = pg; c.beginPath(); c.ellipse(1110, 612, seep, 20, 0, 0, 7); c.fill();
  c.strokeStyle = 'rgba(180,230,235,.35)'; c.lineWidth = 1.4;
  for (let i = 0; i < 3; i++) {
    const r = ((t * 14 + i * 26) % 78) + 8;
    c.beginPath(); c.ellipse(1110, 612, r, r * 0.16, 0, 0, 7); c.stroke();
  }
  // Iron pipe with a valve, far left.
  c.fillStyle = '#33414a'; c.fillRect(14, 54, 20, 450);
  c.fillStyle = '#46565f'; c.fillRect(17, 54, 5, 450);
  [150, 320, 470].forEach((y) => { c.fillStyle = '#222d34'; c.fillRect(10, y, 28, 14); });
  c.strokeStyle = '#a63d2a'; c.lineWidth = 5;
  c.beginPath(); c.arc(24, 252, 17, 0, 7); c.stroke();
  c.lineWidth = 4;
  for (let i = 0; i < 3; i++) {
    const a = i * Math.PI * 2 / 3 + 0.4;
    c.beginPath(); c.moveTo(24, 252); c.lineTo(24 + Math.cos(a) * 17, 252 + Math.sin(a) * 17); c.stroke();
  }
}

function drawWindow(c, t) {
  const cx = 150, cy = 194, r = 84;
  c.fillStyle = '#2c2118'; c.beginPath(); c.arc(cx, cy, r + 13, 0, 7); c.fill();
  c.strokeStyle = '#c9a24d'; c.lineWidth = 3; c.beginPath(); c.arc(cx, cy, r + 13, 0, 7); c.stroke();
  c.save(); c.beginPath(); c.arc(cx, cy, r, 0, 7); c.clip();
  const sky = c.createLinearGradient(0, cy - r, 0, cy + r);
  sky.addColorStop(0, '#0a1622'); sky.addColorStop(0.55, '#14303e'); sky.addColorStop(1, '#0d2a30');
  c.fillStyle = sky; c.fillRect(cx - r, cy - r, r * 2, r * 2);
  // Moon behind torn cloud.
  c.fillStyle = '#e8e4cf'; c.beginPath(); c.arc(cx + 38, cy - 42, 17, 0, 7); c.fill();
  c.fillStyle = 'rgba(16,34,44,.85)';
  c.beginPath(); c.ellipse(cx + 26, cy - 48, 34, 11, -0.2, 0, 7); c.fill();
  c.beginPath(); c.ellipse(cx - 30, cy - 58, 42, 12, 0.15, 0, 7); c.fill();
  // Sea with whitecaps.
  c.fillStyle = '#0e2e38'; c.fillRect(cx - r, cy + 26, r * 2, r);
  c.strokeStyle = 'rgba(200,235,238,.55)'; c.lineWidth = 2;
  for (let row = 0; row < 4; row++) {
    c.beginPath();
    for (let x = -r; x <= r; x += 8) {
      const y = cy + 34 + row * 15 + Math.sin(x * 0.09 + t * 2.2 + row * 1.7) * 3.4;
      x === -r ? c.moveTo(cx + x, y) : c.lineTo(cx + x, y);
    }
    c.stroke();
  }
  // Distant light sweeping — someone else's lighthouse, not yours.
  const sweep = Math.sin(t * 0.5) * 0.7;
  c.save(); c.translate(cx - 58, cy + 22); c.rotate(sweep);
  const beam = c.createLinearGradient(0, 0, 150, 0);
  beam.addColorStop(0, 'rgba(255,240,190,.5)'); beam.addColorStop(1, 'rgba(255,240,190,0)');
  c.fillStyle = beam; c.beginPath(); c.moveTo(0, 0); c.lineTo(150, -13); c.lineTo(150, 13); c.closePath(); c.fill();
  c.restore();
  c.fillStyle = '#0a141c'; c.fillRect(cx - 63, cy + 20, 10, 26);
  c.fillStyle = '#ffe9a8'; c.beginPath(); c.arc(cx - 58, cy + 20, 3.4, 0, 7); c.fill();
  // Rain streaks on the glass.
  c.strokeStyle = 'rgba(190,225,235,.5)'; c.lineWidth = 1.4;
  for (let i = 0; i < 26; i++) {
    const rx = cx - r + ((i * 47) % (r * 2));
    const ry = cy - r + ((i * 83 + t * 190) % (r * 2));
    c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx - 4, ry + 15); c.stroke();
  }
  c.restore();
  // Bars.
  c.strokeStyle = '#1a242c'; c.lineWidth = 7;
  [-42, 0, 42].forEach((dx) => { c.beginPath(); c.moveTo(cx + dx, cy - r + 6); c.lineTo(cx + dx, cy + r - 6); c.stroke(); });
  c.beginPath(); c.moveTo(cx - r + 6, cy); c.lineTo(cx + r - 6, cy); c.stroke();
  plaque(c, cx, cy + r + 14, 'BARRED WINDOW');
}

function drawTideChart(c, state) {
  const x = 62, y = 312, w = 188, h = 142;
  c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(-0.012); c.translate(-w / 2, -h / 2);
  c.fillStyle = 'rgba(0,0,0,.4)'; roundRect(c, 5, 7, w, h, 3); c.fill();
  const paper = c.createLinearGradient(0, 0, 0, h);
  paper.addColorStop(0, '#e9dfc4'); paper.addColorStop(1, '#d8c9a2');
  c.fillStyle = paper; roundRect(c, 0, 0, w, h, 3); c.fill();
  c.strokeStyle = '#8a7648'; c.lineWidth = 1.6; roundRect(c, 0, 0, w, h, 3); c.stroke();
  c.fillStyle = '#3d3220'; c.font = '700 14px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('TIDE CHART', w / 2, 16);
  c.font = 'italic 10px Georgia, serif'; c.fillStyle = '#6b5a38';
  c.fillText('heights at the harbour wall', w / 2, 31);
  // Grid + tide curve.
  c.strokeStyle = 'rgba(90,110,120,.4)'; c.lineWidth = 1;
  for (let gy = 46; gy <= 116; gy += 14) { c.beginPath(); c.moveTo(14, gy); c.lineTo(w - 14, gy); c.stroke(); }
  c.strokeStyle = '#1f5f6e'; c.lineWidth = 3; c.beginPath();
  for (let px = 0; px <= w - 28; px += 4) {
    const py = 84 - Math.sin(px / (w - 28) * Math.PI * 1.65 - 0.4) * 30;
    px === 0 ? c.moveTo(14 + px, py) : c.lineTo(14 + px, py);
  }
  c.stroke();
  // The clue in plain sight: three heights circled in red.
  const marks = [[40, 96, '3'], [96, 52, '8'], [150, 88, '2']];
  marks.forEach(([mx, my, digit]) => {
    c.strokeStyle = '#b03024'; c.lineWidth = 2.6;
    c.beginPath(); c.ellipse(mx, my, 15, 13, -0.15, 0, 7); c.stroke();
    c.fillStyle = '#b03024'; c.font = '700 17px Georgia, serif';
    c.fillText(digit, mx, my + 1);
  });
  // Rising arrow.
  c.strokeStyle = '#b03024'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(118, 128); c.lineTo(164, 112); c.stroke();
  c.beginPath(); c.moveTo(164, 112); c.lineTo(150, 110); c.lineTo(158, 122); c.closePath();
  c.fillStyle = '#b03024'; c.fill();
  c.font = 'italic 10px Georgia, serif'; c.fillStyle = '#6b5a38'; c.textAlign = 'left';
  c.fillText('rising \u2192', 118, 136);
  // Pins.
  [[10, 8], [w - 10, 8]].forEach(([px, py]) => {
    c.fillStyle = '#a63d2a'; c.beginPath(); c.arc(px, py, 4.5, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.arc(px - 1.4, py - 1.4, 1.5, 0, 7); c.fill();
  });
  c.restore();
  if (state.flags.chartRead) plaque(c, x + w / 2, y + h + 6, 'CLUE: 3 \u00b7 8 \u00b7 2 \u2197');
}

function drawPainting(c, state, t) {
  const x = 598, y = 116, w = 212, h = 188;
  c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(x + 7, y + 9, w, h);
  const frame = c.createLinearGradient(x, y, x + w, y + h);
  frame.addColorStop(0, '#8a6a2f'); frame.addColorStop(0.5, '#c9a24d'); frame.addColorStop(1, '#6e5324');
  c.fillStyle = frame; c.fillRect(x, y, w, h);
  c.fillStyle = '#2c2118'; c.fillRect(x + 9, y + 9, w - 18, h - 18);
  const ix = x + 14, iy = y + 14, iw = w - 28, ih = h - 28;
  const sea = c.createLinearGradient(0, iy, 0, iy + ih);
  sea.addColorStop(0, '#274b5c'); sea.addColorStop(0.55, '#17394a'); sea.addColorStop(1, '#0d2733');
  c.fillStyle = sea; c.fillRect(ix, iy, iw, ih);
  // Painted lighthouse on rocks, beam frozen mid-sweep.
  c.fillStyle = '#10181f';
  c.beginPath(); c.moveTo(ix + 96, iy + ih); c.lineTo(ix + 128, iy + 96); c.lineTo(ix + 160, iy + ih); c.closePath(); c.fill();
  c.fillStyle = '#e6ddc8'; c.fillRect(ix + 120, iy + 44, 17, 58);
  c.fillStyle = '#a63d2a'; c.fillRect(ix + 120, iy + 58, 17, 11); c.fillRect(ix + 120, iy + 82, 17, 11);
  c.fillStyle = '#1a242c'; c.fillRect(ix + 117, iy + 34, 23, 11);
  const beam = c.createLinearGradient(ix + 128, iy + 40, ix + iw, iy + 10);
  beam.addColorStop(0, 'rgba(255,236,170,.75)'); beam.addColorStop(1, 'rgba(255,236,170,0)');
  c.fillStyle = beam;
  c.beginPath(); c.moveTo(ix + 128, iy + 40); c.lineTo(ix + iw, iy + 2); c.lineTo(ix + iw, iy + 58); c.closePath(); c.fill();
  c.fillStyle = '#ffe9a8'; c.beginPath(); c.arc(ix + 128, iy + 40, 5, 0, 7); c.fill();
  // Waves.
  c.strokeStyle = 'rgba(210,238,240,.6)'; c.lineWidth = 2.4;
  for (let row = 0; row < 3; row++) {
    c.beginPath();
    for (let px = 0; px <= iw; px += 7) {
      const py = iy + ih - 16 - row * 17 + Math.sin(px * 0.11 + row * 2) * 4;
      px === 0 ? c.moveTo(ix + px, py) : c.lineTo(ix + px, py);
    }
    c.stroke();
  }
  // A small boat, too far out.
  c.fillStyle = '#0d151c';
  c.beginPath(); c.moveTo(ix + 30, iy + ih - 34); c.lineTo(ix + 62, iy + ih - 34); c.lineTo(ix + 54, iy + ih - 24); c.lineTo(ix + 38, iy + ih - 24); c.closePath(); c.fill();
  c.fillRect(ix + 44, iy + ih - 56, 3, 22);
  c.beginPath(); c.moveTo(ix + 47, iy + ih - 56); c.lineTo(ix + 47, iy + ih - 36); c.lineTo(ix + 62, iy + ih - 36); c.closePath();
  c.fillStyle = 'rgba(232,220,192,.85)'; c.fill();
  // Hidden ink, only once the UV torch has found it.
  if (state.flags.uvRevealed) {
    const pulse = 0.75 + Math.sin(t * 3) * 0.25;
    c.save();
    c.shadowColor = 'rgba(170,110,255,.95)'; c.shadowBlur = 16;
    c.fillStyle = `rgba(216,180,255,${pulse})`;
    c.font = '700 30px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('04:17', ix + 52, iy + 34);
    c.font = 'italic 12.5px Georgia, serif';
    c.fillText('the light died at', ix + 52, iy + 12);
    c.restore();
  } else {
    c.fillStyle = 'rgba(255,255,255,.05)';
    c.font = 'italic 12px Georgia, serif'; c.textAlign = 'center';
    c.fillText('varnish uneven here\u2026', ix + 52, iy + 22);
  }
  plaque(c, x + w / 2, y + h + 7, state.flags.uvRevealed ? 'HIDDEN INK: 04:17' : 'THE STORM, 1911');
}

function drawClock(c, state, t) {
  const x = 842, y = 96, w = 108, h = 150;
  c.fillStyle = 'rgba(0,0,0,.45)'; roundRect(c, x + 6, y + 8, w, h, 12); c.fill();
  const wood = c.createLinearGradient(x, y, x + w, y);
  wood.addColorStop(0, '#4a3421'); wood.addColorStop(0.5, '#64452a'); wood.addColorStop(1, '#3c2a1a');
  c.fillStyle = wood; roundRect(c, x, y, w, h, 12); c.fill();
  c.strokeStyle = '#c9a24d'; c.lineWidth = 2; roundRect(c, x, y, w, h, 12); c.stroke();
  const cx = x + w / 2, cy = y + 52, r = 40;
  c.fillStyle = '#e9dfc4'; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill();
  c.strokeStyle = '#8a6a2f'; c.lineWidth = 3; c.stroke();
  c.fillStyle = '#3d3220'; c.font = '700 13px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (let n = 1; n <= 12; n++) {
    const a = n / 12 * Math.PI * 2 - Math.PI / 2;
    c.fillText(String(n), cx + Math.cos(a) * (r - 11), cy + Math.sin(a) * (r - 11));
  }
  // Stopped at 4:17 forever.
  const hourA = ((4 + 17 / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  const minA = (17 / 60) * Math.PI * 2 - Math.PI / 2;
  c.strokeStyle = '#1c262e'; c.lineCap = 'round';
  c.lineWidth = 5; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(hourA) * 21, cy + Math.sin(hourA) * 21); c.stroke();
  c.lineWidth = 3.4; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(minA) * 31, cy + Math.sin(minA) * 31); c.stroke();
  c.fillStyle = '#a63d2a'; c.beginPath(); c.arc(cx, cy, 4, 0, 7); c.fill();
  // Glass pendulum case, pendulum still.
  c.fillStyle = 'rgba(160,200,210,.14)'; roundRect(c, x + 22, y + 100, w - 44, 40, 6); c.fill();
  c.strokeStyle = 'rgba(201,162,77,.7)'; c.lineWidth = 1.4; roundRect(c, x + 22, y + 100, w - 44, 40, 6); c.stroke();
  c.strokeStyle = '#8a6a2f'; c.lineWidth = 2.4;
  c.beginPath(); c.moveTo(cx, y + 100); c.lineTo(cx + 7, y + 126); c.stroke();
  c.fillStyle = '#c9a24d'; c.beginPath(); c.arc(cx + 8, y + 130, 7.5, 0, 7); c.fill();
  plaque(c, cx, y + h + 7, state.flags.clockRead ? 'STOPPED AT 4:17' : 'WALL CLOCK');
}

function drawShelf(c) {
  const x = 600, y = 392;
  c.fillStyle = '#3c2a1a'; c.fillRect(x, y, 204, 10);
  c.fillStyle = '#54402a'; c.fillRect(x, y, 204, 3);
  const books = ['#6e3b2e', '#2e4a5a', '#5a5a35', '#4a3358', '#71563a', '#37474f'];
  let bx = x + 8;
  books.forEach((col, i) => {
    const bh = 44 + (i * 13) % 16, bw = 15 + (i * 7) % 8;
    c.fillStyle = col; c.fillRect(bx, y - bh, bw, bh);
    c.fillStyle = 'rgba(232,220,192,.55)'; c.fillRect(bx + 2, y - bh + 7, bw - 4, 2.4);
    bx += bw + 3;
  });
  // Jars and a ship in a bottle.
  [150, 176].forEach((dx, i) => {
    c.fillStyle = i ? 'rgba(120,170,160,.5)' : 'rgba(190,160,90,.5)';
    roundRect(c, x + dx, y - 34, 20, 34, 5); c.fill();
    c.fillStyle = '#2c2118'; c.fillRect(x + dx + 2, y - 39, 16, 6);
  });
  c.save(); c.translate(x + 128, y - 14); c.rotate(Math.PI / 2);
  c.fillStyle = 'rgba(160,200,210,.3)'; roundRect(c, -9, -26, 18, 52, 8); c.fill();
  c.fillStyle = '#e8dcc0'; c.beginPath(); c.moveTo(0, -14); c.lineTo(0, 8); c.lineTo(7, 8); c.closePath(); c.fill();
  c.restore();
}

function drawDesk(c, state, t) {
  const x = 272, topY = 404, w = 312;
  // Body and legs.
  c.fillStyle = '#33241a'; c.fillRect(x + 8, topY + 14, w - 16, 118);
  c.fillStyle = '#241a12'; c.fillRect(x + 16, topY + 132, 16, 58); c.fillRect(x + w - 32, topY + 132, 16, 58);
  const top = c.createLinearGradient(x, topY, x, topY + 16);
  top.addColorStop(0, '#6b4c2e'); top.addColorStop(1, '#4a3421');
  c.fillStyle = top; roundRect(c, x - 6, topY, w + 12, 16, 4); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 1.4; roundRect(c, x - 6, topY, w + 12, 16, 4); c.stroke();
  // Papers and charts scattered.
  c.save(); c.translate(452, topY - 4); c.rotate(0.06);
  c.fillStyle = '#ddd0ac'; c.fillRect(-46, -6, 92, 12);
  c.strokeStyle = 'rgba(31,95,110,.7)'; c.lineWidth = 1.6;
  c.beginPath(); c.moveTo(-40, 2);
  for (let px = 0; px <= 80; px += 6) c.lineTo(-40 + px, 2 - Math.sin(px * 0.12) * 3.4);
  c.stroke(); c.restore();
  // Logbook.
  c.save(); c.translate(355, topY - 8); c.rotate(-0.05);
  c.fillStyle = '#5d2f28'; roundRect(c, -56, -14, 112, 20, 3); c.fill();
  c.fillStyle = '#e9dfc4'; c.fillRect(-52, -11, 104, 13);
  c.strokeStyle = 'rgba(61,50,32,.65)'; c.lineWidth = 1.3;
  [-7, -2, 3].forEach((dy) => { c.beginPath(); c.moveTo(-46, dy); c.lineTo(30 + dy * 4, dy); c.stroke(); });
  c.fillStyle = '#a63d2a'; c.fillRect(38, -14, 5, 24);
  c.restore();
  plaque(c, 355, topY + 108, 'LOGBOOK');
  // Drawer: screwed panel, or hanging open.
  const dx = 394, dy = 430, dw = 164, dh = 62;
  if (!state.flags.drawerOpen) {
    const front = c.createLinearGradient(dx, dy, dx, dy + dh);
    front.addColorStop(0, '#54402a'); front.addColorStop(1, '#3c2a1a');
    c.fillStyle = front; roundRect(c, dx, dy, dw, dh, 5); c.fill();
    c.strokeStyle = '#c9a24d'; c.lineWidth = 1.6; roundRect(c, dx + 6, dy + 6, dw - 12, dh - 12, 4); c.stroke();
    [[dx + 15, dy + 15], [dx + dw - 15, dy + 15], [dx + 15, dy + dh - 15], [dx + dw - 15, dy + dh - 15]].forEach(([sx, sy]) => {
      c.fillStyle = '#d9a441'; c.beginPath(); c.arc(sx, sy, 6, 0, 7); c.fill();
      c.strokeStyle = '#7a5a1e'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(sx - 4, sy); c.lineTo(sx + 4, sy); c.stroke();
    });
    c.fillStyle = '#e8dcc0'; c.font = '700 12px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('SCREWED SHUT', dx + dw / 2, dy + dh / 2);
  } else {
    c.fillStyle = '#171008'; roundRect(c, dx, dy, dw, dh, 5); c.fill();
    c.fillStyle = '#6b4c2e'; roundRect(c, dx - 8, dy + 30, dw + 16, 40, 5); c.fill();
    c.fillStyle = '#54402a'; roundRect(c, dx - 8, dy + 30, dw + 16, 10, 4); c.fill();
    c.fillStyle = '#e8dcc0'; c.font = 'italic 12px Georgia, serif'; c.textAlign = 'center';
    c.fillText('drawer open \u00b7 empty', dx + dw / 2, dy + 56);
  }
  // Left cupboard door with a knob.
  c.strokeStyle = 'rgba(201,162,77,.45)'; c.lineWidth = 1.6;
  roundRect(c, x + 22, topY + 26, 92, 96, 5); c.stroke();
  c.fillStyle = '#c9a24d'; c.beginPath(); c.arc(x + 102, topY + 74, 5, 0, 7); c.fill();
  drawLamp(c, 318, topY, t);
  drawPlant(c, 534, topY, state, t);
}

function drawLamp(c, x, topY, t) {
  const flicker = 0.82 + Math.sin(t * 11) * 0.06 + Math.sin(t * 23 + 1.3) * 0.05 + (Math.sin(t * 2.7) > 0.93 ? -0.3 : 0);
  const glow = c.createRadialGradient(x, topY - 74, 6, x, topY - 74, 230);
  glow.addColorStop(0, `rgba(255,214,140,${0.34 * flicker})`);
  glow.addColorStop(0.5, `rgba(190,220,150,${0.12 * flicker})`);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = glow; c.beginPath(); c.arc(x, topY - 74, 230, 0, 7); c.fill();
  c.fillStyle = '#2c3440'; c.beginPath(); c.ellipse(x, topY - 2, 26, 7, 0, 0, 7); c.fill();
  c.strokeStyle = '#39434c'; c.lineWidth = 6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x, topY - 4); c.lineTo(x - 4, topY - 52); c.lineTo(x + 12, topY - 70); c.stroke();
  c.save(); c.translate(x + 16, topY - 74); c.rotate(0.5);
  c.fillStyle = '#1f5f4a';
  c.beginPath(); c.moveTo(-24, 12); c.lineTo(-10, -16); c.lineTo(14, -16); c.lineTo(26, 12); c.closePath(); c.fill();
  c.fillStyle = `rgba(255,224,150,${flicker})`;
  c.beginPath(); c.ellipse(1, 12, 24, 6, 0, 0, 7); c.fill();
  c.restore();
}

function drawPlant(c, x, topY, state, t) {
  // Terracotta pot on the desk.
  c.fillStyle = '#8a4a32';
  c.beginPath(); c.moveTo(x - 30, topY - 44); c.lineTo(x + 30, topY - 44); c.lineTo(x + 22, topY); c.lineTo(x - 22, topY); c.closePath(); c.fill();
  c.fillStyle = '#a65a3c'; roundRect(c, x - 34, topY - 54, 68, 13, 4); c.fill();
  c.fillStyle = '#2e2015'; c.beginPath(); c.ellipse(x, topY - 52, 29, 6, 0, 0, 7); c.fill();
  // Fern fronds, swaying a little in the draught.
  c.strokeStyle = '#2e7d5b'; c.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.34 + Math.sin(t * 1.4 + i) * 0.03;
    const len = 52 + (i % 3) * 13;
    c.lineWidth = 3.4;
    c.beginPath(); c.moveTo(x, topY - 52);
    c.quadraticCurveTo(x + Math.cos(a) * len * 0.6, topY - 52 + Math.sin(a) * len * 0.75,
      x + Math.cos(a) * len, topY - 52 + Math.sin(a) * len + 16);
    c.stroke();
    c.strokeStyle = i % 2 ? '#35936b' : '#276e4f';
  }
  // The screwdriver handle poking out of the soil — the first clue, in plain sight.
  if (!state.flags.screwdriverTaken) {
    drawItemIcon(c, 'screwdriver', x + 20, topY - 66, 46);
    const pulse = 0.5 + Math.sin(t * 3.2) * 0.3;
    c.strokeStyle = `rgba(255,209,102,${pulse})`; c.lineWidth = 2;
    c.beginPath(); c.arc(x + 20, topY - 66, 24 + Math.sin(t * 3.2) * 3, 0, 7); c.stroke();
  }
  plaque(c, x, topY + 108, 'PLANT POT');
}

function drawSafe(c, state, t) {
  const x = 808, y = 406, w = 164, h = 150;
  c.fillStyle = 'rgba(0,0,0,.5)'; roundRect(c, x + 8, y + 10, w, h, 12); c.fill();
  const body = c.createLinearGradient(x, y, x + w, y + h);
  body.addColorStop(0, '#3d4a52'); body.addColorStop(0.5, '#2b363e'); body.addColorStop(1, '#1c262e');
  c.fillStyle = body; roundRect(c, x, y, w, h, 12); c.fill();
  c.strokeStyle = '#7d8a94'; c.lineWidth = 2.4; roundRect(c, x, y, w, h, 12); c.stroke();
  // Rivets.
  c.fillStyle = '#93a5b0';
  for (let i = 0; i < 5; i++) {
    [[x + 12 + i * 35, y + 11], [x + 12 + i * 35, y + h - 11]].forEach(([rx, ry]) => {
      c.beginPath(); c.arc(rx, ry, 3.2, 0, 7); c.fill();
    });
  }
  if (state.flags.safeOpen) {
    c.fillStyle = '#0a0f14'; roundRect(c, x + 16, y + 22, w - 58, h - 44, 8); c.fill();
    c.strokeStyle = '#c9a24d'; c.lineWidth = 1.6; roundRect(c, x + 16, y + 22, w - 58, h - 44, 8); c.stroke();
    if (!state.flags.crankTaken) {
      drawItemIcon(c, 'crank', x + 66, y + 86, 74);
      c.fillStyle = '#ffd166'; c.font = '700 12px Georgia, serif'; c.textAlign = 'center';
      c.fillText('IRON CRANK', x + 66, y + 140);
    } else {
      c.fillStyle = '#5d707c'; c.font = 'italic 13px Georgia, serif'; c.textAlign = 'center';
      c.fillText('empty', x + 66, y + 88);
    }
    // Door swung ajar on the right hinge.
    c.save(); c.translate(x + w - 14, y + 14); c.transform(0.42, 0.06, 0, 1, 0, 0);
    c.fillStyle = '#33414a'; roundRect(c, -w + 30, 0, w - 30, h - 28, 10); c.fill();
    c.strokeStyle = '#93a5b0'; c.lineWidth = 2; roundRect(c, -w + 30, 0, w - 30, h - 28, 10); c.stroke();
    c.restore();
    lockLamp(c, x + w - 24, y + 26, true, t);
  } else {
    // Keypad on the safe front: display + 3x4 keys, readable in the cover frame.
    const shake = state.keypadShake > 0 ? Math.sin(t * 55) * 4 * state.keypadShake : 0;
    c.save(); c.translate(shake, 0);
    c.fillStyle = '#141e26'; roundRect(c, x + 18, y + 20, 84, 128, 8); c.fill();
    c.strokeStyle = '#c9a24d'; c.lineWidth = 1.6; roundRect(c, x + 18, y + 20, 84, 128, 8); c.stroke();
    c.fillStyle = '#0d2a1e'; roundRect(c, x + 26, y + 28, 68, 24, 4); c.fill();
    c.fillStyle = '#7dffb0'; c.font = '700 17px "Courier New", monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const shown = (state.keypadEntry + '····').slice(0, 4).split('').join(' ');
    c.fillText(shown, x + 60, y + 41);
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'E'];
    keys.forEach((k, i) => {
      const kx = x + 28 + (i % 3) * 24, ky = y + 60 + Math.floor(i / 3) * 22;
      c.fillStyle = k === 'E' ? '#1f5f4a' : k === 'C' ? '#6e3b2e' : '#2c3a46';
      roundRect(c, kx, ky, 20, 18, 4); c.fill();
      c.strokeStyle = 'rgba(232,220,192,.35)'; c.lineWidth = 1; roundRect(c, kx, ky, 20, 18, 4); c.stroke();
      c.fillStyle = '#e8dcc0'; c.font = '700 11px Georgia, serif';
      c.fillText(k, kx + 10, ky + 10);
    });
    // Handle wheel.
    c.strokeStyle = '#93a5b0'; c.lineWidth = 5;
    c.beginPath(); c.arc(x + 130, y + 84, 21, 0, 7); c.stroke();
    c.lineWidth = 4;
    for (let i = 0; i < 3; i++) {
      const a = i * Math.PI * 2 / 3 + 0.5;
      c.beginPath(); c.moveTo(x + 130, y + 84); c.lineTo(x + 130 + Math.cos(a) * 21, y + 84 + Math.sin(a) * 21); c.stroke();
    }
    c.fillStyle = '#c9a24d'; c.beginPath(); c.arc(x + 130, y + 84, 5.5, 0, 7); c.fill();
    c.restore();
    lockLamp(c, x + w - 24, y + 26, false, t);
  }
  plaque(c, x + w / 2, y + h + 7, state.flags.safeOpen ? 'SAFE OPEN' : 'SAFE \u00b7 KEYPAD');
}

function drawDoor(c, state, t) {
  const x = 1004, y = 96, w = 220, h = 508;
  const f = state.flags;
  // Stone frame.
  c.fillStyle = '#2a343c'; roundRect(c, x - 14, y - 14, w + 28, h + 20, 8); c.fill();
  c.strokeStyle = '#46565f'; c.lineWidth = 2.4; roundRect(c, x - 14, y - 14, w + 28, h + 20, 8); c.stroke();
  c.fillStyle = '#39434c';
  for (let i = 0; i < 6; i++) { c.fillRect(x - 14, y + i * 86, w + 28, 3); }
  // Dawn beyond, revealed as the door swings.
  const dawn = c.createLinearGradient(0, y, 0, y + h);
  dawn.addColorStop(0, '#ffe3ae'); dawn.addColorStop(0.45, '#f7b267'); dawn.addColorStop(1, '#7fb3b0');
  c.fillStyle = dawn; c.fillRect(x, y, w, h);
  c.fillStyle = '#fff3d6'; c.beginPath(); c.arc(x + w / 2, y + 150, 44, 0, 7); c.fill();
  c.strokeStyle = 'rgba(60,80,90,.8)'; c.lineWidth = 2.6; c.lineCap = 'round';
  [[-52, 96], [30, 72], [64, 118]].forEach(([dx, dy], i) => {
    const flap = Math.sin(t * 6 + i * 2) * 5;
    c.beginPath();
    c.moveTo(x + w / 2 + dx - 13, y + dy + flap);
    c.quadraticCurveTo(x + w / 2 + dx, y + dy - 7, x + w / 2 + dx + 13, y + dy + flap);
    c.stroke();
  });
  c.fillStyle = 'rgba(20,60,66,.85)';
  c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + h - 66);
  for (let px = 0; px <= w; px += 10) c.lineTo(x + px, y + h - 66 + Math.sin(px * 0.07 + t * 2) * 5);
  c.lineTo(x + w, y + h); c.closePath(); c.fill();

  // The door leaf itself, swinging toward the viewer-left as doorSwing grows.
  const swing = state.doorSwing;
  c.save();
  c.translate(x, y);
  c.transform(1 - swing * 0.88, swing * 0.05, 0, 1 - swing * 0.04, 0, swing * 10);
  const leaf = c.createLinearGradient(0, 0, w, 0);
  leaf.addColorStop(0, '#4a3421'); leaf.addColorStop(0.5, '#5d422a'); leaf.addColorStop(1, '#3c2a1a');
  c.fillStyle = leaf; c.fillRect(0, 0, w, h);
  for (let px = 0; px < w; px += 37) {
    c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(px + 35, 0, 2.4, h);
    c.fillStyle = 'rgba(255,235,200,.05)'; c.fillRect(px, 0, 9, h);
  }
  // Iron bands + studs.
  [54, 248, 452].forEach((by) => {
    c.fillStyle = '#222d34'; c.fillRect(0, by, w, 22);
    c.fillStyle = '#39434c'; c.fillRect(0, by, w, 4);
    c.fillStyle = '#93a5b0';
    for (let sx = 18; sx < w; sx += 36) { c.beginPath(); c.arc(sx, by + 11, 3.4, 0, 7); c.fill(); }
  });
  c.fillStyle = '#e8dcc0'; c.font = '700 16px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('THE DOOR', w / 2, 30);
  c.font = 'italic 11.5px Georgia, serif'; c.fillStyle = '#cbbd97';
  c.fillText('three locks, one tide', w / 2, 48);

  drawKeyLock(c, w / 2, 118, f.keyLockOpen, t);
  drawDialLock(c, w / 2, 252, state, t);
  drawBoltLock(c, w / 2, 392, state, t);
  c.restore();

}

function lockPlate(c, cx, cy, w, h, title) {
  c.fillStyle = 'rgba(10,16,22,.72)'; roundRect(c, cx - w / 2, cy - h / 2, w, h, 10); c.fill();
  c.strokeStyle = '#c9a24d'; c.lineWidth = 1.8; roundRect(c, cx - w / 2, cy - h / 2, w, h, 10); c.stroke();
  c.fillStyle = '#e8dcc0'; c.font = '700 12px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(title, cx, cy - h / 2 + 13);
}

function drawKeyLock(c, cx, cy, open, t) {
  lockPlate(c, cx, cy, 156, 76, open ? 'LOCK 1 \u00b7 KEY \u2713' : 'LOCK 1 \u00b7 BRASS KEY');
  c.fillStyle = open ? '#d9a441' : '#8a6a2f';
  c.beginPath(); c.arc(cx - 34, cy + 12, 15, 0, 7); c.fill();
  c.strokeStyle = '#5d4517'; c.lineWidth = 2.4; c.stroke();
  c.fillStyle = INK;
  c.beginPath(); c.arc(cx - 34, cy + 8, 5.4, 0, 7); c.fill();
  c.beginPath(); c.moveTo(cx - 38, cy + 10); c.lineTo(cx - 30, cy + 10); c.lineTo(cx - 32, cy + 24); c.lineTo(cx - 36, cy + 24); c.closePath(); c.fill();
  if (open) drawItemIcon(c, 'brassKey', cx + 26, cy + 12, 44);
  else {
    c.strokeStyle = 'rgba(232,220,192,.4)'; c.lineWidth = 1.6; c.setLineDash([4, 4]);
    c.beginPath(); c.arc(cx + 26, cy + 12, 17, 0, 7); c.stroke(); c.setLineDash([]);
    c.fillStyle = 'rgba(232,220,192,.55)'; c.font = 'italic 11px Georgia, serif';
    c.fillText('key?', cx + 26, cy + 12);
  }
  lockLamp(c, cx + 62, cy - 24, open, t);
}

function drawDialLock(c, cx, cy, state, t) {
  const open = state.flags.dialLockOpen;
  lockPlate(c, cx, cy, 156, 128, open ? 'LOCK 2 \u00b7 DIAL \u2713' : 'LOCK 2 \u00b7 DIAL');
  // Wheel.
  const wy = cy + 14, r = 34;
  c.strokeStyle = open ? '#d9a441' : '#7d8a94'; c.lineWidth = 7;
  c.beginPath(); c.arc(cx - 30, wy, r, 0, 7); c.stroke();
  c.lineWidth = 4.4;
  const rot = state.dial[0] * 0.63 + state.dial[1] * 0.21;
  for (let i = 0; i < 4; i++) {
    const a = rot + i * Math.PI / 2;
    c.beginPath(); c.moveTo(cx - 30, wy); c.lineTo(cx - 30 + Math.cos(a) * r, wy + Math.sin(a) * r); c.stroke();
  }
  c.fillStyle = '#c9a24d'; c.beginPath(); c.arc(cx - 30, wy, 7, 0, 7); c.fill();
  if (state.inventory.includes('crank') || open) drawItemIcon(c, 'crank', cx - 30, wy - 44, 34);
  // Three digit windows.
  state.dial.forEach((d, i) => {
    const wx = cx + 22 + i * 24, wyy = cy + 2;
    c.fillStyle = open ? '#0d2a1e' : '#141e26'; roundRect(c, wx, wyy, 21, 30, 4); c.fill();
    c.strokeStyle = open ? '#2ecc71' : '#c9a24d'; c.lineWidth = 1.6; roundRect(c, wx, wyy, 21, 30, 4); c.stroke();
    c.fillStyle = open ? '#7dffb0' : '#e8dcc0'; c.font = '700 19px "Courier New", monospace';
    c.textAlign = 'center'; c.fillText(String(d), wx + 10.5, wyy + 16);
  });
  c.fillStyle = 'rgba(232,220,192,.6)'; c.font = 'italic 10.5px Georgia, serif';
  c.fillText(state.inventory.includes('crank') ? 'click to turn' : 'crank missing', cx + 46, cy + 48);
  lockLamp(c, cx + 62, cy - 50, open, t);
}

function drawBoltLock(c, cx, cy, state, t) {
  const f = state.flags;
  const ready = f.keyLockOpen && f.dialLockOpen && !f.boltOpen;
  lockPlate(c, cx, cy, 156, 84, f.boltOpen ? 'LOCK 3 \u00b7 BOLT \u2713' : ready ? 'LOCK 3 \u00b7 TURN IT \u2197' : 'LOCK 3 \u00b7 BOLT');
  // Bolt bar.
  c.fillStyle = '#39434c'; roundRect(c, cx - 62, cy - 6, 124, 15, 5); c.fill();
  c.fillStyle = f.boltOpen ? '#2ecc71' : '#7d8a94';
  const slide = f.boltOpen ? 44 : 0;
  roundRect(c, cx - 58 + slide, cy - 3, 72, 9, 4); c.fill();
  // Lever.
  const pivotX = cx + 34, pivotY = cy + 26;
  const angle = f.boltOpen ? -0.9 : ready ? -0.25 + Math.sin(t * 4) * 0.06 : 0.55;
  c.strokeStyle = ready ? '#ffd166' : '#93a5b0'; c.lineWidth = 7; c.lineCap = 'round';
  c.beginPath(); c.moveTo(pivotX, pivotY);
  c.lineTo(pivotX + Math.sin(angle) * 40, pivotY - Math.cos(angle) * 40); c.stroke();
  c.fillStyle = ready ? '#ffd166' : '#a63d2a';
  c.beginPath(); c.arc(pivotX + Math.sin(angle) * 42, pivotY - Math.cos(angle) * 42, 8.5, 0, 7); c.fill();
  c.fillStyle = '#c9a24d'; c.beginPath(); c.arc(pivotX, pivotY, 6, 0, 7); c.fill();
  c.fillStyle = 'rgba(232,220,192,.65)'; c.font = 'italic 10.5px Georgia, serif'; c.textAlign = 'left';
  c.fillText('toward the', cx - 62, cy + 20);
  c.fillText('rising tide \u2197', cx - 62, cy + 34);
  lockLamp(c, cx + 62, cy - 28, f.boltOpen, t);
}

// Rising tide water creeping under the door, deeper the longer you take.
function drawTideWater(c, state, t) {
  if (state.flags.escaped) return;
  const depth = Math.min(26, 4 + state.elapsed / 18);
  const y = 624 - depth;
  const grad = c.createLinearGradient(0, y, 0, 624);
  grad.addColorStop(0, 'rgba(64,145,170,.55)'); grad.addColorStop(1, 'rgba(18,52,72,.8)');
  c.fillStyle = grad; c.fillRect(0, y, 1280, depth);
  c.strokeStyle = 'rgba(190,235,245,.75)'; c.lineWidth = 1.6;
  c.beginPath();
  for (let x = 0; x <= 1280; x += 16) {
    const wy = y + Math.sin(x / 46 + t * 2.1) * 1.8;
    if (x === 0) c.moveTo(x, wy); else c.lineTo(x, wy);
  }
  c.stroke();
  c.fillStyle = 'rgba(220,245,250,.8)';
  for (let i = 0; i < 22; i++) {
    const fx = (i * 211 + t * 26) % 1280;
    c.beginPath(); c.arc(fx, y + 3 + (i % 4) * 4, 1.5, 0, 7); c.fill();
  }
}

function drawAtmosphere(c, state, t) {
  drawTideWater(c, state, t);
  // UV beam when the torch is selected: the room answers the tool in your hand.
  if (state.selected === 'uvTorch' && !state.panel) {
    const grad = c.createLinearGradient(640, 640, 704, 210);
    grad.addColorStop(0, 'rgba(155,93,229,.5)'); grad.addColorStop(1, 'rgba(155,93,229,.14)');
    c.fillStyle = grad;
    c.beginPath(); c.moveTo(612, 640); c.lineTo(668, 640); c.lineTo(770, 180); c.lineTo(640, 180); c.closePath(); c.fill();
  }
  // Dust motes in the lamp light.
  c.fillStyle = 'rgba(255,236,190,.35)';
  for (let i = 0; i < 34; i++) {
    const mx = (i * 173 + Math.sin(t * 0.24 + i) * 22 + 1280) % 1280;
    const my = 90 + ((i * 97 + t * 7) % 470);
    c.beginPath(); c.arc(mx, my, 1.3, 0, 7); c.fill();
  }
  // Vignette: the corners of the room are not your friends.
  const v = c.createRadialGradient(640, 340, 330, 640, 340, 820);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(2,6,10,.62)');
  c.fillStyle = v; c.fillRect(54, 54, 1226, 570);
}

function drawHover(c, state) {
  if (!state.hover || state.panel || state.flags.escaped) return;
  const h = HOTSPOTS.find((s) => s.id === state.hover);
  if (!h) return;
  c.save();
  c.strokeStyle = 'rgba(255,209,102,.9)'; c.lineWidth = 2.4;
  c.shadowColor = 'rgba(255,209,102,.7)'; c.shadowBlur = 9;
  roundRect(c, h.x, h.y, h.w, h.h, 10); c.stroke();
  c.restore();
  c.font = '700 13px Georgia, serif';
  const w = c.measureText(h.label).width + 20;
  const lx = Math.min(1268 - w, Math.max(12, h.x + h.w / 2 - w / 2));
  const ly = Math.max(62, h.y - 30);
  c.fillStyle = 'rgba(10,16,22,.92)'; roundRect(c, lx, ly, w, 24, 6); c.fill();
  c.strokeStyle = '#c9a24d'; c.lineWidth = 1.2; roundRect(c, lx, ly, w, 24, 6); c.stroke();
  c.fillStyle = '#ffe9a8'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(h.label, lx + w / 2, ly + 13);
}
