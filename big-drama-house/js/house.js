'use strict';
/* =========================================================
   house.js - the walkable Big Drama House: Wonderland house
   ========================================================= */
const ROOMS = {
  K: { x: 20, y: 84, w: 400, h: 250, n: 'KITCHEN', fl: 'tile' },
  L: { x: 420, y: 84, w: 440, h: 386, n: 'LIVING ROOM', fl: 'checker' },
  B: { x: 860, y: 84, w: 400, h: 250, n: 'BEDROOM', fl: 'wood' },
  G: { x: 20, y: 334, w: 400, h: 376, n: 'GARDEN', fl: 'grass' },
  A: { x: 420, y: 470, w: 440, h: 240, n: 'ACTIVITY AREA', fl: 'gym' },
  C: { x: 860, y: 334, w: 200, h: 190, n: 'CONFESSION ROOM', fl: 'red' },
  J: { x: 1060, y: 334, w: 200, h: 190, n: 'JAIL', fl: 'jail' },
  F: { x: 860, y: 524, w: 400, h: 186, n: 'FAME STUDIO', fl: 'fame' }
};
const DOORS = [
  { a: 'K', b: 'L', x: 420, y: 290, v: 1 }, { a: 'L', b: 'B', x: 860, y: 290, v: 1 }, { a: 'K', b: 'G', x: 220, y: 334, v: 0 },
  { a: 'L', b: 'A', x: 640, y: 470, v: 0 }, { a: 'G', b: 'A', x: 420, y: 600, v: 1 }, { a: 'L', b: 'C', x: 860, y: 410, v: 1 },
  { a: 'C', b: 'J', x: 1060, y: 430, v: 1 }, { a: 'A', b: 'F', x: 860, y: 615, v: 1 }
];
const OBST = [
  { x: 30, y: 84, w: 380, h: 58 }, { x: 110, y: 210, w: 180, h: 50 },
  { x: 440, y: 120, w: 42, h: 130 }, { x: 798, y: 120, w: 42, h: 130 }, { x: 440, y: 398, w: 62, h: 52 },
  { x: 880, y: 96, w: 360, h: 108 }, { x: 60, y: 400, w: 230, h: 120 }, { x: 450, y: 640, w: 110, h: 50 },
  { x: 935, y: 345, w: 50, h: 48 }, { x: 1080, y: 348, w: 160, h: 30 }
];
const SPOTS = [
  { id: 'cook', x: 300, y: 168, label: 'Cook for the house', icon: '🍳', col: '#ff9f1c' },
  { id: 'pool', x: 175, y: 548, label: 'Shoot a pool vlog', icon: '📸', col: '#29e3d4' },
  { id: 'gym', x: 505, y: 612, label: 'Work out', icon: '💪', col: '#ff3d55' },
  { id: 'confess', x: 960, y: 434, label: 'Confession Room', icon: '👁', col: '#f7c948' },
  { id: 'fame', x: 1060, y: 600, label: 'Wall of Fame (bonds)', icon: '★', col: '#b07cff' },
  { id: 'sleep', x: 1010, y: 236, label: 'Sleep (end the day)', icon: '☾', col: '#8fd8ff' },
  { id: 'r2x', x: 945, y: 668, label: 'Twist Room (take or give a life)', icon: '?', col: '#ff4fa0' }
];
const doorRect = d => d.v ? { x: d.x - 28, y: d.y - 38, w: 56, h: 76 } : { x: d.x - 38, y: d.y - 28, w: 76, h: 56 };
const inR = (r, x, y, m = 0) => x >= r.x + m && x <= r.x + r.w - m && y >= r.y + m && y <= r.y + r.h - m;
function roomAt(x, y) { for (const k in ROOMS) if (inR(ROOMS[k], x, y)) return k; return null; }
function walkable(x, y) {
  let ok = false;
  for (const k in ROOMS) if (inR(ROOMS[k], x, y, 22)) { ok = true; break; }
  if (!ok) for (const d of DOORS) if (inR(doorRect(d), x, y)) { ok = true; break; }
  if (!ok) return false;
  for (const o of OBST) if (inR(o, x, y, -12)) return false;
  return true;
}
function findPath(x0, y0, x1, y1) {
  const a = roomAt(x0, y0), b = roomAt(x1, y1);
  if (!a || !b || a === b) return [{ x: x1, y: y1 }];
  const prev = { [a]: null }, q = [a];
  while (q.length) { const r = q.shift(); if (r === b) break; for (const d of DOORS) { const n = d.a === r ? d.b : d.b === r ? d.a : null; if (n && !(n in prev)) { prev[n] = { r, d }; q.push(n); } } }
  if (!(b in prev)) return [{ x: x1, y: y1 }];
  const ds = []; let cur = b; while (prev[cur]) { ds.unshift(prev[cur].d); cur = prev[cur].r; }
  const pts = []; let r = a;
  for (const d of ds) {
    const nr = d.a === r ? d.b : d.a;
    if (d.v) { const L = ROOMS[r].x < d.x; pts.push({ x: d.x + (L ? -36 : 36), y: d.y }, { x: d.x + (L ? 36 : -36), y: d.y }); }
    else { const Tp = ROOMS[r].y < d.y; pts.push({ x: d.x, y: d.y + (Tp ? -36 : 36) }, { x: d.x, y: d.y + (Tp ? 36 : -36) }); }
    r = nr;
  }
  pts.push({ x: x1, y: y1 }); return pts;
}
function randPointIn(k) { const r = ROOMS[k]; for (let i = 0; i < 30; i++) { const x = rand(r.x + 30, r.x + r.w - 30), y = rand(r.y + 40, r.y + r.h - 26); if (walkable(x, y)) return { x, y }; } return { x: r.x + r.w / 2, y: r.y + r.h / 2 }; }

