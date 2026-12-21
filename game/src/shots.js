// shots.js — the four screenshot scenes behind ?shot=start|play|keypad|end.
// Each stages a real mid-game state through the same flags the puzzles use,
// so every frame is the game itself, never a mock-up.

export function stageShot(name, state) {
  const f = state.flags;
  if (name === 'play') {
    // Late game: crank fitted, door dial half-set from the tide chart's heights.
    state.inventory = ['screwdriver', 'uvTorch', 'brassKey', 'crank'];
    Object.assign(f, {
      screwdriverTaken: true, drawerOpen: true, uvRevealed: true, safeOpen: true,
      crankTaken: true, keyLockOpen: true, chartRead: true, clockRead: true,
    });
    state.panel = 'dial';
    state.dial = [3, 8, 0];
    state.dialIndex = 2;
    state.elapsed = 231; state.lastProgressAt = 205;
    state.message = 'Crank fitted. The chart circled 3, 8, 2 \u2014 two heights set, one to turn.';
    return state;
  }
  if (name === 'keypad') {
    // The safe keypad close-up, code half-entered.
    state.inventory = ['screwdriver', 'uvTorch', 'brassKey'];
    f.screwdriverTaken = true; f.drawerOpen = true; f.uvRevealed = true;
    f.chartRead = true; f.clockRead = true; f.keyLockOpen = true;
    state.panel = 'keypad';
    state.keypadEntry = '041';
    state.elapsed = 188; state.lastProgressAt = 150;
    state.message = 'Hidden ink and a stopped clock agree: the light died at 04:17.';
    return state;
  }
  if (name === 'end') {
    // Escaped: door wide, dawn in, all three locks green.
    state.inventory = ['screwdriver', 'uvTorch', 'brassKey', 'crank'];
    Object.assign(f, {
      screwdriverTaken: true, drawerOpen: true, uvRevealed: true, safeOpen: true,
      crankTaken: true, keyLockOpen: true, dialLockOpen: true, boltOpen: true,
      escaped: true, chartRead: true, clockRead: true,
    });
    state.dial = [3, 8, 2];
    state.doorSwing = 1;
    state.elapsed = 277; state.winTime = 277; state.hintsUsed = 1;
    state.lastProgressAt = 277;
    state.message = 'The door swings wide. Dawn, gulls, and a tide going out. You are free.';
    return state;
  }
  // start = the cover: whole room, locks, clue, keypad and inventory in one frame.
  state.inventory = ['screwdriver', 'uvTorch', 'brassKey'];
  state.selected = 'uvTorch';
  f.screwdriverTaken = true; f.drawerOpen = true; f.uvRevealed = true;
  f.chartRead = true; f.clockRead = true; f.keyLockOpen = true;
  state.dial = [3, 0, 0];
  state.keypadEntry = '041';
  state.elapsed = 134; state.lastProgressAt = 60; // stalled long enough: hint is ready
  state.message = 'UV light reveals 04:17 on the painting \u2014 the clock stopped at 4:17. The safe keypad waits.';
  return state;
}
