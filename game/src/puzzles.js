// puzzles.js — the chained clue logic of The Keeper's Last Tide.
// Chain: plant pot -> screwdriver -> screwed drawer -> brass key + UV torch
//        UV torch on painting (clock corroborates) -> safe keypad 0417 -> iron crank
//        tide chart's circled heights 3-8-2 -> door dial (needs crank)
//        door: brass key lock + dial lock + bolt lever turned toward the rising tide.

export const SAFE_CODE = '0417';          // the hour the light died, painted in hidden ink
export const DIAL_CODE = [3, 8, 2];       // circled tide heights on the chart
export const HINT_STALL_SECONDS = 60;     // a hint is offered only once the room has stalled

export function freshState() {
  return {
    startedAt: performance.now(),
    elapsed: 0,
    inventory: [],
    selected: null,
    panel: null,              // null | 'keypad' | 'dial' | 'chart' | 'painting' | 'clock' | 'logbook' | 'window'
    flags: {
      screwdriverTaken: false,
      drawerOpen: false,
      uvRevealed: false,      // hidden ink seen on the painting
      safeOpen: false,
      crankTaken: false,
      keyLockOpen: false,     // door lock 1
      dialLockOpen: false,    // door lock 2
      boltOpen: false,        // door lock 3
      escaped: false,
      chartRead: false,
      clockRead: false,
    },
    keypadEntry: '',
    keypadShake: 0,
    boltJams: 0,              // wrong-direction pulls on the final bolt
    boltShake: 0,
    dial: [0, 0, 0],
    dialIndex: 0,
    doorSwing: 0,             // 0 shut .. 1 wide open (animated in main)
    message: 'The tide is rising under the door. Three locks. One room. Find a way out.',
    messageAt: 0,
    lastProgressAt: 0,        // elapsed seconds at last real progress (drives the hint)
    hintsUsed: 0,
    hover: null,
    winTime: null,
  };
}

export function say(state, text) {
  state.message = text;
  state.messageAt = state.elapsed;
}

function progress(state) { state.lastProgressAt = state.elapsed; }

export function giveItem(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
  progress(state);
}

export function locksOpen(state) {
  const f = state.flags;
  return (f.keyLockOpen ? 1 : 0) + (f.dialLockOpen ? 1 : 0) + (f.boltOpen ? 1 : 0);
}

export function objective(state) {
  const f = state.flags;
  if (f.escaped) return 'You are out. The light turns again.';
  if (f.keyLockOpen && f.dialLockOpen) return 'Two locks down. The bolt lever is free \u2014 turn it toward the rising tide.';
  if (f.keyLockOpen || f.dialLockOpen) return 'One lock down. The door still holds.';
  if (state.inventory.includes('brassKey')) return 'You have the brass key. The door\u2019s top lock is waiting.';
  if (state.inventory.includes('uvTorch')) return 'Something in this room was written to be read in UV light.';
  if (state.inventory.includes('screwdriver')) return 'A screwdriver. What in this room is screwed shut?';
  return 'Escape the chart room before the tide takes it. Search everything.';
}

// The hint names the next link in the chain, but only after a genuine stall.
export function hintReady(state) {
  return !state.flags.escaped && state.elapsed - state.lastProgressAt >= HINT_STALL_SECONDS;
}
export function hintCountdown(state) {
  return Math.max(0, Math.ceil(HINT_STALL_SECONDS - (state.elapsed - state.lastProgressAt)));
}
export function nextHint(state) {
  const f = state.flags;
  if (!f.screwdriverTaken) return 'Hint: the keeper gardened with his tools. Search the plant pot on the desk.';
  if (!f.drawerOpen) return 'Hint: select the screwdriver, then click the desk drawer\u2019s screwed panel.';
  if (!f.uvRevealed) return 'Hint: select the UV torch and shine it on the painting. Hidden ink loves a seascape.';
  if (!f.safeOpen) return 'Hint: the painting and the stopped clock agree \u2014 the light died at 4:17. Four digits, safe keypad.';
  if (!f.crankTaken) return 'Hint: the safe is open. Take what is inside.';
  if (!f.keyLockOpen) return 'Hint: select the brass key and use it on the door\u2019s top lock.';
  if (!f.dialLockOpen) return 'Hint: the tide chart circles three heights \u2014 3, 8, 2. Fit the crank, set the door dial.';
  if (!f.boltOpen) return 'Hint: the chart\u2019s arrow climbs to the right. Turn the bolt lever toward the rising tide.';
  return 'Hint: push the door.';
}

