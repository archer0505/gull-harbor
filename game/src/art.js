// art.js — all of the game's painting: three scenes drawn in canvas, the two characters,
// and the little icons the inventory strip shows. No images are loaded; every brushstroke
// is code, so the whole game ships as plain files and plays offline.

function grad(c, x0, y0, x1, y1, stops) {
  const gr = c.createLinearGradient(x0, y0, x1, y1);
  for (const [o, col] of stops) gr.addColorStop(o, col);
  return gr;
}

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function gull(c, x, y, s, t) {
  const flap = Math.sin(t * 3 + x) * 4;
  c.strokeStyle = 'rgba(230,238,248,0.85)';
  c.lineWidth = 2.4;
  c.beginPath();
  c.moveTo(x - s, y + flap);
  c.quadraticCurveTo(x - s / 2, y - s * 0.5 - flap, x, y);
  c.quadraticCurveTo(x + s / 2, y - s * 0.5 - flap, x + s, y + flap);
  c.stroke();
}

function tower(c, lit, t) {
  // The beacon tower, right side of the quay: stone shaft, gallery, lamp room.
  c.fillStyle = grad(c, 980, 100, 1190, 640, [[0, '#7d7468'], [1, '#4c463f']]);
  c.fillRect(1005, 300, 160, 340);
  c.fillStyle = 'rgba(0,0,0,0.18)';
  for (let y = 330; y < 630; y += 34) c.fillRect(1005, y, 160, 3);
  c.fillStyle = '#5d564c';
  c.fillRect(985, 270, 200, 34);
  // lamp room glass
  c.fillStyle = lit ? '#ffe9a8' : '#22262e';
  c.fillRect(1015, 170, 140, 100);
  c.strokeStyle = '#2e2a24';
  c.lineWidth = 6;
  c.strokeRect(1015, 170, 140, 100);
  c.beginPath(); c.moveTo(1085, 170); c.lineTo(1085, 270); c.stroke();
  // dome cap
  c.fillStyle = '#33302a';
  c.beginPath(); c.arc(1085, 172, 86, Math.PI, 0); c.fill();
  c.fillRect(1078, 84, 14, 26);
  // door at the base
  c.fillStyle = '#3a3428';
  rr(c, 1040, 500, 90, 140, 40); c.fill();
  c.fillStyle = '#c9a44e';
  c.beginPath(); c.arc(1112, 575, 6, 0, 7); c.fill();
  if (lit) {
    const a = t * 0.35;
    const bx = 1085 + Math.cos(a) * 900, by = 220 + Math.sin(a) * 300;
    const lg = c.createRadialGradient(bx, by, 0, bx, by, 500);
    lg.addColorStop(0, 'rgba(255,230,160,0.5)');
    lg.addColorStop(1, 'rgba(255,230,160,0)');
    c.fillStyle = lg;
    c.beginPath();
    c.moveTo(1085, 220); c.lineTo(bx - 60, by - 70); c.lineTo(bx + 60, by + 70); c.closePath(); c.fill();
  }
}

