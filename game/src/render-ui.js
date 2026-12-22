// render-ui.js — inventory bar, message line, lock tracker and the
// close-up overlays (keypad, symbol dial, note, music box, dawn ending).
import { W, H, PAL, ITEMS, DIAL_SYMBOLS } from './config.js';
import { locksOpen } from './state.js';

export const UI = {
  invY: 648, slot: 62, invX: 330,
  hintBtn: [1120, 648, 66, 52], muteBtn: [1196, 648, 66, 52],
  keypadKeys: [], dialRings: [], dialTry: null, closeBtn: null,
};
const SYMBOL_GLYPH = { moon: '☾', wave: '∿', lantern: '✦', star: '★', anchor: '⚓', gull: '⌒' };

function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }

export function drawUI(c, s, muted) {
  // message + objective bar
  c.fillStyle = 'rgba(8,12,18,.88)'; rr(c, 14, 604, 1252, 40, 10); c.fill();
  c.fillStyle = PAL.cream; c.font = '20px Georgia, serif'; c.textAlign = 'left';
  c.fillText(s.message, 30, 631);
  // lock tracker, top right
  const names = [['padlock', 'PADLOCK'], ['keypad', 'KEYPAD'], ['dial', 'DIAL']];
  names.forEach(([k, label], i) => {
    const x = 900 + i * 122;
    c.fillStyle = s.locks[k] ? 'rgba(30,77,51,.92)' : 'rgba(20,26,36,.85)';
    rr(c, x, 14, 112, 42, 10); c.fill();
    c.fillStyle = s.locks[k] ? PAL.green : '#e8b0a4';
    c.font = 'bold 17px system-ui, sans-serif'; c.textAlign = 'center';
    c.fillText((s.locks[k] ? '✓ ' : '🔒 ') + label, x + 56, 41);
  });
  c.textAlign = 'left';
  drawInventory(c, s);
  drawButton(c, UI.hintBtn, 'HINT');
  drawButton(c, UI.muteBtn, muted ? 'MUTED' : 'SOUND');
  if (s.overlay) drawOverlay(c, s);
}

function drawButton(c, [x, y, w, h], label) {
  c.fillStyle = 'rgba(20,28,40,.92)'; rr(c, x, y, w, h, 10); c.fill();
  c.strokeStyle = PAL.brassDim; c.lineWidth = 2; rr(c, x, y, w, h, 10); c.stroke();
  c.fillStyle = PAL.cream; c.font = 'bold 14px system-ui, sans-serif'; c.textAlign = 'center';
  c.fillText(label, x + w / 2, y + h / 2 + 5); c.textAlign = 'left';
}

function drawInventory(c, s) {
  c.fillStyle = 'rgba(8,12,18,.88)'; rr(c, 14, UI.invY - 6, 1090, 66, 12); c.fill();
  c.fillStyle = PAL.brass; c.font = 'bold 16px system-ui, sans-serif';
  c.fillText('INVENTORY', 30, UI.invY + 24);
  c.fillStyle = 'rgba(242,231,207,.6)'; c.font = '14px system-ui, sans-serif';
  c.fillText(s.selected ? 'using: ' + ITEMS[s.selected].name + ' — click a target'
                        : 'click an item, then its target', 30, UI.invY + 46);
  for (let i = 0; i < 6; i++) {
    const x = UI.invX + i * (UI.slot + 10), y = UI.invY;
    const item = s.inventory[i];
    c.fillStyle = item && s.selected === item ? 'rgba(217,164,65,.35)' : 'rgba(255,255,255,.07)';
    rr(c, x, y, UI.slot, 54, 10); c.fill();
    c.strokeStyle = item && s.selected === item ? PAL.brass : 'rgba(255,255,255,.22)';
    c.lineWidth = 2; rr(c, x, y, UI.slot, 54, 10); c.stroke();
    if (item) {
      drawItemIcon(c, ITEMS[item], x + UI.slot / 2, y + 22);
      c.fillStyle = PAL.cream; c.font = 'bold 11px system-ui, sans-serif'; c.textAlign = 'center';
      c.fillText(ITEMS[item].name, x + UI.slot / 2, y + 48); c.textAlign = 'left';
    }
  }
}

