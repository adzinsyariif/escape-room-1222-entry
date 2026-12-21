// main.js — boot, frame loop, HUD, and wiring clicks/keys into the puzzle chain.
// The Keeper's Last Tide: one flooded chart room, three locks, every clue in plain sight.

import { drawRoom, HOTSPOTS } from './room-art.js';
import { drawPanel, panelButtons } from './panels.js';
import { drawInventoryBar, slotAt, roundRect, wrapText, ITEM_ORDER } from './inventory.js';
import {
  freshState, say, objective, locksOpen, hintReady, hintCountdown, useHint,
  clickPlant, clickDrawer, clickPainting, clickClock, clickChart, clickLogbook,
  clickWindow, clickSafe, clickDoor, pressKeypad, turnDial,
} from './puzzles.js';
import { attachInput, fitCanvas, hotspotAt, VIEW } from './input.js';
import { sfx, startRainAmbience } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const c = canvas.getContext('2d');
let view = fitCanvas(canvas);
window.addEventListener('resize', () => { view = fitCanvas(canvas); });

let state = freshState();
const shotName = new URLSearchParams(location.search).get('shot');
if (shotName) stageShot(shotName, state);

const HINT_BTN = { x: 1052, y: 9, w: 118, h: 36 };
const RESTART_BTN = { x: 1180, y: 9, w: 88, h: 36 };
let lightning = 0;
let nextThunder = 14 + Math.random() * 18;
let tabIndex = -1;