function paintHarbor(c, flags, t) {
  c.fillStyle = grad(c, 0, 0, 0, 560, [[0, '#1c2340'], [0.55, '#4a3a5e'], [0.8, '#c96f4a'], [1, '#e89a5a']]);
  c.fillRect(0, 0, 1280, 560);
  // storm clouds rolling in
  c.fillStyle = 'rgba(28,30,48,0.75)';
  for (const [x, y, w] of [[120, 70, 340], [480, 46, 420], [900, 84, 360], [300, 120, 300]]) {
    c.beginPath(); c.ellipse(x, y, w / 2, 42, 0, 0, 7); c.fill();
    c.beginPath(); c.ellipse(x + w * 0.3, y + 22, w / 3, 34, 0, 0, 7); c.fill();
  }
  c.fillStyle = 'rgba(240,220,190,0.9)';
  c.beginPath(); c.arc(880, 110, 30, 0, 7); c.fill();
  gull(c, 300 + Math.sin(t * 0.4) * 30, 180, 16, t);
  gull(c, 640 + Math.cos(t * 0.3) * 40, 150, 12, t + 2);
  gull(c, 520, 230, 10, t + 4);
  // the sea
  c.fillStyle = grad(c, 0, 380, 0, 560, [[0, '#5a4a6e'], [0.4, '#3c4a6e'], [1, '#2c3a5c']]);
  c.fillRect(0, 380, 1280, 180);
  c.strokeStyle = 'rgba(232,154,90,0.55)';
  c.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const y = 400 + i * 6, x = ((i * 173) % 1200) + Math.sin(t * 2 + i) * 14;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + 26 + (i % 5) * 8, y); c.stroke();
  }
  // a fishing boat riding at anchor, centre-left
  c.fillStyle = '#4a3626';
  c.beginPath(); c.moveTo(430, 470); c.lineTo(720, 470); c.lineTo(685, 512); c.lineTo(465, 512); c.closePath(); c.fill();
  c.fillStyle = '#6e5138'; c.fillRect(430, 462, 290, 12);
  c.strokeStyle = '#2c2016'; c.lineWidth = 7;
  c.beginPath(); c.moveTo(575, 462); c.lineTo(575, 330); c.stroke();
  c.fillStyle = 'rgba(226,214,190,0.9)';
  c.beginPath(); c.moveTo(575, 336); c.lineTo(650, 452); c.lineTo(575, 452); c.closePath(); c.fill();
  // the quay
  c.fillStyle = grad(c, 0, 540, 0, 720, [[0, '#6b6257'], [1, '#453e35']]);
  c.fillRect(0, 540, 1280, 180);
  c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 3;
  for (let x = 40; x < 1280; x += 130) { c.beginPath(); c.moveTo(x, 545); c.lineTo(x - 30, 715); c.stroke(); }
  c.fillStyle = '#3d3830'; c.fillRect(0, 540, 1280, 12);
  // workshop building, left
  c.fillStyle = grad(c, 0, 300, 0, 640, [[0, '#8a6a4a'], [1, '#5e4630']]);
  c.fillRect(70, 330, 340, 310);
  c.fillStyle = '#43301e';
  c.beginPath(); c.moveTo(50, 332); c.lineTo(240, 250); c.lineTo(430, 332); c.closePath(); c.fill();
  c.fillStyle = '#2e2418'; rr(c, 190, 470, 105, 170, 6); c.fill(); // door
  c.fillStyle = '#ffd98a'; c.fillRect(330, 400, 52, 62); // lit window
  c.strokeStyle = '#2e2418'; c.lineWidth = 5; c.strokeRect(330, 400, 52, 62);
  c.fillStyle = '#7a5c3e'; rr(c, 215, 606, 150, 30, 8); c.fill(); // the mat
  c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(215, 628, 150, 8);
  // supply crate
  c.fillStyle = '#7c5c38'; rr(c, 400, 500, 170, 120, 6); c.fill();
  c.strokeStyle = '#4c3820'; c.lineWidth = 5; c.strokeRect(400, 500, 170, 120);
  c.beginPath(); c.moveTo(400, 560); c.lineTo(570, 560); c.stroke();
  c.beginPath(); c.moveTo(470, 500); c.lineTo(500, 620); c.stroke();
  // bench with coiled nets (the oil can lives here in story.js)
  c.fillStyle = '#5e4630'; c.fillRect(590, 540, 180, 18);
  c.fillRect(610, 558, 16, 60); c.fillRect(734, 558, 16, 60);
  c.strokeStyle = '#9a8a68'; c.lineWidth = 6;
  c.beginPath(); c.ellipse(660, 528, 46, 16, 0, 0, 7); c.stroke();
  c.beginPath(); c.ellipse(660, 528, 30, 10, 0, 0, 7); c.stroke();
  tower(c, flags.lit, t);
}