/* ---------- static house art ---------- */
function drawFloor(r) {
  const R = seeded(hash(r.n)); ctx.save(); ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.clip();
  switch (r.fl) {
    case 'checker': for (let i = 0; i * 40 < r.w; i++) for (let j = 0; j * 40 < r.h; j++) { ctx.fillStyle = (i + j) % 2 ? '#2b1658' : '#e6dcff'; ctx.fillRect(r.x + i * 40, r.y + j * 40, 40, 40); } ctx.fillStyle = 'rgba(30,10,60,.35)'; ctx.fillRect(r.x, r.y, r.w, r.h); break;
    case 'tile': ctx.fillStyle = '#d9f3f0'; ctx.fillRect(r.x, r.y, r.w, r.h); ctx.strokeStyle = '#a5d3ce'; ctx.lineWidth = 1.5; for (let x = r.x; x < r.x + r.w; x += 28) { ctx.beginPath(); ctx.moveTo(x, r.y); ctx.lineTo(x, r.y + r.h); ctx.stroke(); } for (let y = r.y; y < r.y + r.h; y += 28) { ctx.beginPath(); ctx.moveTo(r.x, y); ctx.lineTo(r.x + r.w, y); ctx.stroke(); } break;
    case 'wood': for (let j = 0; j * 18 < r.h; j++) { ctx.fillStyle = j % 2 ? '#8a5a34' : '#9c6a3e'; ctx.fillRect(r.x, r.y + j * 18, r.w, 18); ctx.fillStyle = 'rgba(0,0,0,.18)'; for (let k = 0; k < 4; k++) ctx.fillRect(r.x + ((j * 97 + k * 131) % r.w), r.y + j * 18, 2, 18); } break;
    case 'grass': ctx.fillStyle = '#3a8f3a'; ctx.fillRect(r.x, r.y, r.w, r.h); for (let i = 0; i < 700; i++) { const x = r.x + R() * r.w, y = r.y + R() * r.h; ctx.strokeStyle = R() > .5 ? '#4fae45' : '#2f7a30'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + R() * 4 - 2, y - 5 - R() * 4); ctx.stroke(); } break;
    case 'gym': ctx.fillStyle = '#3b404c'; ctx.fillRect(r.x, r.y, r.w, r.h); ctx.fillStyle = '#23272f'; for (let i = 0; i < 4; i++) ctx.fillRect(r.x + 20 + i * 104, r.y + 150, 96, 80); ctx.strokeStyle = 'rgba(247,201,72,.55)'; ctx.lineWidth = 4; circ(640, 585, 78); ctx.stroke(); ctx.setLineDash([10, 8]); circ(640, 585, 60); ctx.stroke(); ctx.setLineDash([]); T('TASK ARENA', 640, 585, 15, 'rgba(247,201,72,.7)', 'center', { w: 800, sh: false }); break;
    case 'red': ctx.fillStyle = '#5a0a1e'; ctx.fillRect(r.x, r.y, r.w, r.h); ctx.strokeStyle = 'rgba(247,201,72,.22)'; ctx.lineWidth = 1.5; for (let i = -10; i < 20; i++) { ctx.beginPath(); ctx.moveTo(r.x + i * 26, r.y); ctx.lineTo(r.x + i * 26 + r.h, r.y + r.h); ctx.moveTo(r.x + i * 26 + r.h, r.y); ctx.lineTo(r.x + i * 26, r.y + r.h); ctx.stroke(); } break;
    case 'jail': ctx.fillStyle = '#3a3a46'; ctx.fillRect(r.x, r.y, r.w, r.h); ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1; for (let i = 0; i < 12; i++) { ctx.beginPath(); let x = r.x + R() * r.w, y = r.y + R() * r.h; ctx.moveTo(x, y); for (let k = 0; k < 4; k++) { x += R() * 20 - 10; y += R() * 20 - 10; ctx.lineTo(x, y); } ctx.stroke(); } break;
    case 'fame': ctx.fillStyle = '#2b1250'; ctx.fillRect(r.x, r.y, r.w, r.h); ctx.strokeStyle = 'rgba(247,201,72,.4)'; ctx.lineWidth = 3; ctx.strokeRect(r.x + 16, r.y + 16, r.w - 32, r.h - 32); break;
  }
  ctx.fillStyle = lg(0, r.y, 0, r.y + 40, ['rgba(0,0,0,.35)', 'rgba(0,0,0,0)']); ctx.fillRect(r.x, r.y, r.w, 40);
  ctx.restore();
}
function sofa(x, y, w, h, col) { rr(x, y, w, h, 10); fs(lg(x, 0, x + w, 0, [shade(col, .2), col, shade(col, -.3)]), OL, 2.5); for (let i = 0; i < Math.floor(h / 42); i++) { rr(x + 7, y + 8 + i * 42, w - 14, 36, 8); fs(shade(col, .12), 'rgba(0,0,0,.25)', 1.5); } }
function plant(x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rr(-12, -4, 24, 22, 4); fs('#c9a227', OL, 2); for (let i = 0; i < 7; i++) { ctx.save(); ctx.rotate(-1.4 + i * .45); ell(0, -22, 7, 18); fs(i % 2 ? '#2fa84f' : '#3cc45f', OL, 1.5); ctx.restore(); } ctx.restore(); }
function drawHouseBase() {
  ctx.fillStyle = '#0b0416'; ctx.fillRect(0, 0, W, H);
  for (const k in ROOMS) drawFloor(ROOMS[k]);
  /* kitchen */
  rr(30, 88, 380, 52, 6); fs(lg(0, 88, 0, 140, ['#ffffff', '#cfd6e6']), OL, 2.5); ctx.fillStyle = '#7b3fe4'; ctx.fillRect(30, 132, 380, 10);
  rr(250, 94, 76, 38, 5); fs('#1c1c24', OL, 2); [[265, 105], [290, 105], [265, 122], [290, 122]].forEach(([x, y]) => { circ(x + 8, y, 7); fs('#30303a', '#ff5a1f', 2); });
  rr(110, 96, 64, 32, 8); fs('#b9c4d6', OL, 2); ell(142, 112, 22, 10); fs('#7f8ca3');
  rr(352, 90, 54, 76, 6); fs(lg(352, 0, 406, 0, ['#f4f6fb', '#c8cfdc']), OL, 2.5); ctx.fillStyle = '#9aa6b8'; ctx.fillRect(398, 108, 3, 22);
  rr(110, 210, 180, 50, 10); fs(lg(0, 210, 0, 260, ['#ffffff', '#d8dbe6']), OL, 2.5); circ(200, 232, 14); fs('#c9a227', OL, 2); circ(195, 228, 5); fs(C.red); circ(205, 230, 5); fs(C.green); circ(200, 236, 5); fs('#ff9f1c');
  rr(130, 70, 160, 20, 5); fs('#ff3d55', OL, 2); T('BB FOOD TRUCK', 210, 81, 13, '#fff', 'center', { w: 800, sh: false });
  plant(44, 316, .9); plant(398, 316, .9);
  /* living */
  ell(640, 290, 175, 112); fs(rg(640, 290, 10, 175, ['#ff6fb5', '#b0175f', '#5a0a3a']), '#f7c948', 4); ell(640, 290, 140, 85); ctx.strokeStyle = 'rgba(247,201,72,.6)'; ctx.lineWidth = 2; ctx.stroke();
  sofa(440, 120, 42, 130, '#c2185b'); sofa(798, 120, 42, 130, '#c2185b');
  ctx.save(); ctx.translate(640, 292); rr(-38, -18, 76, 30, 14); fs('#ffffff', OL, 2.5); ctx.beginPath(); ctx.arc(42, -4, 12, -Math.PI / 2, Math.PI / 2); ctx.lineWidth = 5; ctx.strokeStyle = '#ffffff'; ctx.stroke(); ctx.fillStyle = '#ff4fa0'; ctx.fillRect(-38, -12, 76, 6); ctx.restore();
  ctx.save(); ctx.translate(470, 448); ctx.scale(.42, .42); drawTeapot(0, 0); ctx.restore();
  rr(560, 86, 160, 40, 6); fs('#05010c', '#f7c948', 3);
  plant(845, 456, .8); plant(436, 98, .7);
  /* bedroom */
  ['#ff4fa0', '#29e3d4', '#f7c948', '#9b6bff'].forEach((col, i) => { const x = 885 + i * 90; rr(x, 98, 76, 104, 8); fs('#f1e6d6', OL, 2.5); rr(x, 92, 76, 14, 5); fs('#6a3a1a', OL, 2); rr(x + 8, 108, 60, 20, 8); fs('#ffffff', OL, 1.5); rr(x + 2, 134, 72, 66, 6); fs(lg(x, 0, x + 76, 0, [shade(col, .2), col]), OL, 1.5); });
  ell(1060, 275, 120, 34); fs('rgba(255,255,255,.08)', 'rgba(247,201,72,.4)', 2);
  /* garden */
  rr(60, 400, 230, 120, 44); fs('#eafcff', OL, 3); rr(70, 410, 210, 100, 38); ctx.fillStyle = rg(175, 460, 10, 130, ['#5ef5e8', '#1aa7c0', '#0b5a86']); ctx.fill();
  [[330, 420], [330, 486]].forEach(([x, y]) => { rr(x, y, 64, 26, 6); fs('#ffffff', OL, 2); ctx.fillStyle = '#29e3d4'; for (let k = 0; k < 4; k++) ctx.fillRect(x + 6 + k * 15, y + 4, 8, 18); });
  [[50, 680], [380, 690], [60, 620]].forEach(([x, y]) => { for (let k = 0; k < 5; k++) { circ(x + Math.cos(k) * 14, y - 10 + Math.sin(k * 2) * 8, 16); fs(k % 2 ? '#2f7a30' : '#3fa042', OL, 1.5); } });
  ctx.strokeStyle = '#6a4000'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(24, 350); ctx.quadraticCurveTo(220, 380, 416, 350); ctx.stroke(); for (let i = 0; i < 14; i++) { const x = 24 + i * 28.5, y = 350 + Math.sin(i / 13 * Math.PI) * 15; circ(x, y + 3, 3.2); ctx.fillStyle = CONF[i % CONF.length]; ctx.fill(); }
  /* activity */
  rr(450, 640, 110, 50, 6); fs('#2a2a34', OL, 2.5); for (let i = 0; i < 4; i++) { ell(470 + i * 24, 665, 6, 16); fs('#55555f', OL, 1.5); }
  ctx.strokeStyle = '#555'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(810, 476); ctx.lineTo(810, 500); ctx.stroke(); rr(796, 500, 28, 56, 12); fs('#e8283f', OL, 2.5);
  rr(740, 640, 76, 40, 6); fs('#2a2a34', OL, 2.5); ctx.fillStyle = '#111'; ctx.fillRect(748, 648, 50, 24);
  /* confession */
  ctx.save(); ctx.translate(960, 398); ctx.scale(.5, .5); drawThrone(0, 0, 1, '#a3132a'); ctx.restore();
  ctx.save(); ctx.globalAlpha = .85; drawEye(1010, 360, .16, 1, false); ctx.restore();
  /* jail */
  rr(1080, 348, 160, 30, 4); fs('#55555f', OL, 2); ctx.strokeStyle = '#9aa0ad'; ctx.lineWidth = 4; for (let x = 1072; x < 1256; x += 16) { ctx.beginPath(); ctx.moveTo(x, 500); ctx.lineTo(x, 522); ctx.stroke(); } rr(1110, 470, 100, 22, 4); fs('#111', '#ff3d55', 2); T('JAIL', 1160, 482, 14, '#ff3d55', 'center', { w: 800, sh: false });
  /* room 20 */
  for (let i = 0; i < 7; i++) { const x = 884 + i * 52; rr(x, 536, 40, 50, 4); fs('#1a0838', '#f7c948', 2.5); circ(x + 20, 555, 8); ctx.fillStyle = CONF[i % CONF.length]; ctx.fill(); ctx.fillRect(x + 10, 566, 20, 14); }
  ctx.save(); ctx.translate(1190, 680); ctx.scale(.5, .5); drawTrophy(0, -50, 1); ctx.restore();
  /* walls */
  ctx.fillStyle = lg(0, 62, 0, 86, ['#3a1670', '#1a0838']); ctx.fillRect(0, 62, W, 24); ctx.fillStyle = '#f7c948'; ctx.fillRect(0, 82, W, 3);
  for (const k in ROOMS) { const r = ROOMS[k]; ctx.lineWidth = 10; ctx.strokeStyle = '#1a0a33'; ctx.strokeRect(r.x, r.y, r.w, r.h); }
  for (const k in ROOMS) { const r = ROOMS[k]; ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(247,201,72,.55)'; ctx.strokeRect(r.x + 5, r.y + 5, r.w - 10, r.h - 10); }
  for (const d of DOORS) { const q = doorRect(d), m = d.v ? { x: q.x + 18, y: q.y + 4, w: 20, h: q.h - 8 } : { x: q.x + 4, y: q.y + 18, w: q.w - 8, h: 20 }; rr(m.x, m.y, m.w, m.h, 4); fs('#6a4a1a', '#c9a227', 2); }
  ctx.lineWidth = 14; ctx.strokeStyle = '#120626'; ctx.strokeRect(14, 78, W - 28, H - 72);
  for (const k in ROOMS) { const r = ROOMS[k]; ctx.font = `800 12px ${FB}`; const w = ctx.measureText(r.n).width + 16; rr(r.x + 10, r.y + r.h - 28, w, 20, 10); ctx.fillStyle = 'rgba(10,4,24,.65)'; ctx.fill(); T(r.n, r.x + 18, r.y + r.h - 17, 12, '#f7c948', 'left', { w: 800, sh: false }); }
}
function drawTeapot(x, y) {
  ctx.save(); ctx.translate(x, y); ctx.lineWidth = 6; ctx.strokeStyle = '#f7c948';
  ell(0, -60, 70, 54); fs(lg(-70, 0, 70, 0, ['#9b6bff', '#6b2fa0', '#3d1a6a']), '#f7c948', 6);
  ctx.beginPath(); ctx.moveTo(60, -70); ctx.quadraticCurveTo(118, -110, 104, -134); ctx.quadraticCurveTo(86, -110, 56, -90); fs('#6b2fa0', '#f7c948', 6);
  ctx.beginPath(); ctx.arc(-72, -60, 26, Math.PI * .5, Math.PI * 1.5); ctx.stroke();
  ell(0, -110, 38, 12); fs('#6b2fa0', '#f7c948', 6); circ(0, -128, 10); fs('#f7c948'); ctx.restore();
}

/* ---------- entities ---------- */
function mkEnt(c, x, y, isPC) { return { c, id: c.id, x, y, path: [], speed: isPC ? 230 : rand(85, 120), wp: 0, dir: 1, moving: false, idle: rand(.5, 3), bub: null, pc: !!isPC, alpha: 1 }; }
function stepEnt(e, dt) {
  if (!e.path.length) { e.moving = false; return; }
  const p = e.path[0], dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy);
  if (d < 5) { e.path.shift(); return; }
  const m = Math.min(d, e.speed * dt), nx = e.x + dx / d * m, ny = e.y + dy / d * m;
  let moved = true;
  if (walkable(nx, ny)) { e.x = nx; e.y = ny; } else if (Math.abs(dx) > 1 && walkable(nx, e.y)) e.x = nx; else if (Math.abs(dy) > 1 && walkable(e.x, ny)) e.y = ny; else moved = false;
  if (!moved) { e.stuck = (e.stuck || 0) + dt; if (e.stuck > .6) { e.path.shift(); e.stuck = 0; } } else e.stuck = 0;
  e.moving = true; e.wp += dt * 11; if (Math.abs(dx) > 2) e.dir = dx > 0 ? 1 : -1;
}
function say(e, text, col) { e.bub = { text, t: 2.6, col: col || '#ffffff' }; }

