// state.js — the puzzle chain. Pure logic, no drawing: every rule of the
// room lives here so the chain can be tested headlessly.
import { KEYPAD_ANSWER, DIAL_ANSWER, DIAL_SYMBOLS } from './config.js';

export function newGame() {
  return {
    startedAt: Date.now(), moves: 0, hints: 0, lastProgressAt: Date.now(),
    inventory: [], selected: null,
    rugMoved: false, drawerOpen: false, coatSearched: false,
    lanternLit: false, paintingMoved: false, musicPlayed: false,
    locks: { padlock: false, keypad: false, dial: false },
    overlay: null,            // 'keypad' | 'dial' | 'note' | 'music' | 'win'
    keypadEntry: '', dialRings: [0, 0, 0],
    message: 'Storm tide is rising. Three locks hold the door — get out before the water does.',
    escaped: false,
  };
}

const has = (s, item) => s.inventory.includes(item);
function give(s, item) { if (!has(s, item)) s.inventory.push(item); }
function take(s, item) {
  s.inventory = s.inventory.filter(i => i !== item);
  if (s.selected === item) s.selected = null;
}
function progress(s, msg) { s.message = msg; s.lastProgressAt = Date.now(); return 'progress'; }
function say(s, msg) { s.message = msg; return 'info'; }

export function locksOpen(s) {
  return Object.values(s.locks).filter(Boolean).length;
}

function maybeEscape(s) {
  if (locksOpen(s) === 3 && !s.escaped) {
    s.escaped = true; s.overlay = 'win';
    s.message = 'Chain, keypad and dial all give. Dawn, and dry land.';
    return true;
  }
  return false;
}

// Click a room hotspot. `use` is the selected inventory item (or null).
// Returns a sound cue name: 'progress' | 'info' | 'unlock' | 'denied' | 'pickup'.
export function clickHotspot(s, id) {
  if (s.escaped) return 'info';
  s.moves++;
  const use = s.selected;
  switch (id) {
    case 'rug':
      if (!s.rugMoved) {
        s.rugMoved = true; give(s, 'ironKey');
        return progress(s, 'Under the rug: a small iron key, kept where feet would guard it. Taken.');
      }
      return say(s, 'Bare boards and a pale rectangle where the rug lay.');
    case 'coat':
      if (!s.coatSearched) {
        s.coatSearched = true; give(s, 'matches');
        return progress(s, 'In the coat pocket: a matchbox, still dry. Taken.');
      }
      return say(s, 'Salt, lint, and a button. Nothing else.');
    case 'lantern':
      if (s.lanternLit) return say(s, 'The lantern burns steady now, and the room answers with shadows.');
      if (use === 'matches' || has(s, 'matches')) {
        s.lanternLit = true;
        return progress(s, 'The lantern catches. Its light rakes the painting — something glints behind the frame.');
      }
      return say(s, 'Cold and dark. It wants a flame.');
    case 'painting':
      if (!s.lanternLit) return say(s, 'The old light in oils. Too dark to see what the frame hides.');
      if (!s.paintingMoved) {
        s.paintingMoved = true; give(s, 'brassKey');
        return progress(s, 'Behind the painting, taped flat: a heavy brass key. Taken.');
      }
      return say(s, 'A clean rectangle on the wall where the painting hung.');
    case 'desk':
      if (s.drawerOpen) return say(s, 'The drawer stands open: ink, string, and yesterday\'s log.');
      if (use === 'ironKey' || has(s, 'ironKey')) {
        s.drawerOpen = true; take(s, 'ironKey'); give(s, 'crank'); give(s, 'note');
        return progress(s, 'The iron key turns. Inside: a brass crank and the keeper\'s note. Both taken.');
      }
      return say(s, 'The desk drawer is locked. A small keyhole, iron-rimmed.');
    case 'musicbox':
      if (s.musicPlayed) { s.overlay = 'music'; return say(s, 'The lid stands open, its engraving clear.'); }
      if (use === 'crank' || has(s, 'crank')) {
        s.musicPlayed = true; s.overlay = 'music';
        return progress(s, 'The crank winds, the box sings three notes — and the lid springs open.');
      }
      return say(s, 'A brass music box. Its winding socket is empty — it wants a crank.');
    case 'window':
      return say(s, 'Rain needling the glass. Four gulls ride the rail outside, unbothered.');
    case 'shelf':
      return say(s, 'Tide tables, a chipped mug, and five starfish shells in a careful row.');
    case 'bells':
      return say(s, 'Three signal bells hang by the door, polished by thumbs.');
    case 'stove':
      return say(s, 'Cold ash. The storm took the chimney\'s draw hours ago.');
    case 'padlock':
      if (s.locks.padlock) return say(s, 'The chain hangs loose, padlock open.');
      if (use === 'brassKey' || has(s, 'brassKey')) {
        s.locks.padlock = true; take(s, 'brassKey');
        if (maybeEscape(s)) return 'unlock';
        return progress(s, 'The brass key turns with a deep clunk. One lock down — ' + locksOpen(s) + ' of 3.');
      }
      return say(s, 'A chain and a heavy padlock. It wants a heavy brass key.');
    case 'keypad':
      if (s.locks.keypad) return say(s, 'The keypad glows green. Done.');
      s.overlay = 'keypad'; s.keypadEntry = '';
      return say(s, 'Three digits. The keeper counted what the storm could not take.');
    case 'dial':
      if (s.locks.dial) return say(s, 'The dial rests on its answer, bolts withdrawn.');
      s.overlay = 'dial';
      return say(s, 'Three rings of symbols. Somewhere, the order is written in music.');
    case 'door':
      return say(s, 'Oak, iron-bound. ' + locksOpen(s) + ' of its 3 locks are open.');
    default:
      return 'info';
  }
}