export function drawItemIcon(c, item, x, y) {
  c.strokeStyle = item.tint; c.fillStyle = item.tint; c.lineWidth = 4;
  if (item.icon === 'key') {
    c.beginPath(); c.arc(x - 10, y, 8, 0, 7); c.stroke();
    c.beginPath(); c.moveTo(x - 3, y); c.lineTo(x + 17, y);
    c.moveTo(x + 11, y); c.lineTo(x + 11, y + 8);
    c.moveTo(x + 17, y); c.lineTo(x + 17, y + 9); c.stroke();
  } else if (item.icon === 'crank') {
    c.beginPath(); c.arc(x - 8, y, 7, 0, 7); c.stroke();
    c.beginPath(); c.moveTo(x - 8, y); c.lineTo(x + 8, y); c.lineTo(x + 8, y - 11); c.stroke();
    c.beginPath(); c.arc(x + 8, y - 13, 4, 0, 7); c.fill();
  } else if (item.icon === 'note') {
    c.fillStyle = item.tint; c.fillRect(x - 13, y - 15, 26, 30);
    c.strokeStyle = '#8a7a55'; c.lineWidth = 2;
    for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(x - 8, y - 7 + i * 8); c.lineTo(x + 8, y - 7 + i * 8); c.stroke(); }
  } else if (item.icon === 'match') {
    c.fillStyle = item.tint; c.fillRect(x - 17, y - 11, 34, 22);
    c.strokeStyle = '#e8dcc0'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(x - 8, y + 6); c.lineTo(x + 6, y - 8); c.stroke();
    c.fillStyle = '#ffd98a'; c.beginPath(); c.arc(x + 8, y - 10, 4, 0, 7); c.fill();
  }
}

function panel(c, w, h, title) {
  c.fillStyle = 'rgba(5,8,13,.62)'; c.fillRect(0, 0, W, H);
  const x = (W - w) / 2, y = (H - h) / 2 - 30;
  c.fillStyle = '#1a2432'; rr(c, x, y, w, h, 18); c.fill();
  c.strokeStyle = PAL.brass; c.lineWidth = 3; rr(c, x, y, w, h, 18); c.stroke();
  c.fillStyle = PAL.cream; c.font = 'bold 27px Georgia, serif'; c.textAlign = 'center';
  c.fillText(title, W / 2, y + 46); c.textAlign = 'left';
  UI.closeBtn = [x + w - 52, y + 14, 38, 38];
  c.fillStyle = PAL.rust; rr(c, ...UI.closeBtn, 9); c.fill();
  c.fillStyle = '#fff'; c.font = 'bold 22px system-ui, sans-serif'; c.textAlign = 'center';
  c.fillText('×', x + w - 33, y + 41); c.textAlign = 'left';
  return [x, y];
}

