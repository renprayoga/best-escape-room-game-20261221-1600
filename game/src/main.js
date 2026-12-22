// main.js — wires state, room, UI, input and sound into the game loop.
// ?shot=1..4 stages deterministic scenes for the entry screenshots.
import { newGame, clickHotspot, pressKeypad, turnDialRing, tryDial, hint } from './state.js';
import { drawRoom } from './render-room.js';
import { drawUI } from './render-ui.js';
import { attachInput } from './input.js';
import { playCue, startRain, setMuted, isMuted } from './audio.js';

const canvas = document.getElementById('game');
const c = canvas.getContext('2d');
let s = newGame();
let hoverId = null;
const shot = new URLSearchParams(location.search).get('shot');

function cue(result, id) {
  if (result === 'progress' && id === 'musicbox') playCue('music');
  else if (s.escaped && result === 'unlock') playCue('win');
  else playCue(result === 'info' ? 'click' : result);
}

const act = {
  hover(id) { hoverId = id; },
  anyClick() { try { startRain(); } catch { /* audio needs a gesture */ } },
  hotspot(id) {
    if (id === 'musicbox' && s.musicPlayed) { s.overlay = 'music'; return; }
    cue(clickHotspot(s, id), id);
  },
  selectItem(item) {
    if (item === 'note') { s.overlay = 'note'; playCue('click'); return; }
    s.selected = s.selected === item ? null : item;
    playCue('click');
  },
  keypad(key) { cue(pressKeypad(s, key)); },
  dialRing(ring) { turnDialRing(s, ring); playCue('click'); },
  dialTry() { cue(tryDial(s)); },
  closeOverlay() { if (s.overlay !== 'win') s.overlay = null; },
  hint() { hint(s); playCue('click'); },
  mute() { setMuted(!isMuted()); },
  // restart in place: input holds this exact state object by reference
  restart() { Object.assign(s, newGame()); hoverId = null; },
};
attachInput(canvas, s, act);

// Screenshot staging: real game states, reached by playing the chain.
function stageShot(n) {
  const play = id => clickHotspot(s, id);
  if (n >= 1) { play('rug'); play('desk'); play('coat'); }
  if (n === 1) { play('lantern'); s.selected = 'crank';
    s.message = 'Lantern lit, crank in hand. Three locks to go — the room holds every answer.'; }
  if (n >= 2) { play('musicbox'); s.overlay = null; play('lantern'); play('painting'); }
  if (n === 2) { play('keypad'); pressKeypad(s, '4'); pressKeypad(s, '3');
    s.message = 'Gulls, bells, shells: 4 · 3 · ? — counted in plain sight.'; }
  if (n >= 3) { play('keypad'); ['4', '3', '5', 'OK'].forEach(k => pressKeypad(s, k)); }
  if (n === 3) { play('dial'); s.dialRings = [0, 1, 1]; // moon, wave, wave
    s.message = 'Moon set, wave set — one ring from the music box answer.'; }
  if (n >= 4) { play('dial'); s.dialRings = [0, 1, 2]; tryDial(s); play('padlock'); }
  if (n === 4) s.startedAt = Date.now() - 214000;
}
if (shot) stageShot(Number(shot));

function frame(t) {
  drawRoom(c, s, shot ? 4200 : t, hoverId);
  drawUI(c, s, isMuted());
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