function paintWorkshop(c, flags, t) {
  c.fillStyle = grad(c, 0, 0, 0, 720, [[0, '#4a3826'], [1, '#2c2014']]);
  c.fillRect(0, 0, 1280, 720);
  c.strokeStyle = 'rgba(0,0,0,0.3)'; c.lineWidth = 3;
  for (let x = 60; x < 1280; x += 110) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 600); c.stroke(); }
  c.fillStyle = '#3a2c1c'; c.fillRect(0, 600, 1280, 120);
  c.fillStyle = '#54402a';
  for (let x = 20; x < 1280; x += 90) c.fillRect(x, 612, 70, 10);
  // hanging lamp glow
  const lg = c.createRadialGradient(640, 150, 10, 640, 150, 520);
  lg.addColorStop(0, 'rgba(255,205,120,0.4)');
  lg.addColorStop(1, 'rgba(255,205,120,0)');
  c.fillStyle = lg; c.fillRect(80, 0, 1120, 640);
  c.strokeStyle = '#1c1408'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(640, 0); c.lineTo(640, 96); c.stroke();
  c.fillStyle = '#ffd98a'; c.beginPath(); c.arc(640, 118, 16, 0, 7); c.fill();
  c.fillStyle = '#2e2416'; c.beginPath(); c.moveTo(612, 108); c.lineTo(668, 108); c.lineTo(656, 84); c.lineTo(624, 84); c.closePath(); c.fill();
  // door to the quay, left
  c.fillStyle = '#3a2a18'; rr(c, 70, 320, 110, 280, 6); c.fill();
  c.fillStyle = '#c9a44e'; c.beginPath(); c.arc(160, 465, 6, 0, 7); c.fill();
  // oil barrel
  c.fillStyle = grad(c, 190, 410, 340, 410, [[0, '#6e4a2a'], [0.5, '#8a6138'], [1, '#5e3e22']]);
  rr(c, 200, 420, 130, 185, 10); c.fill();
  c.strokeStyle = '#2c1e10'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(200, 470); c.lineTo(330, 470); c.stroke();
  c.beginPath(); c.moveTo(200, 550); c.lineTo(330, 550); c.stroke();
  c.fillStyle = '#3a2a16'; c.beginPath(); c.ellipse(265, 422, 65, 12, 0, 0, 7); c.fill();
  // Bram's drawer cabinet
  c.fillStyle = grad(c, 510, 420, 750, 420, [[0, '#7a5636'], [1, '#5a3e26']]);
  rr(c, 520, 430, 230, 175, 8); c.fill();
  c.strokeStyle = '#38260f'; c.lineWidth = 5; c.strokeRect(520, 430, 230, 175);
  c.beginPath(); c.moveTo(520, 518); c.lineTo(750, 518); c.stroke();
  c.fillStyle = '#c9a44e';
  c.beginPath(); c.arc(635, 474, 8, 0, 7); c.fill();
  c.fillRect(631, 474, 8, 18);
  c.fillStyle = '#a8843c'; c.beginPath(); c.arc(635, 562, 8, 0, 7); c.fill();
  c.fillStyle = '#6e4c2c'; c.fillRect(540, 405, 190, 26); // cabinet top clutter shelf
  c.fillStyle = '#8a6a44'; c.fillRect(560, 378, 30, 28); c.fillRect(600, 370, 24, 36);
  // workbench with tools laid out by size
  c.fillStyle = '#6e4c2c'; c.fillRect(815, 520, 265, 22);
  c.fillRect(835, 542, 18, 62); c.fillRect(1042, 542, 18, 62);
  c.fillStyle = '#54402a'; c.fillRect(815, 585, 265, 14);
  c.strokeStyle = '#c8b088'; c.lineWidth = 5;
  for (let i = 0; i < 4; i++) {
    const x = 850 + i * 52;
    c.beginPath(); c.moveTo(x, 505); c.lineTo(x + 14, 478); c.stroke();
  }
  c.fillStyle = '#7d7468'; c.fillRect(1020, 486, 44, 34);
  // shelf of jars
  c.fillStyle = '#4a3822'; c.fillRect(430, 330, 240, 14);
  for (let i = 0; i < 5; i++) {
    c.fillStyle = ['#7a9a8a', '#a8843c', '#6e7a9a', '#9a6a5a', '#5a7a6e'][i];
    c.fillRect(452 + i * 46, 292, 28, 38);
  }
}

