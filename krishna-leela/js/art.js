'use strict';
/* =========================================================
   art.js - skeletal character rig (smoothly blended poses),
   creatures, props and layered painted backgrounds
   ========================================================= */

/* ---------------- character looks ---------------- */
const LOOK = {
  rama: { name: _t('Shri Rama'), skin: '#4f7fc4', dhoti: '#f5b800', sash: '#e8431a', crown: 'tall', hair: '#120a06', tilak: 1, weapon: 'bow', quiver: 1, border: '#e8431a' },
  lakshmana: { name: _t('Lakshmana'), skin: '#efc59c', dhoti: '#e8701e', sash: '#ffd23a', crown: 'tall', hair: '#160c06', tilak: 1, weapon: 'bow', quiver: 1, border: '#ffd23a' },
  bharata: { name: _t('Bharata'), skin: '#dcae86', dhoti: '#9cc4ec', sash: '#f5b800', crown: 'tall', hair: '#160c06', tilak: 1 },
  sita: { name: _t('Mata Sita'), skin: '#f4caa4', female: 1, saree: '#d01f56', blouse: '#f6c12e', border: '#ffd76a', hair: '#140a06', bindi: 1 },
  hanuman: { name: _t('Hanuman'), skin: '#e2832e', face: '#f7c690', dhoti: '#c8261a', sash: '#ffcf3a', crown: 'small', monkey: 1, tail: 1, weapon: 'gada', bulk: 1.08 },
  sugriva: { name: _t('Sugriva'), skin: '#a8743e', face: '#e8c095', dhoti: '#2f7d4a', sash: '#f5b800', crown: 'small', monkey: 1, tail: 1 },
  vanara: { name: _t('Vanara'), skin: '#b5793a', face: '#ecc79c', dhoti: '#8a5a2a', monkey: 1, tail: 1 },
  ravana: { name: _t('Ravana'), skin: '#9a6a50', dhoti: '#5c0f2c', sash: '#ffb300', crown: 'tall', hair: '#0c0606', heads: 1, mustache: '#0c0606', weapon: 'sword', armor: 1, bulk: 1.22, long: 1 },
  indrajit: { name: _t('Indrajit'), skin: '#86687a', dhoti: '#26286a', sash: '#c9a0ff', crown: 'tall', hair: '#0c0606', mustache: '#0c0606', weapon: 'bow', armor: 1, bulk: 1.08 },
  vibhishana: { name: _t('Vibhishana'), skin: '#9a7a60', dhoti: '#efe6c8', sash: '#7a4ac8', crown: 'tall', hair: '#120a06', beard: '#120a06' },
  dasharatha: { name: _t('King Dasharatha'), skin: '#ebb88e', dhoti: '#f2e2b4', sash: '#b81a2a', crown: 'tall', hair: '#d8d0c8', beard: '#e8e2da', mustache: '#e8e2da', long: 1 },
  vishwamitra: { name: _t('Sage Vishwamitra'), skin: '#d6a070', dhoti: '#e8781e', sash: '#f2a040', sage: 1, hair: '#6a5a4a', beard: '#efe8e0', mustache: '#efe8e0', long: 1 },
  valmiki: { name: _t('Sage Valmiki'), skin: '#cf9a6a', dhoti: '#f2e6c8', sash: '#e8a040', sage: 1, hair: '#8a7a6a', beard: '#f4f0ea', mustache: '#f4f0ea', long: 1 },
  kaikeyi: { name: _t('Queen Kaikeyi'), skin: '#eebc94', female: 1, saree: '#1f7a46', blouse: '#f6c12e', border: '#ffd76a', hair: '#140a06', crown: 'small' },
  kausalya: { name: _t('Queen Kausalya'), skin: '#eab890', female: 1, saree: '#f3e7c6', blouse: '#d8a12a', border: '#c8890e', hair: '#5a4a40', crown: 'small' },
  sumitra: { name: _t('Queen Sumitra'), skin: '#ecbc92', female: 1, saree: '#7a2a9a', blouse: '#f6c12e', border: '#ffd76a', hair: '#140a06', crown: 'small' },
  trijata: { name: _t('Trijata'), skin: '#7c8a6a', female: 1, saree: '#3a4a8a', blouse: '#c9a24a', border: '#e8c870', hair: '#0e0a08', demon: 1 },
  shurpanakha: { name: _t('Shurpanakha'), skin: '#8a6a7a', female: 1, saree: '#6a1a4a', blouse: '#2a0a2a', border: '#c84aa0', hair: '#0e0a08', demon: 1 },
  tataka: { name: _t('Tataka'), skin: '#55684a', female: 1, saree: '#3a2010', blouse: '#2a1608', border: '#7a5a2a', hair: '#0a0806', demon: 1, bulk: 1.75 },
  rakshasa: { name: _t('Rakshasa'), skin: '#4f6c4a', dhoti: '#3a1010', sash: '#7a2a1a', hair: '#0a0806', demon: 1, weapon: 'club' },
  rakshasa2: { name: _t('Rakshasa'), skin: '#5c4c7c', dhoti: '#20203a', sash: '#a03a1a', hair: '#0a0806', demon: 1, weapon: 'spear' },
  rakshasa3: { name: _t('Rakshasa'), skin: '#7a4a3a', dhoti: '#1a2a1a', sash: '#c8890e', hair: '#0a0806', demon: 1, weapon: 'club', armor: 1 },
  akshaya: { name: _t('Prince Akshaya'), skin: '#8a6a6a', dhoti: '#5a1a1a', sash: '#ffb300', crown: 'small', hair: '#0a0806', mustache: '#0a0806', weapon: 'sword', armor: 1, bulk: 1.12 },
  guard: { name: _t('Guard'), skin: '#6a5a4a', dhoti: '#2a1a3a', sash: '#a03a1a', hair: '#0a0806', demon: 1, weapon: 'spear', crown: 'small' },
};
const look = id => LOOK[id] || LOOK.rakshasa;
const HAS_FILTER = 'filter' in MAIN;

/* ---------------- rig ---------------- */
const RIG = { hip: 96, thigh: 48, shin: 47, upper: 31, fore: 29 };
const dirv = a => [Math.sin(a), Math.cos(a)];          // 0 = straight down, + = forward
function ik(sx, sy, tx, ty, l1, l2, bend) {
  let dx = tx - sx, dy = ty - sy, d = Math.hypot(dx, dy); if (d < 1e-3) { dx = 0; dy = 1; d = 1; }
  const dd = clamp(d, Math.abs(l1 - l2) + .5, l1 + l2 - .3), ux = dx / d, uy = dy / d;
  const a = (l1 * l1 - l2 * l2 + dd * dd) / (2 * dd), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  return [sx + ux * a - uy * h * bend, sy + uy * a + ux * h * bend, sx + ux * dd, sy + uy * dd];
}
const SHB = [-6, -56], SHF = [6, -56];                      // shoulders in torso frame
function fkArm(a, e) { const [x1, y1] = dirv(a), [x2, y2] = dirv(a + e); return [x1 * RIG.upper + x2 * RIG.fore, y1 * RIG.upper + y2 * RIG.fore]; }
const rot2 = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];