/* ---------- house scene ---------- */
const HS = { ents: [], pl: null, modal: null, target: null, lineT: 3 };
SC.house = {
  enter() {
    music('house');
    HS.ents = []; HS.modal = null; HS.target = null; HS.lineT = 3; HS.loveWalk = false; HS.kashvi = null; HS.fight = null;
    HS.pl = mkEnt(G.pc, 640, 380, true); HS.ents.push(HS.pl); HS.micT = rand(9, 20);
    aliveNPC().forEach(id => { const k = pick(['K', 'L', 'B', 'G', 'A', 'L']), p = randPointIn(k), e = mkEnt(byId(id), p.x, p.y); if (id === G.jailed) { e.x = 1170; e.y = 470; e.jail = true; } HS.ents.push(e); });
    if (G.pc.id === 'scout' && G.week === 4 && !G.kvisitDone) {
      const k = mkEnt(KAHANI, 640, 150); k.speed = 150; k.special = 'kashvi'; HS.kashvi = k; HS.ents.push(k);
      toast('FAMILY WEEK! Kahani has entered the house!', C.gold); sfx.win();
    }
  },
  frame(dt) {
    const pl = HS.pl, modal = HS.modal;
    /* ---- update ---- */
    if (!modal) {
      let mx = (kd('ArrowRight', 'KeyD') ? 1 : 0) - (kd('ArrowLeft', 'KeyA') ? 1 : 0), my = (kd('ArrowDown', 'KeyS') ? 1 : 0) - (kd('ArrowUp', 'KeyW') ? 1 : 0);
      if (mx || my) {
        pl.path = []; HS.target = null; const l = Math.hypot(mx, my), sp = pl.speed * dt, nx = pl.x + mx / l * sp, ny = pl.y + my / l * sp;
        if (walkable(nx, ny)) { pl.x = nx; pl.y = ny; } else if (walkable(nx, pl.y)) pl.x = nx; else if (walkable(pl.x, ny)) pl.y = ny;
        pl.moving = true; pl.wp += dt * 11; if (mx) pl.dir = mx;
      } else stepEnt(pl, dt);
    }
    for (const e of HS.ents) {
      if (e.pc) continue;
      if (e.bub) { e.bub.t -= dt; if (e.bub.t <= 0) e.bub = null; }
      if (e.special === 'kashvi') { if (e.leaving) { e.alpha -= dt; if (e.alpha <= 0) e.dead = true; continue; } if (!modal) { if (Math.hypot(e.x - pl.x, e.y - pl.y) > 70) { if (!e.path.length || (e.rp = (e.rp || 0) + dt) > .5) { e.rp = 0; e.path = findPath(e.x, e.y, pl.x + 40, pl.y); } stepEnt(e, dt); } else { e.moving = false; openKahaniVisit(); } } continue; }
      if (modal && HS.modal && HS.modal.npc === e) { e.moving = false; continue; }
      if (HS.loveWalk && e.id === 'love' && !modal) { const d = Math.hypot(e.x - pl.x, e.y - pl.y); HS.loveT = (HS.loveT || 0) + dt; if (d > 64 && HS.loveT < 8) { if (!e.path.length || (e.rp = (e.rp || 0) + dt) > .5) { e.rp = 0; e.path = findPath(e.x, e.y, pl.x + 44, pl.y); } e.speed = 160; stepEnt(e, dt); } else { HS.loveWalk = false; e.path = []; e.speed = 100; openLoveTemptation(e); } continue; }
      if (e.jail) { e.moving = false; if (!e.bub && Math.random() < dt * .25) say(e, pick(LINES.jail), C.red); continue; }
      if (!e.path.length) { e.idle -= dt; if (e.idle <= 0) { const p = randPointIn(pick(Object.keys(ROOMS).filter(k => k !== 'J'))); e.path = findPath(e.x, e.y, p.x, p.y); e.idle = rand(1.5, 5); } e.moving = false; }
      else stepEnt(e, dt);
    }
    HS.ents = HS.ents.filter(e => !e.dead);
    HS.lineT -= dt;
    if (!modal && !G.micDone && G.week >= 2) { HS.micT -= dt; if (HS.micT <= 0) { G.micDone = true; if (Math.random() < .65) openMic(); } }
    if (HS.lineT <= 0 && !modal) { HS.lineT = rand(2.5, 5); const e = pick(HS.ents.filter(e => !e.pc && !e.special)); if (e) say(e, pick(LINES.idle)); }
    if (HS.fight) { HS.fight.t -= dt; if (HS.fight.t <= 0) HS.fight = null; }
    if (HS.target && !modal) { const tg = HS.target, tx = tg.e ? tg.e.x : tg.s.x, ty = tg.e ? tg.e.y : tg.s.y; if (Math.hypot(tx - pl.x, ty - pl.y) < (tg.e ? 64 : 46)) { pl.path = []; HS.target = null; tg.e ? openNpc(tg.e) : openSpot(tg.s); } else if (tg.e && !pl.path.length) pl.path = findPath(pl.x, pl.y, tx, ty); }

    /* ---- draw ---- */
    blit('house', 0, 0, W, H, drawHouseBase);
    // dynamic decor
    ctx.save(); rr(564, 90, 152, 32, 4); ctx.clip(); ctx.fillStyle = '#05010c'; ctx.fillRect(564, 90, 152, 32); drawEye(640, 106, .13, CLOCK, false); ctx.restore();
    const fx = 175 + Math.sin(CLOCK * .9) * 80, fd = Math.cos(CLOCK * .9) > 0 ? 1 : -1; ctx.fillStyle = '#16465c'; ctx.beginPath(); ctx.moveTo(fx - 12 * fd, 462); ctx.lineTo(fx + 4 * fd, 440); ctx.lineTo(fx + 14 * fd, 462); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2; ell(fx, 463, 22, 4); ctx.stroke();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const x = 90 + ((CLOCK * 30 + i * 47) % 190), y = 425 + (i * 17) % 70; ctx.fillStyle = 'rgba(255,255,255,.14)'; ell(x, y, 14, 2.5); ctx.fill(); } ctx.restore();
    ctx.fillStyle = `rgba(255,40,70,${.06 + .05 * Math.sin(CLOCK * 2)})`; ctx.fillRect(860, 334, 200, 190);
    // hotspots
    for (const s of SPOTS) {
      const near = Math.hypot(s.x - pl.x, s.y - pl.y) < 60, pul = .5 + .5 * Math.sin(CLOCK * 4 + s.x);
      ell(s.x, s.y, 26 + pul * 4, 10 + pul * 2); ctx.strokeStyle = hexA(s.col, .5 + pul * .4); ctx.lineWidth = 2.5; ctx.stroke();
      circ(s.x, s.y - 26, 15); fs('rgba(10,4,24,.8)', s.col, 2); T(s.icon, s.x, s.y - 25, 15, '#fff', 'center', { w: 800, sh: false });
      if (near && !modal) { T(s.label, s.x, s.y - 52, 13, s.col, 'center', { w: 800, stroke: '#0a0418' }); keyCap(s.x, s.y + 22, 'E', s.col); }
    }
    // characters (y-sorted)
    const night = 1 - G.ap / G.apMax;
    let nearest = null, nd = 1e9;
    for (const e of HS.ents) { if (e.pc || e.special) continue; const d = Math.hypot(e.x - pl.x, e.y - pl.y); if (d < nd) { nd = d; nearest = e; } }
    const sorted = HS.ents.slice().sort((a, b) => a.y - b.y);
    for (const e of sorted) {
      const isAlly = G.allies.has(e.id), sel = e === nearest && nd < 75 && !modal;
      drawChar(e.c, e.x, e.y, .62, { pose: e.moving ? 'walk' : 'idle', wp: e.wp, dir: e.dir, mood: e.pc ? 'happy' : (G.bond[e.id] < -25 ? 'angry' : G.bond[e.id] > 35 ? 'happy' : 'neutral'), alpha: e.alpha, glow: e.pc ? '#29e3d4' : sel ? '#f7c948' : null, tag: e.pc ? 'YOU' : e.c.name, tagCol: e.pc ? C.teal : e.special ? C.gold : isAlly ? C.green : e.id === 'love' && G.pc.id === 'scout' ? C.pink : '#ffffff', tagSize: 11, crown: G.captain === e.id });
      if (e.pc) { const by = e.y - 96 + Math.sin(CLOCK * 5) * 4; ctx.fillStyle = C.teal; ctx.beginPath(); ctx.moveTo(e.x - 8, by - 10); ctx.lineTo(e.x + 8, by - 10); ctx.lineTo(e.x, by); ctx.fill(); }
      if (e.bub) bubble(e.x, e.y - 92, e.bub.text, e.bub.col);
      if (sel) keyCap(e.x, e.y - 108, 'E  TALK', C.gold);
    }
    // night tint
    if (night > 0) { ctx.fillStyle = `rgba(14,18,70,${night * .38})`; ctx.fillRect(0, 62, W, H); ctx.save(); ctx.globalCompositeOperation = 'lighter'; [[640, 290], [220, 210], [1060, 200], [640, 590], [175, 460]].forEach(([x, y]) => { ctx.fillStyle = rg(x, y, 5, 160, [`rgba(255,210,140,${.16 * night})`, 'rgba(255,210,140,0)']); ctx.fillRect(x - 160, y - 160, 320, 320); }); ctx.restore(); }
    // REC overlay
    const rb = Math.sin(CLOCK * 4) > 0; circ(36, 104, 6); ctx.fillStyle = rb ? C.red : '#661020'; ctx.fill(); T('REC  CAM ' + String(1 + (G.week * 7) % 104).padStart(3, '0'), 48, 105, 12, '#fff', 'left', { w: 800 });

    /* ---- HUD ---- */
    houseHUD();
    /* ---- input ---- */
    if (HS.modal) { drawModal(dt); return; }
    if (button(W - 172, 12, 156, 40, 'END DAY ▶', { theme: G.ap > 0 ? 'dark' : 'gold', size: 17, key: 'Enter' })) { HS.modal = { type: 'sleep' }; }
    if (button(W - 300, 12, 116, 40, 'BONDS', { theme: 'purple', size: 17, key: 'KeyB' })) HS.modal = { type: 'bonds' };
    if (G.ap <= 0) { T('No actions left - go to bed (☾) or press END DAY', W / 2, 92, 15, C.gold, 'center', { w: 800, stroke: '#0a0418' }); }
    if (kp('KeyE')) {
      if (nearest && nd < 75) openNpc(nearest);
      else { const s = SPOTS.find(s => Math.hypot(s.x - pl.x, s.y - pl.y) < 60); if (s) openSpot(s); }
    }
    const tp = tapAny();
    if (tp) {
      let hit = null;
      for (const e of sorted.slice().reverse()) { if (e.pc || e.special) continue; if (Math.abs(tp.x - e.x) < 22 && tp.y < e.y + 6 && tp.y > e.y - 86) { hit = e; break; } }
      if (hit) { HS.target = { e: hit }; pl.path = findPath(pl.x, pl.y, hit.x, hit.y); }
      else {
        const s = SPOTS.find(s => Math.hypot(s.x - tp.x, s.y - 10 - tp.y) < 34);
        if (s) { HS.target = { s }; pl.path = findPath(pl.x, pl.y, s.x, s.y); }
        else if (walkable(tp.x, tp.y)) { HS.target = null; pl.path = findPath(pl.x, pl.y, tp.x, tp.y); emit({ k: 'ring', x: tp.x, y: tp.y, r: 6, grow: 60, c: C.teal, life: .4 }); }
      }
    }
  }
};

