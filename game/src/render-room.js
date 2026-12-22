// render-room.js — draws the keeper's room: one frame, every clue in it.
// The counts the keypad wants are painted where they live: four gulls on
// the rail, three signal bells, five starfish shells on the shelf.
import { W, H, PAL } from './config.js';

function rr(c, x, y, w, h, r) {
  c.beginPath(); c.roundRect(x, y, w, h, r);
}
function box(c, x, y, w, h, fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
function circ(c, x, y, r, fill) { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }

export function drawRoom(c, s, t, hoverId) {
  // wall + floor
  const wall = c.createLinearGradient(0, 0, 0, 580);
  wall.addColorStop(0, PAL.wall); wall.addColorStop(1, PAL.wallDark);
  box(c, 0, 0, W, 580, wall);
  for (let x = 0; x < W; x += 106) box(c, x, 0, 3, 580, 'rgba(0,0,0,.18)');
  box(c, 0, 560, W, 22, PAL.woodDark);
  const floor = c.createLinearGradient(0, 580, 0, H);
  floor.addColorStop(0, '#5a3d24'); floor.addColorStop(1, '#3c2817');
  box(c, 0, 580, W, H - 580, floor);
  for (let i = 0; i < 9; i++) box(c, 0, 592 + i * 16, W, 2, 'rgba(0,0,0,.25)');
  // title plate
  c.fillStyle = 'rgba(10,14,20,.55)'; rr(c, 18, 14, 545, 44, 10); c.fill();
  c.fillStyle = PAL.cream; c.font = 'bold 25px Georgia, serif'; c.textAlign = 'left';
  c.fillText("THE LANTERN KEEPER'S LAST SHIFT", 34, 44);

  drawWindow(c, t);
  drawShelf(c);
  drawPainting(c, s);
  drawLantern(c, s, t);
  drawCoat(c, s);
  drawBells(c);
  drawStove(c);
  drawDesk(c, s);
  drawRug(c, s);
  drawDoor(c, s, t);

  if (s.lanternLit) { // warm pool of lantern light
    const g = c.createRadialGradient(865, 165, 30, 865, 165, 560);
    g.addColorStop(0, 'rgba(255,190,90,.30)'); g.addColorStop(1, 'rgba(255,190,90,0)');
    box(c, 0, 0, W, H, g);
  } else {
    box(c, 0, 0, W, H, 'rgba(6,10,18,.28)');
  }
  if (hoverId) drawHover(c, hoverId);
}

import { HOTSPOTS } from './config.js';
function drawHover(c, id) {
  const h = HOTSPOTS.find(x => x.id === id); if (!h) return;
  const [x, y, w, hh] = h.rect;
  c.strokeStyle = 'rgba(255,214,120,.9)'; c.lineWidth = 3; rr(c, x, y, w, hh, 10); c.stroke();
  c.font = 'bold 19px system-ui, sans-serif';
  const tw = c.measureText(h.label).width + 24;
  const lx = Math.min(Math.max(x, 10), W - tw - 10), ly = Math.max(y - 40, 66);
  c.fillStyle = 'rgba(10,14,20,.88)'; rr(c, lx, ly, tw, 32, 8); c.fill();
  c.fillStyle = PAL.cream; c.textAlign = 'left'; c.fillText(h.label, lx + 12, ly + 22);
}

function drawWindow(c, t) {
  // porthole: storm sea, rain streaks, FOUR gulls on the rail
  circ(c, 185, 215, 128, PAL.brassDim); circ(c, 185, 215, 116, PAL.night);
  c.save(); c.beginPath(); c.arc(185, 215, 116, 0, 7); c.clip();
  const sea = c.createLinearGradient(0, 120, 0, 340);
  sea.addColorStop(0, '#274b63'); sea.addColorStop(1, PAL.sea);
  box(c, 60, 95, 260, 250, sea);
  circ(c, 255, 140, 26, '#dfe7ea'); // moon behind cloud
  c.strokeStyle = 'rgba(220,240,255,.75)'; c.lineWidth = 3;
  for (let i = 0; i < 5; i++) { // wave crests
    c.beginPath();
    for (let x = 60; x <= 320; x += 8)
      c.lineTo(x, 262 + i * 16 + Math.sin(x / 26 + t / 380 + i) * 5);
    c.stroke();
  }
  box(c, 60, 238, 260, 8, '#20303e'); // the rail
  for (let i = 0; i < 4; i++) drawGull(c, 105 + i * 52, 228 - (i % 2) * 4, i === 2);
  c.strokeStyle = 'rgba(190,220,245,.5)'; c.lineWidth = 2;
  for (let i = 0; i < 42; i++) { // rain, deterministic streaks
    const x = 70 + ((i * 67) % 240), y = 100 + ((i * 91 + t / 6) % 230);
    c.beginPath(); c.moveTo(x, y); c.lineTo(x - 5, y + 16); c.stroke();
  }
  c.restore();
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; circ(c, 185 + Math.cos(a) * 122, 215 + Math.sin(a) * 122, 5, PAL.brass); }
}
function drawGull(c, x, y, headDown) {
  c.fillStyle = '#e9eef0';
  c.beginPath(); c.ellipse(x, y, 17, 10, -0.15, 0, 7); c.fill();
  circ(c, x + 15, y - (headDown ? 2 : 9), 7, '#f4f7f8');
  c.fillStyle = '#e0a83c';
  c.beginPath(); c.moveTo(x + 21, y - (headDown ? 2 : 9)); c.lineTo(x + 31, y - (headDown ? 0 : 7)); c.lineTo(x + 21, y - (headDown ? -3 : 5)); c.fill();
  c.strokeStyle = '#9fb2ba'; c.lineWidth = 3;
  c.beginPath(); c.arc(x - 2, y - 3, 11, 3.4, 5.6); c.stroke();
  circ(c, x + 17, y - (headDown ? 4 : 11), 1.8, PAL.ink);
}