function poseTarget(o) {
  const t = o.t || 0, p = o.pose || 'idle';
  const P = { bob: 0, crouch: 0, lean: .02, rot: 0, head: 0, legB: [-.05, .05], legF: [.07, .06], eB: 1, eF: 1, aB: [-.08, .2], aF: [.12, .3], wB: null, wF: null };
  const b = Math.sin(t * 2.1);
  switch (p) {
    case 'idle': P.bob = b * 1.1; P.aB = [-.08 + b * .02, .22]; P.aF = [.1 - b * .02, .3]; break;
    case 'walk': { const ph = t * 6.5, s = Math.sin(ph); P.legB = [s * .42, .12 + Math.max(0, Math.sin(ph - 1.3)) * .8]; P.legF = [-s * .42, .12 + Math.max(0, Math.sin(ph + Math.PI - 1.3)) * .8]; P.bob = 1.5 - Math.abs(Math.cos(ph)) * 3; P.aB = [-s * .38, .25]; P.aF = [s * .38, .32]; P.lean = .05; break; }
    case 'run': { const ph = t * 10.5, s = Math.sin(ph); P.legB = [s * .8, .3 + Math.max(0, Math.sin(ph - 1.2)) * 1.45]; P.legF = [-s * .8, .3 + Math.max(0, Math.sin(ph + Math.PI - 1.2)) * 1.45]; P.bob = 3 - Math.abs(Math.cos(ph)) * 6; P.aB = [-s * .9, 1.35]; P.aF = [s * .9, 1.35]; P.lean = .26; break; }
    case 'jump': P.legF = [1.0, 1.7]; P.legB = [.35, 1.5]; P.aF = [2.5, .4]; P.aB = [2.1, .6]; P.lean = .12; P.crouch = 6; break;
    case 'bow': {
      const aim = o.aim || 0, dr = clamp(o.drawAmt || 0, 0, 1), lean = -.03, v = rot2(Math.cos(aim), -Math.sin(aim), -lean), pp = [-v[1], v[0]];
      P.lean = lean; P.legB = [-.36, .08]; P.legF = [.32, .06]; P.crouch = 3; P.head = -aim * .35;
      P.wF = [v[0] * 57, v[1] * 57]; const hx = SHF[0] + P.wF[0] - v[0] * (17 + dr * 40) + pp[0] * 3, hy = SHF[1] + P.wF[1] - v[1] * (17 + dr * 40) + pp[1] * 3;
      P.wB = [hx - SHB[0], hy - SHB[1]]; P.eF = 1; P.eB = -1; break;
    }
    case 'strike': {                       // gada / sword / club swing, o.swing 0..1
      const s = clamp(o.swing || 0, 0, 1); let a;
      if (s < .35) a = lerp(.5, -2.6, ease.out(s / .35)); else if (s < .55) a = lerp(-2.6, 1.7, ease.inOut((s - .35) / .2)); else a = lerp(1.7, .5, ease.out((s - .55) / .45));
      P.aF = [a, .25]; P.aB = [a * .4 - .2, .8]; P.lean = s < .35 ? -.14 * (s / .35) : s < .6 ? .26 : lerp(.26, .04, (s - .6) / .4);
      P.legB = [-.42, .12]; P.legF = [.36, .1]; P.crouch = 6; break;
    }
    case 'hold': P.aF = [.35, 2.0]; P.aB = [-.1, .3]; P.bob = b; P.legB = [-.18, .06]; P.legF = [.16, .05]; break;   // weapon resting up
    case 'fly': P.rot = 1.32; P.legB = [-.2, .3 + Math.sin(t * 3) * .1]; P.legF = [-.05, .12]; P.aF = [3.05, 0]; P.aB = [-.3, .1]; P.head = -1.0; P.bob = Math.sin(t * 3) * 3; break;
    case 'carry': P.rot = 1.15; P.legB = [-.25, .4]; P.legF = [-.05, .15]; P.aF = [2.75, .25]; P.aB = [2.55, .35]; P.head = -.85; P.bob = Math.sin(t * 2.4) * 3; break;
    case 'namaste': P.wF = [10, 15]; P.wB = [19, 14]; P.eF = 1; P.eB = 1; P.bob = b * .8; break;
    case 'kneel': P.crouch = 48; P.legF = [1.5, 1.5]; P.legB = [.22, 1.72]; P.lean = .05; P.wF = [12, 18]; P.wB = [20, 16]; break;
    case 'sit': P.crouch = 74; P.legF = [1.45, 2.65]; P.legB = [1.3, 2.7]; P.aF = [.65, .5]; P.aB = [.55, .55]; P.bob = b * .6; break;
    case 'hurt': P.lean = -.3; P.aF = [1.25, 1.1]; P.aB = [.9, 1.3]; P.head = -.25; P.legB = [-.3, .3]; P.legF = [.28, .25]; break;
    case 'victory': P.aF = [3.0, .05]; P.aB = [-.45, 1.5]; P.lean = -.06; P.head = -.12; P.bob = b; break;
    case 'point': P.aF = [1.55, 0]; P.aB = [-.1, .3]; break;
    case 'talk': P.aF = [.8 + .25 * Math.sin(t * 3), 1.1 + .25 * Math.sin(t * 2.3)]; P.bob = b * .8; break;
    case 'bless': P.aF = [.55, 2.4]; P.aB = [-.1, .4]; P.bob = b * .6; break;
    case 'grieve': P.lean = .28; P.head = .35; P.aF = [.4, 2.3]; P.aB = [.3, 2.4]; P.crouch = 4; break;
    case 'lift': { const l = clamp(o.lift || 0, 0, 1); P.aF = [lerp(.95, 2.95, l), lerp(1.2, .12, l)]; P.aB = [lerp(.85, 2.8, l), lerp(1.3, .2, l)]; P.crouch = lerp(16, 0, l) + Math.sin(t * 30) * (o.strain || 0) * 1.5; P.lean = lerp(.12, -.04, l); P.legB = [-.32, .2]; P.legF = [.3, .2]; break; }
    case 'basket': P.wF = [16, 34]; P.wB = [26, 32]; P.eF = -1; P.eB = -1; P.bob = b * .8; break;
    case 'basketwalk': { const ph = t * 8, s = Math.sin(ph); P.legB = [s * .45, .12 + Math.max(0, Math.sin(ph - 1.3)) * .8]; P.legF = [-s * .45, .12 + Math.max(0, Math.sin(ph + Math.PI - 1.3)) * .8]; P.bob = 1.5 - Math.abs(Math.cos(ph)) * 3; P.wF = [16, 34]; P.wB = [26, 32]; P.eF = -1; P.eB = -1; P.lean = .05; break; }
    case 'flute': P.legB = [.16, .05]; P.legF = [-.1, .07]; P.lean = .03; P.head = .14 + Math.sin(t * 1.3) * .03; P.wB = [37, -19]; P.wF = [50, -10]; P.eB = 1; P.eF = 1; P.bob = b * .8; break;
    case 'dance': { const s = Math.sin(t * 4.2), up = s > 0; P.legF = up ? [.95, 1.7] : [.05, .08]; P.legB = up ? [-.05, .06] : [-.6, 1.5]; P.aF = [1.8 + s * .35, .5]; P.aB = [-1.5 - s * .3, .6]; P.lean = -.04 + s * .05; P.bob = -Math.abs(s) * 6; P.head = -s * .12; break; }
    case 'headcarry': { const ph = t * 5.5, s = Math.sin(ph), mv = o.speed > 1.05 ? 1 : 0; P.legB = [s * .38 * mv, .12 + mv * Math.max(0, Math.sin(ph - 1.3)) * .7]; P.legF = [-s * .38 * mv, .12 + mv * Math.max(0, Math.sin(ph + Math.PI - 1.3)) * .7]; P.bob = mv ? 1.5 - Math.abs(Math.cos(ph)) * 3 : b * .8; P.wF = [6, -42]; P.wB = [-4, -42]; P.eF = -1; P.eB = 1; P.lean = .02; break; }
    case 'govardhan': P.aF = [3.12, .02]; P.aB = [-.35, 1.95]; P.legB = [-.12, .05]; P.legF = [.14, .06]; P.lean = -.04; P.head = -.22; P.bob = b * .7; break;
    case 'scoop': { const k = (Math.sin(t * 5) + 1) / 2; P.wF = [lerp(12, 8, k), lerp(-22, -68, k)]; P.wB = [6, -64]; P.eF = 1; P.eB = -1; P.bob = b; P.head = -.15 + (1 - k) * .2; break; }
    case 'eat': P.wF = [12, -22]; P.wB = [24, 12]; P.eF = 1; P.eB = 1; P.bob = b * 1.4; P.head = .08 + Math.sin(t * 9) * .05; break;
    case 'pull': P.lean = -.36; P.legB = [-.5, .2]; P.legF = [.45, .15]; P.crouch = 8; P.aF = [1.25, .1]; P.aB = [1.15, .15]; P.bob = Math.sin(t * 18) * (o.strain || 0) * 1.5; break;
    case 'tug': { const ph = t * 6, s = Math.sin(ph); P.legB = [s * .4, .3 + Math.max(0, Math.sin(ph - 1.3)) * .9]; P.legF = [-s * .4, .3 + Math.max(0, Math.sin(ph + Math.PI - 1.3)) * .9]; P.lean = .34; P.crouch = 10; P.wF = [26, 26]; P.wB = [34, 22]; P.eF = -1; P.eB = -1; P.bob = 2 - Math.abs(Math.cos(ph)) * 4; break; }
    case 'slide': P.rot = -1.2; P.crouch = 74; P.legF = [.3, .05]; P.legB = [.2, .12]; P.aF = [-1.0, .4]; P.aB = [-.7, .5]; P.head = .7; break;
    case 'cheer': P.aF = [2.7 + Math.sin(t * 9) * .25, .35]; P.aB = [2.5 - Math.sin(t * 9) * .25, .45]; P.bob = -Math.abs(Math.sin(t * 9)) * 4; break;
    case 'duck': P.crouch = 40; P.lean = .25; P.legF = [1.3, 1.9]; P.legB = [.55, 1.9]; P.aF = [2.4, 1.2]; P.aB = [2.2, 1.3]; P.head = .3; break;
    case 'throw': { const s = clamp(o.swing || 0, 0, 1); P.aF = [s < .5 ? lerp(.4, -2.4, s * 2) : lerp(-2.4, 2.0, (s - .5) * 2), .2]; P.lean = s < .5 ? -.12 : .22; P.legB = [-.38, .1]; P.legF = [.34, .08]; break; }
  }
  if (!P.wF) { const w = fkArm(P.aF[0], P.aF[1]); P.wF = w; }
  if (!P.wB) { const w = fkArm(P.aB[0], P.aB[1]); P.wB = w; }
  return P;
}
const PKEYS = ['bob', 'crouch', 'lean', 'rot', 'head', 'eB', 'eF'], PARR = ['legB', 'legF', 'wB', 'wF'];
function blendPose(P, T, k) { for (const n of PKEYS) P[n] += (T[n] - P[n]) * k; for (const n of PARR) { P[n][0] += (T[n][0] - P[n][0]) * k; P[n][1] += (T[n][1] - P[n][1]) * k; } }
function clonePose(P) { const c = Object.assign({}, P); for (const n of PARR) c[n] = P[n].slice(); return c; }

class Actor {
  constructor(id, x, y, o = {}) { this.id = id; this.x = x; this.y = y; this.s = o.s || 1; this.dir = o.dir || 1; this.pose = o.pose || 'idle'; this.t = o.t ?? rand(0, 9); this.aim = 0; this.drawAmt = 0; this.swing = 0; this.alpha = 1; this.speed = 1; this.glow = null; this.weapon = o.weapon; this.nocked = false; this.P = null; this.flash = 0; this.mood = o.mood; }
  update(dt) { this.t += dt * this.speed; this.flash = Math.max(0, this.flash - dt); const tg = poseTarget(this); if (!this.P) this.P = clonePose(tg); else blendPose(this.P, tg, 1 - Math.exp(-dt * 14)); }
  snap() { this.P = clonePose(poseTarget(this)); }
  draw(o = {}) { if (!this.P) this.snap(); drawFigure(this.id, this.x, this.y, this.s, this.P, Object.assign({ dir: this.dir, t: this.t, pose: this.pose, aim: this.aim, drawAmt: this.drawAmt, weapon: this.weapon, nocked: this.nocked, alpha: this.alpha, glow: this.glow, flash: this.flash, mood: this.mood }, o)); }
}

/* ---------------- drawing helpers ---------------- */
function limb(pts, w0, w1, col, oc) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; const n = pts.length - 1;
  for (let pass = 0; pass < 2; pass++) {
    ctx.strokeStyle = pass ? col : (oc || shade(col, -.5));
    for (let i = 0; i < n; i++) { ctx.lineWidth = lerp(w0, w1, n > 1 ? i / (n - 1) : 0) + (pass ? 0 : 3); ctx.beginPath(); ctx.moveTo(pts[i][0], pts[i][1]); ctx.lineTo(pts[i + 1][0], pts[i + 1][1]); ctx.stroke(); }
  }
}
function goldFill(y0, y1) { return lg(0, y0, 0, y1, ['#fff3b0', '#f7c948', '#b8860b']); }
function jewel(x, y, r, c = '#e0142a') { circ(x, y, r); ctx.fillStyle = rg(x - r * .3, y - r * .3, 0, r, ['#ffd0d6', c, shade(c, -.5)]); ctx.fill(); }