function houseHUD() {
  ctx.fillStyle = lg(0, 0, 0, 62, ['#2a0f52', '#12052a']); ctx.fillRect(0, 0, W, 62); ctx.fillStyle = lg(0, 0, W, 0, ['#b8860b', '#fff3b0', '#b8860b']); ctx.fillRect(0, 60, W, 3);
  drawPortrait(G.pc, 34, 31, 24, { glow: C.teal });
  T(G.pc.name, 66, 20, 17, '#fff', 'left', { w: 800, f: FH }); T('WEEK ' + G.week + ' / ' + WEEKS, 66, 42, 13, C.gold, 'left', { w: 800 });
  T('FAME', 190, 18, 11, C.dim, 'left', { w: 800, sh: false }); bar(190, 28, 150, 14, G.fame[G.pc.id] / 100, C.teal); T(Math.round(G.fame[G.pc.id]), 346, 35, 13, '#fff', 'left', { w: 800 });
  T('ACTIONS', 380, 18, 11, C.dim, 'left', { w: 800, sh: false }); for (let i = 0; i < G.apMax; i++) { circ(388 + i * 22, 36, 8); fs(i < G.ap ? lg(0, 28, 0, 44, ['#fff3b0', '#f7c948']) : 'rgba(255,255,255,.12)', i < G.ap ? '#b8860b' : 'rgba(255,255,255,.25)', 1.5); }
  T('LIVES', 530, 18, 11, C.dim, 'left', { w: 800, sh: false }); if (G.lives <= 0) T('none', 532, 36, 13, '#888', 'left', { w: 700, sh: false }); for (let i = 0; i < G.lives; i++) heartShape(540 + i * 24, 36, 8, C.red);
  let x = 640;
  if (G.pc.id === 'scout') { T('KAHANI TRUST', x, 18, 11, C.dim, 'left', { w: 800, sh: false }); bar(x, 28, 150, 14, G.trust / 100, G.trust < 30 ? C.red : C.gold); T(Math.round(G.trust) + '%', x + 156, 35, 13, G.trust < 30 ? C.red : '#fff', 'left', { w: 800 }); x += 210; }
  T('ALLIES ' + G.allies.size, x, 22, 13, C.green, 'left', { w: 800 }); if (G.token) T('🛡 IMMUNITY', x, 42, 12, C.gold, 'left', { w: 800 });
}

