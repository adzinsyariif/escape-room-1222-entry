// panels.js — examine zooms and the two working panels (safe keypad, door dial).
// Every panel is drawn over the dimmed room; panelButtons() is the click geometry.

import { drawItemIcon, roundRect, wrapText } from './inventory.js';

export const PANEL = { x: 330, y: 78, w: 620, h: 516 };

export function panelButtons(state) {
  const p = PANEL;
  const buttons = [{ id: 'close', x: p.x + p.w - 52, y: p.y + 14, w: 38, h: 38, label: '\u2715' }];
  if (state.panel === 'keypad' && !state.flags.safeOpen) {
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'E'];
    keys.forEach((k, i) => {
      buttons.push({
        id: `key:${k}`, label: k === 'E' ? 'ENTER' : k === 'C' ? 'CLEAR' : k,
        x: p.x + 196 + (i % 3) * 82, y: p.y + 186 + Math.floor(i / 3) * 62, w: 72, h: 52,
      });
    });
  }
  if (state.panel === 'dial' && !state.flags.dialLockOpen) {
    for (let i = 0; i < 3; i++) {
      buttons.push({ id: `dial:+${i}`, label: '\u25b2', x: p.x + 150 + i * 118, y: p.y + 168, w: 92, h: 44 });
      buttons.push({ id: `dial:-${i}`, label: '\u25bc', x: p.x + 150 + i * 118, y: p.y + 322, w: 92, h: 44 });
    }
  }
  if (state.panel === 'painting' && state.inventory.includes('uvTorch') && !state.flags.uvRevealed) {
    buttons.push({ id: 'shineUv', label: 'Shine the UV torch', x: p.x + 190, y: p.y + p.h - 74, w: 240, h: 48 });
  }
  return buttons;
}

function panelShell(c, title, subtitle) {
  const p = PANEL;
  c.fillStyle = 'rgba(3,8,12,.66)'; c.fillRect(0, 54, 1280, 570);
  c.fillStyle = 'rgba(0,0,0,.55)'; roundRect(c, p.x + 10, p.y + 14, p.w, p.h, 16); c.fill();
  const bg = c.createLinearGradient(p.x, p.y, p.x, p.y + p.h);
  bg.addColorStop(0, '#1e2e38'); bg.addColorStop(1, '#121e27');
  c.fillStyle = bg; roundRect(c, p.x, p.y, p.w, p.h, 16); c.fill();
  c.strokeStyle = '#c9a24d'; c.lineWidth = 2.4; roundRect(c, p.x, p.y, p.w, p.h, 16); c.stroke();
  c.fillStyle = '#f0e6cc'; c.font = '700 27px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(title, p.x + p.w / 2, p.y + 38);
  c.fillStyle = '#9db4be'; c.font = 'italic 15px Georgia, serif';
  c.fillText(subtitle, p.x + p.w / 2, p.y + 68);
  c.strokeStyle = 'rgba(201,162,77,.5)'; c.lineWidth = 1.2;
  c.beginPath(); c.moveTo(p.x + 40, p.y + 88); c.lineTo(p.x + p.w - 40, p.y + 88); c.stroke();
}

function drawButtons(c, state, t) {
  for (const b of panelButtons(state)) {
    const isClose = b.id === 'close';
    const isEnter = b.label === 'ENTER';
    c.fillStyle = isClose ? '#6e3b2e' : isEnter ? '#1f5f4a' : '#2c3a46';
    roundRect(c, b.x, b.y, b.w, b.h, 9); c.fill();
    c.strokeStyle = 'rgba(232,220,192,.5)'; c.lineWidth = 1.4; roundRect(c, b.x, b.y, b.w, b.h, 9); c.stroke();
    c.fillStyle = '#f0e6cc';
    c.font = b.label.length > 2 ? '700 15px Georgia, serif' : '700 24px Georgia, serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 1);
  }
  c.fillStyle = '#7e939f'; c.font = 'italic 12.5px Georgia, serif'; c.textAlign = 'center';
  c.fillText('Esc or \u2715 to step back', PANEL.x + PANEL.w / 2, PANEL.y + PANEL.h - 18);
}