function drawFigure(id, x, y, s, P, o = {}) {
  const L = look(id), dir = o.dir || 1, t = o.t || 0, bulk = L.bulk || 1, skin = L.skin, ol = shade(skin, -.55);
  ctx.save(); ctx.translate(x, y);
  if (o.alpha != null) ctx.globalAlpha *= clamp(o.alpha, 0, 1);
  if (o.flash > 0 && HAS_FILTER) ctx.filter = `brightness(${(1 + clamp(o.flash, 0, .4) * 5).toFixed(2)})`;
  if (!o.noShadow && !P.rot) { ell(0, 0, 30 * s * bulk, 6.5 * s * bulk); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fill(); }
  ctx.scale(s * dir * bulk, s * bulk);
  const hipY = -RIG.hip + P.crouch + P.bob;
  if (P.rot) { ctx.translate(0, hipY); ctx.rotate(P.rot); ctx.translate(0, -hipY); }
  if (o.glow) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rg(0, hipY - 40, 10, 150, [hexA(o.glow, .55), hexA(o.glow, .18), hexA(o.glow, 0)]); ctx.fillRect(-170, hipY - 200, 340, 330); ctx.restore(); }
  const cl = Math.cos(P.lean), sl = Math.sin(P.lean);
  const tf = (px, py) => [px * cl - py * sl, hipY + px * sl + py * cl];
  const leg = (a, hx) => { const kx = hx + Math.sin(a[0]) * RIG.thigh, ky = hipY + Math.cos(a[0]) * RIG.thigh, a2 = a[0] - a[1]; return { h: [hx, hipY], k: [kx, ky], a: [kx + Math.sin(a2) * RIG.shin, ky + Math.cos(a2) * RIG.shin] }; };
  const LB = leg(P.legB, -5), LF = leg(P.legF, 5);
  const sB = tf(SHB[0], SHB[1]), sF = tf(SHF[0], SHF[1]);
  const wB = tf(SHB[0] + P.wB[0], SHB[1] + P.wB[1]), wF = tf(SHF[0] + P.wF[0], SHF[1] + P.wF[1]);
  const aB = ik(sB[0], sB[1], wB[0], wB[1], RIG.upper, RIG.fore, P.eB), aF = ik(sF[0], sF[1], wF[0], wF[1], RIG.upper, RIG.fore, P.eF);
  const weapon = o.weapon !== undefined ? o.weapon : L.weapon, aiming = o.pose === 'bow';
  if (o.out) {      // world-space anchor points for props held by the figure
    const sx = s * dir * bulk, sy = s * bulk, cr = Math.cos(P.rot || 0), sr = Math.sin(P.rot || 0);
    const toWR = (px, py) => { if (P.rot) { const dy = py - hipY, nx = px * cr - dy * sr, ny = px * sr + dy * cr; return [x + nx * sx, y + (hipY + ny) * sy]; } return [x + px * sx, y + py * sy]; };
    const hc = tf(0, -62), ha = P.lean + P.head, hs = L.head || 1;
    o.out.hF = toWR(wF[0], wF[1]); o.out.hB = toWR(wB[0], wB[1]); o.out.sc = s * bulk;
    o.out.head = (px, py) => { px *= hs; py *= hs; return toWR(hc[0] + px * Math.cos(ha) - py * Math.sin(ha), hc[1] + px * Math.sin(ha) + py * Math.cos(ha)); };
    const tw = Math.sin(t * 2.6) * 10, tb = tf(-10, -4); o.out.tail = toWR(tb[0] - 12 + tw, tb[1] - 108); o.out.chest = toWR(...tf(4, -34));
  }
  const wave = Math.sin(t * 5.5), wave2 = Math.sin(t * 4.1 + 1);

  /* ---- behind the body ---- */
  if (L.tail) { ctx.save(); ctx.lineCap = 'round'; const tw = Math.sin(t * 2.6) * 10; const [bx, by] = tf(-10, -4); ctx.beginPath(); ctx.moveTo(bx, by); ctx.bezierCurveTo(bx - 46, by + 10, bx - 60 + tw, by - 60, bx - 34 + tw, by - 102); ctx.quadraticCurveTo(bx - 22 + tw, by - 118, bx - 12 + tw, by - 108); ctx.lineWidth = 9; ctx.strokeStyle = shade(skin, -.5); ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = skin; ctx.stroke(); ctx.restore(); }
  if (L.quiver || (weapon === 'bow' && !aiming)) {
    ctx.save(); const [qx, qy] = tf(-8, -40); ctx.translate(qx, qy); ctx.rotate(P.lean + .35);
    if (weapon === 'bow' && !aiming) { ctx.beginPath(); ctx.moveTo(-4, -46); ctx.quadraticCurveTo(-24, 8, 2, 58); ctx.lineWidth = 6; ctx.strokeStyle = '#3a1c08'; ctx.stroke(); ctx.lineWidth = 3.5; ctx.strokeStyle = '#c8890e'; ctx.stroke(); ctx.beginPath(); ctx.moveTo(-4, -46); ctx.lineTo(2, 58); ctx.lineWidth = 1; ctx.strokeStyle = '#f4ecd8'; ctx.stroke(); }
    if (L.quiver) { rr(-2, -38, 12, 46, 4); fs(lg(-2, 0, 10, 0, ['#7a3a12', '#b0601e', '#6a2c0a']), '#2a0e04', 1.5); ctx.fillStyle = '#f7c948'; ctx.fillRect(-2, -34, 12, 3); for (let i = 0; i < 4; i++) { ctx.fillStyle = i % 2 ? '#ff6a3a' : '#fff1d6'; poly([[i * 3, -38], [i * 3 + 2.5, -52], [i * 3 + 5, -38]]); ctx.fill(); } }
    ctx.restore();
  }
  // long hair & flowing sash behind
  if (!L.monkey) { ctx.save(); const [hx, hy] = tf(0, -62); ctx.translate(hx, hy); ctx.rotate(P.lean + P.head); if (L.head) ctx.scale(L.head, L.head); ctx.fillStyle = L.hair || '#120a06'; ctx.beginPath(); ctx.moveTo(-6, -34); ctx.quadraticCurveTo(-24, -14, -20 + wave * 1.5, L.female ? 30 : 12); ctx.quadraticCurveTo(-10, L.female ? 26 : 10, -4, -4); ctx.closePath(); ctx.fill(); ctx.restore(); }
  if (L.sash && !L.female) {
    // uttariya: a short, wide cloth drape behind the shoulders that flutters with motion
    const col = L.sash, A = tf(-15, -56), B = tf(-1, -60), sw = (P.rot ? 1 : 0) + Math.max(0, P.lean) * 2;
    const C = [A[0] - 8 - sw * 22 + wave * 3, A[1] + 40 - sw * 14 + wave2 * 2], D = [C[0] + 15 + wave2 * 2, C[1] + 10];
    ctx.save(); ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.quadraticCurveTo(B[0] - 2, (B[1] + D[1]) / 2, D[0], D[1]); ctx.quadraticCurveTo((C[0] + D[0]) / 2, D[1] + 4, C[0], C[1]); ctx.quadraticCurveTo(A[0] - 8, (A[1] + C[1]) / 2, A[0], A[1]); ctx.closePath();
    ctx.fillStyle = lg(A[0], A[1], C[0], C[1], [shade(col, -.15), shade(col, -.35)]); ctx.fill(); ctx.lineWidth = 1.4; ctx.strokeStyle = shade(col, -.6); ctx.stroke();
    ctx.restore();
  }
  /* ---- back arm (unless drawing a bowstring) ---- */
  const armDraw = (sh, el, wr, far) => { const col = far ? shade(skin, -.12) : skin; limb([sh, [el[0], el[1]], [el[2], el[3]]], 10, 8.5, col, ol); ctx.fillStyle = col; circ(el[2], el[3], 5.3); ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = ol; ctx.stroke();
    const ux = el[0] - sh[0], uy = el[1] - sh[1], ul = Math.hypot(ux, uy) || 1; ctx.strokeStyle = '#f7c948'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(sh[0] + ux / ul * 10 - uy / ul * 5, sh[1] + uy / ul * 10 + ux / ul * 5); ctx.lineTo(sh[0] + ux / ul * 10 + uy / ul * 5, sh[1] + uy / ul * 10 - ux / ul * 5); ctx.stroke();
    const fx = el[2] - el[0], fy = el[3] - el[1], fl = Math.hypot(fx, fy) || 1; ctx.beginPath(); ctx.moveTo(el[2] - fx / fl * 5 - fy / fl * 4.5, el[3] - fy / fl * 5 + fx / fl * 4.5); ctx.lineTo(el[2] - fx / fl * 5 + fy / fl * 4.5, el[3] - fy / fl * 5 - fx / fl * 4.5); ctx.stroke(); };
  if (!aiming) armDraw(sB, aB, wB, true);
  /* ---- legs ---- */
  const legCol = L.female ? skin : (L.dhoti || '#e8d8b0');
  const legDraw = (G, far) => { const c = far ? shade(skin, -.12) : skin; limb([G.h, G.k], 15, 13, far ? shade(legCol, -.12) : legCol); limb([G.k, G.a], 11.5, 9, c, ol); ctx.fillStyle = c; ell(G.a[0] + 5, G.a[1] + 1.5, 9.5, 4.2); ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = ol; ctx.stroke(); if (!L.monkey && !L.demon) { ctx.strokeStyle = '#f7c948'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(G.a[0] - 5, G.a[1] - 4); ctx.lineTo(G.a[0] + 5, G.a[1] - 5); ctx.stroke(); } };
  legDraw(LB, true); legDraw(LF, false);
  /* ---- lower garment ---- */
  const kb = LB.k, kf = LF.k, ab = LB.a, af = LF.a;
  if (L.female) {
    const wl = tf(-15, 0), wr = tf(15, 0), hb = [ab[0] - 13, ab[1] - 2], hf = [af[0] + 14, af[1] - 2], mid = [(ab[0] + af[0]) / 2, Math.max(ab[1], af[1]) - 1];
    ctx.beginPath(); ctx.moveTo(wl[0], wl[1]); ctx.lineTo(wr[0], wr[1]); ctx.quadraticCurveTo(wr[0] + 12, (wr[1] + hf[1]) / 2, hf[0], hf[1]); ctx.quadraticCurveTo(mid[0] + 8, mid[1] + 4, mid[0], mid[1]); ctx.quadraticCurveTo(mid[0] - 8, mid[1] + 4, hb[0], hb[1]); ctx.quadraticCurveTo(wl[0] - 12, (wl[1] + hb[1]) / 2, wl[0], wl[1]); ctx.closePath();
    ctx.fillStyle = lg(wl[0], 0, hf[0], 0, [shade(L.saree, -.25), L.saree, shade(L.saree, .12), shade(L.saree, -.2)]); ctx.fill(); ctx.lineWidth = 1.8; ctx.strokeStyle = shade(L.saree, -.6); ctx.stroke();
    ctx.strokeStyle = hexA(shade(L.saree, -.45), .8); ctx.lineWidth = 1.4; for (let i = 0; i < 4; i++) { const f = .25 + i * .17, tx = lerp(wl[0], wr[0], .55 + i * .1); ctx.beginPath(); ctx.moveTo(tx, wl[1] + 4); ctx.quadraticCurveTo(lerp(tx, hf[0], .4), lerp(wl[1], hf[1], .5), lerp(mid[0], hf[0], f + .2), lerp(mid[1], hf[1], f)); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(hb[0], hb[1]); ctx.quadraticCurveTo(mid[0] - 8, mid[1] + 4, mid[0], mid[1]); ctx.quadraticCurveTo(mid[0] + 8, mid[1] + 4, hf[0], hf[1]); ctx.lineWidth = 4; ctx.strokeStyle = L.border; ctx.stroke();
  } else {
    const long = L.long || L.sage, kk = long ? .62 : .12;
    const pb = [lerp(kb[0], ab[0], kk), lerp(kb[1], ab[1], kk)], pf = [lerp(kf[0], af[0], kk), lerp(kf[1], af[1], kk)];
    const wl = tf(-16, -2), wr = tf(16, -2), mid = [(pb[0] + pf[0]) / 2, Math.max(pb[1], pf[1]) + (L.monkey ? -10 : 6)];
    const short = L.monkey ? .55 : 1, q = (a, b) => [lerp(a[0], b[0], short), lerp(a[1], b[1], short)];
    const fB = q(wl, [pb[0] - 9, pb[1]]), fF = q(wr, [pf[0] + 9, pf[1]]), m2 = q([(wl[0] + wr[0]) / 2, wl[1]], mid);
    ctx.beginPath(); ctx.moveTo(wl[0], wl[1]); ctx.lineTo(wr[0], wr[1]); ctx.quadraticCurveTo(wr[0] + 8, (wr[1] + fF[1]) / 2, fF[0], fF[1]); ctx.quadraticCurveTo((fF[0] + m2[0]) / 2, m2[1] + 6, m2[0], m2[1]); ctx.quadraticCurveTo((fB[0] + m2[0]) / 2, m2[1] + 6, fB[0], fB[1]); ctx.quadraticCurveTo(wl[0] - 8, (wl[1] + fB[1]) / 2, wl[0], wl[1]); ctx.closePath();
    ctx.fillStyle = lg(wl[0], wl[1], wr[0], fF[1], [shade(L.dhoti, .18), L.dhoti, shade(L.dhoti, -.28)]); ctx.fill(); ctx.lineWidth = 1.8; ctx.strokeStyle = shade(L.dhoti, -.6); ctx.stroke();
    const wc = tf(2, 2); ctx.beginPath(); ctx.moveTo(wc[0], wc[1]); ctx.quadraticCurveTo(wc[0] + 4 + wave * .8, (wc[1] + m2[1]) / 2, m2[0] + 2, m2[1] + 2); ctx.lineWidth = 5; ctx.strokeStyle = shade(L.dhoti, -.22); ctx.stroke();
    if (L.border) { ctx.beginPath(); ctx.moveTo(fB[0], fB[1]); ctx.quadraticCurveTo((fB[0] + m2[0]) / 2, m2[1] + 6, m2[0], m2[1]); ctx.quadraticCurveTo((fF[0] + m2[0]) / 2, m2[1] + 6, fF[0], fF[1]); ctx.lineWidth = 3.5; ctx.strokeStyle = L.border; ctx.stroke(); }
  }
  /* ---- torso (torso frame) ---- */
  ctx.save(); ctx.translate(0, hipY); ctx.rotate(P.lean);
  const torsoPath = (wd) => { ctx.beginPath(); ctx.moveTo(-14 * wd, 0); ctx.lineTo(14 * wd, 0); ctx.quadraticCurveTo(19 * wd, -30, 17, -53); ctx.quadraticCurveTo(10, -61, 0, -61); ctx.quadraticCurveTo(-10, -61, -16, -53); ctx.quadraticCurveTo(-18 * wd, -28, -14 * wd, 0); ctx.closePath(); };
  torsoPath(L.female ? .82 : 1); ctx.fillStyle = lg(-16, 0, 18, 0, [shade(skin, -.2), skin, shade(skin, .1), shade(skin, -.12)]); ctx.fill(); ctx.lineWidth = 1.8; ctx.strokeStyle = ol; ctx.stroke();
  if (L.monkey) { ell(3, -26, 9, 17); ctx.fillStyle = hexA(L.face, .75); ctx.fill(); }
  if (L.female) {
    ctx.save(); torsoPath(.82); ctx.clip(); ctx.fillStyle = L.blouse; ctx.fillRect(-20, -62, 40, 22); ctx.fillStyle = shade(L.blouse, -.3); ctx.fillRect(-20, -41, 40, 2); ctx.restore();
    ctx.beginPath(); ctx.moveTo(10, -2); ctx.lineTo(16, -4); ctx.quadraticCurveTo(6, -36, -8, -60); ctx.lineTo(-15, -56); ctx.quadraticCurveTo(0, -30, 10, -2); ctx.closePath(); ctx.fillStyle = lg(-15, -56, 16, 0, [L.saree, shade(L.saree, .15), shade(L.saree, -.15)]); ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = L.border; ctx.stroke();
  } else if (L.armor) {
    ctx.save(); torsoPath(1); ctx.clip(); ctx.fillStyle = goldFill(-60, -10); ctx.fillRect(-20, -58, 40, 44); ctx.strokeStyle = '#7a4a08'; ctx.lineWidth = 1.2; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-20, -48 + i * 9); ctx.quadraticCurveTo(0, -42 + i * 9, 20, -48 + i * 9); ctx.stroke(); } jewel(0, -40, 4); ctx.restore();
  } else if (!L.monkey) {
    ctx.strokeStyle = hexA(ol, .35); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-6, -42); ctx.quadraticCurveTo(0, -38, 6, -42); ctx.moveTo(1, -20); ctx.lineTo(1, -18); ctx.stroke();
    ctx.strokeStyle = '#f6ecd2'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(-12, -54); ctx.quadraticCurveTo(-2, -26, 12, -6); ctx.stroke();       // sacred thread
  }
  if (L.sash && !L.female) { ctx.beginPath(); ctx.moveTo(-15, -50); ctx.quadraticCurveTo(-4, -44, 16, -52); ctx.lineWidth = 6; ctx.strokeStyle = shade(L.sash, -.35); ctx.stroke(); ctx.lineWidth = 4; ctx.strokeStyle = L.sash; ctx.stroke(); }
  if (!L.demon || L.crown) { ctx.beginPath(); ctx.arc(0, -66, 13, .55, Math.PI - .55); ctx.lineWidth = 3; ctx.strokeStyle = '#f7c948'; ctx.stroke(); if (!L.sage) { ctx.beginPath(); ctx.arc(0, -70, 22, .75, Math.PI - .75); ctx.lineWidth = 2; ctx.strokeStyle = '#fff6dc'; ctx.stroke(); jewel(0, -50, 3.2, L.female ? '#1aa06a' : '#e0142a'); } }
  if (L.garland) { for (let i = 0; i <= 14; i++) { const u = i / 14, gx = lerp(-13, 13, u), gy = -55 + Math.sin(u * Math.PI) * 34; circ(gx, gy, 2.6); ctx.fillStyle = ['#ff5d8f', '#ffd23f', '#ffffff', '#6fd66a'][i % 4]; ctx.fill(); } }
  if (L.sage) { for (let i = 0; i < 9; i++) { const a = .5 + i * .27; circ(Math.cos(a) * 14, -64 + Math.sin(a) * 18, 1.9); ctx.fillStyle = '#5a2a12'; ctx.fill(); } }
  ctx.fillStyle = goldFill(-4, 4); ctx.fillRect(-15, -4, 30, 5); if (!L.demon) jewel(0, -1.5, 2.4);
  /* ---- head (head frame) ---- */
  ctx.translate(0, -62); ctx.rotate(P.head); if (L.head) ctx.scale(L.head, L.head);
  drawHead(L, t, o);
  ctx.restore();
  /* ---- front arm + weapon ---- */
  if (aiming) {
    const v = [Math.cos(o.aim || 0), -Math.sin(o.aim || 0)], pp = [-v[1], v[0]], dr = clamp(o.drawAmt || 0, 0, 1);
    const cx = wF[0] + v[0] * 2, cy = wF[1] + v[1] * 2, t1 = [cx + pp[0] * 50 - v[0] * 10, cy + pp[1] * 50 - v[1] * 10], t2 = [cx - pp[0] * 50 - v[0] * 10, cy - pp[1] * 50 - v[1] * 10];
    armDraw(sF, aF, wF, false);
    if (!o.noBow) { ctx.save(); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(t1[0], t1[1]); ctx.quadraticCurveTo(cx + v[0] * 18, cy + v[1] * 18, t2[0], t2[1]); ctx.lineWidth = 7; ctx.strokeStyle = '#3a1c08'; ctx.stroke(); ctx.lineWidth = 4.5; ctx.strokeStyle = lg(t1[0], t1[1], t2[0], t2[1], ['#ffd76a', '#b8700e', '#ffd76a']); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(t1[0], t1[1]); ctx.lineTo(wB[0], wB[1]); ctx.lineTo(t2[0], t2[1]); ctx.lineWidth = 1.3; ctx.strokeStyle = '#fff6e0'; ctx.stroke();
    if (o.nocked) { const ex = wB[0] + v[0] * 84, ey = wB[1] + v[1] * 84; ctx.beginPath(); ctx.moveTo(wB[0], wB[1]); ctx.lineTo(ex, ey); ctx.lineWidth = 2.2; ctx.strokeStyle = '#5a3210'; ctx.stroke(); ctx.fillStyle = o.glow ? '#fff7c0' : '#d8d8e0'; poly([[ex + v[0] * 9, ey + v[1] * 9], [ex + pp[0] * 4, ey + pp[1] * 4], [ex - pp[0] * 4, ey - pp[1] * 4]]); ctx.fill(); ctx.fillStyle = '#ff6a3a'; poly([[wB[0] + v[0] * 2, wB[1] + v[1] * 2], [wB[0] + v[0] * 12 + pp[0] * 5, wB[1] + v[1] * 12 + pp[1] * 5], [wB[0] + v[0] * 12 - pp[0] * 5, wB[1] + v[1] * 12 - pp[1] * 5]]); ctx.fill(); }
    ctx.restore(); }
    armDraw(sB, aB, wB, false);
  } else {
    const fx = aF[2] - aF[0], fy = aF[3] - aF[1], fl = Math.hypot(fx, fy) || 1, ux = fx / fl, uy = fy / fl;
    const drawW = () => {
      if (weapon === 'gada') { const hx = wF[0] + ux * 34, hy = wF[1] + uy * 34; limb([[wF[0] - ux * 8, wF[1] - uy * 8], [hx, hy]], 5, 5, '#c8890e', '#4a2a04'); circ(hx + ux * 12, hy + uy * 12, 16); ctx.fillStyle = rg(hx + ux * 8 - 5, hy + uy * 8 - 5, 2, 18, ['#fff6c0', '#f7c948', '#a8700a']); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#5a3a04'; ctx.stroke(); ctx.strokeStyle = 'rgba(90,58,4,.6)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(hx + ux * 12, hy + uy * 12, 16, Math.atan2(uy, ux) - 1.6, Math.atan2(uy, ux) + 1.6); ctx.stroke(); circ(hx + ux * 30, hy + uy * 30, 3.5); ctx.fillStyle = '#f7c948'; ctx.fill(); }
      else if (weapon === 'sword') { ctx.save(); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(wF[0] - ux * 6, wF[1] - uy * 6); ctx.lineTo(wF[0] + ux * 62, wF[1] + uy * 62); ctx.lineWidth = 6; ctx.strokeStyle = '#3a3a4a'; ctx.stroke(); ctx.lineWidth = 3.6; ctx.strokeStyle = '#e8ecf4'; ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = '#f7c948'; ctx.beginPath(); ctx.moveTo(wF[0] + uy * 8, wF[1] - ux * 8); ctx.lineTo(wF[0] - uy * 8, wF[1] + ux * 8); ctx.stroke(); ctx.restore(); }
      else if (weapon === 'club') { limb([[wF[0] - ux * 6, wF[1] - uy * 6], [wF[0] + ux * 30, wF[1] + uy * 30], [wF[0] + ux * 54, wF[1] + uy * 54]], 6, 14, '#6a3a18', '#2a1206'); }
      else if (weapon === 'spear') { limb([[wF[0] - ux * 40, wF[1] - uy * 40], [wF[0] + ux * 70, wF[1] + uy * 70]], 3.5, 3.5, '#7a4a20', '#2a1206'); ctx.fillStyle = '#d8dce8'; poly([[wF[0] + ux * 92, wF[1] + uy * 92], [wF[0] + ux * 70 - uy * 6, wF[1] + uy * 70 + ux * 6], [wF[0] + ux * 70 + uy * 6, wF[1] + uy * 70 - ux * 6]]); ctx.fill(); }
      else if (weapon === 'lotus') { circ(wF[0] + ux * 6, wF[1] + uy * 6 - 4, 7); ctx.fillStyle = '#ff8fb8'; ctx.fill(); }
      else if (weapon === 'garland') { ctx.beginPath(); ctx.ellipse(wF[0] + 4, wF[1] + 22, 10, 26, 0, 0, TAU); ctx.lineWidth = 5; ctx.strokeStyle = '#ff9f1c'; ctx.setLineDash([3, 3]); ctx.stroke(); ctx.setLineDash([]); }
    };
    if (weapon === 'gada' || weapon === 'club' || weapon === 'spear') drawW();
    if (weapon === 'flute') {
      let a0, a1; if (o.pose === 'flute') { const ux2 = wF[0] - wB[0], uy2 = wF[1] - wB[1], ul2 = Math.hypot(ux2, uy2) || 1; a0 = [wB[0] - ux2 / ul2 * 18, wB[1] - uy2 / ul2 * 18]; a1 = [wF[0] + ux2 / ul2 * 26, wF[1] + uy2 / ul2 * 26]; }
      else { a0 = tf(-15, 2); a1 = tf(13, -24); }
      ctx.save(); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a0[0], a0[1]); ctx.lineTo(a1[0], a1[1]); ctx.lineWidth = 6; ctx.strokeStyle = '#4a2a08'; ctx.stroke(); ctx.lineWidth = 4; ctx.strokeStyle = '#c8893a'; ctx.stroke();
      for (const f of [.12, .88]) { ctx.beginPath(); const bx = lerp(a0[0], a1[0], f), by = lerp(a0[1], a1[1], f); circ(bx, by, 2.6); ctx.fillStyle = '#f7c948'; ctx.fill(); }
      for (let i = 0; i < 4; i++) { circ(lerp(a0[0], a1[0], .4 + i * .1), lerp(a0[1], a1[1], .4 + i * .1), 1); ctx.fillStyle = '#2a1404'; ctx.fill(); }
      ctx.beginPath(); ctx.moveTo(a1[0], a1[1]); ctx.quadraticCurveTo(a1[0] + 3, a1[1] + 10, a1[0] - 1 + Math.sin(t * 3) * 2, a1[1] + 18); ctx.lineWidth = 2; ctx.strokeStyle = '#e8431a'; ctx.stroke(); ctx.restore();
    }
    armDraw(sF, aF, wF, false);
    if (weapon === 'sword' || weapon === 'lotus' || weapon === 'garland') drawW();
  }
  ctx.restore();
}