/* ---------- modals ---------- */
function spend(n = 1) {
  G.ap = Math.max(0, G.ap - n);
  if (G.pc.id === 'scout' && !G.loveDone && G.alive.includes('love') && G.ap <= G.apMax - 2) { HS.loveWalk = true; HS.loveT = 0; }
  else if (G.pc.id !== 'scout' && !G.eventDone && G.ap <= G.apMax - 2 && Math.random() < .7) { G.eventDone = true; setTimeout(() => { if (sceneName === 'house' && !HS.modal) openFightEvent(); }, 600); }
}
function entOf(id) { return HS.ents.find(e => e.id === id); }
function openNpc(e) { HS.modal = { type: 'npc', npc: e }; e.path = []; e.dir = HS.pl.x > e.x ? 1 : -1; HS.pl.dir = e.x > HS.pl.x ? 1 : -1; }
function openSpot(s) { HS.modal = { type: 'spot', spot: s }; }
function openDialog(d) { HS.modal = Object.assign({ type: 'dialog', t: 0 }, d); }
function result(who, title, text, col) { openDialog({ who, title, text, col, opts: [{ l: 'OK', f: () => { HS.modal = null; } }] }); }

function npcAction(e, act) {
  const id = e.id, CHR = pstat('CHR');
  if (act === 'chat') { const b = Math.round((8 + (CHR - 5) * 1.2 + rand(-2, 3)) * (G.pc.id === 'love' ? 1.5 : 1)); addBond(id, b); addFame(G.pc.id, 1); say(e, pick(LINES.chat), C.green); floatText('+' + b + ' bond', e.x, e.y - 100, C.green, 20); sfx.good(); HS.modal = null; }
  if (act === 'bail') { e.jail = false; G.jailed = null; addBond(id, 25); addFame(G.pc.id, 3); e.idle = 0; say(e, 'Thank you yaar!', C.green); result(e.c, 'BAILED OUT!', e.c.name + ' walks out of the Dark Room thanks to you. +25 bond, +3 fame.', C.gold); confetti(e.x, e.y - 60, 30); sfx.win(); }
  if (act === 'roast') { const f = Math.round((6 + rand(0, 3)) * (G.pc.id === 'yung' ? 2 : 1)); addFame(G.pc.id, f); addBond(id, -16); say(e, pick(LINES.roast), C.red); say(HS.pl, 'Footage le lo!', C.gold); floatText('+' + f + ' fame', HS.pl.x, HS.pl.y - 100, C.teal, 22); floatText('-16 bond', e.x, e.y - 100, C.red, 20); hitFX(C.red, .2); sfx.bad(); HS.fight = { a: HS.pl, b: e, t: 2 }; HS.modal = null; }
  if (act === 'ally') { if (G.bond[id] >= 45) { G.allies.add(id); addBond(id, 5); result(e.c, 'ALLIANCE FORMED!', e.c.name + ' shakes your hand. Allies never nominate you and bring you fan votes.', C.green); sfx.win(); } else { addBond(id, -4); result(e.c, 'REJECTED', '"Alliance? We barely know each other!" (needs 45+ bond)', C.red); sfx.bad(); } }
  if (act !== 'gossip') spend(1);
}
function gossip(e, target) {
  addBond(e.id, 7); spend(1);
  if (Math.random() < .3) { addBond(target, -20); addFame(G.pc.id, 5); result(byId(target), 'CAUGHT GOSSIPING!', byId(target).name + ' heard everything! -20 bond with them, but +5 fame from the drama.', C.red); hitFX(C.red, .25); sfx.bad(); }
  else { addBond(target, -4); result(e.c, 'SECRET SHARED', e.c.name + ' loves the gossip about ' + byId(target).name + '. +7 bond.', C.green); sfx.good(); }
}
function spotAction(s, arg) {
  if (s.id === 'cook') { aliveNPC().forEach(id => addBond(id, 3)); addFame(G.pc.id, 1); spend(1); result(G.pc, 'MASTERCHEF!', 'You cooked rajma chawal for everyone. +3 bond with the whole house.', C.green); sfx.good(); }
  if (s.id === 'pool') { const f = ri(4, 8); addFame(G.pc.id, f); spend(1); burst(175, 460, 30, { k: 'drop', c: ['#8fd8ff', '#ffffff'], g: 500, up: -300, smin: 50, smax: 200 }); result(G.pc, 'VLOG UPLOADED', 'Pool vlog with the shark fin goes viral! +' + f + ' fame.', C.teal); sfx.splash(); }
  if (s.id === 'gym') { G.st[arg] = Math.min(10, G.st[arg] + 1); spend(1); result(G.pc, 'TRAINED ' + STATN[arg].toUpperCase(), STATN[arg] + ' is now ' + G.st[arg] + '/10. This helps in tasks!', C.red); sfx.good(); }
  if (s.id === 'confess') {
    const k = G.pc.id === 'kanika' ? 2 : 1; spend(1);
    if (arg === 'hint') { const w = aliveNPC().sort((a, b) => G.bond[a] - G.bond[b]).slice(0, 3); result(BIGBOSS, 'THE HOUSE WHISPERS...', 'Watch out for: ' + w.map(id => byId(id).name + ' (' + Math.round(G.bond[id]) + ')').join(', ') + '. They like you the least.', C.gold); }
    if (arg === 'fans') { addFame(G.pc.id, 6 * k); result(BIGBOSS, 'THE FANS HEARD YOU', 'Your heartfelt confession touched the country. +' + 6 * k + ' fame.', C.teal); }
    if (arg === 'power') { if (!G.token && Math.random() < (k === 2 ? .6 : .35)) { G.token = true; result(BIGBOSS, 'SECRET POWER!', 'The House grants you an IMMUNITY TOKEN. It will save you from the next nomination.', C.gold); sfx.win(); } else result(BIGBOSS, 'NOT THIS TIME', '"Scout ho ya koi bhi... rules are rules." No power for you.', C.red); }
  }
}
function openMic() {
  openDialog({ who: BIGBOSS, title: 'APNA MIC PEHEN LIJIYE!', text: '"' + G.pc.name + ', aapka mic band hai. Turant pehen lijiye!" The House has caught you without your mic on.', col: C.red, timer: 3.5,
    onTimeout: () => { addFame(G.pc.id, -5); result(BIGBOSS, 'RULE BROKEN', 'You ignored The House. -5 fame. (Always wear your mic!)', C.red); hitFX(C.red, .2); sfx.bad(); },
    opts: [{ l: 'Put the mic on right now', f: () => { HS.modal = null; toast('Mic on. The House is satisfied.', C.green); sfx.good(); } }] });
}
function openLoveTemptation(e) {
  const sc = SCEN[(G.week - 1) % SCEN.length]; G.loveDone = true; say(e, 'Scout... ♥', C.pink);
  openDialog({
    who: byId('love'), title: 'HATE WANTS A MOMENT', text: sc.say, col: C.pink, timer: G.D.tmTime, onTimeout: () => loveResult('timeout'),
    opts: shuffle(sc.o).map(([l, ty]) => ({ l, f: () => loveResult(ty) }))
  });
}
function loveResult(ty) {
  const D = G.D; let title, text, col;
  if (ty === 'good') { G.trust = Math.min(100, G.trust + 8); addFame(G.pc.id, 2); title = 'LOYAL!'; text = 'Kahani smiles at her screen. +8 trust.'; col = C.green; sfx.good(); G.weekStats.loveGood = true; }
  else if (ty === 'ok') { G.trust -= 3; title = 'AWKWARD...'; text = 'Nothing happened, but Kahani noticed the hesitation. -3 trust.'; col = C.gold; sfx.tick(); }
  else if (ty === 'trap') { G.trust -= D.trap; addFame(G.pc.id, 6); title = 'IT WAS A TRAP!'; text = 'It sounded harmless, but the cameras caught everything. -' + D.trap + ' trust (+6 fame from drama).'; col = C.red; hitFX(); sfx.bad(); G.weekStats.loveBad = true; }
  else { G.trust -= D.bad; addFame(G.pc.id, 10); title = ty === 'timeout' ? 'TOO SLOW!' : 'KAHANI SAW THAT'; text = (ty === 'timeout' ? 'You froze and Hate took over the moment. ' : 'The whole country saw it. ') + '-' + D.bad + ' trust (+10 fame from drama).'; col = C.red; hitFX(); sfx.bad(); G.weekStats.loveBad = true; }
  G.trust = Math.max(0, G.trust);
  openDialog({ who: ty === 'good' ? KAHANI : byId('love'), title, text, col, opts: [{ l: 'OK', f: () => { HS.modal = null; if (G.trust <= 0) lose('trust'); } }] });
}
function openKahaniVisit() {
  G.kvisitDone = true; const k = HS.kashvi;
  openDialog({
    who: KAHANI, title: 'KAHANI IS HERE!', text: KVISIT.say, col: C.gold, timer: G.D.tmTime + 2, onTimeout: () => kv('bad'),
    opts: shuffle(KVISIT.o).map(([l, ty]) => ({ l, f: () => kv(ty) }))
  });
  function kv(ty) {
    let t, x, col;
    if (ty === 'good') { G.trust = Math.min(100, G.trust + 22); t = 'TRUE LOVE'; x = 'Kahani hugs you back. "That\'s my Scout." +22 trust.'; col = C.green; confetti(k.x, k.y - 60, 40); sfx.win(); }
    else if (ty === 'ok') { G.trust = Math.min(100, G.trust + 6); t = 'SHE WANTS TO BELIEVE YOU'; x = '"Okay... just remember who is waiting outside." +6 trust.'; col = C.gold; }
    else { G.trust -= 20; addFame(G.pc.id, 8); t = 'COLD SHOULDER'; x = 'Kahani leaves with tears in her eyes. -20 trust.'; col = C.red; hitFX(); sfx.bad(); }
    openDialog({ who: KAHANI, title: t, text: x, col, opts: [{ l: 'OK', f: () => { HS.modal = null; k.leaving = true; if (G.trust <= 0) lose('trust'); } }] });
  }
}
function openFightEvent() {
  const ids = aliveNPC(); if (ids.length < 3) return;
  let best = null, bv = 1e9; for (let i = 0; i < 12; i++) { const a = pick(ids), b = pick(ids); if (a !== b && G.nnb[a][b] < bv) { bv = G.nnb[a][b]; best = [a, b]; } }
  const [a, b] = best, A = byId(a), B = byId(b), ea = entOf(a), eb = entOf(b);
  if (ea) say(ea, pick(LINES.fight), C.red); if (eb) say(eb, pick(LINES.fight), C.red);
  hitFX(C.red, .2);
  openDialog({
    who: A, title: 'FIGHT IN THE KITCHEN!', text: A.name + ' and ' + B.name + ' are screaming at each other over kitchen duty! The whole house is watching. What do you do?', col: C.red,
    opts: [
      { l: 'Take ' + A.name + '\'s side', f: () => { addBond(a, 12); addBond(b, -12); addFame(G.pc.id, 4); result(A, 'YOU PICKED A SIDE', A.name + ' +12 bond, ' + B.name + ' -12 bond. +4 fame.', C.gold); } },
      { l: 'Take ' + B.name + '\'s side', f: () => { addBond(b, 12); addBond(a, -12); addFame(G.pc.id, 4); result(B, 'YOU PICKED A SIDE', B.name + ' +12 bond, ' + A.name + ' -12 bond. +4 fame.', C.gold); } },
      { l: 'Calm them both down', f: () => { if (Math.random() < .35 + pstat('CHR') * .05) { addBond(a, 6); addBond(b, 6); addFame(G.pc.id, 3); result(G.pc, 'PEACEMAKER', 'They hug it out. +6 bond with both.', C.green); } else { addBond(a, -5); addBond(b, -5); result(G.pc, 'BACKFIRED!', '"Tu beech mein mat aa!" -5 bond with both.', C.red); } } },
      { l: 'Grab popcorn and watch', f: () => { HS.modal = null; } }
    ]
  });
}

