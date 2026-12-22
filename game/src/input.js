// input.js — mouse + keyboard. Hit-tests overlays first, then the
// inventory, then room hotspots (smallest first, so locks beat the door).
import { HOTSPOTS } from './config.js';
import { UI } from './render-ui.js';

const inRect = (x, y, [rx, ry, w, h]) => x >= rx && x <= rx + w && y >= ry && y <= ry + h;

export function hotspotAt(x, y) {
  const sorted = [...HOTSPOTS].sort((a, b) =>
    a.rect[2] * a.rect[3] - b.rect[2] * b.rect[3]);
  const hit = sorted.find(h => inRect(x, y, h.rect));
  return hit ? hit.id : null;
}

export function attachInput(canvas, s, act) {
  const pos = e => {
    const r = canvas.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width * 1280, (e.clientY - r.top) / r.height * 720];
  };
  canvas.addEventListener('mousemove', e => {
    const [x, y] = pos(e);
    act.hover(s.overlay ? null : hotspotAt(x, y));
  });
  canvas.addEventListener('click', e => {
    const [x, y] = pos(e);
    act.anyClick();
    if (s.overlay) {
      if (UI.closeBtn && inRect(x, y, UI.closeBtn)) return act.closeOverlay();
      const key = UI.keypadKeys.find(k => inRect(x, y, k.rect));
      if (key) return act.keypad(key.key);
      const ring = UI.dialRings.find(k => inRect(x, y, k.rect));
      if (ring) return act.dialRing(ring.ring);
      if (UI.dialTry && inRect(x, y, UI.dialTry)) return act.dialTry();
      return;
    }
    if (inRect(x, y, UI.hintBtn)) return act.hint();
    if (inRect(x, y, UI.muteBtn)) return act.mute();
    for (let i = 0; i < s.inventory.length; i++) {
      const rect = [UI.invX + i * (UI.slot + 10), UI.invY, UI.slot, 54];
      if (inRect(x, y, rect)) return act.selectItem(s.inventory[i]);
    }
    const id = hotspotAt(x, y);
    if (id) act.hotspot(id);
  });
  window.addEventListener('keydown', e => {
    if (s.overlay === 'keypad' && /^[0-9]$/.test(e.key)) act.keypad(e.key);
    else if (s.overlay === 'keypad' && e.key === 'Enter') act.keypad('OK');
    else if (e.key === 'Escape') act.closeOverlay();
    else if (e.key === 'h' || e.key === 'H') act.hint();
    else if (e.key === 'm' || e.key === 'M') act.mute();
    else if (e.key === 'r' || e.key === 'R') act.restart();
  });
}
