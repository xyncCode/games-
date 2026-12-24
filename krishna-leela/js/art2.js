'use strict';
/* =========================================================
   art2.js - Krishna Leela: characters of Vraj, cows, demons,
   props and painted backgrounds of Gokul, Vrindavan, Mathura
   ========================================================= */
Object.assign(LOOK, {
  krishna: { name: _t('Bal Krishna'), skin: '#3d5fae', dhoti: '#f7c21a', sash: '#e8601a', border: '#e8431a', crown: 'mor', hair: '#0e0806', tilak: 1, weapon: 'flute', garland: 1, head: 1.3 },
  krishna_teen: { name: _t('Krishna'), skin: '#3d5fae', dhoti: '#f7c21a', sash: '#e8601a', border: '#e8431a', crown: 'mor', hair: '#0e0806', tilak: 1, weapon: 'flute', garland: 1, head: 1.14 },
  balarama: { name: _t('Balarama'), skin: '#f2dcc4', dhoti: '#2a4aa8', sash: '#f7c948', border: '#f7c948', crown: 'small', hair: '#120a06', tilak: 1, head: 1.28 },
  balarama_teen: { name: _t('Balarama'), skin: '#f2dcc4', dhoti: '#2a4aa8', sash: '#f7c948', border: '#f7c948', crown: 'small', hair: '#120a06', tilak: 1, head: 1.12, bulk: 1.05 },
  yashoda: { name: _t('Maiya Yashoda'), female: 1, skin: '#e8b48a', saree: '#e8431a', blouse: '#2a8a4a', border: '#ffd76a', hair: '#140a06', bindi: 1 },
  nanda: { name: _t('Nanda Baba'), skin: '#e0a878', dhoti: '#f2e6c8', sash: '#e8781e', hair: '#d8d0c8', beard: '#ece6de', mustache: '#ece6de', long: 1 },
  vasudeva: { name: _t('Vasudeva'), skin: '#d8a47a', dhoti: '#efe6cc', sash: '#c8890e', hair: '#1a0c06', beard: '#1a0c06', mustache: '#1a0c06', long: 1 },
  devaki: { name: _t('Mata Devaki'), female: 1, skin: '#f0c4a0', saree: '#7a2a9a', blouse: '#f6c12e', border: '#ffd76a', hair: '#140a06', bindi: 1 },
  gopa: { name: _t('Sridama'), skin: '#e0a070', dhoti: '#f2e6c8', sash: '#3aa04a', hair: '#140a06', head: 1.3 },
  gopa2: { name: _t('Subala'), skin: '#c88a5a', dhoti: '#ff9f40', sash: '#e84a8a', hair: '#140a06', head: 1.3 },
  gopa3: { name: _t('Madhumangal'), skin: '#d89a6a', dhoti: '#9ad0ff', sash: '#f7c948', hair: '#140a06', head: 1.3 },
  gopi: { name: _t('Gopi'), female: 1, skin: '#f0c09a', saree: '#ff5d8f', blouse: '#ffd23a', border: '#ffe9a0', hair: '#140a06', bindi: 1 },
  gopi2: { name: _t('Gopi'), female: 1, skin: '#e8b08a', saree: '#1aa0a0', blouse: '#ff8a1f', border: '#ffe9a0', hair: '#140a06', bindi: 1 },
  gopi3: { name: _t('Gopi'), female: 1, skin: '#f4caa4', saree: '#ff8a1f', blouse: '#7a2a9a', border: '#ffe9a0', hair: '#140a06', bindi: 1 },
  radha: { name: _t('Radha'), female: 1, skin: '#f6d0a8', saree: '#d0103a', blouse: '#f6c12e', border: '#ffd76a', hair: '#140a06', bindi: 1, crown: 'small' },
  kansa: { name: _t('King Kansa'), skin: '#b07a5a', dhoti: '#4a0a1a', sash: '#ffb300', crown: 'tall', hair: '#0c0606', mustache: '#0c0606', armor: 1, bulk: 1.15, weapon: 'sword' },
  chanura: { name: _t('Chanura'), skin: '#9a6040', dhoti: '#3a1a0a', sash: '#c8260a', hair: '#0c0606', mustache: '#0c0606', bulk: 1.42 },
  mushtika: { name: _t('Mushtika'), skin: '#8a5a3a', dhoti: '#1a2a3a', sash: '#c8890e', hair: '#0c0606', mustache: '#0c0606', bulk: 1.3 },
  sentry: { name: _t('Guard'), skin: '#a07050', dhoti: '#3a2a5a', sash: '#a03a1a', hair: '#0a0806', mustache: '#0a0806', weapon: 'spear', crown: 'small' },
  akrura: { name: _t('Akrura'), skin: '#d6a070', dhoti: '#f2e6c8', sash: '#3a7ac8', hair: '#8a7a6a', beard: '#efe8e0', mustache: '#efe8e0', long: 1 },
  celestial: { name: _t('Nalakuvara'), skin: '#ffe0b0', dhoti: '#ffffff', sash: '#7ad0ff', crown: 'tall', hair: '#3a2a10', tilak: 1 },
  celestial2: { name: _t('Manigriva'), skin: '#ffd8a8', dhoti: '#ffffff', sash: '#ff9ad0', crown: 'tall', hair: '#3a2a10', tilak: 1 },
});