function drawShelf(c) {
  box(c, 330, 205, 212, 12, PAL.wood); box(c, 330, 318, 212, 12, PAL.wood);
  const bookCols = ['#7a3b2e', '#2f5d5a', '#54406e', '#8a6238', '#33506e', '#6e2f3f'];
  bookCols.forEach((col, i) => {
    const hgt = 62 + (i * 13) % 22;
    box(c, 342 + i * 26, 205 - hgt, 21, hgt, col);
    box(c, 342 + i * 26, 205 - hgt + 8, 21, 4, PAL.brass);
  });
  circ(c, 522, 186, 15, '#c8d4d8'); box(c, 510, 172, 24, 8, '#aebec4'); // mug
  // FIVE starfish shells in a row on the lower shelf
  for (let i = 0; i < 5; i++) drawShell(c, 360 + i * 42, 292);
  c.fillStyle = PAL.paper; c.font = 'italic 15px Georgia, serif'; c.textAlign = 'left';
  c.fillText('tide tables', 340, 352);
}
function drawShell(c, x, y) {
  c.fillStyle = '#e5a06a'; c.strokeStyle = '#b96f3e'; c.lineWidth = 2;
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = i / 10 * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 8 : 19;
    const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath(); c.fill(); c.stroke();
  circ(c, x, y, 3.5, '#b96f3e');
}

function drawPainting(c, s) {
  if (s.paintingMoved) {
    box(c, 585, 115, 170, 130, '#39465a');
    c.fillStyle = 'rgba(242,231,207,.5)'; c.font = 'italic 16px Georgia, serif';
    c.fillText('(the painting leans', 600, 175); c.fillText('against the wall)', 600, 198);
    c.save(); c.translate(600, 300); c.rotate(-0.1);
    box(c, 0, 0, 150, 105, PAL.woodDark); box(c, 9, 9, 132, 87, PAL.night);
    c.restore();
    return;
  }
  box(c, 575, 105, 190, 150, PAL.woodDark);
  box(c, 586, 116, 168, 128, '#1b3350');
  // painted lighthouse + beam
  c.fillStyle = 'rgba(255,220,140,.5)';
  c.beginPath(); c.moveTo(668, 150); c.lineTo(748, 128); c.lineTo(748, 168); c.closePath(); c.fill();
  box(c, 656, 148, 24, 82, '#d8d2c4'); box(c, 656, 168, 24, 14, PAL.rust); box(c, 656, 198, 24, 14, PAL.rust);
  circ(c, 668, 146, 9, '#ffd98a');
  c.strokeStyle = 'rgba(220,240,255,.8)'; c.lineWidth = 3;
  c.beginPath(); for (let x = 586; x <= 754; x += 8) c.lineTo(x, 232 + Math.sin(x / 18) * 4); c.stroke();
  if (s.lanternLit) { // the glint behind the frame
    circ(c, 758, 128, 7, 'rgba(255,214,120,.95)');
    c.strokeStyle = 'rgba(255,214,120,.8)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(744, 128); c.lineTo(772, 128); c.moveTo(758, 114); c.lineTo(758, 142); c.stroke();
  }
}