function drawHead(L, t, o) {
  const skin = L.skin, ol = shade(skin, -.55), blink = (t % 4.2) < .12;
  ctx.fillStyle = skin; ctx.fillRect(-5, -10, 10, 12); ctx.strokeStyle = ol; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-5, -10); ctx.lineTo(-5, 2); ctx.moveTo(5, -10); ctx.lineTo(5, 2); ctx.stroke();
  if (L.heads) { for (const i of [-4, 4, -3, 3, -2, 2, -1, 1, 5]) { if (o.headsGone && o.headsGone[i + 4]) continue; const sx = i * 15 + (i > 0 ? 4 : -4), sy = Math.abs(i) * 1.6; ctx.save(); ctx.translate(sx, sy); ctx.scale(.82, .82); ctx.globalAlpha *= .97; miniHead(L, i, t); ctx.restore(); } }
  const r = L.female ? 14 : 15;
  // face
  circ(2, -24, r); ctx.fillStyle = rg(6, -28, 2, r + 4, [shade(skin, .12), skin, shade(skin, -.15)]); ctx.fill(); ctx.lineWidth = 1.8; ctx.strokeStyle = ol; ctx.stroke();
  if (L.monkey) {
    ell(7, -27, 9, 6.5); ctx.fillStyle = L.face; ctx.fill(); ell(12, -17, 9.5, 7.5); ctx.fillStyle = L.face; ctx.fill(); ctx.lineWidth = 1.4; ctx.strokeStyle = shade(L.face, -.5); ctx.stroke();
    ell(19.5, -20, 2.4, 1.8); ctx.fillStyle = '#3a1a0a'; ctx.fill(); ctx.beginPath(); ctx.moveTo(12, -13.5); ctx.quadraticCurveTo(16, -11, 20, -14); ctx.lineWidth = 1.4; ctx.strokeStyle = '#5a1a0a'; ctx.stroke();
    if (!blink) { ell(9, -27.5, 2.4, 2.8); ctx.fillStyle = '#fff'; ctx.fill(); circ(10, -27.3, 1.5); ctx.fillStyle = '#1a0a04'; ctx.fill(); } else { ctx.beginPath(); ctx.moveTo(7, -27); ctx.lineTo(12, -27); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(4, -32); ctx.quadraticCurveTo(10, -35, 15, -31); ctx.lineWidth = 2.2; ctx.strokeStyle = shade(skin, -.4); ctx.stroke();
    ell(-4, -27, 4.5, 6); ctx.fillStyle = skin; ctx.fill(); ctx.strokeStyle = ol; ctx.lineWidth = 1.4; ctx.stroke(); ell(-4, -27, 2.4, 3.6); ctx.fillStyle = L.face; ctx.fill();
    circ(-3, -19, 3); ctx.fillStyle = '#f7c948'; ctx.fill();
    ctx.fillStyle = shade(skin, -.2); poly([[-6, -38], [-2, -44], [2, -38]]); ctx.fill();
  } else {
    // nose & profile
    ctx.fillStyle = skin; poly([[15.5, -29], [20, -20], [15.5, -18.5]]); ctx.fill(); ctx.strokeStyle = ol; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(15.8, -28); ctx.lineTo(20, -20); ctx.lineTo(16, -18.5); ctx.stroke();
    // eye (almond + kohl)
    if (!blink) { ctx.beginPath(); ctx.moveTo(5.5, -26); ctx.quadraticCurveTo(9, -29.5, 13, -26.5); ctx.quadraticCurveTo(9, -23.8, 5.5, -26); ctx.fillStyle = L.demon ? '#ffd23f' : '#fffaf0'; ctx.fill(); circ(10.2, -26.4, 1.75); ctx.fillStyle = L.demon ? '#c01010' : '#1a0a04'; ctx.fill(); ctx.beginPath(); ctx.moveTo(5, -26); ctx.quadraticCurveTo(9, -30, 13.5, -26.8); ctx.lineTo(15.2, -27.8); ctx.lineWidth = 1.5; ctx.strokeStyle = '#120804'; ctx.stroke(); }
    else { ctx.beginPath(); ctx.moveTo(5.5, -26); ctx.quadraticCurveTo(9.5, -24.5, 13.5, -26); ctx.lineWidth = 1.5; ctx.strokeStyle = '#120804'; ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(4.5, -31); ctx.quadraticCurveTo(9.5, L.demon ? -31 : -33.5, 14.5, L.demon ? -33.5 : -31); ctx.lineWidth = L.demon ? 2.4 : 1.7; ctx.strokeStyle = '#1a0c06'; ctx.stroke();
    // mouth
    ctx.beginPath(); ctx.moveTo(11.5, -14); ctx.quadraticCurveTo(14, o.mood === 'sad' ? -15.5 : -12.6, 16.2, -14); ctx.lineWidth = 1.5; ctx.strokeStyle = L.female ? '#b0283a' : '#7a2a20'; ctx.stroke();
    if (L.demon) { ctx.fillStyle = '#fffaf0'; poly([[12, -14], [13.5, -9.5], [15, -14]]); ctx.fill(); }
    // ear + earring
    ell(-2, -24, 3.6, 5.2); ctx.fillStyle = skin; ctx.fill(); ctx.lineWidth = 1.3; ctx.strokeStyle = ol; ctx.stroke();
    if (!L.demon || L.crown) { circ(-2, -15.5, 3.4); ctx.lineWidth = 2; ctx.strokeStyle = '#f7c948'; ctx.stroke(); }
    if (L.mustache) { ctx.fillStyle = L.mustache; ctx.beginPath(); ctx.moveTo(10, -17); ctx.quadraticCurveTo(15, -19.5, 19, -17); ctx.quadraticCurveTo(21, -15, 22.5, -17.5); ctx.quadraticCurveTo(20, -13.5, 15, -15.2); ctx.quadraticCurveTo(12, -15, 10, -17); ctx.fill(); }
    if (L.beard) { ctx.fillStyle = L.beard; ctx.beginPath(); ctx.moveTo(-1, -20); ctx.quadraticCurveTo(6, -14, 16, -13); ctx.quadraticCurveTo(12, L.sage ? 10 : -2, 4, L.sage ? 14 : 0); ctx.quadraticCurveTo(-2, L.sage ? 2 : -6, -1, -20); ctx.fill(); }
    if (L.tilak) { ctx.fillStyle = '#e0142a'; ctx.fillRect(13.2, -37.5, 1.7, 6); ctx.strokeStyle = '#fff6dc'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(12, -37.5); ctx.quadraticCurveTo(12.3, -31.5, 14, -31.2); ctx.quadraticCurveTo(15.7, -31.5, 16, -37.5); ctx.stroke(); }
    if (L.bindi) { circ(14.6, -31.6, 1.5); ctx.fillStyle = '#d0102a'; ctx.fill(); }
    if (L.sage) { ctx.strokeStyle = '#fff4e0'; ctx.lineWidth = 1; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(10, -36.5 + i * 1.8); ctx.lineTo(15.5, -36.5 + i * 1.8); ctx.stroke(); } }
  }
  // hair cap
  if (!L.monkey) {
    ctx.fillStyle = L.hair || '#120a06'; ctx.beginPath(); ctx.arc(2, -24, r + 1.2, Math.PI * .92, Math.PI * 1.88); ctx.quadraticCurveTo(6, -33, -1, -30); ctx.quadraticCurveTo(-6, -24, -8, -14); ctx.closePath(); ctx.fill();
    if (L.demon && !L.crown) { ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI * (1.0 + i * .16); ctx.lineTo(2 + Math.cos(a) * (r + 7 + (i % 2) * 5), -24 + Math.sin(a) * (r + 7 + (i % 2) * 5)); } ctx.lineTo(2, -24); ctx.fill(); }
    if (L.demon) { ctx.fillStyle = '#efe2c4'; ctx.strokeStyle = '#6a5a3a'; ctx.lineWidth = 1.2; for (const hx of [-4, 7]) { ctx.beginPath(); ctx.moveTo(hx, -36); ctx.quadraticCurveTo(hx - 4, -48, hx - 10, -52); ctx.quadraticCurveTo(hx - 2, -46, hx + 5, -37); ctx.closePath(); ctx.fill(); ctx.stroke(); } }
    if (L.female) { circ(-11, -30, 7.5); ctx.fillStyle = L.hair; ctx.fill(); for (let i = 0; i < 7; i++) { const a = -1.4 + i * .45; circ(-11 + Math.cos(a) * 8, -30 + Math.sin(a) * 8, 1.7); ctx.fillStyle = '#fffaf0'; ctx.fill(); } ctx.strokeStyle = '#f7c948'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(8, -38.5); ctx.lineTo(12.5, -35); ctx.stroke(); circ(12.8, -34.3, 1.6); ctx.fillStyle = '#e0142a'; ctx.fill(); }
    if (L.sage) { ell(-3, -42, 8, 7.5); ctx.fillStyle = L.hair; ctx.fill(); ctx.strokeStyle = shade(L.hair, -.4); ctx.lineWidth = 1; ctx.stroke(); ctx.strokeStyle = '#e8b04a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-10, -40); ctx.lineTo(4, -40); ctx.stroke(); }
  }
  if (L.crown) crown(L.crown, L.female);
}
function crown(type, female) {
  ctx.save();
  if (type === 'tall') {
    ctx.beginPath(); ctx.moveTo(-12, -34); ctx.lineTo(16, -34); ctx.lineTo(12.5, -47); ctx.quadraticCurveTo(9, -60, 3, -72); ctx.quadraticCurveTo(-3, -60, -7, -47); ctx.closePath();
    ctx.fillStyle = lg(-12, 0, 16, 0, ['#a8700a', '#fff0a8', '#f7c948', '#b8860b']); ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = '#5a3a04'; ctx.stroke();
    ctx.strokeStyle = '#8a5a06'; ctx.lineWidth = 1.2; for (const yy of [-39, -47, -56]) { const hw = yy === -39 ? 13 : yy === -47 ? 9.5 : 6; ctx.beginPath(); ctx.moveTo(2 - hw, yy); ctx.quadraticCurveTo(2, yy + 2.5, 2 + hw + 1, yy); ctx.stroke(); }
    jewel(2.5, -43, 3); jewel(-6, -37, 1.6, '#1aa06a'); jewel(11, -37, 1.6, '#1aa06a'); circ(3, -74, 2.6); ctx.fillStyle = '#fff3b0'; ctx.fill();
    ctx.fillStyle = goldFill(-44, -30); ctx.beginPath(); ctx.moveTo(-11, -36); ctx.quadraticCurveTo(-22, -44, -19, -30); ctx.quadraticCurveTo(-15, -31, -11, -32); ctx.fill();
  } else if (type === 'mor') {
    ctx.save(); ctx.translate(-3, -37); ctx.rotate(-.42 + Math.sin(CLOCK * 2.2) * .04);
    ctx.strokeStyle = '#2f6a2a'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(0, 2); ctx.quadraticCurveTo(-2, -16, 0, -30); ctx.stroke();
    ctx.strokeStyle = 'rgba(60,170,120,.85)'; ctx.lineWidth = 1; for (let i = 0; i < 9; i++) { const yy = -4 - i * 3; ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(-5 - i * .3, yy - 4); ctx.moveTo(0, yy); ctx.lineTo(5 + i * .3, yy - 4); ctx.stroke(); }
    ell(0, -33, 8, 11); ctx.fillStyle = '#2a9a5a'; ctx.fill(); ell(0, -32, 5.6, 7.8); ctx.fillStyle = '#e8b830'; ctx.fill(); ell(0, -31.5, 4.2, 6); ctx.fillStyle = '#1aa0a8'; ctx.fill(); ell(0, -31, 2.5, 3.6); ctx.fillStyle = '#1a2a8a'; ctx.fill();
    ctx.restore();
    ctx.beginPath(); ctx.moveTo(-12, -33); ctx.lineTo(15, -33); ctx.lineTo(14, -38); ctx.quadraticCurveTo(2, -44, -11, -38); ctx.closePath();
    ctx.fillStyle = lg(-11, 0, 15, 0, ['#a8700a', '#fff0a8', '#f7c948', '#b8860b']); ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = '#5a3a04'; ctx.stroke(); jewel(3, -36.5, 2.2);
  } else {
    ctx.beginPath(); ctx.moveTo(-11, -34); ctx.lineTo(15, -34); ctx.lineTo(15, -39); ctx.lineTo(11, -47); ctx.lineTo(7, -40); ctx.lineTo(2, -50); ctx.lineTo(-3, -40); ctx.lineTo(-7, -47); ctx.lineTo(-11, -39); ctx.closePath();
    ctx.fillStyle = lg(-11, 0, 15, 0, ['#a8700a', '#fff0a8', '#f7c948', '#b8860b']); ctx.fill(); ctx.lineWidth = 1.3; ctx.strokeStyle = '#5a3a04'; ctx.stroke(); jewel(2, -38, 2.4);
  }
  ctx.restore();
}
function miniHead(L, i, t) {
  const skin = shade(L.skin, -.1 - Math.abs(i) * .025), ol = shade(skin, -.55);
  circ(2, -24, 15); ctx.fillStyle = skin; ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = ol; ctx.stroke();
  ctx.fillStyle = L.hair; ctx.beginPath(); ctx.arc(2, -24, 16, Math.PI * .92, Math.PI * 1.88); ctx.quadraticCurveTo(6, -33, -1, -30); ctx.closePath(); ctx.fill();
  const f = i < 0 ? -1 : 1; ctx.save(); if (f < 0) { ctx.translate(4, 0); ctx.scale(-1, 1); }
  ctx.fillStyle = '#fff6e0'; ell(9, -26, 3.4, 1.8); ctx.fill(); circ(10, -26, 1.4); ctx.fillStyle = '#5a0a0a'; ctx.fill();
  ctx.fillStyle = L.mustache; ctx.beginPath(); ctx.moveTo(9, -17); ctx.quadraticCurveTo(15, -20, 20, -16); ctx.quadraticCurveTo(14, -14, 9, -17); ctx.fill();
  ctx.strokeStyle = '#1a0c06'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(4.5, -30); ctx.lineTo(14, -32); ctx.stroke();
  ctx.restore(); crown('tall');
}