// --- Interactions. Each returns an event name main.js turns into sound/animation. ---

export function clickPlant(state) {
  if (state.flags.screwdriverTaken) { say(state, 'Wet soil and one brave fern. Nothing else buried here.'); return 'click'; }
  state.flags.screwdriverTaken = true;
  giveItem(state, 'screwdriver');
  say(state, 'Buried in the plant pot: a screwdriver. The keeper hid tools where he gardened.');
  return 'pickup';
}

export function clickDrawer(state) {
  const f = state.flags;
  if (f.drawerOpen) { say(state, 'The drawer hangs open, empty but for dust shaped like a key.'); return 'click'; }
  if (state.selected !== 'screwdriver') {
    say(state, 'The drawer front is screwed shut \u2014 four brass screws, no handle. It needs a tool.');
    return 'locked';
  }
  f.drawerOpen = true;
  giveItem(state, 'brassKey');
  giveItem(state, 'uvTorch');
  state.selected = null;
  say(state, 'Screws out, drawer open: a brass key and a UV torch, wrapped in oilcloth.');
  return 'drawer';
}

export function clickPainting(state) {
  if (state.selected === 'uvTorch' && !state.flags.uvRevealed) {
    state.flags.uvRevealed = true;
    progress(state);
    state.panel = 'painting';
    say(state, 'Under UV light the seascape confesses: \u201cTHE LIGHT DIED AT 04:17\u201d in glowing ink.');
    return 'uv';
  }
  state.panel = 'painting';
  say(state, state.flags.uvRevealed
    ? 'The hidden ink still glows: 04:17. The stopped clock says the same.'
    : 'A lighthouse in a storm, painted by someone who had seen both. The varnish looks uneven\u2026');
  return 'paper';
}

export function clickClock(state) {
  state.flags.clockRead = true;
  state.panel = 'clock';
  say(state, 'The clock stopped at 4:17 and never forgave anyone. Its pendulum is still.');
  return 'click';
}

export function clickChart(state) {
  state.flags.chartRead = true;
  state.panel = 'chart';
  say(state, 'The tide chart: three heights circled in red \u2014 3, 8, 2 \u2014 and an arrow climbing right.');
  return 'paper';
}

export function clickLogbook(state) {
  state.panel = 'logbook';
  say(state, 'The keeper\u2019s log, last page. His handwriting gets worse as the water rises.');
  return 'paper';
}

export function clickWindow(state) {
  state.panel = 'window';
  say(state, 'Black water, white foam, no boat. The window is barred and the sea is not a door.');
  return 'click';
}

export function clickSafe(state) {
  if (state.flags.safeOpen && !state.flags.crankTaken) {
    state.flags.crankTaken = true;
    giveItem(state, 'crank');
    say(state, 'Inside the safe: an iron crank, oiled and ready. It fits the door\u2019s dial wheel.');
    return 'pickup';
  }
  if (state.flags.safeOpen) { say(state, 'The safe stands open and empty. It kept its one secret well.'); return 'click'; }
  state.panel = 'keypad';
  say(state, 'A floor safe with a four-digit keypad. The keeper trusted numbers he could not forget.');
  return 'click';
}

export function pressKeypad(state, key) {
  if (state.flags.safeOpen) return 'click';
  if (key === 'C') { state.keypadEntry = ''; return 'beep'; }
  if (key === 'E') return submitKeypad(state);
  if (/^[0-9]$/.test(key) && state.keypadEntry.length < 4) {
    state.keypadEntry += key;
    if (state.keypadEntry.length === 4) return submitKeypad(state);
    return 'beep';
  }
  return 'click';
}