function drawModal(dt) {
  const m = HS.modal; m.t = (m.t || 0) + dt;
  ctx.fillStyle = 'rgba(5,2,12,.6)'; ctx.fillRect(0, 62, W, H);
  const close = () => { HS.modal = null; };
  const apOk = G.ap > 0;
  if (m.type === 'npc') {
    const e = m.npc, c = e.c, b = G.bond[c.id];
    glass(330, 130, 620, 440);
    drawPortrait(c, 430, 240, 74, { glow: G.allies.has(c.id) ? C.green : C.gold, mood: b < -25 ? 'angry' : b > 35 ? 'happy' : 'neutral' });
    goldText(c.name, 520, 182, 40, { al: 'left' }); T(c.tag, 522, 216, 16, C.dim, 'left');
    T('BOND', 522, 246, 12, C.dim, 'left', { w: 800, sh: false }); bar(522, 256, 300, 16, (b + 100) / 200, b < 0 ? C.red : C.green); T((b > 0 ? '+' : '') + Math.round(b), 832, 264, 15, '#fff', 'left', { w: 800 });
    if (e.jail) T('⛓ LOCKED IN THE DARK ROOM', 522, 294, 15, C.red, 'left', { w: 800 }); else if (G.allies.has(c.id)) T('🤝 YOUR ALLY', 522, 294, 15, C.green, 'left', { w: 800 });
    T('Fame ' + Math.round(G.fame[c.id]) + '   ·   STR ' + c.st.STR + ' END ' + c.st.END + ' MND ' + c.st.MND + ' REF ' + c.st.REF, 522, 318, 13, C.dim, 'left', { w: 600 });
    const opts = e.jail ? [['BAIL OUT', 'Free them · bond +25', 'gold', 'bail'], ['CHAT', 'Cheer them up · bond +5', 'green', 'chat'], ['ROAST', 'Fame up, bond -16', 'red', 'roast'], ['LEAVE THEM', 'Walk away', 'dark', 'close']] : [['CHAT', 'Bond +' + Math.round((8 + (pstat('CHR') - 5) * 1.2) * (G.pc.id === 'love' ? 1.5 : 1)), 'green', 'chat'], ['ROAST', 'Fame up, bond -16', 'red', 'roast'], ['GOSSIP', 'Bond +7 (risky)', 'purple', 'gossip'], ['ALLIANCE', G.allies.has(c.id) ? 'Already allies' : 'Needs bond 45+', 'teal', 'ally']];
    opts.forEach(([l, sub, th, act], i) => {
      const x = 360 + (i % 2) * 290, y = 350 + Math.floor(i / 2) * 76;
      if (button(x, y, 270, 64, l, { theme: th, sub: sub + ' · 1 action', size: 22, dis: (!apOk && act !== 'close') || (act === 'ally' && G.allies.has(c.id)), key: 'Digit' + (i + 1) })) { if (act === 'gossip') HS.modal = { type: 'gossip', npc: e }; else if (act === 'close') close(); else npcAction(e, act); }
    });
    if (!apOk) T('No actions left today', 640, 510, 14, C.red, 'center', { w: 800 });
    if (button(560, 512, 160, 44, 'CLOSE', { theme: 'dark', size: 18, key: 'Escape' })) close();
  }
  else if (m.type === 'gossip') {
    glass(300, 120, 680, 470); goldText('GOSSIP ABOUT...', 640, 165, 34); T('Tell ' + m.npc.c.name + ' a secret about someone. 30% chance they find out!', 640, 202, 15, C.dim, 'center');
    const list = aliveNPC().filter(id => id !== m.npc.id).slice(0, 12);
    list.forEach((id, i) => { const x = 330 + (i % 4) * 158, y = 230 + Math.floor(i / 4) * 96; if (button(x, y, 146, 84, '', { theme: 'dark', r: 14 })) gossip(m.npc, id); drawPortrait(byId(id), x + 34, y + 42, 26); T(byId(id).name, x + 66, y + 42, 14, '#fff', 'left', { w: 800 }); });
    if (button(560, 530, 160, 44, 'BACK', { theme: 'dark', size: 18, key: 'Escape' })) HS.modal = { type: 'npc', npc: m.npc };
  }
  else if (m.type === 'spot') {
    const s = m.spot; glass(360, 150, 560, 400); circ(640, 220, 40); fs('rgba(10,4,24,.8)', s.col, 3); T(s.icon, 640, 222, 38, '#fff', 'center', { w: 800, sh: false });
    goldText(s.label.toUpperCase(), 640, 290, 32);
    if (s.id === 'cook') { TW('Cook a feast for the whole house. Everyone likes you a little more.', 640, 330, 460, 17, '#fff', 'center'); if (button(520, 400, 240, 60, 'COOK', { sub: '+3 bond with all · 1 action', dis: !apOk, key: 'Enter' })) spotAction(s); }
    if (s.id === 'pool') { TW('Shoot a vlog by the shark pool. Pure content, pure fame.', 640, 330, 460, 17, '#fff', 'center'); if (button(520, 400, 240, 60, 'SHOOT VLOG', { theme: 'teal', sub: '+4 to +8 fame · 1 action', dis: !apOk, key: 'Enter' })) spotAction(s); }
    if (s.id === 'gym') { TW('Train one stat by +1 for the tasks ahead.', 640, 330, 460, 17, '#fff', 'center'); ['STR', 'END', 'REF'].forEach((k, i) => { if (button(390 + i * 170, 380, 160, 70, STATN[k].toUpperCase(), { theme: 'red', sub: G.st[k] + '/10 · 1 action', size: 19, dis: !apOk || G.st[k] >= 10, key: 'Digit' + (i + 1) })) spotAction(s, k); }); }
    if (s.id === 'confess') { TW('"Aap Confession Room mein hain." What do you want?', 640, 326, 480, 17, '#fff', 'center'); [['HINT', 'Who dislikes you?', 'hint', 'gold'], ['TALK TO FANS', '+6 fame', 'fans', 'teal'], ['SECRET POWER', 'Immunity chance', 'power', 'purple']].forEach(([l, sub, a, th], i) => { if (button(380 + i * 176, 380, 166, 70, l, { theme: th, sub: sub + ' · 1 action', size: 17, dis: !apOk, key: 'Digit' + (i + 1) })) spotAction(s, a); }); }
    if (s.id === 'r2x') {
      const al = aliveNPC(), byB = al.slice().sort((a, b) => G.bond[a] - G.bond[b]), foe = byB[0], fr = byB[byB.length - 1];
      if (G.r2xUsed) TW('The Twist Room can only be used ONCE per game. Its door is sealed now.', 640, 336, 460, 17, '#fff', 'center');
      else {
        TW('Twist: TAKE a life from your biggest rival (' + byId(foe).name + '), or GIVE one of yours to your closest friend (' + byId(fr).name + '). Once per game.', 640, 326, 480, 16, '#fff', 'center');
        if (button(380, 400, 250, 66, 'TAKE A LIFE', { theme: 'red', sub: '+1 life · fame -6 · 2 actions', size: 20, dis: G.ap < 2, key: 'Digit1' })) { G.r2xUsed = true; G.lives++; addFame(G.pc.id, -6); addBond(foe, -30); spend(2); result(byId(foe), 'LIFE TAKEN!', 'You took a life from ' + byId(foe).name + '. +1 life - but the house calls it selfish (fame -6, ' + byId(foe).name + ' bond -30).', C.red); hitFX(C.red, .2); sfx.bad(); }
        if (button(650, 400, 250, 66, 'GIVE A LIFE', { theme: 'green', sub: G.lives > 0 ? '-1 life · fame +10 · 2 actions' : 'You have no life to give', size: 20, dis: G.ap < 2 || G.lives <= 0, key: 'Digit2' })) { G.r2xUsed = true; G.lives--; addFame(G.pc.id, 10); addBond(fr, 40); G.allies.add(fr); spend(2); result(byId(fr), 'LIFE GIVEN!', 'You gave a life to ' + byId(fr).name + '. The country salutes you: +10 fame, and ' + byId(fr).name + ' is now your ally.', C.green); confetti(640, 300, 50); sfx.win(); }
      }
    }
    if (s.id === 'fame') { HS.modal = { type: 'bonds' }; return; }
    if (s.id === 'sleep') { HS.modal = { type: 'sleep' }; return; }
    if (button(560, 484, 160, 44, 'CLOSE', { theme: 'dark', size: 18, key: 'Escape' })) close();
  }
  else if (m.type === 'bonds') {
    glass(140, 90, 1000, 560); goldText('WALL OF FAME', 640, 132, 38); T('Bonds with you · fame with the fans', 640, 166, 15, C.dim, 'center');
    aliveNPC().forEach((id, i) => { const c = byId(id), x = 170 + (i % 4) * 240, y = 192 + Math.floor(i / 4) * 106, b = G.bond[id]; glass(x, y, 226, 96, { r: 14, noShadow: true, lw: G.allies.has(id) ? 3 : 1.5, b1: G.allies.has(id) ? '#3ee08f' : '#7a5a2a', b2: G.allies.has(id) ? '#138a50' : '#3a2a10' }); drawPortrait(c, x + 44, y + 48, 32, { mood: b < -25 ? 'angry' : b > 35 ? 'happy' : 'neutral' }); T(c.name, x + 86, y + 26, 15, '#fff', 'left', { w: 800 }); bar(x + 86, y + 42, 124, 11, (b + 100) / 200, b < 0 ? C.red : C.green); T('Bond ' + Math.round(b) + (G.allies.has(id) ? ' · ALLY' : ''), x + 86, y + 66, 12, G.allies.has(id) ? C.green : C.dim, 'left', { w: 700 }); T('Fame ' + Math.round(G.fame[id]), x + 86, y + 82, 12, C.teal, 'left', { w: 700 }); });
    if (button(560, 590, 160, 44, 'CLOSE', { theme: 'dark', size: 18, key: ['Escape', 'KeyB'] })) close();
  }
  else if (m.type === 'sleep') {
    glass(400, 200, 480, 280); goldText('LIGHTS OUT?', 640, 250, 40);
    TW(G.ap > 0 ? 'You still have ' + G.ap + ' action' + (G.ap > 1 ? 's' : '') + ' left. End the day anyway?' : 'Great day! Time for the CAPTAINCY TASK.', 640, 300, 400, 18, '#fff', 'center');
    if (button(430, 384, 200, 60, 'END DAY', { key: 'Enter' })) { HS.modal = null; afterHouse(); }
    if (button(650, 384, 200, 60, 'NOT YET', { theme: 'dark', key: 'Escape' })) close();
  }
  else if (m.type === 'dialog') dialogBox(m);
}