/* ---------------- cows of Vraj ---------------- */
const COW_COATS = [['#f6f0e4', '#9a6a3a'], ['#f2e6d0', '#5a3a24'], ['#e8d2b0', '#b07a3a'], ['#fbf7ee', '#2a2a2a'], ['#d8b890', '#8a5a2a']];
function drawCow(x, y, s, t, o = {}) {
  const dir = o.dir || 1, walk = o.walk || 0, [base, patch] = COW_COATS[(o.coat || 0) % COW_COATS.length], ol = shade(base, -.6);
  ctx.save(); ctx.translate(x, y); if (o.alpha != null) ctx.globalAlpha *= o.alpha;
  ell(0, 2, 60 * s, 8 * s); ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.fill();
  ctx.scale(s * dir, s);
  const ph = t * 8 + (o.ph || 0), by = -70 + (walk ? -Math.abs(Math.sin(ph)) * 2.5 : Math.sin(t * 1.6) * .6), gz = clamp(o.graze || 0, 0, 1);
  const leg = (lx, p, far) => { const a = walk ? Math.sin(ph + p) * .42 : 0, kx = lx + Math.sin(a) * 26, ky = by + 14 + Math.cos(a) * 26, a2 = walk ? a * .25 - Math.max(0, Math.sin(ph + p + 1)) * .5 : 0, hx = kx + Math.sin(a2) * 30, hy = ky + Math.cos(a2) * 30; const c = far ? shade(base, -.18) : base; limb([[lx, by + 8], [kx, ky], [hx, Math.min(0, hy)]], 11, 7, c, ol); ctx.fillStyle = '#3a2a1a'; ell(hx + 2, Math.min(0, hy) - 1, 5.5, 3.5); ctx.fill(); };
  leg(-30, Math.PI, true); leg(38, 0, true);
  // tail
  const tw = Math.sin(t * 2.2 + (o.ph || 0)) * 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-50, by - 10); ctx.quadraticCurveTo(-62, by + 10, -58 + tw, by + 40); ctx.lineWidth = 3.5; ctx.strokeStyle = ol; ctx.stroke(); ell(-58 + tw, by + 45, 4, 8); ctx.fillStyle = '#2a1a10'; ctx.fill();
  // body
  ell(0, by, 54, 25); ctx.fillStyle = lg(0, by - 25, 0, by + 25, [shade(base, .1), base, shade(base, -.16)]); ctx.fill();
  ctx.save(); ell(0, by, 54, 25); ctx.clip(); const R = seeded(31 + (o.coat || 0) * 7); ctx.fillStyle = patch; for (let i = 0; i < 3; i++) { ell(-36 + R() * 70, by - 18 + R() * 24, 12 + R() * 12, 9 + R() * 8, R() * 2); ctx.fill(); } ctx.restore();
  ell(0, by, 54, 25); ctx.lineWidth = 2; ctx.strokeStyle = ol; ctx.stroke();
  ell(28, by - 20, 15, 10); ctx.fillStyle = base; ctx.fill(); ctx.stroke();                       // hump
  if (!o.calf) { ell(-8, by + 23, 10, 6); ctx.fillStyle = '#eaa8a0'; ctx.fill(); }
  leg(-38, 0, false); leg(30, Math.PI, false);
  // neck + head (lowered while grazing)
  const hx = lerp(70, 72, gz), hy = lerp(by - 16, by + 30, gz), ha = lerp(.35, 1.25, gz);
  ctx.beginPath(); ctx.moveTo(34, by - 18); ctx.quadraticCurveTo(lerp(58, 64, gz), lerp(by - 26, by - 6, gz), hx - 6, hy - 6); ctx.lineTo(hx - 2, hy + 10); ctx.quadraticCurveTo(lerp(52, 58, gz), lerp(by + 4, by + 22, gz), 40, by + 12); ctx.closePath(); ctx.fillStyle = base; ctx.fill(); ctx.strokeStyle = ol; ctx.lineWidth = 2; ctx.stroke();
  if (!o.calf) { ctx.beginPath(); ctx.moveTo(50, by - 12); ctx.quadraticCurveTo(54, by + 6, 60, by + 8); ctx.lineWidth = 2; ctx.strokeStyle = '#c8260a'; ctx.stroke(); circ(58, by + 12, 4.5); ctx.fillStyle = goldFill(by + 8, by + 17); ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = '#6a4004'; ctx.stroke(); }
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(ha - .35);
  ell(4, 2, 16, 11, .5); ctx.fillStyle = base; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = ol; ctx.stroke();
  ell(15, 10, 8, 7); ctx.fillStyle = '#e8b0a8'; ctx.fill(); ctx.lineWidth = 1.4; ctx.stroke(); circ(18, 9, 1.4); ctx.fillStyle = '#5a2a2a'; ctx.fill();
  ell(-6, -4, 9, 4, -.5); ctx.fillStyle = shade(base, -.1); ctx.fill(); ctx.stroke();                            // ear
  if (!o.calf) { ctx.beginPath(); ctx.moveTo(-1, -8); ctx.quadraticCurveTo(0, -24, 9, -26); ctx.lineWidth = 3.4; ctx.strokeStyle = '#d8c8a0'; ctx.stroke(); ctx.beginPath(); ctx.moveTo(4, -8); ctx.quadraticCurveTo(8, -20, 15, -20); ctx.lineWidth = 3; ctx.stroke(); }
  const blink = (t + (o.ph || 0)) % 5 < .12; if (!blink) { circ(6, -2, 2.6); ctx.fillStyle = '#1a0a04'; ctx.fill(); circ(6.8, -2.8, .9); ctx.fillStyle = '#fff'; ctx.fill(); }
  circ(10, -9, 2.2); ctx.fillStyle = '#e8431a'; ctx.fill();                                                  // tilak on the forehead
  ctx.restore();
  ctx.restore();
}

/* ---------------- matki: clay pot of butter on a rope sling ---------------- */
function drawPot(x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (o.rope) { ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 2; for (const dx of [-24, -8, 8, 24]) { ctx.beginPath(); ctx.moveTo(dx, 4); ctx.lineTo(dx * .1, -o.rope / s); ctx.stroke(); } ctx.beginPath(); ctx.ellipse(0, 6, 28, 8, 0, 0, Math.PI); ctx.stroke(); }
  if (o.wobble) ctx.rotate(Math.sin(CLOCK * 20) * o.wobble);
  ctx.beginPath(); ctx.moveTo(-14, -24); ctx.quadraticCurveTo(-34, -18, -32, 4); ctx.quadraticCurveTo(-28, 30, 0, 32); ctx.quadraticCurveTo(28, 30, 32, 4); ctx.quadraticCurveTo(34, -18, 14, -24); ctx.closePath();
  ctx.fillStyle = lg(-32, 0, 32, 0, ['#7a3a12', '#c8703a', '#e8904a', '#8a4214']); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#3a1404'; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,230,170,.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-30, -2); ctx.quadraticCurveTo(0, 6, 30, -2); ctx.stroke(); ctx.setLineDash([2, 4]); ctx.beginPath(); ctx.moveTo(-31, 8); ctx.quadraticCurveTo(0, 16, 31, 8); ctx.stroke(); ctx.setLineDash([]);
  ell(0, -25, 16, 5); ctx.fillStyle = '#5a2208'; ctx.fill(); ctx.strokeStyle = '#3a1404'; ctx.lineWidth = 2; ctx.stroke();
  const f = o.full == null ? 1 : o.full; if (f > .02) { ell(0, -26 - f * 6, 13 * (.6 + f * .4), 4 + f * 5); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.strokeStyle = '#e8dcc0'; ctx.lineWidth = 1; ctx.stroke(); }
  ctx.restore();
}