function submitKeypad(state) {
  if (state.keypadEntry === SAFE_CODE) {
    state.flags.safeOpen = true;
    progress(state);
    say(state, '04:17. The safe sighs open \u2014 an iron crank waits inside. Click the safe to take it.');
    return 'codeRight';
  }
  state.keypadShake = 1;
  state.keypadEntry = '';
  say(state, 'Wrong code. The keypad buzzes, smug as a gull. A clue in this room knows the hour.');
  return 'codeWrong';
}

// direction: 'rising' (right, with the chart's climbing arrow) or 'falling'.
// The final lock rewards reading the chart: the wrong pull jams the bolt.
export function clickDoor(state, part, direction) {
  const f = state.flags;
  if (f.escaped) return 'click';
  if (part === 'keyLock') {
    if (f.keyLockOpen) { say(state, 'Top lock open. The brass key turns like it remembers you.'); return 'click'; }
    if (state.selected === 'brassKey') {
      f.keyLockOpen = true; progress(state); state.selected = null;
      say(state, 'The brass key turns with a deep clunk. Lock one of three: open.');
      return maybeEscape(state, 'unlock');
    }
    say(state, 'Lock 1: a brass keyhole, big as a thumbprint. It wants its key.');
    return 'locked';
  }
  if (part === 'dialLock') {
    if (f.dialLockOpen) { say(state, 'The dial wheel sits at 3-8-2, lock two open.'); return 'click'; }
    if (!state.inventory.includes('crank')) {
      say(state, 'Lock 2: a dial wheel with its crank handle missing. Someone stored it safely\u2026');
      return 'locked';
    }
    state.panel = 'dial';
    say(state, 'Fit the crank and set the dial. The tide chart circled its answer in red.');
    return 'click';
  }
  // bolt lever
  if (f.boltOpen) { say(state, 'The bolt is drawn. Push the door.'); return 'click'; }
  if (!f.keyLockOpen || !f.dialLockOpen) {
    say(state, 'Lock 3: a heavy bolt lever. It will not move while the other locks hold.');
    return 'locked';
  }
  if (direction === 'falling') {
    state.boltJams++; state.boltShake = 1;
    say(state, 'The bolt jams hard. Against the tide is wrong \u2014 the chart\u2019s arrow climbs the other way.');
    return 'codeWrong';
  }
  f.boltOpen = true; progress(state);
  say(state, 'Toward the rising tide, as the chart\u2019s arrow climbs. The bolt draws back\u2026');
  return maybeEscape(state, 'unlock');
}

export function turnDial(state, index, delta) {
  if (state.flags.dialLockOpen) return 'click';
  state.dial[index] = (state.dial[index] + delta + 10) % 10;
  state.dialIndex = index;
  if (state.dial.every((v, i) => v === DIAL_CODE[i])) {
    state.flags.dialLockOpen = true;
    progress(state);
    say(state, '3-8-2: the tide\u2019s own numbers. The dial lock opens with a brass sigh. Lock two: open.');
    return maybeEscape(state, 'dialSet');
  }
  return 'dialTick';
}

function maybeEscape(state, event) {
  const f = state.flags;
  if (f.keyLockOpen && f.dialLockOpen && f.boltOpen && !f.escaped) {
    f.escaped = true;
    state.winTime = state.elapsed;
    state.panel = null;
    say(state, 'The door swings wide. Dawn, gulls, and a tide going out. You are free.');
    return 'escape';
  }
  return event;
}

export function useHint(state) {
  if (!hintReady(state)) {
    say(state, `The room has not stalled yet. A hint stirs in ${hintCountdown(state)}s if you make no progress.`);
    return 'locked';
  }
  state.hintsUsed++;
  state.lastProgressAt = state.elapsed; // next hint must also be earned by a stall
  say(state, nextHint(state));
  return 'hint';
}
