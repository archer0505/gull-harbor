// engine.js — the point-and-click engine: Mira walks to what you point at, the cursor
// names whatever answers back, the inventory strip sits along the bottom, and dialogue
// plays in the box above it. Story data lives in story.js; painting lives in art.js.

import { paintScene, drawMira, drawItemIcon } from './art.js';
import { ITEMS, defineScenes, hintFor } from './story.js';

const W = 1280, H = 800, INV_Y = 704, SLOT = 64;

export function createGame(canvas) {
  const c = canvas.getContext('2d');
  const state = {
    scene: 0,
    inv: [],
    selected: null,
    flags: {},
    dialogue: { speaker: '', text: '' },
    mira: { x: 330, tx: 330, face: 1, walking: false },
    hover: null,
    mouse: { x: 0, y: 0 },
    pending: null, // { hotspot, item } to fire when Mira arrives
    t: 0,
    frozen: false,
  };

  const facade = {
    say(who, text) { state.dialogue = { speaker: who, text }; },
    give(id) { if (!state.inv.includes(id)) state.inv.push(id); },
    take(id) { state.inv = state.inv.filter((i) => i !== id); if (state.selected === id) state.selected = null; },
    has(id) { return state.inv.includes(id); },
    setFlag(k, v) { state.flags[k] = v; },
    flag(k) { return state.flags[k]; },
    gotoScene(i) { state.scene = i; state.mira.x = state.mira.tx = 300; state.mira.walking = false; state.pending = null; },
  };
  const scenes = defineScenes(facade);

  function hotspotAt(x, y) {
    if (y > INV_Y) return null;
    for (const hs of scenes[state.scene].hotspots) {
      if (x >= hs.x && x <= hs.x + hs.w && y >= hs.y && y <= hs.y + hs.h) return hs;
    }
    return null;
  }

  function slotAt(x, y) {
    if (y < INV_Y) return -1;
    const i = Math.floor((x - 16) / (SLOT + 8));
    return i >= 0 && i < state.inv.length ? i : -1;
  }

  function arrive(hs, item) {
    if (item) {
      const done = hs.useItem && hs.useItem(item);
      if (!done) {
        facade.say('MIRA', `Hmm. The ${ITEMS[item].name.toLowerCase()} and the ${hs.label.toLowerCase()} don't belong together.`);
      }
    } else if (hs.use) {
      hs.use();
    }
    state.selected = null;
  }

  function walkTo(x, then) {
    state.mira.tx = Math.max(60, Math.min(1220, x));
    state.pending = then || null;
    state.mira.walking = true;
  }

  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    state.mouse.x = ((e.clientX - r.left) / r.width) * W;
    state.mouse.y = ((e.clientY - r.top) / r.height) * H;
    state.hover = hotspotAt(state.mouse.x, state.mouse.y);
  });

  canvas.addEventListener('click', (e) => {
    const r = canvas.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * W;
    const y = ((e.clientY - r.top) / r.height) * H;
    const slot = slotAt(x, y);
    if (slot >= 0) {
      const id = state.inv[slot];
      state.selected = state.selected === id ? null : id;
      facade.say('MIRA', state.selected ? `${ITEMS[id].name} — ${ITEMS[id].blurb}` : 'Put away.');
      return;
    }
    if (y > INV_Y) return;
    const hs = hotspotAt(x, y);
    if (hs) walkTo(hs.standX, { hs, item: state.selected });
    else walkTo(x, null);
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'h' || e.key === 'H') facade.say('HINT', hintFor(facade));
    if (e.key === 'Escape') state.selected = null;
    const n = Number(e.key);
    if (n >= 1 && n <= state.inv.length) state.selected = state.inv[n - 1];
  });

  function update(dt) {
    const m = state.mira;
    if (m.walking) {
      const d = m.tx - m.x;
      const step = 300 * dt;
      m.face = d < 0 ? -1 : 1;
      if (Math.abs(d) <= step) {
        m.x = m.tx;
        m.walking = false;
        if (state.pending) { arrive(state.pending.hs, state.pending.item); state.pending = null; }
      } else {
        m.x += Math.sign(d) * step;
      }
    }
  }

  function drawHotspots() {
    const pulse = 0.35 + Math.sin(state.t * 3) * 0.15;
    for (const hs of scenes[state.scene].hotspots) {
      const active = state.hover === hs;
      c.save();
      c.strokeStyle = active ? `rgba(255,220,140,0.95)` : `rgba(255,220,140,${pulse})`;
      c.lineWidth = active ? 4 : 2.5;
      c.setLineDash(active ? [] : [10, 8]);
      c.beginPath();
      c.roundRect(hs.x + 4, hs.y + 4, hs.w - 8, hs.h - 8, 14);
      c.stroke();
      c.setLineDash([]);
      c.fillStyle = active ? 'rgba(255,220,140,1)' : `rgba(255,220,140,${pulse + 0.2})`;
      c.beginPath(); c.arc(hs.x + hs.w / 2, hs.y + 14, active ? 6 : 4, 0, 7); c.fill();
      c.restore();
    }
  }

  function wrapText(text, maxWidth) {
    const words = text.split(' ');
    const lines = [];
    let line = '';
    for (const w of words) {
      const trial = line ? line + ' ' + w : w;
      if (c.measureText(trial).width > maxWidth && line) { lines.push(line); line = w; }
      else line = trial;
    }
    if (line) lines.push(line);
    return lines;
  }

  function drawDialogue() {
    const { speaker, text } = state.dialogue;
    if (!text) return;
    c.fillStyle = 'rgba(12,16,26,0.88)';
    c.beginPath(); c.roundRect(24, INV_Y - 116, W - 48, 108, 14); c.fill();
    c.strokeStyle = speaker === 'HINT' ? '#c9a44e' : 'rgba(200,215,240,0.5)';
    c.lineWidth = 2; c.stroke();
    c.font = 'bold 21px Georgia, serif';
    c.fillStyle = speaker === 'BRAM' ? '#e8a86a' : speaker === 'HINT' ? '#ffd98a' : '#9fc4e8';
    c.fillText(speaker, 48, INV_Y - 92);
    c.font = '22px Georgia, serif';
    c.fillStyle = '#eef2f8';
    const lines = wrapText(text, W - 140).slice(0, 3);
    lines.forEach((ln, i) => c.fillText(ln, 48, INV_Y - 64 + i * 26));
  }

  function drawInventory() {
    c.fillStyle = '#141a26';
    c.fillRect(0, INV_Y, W, H - INV_Y);
    c.fillStyle = '#c9a44e';
    c.fillRect(0, INV_Y, W, 3);
    c.font = 'bold 17px Georgia, serif';
    c.fillStyle = '#c9c2b0';
    c.fillText('INVENTORY', 16, INV_Y + 24);
    state.inv.forEach((id, i) => {
      const x = 16 + i * (SLOT + 8), y = INV_Y + 32;
      c.fillStyle = state.selected === id ? '#3d3320' : '#232c3e';
      c.beginPath(); c.roundRect(x, y, SLOT, SLOT - 8); c.fill();
      c.strokeStyle = state.selected === id ? '#ffd98a' : '#4a5872';
      c.lineWidth = state.selected === id ? 3 : 2; c.stroke();
      drawItemIcon(c, id, x + SLOT / 2, y + (SLOT - 8) / 2, 44);
      c.font = '13px Georgia, serif';
      c.fillStyle = '#aab4c8';
      c.fillText(String(i + 1), x + 6, y + 16);
    });
    if (state.selected) {
      c.font = 'italic 19px Georgia, serif';
      c.fillStyle = '#ffd98a';
      c.fillText(`Using: ${ITEMS[state.selected].name} — now click where it belongs`, 16 + state.inv.length * (SLOT + 8) + 16, INV_Y + 66);
    } else {
      c.font = 'italic 17px Georgia, serif';
      c.fillStyle = '#7d8aa4';
      c.fillText('Click a thing to walk to it · H for a hint · click an item, then where it belongs', 16 + state.inv.length * (SLOT + 8) + 16, INV_Y + 66);
    }
  }

  function drawCursorLabel() {
    let label = '';
    if (state.hover) {
      label = state.selected
        ? `Use ${ITEMS[state.selected].name} on ${state.hover.label}`
        : state.hover.label;
    } else if (state.selected) {
      label = `Use ${ITEMS[state.selected].name}…`;
    }
    if (!label) return;
    c.font = 'bold 20px Georgia, serif';
    const w = c.measureText(label).width + 24;
    let x = state.mouse.x + 18, y = state.mouse.y - 34;
    if (x + w > W - 8) x = state.mouse.x - w - 14;
    if (y < 8) y = state.mouse.y + 24;
    c.fillStyle = 'rgba(12,16,26,0.9)';
    c.beginPath(); c.roundRect(x, y, w, 34, 9); c.fill();
    c.strokeStyle = '#c9a44e'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#ffe9b8';
    c.fillText(label, x + 12, y + 24);
  }

  function drawTitle() {
    c.font = 'bold 20px Georgia, serif';
    c.fillStyle = 'rgba(238,242,248,0.92)';
    c.fillText(`The Last Light of Gull Harbor — ${scenes[state.scene].name}`, 24, 36);
  }

  function frame(ts) {
    requestAnimationFrame(frame);
    const now = ts / 1000;
    const dt = Math.min(0.05, now - (frame._last || now));
    frame._last = now;
    if (!state.frozen) { state.t += dt; update(dt); }
    paintScene(c, state.scene, state.flags, state.t);
    drawHotspots();
    drawMira(c, state.mira.x, scenes[state.scene].groundY, state.mira.face, state.mira.walking, state.t);
    drawDialogue();
    drawInventory();
    drawCursorLabel();
    drawTitle();
  }

  // Shot presets for screenshots (?shot=start|play|end): real game states, frozen mid-scene.
  function applyShot(kind) {
    state.frozen = true;
    if (kind === 'start') {
      state.scene = 0;
      state.inv = ['matches', 'oilcan_empty'];
      state.flags = { bramTalked: true, crateOpened: true, canTaken: true };
      state.mira.x = state.mira.tx = 470;
      state.dialogue = { speaker: 'BRAM', text: 'Beacon\'s gone dark and the fleet\'s out in this storm. Spare gear\'s in my workshop drawer — key under the mat, as always.' };
      state.hover = scenes[0].hotspots.find((h) => h.id === 'bram');
      state.mouse = { x: 812, y: 448 };
    } else if (kind === 'play') {
      state.scene = 1;
      state.inv = ['matches', 'oilcan_full', 'gear'];
      state.flags = { bramTalked: true, crateOpened: true, canTaken: true, keyTaken: true, gearTaken: true };
      state.mira.x = state.mira.tx = 620;
      state.dialogue = { speaker: 'MIRA', text: 'Gear, oil, matches. Now the lamp room — before the fishing boats reach the rocks.' };
      state.hover = scenes[1].hotspots.find((h) => h.id === 'drawer');
      state.mouse = { x: 640, y: 510 };
    } else if (kind === 'end') {
      state.scene = 2;
      state.inv = ['matches', 'cloth'];
      state.flags = { bramTalked: true, gearTaken: true, gearFixed: true, oiled: true, lit: true, clothTaken: true };
      state.mira.x = state.mira.tx = 900;
      state.dialogue = { speaker: 'MIRA', text: 'There. The Last Light of Gull Harbor burns again — and every boat on the water just saw it.' };
      state.hover = scenes[2].hotspots.find((h) => h.id === 'lamp');
      state.mouse = { x: 640, y: 380 };
    }
  }

  facade.say('MIRA', 'The beacon is dark and the storm is coming. I have to relight it — tonight.');
  requestAnimationFrame(frame);
  return { state, facade, applyShot };
}