function drawLantern(c, s, t) {
  const sway = Math.sin(t / 900) * 5, x = 865 + sway;
  c.strokeStyle = '#141a22'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(865, 0); c.lineTo(x, 92); c.stroke();
  box(c, x - 30, 92, 60, 12, PAL.ink);
  const flick = s.lanternLit ? 0.9 + Math.sin(t / 90) * 0.1 : 0;
  if (s.lanternLit) circ(c, x, 150, 52, 'rgba(255,190,90,.35)');
  c.fillStyle = s.lanternLit ? `rgba(255,205,110,${flick})` : 'rgba(120,140,155,.5)';
  rr(c, x - 26, 104, 52, 78, 14); c.fill();
  c.strokeStyle = PAL.ink; c.lineWidth = 4; rr(c, x - 26, 104, 52, 78, 14); c.stroke();
  if (s.lanternLit) { circ(c, x, 148, 13, '#fff3cf'); }
  box(c, x - 32, 182, 64, 12, PAL.ink);
}

function drawCoat(c, s) {
  circ(c, 955, 158, 7, PAL.brass);
  c.fillStyle = '#3d4f42';
  c.beginPath();
  c.moveTo(932, 166); c.lineTo(978, 166); c.lineTo(992, 300); c.lineTo(986, 386);
  c.lineTo(924, 386); c.lineTo(918, 300); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 3; c.stroke();
  box(c, 934, 300, 42, 34, s.coatSearched ? '#2f3f34' : '#465c4c'); // pocket
  c.strokeStyle = PAL.brassDim; c.strokeRect(934, 300, 42, 34);
  c.fillStyle = PAL.cream; c.font = '15px Georgia, serif';
  if (!s.coatSearched) c.fillText('?', 950, 292);
}

function drawBells(c) {
  box(c, 966, 100, 76, 10, PAL.woodDark);
  for (let i = 0; i < 3; i++) { // THREE signal bells
    const x = 982 + i * 24;
    c.strokeStyle = '#141a22'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(x, 110); c.lineTo(x, 128); c.stroke();
    const g = c.createLinearGradient(x - 13, 128, x + 13, 168);
    g.addColorStop(0, '#f0c56a'); g.addColorStop(1, PAL.brassDim);
    c.fillStyle = g;
    c.beginPath(); c.moveTo(x - 13, 164); c.quadraticCurveTo(x - 12, 130, x, 128);
    c.quadraticCurveTo(x + 12, 130, x + 13, 164); c.closePath(); c.fill();
    circ(c, x, 170, 5, PAL.woodDark);
  }
}

function drawStove(c) {
  box(c, 128, 300, 26, 130, '#22282f'); // pipe
  c.fillStyle = '#2b323a'; rr(c, 105, 425, 140, 150, 16); c.fill();
  c.strokeStyle = '#161b21'; c.lineWidth = 4; rr(c, 105, 425, 140, 150, 16); c.stroke();
  circ(c, 175, 492, 38, '#1a1f26'); circ(c, 175, 492, 30, '#232a33');
  box(c, 95, 572, 160, 12, PAL.ink);
  c.fillStyle = 'rgba(242,231,207,.65)'; c.font = 'italic 15px Georgia, serif';
  c.fillText('cold stove', 128, 605);
}