/* ---------------- naga hood (Kaliya, Sheshanaga) ---------------- */
function nagaHood(x, y, r, t, o = {}) {
  const col = o.col || '#1e4a52', lt = o.light || '#8ad0b0';
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); if (o.squash) ctx.scale(1 + o.squash * .2, 1 - o.squash * .25);
  if (o.lit) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rg(0, -r * .3, r * .3, r * 2, [hexA(o.lit, .6), hexA(o.lit, 0)]); ctx.fillRect(-r * 2.2, -r * 2.4, r * 4.4, r * 4.4); ctx.restore(); }
  ctx.beginPath(); ctx.moveTo(-r * .32, r * .9); ctx.quadraticCurveTo(-r * 1.15, r * .1, -r * .9, -r * .7); ctx.quadraticCurveTo(-r * .5, -r * 1.25, 0, -r * 1.2); ctx.quadraticCurveTo(r * .5, -r * 1.25, r * .9, -r * .7); ctx.quadraticCurveTo(r * 1.15, r * .1, r * .32, r * .9); ctx.closePath();
  ctx.fillStyle = lg(0, -r * 1.2, 0, r, [shade(col, .2), col, shade(col, -.35)]); ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = shade(col, -.6); ctx.stroke();
  ell(0, -r * .05, r * .42, r * .72); ctx.fillStyle = hexA(lt, .85); ctx.fill();
  ctx.strokeStyle = shade(col, -.5); ctx.lineWidth = 1.2; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-r * .38, -r * .45 + i * r * .28); ctx.quadraticCurveTo(0, -r * .32 + i * r * .28, r * .38, -r * .45 + i * r * .28); ctx.stroke(); }
  const ey = -r * .72; for (const sx of [-1, 1]) { ell(sx * r * .36, ey, r * .16, r * .11, sx * .3); ctx.fillStyle = o.eye || '#ffd23f'; ctx.fill(); ell(sx * r * .36, ey, r * .05, r * .1); ctx.fillStyle = '#300'; ctx.fill(); }
  if (o.tongue !== false && Math.sin(t * 6 + x) > .3) { ctx.beginPath(); ctx.moveTo(0, -r * .5); ctx.lineTo(0, -r * .2); ctx.moveTo(0, -r * .2); ctx.lineTo(-r * .08, -r * .05); ctx.moveTo(0, -r * .2); ctx.lineTo(r * .08, -r * .05); ctx.lineWidth = 2; ctx.strokeStyle = '#ff3a4a'; ctx.stroke(); }
  if (o.gem) jewel(0, -r * 1.02, r * .13, o.gem);
  ctx.restore();
}
function drawShesha(x, y, s, t) {          // five-hooded Sheshanaga sheltering the basket
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-70, 40); ctx.quadraticCurveTo(-80, -40, -30, -90); ctx.lineWidth = 22; ctx.strokeStyle = '#3a5a8a'; ctx.stroke(); ctx.lineWidth = 15; ctx.strokeStyle = '#6a8ac0'; ctx.stroke();
  for (let i = -2; i <= 2; i++) { const a = i * .36, hx = Math.sin(a) * 70, hy = -96 - Math.cos(a) * 38 + Math.abs(i) * 8; ctx.beginPath(); ctx.moveTo(-30, -84); ctx.quadraticCurveTo(hx * .5, -96, hx, hy + 14); ctx.lineWidth = 11; ctx.strokeStyle = '#4a6a9a'; ctx.stroke(); }
  for (const i of [-2, 2, -1, 1, 0]) { const a = i * .36, hx = Math.sin(a) * 70, hy = -96 - Math.cos(a) * 38 + Math.abs(i) * 8; nagaHood(hx, hy, 24, t, { col: '#4a6aa0', light: '#d8e8ff', rot: a * .7, eye: '#fff3b0', tongue: false, gem: i === 0 ? '#e0142a' : null }); }
  ctx.restore();
}
function drawBasket(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  circ(-2, -14, 11); ctx.fillStyle = '#3d5fae'; ctx.fill(); ctx.lineWidth = 1.4; ctx.strokeStyle = '#1a2a5a'; ctx.stroke();       // baby Krishna
  ctx.beginPath(); ctx.arc(-2, -16, 11.5, Math.PI * 1.05, Math.PI * 1.95); ctx.fillStyle = '#120a06'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(1, -10); ctx.quadraticCurveTo(3, -8, 5, -10); ctx.lineWidth = 1.2; ctx.strokeStyle = '#ffb0b0'; ctx.stroke(); circ(2, -15, 1.1); ctx.fillStyle = '#000'; ctx.fill(); circ(-6, -15, 1.1); ctx.fill();
  ctx.save(); ctx.translate(-6, -26); ctx.rotate(-.4); ell(0, -6, 3, 6); ctx.fillStyle = '#2a9a5a'; ctx.fill(); ell(0, -6, 1.6, 3); ctx.fillStyle = '#1a2a8a'; ctx.fill(); ctx.restore();
  ctx.fillStyle = '#f7c21a'; ell(-2, -2, 18, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-38, -6); ctx.quadraticCurveTo(-34, 16, 0, 18); ctx.quadraticCurveTo(34, 16, 38, -6); ctx.closePath(); ctx.fillStyle = lg(0, -6, 0, 18, ['#e8c070', '#a87830']); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#5a3a14'; ctx.stroke();
  ctx.strokeStyle = 'rgba(90,58,20,.55)'; ctx.lineWidth = 1.2; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(-32 + i * 8, -4); ctx.lineTo(-30 + i * 7.5, 14); ctx.stroke(); }
  ell(0, -6, 38, 5); ctx.strokeStyle = '#6a4418'; ctx.lineWidth = 3; ctx.stroke();
  ctx.restore();
}