/* ---------------- creatures & props ---------------- */
function drawDeer(x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.dir || 1), s); if (o.alpha != null) ctx.globalAlpha *= o.alpha;
  const run = o.run ? 1 : 0, ph = t * 12, legs = [[-30, 0], [-22, Math.PI], [26, Math.PI * .5], [34, Math.PI * 1.5]];
  if (!o.noShadow) { ell(0, 4, 46, 7); ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.fill(); }
  const body = '#f2b42a', dark = '#a8700a', by = -58 + (run ? Math.sin(ph * 2) * 4 : Math.sin(t * 2) * 1);
  legs.forEach(([lx, p], k) => { const a = run ? Math.sin(ph + p) * .7 : (k % 2 ? .05 : -.05); limb([[lx, by + 8], [lx + Math.sin(a) * 26, by + 8 + Math.cos(a) * 26], [lx + Math.sin(a * .3) * 26 + Math.sin(a) * 26 * .2, 0]], 6, 3.5, k < 2 ? shade(body, -.1) : body, '#6a4004'); });
  ell(0, by, 44, 18); ctx.fillStyle = lg(0, by - 18, 0, by + 18, ['#ffe48a', body, dark]); ctx.fill(); ctx.lineWidth = 1.8; ctx.strokeStyle = '#6a4004'; ctx.stroke();
  for (let i = 0; i < 9; i++) { circ(-28 + (i * 37 % 56), by - 8 + (i * 13 % 16), 2.6); ctx.fillStyle = '#fff8e8'; ctx.fill(); }
  ctx.beginPath(); ctx.moveTo(30, by - 8); ctx.quadraticCurveTo(40, by - 30, 44, by - 44); ctx.lineWidth = 14; ctx.strokeStyle = body; ctx.lineCap = 'round'; ctx.stroke();
  ell(52, by - 48, 13, 8, .35); ctx.fillStyle = body; ctx.fill(); ctx.strokeStyle = '#6a4004'; ctx.lineWidth = 1.5; ctx.stroke();
  circ(53, by - 51, 1.8); ctx.fillStyle = '#1a0a04'; ctx.fill();
  ctx.strokeStyle = '#fff3b0'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(44, by - 56); ctx.lineTo(40, by - 74); ctx.lineTo(34, by - 80); ctx.moveTo(40, by - 74); ctx.lineTo(46, by - 82); ctx.moveTo(48, by - 57); ctx.lineTo(50, by - 76); ctx.lineTo(56, by - 82); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.globalAlpha *= .9; ctx.beginPath(); ctx.ellipse(-44, by - 6, 7, 4, -.6, 0, TAU); ctx.fill();
  if (o.glimmer) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rg(0, by, 4, 80, ['rgba(255,230,140,.5)', 'rgba(255,200,80,0)']); ctx.fillRect(-90, by - 90, 180, 150); }
  ctx.restore();
}
function drawBird(x, y, s, t, o = {}) {           // Jatayu, the noble vulture
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.dir || 1), s);
  const f = Math.sin(t * 7) * .9;
  for (const side of [-1, 1]) { ctx.save(); ctx.scale(1, side < 0 ? .85 : 1); ctx.beginPath(); ctx.moveTo(-6, -4); ctx.quadraticCurveTo(-30, -40 - f * 30, -80, -30 - f * 50); ctx.quadraticCurveTo(-50, -10 - f * 10, -6, 6); ctx.closePath(); ctx.fillStyle = side < 0 ? '#4a3420' : '#6a4a2a'; ctx.fill(); ctx.strokeStyle = '#2a1a0a'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore(); }
  ell(0, 0, 30, 14); ctx.fillStyle = '#5a3e22'; ctx.fill(); ctx.strokeStyle = '#2a1a0a'; ctx.stroke();
  circ(30, -12, 10); ctx.fillStyle = '#e8d8c0'; ctx.fill(); ctx.stroke(); ctx.fillStyle = '#f7c948'; poly([[38, -14], [50, -8], [38, -6]]); ctx.fill(); circ(32, -14, 1.8); ctx.fillStyle = '#1a0a04'; ctx.fill();
  crown('small'); ctx.restore();
}
function drawFlame(x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 3; i++) {
    const k = 1 - i * .28, w = Math.sin(t * 9 + i * 2) * 3;
    ctx.beginPath(); ctx.moveTo(-14 * k, 0); ctx.quadraticCurveTo(-16 * k, -22 * k, w, -46 * k - Math.sin(t * 13 + i) * 5); ctx.quadraticCurveTo(16 * k, -22 * k, 14 * k, 0); ctx.closePath();
    ctx.fillStyle = ['rgba(255,90,20,.75)', 'rgba(255,170,40,.8)', 'rgba(255,245,190,.95)'][i]; ctx.fill();
  }
  ctx.fillStyle = rg(0, -16, 2, 70, ['rgba(255,170,60,.35)', 'rgba(255,120,30,0)']); ctx.fillRect(-80, -90, 160, 120);
  ctx.restore();
}
function drawDiya(x, y, s, t, lit, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (lit) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rg(0, -14, 1, 60, ['rgba(255,200,90,.55)', 'rgba(255,140,40,0)']); ctx.fillRect(-60, -74, 120, 110); ctx.restore(); }
  ctx.beginPath(); ctx.moveTo(-18, -6); ctx.quadraticCurveTo(0, 14, 18, -6); ctx.quadraticCurveTo(24, -9, 22, -11); ctx.lineTo(-20, -9); ctx.closePath(); ctx.fillStyle = lg(0, -10, 0, 10, ['#e87a3a', '#a8401a', '#6a2208']); ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = '#3a1004'; ctx.stroke();
  ctx.strokeStyle = '#f7c948'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-14, -3); ctx.quadraticCurveTo(0, 8, 14, -3); ctx.stroke();
  if (lit) { const w = Math.sin(t * 11 + x) * 1.5; ctx.beginPath(); ctx.moveTo(15, -10); ctx.quadraticCurveTo(12, -18, 17 + w, -30); ctx.quadraticCurveTo(22, -18, 19, -10); ctx.closePath(); ctx.fillStyle = lg(0, -30, 0, -10, ['#fff8d0', '#ffc23a', '#ff6a10']); ctx.fill(); }
  else { ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(17, -10); ctx.lineTo(18, -15); ctx.stroke(); }
  ctx.restore();
}
function drawYagna(x, y, s, t, lvl = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (let i = 0; i < 3; i++) { rr(-44 + i * 6, -10 - i * 9, 88 - i * 12, 11, 2); fs(lg(0, -30, 0, 0, ['#e8c890', '#b08a50']), '#5a3a14', 1.4); }
  ctx.restore(); if (lvl > 0) drawFlame(x, y - 27 * s, s * (.7 + lvl * .6), t);
}
function drawShivaBow(x, y, s, bend = 0, broken = 0, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const sag = 26 + bend * 60;
  const half = (side) => { ctx.save(); if (broken) { ctx.translate(side * broken * 40, broken * 30); ctx.rotate(side * broken * .5); } ctx.beginPath(); ctx.moveTo(0, -4 - sag * .15); ctx.quadraticCurveTo(side * 120, -sag, side * 230, 0); ctx.lineWidth = 16; ctx.strokeStyle = '#2a1204'; ctx.stroke(); ctx.lineWidth = 11; ctx.strokeStyle = lg(-230, 0, 230, 0, ['#ffe9a0', '#c8890e', '#fff3b0', '#c8890e', '#ffe9a0']); ctx.stroke(); ctx.restore(); };
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rg(0, -20, 10, 260, ['rgba(140,200,255,.25)', 'rgba(140,200,255,0)']); ctx.fillRect(-280, -200, 560, 280); ctx.restore();
  half(-1); half(1);
  if (!broken) { ctx.beginPath(); ctx.moveTo(-230, 0); ctx.lineTo(0, bend * 20); ctx.lineTo(230, 0); ctx.lineWidth = 2; ctx.strokeStyle = bend > 0 ? '#fff6dc' : 'rgba(255,246,220,.35)'; ctx.stroke(); }
  ctx.restore();
}
function drawSetuStone(x, y, w, h, t, o = {}) {
  ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot);
  rr(-w / 2, -h / 2, w, h, h * .35); ctx.fillStyle = lg(0, -h / 2, 0, h / 2, ['#c9c2b4', '#8a8274', '#5a5248']); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#2e2a24'; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.12)'; rr(-w / 2 + 4, -h / 2 + 3, w - 8, h * .3, 4); ctx.fill();
  T('राम', 0, 2, Math.min(h * .6, 24), '#ffcf5a', 'center', { w: 800, f: FB, stroke: '#5a2a04', sw: 3 });
  ctx.restore();
}
function drawMountain(x, y, s, t, o = {}) {           // Dronagiri with glowing herbs
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-90, 10); ctx.lineTo(-60, -50); ctx.lineTo(-30, -40); ctx.lineTo(0, -100); ctx.lineTo(28, -60); ctx.lineTo(55, -72); ctx.lineTo(92, 10); ctx.quadraticCurveTo(0, 34, -90, 10); ctx.closePath();
  ctx.fillStyle = lg(0, -100, 0, 20, ['#eef4ff', '#8a9ab0', '#4a5a4a', '#3a2a1a']); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#1a1a22'; ctx.stroke();
  for (let i = 0; i < 9; i++) { const hx = -60 + i * 15, hy = -10 - ((i * 37) % 40); ctx.save(); ctx.globalCompositeOperation = 'lighter'; circ(hx, hy, 6 + Math.sin(t * 4 + i) * 2); ctx.fillStyle = 'rgba(140,255,170,.45)'; ctx.fill(); ctx.restore(); circ(hx, hy, 2.4); ctx.fillStyle = '#d8ffe0'; ctx.fill(); }
  ctx.restore();
}
function drawPushpaka(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rg(0, 0, 10, 160, ['rgba(255,210,120,.35)', 'rgba(255,210,120,0)']); ctx.fillRect(-180, -160, 360, 260); ctx.restore();
  for (const side of [-1, 1]) { ctx.beginPath(); ctx.moveTo(side * 40, -10); ctx.quadraticCurveTo(side * 120, -70 + Math.sin(t * 3) * 8, side * 170, -30); ctx.quadraticCurveTo(side * 110, -20, side * 40, 6); ctx.closePath(); ctx.fillStyle = lg(0, -70, 0, 10, ['#fff3b0', '#e8a020']); ctx.fill(); ctx.strokeStyle = '#7a4a04'; ctx.lineWidth = 2; ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-90, -6); ctx.quadraticCurveTo(0, 50, 90, -6); ctx.lineTo(70, -22); ctx.lineTo(-70, -22); ctx.closePath(); ctx.fillStyle = lg(0, -22, 0, 30, ['#ffe48a', '#c8890e', '#7a4a04']); ctx.fill(); ctx.stroke();
  rr(-46, -62, 92, 42, 6); ctx.fillStyle = '#b81a2a'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-52, -62); ctx.quadraticCurveTo(0, -120, 52, -62); ctx.fillStyle = goldFill(-120, -60); ctx.fill(); ctx.stroke(); jewel(0, -84, 5);
  ctx.restore();
}