function paintLampRoom(c, flags, t) {
  c.fillStyle = grad(c, 0, 0, 0, 720, [[0, '#232838'], [1, '#141926']]);
  c.fillRect(0, 0, 1280, 720);
  c.fillStyle = '#2c3244'; c.fillRect(0, 600, 1280, 120);
  c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 3;
  for (let x = 40; x < 1280; x += 120) { c.beginPath(); c.moveTo(x, 606); c.lineTo(x - 24, 716); c.stroke(); }
  // curved wall ribs
  c.strokeStyle = 'rgba(120,140,180,0.25)'; c.lineWidth = 8;
  for (const x of [240, 460, 820, 1040]) { c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x + 40, 300, x, 600); c.stroke(); }
  // window to the sea, right
  c.fillStyle = grad(c, 940, 180, 940, 420, [[0, '#2c3a5c'], [1, '#1c2740']]);
  rr(c, 950, 190, 190, 230, 90); c.fill();
  c.strokeStyle = '#0e1420'; c.lineWidth = 8; c.stroke();
  c.beginPath(); c.moveTo(1045, 190); c.lineTo(1045, 420); c.stroke();
  c.fillStyle = 'rgba(232,154,90,0.7)';
  for (let i = 0; i < 7; i++) c.fillRect(970 + (i * 53) % 150, 360 + (i % 3) * 16, 22, 3);
  // stairs down, left
  c.fillStyle = '#39415a';
  for (let i = 0; i < 5; i++) c.fillRect(60 + i * 16, 470 + i * 34, 120 - i * 10, 26);
  // shelf with the lens cloth
  c.fillStyle = '#4a4438'; c.fillRect(175, 452, 175, 12);
  c.fillStyle = '#7a7466'; c.fillRect(190, 408, 52, 44);
  c.fillStyle = '#cbbf9a'; rr(c, 258, 420, 66, 32, 8); c.fill();
  // the great lamp: pedestal, prism lens, rotator gear housing
  const lit = flags.lit;
  c.fillStyle = '#3c3a34'; c.fillRect(560, 520, 160, 90);
  c.fillStyle = '#57534a'; c.fillRect(540, 500, 200, 24);
  if (lit) {
    const lg = c.createRadialGradient(640, 360, 20, 640, 360, 420);
    lg.addColorStop(0, 'rgba(255,236,170,0.95)');
    lg.addColorStop(0.35, 'rgba(255,214,120,0.45)');
    lg.addColorStop(1, 'rgba(255,214,120,0)');
    c.fillStyle = lg; c.fillRect(180, 0, 920, 660);
    const a = t * 0.35;
    c.fillStyle = 'rgba(255,230,160,0.35)';
    c.beginPath();
    c.moveTo(640, 360);
    c.lineTo(640 + Math.cos(a) * 700, 360 + Math.sin(a) * 220 - 60);
    c.lineTo(640 + Math.cos(a) * 700, 360 + Math.sin(a) * 220 + 60);
    c.closePath(); c.fill();
  }
  // lens prisms
  for (let i = 0; i < 5; i++) {
    const y = 250 + i * 52;
    c.fillStyle = lit ? 'rgba(255,232,170,0.9)' : 'rgba(140,160,190,0.55)';
    c.beginPath();
    c.moveTo(560, y + 26); c.lineTo(640, y); c.lineTo(720, y + 26); c.lineTo(640, y + 52);
    c.closePath(); c.fill();
    c.strokeStyle = '#14161c'; c.lineWidth = 4; c.stroke();
  }
  c.fillStyle = '#23211c';
  c.beginPath(); c.arc(640, 226, 20, 0, 7); c.fill();
  if (!flags.gearFixed) {
    // the sheared gear stub, visibly broken
    c.fillStyle = '#6e6a60';
    c.beginPath(); c.arc(640, 560, 26, 0, 7); c.fill();
    c.fillStyle = '#23211c'; c.fillRect(640, 540, 30, 18);
  }
}

export function drawMira(c, x, groundY, face, walking, t) {
  const bob = walking ? Math.abs(Math.sin(t * 9)) * 5 : Math.sin(t * 1.6) * 1.5;
  const y = groundY - bob;
  c.save();
  c.translate(x, y);
  c.scale(face, 1);
  // legs and boots
  c.strokeStyle = '#2c2c34'; c.lineWidth = 11; c.lineCap = 'round';
  const step = walking ? Math.sin(t * 9) * 16 : 0;
  c.beginPath(); c.moveTo(0, -52); c.lineTo(step, -4); c.stroke();
  c.beginPath(); c.moveTo(0, -52); c.lineTo(-step, -4); c.stroke();
  // yellow sou'wester raincoat — she reads by silhouette
  c.fillStyle = grad(c, -26, -128, 26, -40, [[0, '#f2c14e'], [1, '#d89a2e']]);
  c.beginPath();
  c.moveTo(-14, -126); c.lineTo(16, -126); c.lineTo(30, -44); c.lineTo(-30, -44); c.closePath(); c.fill();
  c.fillStyle = '#b87e22'; c.fillRect(-30, -58, 60, 7);
  // scarf
  c.fillStyle = '#a83a3a';
  c.beginPath(); c.moveTo(-12, -128); c.lineTo(14, -128); c.lineTo(20, -108); c.lineTo(-6, -110); c.closePath(); c.fill();
  // head with hood: hood shell behind, face forward so she reads at a glance
  c.fillStyle = '#f2c14e';
  c.beginPath(); c.arc(-2, -142, 20, 0, 7); c.fill();
  c.fillStyle = '#e8b48c'; c.beginPath(); c.arc(6, -140, 13, 0, 7); c.fill();
  c.fillStyle = '#8a5a34'; // hair bun peeking under the hood at the back
  c.beginPath(); c.arc(-13, -148, 7, 0, 7); c.fill();
  c.fillStyle = '#3a2a1a'; c.beginPath(); c.arc(14, -141, 2.4, 0, 7); c.fill();
  c.restore();
}