/* ---------------- Bakasura, the crane demon ---------------- */
function drawCrane(x, y, s, t, o = {}) {
  const dir = o.dir || 1, flap = o.flap == null ? Math.sin(t * 7) : o.flap;
  const hx = o.hx != null ? o.hx : x + 150 * s * dir, hy = o.hy != null ? o.hy : y - 60 * s, ba = o.ba != null ? o.ba : (dir > 0 ? .2 : Math.PI - .2);
  ctx.save(); if (o.flash > 0 && HAS_FILTER) ctx.filter = `brightness(${(1 + o.flash * 4).toFixed(2)})`;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
  ctx.strokeStyle = '#c86a1a'; ctx.lineWidth = 5; ctx.lineCap = 'round'; for (const lx of [-10, 12]) { ctx.beginPath(); ctx.moveTo(lx, 30); ctx.lineTo(lx - 26, 90); ctx.lineTo(lx - 40, 96); ctx.moveTo(lx - 26, 90); ctx.lineTo(lx - 22, 102); ctx.stroke(); }
  ctx.save(); ctx.scale(1, .9); ctx.beginPath(); ctx.moveTo(-20, -10); ctx.quadraticCurveTo(-60, -80 - flap * 70, -170, -60 - flap * 110); ctx.quadraticCurveTo(-110, -20 - flap * 30, -30, 14); ctx.closePath(); ctx.fillStyle = '#b8c4cc'; ctx.fill(); ctx.strokeStyle = '#4a5a64'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
  ctx.beginPath(); ctx.moveTo(-120, 0); ctx.quadraticCurveTo(-60, -50, 40, -26); ctx.quadraticCurveTo(80, -8, 60, 20); ctx.quadraticCurveTo(0, 46, -90, 22); ctx.closePath(); ctx.fillStyle = lg(0, -40, 0, 40, ['#ffffff', '#dfe8ee', '#9aaab4']); ctx.fill(); ctx.strokeStyle = '#4a5a64'; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.fillStyle = '#2a343a'; poly([[-120, 0], [-170, -14], [-162, 8], [-176, 20], [-110, 18]]); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-10, -18); ctx.quadraticCurveTo(-40, -60 + flap * 50, -150, -40 + flap * 80); ctx.quadraticCurveTo(-90, 0 + flap * 20, -20, 16); ctx.closePath(); ctx.fillStyle = '#e8eef2'; ctx.fill(); ctx.strokeStyle = '#4a5a64'; ctx.stroke();
  ctx.restore();
  // neck to head (world space so the engine can aim the strike)
  const nx = x + 50 * s * dir, ny = y - 18 * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(nx, ny); ctx.bezierCurveTo(nx + 40 * s * dir, ny - 80 * s, hx - Math.cos(ba) * 70 * s, hy - Math.sin(ba) * 70 * s - 30 * s, hx, hy);
  ctx.lineWidth = 22 * s; ctx.strokeStyle = '#4a5a64'; ctx.stroke(); ctx.lineWidth = 17 * s; ctx.strokeStyle = '#f2f6f8'; ctx.stroke();
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(ba); ctx.scale(s, s);
  const op = o.open || 0; ctx.fillStyle = '#e8701a'; ctx.strokeStyle = '#6a2a04'; ctx.lineWidth = 2;
  ctx.save(); ctx.rotate(-op * .25); poly([[8, -8], [150, -2], [8, 2]]); ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.save(); ctx.rotate(op * .25); poly([[8, 2], [146, 2], [8, 9]]); ctx.fillStyle = '#c85a10'; ctx.fill(); ctx.stroke(); ctx.restore();
  circ(0, 0, 17); ctx.fillStyle = '#f6f8fa'; ctx.fill(); ctx.strokeStyle = '#4a5a64'; ctx.stroke(); ctx.fillStyle = '#c8261a'; ell(-4, -10, 12, 4, -.2); ctx.fill();
  circ(4, -4, 4.5); ctx.fillStyle = '#ffd23f'; ctx.fill(); circ(5, -4, 2); ctx.fillStyle = '#600'; ctx.fill();
  ctx.restore(); ctx.restore();
  return { tip: [hx + Math.cos(ba) * 150 * s, hy + Math.sin(ba) * 150 * s] };
}

/* ---------------- Kuvalayapida, Kansa's war elephant ---------------- */
function drawElephant(x, y, s, t, o = {}) {
  const dir = o.dir || 1, run = o.run || 0, ph = t * (run ? 9 : 2);
  ctx.save(); ctx.translate(x, y); ell(0, 2, 150 * s, 14 * s); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fill(); ctx.scale(s * dir, s);
  if (o.flash > 0 && HAS_FILTER) ctx.filter = `brightness(${(1 + o.flash * 4).toFixed(2)})`;
  const g = '#7d7f8c', gd = '#4a4c58', by = -150 + (run ? Math.abs(Math.sin(ph)) * -5 : 0);
  const leg = (lx, p, far) => { const a = run ? Math.sin(ph + p) * .35 : 0; ctx.save(); ctx.translate(lx, by + 40); ctx.rotate(a); rr(-20, 0, 40, 112 - by - 150 + (run ? 0 : 0), 14); ctx.fillStyle = far ? shade(g, -.18) : g; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = gd; ctx.stroke(); ctx.fillStyle = '#d8d0c0'; for (let k = 0; k < 3; k++) { circ(-10 + k * 10, 108 - by - 150, 4); ctx.fill(); } ctx.restore(); };
  leg(-70, Math.PI, true); leg(60, 0, true);
  ctx.beginPath(); ctx.moveTo(-120, by + 40); ctx.quadraticCurveTo(-140, by - 50, -60, by - 80); ctx.quadraticCurveTo(40, by - 100, 100, by - 60); ctx.quadraticCurveTo(130, by, 100, by + 50); ctx.quadraticCurveTo(0, by + 76, -120, by + 40); ctx.closePath(); ctx.fillStyle = lg(0, by - 100, 0, by + 70, [shade(g, .15), g, shade(g, -.2)]); ctx.fill(); ctx.lineWidth = 2.4; ctx.strokeStyle = gd; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-122, by - 6); ctx.quadraticCurveTo(-150, by + 30, -140, by + 60); ctx.lineWidth = 4; ctx.strokeStyle = gd; ctx.stroke();
  // caparison
  ctx.beginPath(); ctx.moveTo(-90, by - 70); ctx.quadraticCurveTo(0, by - 96, 70, by - 70); ctx.lineTo(60, by + 10); ctx.quadraticCurveTo(-10, by + 30, -80, by + 10); ctx.closePath(); ctx.fillStyle = lg(0, by - 90, 0, by + 20, ['#c8261a', '#8a0a10']); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#f7c948'; ctx.stroke();
  for (let i = 0; i < 7; i++) { circ(-70 + i * 21, by + 14 + Math.sin(i) * 3, 4); ctx.fillStyle = '#f7c948'; ctx.fill(); }
  jewel(-10, by - 40, 8, '#1aa06a');
  leg(-90, 0, false); leg(40, Math.PI, false);
  // head, ear, tusk, trunk
  const hx = 120, hy = by - 40, sw = Math.sin(t * (run ? 6 : 1.6)) * (run ? .25 : .12) + (o.raise || 0);
  ctx.save(); ctx.translate(hx + 50, hy + 30); ctx.rotate(sw); ctx.beginPath(); ctx.moveTo(-10, 0); ctx.bezierCurveTo(10, 60, -10, 120, 20, 150); ctx.quadraticCurveTo(34, 160, 40, 146); ctx.bezierCurveTo(14, 120, 30, 60, 22, -4); ctx.closePath(); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = gd; ctx.stroke(); ctx.strokeStyle = hexA(gd, .5); ctx.lineWidth = 1.2; for (let i = 1; i < 9; i++) { ctx.beginPath(); ctx.moveTo(-4 + i * 1.5, i * 16); ctx.lineTo(20 + i * 1.5, i * 16 - 3); ctx.stroke(); } ctx.restore();
  circ(hx, hy, 58); ctx.fillStyle = lg(hx - 58, 0, hx + 58, 0, [shade(g, -.1), shade(g, .12), g]); ctx.fill(); ctx.lineWidth = 2.4; ctx.strokeStyle = gd; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(hx - 8, hy - 70); ctx.quadraticCurveTo(hx + 50, hy - 72, hx + 40, hy - 24); ctx.lineTo(hx + 4, hy - 30); ctx.closePath(); ctx.fillStyle = goldFill(hy - 72, hy - 24); ctx.fill(); ctx.strokeStyle = '#6a4004'; ctx.lineWidth = 1.5; ctx.stroke(); jewel(hx + 22, hy - 46, 6);
  const ef = Math.sin(t * (run ? 8 : 2.4)) * 8; ctx.beginPath(); ctx.moveTo(hx - 30, hy - 40); ctx.quadraticCurveTo(hx - 92 - ef, hy - 30, hx - 80 - ef, hy + 40); ctx.quadraticCurveTo(hx - 50, hy + 70, hx - 24, hy + 30); ctx.closePath(); ctx.fillStyle = shade(g, -.08); ctx.fill(); ctx.strokeStyle = gd; ctx.lineWidth = 2; ctx.stroke();
  if (!o.noTusk) { ctx.beginPath(); ctx.moveTo(hx + 36, hy + 34); ctx.quadraticCurveTo(hx + 86, hy + 60, hx + 110, hy + 30); ctx.quadraticCurveTo(hx + 84, hy + 50, hx + 44, hy + 22); ctx.closePath(); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.strokeStyle = '#8a7a5a'; ctx.lineWidth = 1.5; ctx.stroke(); }
  circ(hx + 26, hy - 8, 5); ctx.fillStyle = o.dazed ? '#fff' : '#1a0a04'; ctx.fill(); if (!o.dazed) { ctx.beginPath(); ctx.moveTo(hx + 16, hy - 18); ctx.lineTo(hx + 36, hy - 12); ctx.lineWidth = 3; ctx.strokeStyle = gd; ctx.stroke(); }
  ctx.filter = 'none';
  if (o.dazed) { for (let i = 0; i < 4; i++) { const a = t * 4 + i * 1.57; ctx.fillStyle = '#ffe27a'; star4(hx + Math.cos(a) * 50, hy - 90 + Math.sin(a) * 14, 9); } }
  ctx.restore();
}