function drawDesk(c, s) {
  box(c, 300, 400, 330, 20, PAL.woodLight);
  box(c, 312, 420, 306, 130, PAL.wood);
  box(c, 330, 440, 180, 82, s.drawerOpen ? '#2c1e12' : PAL.woodDark); // drawer
  c.strokeStyle = PAL.brassDim; c.lineWidth = 3; c.strokeRect(330, 440, 180, 82);
  if (s.drawerOpen) {
    box(c, 330, 505, 215, 26, PAL.woodLight); // drawer pulled out
    box(c, 345, 512, 90, 12, PAL.paper);
  } else {
    circ(c, 420, 481, 10, PAL.brass); circ(c, 420, 481, 4, PAL.ink); // keyhole plate
  }
  box(c, 535, 440, 70, 82, PAL.woodDark);
  circ(c, 570, 481, 7, PAL.brass);
  // papers + ink on top
  c.save(); c.translate(350, 372); c.rotate(-0.06); box(c, 0, 0, 95, 30, PAL.paper); c.restore();
  circ(c, 470, 388, 11, '#1c2733');
  // music box
  const mx = 520, my = 348;
  c.fillStyle = s.musicPlayed ? '#8a5a20' : PAL.brassDim; rr(c, mx, my, 105, 54, 8); c.fill();
  c.strokeStyle = '#5e3f14'; c.lineWidth = 3; rr(c, mx, my, 105, 54, 8); c.stroke();
  if (s.musicPlayed) { // lid open, three symbols engraved
    c.save(); c.translate(mx, my); c.rotate(-0.5);
    box(c, 0, -46, 105, 46, '#a8742c');
    c.fillStyle = PAL.cream; c.font = 'bold 22px Georgia, serif'; c.textAlign = 'center';
    c.fillText('☾  ∿  ✦', 52, -16); c.restore(); c.textAlign = 'left';
  } else {
    circ(c, mx + 52, my + 27, 13, '#5e3f14');
    c.fillStyle = PAL.cream; c.font = '18px Georgia, serif'; c.textAlign = 'center';
    c.fillText('♪', mx + 52, my + 34); c.textAlign = 'left';
  }
  circ(c, mx + 105, my + 30, 7, '#5e3f14'); // crank socket
}

function drawRug(c, s) {
  if (s.rugMoved) {
    c.fillStyle = 'rgba(232,220,192,.16)'; rr(c, 470, 580, 340, 24, 8); c.fill();
    c.save(); c.translate(770, 578); c.rotate(0.05);
    box(c, 0, 0, 180, 24, '#6e3346'); box(c, 8, 5, 164, 14, '#8a4258'); c.restore();
  } else {
    box(c, 430, 578, 420, 26, '#6e3346');
    box(c, 444, 583, 392, 16, '#8a4258');
    c.strokeStyle = PAL.brass; c.lineWidth = 2; c.strokeRect(458, 585, 364, 12);
    c.fillStyle = PAL.cream; c.font = '13px Georgia, serif'; c.textAlign = 'center';
    c.fillText('✦ ✦ ✦', 640, 596); c.textAlign = 'left';
  }
}

function drawDoor(c, s, t) {
  const open = s.escaped;
  box(c, 1038, 142, 220, 446, PAL.woodDark); // frame
  if (open) {
    const dawn = c.createLinearGradient(0, 150, 0, 580);
    dawn.addColorStop(0, '#f7c873'); dawn.addColorStop(0.6, '#e88f5a'); dawn.addColorStop(1, '#7fb0b5');
    box(c, 1052, 156, 192, 418, dawn);
    circ(c, 1148, 300, 42, '#fff0c0');
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 4;
    c.beginPath(); for (let x = 1052; x <= 1244; x += 8) c.lineTo(x, 470 + Math.sin(x / 22 + t / 500) * 6); c.stroke();
    c.save(); c.translate(1052, 156); c.transform(0.34, 0.06, 0, 1, 0, 0);
    box(c, 0, 0, 192, 418, '#54381f'); c.restore();
  } else {
    box(c, 1052, 156, 192, 418, '#54381f');
    for (let i = 0; i < 4; i++) box(c, 1052 + i * 48, 156, 3, 418, 'rgba(0,0,0,.35)');
    box(c, 1052, 210, 192, 26, '#3f2a16'); box(c, 1052, 500, 192, 26, '#3f2a16');
    circ(c, 1218, 380, 13, PAL.brass); // knob
  }
  drawLocks(c, s);
}