export function pressKeypad(s, key) {
  if (key === 'C') { s.keypadEntry = ''; return 'info'; }
  if (key === 'OK') {
    if (s.keypadEntry === KEYPAD_ANSWER) {
      s.locks.keypad = true; s.overlay = null;
      if (maybeEscape(s)) return 'unlock';
      return progress(s, '4-3-5. Gulls, bells, shells — the keypad sighs green. ' + locksOpen(s) + ' of 3 locks.');
    }
    s.keypadEntry = '';
    return say(s, 'A flat buzz. The room keeps its count to itself — look again, in plain sight.') && 'denied';
  }
  if (/^[0-9]$/.test(key) && s.keypadEntry.length < 3) s.keypadEntry += key;
  return 'info';
}

export function turnDialRing(s, ring) {
  s.dialRings[ring] = (s.dialRings[ring] + 1) % 6;
  return 'info';
}

export function tryDial(s) {
  const chosen = s.dialRings.map(i => DIAL_SYMBOLS[i]);
  if (chosen.join() === DIAL_ANSWER.join()) {
    s.locks.dial = true; s.overlay = null;
    if (maybeEscape(s)) return 'unlock';
    return progress(s, 'Moon, wave, lantern — the bolts slide home. ' + locksOpen(s) + ' of 3 locks.');
  }
  return say(s, 'The dial resists. Three notes, three symbols — the music box knows.') && 'denied';
}

// A hint only once the room has stalled (or when asked twice in a row).
export function hint(s) {
  s.hints++;
  if (!s.rugMoved) return say(s, 'Hint: keepers hide keys where their feet stand guard.');
  if (!s.drawerOpen) return say(s, 'Hint: the small iron key fits the desk drawer.');
  if (!s.musicPlayed) return say(s, 'Hint: wind the music box with the crank.');
  if (!s.lanternLit) return say(s, 'Hint: search the coat, then light the lantern.');
  if (!s.paintingMoved) return say(s, 'Hint: lantern light shows what the painting hides.');
  if (!s.locks.keypad) return say(s, 'Hint: read the note, then count — gulls, bells, shells.');
  if (!s.locks.dial) return say(s, 'Hint: the music box lid names the dial order.');
  if (!s.locks.padlock) return say(s, 'Hint: the brass key fits the chain padlock.');
  return say(s, 'Hint: the door is waiting.');
}