/* ---------------- ulukhal mortar, Govardhan, nature ---------------- */
function drawMortar(x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(o.rot || 0);
  ell(0, 2, 40, 8); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(-30, -18); ctx.quadraticCurveTo(-14, -34, -18, -52); ctx.lineTo(-34, -70); ctx.lineTo(34, -70); ctx.lineTo(18, -52); ctx.quadraticCurveTo(14, -34, 30, -18); ctx.lineTo(34, 0); ctx.closePath();
  ctx.fillStyle = lg(-34, 0, 34, 0, ['#5a3a1a', '#9a6a3a', '#b8844a', '#6a4220']); ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = '#2a1608'; ctx.stroke();
  ell(0, -70, 34, 9); ctx.fillStyle = '#3a2410'; ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(40,20,8,.45)'; ctx.lineWidth = 1.2; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-26 + i * 13, -6); ctx.lineTo(-20 + i * 10, -64); ctx.stroke(); }
  ctx.strokeStyle = '#e8d8a8'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.ellipse(0, -40, 19, 6, 0, 0, TAU); ctx.stroke();
  ctx.restore();
}
function drawGovardhan(x, y, s, t, o = {}) {      // base rests at (x, y), lifted on Krishna's little finger
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(o.tilt || 0);
  ctx.save(); ctx.translate(0, 8); ctx.scale(1, .5); circ(0, 0, 300); ctx.restore();
  ctx.beginPath(); ctx.ellipse(0, 6, 300, 26, 0, 0, Math.PI); ctx.fillStyle = lg(0, 0, 0, 34, ['#5a3a1a', '#2a1a0a']); ctx.fill();
  ctx.strokeStyle = '#3a2410'; ctx.lineWidth = 2; for (let i = 0; i < 16; i++) { const rx = -260 + i * 35; ctx.beginPath(); ctx.moveTo(rx, 14); ctx.quadraticCurveTo(rx + 6, 34 + (i % 3) * 8, rx - 2, 44 + (i % 4) * 7); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-305, 6); ctx.lineTo(-250, -70); ctx.lineTo(-190, -110); ctx.lineTo(-120, -200); ctx.lineTo(-60, -180); ctx.lineTo(0, -250); ctx.lineTo(70, -205); ctx.lineTo(140, -215); ctx.lineTo(210, -120); ctx.lineTo(260, -80); ctx.lineTo(305, 6); ctx.closePath();
  ctx.fillStyle = lg(0, -250, 0, 10, ['#8ab06a', '#4a7a3a', '#3a5a2a', '#5a4a2a']); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#1e3018'; ctx.stroke();
  ctx.fillStyle = 'rgba(120,100,70,.55)'; for (const [rx, ry, rw] of [[-150, -100, 50], [40, -140, 60], [180, -70, 46], [-60, -40, 70], [110, -30, 50]]) { poly([[rx - rw / 2, ry + 16], [rx - rw / 4, ry - 10], [rx + rw / 3, ry - 14], [rx + rw / 2, ry + 16]]); ctx.fill(); }
  const R = seeded(5); for (let i = 0; i < 22; i++) { const tx = -260 + R() * 520, top = -250 + Math.abs(tx) * .75; treeBlob(tx, Math.max(top + 30, -10 - R() * 40) + R() * 30, 14 + R() * 10, R() < .5 ? '#2a5a2a' : '#3a6a2a'); }
  ctx.strokeStyle = 'rgba(200,235,255,.8)'; ctx.lineWidth = 3; for (const wx of [-90, 60]) { ctx.beginPath(); ctx.moveTo(wx, -130); for (let k = 0; k < 8; k++) ctx.lineTo(wx + Math.sin(t * 6 + k) * 3, -130 + k * 16); ctx.stroke(); }
  for (let i = 0; i < 5; i++) { const px = -200 + i * 100, py = -60 - (i % 2) * 40; ctx.fillStyle = '#e8f0ff'; ell(px, py, 4, 3); ctx.fill(); }
  ctx.restore();
}
function drawKadamba(x, y, s, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#5a3a1e'; ctx.beginPath(); ctx.moveTo(-10, 0); ctx.quadraticCurveTo(-6, -80, -18, -140); ctx.lineTo(4, -140); ctx.quadraticCurveTo(8, -80, 12, 0); ctx.closePath(); ctx.fill();
  const R = seeded(Math.round(x)); for (let i = 0; i < 9; i++) { const a = i * .7, r = 40 + R() * 26; ctx.fillStyle = i % 2 ? '#2f6a2a' : '#3e7d32'; circ(Math.cos(a) * 56 * R(), -150 - Math.sin(a) * 34 * R() - 10, r); ctx.fill(); }
  for (let i = 0; i < 16; i++) { circ(-80 + R() * 160, -200 + R() * 100, 5); ctx.fillStyle = '#ffc23a'; ctx.fill(); }
  ctx.restore();
}
function drawLotus(x, y, r, col = '#ff8fb8', o = {}) {
  ctx.save(); ctx.translate(x, y);
  if (o.glow) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rg(0, -r * .4, r * .2, r * 2.4, [hexA(o.glow, .7), hexA(o.glow, 0)]); ctx.fillRect(-r * 2.6, -r * 2.8, r * 5.2, r * 5.2); ctx.restore(); }
  ell(0, r * .25, r * 1.25, r * .32); ctx.fillStyle = '#2a7a4a'; ctx.fill();
  for (let i = -3; i <= 3; i++) { ctx.save(); ctx.rotate(i * .32); ctx.beginPath(); ctx.moveTo(0, r * .2); ctx.quadraticCurveTo(-r * .42, -r * .45, 0, -r * (1 - Math.abs(i) * .08)); ctx.quadraticCurveTo(r * .42, -r * .45, 0, r * .2); ctx.fillStyle = lg(0, -r, 0, r * .2, ['#ffffff', col, shade(col, -.25)]); ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = shade(col, -.5); ctx.stroke(); ctx.restore(); }
  circ(0, -r * .05, r * .16); ctx.fillStyle = '#ffd23f'; ctx.fill();
  ctx.restore();
}
function drawPeacock(x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.dir || 1), s);
  const fan = clamp(o.fan || 0, 0, 1);
  if (fan > .02) { for (let i = 0; i < 15; i++) { const a = -Math.PI / 2 + (i - 7) * .2 * fan, L = 100 * fan; ctx.strokeStyle = '#2a7a4a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-14, -40); ctx.lineTo(-14 + Math.cos(a) * L, -40 + Math.sin(a) * L); ctx.stroke(); ell(-14 + Math.cos(a) * L, -40 + Math.sin(a) * L, 9, 12, a + Math.PI / 2); ctx.fillStyle = '#2a9a5a'; ctx.fill(); ell(-14 + Math.cos(a) * L, -40 + Math.sin(a) * L, 5, 7, a + Math.PI / 2); ctx.fillStyle = '#e8b830'; ctx.fill(); ell(-14 + Math.cos(a) * L, -40 + Math.sin(a) * L, 3, 4, a + Math.PI / 2); ctx.fillStyle = '#1a2a8a'; ctx.fill(); } }
  else { ctx.beginPath(); ctx.moveTo(-10, -30); ctx.quadraticCurveTo(-60, -24, -90, -10); ctx.quadraticCurveTo(-50, -10, -10, -18); ctx.fillStyle = '#2a7a4a'; ctx.fill(); }
  ctx.strokeStyle = '#8a6a4a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-4, -16); ctx.lineTo(-8, 0); ctx.moveTo(4, -16); ctx.lineTo(6, 0); ctx.stroke();
  ell(0, -28, 18, 13); ctx.fillStyle = '#1a4ab8'; ctx.fill();
  const bob = Math.sin(t * 3) * 2; ctx.beginPath(); ctx.moveTo(8, -34); ctx.quadraticCurveTo(14, -52, 12, -62 + bob); ctx.lineWidth = 8; ctx.strokeStyle = '#1a5ad8'; ctx.stroke(); circ(13, -64 + bob, 6); ctx.fillStyle = '#1a5ad8'; ctx.fill();
  ctx.fillStyle = '#e8c060'; poly([[18, -65 + bob], [26, -63 + bob], [18, -61 + bob]]); ctx.fill(); circ(15, -66 + bob, 1.5); ctx.fillStyle = '#fff'; ctx.fill();
  ctx.strokeStyle = '#1a5ad8'; ctx.lineWidth = 1; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(12, -70 + bob); ctx.lineTo(8 + i * 4, -80 + bob); ctx.stroke(); circ(8 + i * 4, -81 + bob, 1.6); ctx.fillStyle = '#1a5ad8'; ctx.fill(); }
  ctx.restore();
}
function rainFX(t, angle = .2, n = 90, a = .45, seed = 3) {
  ctx.save(); ctx.strokeStyle = `rgba(200,220,255,${a})`; ctx.lineWidth = 1.5; ctx.beginPath();
  for (let i = 0; i < n; i++) { const sp = 900 + (i % 7) * 60, x0 = (i * 97.3 + seed * 13) % (W + 200) - 100, y = ((i * 53.1 + t * sp) % (H + 60)) - 30, x = x0 + (y * Math.tan(angle)) % W; const xx = ((x % (W + 200)) + W + 200) % (W + 200) - 100; ctx.moveTo(xx, y); ctx.lineTo(xx - Math.sin(angle) * 26, y - Math.cos(angle) * 26); }
  ctx.stroke(); ctx.restore();
}
function mudHut(x, y, s, c = '#c89a5a') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-60, -70, 120, 70, [8, 8, 0, 0]); ctx.fillStyle = lg(0, -70, 0, 0, [shade(c, .12), c, shade(c, -.2)]); ctx.fill(); ctx.strokeStyle = shade(c, -.55); ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#fff3d6'; for (let i = 0; i < 5; i++) { circ(-44 + i * 22, -56, 3); ctx.fill(); } ctx.strokeStyle = '#fff3d6'; ctx.lineWidth = 1.5; ctx.beginPath(); for (let i = 0; i < 6; i++) { ctx.moveTo(-50 + i * 20, -14); ctx.lineTo(-40 + i * 20, -24); ctx.lineTo(-30 + i * 20, -14); } ctx.stroke();
  rr(-14, -46, 28, 46, [14, 14, 0, 0]); ctx.fillStyle = '#3a2410'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-78, -62); ctx.quadraticCurveTo(0, -150, 78, -62); ctx.quadraticCurveTo(0, -78, -78, -62); ctx.fillStyle = lg(0, -140, 0, -62, ['#e8c878', '#a8823a']); ctx.fill(); ctx.strokeStyle = '#5a3a14'; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = 'rgba(90,58,20,.45)'; ctx.lineWidth = 1; for (let i = 0; i < 10; i++) { ctx.beginPath(); ctx.moveTo(-66 + i * 14, -66); ctx.lineTo(-30 + i * 6, -118); ctx.stroke(); }
  ctx.restore();
}