function lockBadge(c, x, y, done, label) {
  circ(c, x, y, 17, done ? PAL.green : PAL.red);
  c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 3;
  c.beginPath(); c.arc(x, y, 17, 0, 7); c.stroke();
  c.fillStyle = '#fff'; c.font = 'bold 19px system-ui, sans-serif'; c.textAlign = 'center';
  c.fillText(done ? '✓' : '🔒', x, y + 7); c.textAlign = 'left';
  c.fillStyle = 'rgba(10,14,20,.8)'; rr(c, x - 42, y + 22, 84, 24, 7); c.fill();
  c.fillStyle = PAL.cream; c.font = 'bold 14px system-ui, sans-serif'; c.textAlign = 'center';
  c.fillText(label, x, y + 39); c.textAlign = 'left';
}

function drawLocks(c, s) {
  // keypad panel left of the door
  c.fillStyle = '#1c2733'; rr(c, 985, 300, 55, 95, 9); c.fill();
  c.strokeStyle = PAL.brassDim; c.lineWidth = 3; rr(c, 985, 300, 55, 95, 9); c.stroke();
  box(c, 993, 310, 39, 20, s.locks.keypad ? '#1e4d33' : '#0e2a33');
  c.fillStyle = s.locks.keypad ? PAL.green : '#7fd4c1';
  c.font = 'bold 16px monospace'; c.textAlign = 'center';
  c.fillText(s.locks.keypad ? '435' : '···', 1012, 326); c.textAlign = 'left';
  for (let r = 0; r < 3; r++) for (let col = 0; col < 3; col++)
    circ(c, 1000 + col * 13, 346 + r * 15, 4.5, '#43536a');
  lockBadge(c, 1012, 262, s.locks.keypad, 'KEYPAD');
  // dial wheel on the door
  circ(c, 1152, 348, 47, '#2b323a'); circ(c, 1152, 348, 38, PAL.brassDim);
  circ(c, 1152, 348, 27, '#2b323a');
  c.fillStyle = PAL.cream; c.font = 'bold 21px Georgia, serif'; c.textAlign = 'center';
  c.fillText(s.locks.dial ? '☾∿✦' : '? ? ?', 1152, 356); c.textAlign = 'left';
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2;
    circ(c, 1152 + Math.cos(a) * 42, 348 + Math.sin(a) * 42, 4, PAL.ink);
  }
  lockBadge(c, 1152, 262, s.locks.dial, 'DIAL');
  // chain + padlock
  c.strokeStyle = '#39434e'; c.lineWidth = 9;
  c.beginPath();
  if (s.locks.padlock) { c.moveTo(1052, 440); c.quadraticCurveTo(1090, 520, 1058, 560); }
  else { c.moveTo(1052, 432); c.lineTo(1244, 462); }
  c.stroke();
  c.strokeStyle = 'rgba(200,215,225,.5)'; c.lineWidth = 2; c.stroke();
  if (!s.locks.padlock) { c.strokeStyle = '#8b98a3'; c.lineWidth = 3;
    for (let i = 0; i < 9; i++) { const lx = 1062 + i * 21, ly = 434 + i * 3.4;
      c.beginPath(); c.ellipse(lx, ly, 10, 6, 0.35, 0, 7); c.stroke(); } }
  const px = s.locks.padlock ? 1062 : 1083, py = s.locks.padlock ? 545 : 448;
  c.fillStyle = s.locks.padlock ? '#7d8a94' : PAL.brass; rr(c, px - 24, py - 6, 48, 44, 9); c.fill();
  c.strokeStyle = '#39434e'; c.lineWidth = 7;
  c.beginPath(); c.arc(px, py - 8, 17, Math.PI, s.locks.padlock ? Math.PI * 1.55 : 0); c.stroke();
  circ(c, px, py + 14, 7, PAL.ink);
  lockBadge(c, 1083, 398, s.locks.padlock, 'PADLOCK');
}