function fmtTime(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

function playEvent(event) {
  const map = {
    click: () => sfx.click(), pickup: () => sfx.pickup(), paper: () => sfx.paper(),
    drawer: () => { sfx.screwTurn(); setTimeout(() => sfx.drawerSlide(), 420); setTimeout(() => sfx.pickup(), 800); },
    locked: () => sfx.codeWrong(), uv: () => { sfx.uvHum(); setTimeout(() => sfx.pickup(), 260); },
    beep: () => sfx.keypadBeep(state.keypadEntry.length + 3),
    codeWrong: () => sfx.codeWrong(),
    codeRight: () => { sfx.codeRight(); setTimeout(() => sfx.unlockClunk(), 340); },
    unlock: () => sfx.unlockClunk(), dialTick: () => sfx.dialTick(),
    dialSet: () => { sfx.dialSet(); setTimeout(() => sfx.unlockClunk(), 200); },
    hint: () => sfx.hintChime(),
    escape: () => { sfx.doorCreak(); setTimeout(() => sfx.winChord(), 700); },
  };
  (map[event] || map.click)();
  statusEl.textContent = state.message;
}

function activateHotspot(id, clickX) {
  let event = 'click';
  if (id === 'plant') event = clickPlant(state);
  else if (id === 'drawer') event = clickDrawer(state);
  else if (id === 'painting') event = clickPainting(state);
  else if (id === 'clock') event = clickClock(state);
  else if (id === 'chart') event = clickChart(state);
  else if (id === 'logbook') event = clickLogbook(state);
  else if (id === 'window') event = clickWindow(state);
  else if (id === 'safe') event = clickSafe(state);
  else if (id === 'doorKey') event = clickDoor(state, 'keyLock');
  else if (id === 'doorDial') event = clickDoor(state, 'dialLock');
  // Bolt lever: pull right = toward the rising tide, left = against it (jams).
  else if (id === 'doorBolt' || id === 'door') {
    event = clickDoor(state, 'bolt', clickX === undefined || clickX >= 1105 ? 'rising' : 'falling');
  }
  playEvent(event);
}

function inside(x, y, r) { return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; }

function onClick(x, y) {
  startRainAmbience();
  if (inside(x, y, RESTART_BTN)) { restart(); return; }
  if (inside(x, y, HINT_BTN)) { playEvent(useHint(state)); return; }
  if (state.panel) {
    const button = panelButtons(state).find((b) => inside(x, y, b));
    if (!button) { sfx.click(); return; }
    if (button.id === 'close') { state.panel = null; playEvent('click'); }
    else if (button.id.startsWith('key:')) playEvent(pressKeypad(state, button.id.slice(4)));
    else if (button.id.startsWith('dial:')) {
      const delta = button.id[5] === '+' ? 1 : -1;
      playEvent(turnDial(state, Number(button.id[6]), delta));
    } else if (button.id === 'shineUv') {
      state.selected = 'uvTorch';
      playEvent(clickPainting(state));
    }
    return;
  }
  const slot = slotAt(x, y);
  if (slot) {
    if (state.inventory.includes(slot)) {
      state.selected = state.selected === slot ? null : slot;
      say(state, state.selected ? `Selected. Now click where to use it.` : 'Put away.');
      playEvent('click');
    } else {
      say(state, 'An empty slot. The room still holds what belongs there.');
      playEvent('locked');
    }
    return;
  }
  const spot = hotspotAt(x, y);
  if (spot) activateHotspot(spot.id, x);
  else { state.selected = null; playEvent('click'); }
}

function restart() {
  state = freshState();
  tabIndex = -1;
  say(state, 'The tide resets. Three locks. One room. Find a way out.');
  playEvent('paper');
}

function onKey(key) {
  startRainAmbience();
  if (key === 'Escape') {
    if (state.panel) state.panel = null;
    else state.selected = null;
    playEvent('click'); return;
  }
  if (key === 'r' || key === 'R') { restart(); return; }
  if (key === 'h' || key === 'H') { playEvent(useHint(state)); return; }
  if (state.panel === 'keypad' && /^[0-9]$/.test(key)) { playEvent(pressKeypad(state, key)); return; }
  if (state.panel === 'keypad' && key === 'Enter') { playEvent(pressKeypad(state, 'E')); return; }
  if (state.panel === 'keypad' && key === 'Backspace') { playEvent(pressKeypad(state, 'C')); return; }
  if (state.panel === 'dial') {
    if (key === 'ArrowLeft') state.dialIndex = (state.dialIndex + 2) % 3;
    else if (key === 'ArrowRight') state.dialIndex = (state.dialIndex + 1) % 3;
    else if (key === 'ArrowUp') playEvent(turnDial(state, state.dialIndex, 1));
    else if (key === 'ArrowDown') playEvent(turnDial(state, state.dialIndex, -1));
    return;
  }
  if (['1', '2', '3', '4'].includes(key)) {
    const id = ITEM_ORDER[Number(key) - 1];
    if (state.inventory.includes(id)) {
      state.selected = state.selected === id ? null : id;
      playEvent('click');
    }
    return;
  }
  if (key === 'Tab') {
    tabIndex = (tabIndex + 1) % HOTSPOTS.length;
    state.hover = HOTSPOTS[tabIndex].id;
    sfx.hoverTick();
    return;
  }
  if ((key === 'Enter' || key === ' ') && state.hover && !state.panel) activateHotspot(state.hover);
}

attachInput(canvas, {
  onHover(x, y) {
    if (state.panel) { state.hover = null; return; }
    const spot = hotspotAt(x, y);
    const id = spot ? spot.id : null;
    if (id && id !== state.hover) sfx.hoverTick();
    state.hover = id;
    canvas.style.cursor = id || slotAt(x, y) || inside(x, y, HINT_BTN) ? 'pointer' : 'default';
  },
  onClick,
  onKey,
});

function drawHud(t) {
  const grad = c.createLinearGradient(0, 0, 0, 54);
  grad.addColorStop(0, '#1b2933'); grad.addColorStop(1, '#101a22');
  c.fillStyle = grad; c.fillRect(0, 0, VIEW.w, 54);
  c.fillStyle = '#c9a24d'; c.fillRect(0, 54, VIEW.w, 2);
  c.textBaseline = 'middle'; c.textAlign = 'left';
  c.fillStyle = '#f0e6cc'; c.font = '700 21px Georgia, serif';
  c.fillText('THE KEEPER\u2019S LAST TIDE', 22, 21);
  c.fillStyle = '#8fa3ab'; c.font = 'italic 12px Georgia, serif';
  c.fillText('a one-room escape \u00b7 click to examine \u00b7 select an item to use it', 22, 42);
  // Objective, centre.
  c.fillStyle = 'rgba(255,209,102,.1)'; roundRect(c, 372, 8, 560, 38, 9); c.fill();
  c.strokeStyle = 'rgba(201,162,77,.55)'; c.lineWidth = 1.2; roundRect(c, 372, 8, 560, 38, 9); c.stroke();
  c.fillStyle = '#ffe9a8'; c.font = '600 14.5px Georgia, serif'; c.textAlign = 'center';
  const obj = objective(state);
  c.fillText(obj.length > 74 ? `${obj.slice(0, 73)}\u2026` : obj, 652, 28);
  // Timer + lock pips.
  c.fillStyle = '#f0e6cc'; c.font = '700 19px "Courier New", monospace'; c.textAlign = 'left';
  c.fillText(fmtTime(state.flags.escaped ? state.winTime : state.elapsed), 952, 21);
  c.font = '11px Georgia, serif'; c.fillStyle = '#8fa3ab';
  c.fillText('LOCKS', 952, 41);
  const flags = [state.flags.keyLockOpen, state.flags.dialLockOpen, state.flags.boltOpen];
  flags.forEach((open, i) => {
    c.fillStyle = open ? '#2ecc71' : '#c0392b';
    c.beginPath(); c.arc(996 + i * 20, 41, 6, 0, 7); c.fill();
    c.strokeStyle = '#d9a441'; c.lineWidth = 1.2; c.stroke();
  });
  // Hint button: grey with a countdown until the room has genuinely stalled.
  const ready = hintReady(state);
  c.fillStyle = ready ? '#7a5a1e' : '#22313d';
  roundRect(c, HINT_BTN.x, HINT_BTN.y, HINT_BTN.w, HINT_BTN.h, 9); c.fill();
  c.strokeStyle = ready ? '#ffd166' : '#3c4c58'; c.lineWidth = ready ? 2.2 : 1.2;
  if (ready) { c.save(); c.shadowColor = 'rgba(255,209,102,.85)'; c.shadowBlur = 8 + Math.sin(t * 5) * 4; }
  roundRect(c, HINT_BTN.x, HINT_BTN.y, HINT_BTN.w, HINT_BTN.h, 9); c.stroke();
  if (ready) c.restore();
  c.fillStyle = ready ? '#ffe9a8' : '#7e939f';
  c.font = '700 14px Georgia, serif'; c.textAlign = 'center';
  c.fillText(state.flags.escaped ? 'ESCAPED \u2713' : ready ? 'HINT READY [H]' : `HINT IN ${hintCountdown(state)}s`, HINT_BTN.x + HINT_BTN.w / 2, 28);
  // Restart.
  c.fillStyle = '#22313d'; roundRect(c, RESTART_BTN.x, RESTART_BTN.y, RESTART_BTN.w, RESTART_BTN.h, 9); c.fill();
  c.strokeStyle = '#3c4c58'; c.lineWidth = 1.2; roundRect(c, RESTART_BTN.x, RESTART_BTN.y, RESTART_BTN.w, RESTART_BTN.h, 9); c.stroke();
  c.fillStyle = '#b9c8cf'; c.font = '700 13px Georgia, serif';
  c.fillText('RESTART [R]', RESTART_BTN.x + RESTART_BTN.w / 2, 28);
}

function drawMessageBar() {
  c.fillStyle = 'rgba(8,14,20,.88)'; roundRect(c, 18, 582, 1244, 38, 9); c.fill();
  c.strokeStyle = 'rgba(201,162,77,.65)'; c.lineWidth = 1.3; roundRect(c, 18, 582, 1244, 38, 9); c.stroke();
  c.fillStyle = '#ffd166'; c.font = '700 14px Georgia, serif'; c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillText(`LOCKS ${locksOpen(state)}/3`, 34, 602);
  c.fillStyle = '#f0e6cc'; c.font = '16px Georgia, serif';
  const msg = state.message;
  c.fillText(msg.length > 118 ? `${msg.slice(0, 117)}\u2026` : msg, 118, 602);
}

function drawWinBanner(t) {
  if (!state.flags.escaped || state.doorSwing < 0.55) return;
  const a = Math.min(1, (state.doorSwing - 0.55) / 0.4);
  c.save(); c.globalAlpha = a;
  c.fillStyle = 'rgba(8,16,20,.82)'; roundRect(c, 330, 196, 620, 252, 18); c.fill();
  c.strokeStyle = '#ffd166'; c.lineWidth = 3; roundRect(c, 330, 196, 620, 252, 18); c.stroke();
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#ffe9a8'; c.font = '700 52px Georgia, serif';
  c.fillText('YOU ESCAPED', 640, 252);
  c.fillStyle = '#f0e6cc'; c.font = '19px Georgia, serif';
  c.fillText('The tide goes out. The light turns again.', 640, 300);
  c.font = '700 23px Georgia, serif'; c.fillStyle = '#7dffb0';
  const stars = state.hintsUsed === 0 && state.boltJams === 0 ? '\u2605\u2605\u2605'
    : state.hintsUsed <= 1 && state.boltJams <= 1 ? '\u2605\u2605\u2606' : '\u2605\u2606\u2606';
  c.fillText(`${stars}  Time ${fmtTime(state.winTime)}  \u00b7  Hints ${state.hintsUsed}  \u00b7  Bolt jams ${state.boltJams}`, 640, 342);
  c.fillStyle = '#b9c8cf'; c.font = 'italic 16px Georgia, serif';
  const rank = state.winTime < 240 ? 'Keeper\u2019s pace \u2014 the sea barely noticed you.'
    : state.winTime < 420 ? 'A clean escape, boots only slightly wet.'
      : 'Out by a whisker. The chart room keeps your footprints.';
  c.fillText(rank, 640, 378);
  c.fillStyle = '#ffd166'; c.font = '700 16px Georgia, serif';
  c.fillText('Press R or RESTART to play again', 640, 416);
  c.restore();
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = now / 1000;
  if (!shotName && !state.flags.escaped) state.elapsed += dt;
  if (state.keypadShake > 0) state.keypadShake = Math.max(0, state.keypadShake - dt * 2.4);
  if (state.boltShake > 0) state.boltShake = Math.max(0, state.boltShake - dt * 2.2);
  const target = state.flags.escaped ? 1 : 0;
  state.doorSwing += (target - state.doorSwing) * Math.min(1, dt * 1.6);
  if (!shotName && t > nextThunder && !state.flags.escaped) {
    lightning = 1; nextThunder = t + 16 + Math.random() * 22;
    setTimeout(() => sfx.thunder(), 350);
  }
  lightning = Math.max(0, lightning - dt * 3.2);

  c.setTransform(view.scaleX, 0, 0, view.scaleY, 0, 0);
  c.fillStyle = '#06090d'; c.fillRect(0, 0, VIEW.w, VIEW.h);
  drawRoom(c, state, shotName ? 7.3 : t);
  if (lightning > 0) {
    c.fillStyle = `rgba(210,230,255,${lightning * 0.22})`;
    c.fillRect(0, 54, VIEW.w, 570);
  }
  drawPanel(c, state, shotName ? 7.3 : t);
  drawHud(shotName ? 7.3 : t);
  drawMessageBar();
  drawInventoryBar(c, state, shotName ? 7.3 : t);
  drawWinBanner(t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
statusEl.textContent = state.message;