/* ---------------- backgrounds of Vraj ---------------- */
Object.assign(BG, {
  prison: { music: 'night', layers: [
    [0, () => { skyFill(['#120e18', '#1e1826', '#14101a']); ctx.fillStyle = '#2a2430'; for (let r = 0; r < 12; r++) for (let c = 0; c < 14; c++) { rr(c * 96 + (r % 2) * 48 - 40, r * 52, 92, 48, 4); ctx.fillStyle = (r + c) % 3 ? '#2a2432' : '#322a3a'; ctx.fill(); }
      rr(840, 120, 220, 170, [100, 100, 6, 6]); ctx.fillStyle = '#0a0a1a'; ctx.fill(); ctx.fillStyle = '#4a4458'; for (let i = 0; i < 6; i++) ctx.fillRect(856 + i * 36, 120, 10, 170);
      ctx.fillStyle = lg(0, 540, 0, H, ['#2a2230', '#140e18']); ctx.fillRect(0, 560, W, H - 560); }],
  ] },
  yamuna_storm: { music: 'night', layers: [
    [0, () => { skyFill(['#04060e', '#0e1426', '#1a2236']); }],
    [.08, () => cloudsLayer(301, 20, 240, 'rgba(40,46,70,.85)', 12)],
    [.2, () => { mountains(470, 50, '#0e1420', '#0a0e18', 31.7); for (let i = 0; i < 9; i++) treeBlob(60 + i * 150, 470, 30, '#0a1210'); }],
    [.3, () => { ctx.fillStyle = lg(0, 470, 0, H, ['#1a2a44', '#0e1a2e', '#060c18']); ctx.fillRect(0, 470, W, H - 470); }],
  ] },
  gokul: { music: 'calm', layers: [
    [0, () => { skyFill(['#5aa8e0', '#a8d8f0', '#fff0c8']); circ(1040, 140, 44); ctx.fillStyle = '#fff8d8'; ctx.fill(); }],
    [.08, () => cloudsLayer(401, 60, 200, 'rgba(255,255,255,.8)', 8)],
    [.2, () => { mountains(420, 70, '#8ab08a', '#6a9a6a', 41.3); }],
    [.4, () => { const R = seeded(43); for (let i = 0; i < 7; i++) mudHut(90 + i * 190 + R() * 40, 500, .8 + R() * .2, pick(['#c89a5a', '#d8aa6a', '#b8884a'])); for (let i = 0; i < 6; i++) treeBlob(10 + i * 230, 500, 46, '#3e7d32'); }],
    [1, () => { ctx.fillStyle = lg(0, 500, 0, H, ['#d8b878', '#b8925a', '#8a6a3a']); ctx.fillRect(0, 500, W, H - 500); const R = seeded(47); for (let i = 0; i < 50; i++) { circ(R() * W, 520 + R() * 190, 1.6 + R() * 1.4); ctx.fillStyle = 'rgba(120,90,50,.4)'; ctx.fill(); } }],
  ] },
  home: { music: 'court', layers: [
    [0, () => { ctx.fillStyle = lg(0, 0, 0, H, ['#c8905a', '#b07a48', '#8a5a32']); ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#5a3a1e'; ctx.fillRect(0, 0, W, 46); for (let i = 0; i < 12; i++) { ctx.fillStyle = '#6a4424'; ctx.fillRect(i * 112, 36, 18, 30); }
      ctx.fillStyle = '#fff3d6'; for (let i = 0; i < 40; i++) { circ(20 + i * 32, 470, 3); ctx.fill(); } ctx.strokeStyle = '#fff3d6'; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i < 40; i++) { ctx.moveTo(10 + i * 32, 500); ctx.lineTo(26 + i * 32, 486); ctx.lineTo(42 + i * 32, 500); } ctx.stroke();
      rr(1090, 150, 150, 210, [75, 75, 0, 0]); ctx.fillStyle = '#3a2410'; ctx.fill(); ctx.strokeStyle = '#2a1608'; ctx.lineWidth = 6; ctx.stroke(); ctx.fillStyle = 'rgba(255,240,200,.15)'; rr(1100, 160, 130, 190, [65, 65, 0, 0]); ctx.fill();
      ctx.fillStyle = '#6a4424'; ctx.fillRect(40, 300, 220, 14); ctx.fillRect(40, 400, 220, 14); for (const [px, py] of [[70, 300], [130, 300], [200, 300], [90, 400], [170, 400]]) { ctx.save(); ctx.translate(px, py - 18); ctx.scale(.5, .5); drawPot(0, 0, 1, { full: 0 }); ctx.restore(); }
      ctx.fillStyle = lg(0, 560, 0, H, ['#9a6a3a', '#6a4422']); ctx.fillRect(0, 560, W, H - 560); ctx.strokeStyle = 'rgba(60,30,10,.25)'; for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.moveTo(i * 120, 560); ctx.lineTo(i * 120 - 60, H); ctx.stroke(); } }],
  ] },
  vrindavan: { music: 'calm', layers: [
    [0, () => { skyFill(['#4a8ad0', '#9ad0ec', '#ffe8b8', '#ffc88a']); ctx.fillStyle = rg(980, 250, 10, 260, ['rgba(255,240,190,.9)', 'rgba(255,200,120,0)']); ctx.fillRect(700, 0, 580, 520); }],
    [.06, () => cloudsLayer(501, 50, 190, 'rgba(255,240,220,.7)', 8)],
    [.15, () => { mountains(330, 90, '#8aa070', '#6a8a5a', 51.1); ctx.save(); ctx.translate(250, 330); ctx.scale(.35, .35); drawGovardhan(0, 0, 1, 0); ctx.restore(); }],
    [.3, () => { ctx.fillStyle = lg(0, 330, 0, H, ['#9ac85a', '#6aa83a', '#4a8a2a']); ctx.fillRect(0, 330, W, H - 330); ctx.fillStyle = 'rgba(120,180,230,.85)'; ctx.beginPath(); ctx.moveTo(0, 352); ctx.quadraticCurveTo(400, 340, 800, 356); ctx.quadraticCurveTo(1100, 366, W, 350); ctx.lineTo(W, 364); ctx.quadraticCurveTo(700, 374, 0, 366); ctx.closePath(); ctx.fill(); for (const [kx, ks] of [[120, .55], [520, .5], [980, .6], [1200, .45]]) drawKadamba(kx, 380, ks);
      const R = seeded(57); for (let i = 0; i < 140; i++) { circ(R() * W, 390 + R() * 330, 2 + R() * 1.6); ctx.fillStyle = pick(['#ffd23f', '#ffffff', '#ff8fb8', '#ffb84a']); ctx.fill(); } }],
  ] },
  yamuna: { music: 'quest', layers: [
    [0, () => { skyFill(['#3a8ad8', '#9ad0f4', '#f0f4d8']); }],
    [.08, () => cloudsLayer(601, 60, 200, 'rgba(255,255,255,.8)', 8)],
    [.2, () => { mountains(400, 60, '#7aa080', '#5a8a6a', 61.7); forest(420, '#3a6a3a', 63, 40, 30); }],
    [.35, () => { ctx.fillStyle = lg(0, 430, 0, 520, ['#3a7ab8', '#2a5a98']); ctx.fillRect(0, 430, W, 90); ctx.strokeStyle = 'rgba(220,240,255,.4)'; ctx.lineWidth = 1.5; for (let i = 0; i < 30; i++) { ctx.beginPath(); ctx.moveTo((i * 97) % W, 440 + (i * 31) % 70); ctx.lineTo((i * 97) % W + 40, 440 + (i * 31) % 70); ctx.stroke(); } }],
    [1, () => { ctx.fillStyle = lg(0, 520, 0, H, ['#d8c890', '#a8b060', '#6a8a3a']); ctx.fillRect(0, 520, W, H - 520); const R = seeded(67); for (let i = 0; i < 40; i++) { const gx = R() * W, gy = 540 + R() * 170; ctx.strokeStyle = '#4a7a2a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx - 4, gy - 12); ctx.moveTo(gx, gy); ctx.lineTo(gx + 4, gy - 12); ctx.stroke(); } }],
  ] },
  kaliya: { music: 'battle', layers: [
    [0, () => { skyFill(['#2a4a5a', '#5a7a6a', '#a8a878']); }],
    [.1, () => cloudsLayer(701, 50, 200, 'rgba(180,200,170,.5)', 7)],
    [.2, () => { mountains(360, 50, '#3a5a4a', '#2a4a3a', 71.3); for (let i = 0; i < 8; i++) { const x = 40 + i * 170; ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x, 380); ctx.lineTo(x + 6, 300); ctx.lineTo(x - 20, 270); ctx.moveTo(x + 6, 300); ctx.lineTo(x + 30, 280); ctx.stroke(); } drawKadamba(1120, 390, .7); }],
    [.3, () => { ctx.fillStyle = lg(0, 380, 0, H, ['#2a6a6a', '#1a4a50', '#0e2a32']); ctx.fillRect(0, 380, W, H - 380); }],
  ] },
  storm: { music: 'battle', layers: [
    [0, () => { skyFill(['#0e1018', '#1e2230', '#343a4a']); }],
    [.05, () => cloudsLayer(801, 10, 260, 'rgba(20,22,34,.92)', 14)],
    [.15, () => { mountains(470, 40, '#1a2018', '#141a14', 81.1); for (let i = 0; i < 7; i++) mudHut(60 + i * 200, 500, .55, '#4a3a2a'); }],
    [1, () => { ctx.fillStyle = lg(0, 500, 0, H, ['#3a4a2a', '#2a3a1e', '#1a2412']); ctx.fillRect(0, 500, W, H - 500); ctx.fillStyle = 'rgba(120,150,190,.25)'; for (let i = 0; i < 8; i++) { ell(80 + i * 170, 640 + (i % 3) * 20, 60, 8); ctx.fill(); } }],
  ] },
  raas: { music: 'night', layers: [
    [0, () => { skyFill(['#060a26', '#14205a', '#2a3a7a', '#4a4a8a']); stars(901, 180, 420); ctx.fillStyle = rg(640, 170, 20, 230, ['rgba(255,250,220,.55)', 'rgba(255,250,220,0)']); ctx.fillRect(380, 0, 520, 420); circ(640, 170, 70); ctx.fillStyle = '#fffbe8'; ctx.fill(); }],
    [.2, () => { mountains(420, 50, '#1a2048', '#141a3a', 91.3); ctx.fillStyle = 'rgba(160,190,255,.35)'; ctx.fillRect(0, 430, W, 40); for (const [kx, ks] of [[110, .7], [1170, .75]]) drawKadamba(kx, 470, ks); }],
    [1, () => { ctx.fillStyle = lg(0, 470, 0, H, ['#2a3a5a', '#1a2440', '#0e1428']); ctx.fillRect(0, 470, W, H - 470); }],
  ] },
  mathura: { music: 'battle', layers: [
    [0, () => { skyFill(['#5a9ad8', '#a8d0f0', '#f8e8c0']); }],
    [.1, () => { palace(640, 300, .9, '#f0e0c8', '#e8a020', '#7a4a2a'); }],
    [.2, () => { for (let r = 0; r < 4; r++) { ctx.fillStyle = shade('#b08860', -r * .08); ctx.fillRect(0, 300 + r * 40, W, 40); const R = seeded(1001 + r); for (let i = 0; i < 46; i++) { const px = i * 28 + R() * 12; circ(px, 296 + r * 40, 9); ctx.fillStyle = pick(['#6a3a2a', '#8a5a3a', '#4a2a1a']); ctx.fill(); ctx.fillStyle = pick(['#e8431a', '#f7c948', '#3a7ac8', '#ffffff', '#2a8a4a']); ctx.fillRect(px - 9, 304 + r * 40, 18, 16); } }
      rr(520, 200, 240, 110, 8); ctx.fillStyle = '#7a1020'; ctx.fill(); ctx.fillStyle = '#f7c948'; ctx.fillRect(520, 200, 240, 10); ctx.fillRect(520, 300, 240, 10); for (let i = 0; i < 9; i++) { ctx.fillStyle = i % 2 ? '#c8261a' : '#f7c948'; ctx.beginPath(); ctx.moveTo(520 + i * 30, 210); ctx.lineTo(535 + i * 30, 232); ctx.lineTo(550 + i * 30, 210); ctx.fill(); } }],
    [1, () => { ctx.fillStyle = '#6a4a2a'; ctx.fillRect(0, 460, W, 30); ctx.fillStyle = lg(0, 490, 0, H, ['#e8c890', '#c8a060', '#a8803a']); ctx.fillRect(0, 490, W, H - 490); ctx.strokeStyle = 'rgba(120,80,30,.3)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(640, 620, 560, 90, 0, 0, TAU); ctx.stroke(); }],
  ] },
});