export function drawPanel(c, state, t) {
  if (!state.panel) return;
  const p = PANEL;
  if (state.panel === 'keypad') drawKeypadPanel(c, state, t);
  else if (state.panel === 'dial') drawDialPanel(c, state, t);
  else if (state.panel === 'chart') drawChartPanel(c, state);
  else if (state.panel === 'painting') drawPaintingPanel(c, state, t);
  else if (state.panel === 'clock') drawClockPanel(c, state);
  else if (state.panel === 'logbook') drawLogbookPanel(c, state);
  else if (state.panel === 'window') drawWindowPanel(c, state, t);
  drawButtons(c, state, t);
}

function drawKeypadPanel(c, state, t) {
  const p = PANEL;
  panelShell(c, 'SAFE \u00b7 KEYPAD', 'Four digits. The keeper chose an hour he could never forget.');
  const shake = state.keypadShake > 0 ? Math.sin(t * 55) * 6 * state.keypadShake : 0;
  c.save(); c.translate(shake, 0);
  // Display.
  c.fillStyle = '#0a1a12'; roundRect(c, p.x + 196, p.y + 106, 228, 66, 10); c.fill();
  c.strokeStyle = state.flags.safeOpen ? '#2ecc71' : '#c9a24d'; c.lineWidth = 2.4;
  roundRect(c, p.x + 196, p.y + 106, 228, 66, 10); c.stroke();
  c.fillStyle = '#7dffb0'; c.font = '700 44px "Courier New", monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
  const shown = state.flags.safeOpen ? 'OPEN' : (state.keypadEntry + '····').slice(0, 4).split('').join(' ');
  c.fillText(shown, p.x + 310, p.y + 141);
  c.restore();
  if (state.flags.safeOpen) {
    drawItemIcon(c, 'crank', p.x + p.w / 2, p.y + 300, 130);
    c.fillStyle = '#f0e6cc'; c.font = '700 21px Georgia, serif'; c.textAlign = 'center';
    c.fillText(state.flags.crankTaken ? 'The safe is empty now.' : 'An iron crank waits inside.', p.x + p.w / 2, p.y + 396);
    c.fillStyle = '#9db4be'; c.font = 'italic 15px Georgia, serif';
    c.fillText(state.flags.crankTaken ? 'It did its one job well.' : 'Step back and click the safe to take it.', p.x + p.w / 2, p.y + 426);
  } else {
    c.fillStyle = '#9db4be'; c.font = 'italic 14.5px Georgia, serif'; c.textAlign = 'center';
    const clue = state.flags.uvRevealed
      ? 'Hidden ink and a stopped clock agree: the light died at 04:17.'
      : 'No guesswork: somewhere in this room, the hour is written down.';
    c.fillText(clue, p.x + p.w / 2, p.y + 448);
    c.fillText('Type digits on your keyboard, or click the keys.', p.x + p.w / 2, p.y + 472);
  }
}

function drawDialPanel(c, state, t) {
  const p = PANEL;
  panelShell(c, 'DOOR LOCK 2 \u00b7 DIAL WHEEL', 'The crank fits. Three numbers, in the order the tide wrote them.');
  drawItemIcon(c, 'crank', p.x + 92, p.y + 268, 92);
  c.fillStyle = '#9db4be'; c.font = 'italic 13px Georgia, serif'; c.textAlign = 'center';
  c.fillText('iron crank', p.x + 92, p.y + 330);
  state.dial.forEach((d, i) => {
    const x = p.x + 150 + i * 118, y = p.y + 222;
    const active = state.dialIndex === i;
    c.fillStyle = state.flags.dialLockOpen ? '#0d2a1e' : '#141e26';
    roundRect(c, x, y, 92, 92, 12); c.fill();
    c.strokeStyle = state.flags.dialLockOpen ? '#2ecc71' : active ? '#ffd166' : '#c9a24d';
    c.lineWidth = active ? 3.4 : 2;
    roundRect(c, x, y, 92, 92, 12); c.stroke();
    c.fillStyle = state.flags.dialLockOpen ? '#7dffb0' : '#f0e6cc';
    c.font = '700 58px "Courier New", monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(String(d), x + 46, y + 49);
    c.fillStyle = '#7e939f'; c.font = 'italic 12px Georgia, serif';
    c.fillText(['first', 'second', 'third'][i], x + 46, y + 112);
  });
  c.fillStyle = '#f0e6cc'; c.font = '700 19px Georgia, serif'; c.textAlign = 'center';
  c.fillText(state.flags.dialLockOpen ? '3 \u00b7 8 \u00b7 2 \u2014 the dial lock is open.' : 'Turn each wheel with \u25b2 \u25bc or arrow keys.', p.x + p.w / 2, p.y + 428);
  c.fillStyle = '#b03024'; c.font = 'italic 15px Georgia, serif';
  c.fillText(state.flags.chartRead ? 'The tide chart circled: 3, then 8, then 2.' : 'A chart on the wall circles three heights in red\u2026', p.x + p.w / 2, p.y + 458);
}