export function drawBram(c, x, groundY, t) {
  const sway = Math.sin(t * 1.2) * 2;
  c.save();
  c.translate(x + sway, groundY);
  c.strokeStyle = '#26303a'; c.lineWidth = 13; c.lineCap = 'round';
  c.beginPath(); c.moveTo(0, -70); c.lineTo(-14, -4); c.stroke();
  c.beginPath(); c.moveTo(0, -70); c.lineTo(16, -4); c.stroke();
  c.fillStyle = grad(c, -30, -170, 30, -60, [[0, '#3a4a58'], [1, '#26323e']]);
  c.beginPath();
  c.moveTo(-18, -168); c.lineTo(18, -168); c.lineTo(32, -58); c.lineTo(-32, -58); c.closePath(); c.fill();
  // beard and fisherman's cap
  c.fillStyle = '#d8d4c8';
  c.beginPath(); c.arc(6, -178, 17, 0, 7); c.fill();
  c.fillStyle = '#e8b48c'; c.beginPath(); c.arc(8, -186, 13, 0, 7); c.fill();
  c.fillStyle = '#2e3a46';
  c.beginPath(); c.arc(6, -194, 16, Math.PI, 0); c.fill();
  c.fillRect(-16, -196, 44, 7);
  c.fillStyle = '#2e3a46'; c.beginPath(); c.arc(16, -187, 2.4, 0, 7); c.fill();
  c.restore();
}

export function drawItemIcon(c, id, x, y, s) {
  c.save();
  c.translate(x, y);
  const u = s / 48;
  c.scale(u, u);
  if (id === 'matches') {
    c.fillStyle = '#a83a3a'; rr(c, -16, -4, 32, 18, 3); c.fill();
    c.fillStyle = '#e8dcc0'; c.fillRect(-16, 4, 32, 6);
    c.strokeStyle = '#c89a5a'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(-8, -4); c.lineTo(-12, -20); c.stroke();
    c.beginPath(); c.moveTo(2, -4); c.lineTo(0, -22); c.stroke();
    c.fillStyle = '#e88a3a';
    c.beginPath(); c.arc(0, -24, 5, 0, 7); c.fill();
  } else if (id === 'oilcan_empty' || id === 'oilcan_full') {
    c.fillStyle = '#7d7468'; rr(c, -13, -2, 26, 22, 4); c.fill();
    if (id === 'oilcan_full') { c.fillStyle = '#d89a2e'; c.fillRect(-13, 6, 26, 14); }
    c.strokeStyle = '#5d564c'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(6, -2); c.lineTo(16, -16); c.stroke();
    c.beginPath(); c.moveTo(-13, 4); c.quadraticCurveTo(-22, 8, -13, 16); c.stroke();
    c.fillStyle = '#3a362e'; c.beginPath(); c.arc(16, -16, 4, 0, 7); c.fill();
  } else if (id === 'key') {
    c.strokeStyle = '#c9a44e'; c.lineWidth = 5;
    c.beginPath(); c.arc(-10, -8, 9, 0, 7); c.stroke();
    c.beginPath(); c.moveTo(-3, -2); c.lineTo(16, 14); c.stroke();
    c.beginPath(); c.moveTo(10, 8); c.lineTo(16, 4); c.stroke();
    c.beginPath(); c.moveTo(15, 13); c.lineTo(21, 9); c.stroke();
  } else if (id === 'gear') {
    c.fillStyle = '#9a9484';
    c.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const x1 = Math.cos(a) * 20, y1 = Math.sin(a) * 20;
      const x2 = Math.cos(a + 0.3) * 20, y2 = Math.sin(a + 0.3) * 20;
      c.lineTo(x1, y1); c.lineTo(x2, y2);
      c.lineTo(Math.cos(a + 0.55) * 13, Math.sin(a + 0.55) * 13);
    }
    c.closePath(); c.fill();
    c.fillStyle = '#2c2a24'; c.beginPath(); c.arc(0, 0, 8, 0, 7); c.fill();
  } else if (id === 'cloth') {
    c.fillStyle = '#cbbf9a'; rr(c, -16, -8, 32, 20, 5); c.fill();
    c.strokeStyle = '#9a8a68'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(-16, 0); c.lineTo(16, 0); c.stroke();
    c.beginPath(); c.moveTo(-4, -8); c.lineTo(-4, 12); c.stroke();
  }
  c.restore();
}

export function paintScene(c, sceneIndex, flags, t) {
  if (sceneIndex === 0) paintHarbor(c, flags, t);
  else if (sceneIndex === 1) paintWorkshop(c, flags, t);
  else paintLampRoom(c, flags, t);
  if (sceneIndex === 0) drawBram(c, 862, 650, t);
}