function drawOverlay(c, s) {
  UI.keypadKeys = []; UI.dialRings = []; UI.dialTry = null;
  if (s.overlay === 'keypad') {
    const [x, y] = panel(c, 360, 470, 'KEYPAD LOCK');
    c.fillStyle = '#0e2a33'; rr(c, x + 60, y + 66, 240, 58, 10); c.fill();
    c.fillStyle = '#7fd4c1'; c.font = 'bold 42px monospace'; c.textAlign = 'center';
    c.fillText((s.keypadEntry + '···').slice(0, 3).split('').join(' '), W / 2, y + 108);
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK'];
    keys.forEach((k, i) => {
      const kx = x + 60 + (i % 3) * 84, ky = y + 142 + Math.floor(i / 3) * 74;
      UI.keypadKeys.push({ key: k, rect: [kx, ky, 72, 62] });
      c.fillStyle = k === 'OK' ? '#1e4d33' : k === 'C' ? '#5a2e26' : '#2c3a4e';
      rr(c, kx, ky, 72, 62, 12); c.fill();
      c.fillStyle = PAL.cream; c.font = 'bold 27px system-ui, sans-serif';
      c.fillText(k, kx + 36, ky + 41);
    });
    c.fillStyle = 'rgba(242,231,207,.75)'; c.font = 'italic 17px Georgia, serif';
    c.fillText('gulls · bells · shells — counted in plain sight', W / 2, y + 452);
    c.textAlign = 'left';
  } else if (s.overlay === 'dial') {
    const [x, y] = panel(c, 560, 420, 'SYMBOL DIAL');
    c.fillStyle = 'rgba(242,231,207,.8)'; c.font = 'italic 18px Georgia, serif'; c.textAlign = 'center';
    c.fillText('Click a ring to turn it. Three notes, three symbols.', W / 2, y + 82);
    s.dialRings.forEach((ring, i) => {
      const cx = x + 115 + i * 165, cy = y + 205;
      UI.dialRings.push({ ring: i, rect: [cx - 68, cy - 68, 136, 136] });
      c.fillStyle = '#2b323a'; c.beginPath(); c.arc(cx, cy, 66, 0, 7); c.fill();
      c.strokeStyle = PAL.brass; c.lineWidth = 5; c.beginPath(); c.arc(cx, cy, 66, 0, 7); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 2;
      c.beginPath(); c.arc(cx, cy, 48, 0, 7); c.stroke();
      c.fillStyle = PAL.cream; c.font = 'bold 54px Georgia, serif';
      c.fillText(SYMBOL_GLYPH[DIAL_SYMBOLS[ring]], cx, cy + 12);
      c.font = 'bold 17px system-ui, sans-serif'; c.fillStyle = PAL.brass;
      c.fillText(DIAL_SYMBOLS[ring].toUpperCase(), cx, cy + 42);
      c.fillStyle = PAL.red; c.beginPath();
      c.moveTo(cx - 9, cy - 82); c.lineTo(cx + 9, cy - 82); c.lineTo(cx, cy - 68); c.fill();
    });
    UI.dialTry = [W / 2 - 110, y + 322, 220, 58];
    c.fillStyle = '#1e4d33'; rr(c, ...UI.dialTry, 12); c.fill();
    c.fillStyle = '#fff'; c.font = 'bold 23px system-ui, sans-serif';
    c.fillText('TRY THE DIAL', W / 2, y + 359);
    c.textAlign = 'left';
  } else if (s.overlay === 'note') {
    const [x, y] = panel(c, 520, 340, "THE KEEPER'S NOTE");
    c.fillStyle = PAL.paper; rr(c, x + 46, y + 76, 428, 200, 8); c.fill();
    c.fillStyle = '#3a2f1e'; c.font = 'italic 24px Georgia, serif'; c.textAlign = 'center';
    c.fillText('“Count what the storm cannot take:', W / 2, y + 132);
    c.fillText('gulls on the rail, bells by the door,', W / 2, y + 172);
    c.fillText('shells in their row. That is the number.”', W / 2, y + 212);
    c.font = 'italic 19px Georgia, serif';
    c.fillText('— E. Marrow, keeper, last shift', W / 2, y + 254);
    c.textAlign = 'left';
  } else if (s.overlay === 'music') {
    const [x, y] = panel(c, 560, 380, 'THE MUSIC BOX SINGS');
    c.fillStyle = '#8a5a20'; rr(c, x + 110, y + 190, 340, 110, 14); c.fill();
    c.strokeStyle = '#5e3f14'; c.lineWidth = 4; rr(c, x + 110, y + 190, 340, 110, 14); c.stroke();
    c.save(); c.translate(x + 110, y + 190); c.rotate(-0.42);
    c.fillStyle = '#a8742c'; c.fillRect(0, -92, 340, 92);
    c.fillStyle = PAL.cream; c.font = 'bold 44px Georgia, serif'; c.textAlign = 'center';
    c.fillText('☾   ∿   ✦', 170, -34); c.restore();
    c.fillStyle = PAL.cream; c.font = 'italic 21px Georgia, serif'; c.textAlign = 'center';
    c.fillText('Engraved inside the lid:  MOON → WAVE → LANTERN', W / 2, y + 338);
    c.textAlign = 'left';
  } else if (s.overlay === 'win') {
    const [x, y] = panel(c, 600, 360, '☀  YOU ESCAPED  ☀');
    const secs = Math.round((Date.now() - s.startedAt) / 1000);
    c.fillStyle = PAL.cream; c.font = '22px Georgia, serif'; c.textAlign = 'center';
    c.fillText('Chain, keypad and dial — all three gave way', W / 2, y + 118);
    c.fillText('to a room that answered itself.', W / 2, y + 152);
    c.font = 'bold 26px system-ui, sans-serif'; c.fillStyle = PAL.brass;
    c.fillText(`${Math.floor(secs / 60)}m ${String(secs % 60).padStart(2, '0')}s   ·   ${s.moves} clicks   ·   ${s.hints} hints`, W / 2, y + 212);
    c.font = '19px Georgia, serif'; c.fillStyle = 'rgba(242,231,207,.8)';
    c.fillText('Press R to keep the light one more night.', W / 2, y + 262);
    c.textAlign = 'left';
  }
}