function drawChartPanel(c, state) {
  const p = PANEL;
  panelShell(c, 'TIDE CHART', 'Pinned where the keeper could see it from his desk. A clue in plain sight.');
  const x = p.x + 90, y = p.y + 112, w = 440, h = 300;
  const paper = c.createLinearGradient(0, y, 0, y + h);
  paper.addColorStop(0, '#ecdfc0'); paper.addColorStop(1, '#d8c9a2');
  c.fillStyle = paper; roundRect(c, x, y, w, h, 5); c.fill();
  c.strokeStyle = '#8a7648'; c.lineWidth = 2; roundRect(c, x, y, w, h, 5); c.stroke();
  c.strokeStyle = 'rgba(90,110,120,.4)'; c.lineWidth = 1;
  for (let gy = y + 36; gy < y + h - 30; gy += 30) { c.beginPath(); c.moveTo(x + 24, gy); c.lineTo(x + w - 24, gy); c.stroke(); }
  c.strokeStyle = '#1f5f6e'; c.lineWidth = 5; c.beginPath();
  for (let px = 0; px <= w - 48; px += 5) {
    const py = y + 168 - Math.sin(px / (w - 48) * Math.PI * 1.65 - 0.4) * 82;
    px === 0 ? c.moveTo(x + 24 + px, py) : c.lineTo(x + 24 + px, py);
  }
  c.stroke();
  [[110, 206, '3'], [228, 88, '8'], [348, 184, '2']].forEach(([dx, dy, digit]) => {
    c.strokeStyle = '#b03024'; c.lineWidth = 4;
    c.beginPath(); c.ellipse(x + dx, y + dy, 34, 30, -0.15, 0, 7); c.stroke();
    c.fillStyle = '#b03024'; c.font = '700 40px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(digit, x + dx, y + dy + 2);
  });
  c.strokeStyle = '#b03024'; c.lineWidth = 5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x + 268, y + 268); c.lineTo(x + 378, y + 232); c.stroke();
  c.beginPath(); c.moveTo(x + 378, y + 232); c.lineTo(x + 348, y + 228); c.lineTo(x + 362, y + 254); c.closePath();
  c.fillStyle = '#b03024'; c.fill();
  c.font = 'italic 17px Georgia, serif'; c.fillStyle = '#6b5a38'; c.textAlign = 'left';
  c.fillText('rising tide \u2197', x + 262, y + 288);
  c.fillStyle = '#f0e6cc'; c.font = '700 19px Georgia, serif'; c.textAlign = 'center';
  c.fillText('Three heights circled in red: 3 \u00b7 8 \u00b7 2', p.x + p.w / 2, p.y + 448);
  c.fillStyle = '#9db4be'; c.font = 'italic 15px Georgia, serif';
  c.fillText('And an arrow that climbs to the right. Remember both.', p.x + p.w / 2, p.y + 476);
}