/* generic dialog: portrait + text + options (+ optional timer) */
function dialogBox(m) {
  const y0 = 300; glass(90, y0, 1100, 390, { b1: m.col || '#ffe08a', b2: shade(m.col || '#f7c948', -.4) });
  const who = m.who; if (who) drawPortrait(who, 210, y0 + 110, 84, { glow: m.col, mood: m.col === C.red ? 'sad' : m.col === C.pink ? 'love' : 'happy' });
  if (who) T(who.name, 210, y0 + 214, 18, m.col || '#fff', 'center', { w: 800, f: FH });
  goldText(m.title || '', 330, y0 + 44, 32, { al: 'left', grad: m.col === C.pink ? PINKGRAD : m.col === C.red ? REDGRAD : undefined });
  const shown = m.text.slice(0, Math.floor(m.t * 70));
  TW(shown, 330, y0 + 92, 820, 21, '#fff', 'left', { w: 600 });
  if (m.timer) { const left = m.timer - m.t; bar(330, y0 + 192, 820, 12, left / m.timer, left < 1.5 ? C.red : C.gold); T(Math.max(0, left).toFixed(1) + 's', 1160, y0 + 198, 13, '#fff', 'right', { w: 800 }); if (left <= 0) { m.timer = 0; m.onTimeout && m.onTimeout(); return; } }
  const n = m.opts.length, cols = n > 2 ? 2 : n, bw = n === 1 ? 240 : 400, gx = n === 1 ? 640 - bw / 2 : 330;
  m.opts.forEach((op, i) => {
    const x = n === 1 ? gx : gx + (i % cols) * (bw + 20), y = y0 + 222 + Math.floor(i / cols) * 76;
    if (button(x, y, bw, 64, op.l, { theme: n === 1 ? 'gold' : 'dark', wrap: true, size: 17, key: n === 1 ? ['Enter', 'Space'] : 'Digit' + (i + 1) })) op.f();
  });
}