/* ---------------- painted backgrounds ---------------- */
function wavyY(x, base, amp, seed, fr) { let y = 0, n = 0; for (const f of fr) { y += Math.sin(TAU * f * x / W + seed * (f + 1.7)) / f; n += 1 / f; } return base - amp * (.5 + .5 * y / n); }
function mountains(base, amp, c1, c2, seed, fr = [1, 2, 3, 5, 9]) { ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W; x += 6) ctx.lineTo(x, wavyY(x, base, amp, seed, fr)); ctx.lineTo(W, H); ctx.closePath(); ctx.fillStyle = lg(0, base - amp, 0, base + 60, [c1, c2]); ctx.fill(); }
function treeBlob(x, y, r, c) { ctx.fillStyle = c; for (let i = 0; i < 5; i++) { circ(x + Math.cos(i * 1.3) * r * .55, y - r * .5 + Math.sin(i * 1.9) * r * .35, r * (.55 + (i % 3) * .12)); ctx.fill(); } ctx.fillRect(x - r * .08, y - r * .2, r * .16, r * .9); }
function forest(base, c, seed, sz = 40, n = 26) { const R = seeded(seed); ctx.fillStyle = c; ctx.fillRect(0, base, W, H - base); for (let i = 0; i < n; i++) { const x = R() * W, r = sz * (.6 + R() * .7); for (const dx of [0, -W, W]) treeBlob(x + dx, base + 6, r, c); } }
function palms(base, c, seed, n = 6) { const R = seeded(seed); ctx.strokeStyle = c; ctx.fillStyle = c; for (let i = 0; i < n; i++) { const x = R() * W, h = 90 + R() * 70; for (const dx of [0, -W, W]) { const px = x + dx; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(px, base); ctx.quadraticCurveTo(px + 18, base - h * .5, px + 8, base - h); ctx.stroke(); for (let k = 0; k < 7; k++) { const a = -Math.PI + k * .52; ctx.beginPath(); ctx.moveTo(px + 8, base - h); ctx.quadraticCurveTo(px + 8 + Math.cos(a) * 30, base - h - 22, px + 8 + Math.cos(a) * 58, base - h + 18 + Math.abs(Math.sin(a)) * 10); ctx.lineWidth = 5; ctx.stroke(); } } } }
function hut(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#9a7040'; ctx.fillRect(-40, -46, 80, 46); ctx.fillStyle = '#5a3a18'; ctx.fillRect(-12, -32, 24, 32); ctx.beginPath(); ctx.moveTo(-58, -42); ctx.lineTo(0, -92); ctx.lineTo(58, -42); ctx.closePath(); ctx.fillStyle = lg(0, -92, 0, -42, ['#e8c070', '#a87830']); ctx.fill(); ctx.strokeStyle = '#5a3a14'; ctx.lineWidth = 2; ctx.stroke(); for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.moveTo(-50 + i * 14, -46); ctx.lineTo(-2 + i * 1.5, -88); ctx.strokeStyle = 'rgba(90,58,20,.4)'; ctx.lineWidth = 1; ctx.stroke(); } ctx.restore(); }
function palace(x, y, s, wall, dome, win) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const g = c => lg(0, -260, 0, 0, [shade(c, .25), c, shade(c, -.25)]);
  ctx.fillStyle = g(wall); ctx.fillRect(-300, -90, 600, 90); for (let i = 0; i < 30; i++) ctx.fillRect(-300 + i * 20, -98, 12, 8);
  [[-230, 120, 70], [230, 120, 70], [-120, 170, 90], [120, 170, 90], [0, 230, 120]].forEach(([dx, h, w]) => {
    ctx.fillStyle = g(wall); ctx.fillRect(dx - w / 2, -h, w, h);
    ctx.beginPath(); ctx.moveTo(dx - w / 2 - 6, -h); ctx.quadraticCurveTo(dx - w / 2, -h - w * .7, dx, -h - w * .95); ctx.quadraticCurveTo(dx + w / 2, -h - w * .7, dx + w / 2 + 6, -h); ctx.closePath(); ctx.fillStyle = g(dome); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = dome; ctx.fillRect(dx - 1.5, -h - w * .95 - 20, 3, 20); ctx.beginPath(); ctx.moveTo(dx + 1.5, -h - w * .95 - 20); ctx.lineTo(dx + 22, -h - w * .95 - 14); ctx.lineTo(dx + 1.5, -h - w * .95 - 8); ctx.fillStyle = '#ff6a1a'; ctx.fill();
    for (let r = 0; r < 3; r++) for (let c = 0; c < Math.floor(w / 24); c++) { rr(dx - w / 2 + 8 + c * 24, -h + 16 + r * 34, 12, 20, [6, 6, 0, 0]); ctx.fillStyle = win; ctx.fill(); }
  });
  ctx.restore();
}
function lankaCity(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-420, 40); ctx.lineTo(-240, -80); ctx.lineTo(-120, -50); ctx.lineTo(0, -150); ctx.lineTo(130, -60); ctx.lineTo(260, -90); ctx.lineTo(420, 40); ctx.closePath(); ctx.fillStyle = lg(0, -150, 0, 40, ['#2a1a2a', '#140a14']); ctx.fill();
  const R = seeded(77);
  for (let i = 0; i < 26; i++) { const bx = -300 + R() * 600, by = -60 - (1 - Math.abs(bx) / 320) * 90 + R() * 30, bw = 26 + R() * 34, bh = 40 + R() * 90;
    ctx.fillStyle = lg(0, by - bh, 0, by, ['#ffe48a', '#d89a1e', '#8a5a0a']); ctx.fillRect(bx - bw / 2, by - bh, bw, bh); ctx.beginPath(); ctx.moveTo(bx - bw / 2 - 3, by - bh); ctx.quadraticCurveTo(bx, by - bh - bw, bx + bw / 2 + 3, by - bh); ctx.fill();
    for (let k = 0; k < 4; k++) { ctx.fillStyle = 'rgba(255,250,210,.9)'; ctx.fillRect(bx - bw / 2 + 5 + (k % 2) * (bw - 14), by - bh + 10 + Math.floor(k / 2) * 22, 4, 8); } }
  ctx.restore();
}
function stars(seed, n, maxY) { const R = seeded(seed); for (let i = 0; i < n; i++) { const x = R() * W, y = R() * maxY, r = R() * 1.4 + .3; ctx.fillStyle = `rgba(255,255,240,${.4 + R() * .6})`; circ(x, y, r); ctx.fill(); } }
function skyFill(st) { ctx.fillStyle = lg(0, 0, 0, H, st); ctx.fillRect(0, 0, W, H); }
function cloudsLayer(seed, y0, y1, col, n = 7) { const R = seeded(seed); for (let i = 0; i < n; i++) { const x = R() * W, y = y0 + R() * (y1 - y0), w = 80 + R() * 140; for (const dx of [0, -W, W]) { ctx.fillStyle = col; for (let k = 0; k < 5; k++) { ell(x + dx - w / 2 + k * w / 4, y - Math.sin(k / 4 * Math.PI) * 16, w * .22, 14 + Math.sin(k / 4 * Math.PI) * 10); ctx.fill(); } } } }