function drawPaintingPanel(c, state, t) {
  const p = PANEL;
  panelShell(c, 'THE STORM, 1911', 'Oil on board. The keeper painted his own light, the year it first failed.');
  const x = p.x + 80, y = p.y + 108, w = 460, h = 292;
  c.fillStyle = '#8a6a2f'; c.fillRect(x - 10, y - 10, w + 20, h + 20);
  const sea = c.createLinearGradient(0, y, 0, y + h);
  sea.addColorStop(0, '#274b5c'); sea.addColorStop(0.55, '#17394a'); sea.addColorStop(1, '#0d2733');
  c.fillStyle = sea; c.fillRect(x, y, w, h);
  c.fillStyle = '#10181f';
  c.beginPath(); c.moveTo(x + 250, y + h); c.lineTo(x + 310, y + 150); c.lineTo(x + 370, y + h); c.closePath(); c.fill();
  c.fillStyle = '#e6ddc8'; c.fillRect(x + 296, y + 62, 30, 96);
  c.fillStyle = '#a63d2a'; c.fillRect(x + 296, y + 86, 30, 18); c.fillRect(x + 296, y + 126, 30, 18);
  c.fillStyle = '#1a242c'; c.fillRect(x + 291, y + 46, 40, 17);
  const beam = c.createLinearGradient(x + 310, y + 54, x + w, y);
  beam.addColorStop(0, 'rgba(255,236,170,.8)'); beam.addColorStop(1, 'rgba(255,236,170,0)');
  c.fillStyle = beam;
  c.beginPath(); c.moveTo(x + 310, y + 54); c.lineTo(x + w, y - 4); c.lineTo(x + w, y + 96); c.closePath(); c.fill();
  c.fillStyle = '#ffe9a8'; c.beginPath(); c.arc(x + 310, y + 54, 8, 0, 7); c.fill();
  c.strokeStyle = 'rgba(210,238,240,.6)'; c.lineWidth = 3.4;
  for (let row = 0; row < 3; row++) {
    c.beginPath();
    for (let px = 0; px <= w; px += 8) {
      const py = y + h - 24 - row * 28 + Math.sin(px * 0.05 + row * 2) * 6;
      px === 0 ? c.moveTo(x + px, py) : c.lineTo(x + px, py);
    }
    c.stroke();
  }
  if (state.flags.uvRevealed) {
    c.fillStyle = 'rgba(40,16,70,.38)'; c.fillRect(x, y, w, h);
    const pulse = 0.8 + Math.sin(t * 3) * 0.2;
    c.save(); c.shadowColor = 'rgba(170,110,255,1)'; c.shadowBlur = 22;
    c.fillStyle = `rgba(224,192,255,${pulse})`;
    c.font = 'italic 22px Georgia, serif'; c.textAlign = 'center';
    c.fillText('the light died at', x + 128, y + 52);
    c.font = '700 64px Georgia, serif';
    c.fillText('04:17', x + 128, y + 112);
    c.restore();
    c.fillStyle = '#d8b4ff'; c.font = 'italic 16px Georgia, serif'; c.textAlign = 'center';
    c.fillText('Hidden ink, written for whoever brought the UV torch.', p.x + p.w / 2, p.y + 448);
  } else {
    c.fillStyle = '#9db4be'; c.font = 'italic 16px Georgia, serif'; c.textAlign = 'center';
    c.fillText(state.inventory.includes('uvTorch')
      ? 'The varnish is uneven in the top-left sky. Your UV torch might read it.'
      : 'The varnish is uneven in the top-left sky, as if something was written under it.', p.x + p.w / 2, p.y + 448);
  }
}

function drawClockPanel(c, state) {
  const p = PANEL;
  panelShell(c, 'THE STOPPED CLOCK', 'It has shown the same minute for years. That is the point of it.');
  const cx = p.x + p.w / 2, cy = p.y + 262, r = 128;
  c.fillStyle = '#4a3421'; c.beginPath(); c.arc(cx, cy, r + 16, 0, 7); c.fill();
  c.strokeStyle = '#c9a24d'; c.lineWidth = 3; c.stroke();
  c.fillStyle = '#e9dfc4'; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill();
  c.fillStyle = '#3d3220'; c.font = '700 30px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (let n = 1; n <= 12; n++) {
    const a = n / 12 * Math.PI * 2 - Math.PI / 2;
    c.fillText(String(n), cx + Math.cos(a) * (r - 28), cy + Math.sin(a) * (r - 28));
  }
  const hourA = ((4 + 17 / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  const minA = (17 / 60) * Math.PI * 2 - Math.PI / 2;
  c.strokeStyle = '#1c262e'; c.lineCap = 'round';
  c.lineWidth = 11; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(hourA) * 62, cy + Math.sin(hourA) * 62); c.stroke();
  c.lineWidth = 7; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(minA) * 96, cy + Math.sin(minA) * 96); c.stroke();
  c.fillStyle = '#a63d2a'; c.beginPath(); c.arc(cx, cy, 9, 0, 7); c.fill();
  c.fillStyle = '#f0e6cc'; c.font = '700 24px Georgia, serif';
  c.fillText('Stopped at 4:17.', cx, p.y + 446);
  c.fillStyle = '#9db4be'; c.font = 'italic 15px Georgia, serif';
  c.fillText('Four digits, if a lock ever asks for an hour: 0 4 1 7.', cx, p.y + 476);
}

function drawLogbookPanel(c, state) {
  const p = PANEL;
  panelShell(c, 'KEEPER\u2019S LOG \u00b7 LAST PAGE', 'His handwriting worsens as the water rises. Read it anyway.');
  const x = p.x + 70, y = p.y + 112, w = 480, h = 316;
  const paper = c.createLinearGradient(0, y, 0, y + h);
  paper.addColorStop(0, '#ecdfc0'); paper.addColorStop(1, '#dccda6');
  c.fillStyle = paper; roundRect(c, x, y, w, h, 6); c.fill();
  c.strokeStyle = '#8a7648'; c.lineWidth = 2; roundRect(c, x, y, w, h, 6); c.stroke();
  c.strokeStyle = 'rgba(176,48,36,.5)'; c.lineWidth = 1.4;
  c.beginPath(); c.moveTo(x + 44, y + 12); c.lineTo(x + 44, y + h - 12); c.stroke();
  const lines = [
    'Storm took the jetty at dusk. Door',
    'bolted against the sea, as always.',
    '',
    'Tools where I garden. Key and torch',
    'where the screws keep them.',
    '',
    'The safe remembers the hour the',
    'light died. The chart remembers',
    'the tide. The painting remembers',
    'both, for eyes with the right light.',
    '',
    'If you are reading this, turn the',
    'bolt toward the rising tide.',
  ];
  c.fillStyle = '#3d3220'; c.font = 'italic 20px Georgia, serif'; c.textAlign = 'left'; c.textBaseline = 'middle';
  lines.forEach((line, i) => c.fillText(line, x + 60, y + 34 + i * 22));
  c.fillStyle = '#9db4be'; c.font = 'italic 15px Georgia, serif'; c.textAlign = 'center';
  c.fillText('Every line is a signpost. The room answers itself.', p.x + p.w / 2, p.y + 462);
}

function drawWindowPanel(c, state, t) {
  const p = PANEL;
  panelShell(c, 'BARRED WINDOW', 'Black water, white foam, and weather with opinions.');
  const cx = p.x + p.w / 2, cy = p.y + 278, r = 158;
  c.save(); c.beginPath(); c.arc(cx, cy, r, 0, 7); c.clip();
  const sky = c.createLinearGradient(0, cy - r, 0, cy + r);
  sky.addColorStop(0, '#0a1622'); sky.addColorStop(0.55, '#14303e'); sky.addColorStop(1, '#0d2a30');
  c.fillStyle = sky; c.fillRect(cx - r, cy - r, r * 2, r * 2);
  c.fillStyle = '#e8e4cf'; c.beginPath(); c.arc(cx + 72, cy - 78, 30, 0, 7); c.fill();
  c.fillStyle = '#0e2e38'; c.fillRect(cx - r, cy + 44, r * 2, r);
  c.strokeStyle = 'rgba(200,235,238,.6)'; c.lineWidth = 3;
  for (let row = 0; row < 4; row++) {
    c.beginPath();
    for (let px = -r; px <= r; px += 9) {
      const py = cy + 58 + row * 26 + Math.sin(px * 0.05 + t * 2.2 + row) * 5;
      px === -r ? c.moveTo(cx + px, py) : c.lineTo(cx + px, py);
    }
    c.stroke();
  }
  c.strokeStyle = 'rgba(190,225,235,.55)'; c.lineWidth = 2;
  for (let i = 0; i < 40; i++) {
    const rx = cx - r + ((i * 61) % (r * 2));
    const ry = cy - r + ((i * 97 + t * 240) % (r * 2));
    c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx - 6, ry + 24); c.stroke();
  }
  c.restore();
  c.strokeStyle = '#1a242c'; c.lineWidth = 11;
  [-78, 0, 78].forEach((dx) => { c.beginPath(); c.moveTo(cx + dx, cy - r + 8); c.lineTo(cx + dx, cy + r - 8); c.stroke(); });
  c.beginPath(); c.moveTo(cx - r + 8, cy); c.lineTo(cx + r - 8, cy); c.stroke();
  c.strokeStyle = '#c9a24d'; c.lineWidth = 3.4; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.stroke();
  c.fillStyle = '#f0e6cc'; c.font = 'italic 16px Georgia, serif'; c.textAlign = 'center';
  c.fillText('The sea is not a door. The door, however, has three locks.', cx, p.y + 478);
}