/* recipe: static layers are cached per (name, layer); parallax uses cam */
const BG = {
  ashram: { music: 'calm', layers: [
    [0, () => { skyFill(['#3a2258', '#c2557a', '#ffb36b', '#ffe6b0']); ctx.fillStyle = rg(900, 330, 10, 200, ['rgba(255,246,200,.95)', 'rgba(255,200,120,0)']); ctx.fillRect(600, 100, 600, 460); circ(900, 330, 48); ctx.fillStyle = '#fff3cf'; ctx.fill(); }],
    [.08, () => cloudsLayer(3, 90, 230, 'rgba(255,214,190,.45)')],
    [.18, () => mountains(380, 120, '#7a5a8a', '#5a4a6a', 1.3)],
    [.35, () => mountains(450, 80, '#3f5c4a', '#2c4436', 2.1)],
    [.55, () => { forest(500, '#1f3a26', 7, 46, 24); }],
    [1, () => { ctx.fillStyle = lg(0, 540, 0, H, ['#6a8a2a', '#3a5a16', '#24380c']); ctx.fillRect(0, 540, W, H - 540); hut(160, 560, 1); hut(1120, 558, .85); }],
  ] },
  court: { music: 'court', layers: [
    [0, () => { skyFill(['#3a0a10', '#6a1820', '#2a0608']); for (let i = 0; i < 9; i++) { const x = 70 + i * 142; ctx.fillStyle = lg(x - 18, 0, x + 18, 0, ['#8a5a0a', '#fff0a8', '#c8890e', '#6a4004']); ctx.fillRect(x - 16, 80, 32, 500); ctx.fillRect(x - 26, 80, 52, 18); ctx.fillRect(x - 26, 560, 52, 20); }
      for (let i = 0; i < 8; i++) { const x = 141 + i * 142; ctx.beginPath(); ctx.moveTo(x - 55, 98); ctx.quadraticCurveTo(x, 20, x + 55, 98); ctx.lineWidth = 8; ctx.strokeStyle = '#c8890e'; ctx.stroke(); }
      ctx.fillStyle = lg(0, 0, 0, 80, ['#2a0608', '#5a1018']); ctx.fillRect(0, 0, W, 80); for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.moveTo(i * 96, 80); ctx.quadraticCurveTo(i * 96 + 48, 120, i * 96 + 96, 80); ctx.fillStyle = i % 2 ? '#b81a2a' : '#f7c948'; ctx.fill(); } }],
    [1, () => { ctx.fillStyle = lg(0, 560, 0, H, ['#7a1a1a', '#4a0a0a']); ctx.fillRect(0, 560, W, H - 560); ctx.fillStyle = lg(0, 560, 0, H, ['#c8890e', '#8a5a0a']); ctx.beginPath(); ctx.moveTo(420, 560); ctx.lineTo(860, 560); ctx.lineTo(1000, H); ctx.lineTo(280, H); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#b81a2a'; ctx.beginPath(); ctx.moveTo(450, 560); ctx.lineTo(830, 560); ctx.lineTo(960, H); ctx.lineTo(320, H); ctx.closePath(); ctx.fill(); }],
  ] },
  ayodhya: { music: 'court', layers: [
    [0, () => { skyFill(['#3a7ac8', '#8cc4ee', '#fde8c0']); circ(1050, 150, 40); ctx.fillStyle = '#fff8e0'; ctx.fill(); }],
    [.08, () => cloudsLayer(5, 60, 220, 'rgba(255,255,255,.7)')],
    [.25, () => { mountains(430, 60, '#9ab0c4', '#8aa0b4', 4.2); }],
    [.45, () => { palace(640, 520, 1.05, '#f4ead8', '#f7c948', '#7a4a2a'); }],
    [1, () => { ctx.fillStyle = lg(0, 520, 0, H, ['#d8b878', '#a8844a', '#6a4a22']); ctx.fillRect(0, 520, W, H - 520); ctx.fillStyle = 'rgba(80,140,200,.55)'; ctx.fillRect(0, 640, W, 30); }],
  ] },
  ayodhya_eve: { music: 'sad', layers: [
    [0, () => { skyFill(['#1a1238', '#5a2a5a', '#c8604a', '#f0a050']); stars(9, 50, 220); }],
    [.25, () => { mountains(430, 60, '#4a3a5a', '#3a2a4a', 4.2); }],
    [.45, () => { palace(640, 520, 1.05, '#c8a0a0', '#c88a3a', '#ffd88a'); }],
    [1, () => { ctx.fillStyle = lg(0, 520, 0, H, ['#7a5a4a', '#4a3028', '#2a1810']); ctx.fillRect(0, 520, W, H - 520); }],
  ] },
  ayodhya_night: { music: 'joy', layers: [
    [0, () => { skyFill(['#060a26', '#14204a', '#2a2a5a', '#4a3060']); stars(21, 160, 420); circ(1080, 120, 34); ctx.fillStyle = '#fff6dc'; ctx.fill(); }],
    [.25, () => { mountains(440, 50, '#1a1a3a', '#141430', 4.2); }],
    [.45, () => { palace(640, 520, 1.05, '#4a3a5a', '#8a6a3a', '#ffcf6a'); }],
    [1, () => { ctx.fillStyle = lg(0, 520, 0, H, ['#3a2a3a', '#20141e', '#100a10']); ctx.fillRect(0, 520, W, H - 520); }],
  ] },
  forest: { music: 'calm', layers: [
    [0, () => { skyFill(['#5ab0d8', '#a8dcec', '#f0f4d8']); }],
    [.08, () => cloudsLayer(8, 60, 200, 'rgba(255,255,255,.75)')],
    [.2, () => mountains(400, 100, '#7aa0a0', '#5a8a80', 6.2)],
    [.4, () => forest(450, '#3a6a3a', 11, 50, 26)],
    [.7, () => { forest(520, '#24482a', 13, 60, 18); }],
    [1, () => { ctx.fillStyle = lg(0, 560, 0, H, ['#7aa03a', '#4a7a22', '#2a4a14']); ctx.fillRect(0, 560, W, H - 560); const R = seeded(31); for (let i = 0; i < 60; i++) { circ(R() * W, 575 + R() * 140, 2.5); ctx.fillStyle = pick(['#ffd23f', '#ff6fa8', '#ffffff', '#ff8a1f']); ctx.fill(); } }],
  ] },
  dusk: { music: 'quest', layers: [
    [0, () => { skyFill(['#3a1a4a', '#a8405a', '#f08a3a', '#ffd88a']); circ(640, 420, 70); ctx.fillStyle = 'rgba(255,230,160,.9)'; ctx.fill(); }],
    [.2, () => mountains(420, 90, '#6a3a5a', '#4a2a4a', 6.7)],
    [.45, () => forest(470, '#3a2030', 17, 52, 26)],
    [.75, () => forest(540, '#1e1018', 19, 66, 16)],
    [1, () => { ctx.fillStyle = lg(0, 580, 0, H, ['#5a3a2a', '#2a1810']); ctx.fillRect(0, 580, W, H - 580); }],
  ] },
  darkwood: { music: 'battle', layers: [
    [0, () => { skyFill(['#0a1410', '#1a2a1e', '#2a3a26']); }],
    [.3, () => forest(380, '#14241a', 23, 70, 26)],
    [.6, () => forest(480, '#0e1a12', 29, 80, 20)],
    [1, () => { ctx.fillStyle = lg(0, 590, 0, H, ['#3a3a1e', '#1a1a0e']); ctx.fillRect(0, 590, W, H - 590); }],
  ] },
  kishkindha: { music: 'quest', layers: [
    [0, () => { skyFill(['#6ab4e0', '#b8e0f0', '#f8ecd0']); }],
    [.1, () => cloudsLayer(12, 70, 200, 'rgba(255,255,255,.7)')],
    [.25, () => { mountains(380, 160, '#b0906a', '#8a6a4a', 8.4, [1, 2, 4, 7]); }],
    [.5, () => { mountains(470, 110, '#8a6a42', '#6a4a2a', 9.1, [2, 3, 5]); palms(470, '#3a5a2a', 41, 5); }],
    [1, () => { ctx.fillStyle = lg(0, 560, 0, H, ['#b08a50', '#7a5a2a']); ctx.fillRect(0, 560, W, H - 560); }],
  ] },
  ocean: { music: 'quest', sea: 470, layers: [
    [0, () => { skyFill(['#2a6ab8', '#7ab8e8', '#f8e0b0']); ctx.fillStyle = rg(1000, 330, 10, 160, ['rgba(255,250,220,.9)', 'rgba(255,220,160,0)']); ctx.fillRect(840, 170, 320, 320); }],
    [.06, () => cloudsLayer(14, 60, 260, 'rgba(255,255,255,.8)', 9)],
    [.15, () => { ctx.fillStyle = lg(0, 470, 0, H, ['#1a6aa8', '#0a3a6a', '#04203e']); ctx.fillRect(0, 470, W, H - 470); }],
  ] },
  ocean_dusk: { music: 'quest', sea: 470, layers: [
    [0, () => { skyFill(['#2a1a4a', '#8a3a5a', '#ff8a3a', '#ffd88a']); circ(640, 470, 80); ctx.fillStyle = 'rgba(255,220,140,.9)'; ctx.fill(); }],
    [.06, () => cloudsLayer(16, 80, 300, 'rgba(255,170,140,.5)', 8)],
    [.15, () => { ctx.fillStyle = lg(0, 470, 0, H, ['#7a3a4a', '#2a1a3a', '#0a0a1e']); ctx.fillRect(0, 470, W, H - 470); }],
  ] },
  lanka: { music: 'night', layers: [
    [0, () => { skyFill(['#04040e', '#0e0e2a', '#2a1a3a']); stars(33, 180, 400); circ(1040, 110, 30); ctx.fillStyle = '#fff6dc'; ctx.fill(); }],
    [.25, () => { lankaCity(640, 470, 1.25); }],
    [1, () => { ctx.fillStyle = lg(0, 560, 0, H, ['#2a1a1a', '#140a0a']); ctx.fillRect(0, 560, W, H - 560); }],
  ] },
  vatika: { music: 'night', layers: [
    [0, () => { skyFill(['#060818', '#121a3a', '#2a2a4a']); stars(41, 140, 380); circ(260, 110, 30); ctx.fillStyle = '#fff6dc'; ctx.fill(); }],
    [.3, () => { lankaCity(900, 430, .8); }],
    [.6, () => { const R = seeded(51); forest(500, '#0e2016', 53, 64, 14); for (let i = 0; i < 120; i++) { circ(R() * W, 380 + R() * 140, 2.6); ctx.fillStyle = 'rgba(255,70,60,.85)'; ctx.fill(); } }],
    [1, () => { ctx.fillStyle = lg(0, 580, 0, H, ['#1a2a1a', '#0a140a']); ctx.fillRect(0, 580, W, H - 580); }],
  ] },
  battle: { music: 'battle', layers: [
    [0, () => { skyFill(['#2a0a0a', '#7a1a10', '#e8602a', '#ffb050']); circ(1000, 360, 60); ctx.fillStyle = 'rgba(255,200,120,.8)'; ctx.fill(); }],
    [.12, () => cloudsLayer(61, 100, 300, 'rgba(60,20,20,.45)', 8)],
    [.25, () => { lankaCity(1040, 470, .7); mountains(480, 60, '#4a1a14', '#2a0a08', 11.3); }],
    [.6, () => { const R = seeded(71); for (let i = 0; i < 40; i++) { const x = R() * W, h = 60 + R() * 60; ctx.strokeStyle = '#2a0a06'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, 540); ctx.lineTo(x, 540 - h); ctx.stroke(); ctx.fillStyle = pick(['#c8261a', '#f7c948', '#ff8a1f']); poly([[x, 540 - h], [x + 22, 540 - h + 6], [x, 540 - h + 12]]); ctx.fill(); } ctx.fillStyle = '#2a0a06'; ctx.fillRect(0, 530, W, 30); }],
    [1, () => { ctx.fillStyle = lg(0, 560, 0, H, ['#6a3a1a', '#3a1a0a']); ctx.fillRect(0, 560, W, H - 560); }],
  ] },
  himalaya: { music: 'quest', layers: [
    [0, () => { skyFill(['#04081e', '#0e1a3e', '#2a3a6a']); stars(81, 200, 420); circ(980, 120, 38); ctx.fillStyle = '#f4f8ff'; ctx.fill(); }],
    [.1, () => mountains(420, 220, '#dce8ff', '#6a7aa0', 13.7, [1, 2, 3, 6])],
    [.3, () => mountains(520, 150, '#8a9ac0', '#3a4a6a', 14.9, [2, 3, 5, 8])],
    [.6, () => mountains(640, 90, '#3a4a6a', '#1a2234', 15.3, [2, 4, 7])],
  ] },
  sky: { music: 'quest', layers: [
    [0, () => skyFill(['#3a8ad8', '#9ad0f4', '#e8f4ff'])],
    [.1, () => cloudsLayer(91, 40, 680, 'rgba(255,255,255,.55)', 10)],
    [.35, () => cloudsLayer(93, 60, 680, 'rgba(255,255,255,.8)', 8)],
  ] },
};
function drawBG(name, cam = 0, t = CLOCK) {
  const B = BG[name] || BG.forest;
  B.layers.forEach(([par, fn], i) => {
    const c = cached('bg_' + name + '_' + i, W, H, fn), off = par ? Math.round(-((cam * par) % W + W) % W * K) / K : 0;
    ctx.drawImage(c, off, 0, W + (off ? 1 : 0), H); if (off) ctx.drawImage(c, off + W - 1, 0, W + 1, H);
  });
  if (B.sea) seaWaves(B.sea, cam, t, name === 'ocean_dusk');
  if (name === 'ashram' || name === 'forest') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 14; i++) { const x = (i * 97 + t * 14 - cam * .6) % W, y = 300 + Math.sin(t * .7 + i) * 120 + i * 9; circ((x + W) % W, y, 1.6); ctx.fillStyle = 'rgba(255,240,180,.6)'; ctx.fill(); } ctx.restore(); }
  if (name === 'vatika' || name === 'lanka' || name === 'himalaya') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 18; i++) { const x = (i * 71 + Math.sin(t * .5 + i) * 40 - cam * .3) % W, y = 380 + Math.sin(t * .9 + i * 2) * 90 + (i % 5) * 30; circ((x + W) % W, y, 2); ctx.fillStyle = `rgba(200,255,160,${.3 + .3 * Math.sin(t * 3 + i)})`; ctx.fill(); } ctx.restore(); }
}
function seaWaves(y0, cam, t, dusk) {
  for (let r = 0; r < 9; r++) {
    const y = y0 + 10 + r * r * 3.2, amp = 2 + r * .9, sp = .4 + r * .22, len = 60 + r * 14;
    ctx.beginPath(); for (let x = -20; x <= W + 20; x += 10) ctx.lineTo(x, y + Math.sin((x + cam * sp) / len + t * (1 + r * .15) + r) * amp);
    ctx.lineWidth = 1.2 + r * .25; ctx.strokeStyle = dusk ? `rgba(255,${170 + r * 6},${120 + r * 8},${.22 + r * .03})` : `rgba(220,240,255,${.18 + r * .035})`; ctx.stroke();
  }
}
function vignette() { blit('vig', 0, 0, W, H, () => { ctx.fillStyle = rg(W / 2, H / 2, H * .45, H * 1.05, ['rgba(0,0,0,0)', 'rgba(10,0,0,.55)']); ctx.fillRect(0, 0, W, H); }); }
