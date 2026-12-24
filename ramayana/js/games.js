'use strict';
/* =========================================================
   games.js - shared play helpers + engines:
   archery, trial, dialogue, bridge, diya, catch
   ========================================================= */
const GROUND = 620;
const TOUCH = !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);
const ENGINES = {};

class Base {
  constructor(ch) { this.ch = ch; this.hero = ch.hero; this.t = 0; this.res = null; this.hearts = 5; this.maxHearts = 5; this.inv = 0; this.banners = []; }
  finish(win, stars, msg) { if (this.res) return; this.res = { win, stars: win ? clamp(Math.round(stars), 1, 3) : 0, msg: msg || '' }; if (win) { sfx.win(); petals(W / 2, H * .35, 70); } else sfx.lose(); }
  hurt(n = 1, x, y) {
    if (this.inv > 0 || this.res) return false;
    this.hearts = Math.max(0, this.hearts - n); this.inv = 1.1; hitFX('#ff3d3d', .4); sfx.hit();
    if (x != null) burst(x, y, 14, { k: 'star', c: ['#ff6a3a', '#ffd23f'], add: true, smin: 80, smax: 260, lmin: .3, lmax: .6 });
    if (this.hearts <= 0) this.finish(false, 0, this.loseMsg || _t('Your strength is spent. Rise and try again!'));
    return true;
  }
  banner(text, col = '#ffe27a', dur = 2.2) { this.banners.push({ text, col, t: 0, dur }); }
  tickBase(dt) { this.t += dt; this.inv = Math.max(0, this.inv - dt); this.banners.forEach(b => b.t += dt); this.banners = this.banners.filter(b => b.t < b.dur); }
  drawHearts(x = 30, y = 84) { for (let i = 0; i < this.maxHearts; i++) heart(x + i * 34, y, 12, i < this.hearts ? '#ff3d4a' : 'rgba(60,20,20,.6)', this.inv > 0 && i === this.hearts); }
  drawBanners() {
    const b = this.banners[this.banners.length - 1]; if (!b) return;
    const a = clamp(Math.min(b.t * 5, (b.dur - b.t) * 3), 0, 1), sc = .8 + .2 * ease.back(b.t * 4);
    ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, this.bannerY || 190); ctx.scale(sc, sc);
    ctx.font = `400 38px ${FH}`; const w = Math.min(1100, ctx.measureText(b.text).width + 90);
    glass(-w / 2, -36, w, 72, { r: 36, noShadow: true });
    goldText(b.text, 0, 2, 34, { grad: b.col === '#ffe27a' ? GOLDGRAD : b.col === 'red' ? REDGRAD : SAFFGRAD });
    ctx.restore();
  }
}
function heart(x, y, r, fill, blink) {
  if (blink && Math.floor(CLOCK * 12) % 2) return;
  ctx.beginPath(); ctx.moveTo(x, y + r * .95); ctx.bezierCurveTo(x - r * 1.7, y - r * .15, x - r * .65, y - r * 1.35, x, y - r * .42); ctx.bezierCurveTo(x + r * .65, y - r * 1.35, x + r * 1.7, y - r * .15, x, y + r * .95);
  ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#2a0604'; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x - r * .45, y - r * .45, r * .28, r * .18, -.6, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fill();
}
function hudPill(x, y, text, col = '#fff1d6', w) {
  ctx.font = `800 19px ${FB}`; w = w || ctx.measureText(text).width + 36;
  glass(x - w / 2, y - 19, w, 38, { r: 19, noShadow: true, lw: 2 }); T(text, x, y + 1, 19, col, 'center', { w: 800, sh: false }); return w;
}
function progressHUD(label, f, col = '#f7c948', y = 30) {
  glass(W / 2 - 230, y - 22, 460, 46, { r: 23, noShadow: true, lw: 2 });
  T(label, W / 2 - 210, y + 1, 17, '#ffe9b8', 'left', { w: 800, sh: false });
  ctx.font = `800 17px ${FB}`; const bx = Math.max(W / 2 - 40, W / 2 - 210 + ctx.measureText(label).width + 16);
  bar(bx, y - 8, W / 2 + 210 - bx, 16, f, col);
}
/* on-screen pad for touch devices: read in update, draw in draw */
function padRead(defs) {
  const held = new Set(), tapped = new Set(); if (!TOUCH) return { held, tapped };
  for (const d of defs) { if (IN.down && dist(IN.x, IN.y, d.x, d.y) < d.r) held.add(d.k); if (IN.tap && !IN.tap.used && dist(IN.tap.x, IN.tap.y, d.x, d.y) < d.r) { tapped.add(d.k); IN.tap.used = true; } }
  return { held, tapped };
}
function padDraw(defs) {
  if (!TOUCH) return;
  for (const d of defs) { const on = IN.down && dist(IN.x, IN.y, d.x, d.y) < d.r; circ(d.x, d.y, d.r); ctx.fillStyle = on ? 'rgba(255,220,140,.35)' : 'rgba(40,10,6,.35)'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(255,226,150,.6)'; ctx.stroke(); T(d.label, d.x, d.y + 1, d.r * .5, '#fff1d6', 'center', { w: 800, sh: false }); }
}
const onPad = (defs, x, y) => TOUCH && defs.some(d => dist(x, y, d.x, d.y) < d.r);
const padHit = (pad, k) => pad.held.has(k) || pad.tapped.has(k);
const pointerOnHUD = () => IN.y < 70 && IN.x > 1140;

/* ---------- arrows & projectiles ---------- */
class Arrow {
  constructor(x, y, vx, vy, o = {}) { this.x = x; this.y = y; this.vx = vx; this.vy = vy; this.g = o.g ?? 520; this.glow = o.glow; this.alive = true; this.stuck = 0; this.ang = Math.atan2(vy, vx); this.ally = o.ally; this.trail = []; this.big = o.big; }
  update(dt) {
    if (this.stuck) { this.stuck += dt; if (this.stuck > 1.4) this.alive = false; return; }
    this.vy += this.g * dt; this.x += this.vx * dt; this.y += this.vy * dt; this.ang = Math.atan2(this.vy, this.vx);
    if (this.glow) { this.trail.push([this.x, this.y]); if (this.trail.length > 14) this.trail.shift(); }
    if (this.y > GROUND + 22) { this.y = GROUND + 22; this.stuck = .001; }
    if (this.x > W + 120 || this.x < -120 || this.y < -600) this.alive = false;
  }
  tip() { return [this.x + Math.cos(this.ang) * 22, this.y + Math.sin(this.ang) * 22]; }
  draw() {
    if (this.trail.length > 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; for (let i = 1; i < this.trail.length; i++) { const f = i / this.trail.length; ctx.strokeStyle = `rgba(255,${200 + f * 55},${120 + f * 100},${f * .7})`; ctx.lineWidth = (this.big ? 16 : 7) * f; ctx.beginPath(); ctx.moveTo(this.trail[i - 1][0], this.trail[i - 1][1]); ctx.lineTo(this.trail[i][0], this.trail[i][1]); ctx.stroke(); } ctx.restore(); }
    ctx.save(); ctx.translate(this.x, this.y); ctx.rotate(this.ang); if (this.stuck) ctx.globalAlpha = clamp(1.4 - this.stuck, 0, 1);
    const k = this.big ? 1.6 : 1;
    ctx.scale(k, k);
    ctx.strokeStyle = '#5a3210'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-42, 0); ctx.lineTo(16, 0); ctx.stroke();
    ctx.fillStyle = this.glow ? '#fff7c0' : '#e8ecf4'; poly([[24, 0], [13, -4.5], [13, 4.5]]); ctx.fill(); ctx.strokeStyle = '#3a3a4a'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = this.ally ? '#6ab0ff' : '#ff6a3a'; poly([[-42, 0], [-32, -6], [-28, 0]]); ctx.fill(); poly([[-42, 0], [-32, 6], [-28, 0]]); ctx.fill();
    if (this.glow) { ctx.globalCompositeOperation = 'lighter'; circ(18, 0, 12); ctx.fillStyle = 'rgba(255,230,150,.45)'; ctx.fill(); }
    ctx.restore();
  }
}
class Proj {
  constructor(o) { Object.assign(this, { x: 0, y: 0, vx: 0, vy: 0, g: 600, r: 16, kind: 'rock', alive: true, rot: 0, home: 0, t: 0 }, o); }
  update(dt, tx, ty) {
    this.t += dt;
    if (this.home && tx != null) { const a = Math.atan2(ty - this.y, tx - this.x), sp = Math.hypot(this.vx, this.vy), cur = Math.atan2(this.vy, this.vx); let d = a - cur; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; const na = cur + clamp(d, -this.home * dt, this.home * dt); this.vx = Math.cos(na) * sp; this.vy = Math.sin(na) * sp; }
    else this.vy += this.g * dt;
    this.x += this.vx * dt; this.y += this.vy * dt; this.rot += dt * 4;
    if (this.y > GROUND + 40 || this.x < -100 || this.x > W + 200) this.alive = false;
  }
  draw() {
    ctx.save(); ctx.translate(this.x, this.y);
    if (this.kind === 'rock') {
      ctx.rotate(this.rot); ctx.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, rr_ = this.r * (.82 + ((i * 7) % 5) * .06); ctx.lineTo(Math.cos(a) * rr_, Math.sin(a) * rr_); } ctx.closePath();
      ctx.fillStyle = rg(-this.r * .3, -this.r * .3, 2, this.r * 1.2, ['#a89a88', '#6a5e50', '#3a322a']); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#1e1a16'; ctx.stroke();
      circ(this.r * .3, this.r * .1, this.r * .18); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fill();
    } else if (this.kind === 'filth') {
      ctx.globalAlpha = .9; for (let i = 0; i < 4; i++) { circ(Math.sin(this.t * 6 + i) * 4, -i * 7, this.r - i * 2); ctx.fillStyle = i % 2 ? '#3a2a1a' : '#5a3a1a'; ctx.fill(); }
      ctx.fillStyle = 'rgba(120,200,60,.6)'; circ(0, 0, 4); ctx.fill();
    } else if (this.kind === 'fire') {
      const a = Math.atan2(this.vy, this.vx); ctx.rotate(a);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { circ(-i * 9, Math.sin(this.t * 20 + i) * 2, 10 - i * 1.5); ctx.fillStyle = `rgba(255,${120 + i * 20},30,${.5 - i * .08})`; ctx.fill(); } ctx.restore();
      ctx.strokeStyle = '#2a1206'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(14, 0); ctx.stroke(); ctx.fillStyle = '#ffcf5a'; poly([[22, 0], [12, -5], [12, 5]]); ctx.fill();
    } else if (this.kind === 'serpent') {
      const a = Math.atan2(this.vy, this.vx); ctx.rotate(a);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; circ(0, 0, 22); ctx.fillStyle = 'rgba(80,255,140,.18)'; ctx.fill(); ctx.restore();
      ctx.lineCap = 'round'; ctx.beginPath(); for (let i = 0; i <= 12; i++) { const xx = -i * 4.5, yy = Math.sin(this.t * 18 - i * .8) * (2 + i * .5); i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
      ctx.lineWidth = 8; ctx.strokeStyle = '#0a3a1a'; ctx.stroke(); ctx.lineWidth = 5; ctx.strokeStyle = '#3ad86a'; ctx.stroke();
      ell(4, 0, 8, 6); ctx.fillStyle = '#2ab05a'; ctx.fill(); ctx.strokeStyle = '#0a3a1a'; ctx.lineWidth = 1.5; ctx.stroke(); circ(7, -2.5, 1.6); ctx.fillStyle = '#ffec3a'; ctx.fill();
    }
    ctx.restore();
  }
}
function boulderBreak(x, y) { burst(x, y, 16, { k: 'puff', c: ['#8a7e70', '#5a5048'], g: 400, smin: 60, smax: 260, rmin: 4, rmax: 10, lmin: .4, lmax: .9 }); sfx.thud(); }

/* ======================================================
   ARCHERY: tataka / yagna / deer / ravana / indrajit
   ====================================================== */
class Archery extends Base {
  constructor(ch) {
    super(ch); const c = ch.cfg; this.mode = c.mode; this.bgName = ch.bg;
    this.me = new Actor(ch.hero, 175, GROUND, { s: 1.15, pose: 'bow' }); this.me.aim = .25; this.me.weapon = 'bow'; this.out = {};
    this.arrows = []; this.proj = []; this.cool = 0; this.wasHold = false; this.shots = 0; this.hits = 0; this.charge = 0;
    this.loseMsg = _t('You have fallen. Steady your breath and try again.');
    const m = this.mode;
    if (m === 'tataka') { this.boss = new Actor('tataka', 1060, GROUND, { dir: -1, pose: 'walk' }); this.bhp = 8; this.throwT = 2.2; this.bossOut = {}; this.banner(_t('Defeat Tataka!')); }
    if (m === 'yagna') { this.purity = 100; this.kills = 0; this.dem = []; this.spawnT = .5; this.bossStage = 0; this.ally = new Actor('rama', 1150, GROUND, { s: 1.1, dir: -1, pose: 'bow' }); this.ally.aim = .7; this.ally.weapon = 'bow'; this.allyT = 6; this.sage = new Actor('vishwamitra', 690, GROUND - 4, { s: 1, dir: -1, pose: 'sit' }); this.banner(_t('Protect the sacred fire!')); }
    if (m === 'deer') { this.arrowsLeft = 12; this.deer = { x: 900, y: 610, vis: 0, st: 'wait', tm: .8, dir: -1, s: .9, hop: 0 }; this.reveal = null; this.banner(_t('Catch the golden deer!')); }
    if (m === 'ravana') { this.rv = new Actor('ravana', 1000, 520, { dir: -1, pose: 'bow' }); this.rv.weapon = 'bow'; this.rv.aim = .2; this.rvOut = {}; this.gone = new Array(10).fill(0); this.regrow = new Array(10).fill(0); this.cuts = 0; this.phase = 1; this.atkT = 2.4; this.cx = 1000; this.fall = 0; this.banner(_t('Cut down Ravana\'s heads!')); }
    if (m === 'indrajit') { this.ij = new Actor('indrajit', 900, 300, { dir: -1, pose: 'bow', s: .9 }); this.ij.weapon = 'bow'; this.ijOut = {}; this.ijHP = 6; this.spot = 0; this.st = 'hidden'; this.stT = 1; this.vis = 0; this.fired = false; this.clouds = [[780, 230], [960, 170], [1130, 260], [870, 390], [1090, 420]]; this.banner(_t('Find Indrajit in the clouds!')); }
  }
  pivot() { return [this.me.x + 8 * 1.15, this.me.y - 150 * 1.15]; }
  shoot(speed, glow) {
    const v = [Math.cos(this.me.aim), -Math.sin(this.me.aim)], h = this.out.hB || this.pivot();
    this.arrows.push(new Arrow(h[0] + v[0] * 40, h[1] + v[1] * 40, v[0] * speed, v[1] * speed, { glow, big: glow && this.mode === 'ravana' && this.phase === 2, g: glow ? 260 : 520 }));
    sfx.twang(); sfx.arrow(); this.shots++;
  }
  input(dt) {
    const me = this.me;
    if (kd('ArrowUp', 'KeyW')) me.aim += 1.3 * dt; if (kd('ArrowDown', 'KeyS')) me.aim -= 1.3 * dt;
    if (performance.now() - IN.lastMove < 2500 && IN.x > 0) { const [px, py] = this.pivot(); me.aim = Math.atan2(-(IN.y - py), Math.max(40, IN.x - px)); }
    me.aim = clamp(me.aim, -.45, 1.3);
    const canShoot = !(this.mode === 'deer' && this.arrowsLeft <= 0);
    const hold = ((IN.down && !pointerOnHUD()) || kd('Space')) && canShoot && !this.res;
    this.cool -= dt;
    if (hold && this.cool <= 0) {
      if (!this.wasHold) { me.drawAmt = 0; this.charge = 0; }
      me.nocked = true; me.drawAmt = Math.min(1, me.drawAmt + dt * 2.6);
      if (me.drawAmt >= 1 && this.mode === 'ravana' && this.phase === 2) { const pc = this.charge; this.charge = Math.min(1, this.charge + dt / 1.1); if (pc < 1 && this.charge >= 1) { sfx.conch(); sparks(this.out.hF ? this.out.hF[0] : 200, this.out.hF ? this.out.hF[1] : 400, 30); } }
      this.wasHold = true;
    } else {
      if (this.wasHold && me.drawAmt > .18) {
        const brahma = this.mode === 'ravana' && this.phase === 2 && this.charge >= 1;
        this.shoot(lerp(650, 1500, me.drawAmt), brahma); this.cool = brahma ? 1.2 : .22;
        if (this.mode === 'deer') this.arrowsLeft--;
        if (brahma) { FX.flash = .25; FX.fcol = '#fff3b0'; }
      }
      if (this.wasHold && me.drawAmt <= .18) { /* too weak: just relax */ }
      this.wasHold = false; me.nocked = this.cool <= 0 && hold; me.drawAmt = Math.max(0, me.drawAmt - dt * 5); this.charge = 0;
    }
  }
  update(dt) {
    this.tickBase(dt); this.input(dt); this.me.update(dt);
    const pc = [this.me.x + 10, this.me.y - 110];
    this.arrows.forEach(a => a.update(dt)); this.proj.forEach(p => p.update(dt, pc[0], pc[1]));
    // arrows shoot down projectiles
    for (const a of this.arrows) { if (a.stuck || !a.alive || a.ally) continue; const [tx, ty] = a.tip(); for (const p of this.proj) if (p.alive && dist(tx, ty, p.x, p.y) < p.r + 10) { p.alive = false; if (!a.glow) a.alive = false; if (p.kind === 'rock') boulderBreak(p.x, p.y); else { sparks(p.x, p.y, 14, p.kind === 'serpent' ? ['#a8ffb8', '#3ad86a'] : undefined); sfx.pop(); } floatText(_t('Blocked!'), p.x, p.y - 20, '#bff0ff', 20); } }
    // projectiles hit hero
    for (const p of this.proj) if (p.alive && p.kind !== 'filth' && dist(p.x, p.y, pc[0], pc[1]) < p.r + 42) { p.alive = false; if (p.kind === 'rock') boulderBreak(p.x, p.y); this.hurt(1, p.x, p.y); this.me.flash = .25; }
    this['u_' + this.mode](dt);
    this.arrows = this.arrows.filter(a => a.alive); this.proj = this.proj.filter(p => p.alive);
  }
  arrowHits(test) { for (const a of this.arrows) { if (a.stuck || !a.alive || a.ally) continue; const [tx, ty] = a.tip(); const r = test(tx, ty, a); if (r) { if (!(a.glow && this.mode !== 'ravana')) a.alive = false; return r === true ? a : r; } } return null; }

  /* ----- Tataka ----- */
  u_tataka(dt) {
    const b = this.boss; b.update(dt); const bo = this.bossOut;
    if (this.bhp <= 0) { b.pose = 'hurt'; b.alpha = Math.max(0, b.alpha - dt * .6); b.y += dt * 30; if (b.alpha <= .05) this.finish(true, this.hearts >= 5 ? 3 : this.hearts >= 3 ? 2 : 1); return; }
    if (b.pose === 'walk') { b.x += b.dir * 40 * dt; if (b.x < 960) { b.dir = 1; } if (b.x > 1130) b.dir = -1; }
    this.throwT -= dt;
    if (this.throwT <= 0 && b.pose !== 'throw' && b.pose !== 'hurt') { b.pose = 'throw'; b.swing = 0; b.dir = -1; this.thrown = false; sfx.roar(); }
    if (b.pose === 'throw') {
      b.swing += dt / .9;
      if (!this.thrown && b.swing > .55 && bo.hF) {
        this.thrown = true; const [hx, hy] = bo.hF, T_ = 1.75 - (6 - this.bhp) * .07, g = 600, tx = this.me.x + 10 + rand(-20, 20), ty = this.me.y - 110;
        this.proj.push(new Proj({ x: hx, y: hy, vx: (tx - hx) / T_, vy: (ty - hy - .5 * g * T_ * T_) / T_, g, r: rand(22, 30), kind: 'rock' })); sfx.whoosh();
        if (this.bhp <= 4 && Math.random() < .5) { const T2 = T_ + .35; this.proj.push(new Proj({ x: hx, y: hy, vx: (tx - hx) / T2, vy: (ty - hy - .5 * g * T2 * T2) / T2, g, r: 18, kind: 'rock' })); }
      }
      if (b.swing >= 1) { b.pose = 'walk'; this.throwT = rand(1.7, 2.6) - (8 - this.bhp) * .1; }
    }
    if (b.pose === 'hurt' && (this.hurtT -= dt) <= 0) { b.pose = 'walk'; }
    if (bo.chest) {
      const head = bo.head(2, -24);
      const a = this.arrowHits((x, y) => dist(x, y, head[0], head[1]) < 34 ? 'head' : (dist(x, y, bo.chest[0], bo.chest[1]) < 62 || (Math.abs(x - b.x) < 55 && y > b.y - 250 && y < b.y - 20)) ? 'body' : null);
      if (a) { const d = a === 'head' ? 2 : 1; this.bhp -= d; b.flash = .3; b.pose = 'hurt'; this.hurtT = .45; this.throwT = Math.max(this.throwT, .8); sfx.hit(); FX.shake = .25; floatText(a === 'head' ? _t('Critical!') : _t('Hit!'), b.x, b.y - 330, '#ffe27a', 28); if (this.bhp <= 0) { sfx.roar(); this.banner(_t('Tataka is defeated!')); } }
    }
  }
  /* ----- Yagna ----- */
  spawnDemon(boss) {
    const left = !boss && Math.random() < .35, id = boss === 1 ? 'rakshasa3' : boss === 2 ? 'rakshasa2' : pick(['rakshasa', 'rakshasa2', 'rakshasa3']);
    const d = { a: new Actor(id, left ? -80 : W + 80, rand(130, 330), { dir: left ? 1 : -1, pose: 'fly', s: boss ? 1.05 : .75 }), vx: (left ? 1 : -1) * (boss ? 95 : rand(110, 175) + this.kills * 4), hp: boss ? 4 : 1, boss, dropT: rand(.6, 2.2), out: {}, by: 0, ph: rand(0, 6) };
    d.by = d.a.y; d.a.weapon = null; this.dem.push(d);
  }
  u_yagna(dt) {
    this.sage.update(dt); this.ally.update(dt);
    if (this.kills >= 5 && this.bossStage === 0) { this.bossStage = 1; this.spawnDemon(1); this.banner(_t('Maricha attacks!'), 'red'); sfx.roar(); }
    if (this.kills >= 11 && this.bossStage === 2) { this.bossStage = 3; this.spawnDemon(2); this.banner(_t('Subahu attacks!'), 'red'); sfx.roar(); }
    this.spawnT -= dt; const cap = 2 + Math.min(3, Math.floor(this.kills / 4));
    if (this.spawnT <= 0 && this.dem.filter(d => !d.dead).length < cap && this.kills < 16) { this.spawnDemon(0); this.spawnT = rand(.9, 1.8); }
    for (const d of this.dem) {
      const a = d.a; a.update(dt);
      if (d.dead) { if (d.fling) { a.x += d.fvx * dt; a.y += d.fvy * dt; d.fvy += 200 * dt; } else { a.y += 260 * dt; } a.alpha -= dt * .9; continue; }
      a.x += d.vx * dt; d.ph += dt * 2.2; a.y = d.by + Math.sin(d.ph) * 22;
      d.dropT -= dt;
      if (d.dropT <= 0 && Math.abs(a.x - 560) < 300 + (d.boss ? 100 : 0)) { d.dropT = d.boss ? rand(.7, 1.1) : rand(1.6, 2.8); this.proj.push(new Proj({ x: a.x, y: a.y - 40, vx: d.vx * .25, vy: 30, g: 330, r: 13, kind: 'filth' })); }
      if (d.boss && ((a.x < 140 && d.vx < 0) || (a.x > W - 140 && d.vx > 0 && d.entered))) { d.vx = -d.vx; a.dir = Math.sign(d.vx); }
      if (a.x < W - 160) d.entered = true;
      if (!d.boss && (a.x < -140 || a.x > W + 140)) d.gone = true;
    }
    // filth landing on fire
    for (const p of this.proj) if (p.alive && p.kind === 'filth' && p.y > 600) { p.alive = false; if (Math.abs(p.x - 560) < 95) { this.purity = Math.max(0, this.purity - 16); burst(560, 600, 14, { k: 'puff', c: ['#3a3a2a', '#5a4a3a'], up: -120, smin: 30, smax: 120, rmin: 8, rmax: 16, lmin: .6, lmax: 1.2 }); sfx.bad(); floatText(_t('Defiled!'), 560, 520, '#ff8a7a', 24); if (this.purity <= 0) this.finish(false, 0, _t('The sacred fire is defiled. Guard it more closely!')); } else burst(p.x, 615, 6, { k: 'puff', c: ['#4a3a2a'], smin: 20, smax: 80, rmin: 4, rmax: 8 }); }
    // arrows vs demons
    for (const d of this.dem) {
      if (d.dead || !d.out.chest) continue; const o = d.out, hd = o.head(2, -24), rr_ = (d.boss ? 50 : 36);
      const a = this.arrowHits((x, y) => dist(x, y, o.chest[0], o.chest[1]) < rr_ || dist(x, y, hd[0], hd[1]) < rr_ * .7);
      if (a) {
        d.hp--; d.a.flash = .3; sfx.hit(); sparks(o.chest[0], o.chest[1], 10);
        if (d.hp <= 0) {
          d.dead = true; this.kills++; d.a.pose = 'hurt'; floatText(d.boss ? (d.boss === 1 ? _t('Maricha hurled away!') : _t('Subahu falls!')) : '+1', o.chest[0], o.chest[1] - 40, '#ffe27a', d.boss ? 28 : 24);
          if (d.boss === 1) { d.fling = 1; d.fvx = 1100; d.fvy = -500; this.bossStage = 2; this.banner(_t('Maricha is flung into the ocean!')); }
          if (d.boss === 2) { this.bossStage = 4; burst(o.chest[0], o.chest[1], 30, { k: 'ember', c: ['#ff6a1a', '#ffd23f'], add: true, smin: 100, smax: 400 }); sfx.fire(); }
        }
      }
    }
    // ally Rama shoots too
    this.allyT -= dt; const tgt = this.dem.find(d => !d.dead && !d.boss && d.out.chest && d.a.x > 300 && d.a.x < 1050);
    if (this.allyT <= 0 && tgt) { this.allyT = rand(5, 7); this.ally.drawAmt = 1; const ax = this.ally.x - 30, ay = this.ally.y - 175, tx = tgt.out.chest[0] + tgt.vx * .25, ty = tgt.out.chest[1], d = dist(ax, ay, tx, ty); this.arrows.push(new Arrow(ax, ay, (tx - ax) / d * 1400, (ty - ay) / d * 1400, { g: 0, ally: 1 })); this.ally.aim = Math.atan2(-(ty - ay), ax - tx); sfx.twang(); tgt.allyMark = d / 1400; }
    else this.ally.drawAmt = Math.max(0, this.ally.drawAmt - dt * 3);
    for (const d of this.dem) if (d.allyMark != null && !d.dead) { d.allyMark -= dt; if (d.allyMark <= 0) { d.allyMark = null; d.dead = true; this.kills++; d.a.pose = 'hurt'; sfx.hit(); floatText(_t('Rama!'), d.a.x, d.a.y - 60, '#bfe0ff', 22); this.arrows.filter(a => a.ally).forEach(a => a.alive = false); } }
    this.dem = this.dem.filter(d => !d.gone && d.a.alpha > 0);
    if (this.bossStage >= 4 && this.kills >= 16 && !this.dem.some(d => !d.dead)) this.finish(true, this.purity > 70 ? 3 : this.purity > 40 ? 2 : 1);
    if (this.bossStage >= 4 && this.kills < 16 && this.dem.filter(d => !d.dead).length === 0 && this.spawnT > 1) this.spawnT = .3;
  }
  /* ----- Golden deer ----- */
  u_deer(dt) {
    const d = this.deer; d.tm -= dt;
    if (d.st === 'wait' && d.tm <= 0) { d.st = 'show'; d.x = rand(560, 1150); d.y = rand(590, 640); d.dir = d.x > 900 ? -1 : (Math.random() < .5 ? -1 : 1); d.tm = [1.9, 1.6, 1.35][this.hits] || 1.3; d.dur = d.tm; sfx.chime(); }
    if (d.st === 'show') {
      d.x += d.dir * 150 * dt; if (d.x < 520 || d.x > 1210) d.dir = -d.dir; d.hop += dt * 7;
      d.vis = clamp(Math.min((d.dur - d.tm) * 4, d.tm * 4), 0, 1);
      if (d.tm <= 0) { d.st = 'wait'; d.tm = rand(.5, 1); d.vis = 0; sparks(d.x, d.y - 60, 8, ['#fff3b0', '#ffd23f']); }
      if (d.vis > .35) { const hy = d.y - 58 * d.s - Math.abs(Math.sin(d.hop)) * 16; const a = this.arrowHits((x, y) => ((x - d.x) / (55 * d.s)) ** 2 + ((y - hy) / (34 * d.s)) ** 2 < 1 || dist(x, y, d.x + d.dir * 50 * d.s, hy - 46 * d.s) < 22); if (a) { this.hits++; sfx.good(); sparks(d.x, hy, 34); burst(d.x, hy, 18, { k: 'star', c: ['#fff3b0', '#ffd23f'], add: true, smin: 80, smax: 300 }); floatText(this.hits + ' / 3', d.x, hy - 70, '#ffe27a', 30); d.st = 'wait'; d.vis = 0; d.tm = 1; if (this.hits >= 3) { this.reveal = { x: d.x, y: d.y, t: 0, a: new Actor('rakshasa', d.x, d.y, { dir: d.dir, pose: 'hurt' }) }; this.banner(_t('The deer was Maricha in disguise!')); this.finish(true, this.arrowsLeft >= 6 ? 3 : this.arrowsLeft >= 3 ? 2 : 1); } } }
    }
    if (this.reveal) { this.reveal.t += dt; this.reveal.a.update(dt); this.reveal.a.alpha = clamp(Math.min(this.reveal.t * 2, 2.5 - this.reveal.t), 0, 1); }
    if (this.arrowsLeft <= 0 && !this.arrows.some(a => !a.stuck) && this.hits < 3) this.finish(false, 0, _t('Out of arrows! The magical deer escaped. Try again.'));
  }
  /* ----- Ravana ----- */
  u_ravana(dt) {
    const r = this.rv, o = this.rvOut;
    if (this.fall) { this.fall += dt; r.pose = 'hurt'; r.alpha = clamp(1.6 - this.fall * .6, 0, 1); r.update(dt); if (this.fall > 2.4) this.finish(true, this.hearts >= 5 ? 3 : this.hearts >= 3 ? 2 : 1); return; }
    this.cx = 1000 + Math.sin(this.t * .35) * 70; r.x = this.cx + 10; r.y = 520 + Math.sin(this.t * 1.7) * 4; r.update(dt);
    for (let i = 0; i < 10; i++) if (this.gone[i]) { this.regrow[i] -= dt; if (this.regrow[i] <= 0) { this.gone[i] = 0; if (o.head) { const p = o.head(HEADX(i), HEADY(i)); sparks(p[0], p[1], 12, ['#ffe27a', '#ff9f1c']); } } }
    // attacks
    this.atkT -= dt; const atkInt = this.phase === 2 ? 1.5 : 2.3;
    if (this.atkT < .7) { r.nocked = true; r.drawAmt = Math.min(1, r.drawAmt + dt * 2); } else { r.drawAmt = Math.max(0, r.drawAmt - dt * 4); }
    const tx = this.me.x + 10, ty = this.me.y - 110;
    if (o.hF) r.aim = clamp(Math.atan2(-(ty - o.hF[1]), o.hF[0] - tx) + .25, -.3, .9);
    if (this.atkT <= 0 && o.hB) {
      this.atkT = atkInt + rand(-.3, .3); r.nocked = false; const [hx, hy] = o.hB, T_ = 1.45, g = 300;
      this.proj.push(new Proj({ x: hx - 30, y: hy, vx: (tx - hx) / T_, vy: (ty - hy - .5 * g * T_ * T_) / T_, g, r: 15, kind: 'fire' })); sfx.twang(); sfx.fire();
      if (this.phase === 2 && Math.random() < .45) { const T2 = 1.9; this.proj.push(new Proj({ x: hx - 30, y: hy, vx: (tx - hx) / T2, vy: (ty - hy - .5 * g * T2 * T2) / T2, g, r: 15, kind: 'fire' })); }
    }
    if (!o.head) return;
    // head hits
    const a = this.arrowHits((x, y, ar) => {
      if (this.phase === 2 && ar.glow && dist(x, y, o.chest[0], o.chest[1]) < 52) return 'heart';
      for (let i = 0; i < 10; i++) { if (i === 4 || this.gone[i]) continue; const p = o.head(HEADX(i), HEADY(i)); if (dist(x, y, p[0], p[1]) < 17 * o.sc) return 'h' + i; }
      const mh = o.head(2, -24); if (dist(x, y, mh[0], mh[1]) < 19 * o.sc) return 'main';
      if (dist(x, y, o.chest[0], o.chest[1]) < 44) return 'armor';
      return null;
    });
    if (!a) return;
    if (a === 'heart') { this.fall = .001; this.proj = []; FX.flash = .6; FX.fcol = '#ffffff'; sfx.thunder(); hitFX('#fff3b0', .8); this.banner(_t('The Brahmastra strikes Ravana\'s heart!')); petals(W * .75, 200, 90); return; }
    if (a === 'armor') { sparks(o.chest[0], o.chest[1], 8, ['#ffffff', '#ffd23f']); sfx.tick(); floatText(this.phase === 2 ? _t('Only the Brahmastra!') : _t('Armour!'), o.chest[0], o.chest[1] - 30, '#dfe6ff', 20); return; }
    sfx.hit(); r.flash = .2; this.cuts++;
    if (a === 'main') { const p = o.head(2, -24); sparks(p[0], p[1], 18); floatText(_t('It regrows!'), p[0], p[1] - 40, '#ffb0a0', 22); }
    else { const i = +a.slice(1); this.gone[i] = 1; this.regrow[i] = this.phase === 2 ? 3 : 5; const p = o.head(HEADX(i), HEADY(i)); sparks(p[0], p[1], 20, ['#ffffff', '#ffd23f', '#ff9f1c']); floatText(Math.min(this.cuts, 10) + ' / 10', p[0], p[1] - 40, '#ffe27a', 24); }
    if (this.phase === 1 && this.cuts >= 10) { this.phase = 2; this.banner(_t('Vibhishana: "Aim the Brahmastra at his heart!"'), '#ffe27a', 3.4); sfx.conch(); }
  }
  /* ----- Indrajit ----- */
  u_indrajit(dt) {
    const j = this.ij; j.update(dt); this.stT -= dt;
    if (this.st === 'hidden' && this.stT <= 0) { let n; do n = ri(0, this.clouds.length - 1); while (n === this.spot); this.spot = n; const [cx, cy] = this.clouds[n]; j.x = cx; j.y = cy + 30; this.st = 'shown'; this.stT = 2.1 - (6 - this.ijHP) * .1; this.fired = false; j.drawAmt = 0; j.nocked = true; sfx.whoosh(); }
    if (this.st === 'shown') {
      this.vis = Math.min(1, this.vis + dt * 4); j.drawAmt = Math.min(1, j.drawAmt + dt * 1.4);
      const tx = this.me.x, ty = this.me.y - 110; if (this.ijOut.hF) j.aim = clamp(Math.atan2(-(ty - this.ijOut.hF[1]), this.ijOut.hF[0] - tx), -.8, .6);
      if (!this.fired && j.drawAmt >= 1 && this.ijOut.hB) { this.fired = true; j.nocked = false; j.drawAmt = 0; const [hx, hy] = this.ijOut.hB, d = dist(hx, hy, tx, ty), sp = 380 + (6 - this.ijHP) * 25; this.proj.push(new Proj({ x: hx - 20, y: hy, vx: (tx - hx) / d * sp, vy: (ty - hy) / d * sp, home: 1.1, r: 15, kind: 'serpent' })); sfx.twang(); }
      if (this.stT <= 0) { this.st = 'hidden'; this.stT = rand(.6, 1.2); }
      const o = this.ijOut;
      if (o.chest && this.vis > .5) { const hd = o.head(2, -24); const a = this.arrowHits((x, y) => dist(x, y, o.chest[0], o.chest[1]) < 34 || dist(x, y, hd[0], hd[1]) < 22); if (a) { this.ijHP--; j.flash = .3; sfx.hit(); sparks(o.chest[0], o.chest[1], 22, ['#d8b0ff', '#ffffff']); floatText(this.ijHP > 0 ? _t('Hit! ') + (6 - this.ijHP) + ' / 6' : _t('Indrajit falls!'), o.chest[0], o.chest[1] - 50, '#ffe27a', 26); this.st = 'hidden'; this.stT = .9; if (this.ijHP <= 0) { this.fallen = { x: j.x, y: j.y, t: 0 }; this.finish(true, this.hearts >= 5 ? 3 : this.hearts >= 3 ? 2 : 1); } } }
    } else this.vis = Math.max(0, this.vis - dt * 4);
  }
  draw() {
    drawBG(this.bgName, 0, this.t);
    const m = this.mode;
    if (m === 'yagna') { drawYagna(560, 640, 1.05, this.t, .3 + this.purity / 100 * .9); this.sage.draw(); this.ally.draw(); for (const d of this.dem) d.a.draw({ out: d.out }); if (this.purity < 60) { ctx.save(); ctx.globalAlpha = (60 - this.purity) / 90; ctx.fillStyle = '#1a1208'; ctx.fillRect(0, 0, W, H); ctx.restore(); } }
    if (m === 'tataka') this.boss.draw({ out: this.bossOut });
    if (m === 'deer') {
      const d = this.deer; if (d.vis > 0) { const hy = Math.abs(Math.sin(d.hop)) * 16; drawDeer(d.x, d.y - hy, d.s, this.t, { dir: d.dir, run: 1, alpha: d.vis, glimmer: 1 }); }
      if (this.reveal) this.reveal.a.draw();
      blit('deerbush', 0, 0, W, H, () => { const R = seeded(5); for (let i = 0; i < 7; i++) { const x = 480 + i * 120 + R() * 60, y = 650 + R() * 30; for (let k = 0; k < 6; k++) { circ(x + Math.cos(k) * 30, y - 16 + Math.sin(k * 2) * 10, 26 - k * 2); ctx.fillStyle = k % 2 ? '#24502a' : '#2e6a32'; ctx.fill(); } } });
    }
    if (m === 'ravana') { drawChariot(this.cx, 560, this.t); this.rv.draw({ out: this.rvOut, headsGone: this.gone }); if (this.phase === 2 && !this.fall && this.rvOut.chest) { const [x, y] = this.rvOut.chest, p = .5 + .5 * Math.sin(this.t * 6); ctx.save(); ctx.globalCompositeOperation = 'lighter'; circ(x, y, 30 + p * 8); ctx.strokeStyle = `rgba(255,230,140,${.4 + p * .4})`; ctx.lineWidth = 3; ctx.stroke(); ctx.restore(); } }
    if (m === 'indrajit') {
      if (this.vis > 0) { this.ij.alpha = this.vis; this.ij.draw({ out: this.ijOut, glow: '#9a5fe0' }); }
      for (const [cx, cy] of this.clouds) stormCloud(cx, cy + 40, 1, this.t);
    }
    // hero
    this.me.draw({ out: this.out, glow: this.charge >= 1 ? '#fff3b0' : null });
    if (this.charge > 0 && this.out.hF) { ctx.save(); ctx.lineWidth = 5; ctx.strokeStyle = '#ffe27a'; ctx.beginPath(); ctx.arc(this.out.hF[0], this.out.hF[1], 30, -Math.PI / 2, -Math.PI / 2 + TAU * this.charge); ctx.stroke(); ctx.restore(); }
    // aim guide
    if (this.me.drawAmt > .15 && this.out.hB) {
      const v = [Math.cos(this.me.aim), -Math.sin(this.me.aim)], sp = lerp(650, 1500, this.me.drawAmt), g = (this.mode === 'ravana' && this.charge >= 1) ? 260 : 520; let x = this.out.hB[0] + v[0] * 40, y = this.out.hB[1] + v[1] * 40;
      ctx.save(); for (let i = 1; i <= 9; i++) { const tt = i * .045; circ(x + v[0] * sp * tt, y + v[1] * sp * tt + .5 * g * tt * tt, 3.2 - i * .25); ctx.fillStyle = `rgba(255,240,190,${.75 - i * .07})`; ctx.fill(); } ctx.restore();
    }
    this.proj.forEach(p => p.draw()); this.arrows.forEach(a => a.draw());
    // HUD
    this.drawHearts();
    if (m === 'tataka') progressHUD(_t('Tataka'), this.bhp / 8, '#ff4a3d');
    if (m === 'yagna') { progressHUD(_t('Yagna purity'), this.purity / 100, '#ffb030'); hudPill(W / 2, 92, _t('Demons ') + Math.min(this.kills, 16) + ' / 16'); }
    if (m === 'deer') { progressHUD(_t('Deer hit  ') + this.hits + ' / 3', this.hits / 3, '#ffd23f'); hudPill(W / 2, 92, _t('Arrows left: ') + this.arrowsLeft, this.arrowsLeft <= 3 ? '#ff9a8a' : '#fff1d6'); }
    if (m === 'ravana') { if (this.phase === 1) progressHUD(_t('Heads cut'), Math.min(1, this.cuts / 10), '#ffd23f'); else progressHUD(_t('Brahmastra charge'), this.charge, '#fff3b0'); }
    if (m === 'indrajit') progressHUD(_t('Indrajit'), this.ijHP / 6, '#9a5fe0');
    if (m === 'ravana' && this.phase === 2 && !this.fall) T(_t('Keep holding at full draw until the bow GLOWS, then release at his heart!'), W / 2, H - 28, 18, '#fff3b0', 'center', { w: 800, stroke: '#2a0806', sw: 4 });
    if (this.t < 6 && !this.res) T(TOUCH ? _t('Drag to aim · hold & release to shoot') : _t('Mouse to aim · hold & release to shoot  (or ↑ ↓ + Space)'), W / 2, H - 28, 17, 'rgba(255,240,210,.85)', 'center', { w: 700, stroke: '#2a0806', sw: 3 });
    this.drawBanners();
  }
}
const HEADI = [-4, 4, -3, 3, -2, 2, -1, 1, 5];
const HEADX = i => { const k = i - 4; return k * 15 + (k > 0 ? 4 : -4) + 1.64; };
const HEADY = i => Math.abs(i - 4) * 1.6 - 19.7;
ENGINES.archery = ch => new Archery(ch);

function drawChariot(x, y, t) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = '#3a1a08'; ctx.fillRect(-150, -6, 260, 10);
  const wheel = (wx, r) => { ctx.save(); ctx.translate(wx, 40); circ(0, 0, r); ctx.lineWidth = 9; ctx.strokeStyle = '#2a1206'; ctx.stroke(); ctx.lineWidth = 5; ctx.strokeStyle = '#c8890e'; ctx.stroke(); ctx.rotate(t * 2); for (let i = 0; i < 8; i++) { ctx.rotate(TAU / 8); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(r, 0); ctx.lineWidth = 3; ctx.strokeStyle = '#8a5a0a'; ctx.stroke(); } circ(0, 0, 9); ctx.fillStyle = '#f7c948'; ctx.fill(); ctx.restore(); };
  wheel(80, 56);
  ctx.beginPath(); ctx.moveTo(-130, -40); ctx.lineTo(110, -40); ctx.lineTo(130, 20); ctx.lineTo(-150, 20); ctx.closePath(); ctx.fillStyle = lg(0, -40, 0, 20, ['#ffe48a', '#c8890e', '#6a3a04']); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#3a1a04'; ctx.stroke();
  for (let i = 0; i < 6; i++) jewel(-110 + i * 40, -10, 5, i % 2 ? '#1aa06a' : '#e0142a');
  ctx.fillStyle = '#5a2a06'; ctx.fillRect(100, -230, 6, 200); ctx.beginPath(); ctx.moveTo(106, -230); ctx.lineTo(150 + Math.sin(t * 5) * 6, -218); ctx.lineTo(106, -200); ctx.fillStyle = '#2a0a2a'; ctx.fill();
  wheel(-90, 56);
  ctx.restore();
}
function stormCloud(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI; ell(Math.cos(a) * -90, -Math.sin(a) * 26 + 8, 50 - Math.abs(i - 3) * 4, 34); ctx.fillStyle = i % 2 ? '#3a2a3a' : '#4a3a4a'; ctx.fill(); }
  ell(0, 18, 110, 24); ctx.fillStyle = '#2a1a2a'; ctx.fill();
  if (Math.sin(t * 3.1 + x) > .985) { ctx.strokeStyle = '#e8e0ff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(10, 30); ctx.lineTo(-6, 70); ctx.lineTo(12, 80); ctx.lineTo(-4, 130); ctx.stroke(); }
  ctx.restore();
}

/* ======================================================
   TRIAL: lifting and breaking Shiva's bow
   ====================================================== */
class Trial extends Base {
  constructor(ch) {
    super(ch); this.phase = 0; this.lift = 0; this.bend = 0; this.needle = 0; this.nd = 1; this.zone = .22; this.pull = 0; this.mist = 0; this.timeLeft = 75; this.red = 0; this.redT = 1.6;
    this.me = new Actor(ch.hero, 520, GROUND, { s: 1.25, pose: 'lift' }); this.me.lift = 0; this.me.weapon = null; this.out = {};
    this.watch = [new Actor('janaka', 1010, GROUND - 40, { dir: -1, s: .95, pose: 'idle' }), new Actor('sita', 1130, GROUND - 40, { dir: -1, s: .95, pose: 'namaste' }), new Actor('vishwamitra', 140, GROUND - 40, { s: .95, pose: 'bless' })];
    this.broken = 0; this.bannerY = 236; this.banner(_t('Lift the bow of Shiva!'));
  }
  press() { return kp('Space', 'Enter', 'KeyJ') || !!(IN.tap && !IN.tap.used && !pointerOnHUD() && (IN.tap.used = true)); }
  hold() { return kd('Space', 'Enter', 'KeyJ') || (IN.down && !pointerOnHUD()); }
  update(dt) {
    this.tickBase(dt); this.watch.forEach(a => a.update(dt)); const me = this.me; me.update(dt);
    if (!this.res && this.phase < 3) { this.timeLeft -= dt; if (this.timeLeft <= 0) { this.finish(false, 0, _t('The bow did not move. Gather your strength and try again!')); return; } }
    if (this.phase === 0) {
      if (this.press()) { this.lift = Math.min(1, this.lift + .065 + (this.lift > .93 ? .05 : 0)); sfx.tick(); FX.shake = Math.max(FX.shake, .06); }
      if (this.lift < 1) this.lift = Math.max(0, this.lift - dt * .16 * (1 - this.lift * .4));
      me.pose = 'lift'; me.lift = this.lift; me.strain = .5 + this.lift * .5;
      if (this.lift >= 1) { this.phase = 1; me.pose = 'bow'; me.aim = 0; me.drawAmt = 0; me.nocked = false; sfx.good(); this.banner(_t('Now bend it: press in the golden zone!')); petals(640, 300, 20); }
    } else if (this.phase === 1) {
      this.needle += this.nd * dt * (1.1 + this.bend * .35); if (this.needle > 1) { this.needle = 1; this.nd = -1; } if (this.needle < -1) { this.needle = -1; this.nd = 1; }
      if (this.press()) {
        if (Math.abs(this.needle) < this.zone) { this.bend++; sfx.good(); FX.shake = .2; this.zone *= .82; floatText([_t('Steady!'), _t('Stronger!'), _t('It bends!')][this.bend - 1] || _t('Yes!'), 640, 260, '#ffe27a', 30); }
        else { this.mist++; sfx.bad(); this.bend = Math.max(0, this.bend - (this.bend > 0 ? 0 : 0)); floatText(_t('It slips!'), 640, 260, '#ff9a8a', 26); FX.shake = .15; }
        if (this.bend >= 3) { this.phase = 2; this.banner(_t('Draw the string! Release when it glows red'), '#ffe27a', 2.6); }
      }
      me.drawAmt = lerp(me.drawAmt, this.bend / 3 * .55, 1 - Math.exp(-dt * 8));
    } else if (this.phase === 2) {
      this.redT -= dt; this.grace = Math.max(0, (this.grace || 0) - dt); if (this.redT <= 0) { this.red = this.red ? 0 : 1; this.redT = this.red ? .7 : rand(1.0, 1.6); if (this.red) { sfx.tick(); this.grace = .3; } }
      if (this.hold()) {
        if (this.red && this.grace > 0) { /* reaction time */ } else if (this.red) { this.pull = Math.max(0, this.pull - dt * .9); if (!this.redHit) { this.redHit = 1; this.mist++; sfx.bad(); FX.shake = .25; floatText(_t('Strain! Let go!'), 640, 250, '#ff9a8a', 26); } }
        else { this.pull = Math.min(1, this.pull + dt * .32); FX.shake = Math.max(FX.shake, .04); }
      } else { this.pull = Math.max(0, this.pull - dt * .05); }
      if (!this.red) this.redHit = 0;
      me.drawAmt = .55 + this.pull * .45;
      if (this.pull >= 1) { this.phase = 3; this.broken = .001; sfx.thunder(); FX.flash = .8; FX.fcol = '#ffffff'; hitFX('#ffffff', 1); this.banner(_t('The bow of Shiva breaks!')); petals(640, 200, 90); }
    } else if (this.phase === 3) {
      this.broken += dt; me.pose = this.broken > .8 ? 'namaste' : 'bow'; me.drawAmt = 0;
      if (this.broken > .8) { this.watch[1].pose = 'namaste'; this.watch[0].pose = 'bless'; }
      if (this.broken > 2.6) this.finish(true, this.mist <= 1 ? 3 : this.mist <= 4 ? 2 : 1);
    }
  }
  draw() {
    drawBG('court', 0, this.t);
    this.watch.forEach(a => a.draw());
    // iron chest on wheels
    ctx.save(); ctx.translate(640, GROUND); rr(-210, -64, 420, 64, 8); ctx.fillStyle = lg(0, -64, 0, 0, ['#6a6a7a', '#3a3a4a', '#22222e']); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#c8890e'; ctx.stroke(); for (let i = 0; i < 8; i++) { circ(-180 + i * 51, -32, 6); ctx.fillStyle = '#f7c948'; ctx.fill(); } ctx.restore();
    const me = this.me;
    if (this.phase === 0) {
      me.draw({ out: this.out });
      const h = this.out.hF, by = h ? lerp(GROUND - 70, h[1], clamp(this.lift * 1.6, 0, 1)) : GROUND - 70;
      drawShivaBow(640, by, .9, 0, 0, this.t);
    } else {
      me.draw({ out: this.out, noBow: true });
      if (this.out.hF) bigBowV(this.out.hF[0] + 8, this.out.hF[1], .78, this.out.hB, this.broken, this.t);
    }
    // HUD
    if (this.phase === 0) { progressHUD(_t('Lift the bow'), this.lift, '#f7c948'); if (!this.res) T(TOUCH ? _t('TAP rapidly!') : _t('Tap SPACE / click rapidly!'), W / 2, 120, 28, '#fff1d6', 'center', { w: 800, stroke: '#2a0806', sw: 5 }); }
    if (this.phase === 1) {
      progressHUD(_t('Bend the bow  ') + this.bend + ' / 3', this.bend / 3, '#ff8a1f');
      const gx = W / 2, gy = 120, gw = 420; rr(gx - gw / 2, gy - 14, gw, 28, 14); ctx.fillStyle = 'rgba(30,8,6,.8)'; ctx.fill(); ctx.strokeStyle = '#f7c948'; ctx.lineWidth = 2; ctx.stroke();
      rr(gx - this.zone * gw / 2, gy - 12, this.zone * gw, 24, 12); ctx.fillStyle = lg(0, gy - 12, 0, gy + 12, ['#fff3b0', '#f7c948', '#c8890e']); ctx.fill();
      const nx = gx + this.needle * gw / 2; ctx.fillStyle = '#fff'; poly([[nx, gy - 22], [nx - 8, gy - 32], [nx + 8, gy - 32]]); ctx.fill(); ctx.fillRect(nx - 2, gy - 20, 4, 40);
      T(TOUCH ? _t('TAP in the gold') : _t('SPACE / click in the gold'), gx, gy + 40, 18, '#fff1d6', 'center', { w: 700, stroke: '#2a0806', sw: 4 });
    }
    if (this.phase === 2) {
      progressHUD(_t('Draw the string'), this.pull, this.red ? '#ff4a3d' : '#fff3b0');
      T(this.red ? _t('RELEASE!') : (TOUCH ? _t('HOLD to draw') : _t('HOLD Space / mouse')), W / 2, 120, this.red ? 40 : 26, this.red ? '#ff6a5a' : '#fff1d6', 'center', { w: 800, stroke: '#2a0806', sw: 6 });
      if (this.red) { ctx.save(); ctx.globalAlpha = .18; ctx.fillStyle = '#ff2a1a'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    }
    if (this.phase < 3) hudPill(110, 92, '⏱ ' + Math.ceil(this.timeLeft) + 's', this.timeLeft < 15 ? '#ff9a8a' : '#fff1d6', 120);
    this.drawBanners();
  }
}
function bigBowV(gx, gy, sc, hand, broken, t) {
  ctx.save(); ctx.translate(gx, gy);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rg(40, 0, 10, 260, ['rgba(140,200,255,.25)', 'rgba(140,200,255,0)']); ctx.fillRect(-200, -300, 500, 600); ctx.restore();
  const L = 230 * sc, half = sd => { ctx.save(); if (broken) { const b = Math.min(1, broken * 2); ctx.translate(b * 60, sd * b * 70); ctx.rotate(sd * b * .9); } ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(70 * sc, sd * L * .5, 26 * sc, sd * L); ctx.lineWidth = 16 * sc; ctx.strokeStyle = '#2a1204'; ctx.stroke(); ctx.lineWidth = 11 * sc; ctx.strokeStyle = lg(0, -L, 0, L, ['#ffe9a0', '#c8890e', '#fff3b0', '#c8890e', '#ffe9a0']); ctx.stroke(); ctx.restore(); };
  half(-1); half(1);
  if (!broken && hand) { const hx = hand[0] - gx, hy = hand[1] - gy; ctx.beginPath(); ctx.moveTo(26 * sc, -L); ctx.lineTo(hx, hy); ctx.lineTo(26 * sc, L); ctx.lineWidth = 2; ctx.strokeStyle = '#fff6dc'; ctx.stroke(); }
  if (broken && broken < .4) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; circ(0, 0, 80 + broken * 400); ctx.fillStyle = `rgba(255,255,230,${.6 - broken * 1.5})`; ctx.fill(); ctx.restore(); }
  ctx.restore();
}
ENGINES.trial = ch => new Trial(ch);

/* ======================================================
   DIALOGUE: choices of dharma
   ====================================================== */
class Dialogue extends Base {
  constructor(ch) {
    super(ch); this.tree = DLG[ch.cfg.tree]; this.i = -1; this.score = 0; this.next();
  }
  next() {
    this.i++; if (this.i >= this.tree.length) { const n = this.tree.length, need = Math.ceil(n * .6); if (this.score >= need) this.finish(true, this.score === n ? 3 : this.score >= n - 1 ? 2 : 1); else this.finish(false, 0, LANG === 'hi' ? n + ' में से केवल ' + this.score + ' चुनाव धर्म के अनुसार थे। सोचिए, ' + LOOK[this.hero].name + ' क्या करते, और फिर कोशिश करें।' : 'Only ' + this.score + ' of ' + n + ' choices followed dharma. Think as ' + LOOK[this.hero].name + ' would, and try again.'); return; }
    const nd = this.tree[this.i]; this.nd = nd; this.st = 'speak'; this.chars = 0; this.choice = null; this.order = shuffle(nd.ch.map((_, k) => k));
    this.spk = new Actor(nd.who, 900, 528, { dir: -1, s: 1.5, pose: 'talk', mood: nd.mood }); this.me = new Actor(nd.other || this.hero, 380, 528, { s: 1.5, pose: 'idle' });
    if (nd.who === 'ravana') this.spk.weapon = null;
    speak(nd.text);
  }
  update(dt) {
    this.tickBase(dt); if (this.res) return; this.spk.update(dt); this.me.update(dt);
    const txt = this.st === 'reply' ? this.choice.r : this.nd.text;
    this.chars = Math.min(txt.length, this.chars + dt * 55);
    if (this.st === 'speak') {
      if (this.chars >= txt.length) { this.spk.pose = 'idle'; }
      if ((kp('Space', 'Enter') || (IN.tap && !IN.tap.used && IN.tap.y < 420 && !pointerOnHUD())) && this.chars < txt.length) { this.chars = txt.length; if (IN.tap) IN.tap.used = true; }
      if (this.chars >= txt.length) { for (let k = 0; k < this.order.length; k++) if (kp('Digit' + (k + 1), 'Numpad' + (k + 1))) this.pickC(this.order[k]); }
    } else if (this.st === 'reply') {
      this.rt += dt;
      if (this.rt > .4 && (kp('Space', 'Enter') || (IN.tap && !IN.tap.used && !pointerOnHUD() && (IN.tap.used = true)))) { if (this.chars < txt.length) this.chars = txt.length; else this.next(); }
    }
  }
  pickC(k) { const c = this.nd.ch[k]; this.choice = c; this.st = 'reply'; this.chars = 0; this.rt = 0; if (c.good) { this.score++; sfx.good(); this.me.pose = 'namaste'; petals(380, 360, 16); } else { sfx.bad(); this.me.pose = 'grieve'; } speak(c.r); }
  draw() {
    drawBG(this.nd.bg || this.ch.bg, 0, this.t);
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(0, 0, W, H); ctx.restore();
    this.me.draw(); this.spk.draw();
    // name tags
    const tag = (a, x) => { const n = LOOK[a.id] ? LOOK[a.id].name : a.id; ctx.font = `800 18px ${FB}`; const w = ctx.measureText(n).width + 30; glass(x - w / 2, 150, w, 34, { r: 17, noShadow: true, lw: 1.5 }); T(n, x, 168, 18, '#ffe9b8', 'center', { w: 800, sh: false }); };
    tag(this.me, 380); tag(this.spk, 900);
    // lotuses (score)
    for (let k = 0; k < this.tree.length; k++) lotus(40 + k * 40, 92, 14, k < this.score ? 1 : k <= this.i ? .25 : .12);
    hudPill(W / 2, 30, _t('Choice ') + Math.min(this.i + 1, this.tree.length) + _t(' of ') + this.tree.length);
    const box = { x: 90, y: 440, w: 1100, h: 250 };
    glass(box.x, box.y, box.w, box.h, { r: 22 });
    if (this.st === 'speak') {
      const n = LOOK[this.nd.who].name; T(n, box.x + 30, box.y + 30, 22, '#ffd27a', 'left', { w: 800, f: FB });
      TW(this.nd.text.slice(0, Math.floor(this.chars)), box.x + 30, box.y + 64, box.w - 60, 21, '#fff1d6', 'left', { w: 600 });
      if (this.chars >= this.nd.text.length) {
        const n2 = this.order.length, bw = (box.w - 60 - (n2 - 1) * 14) / n2;
        this.order.forEach((k, j) => { const c = this.nd.ch[k], bx = box.x + 30 + j * (bw + 14); if (button(bx, box.y + 128, bw, 100, (j + 1) + '.  ' + c.t, { theme: 'dark', wrap: true, size: 17, key: 'Digit' + (j + 1) })) this.pickC(k); });
      }
    } else {
      const c = this.choice; T(c.good ? _t('🪷 A choice of dharma!') : _t('Hmm... not quite'), box.x + 30, box.y + 32, 24, c.good ? '#ffd27a' : '#ff9a8a', 'left', { w: 800 });
      TW(c.r.slice(0, Math.floor(this.chars)), box.x + 30, box.y + 74, box.w - 60, 22, '#fff1d6', 'left', { w: 600 });
      if (this.rt > .4) T(_t('▶ Click / Space to continue'), box.x + box.w - 30, box.y + box.h - 28, 17, 'rgba(255,230,180,.8)', 'right', { w: 700, sh: false });
    }
    this.drawBanners();
  }
}
function lotus(x, y, r, a) {
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y);
  for (let i = -2; i <= 2; i++) { ctx.save(); ctx.rotate(i * .42); ctx.beginPath(); ctx.moveTo(0, r * .5); ctx.quadraticCurveTo(-r * .45, -r * .2, 0, -r); ctx.quadraticCurveTo(r * .45, -r * .2, 0, r * .5); ctx.fillStyle = lg(0, -r, 0, r * .5, ['#fff0f6', '#ff8fb8', '#d0306a']); ctx.fill(); ctx.strokeStyle = '#7a1040'; ctx.lineWidth = 1; ctx.stroke(); ctx.restore(); }
  ctx.restore();
}
ENGINES.dialogue = ch => new Dialogue(ch);

/* ======================================================
   BRIDGE: Ram Setu stone stacking
   ====================================================== */
class Bridge extends Base {
  constructor(ch) {
    super(ch); this.need = ch.cfg.stones || 14; this.placed = 0; this.end = 330; this.cam = 0; this.hearts = this.maxHearts = 3; this.SW = 120; this.SY = 488;
    this.stones = []; this.carrier = new Actor('hanuman', 0, 0, { pose: 'carry', s: .8 }); this.carrier.weapon = null; this.cOut = {}; this.ct = 0; this.falling = null; this.drift = []; this.perfect = 0;
    this.army = []; this.loseMsg = _t('Too many stones drifted away. The ocean is wide; try again!'); this.banner(_t('Build the bridge to Lanka!'));
  }
  update(dt) {
    this.tickBase(dt); this.carrier.update(dt);
    const lvl = this.placed / this.need, speed = 1.3 + lvl * 1.5;
    this.ct += dt * speed; const range = 170;
    const cx = this.end + 60 + Math.sin(this.ct) * range;
    this.carrier.x = cx - 40; this.carrier.y = 300 + Math.sin(this.t * 2) * 6;
    const camT = clamp(this.end - 520, 0, 1e9); this.cam += (camT - this.cam) * (1 - Math.exp(-dt * 3));
    if (!this.falling && !this.res && (kp('Space', 'Enter', 'ArrowDown') || (IN.tap && !IN.tap.used && !pointerOnHUD() && (IN.tap.used = true)))) {
      const hx = this.cOut.hF ? this.cOut.hF[0] : cx, hy = this.cOut.hF ? this.cOut.hF[1] : 300;
      this.falling = { x: hx, y: hy + 20, vy: 0, rot: 0 }; sfx.whoosh();
    }
    const f = this.falling;
    if (f) {
      f.vy += 1500 * dt; f.y += f.vy * dt; f.rot = Math.sin(f.y * .03) * .05;
      if (f.y >= this.SY) {
        const left = f.x - this.SW / 2, gap = left - this.end;
        if (gap > 22 || gap < -this.SW * .8) { this.drift.push({ x: f.x, y: this.SY + 12, t: 0 }); sfx.splash(); const fx_ = f.x - this.cam; burst(fx_, this.SY + 10, 20, { k: 'drop', c: ['#bfe6ff', '#ffffff'], g: 700, up: -300, smin: 40, smax: 200 }); floatText(gap > 0 ? _t('Too far!') : _t('Too close!'), fx_, this.SY - 70, '#ff9a8a', 26); this.hurt(1, fx_, this.SY); }
        else {
          const perfect = Math.abs(gap) < 12; this.end = Math.max(this.end, left + this.SW - (gap < 0 ? 0 : 0));
          this.stones.push({ x: f.x, y: this.SY, bob: rand(0, 6), w: this.SW }); this.placed++; sfx.thud(); sfx.splash(); FX.shake = .15;
          const sx_ = f.x - this.cam; burst(sx_, this.SY + 18, 14, { k: 'drop', c: ['#bfe6ff', '#ffffff'], g: 600, up: -260, smin: 30, smax: 160 });
          if (perfect) { this.perfect++; floatText(_t('Perfect! Jai Shri Ram!'), sx_, this.SY - 80, '#ffe27a', 26); sfx.good(); sparks(sx_, this.SY - 10, 18); }
          else floatText('+1', sx_, this.SY - 70, '#fff1d6', 24);
          if (this.placed % 3 === 0) this.army.push({ x: f.x, id: pick(['vanara', 'vanara', 'sugriva']), a: null });
          if (this.placed >= this.need) { this.banner(_t('The bridge reaches Lanka!')); this.finish(true, this.hearts >= 3 ? 3 : this.hearts >= 2 ? 2 : 1); }
        }
        this.falling = null;
      }
    }
    this.drift.forEach(d => { d.t += dt; d.x += 40 * dt; }); this.drift = this.drift.filter(d => d.t < 4);
    this.army.forEach(v => { if (!v.a) v.a = new Actor(v.id, v.x, this.SY - 18, { s: .55, pose: 'victory', dir: -1 }); v.a.update(dt); });
  }
  draw() {
    drawBG('ocean', this.cam * 1, this.t);
    ctx.save(); ctx.translate(-this.cam, 0);
    // shore at start
    ctx.beginPath(); ctx.moveTo(-400, 480); ctx.lineTo(260, 480); ctx.quadraticCurveTo(320, 500, 340, 540); ctx.lineTo(340, H); ctx.lineTo(-400, H); ctx.closePath(); ctx.fillStyle = lg(0, 470, 0, H, ['#e8d098', '#b89a5a']); ctx.fill();
    const rama = this._r || (this._r = new Actor('rama', 140, 486, { s: .8, pose: 'bless' })); rama.update(1 / 60); rama.draw();
    const lak = this._l || (this._l = new Actor('lakshmana', 60, 486, { s: .78, pose: 'hold' })); lak.update(1 / 60); lak.draw();
    // Lanka on the horizon at the goal
    const goal = this.end + (this.need - this.placed) * this.SW; ctx.save(); ctx.translate(goal + 260, 470); ctx.globalAlpha = clamp(1 - (goal - this.end) / 900, .25, 1); lankaIsle(this.t); ctx.restore();
    for (const s of this.stones) drawSetuStone(s.x, s.y + Math.sin(this.t * 1.6 + s.bob) * 2.5, s.w, 46, this.t);
    for (const d of this.drift) { ctx.save(); ctx.globalAlpha = clamp(1 - d.t / 4, 0, 1); drawSetuStone(d.x, d.y + Math.sin(d.t * 3) * 4, this.SW, 46, this.t, { rot: .2 }); ctx.restore(); }
    this.army.forEach(v => v.a && v.a.draw());
    // drop guide
    if (!this.falling && this.cOut.hF) { const hx = this.cOut.hF[0]; ctx.save(); ctx.setLineDash([6, 8]); ctx.strokeStyle = 'rgba(255,240,200,.45)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(hx, this.cOut.hF[1] + 40); ctx.lineTo(hx, this.SY - 24); ctx.stroke(); ctx.restore(); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ell(this.end + this.SW / 2, this.SY + 4, this.SW / 2, 10); ctx.fillStyle = `rgba(255,230,120,${.18 + .12 * Math.sin(this.t * 6)})`; ctx.fill(); ctx.restore(); }
    this.carrier.draw({ out: this.cOut });
    if (!this.falling && this.cOut.hF) drawSetuStone(this.cOut.hF[0], this.cOut.hF[1] + 26, this.SW, 46, this.t);
    if (this.falling) drawSetuStone(this.falling.x, this.falling.y, this.SW, 46, this.t, { rot: this.falling.rot });
    ctx.restore();
    this.drawHearts(); progressHUD(_t('Bridge ') + this.placed + ' / ' + this.need, this.placed / this.need, '#9ad0ff');
    if (this.t < 6 && !this.res) T(TOUCH ? _t('TAP to drop the stone onto the end of the bridge') : _t('Click / SPACE to drop the stone onto the end of the bridge'), W / 2, H - 28, 18, '#fff1d6', 'center', { w: 700, stroke: '#2a0806', sw: 4 });
    this.drawBanners();
  }
}
function lankaIsle(t) {
  ctx.beginPath(); ctx.moveTo(-320, 20); ctx.quadraticCurveTo(-200, -60, -60, -90); ctx.lineTo(80, -140); ctx.lineTo(200, -70); ctx.quadraticCurveTo(300, -30, 360, 20); ctx.closePath(); ctx.fillStyle = lg(0, -140, 0, 20, ['#4a7a3a', '#2a4a22']); ctx.fill();
  for (let i = 0; i < 8; i++) { const x = -150 + i * 40, h = 40 + (i * 37 % 50); ctx.fillStyle = lg(0, -100 - h, 0, -90, ['#fff0a8', '#d89a1e']); ctx.fillRect(x, -95 - h + Math.abs(i - 4) * 8, 24, h); ctx.beginPath(); ctx.moveTo(x - 2, -95 - h + Math.abs(i - 4) * 8); ctx.quadraticCurveTo(x + 12, -120 - h + Math.abs(i - 4) * 8, x + 26, -95 - h + Math.abs(i - 4) * 8); ctx.fill(); }
}
ENGINES.bridge = ch => new Bridge(ch);

/* ======================================================
   DIYA: light Ayodhya for Deepavali
   ====================================================== */
class Diya extends Base {
  constructor(ch) {
    super(ch); this.timeLeft = 60; this.d = []; this.cur = 0; this.gust = null; this.gustT = 5;
    const rows = [[8, 260, 1020, 492, .8], [9, 190, 1090, 562, .95], [10, 120, 1160, 640, 1.1]];
    for (const [n, a, b, y, s] of rows) for (let i = 0; i < n; i++) this.d.push({ x: lerp(a, b, i / (n - 1)), y, s, lit: 0, glow: 0 });
    this.crowd = [new Actor('kausalya', 330, 470, { s: .78, pose: 'namaste' }), new Actor('bharata', 520, 470, { s: .8, pose: 'namaste' }), new Actor(this.hero === 'rama' ? 'sita' : 'rama', 760, 470, { s: .8, pose: 'bless', dir: -1 }), new Actor('vanara', 960, 470, { s: .7, pose: 'victory', dir: -1 })];
    this.banner(_t('Light every diya!'));
  }
  litCount() { return this.d.filter(d => d.lit).length; }
  light(d) { if (d.lit) return; d.lit = 1; d.glow = 1; const n = this.litCount(); tone(520 + n * 18, .25, 'sine', .05); sparks(d.x + 17 * d.s, d.y - 22 * d.s, 10); }
  update(dt) {
    this.tickBase(dt); this.crowd.forEach(a => a.update(dt)); if (this.res) return;
    this.timeLeft -= dt; if (this.timeLeft <= 0) { this.finish(false, 0, _t('The night wind won this time. Light the diyas faster!')); return; }
    const tp = IN.tap && !IN.tap.used ? IN.tap : null;
    if (tp && !pointerOnHUD()) { let best = null, bd = 50; for (const d of this.d) { const dd = dist(tp.x, tp.y, d.x, d.y - 8 * d.s); if (dd < bd) { bd = dd; best = d; } } if (best) { tp.used = true; this.light(best); this.cur = this.d.indexOf(best); } }
    if (IN.down && !pointerOnHUD()) for (const d of this.d) if (!d.lit && dist(IN.x, IN.y, d.x, d.y - 8 * d.s) < 34) this.light(d);
    if (kp('ArrowRight', 'KeyD')) this.cur = (this.cur + 1) % this.d.length; if (kp('ArrowLeft', 'KeyA')) this.cur = (this.cur - 1 + this.d.length) % this.d.length;
    if (kp('ArrowUp', 'KeyW', 'ArrowDown', 'KeyS')) { const c = this.d[this.cur], tgtY = kp('ArrowUp', 'KeyW') ? -1 : 1; let best = this.cur, bd = 1e9; this.d.forEach((d, i) => { if (Math.sign(d.y - c.y) === tgtY) { const dd = Math.abs(d.x - c.x) + Math.abs(d.y - c.y) * .5; if (dd < bd) { bd = dd; best = i; } } }); this.cur = best; }
    if (kp('Space', 'Enter')) this.light(this.d[this.cur]);
    // gusts
    this.gustT -= dt;
    if (!this.gust && this.gustT <= 1.3) { const a = rand(60, 760); this.gust = { a, b: a + rand(340, 460), t: 0 }; sfx.whoosh(); }
    if (this.gust) { this.gust.t += dt; if (this.gust.t >= 1.3 && !this.gust.hit) { this.gust.hit = 1; noise(.8, .08, 600); for (const d of this.d) if (d.lit && d.x > this.gust.a && d.x < this.gust.b && Math.random() < .5) { d.lit = 0; burst(d.x + 17 * d.s, d.y - 26 * d.s, 5, { k: 'puff', c: ['#8a8a9a'], up: -60, smin: 10, smax: 50, rmin: 4, rmax: 8 }); } } if (this.gust.t > 2.1) { this.gust = null; this.gustT = rand(4, 5.5); } }
    this.d.forEach(d => d.glow = Math.max(0, d.glow - dt * 2));
    if (this.litCount() === this.d.length) { this.banner(_t('Ayodhya glows with light!')); petals(640, 200, 60); this.finish(true, this.timeLeft > 25 ? 3 : this.timeLeft > 10 ? 2 : 1); this.d.forEach(d => d.glow = 1); }
  }
  draw() {
    drawBG('ayodhya_night', 0, this.t);
    const f = this.litCount() / this.d.length;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,170,60,${f * .22})`; ctx.fillRect(0, 300, W, 420); ctx.restore();
    this.crowd.forEach(a => a.draw());
    for (let i = 0; i < this.d.length; i++) { const d = this.d[i]; drawDiya(d.x, d.y, d.s * 1.25, this.t, d.lit); if (d.glow) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; circ(d.x + 17 * d.s, d.y - 24 * d.s, 30 * d.glow); ctx.fillStyle = `rgba(255,230,140,${d.glow * .4})`; ctx.fill(); ctx.restore(); } if (!d.lit && !TOUCH) { circ(d.x, d.y - 8 * d.s, 28 * d.s); ctx.strokeStyle = `rgba(255,220,150,${.15 + .1 * Math.sin(this.t * 4 + i)})`; ctx.lineWidth = 1.5; ctx.stroke(); } }
    const c = this.d[this.cur]; if (performance.now() - IN.lastMove > 1500) { ctx.save(); ctx.strokeStyle = '#ffe27a'; ctx.lineWidth = 3; circ(c.x, c.y - 8 * c.s, 36 * c.s); ctx.stroke(); ctx.restore(); }
    if (this.gust) { const g = this.gust, a = g.t < 1.3 ? .25 + .25 * Math.sin(g.t * 20) : clamp(2.1 - g.t, 0, 1) * .8; ctx.save(); ctx.strokeStyle = `rgba(200,220,255,${a})`; ctx.lineWidth = 3; ctx.lineCap = 'round'; for (let k = 0; k < 7; k++) { const y = 470 + k * 30, ox = (g.t * 500 + k * 70) % (g.b - g.a); ctx.beginPath(); ctx.moveTo(g.a + ox, y); ctx.quadraticCurveTo(g.a + ox + 40, y - 12, g.a + ox + 90, y); ctx.stroke(); } T(g.t < 1.3 ? _t('🌬 Wind coming!') : '', (g.a + g.b) / 2, 430, 20, '#dfe9ff', 'center', { w: 800, stroke: '#0a0a2a', sw: 4 }); ctx.restore(); }
    progressHUD(_t('Diyas lit ') + this.litCount() + ' / ' + this.d.length, f, '#ffb030');
    hudPill(110, 92, '⏱ ' + Math.ceil(this.timeLeft) + 's', this.timeLeft < 12 ? '#ff9a8a' : '#fff1d6', 120);
    if (this.t < 6 && !this.res) T(TOUCH ? _t('Tap or swipe over the diyas to light them') : _t('Click / drag over diyas to light them  (or arrows + Space)'), W / 2, H - 22, 17, '#fff1d6', 'center', { w: 700, stroke: '#2a0806', sw: 4 });
    this.drawBanners();
  }
}
ENGINES.diya = ch => new Diya(ch);

/* ======================================================
   CATCH: garland flowers / forest gathering
   ====================================================== */
const ITEMS = {
  marigold: { c: '#ff9f1c', good: 1 }, jasmine: { c: '#ffffff', good: 1 }, rose: { c: '#e0143a', good: 1 }, lotusF: { c: '#ff8fb8', good: 1 },
  mango: { c: '#ffb020', good: 1 }, banana: { c: '#ffe14a', good: 1 }, jamun: { c: '#5a2a7a', good: 1 },
  thorn: { c: '#6a4a2a', good: 0 }, snake: { c: '#3ab04a', good: 0 }, stone: { c: '#7a7468', good: 0 },
};
class Catch extends Base {
  constructor(ch) {
    super(ch); this.mode = ch.cfg.mode; this.need = 24; this.got = 0; this.items = []; this.spawnT = .6; this.hearts = this.maxHearts = 3; this.col = [];
    this.me = new Actor(ch.hero, 640, GROUND + 20, { s: 1.15, pose: 'basket' }); this.me.weapon = null; this.out = {}; this.tx = 640;
    if (this.mode === 'berries') this.shab = new Actor('shabari', 150, GROUND + 14, { s: 1.05, pose: 'bless', dir: 1 });
    this.good = this.mode === 'garland' ? ['marigold', 'jasmine', 'rose', 'lotusF'] : this.mode === 'berries' ? ['jamun', 'jamun', 'mango', 'banana'] : ['mango', 'banana', 'jamun', 'marigold', 'lotusF'];
    this.bad = this.mode === 'garland' ? ['thorn'] : this.mode === 'berries' ? ['stone', 'thorn'] : ['snake', 'stone'];
    this.loseMsg = this.mode === 'garland' ? _t('Thorns pricked your fingers. Try again, gently!') : _t('The forest is wild! Watch for snakes and stones.');
    this.banner(this.mode === 'garland' ? _t('Weave the varmala!') : this.mode === 'berries' ? _t('Gather sweet fruits for Rama!') : _t('Gather for the ashram!'));
  }
  update(dt) {
    this.tickBase(dt); const me = this.me;
    if (!this.res) {
      if (performance.now() - IN.lastMove < 2500 && IN.x > 0 && IN.y > 70) this.tx = IN.x;
      if (kd('ArrowLeft', 'KeyA')) this.tx = me.x - 40; if (kd('ArrowRight', 'KeyD')) this.tx = me.x + 40;
      this.tx = clamp(this.tx, 70, W - 70);
      const dx = this.tx - me.x, sp = 560 * dt, mv = clamp(dx, -sp, sp); me.x += mv;
      if (Math.abs(dx) > 4) me.dir = Math.sign(dx);
      me.pose = Math.abs(mv) > 1.5 ? 'basketwalk' : 'basket';
    }
    me.update(dt); if (this.shab) this.shab.update(dt);
    const lvl = this.got / this.need;
    this.spawnT -= dt;
    if (this.spawnT <= 0 && !this.res) { this.spawnT = lerp(.75, .42, lvl); const bad = Math.random() < .2 + lvl * .15, k = pick(bad ? this.bad : this.good); this.items.push({ k, x: rand(70, W - 70), y: -30, vy: rand(150, 210) + lvl * 150, vx: rand(-20, 20), rot: rand(0, 6), vr: rand(-2, 2), sw: rand(0, 6) }); }
    const bx = this.out.hF ? this.out.hF[0] + me.dir * 6 : me.x, by = this.out.hF ? this.out.hF[1] + 14 : me.y - 80;
    for (const it of this.items) {
      it.y += it.vy * dt; it.sw += dt * 2; it.x += (it.vx + Math.sin(it.sw) * 30) * dt; it.rot += it.vr * dt;
      if (!it.done && Math.abs(it.x - bx) < 52 && Math.abs(it.y - by) < 26) {
        it.done = 1;
        if (ITEMS[it.k].good) { this.got++; this.col.push(it.k); sfx.pop(); sparks(it.x, it.y, 8, [ITEMS[it.k].c, '#fff3b0']); if (this.got >= this.need) { this.banner(this.mode === 'garland' ? _t('The varmala is ready!') : _t('The baskets are full!')); this.finish(true, this.hearts); } }
        else { this.hurt(1, it.x, it.y); me.flash = .3; }
      }
      if (it.y > H + 40) it.done = 1;
    }
    this.items = this.items.filter(i => !i.done);
  }
  draw() {
    drawBG(this.ch.bg, 0, this.t);
    if (this.mode === 'forest' || this.mode === 'berries') hut(1110, 600, .9);
    if (this.mode === 'berries' && this.shab) this.shab.draw({});
    this.me.draw({ out: this.out });
    if (this.out.hF) basket(this.out.hF[0] + this.me.dir * 6, this.out.hF[1] + 14, this.got);
    for (const it of this.items) drawItem(it.k, it.x, it.y, it.rot, this.t);
    this.drawHearts();
    // garland progress
    glass(W / 2 - 250, 8, 500, 56, { r: 26, noShadow: true, lw: 2 });
    T((this.mode === 'garland' ? _t('Varmala ') : _t('Gathered ')) + this.got + ' / ' + this.need, W / 2 - 228, 36, 18, '#ffe9b8', 'left', { w: 800, sh: false });
    for (let i = 0; i < this.need; i++) { const a = Math.PI * (.15 + .7 * i / (this.need - 1)), x = W / 2 + 90 + Math.cos(a) * -140, y = 22 + Math.sin(a) * 30; circ(x, y, 6); ctx.fillStyle = i < this.col.length ? ITEMS[this.col[i]].c : 'rgba(255,255,255,.12)'; ctx.fill(); if (i < this.col.length) { ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 1; ctx.stroke(); } }
    if (this.t < 6 && !this.res) T(TOUCH ? _t('Slide your finger to move the basket') : _t('Move the mouse (or ← →) to catch'), W / 2, H - 22, 18, '#fff1d6', 'center', { w: 700, stroke: '#2a0806', sw: 4 });
    this.drawBanners();
  }
}
function basket(x, y, n) {
  ctx.save(); ctx.translate(x, y);
  for (let i = 0; i < Math.min(n, 10); i++) { circ(-24 + (i * 13) % 48, -6 - Math.floor(i / 4) * 5, 6); ctx.fillStyle = PETALS[i % PETALS.length]; ctx.fill(); }
  ctx.beginPath(); ctx.moveTo(-38, -8); ctx.lineTo(38, -8); ctx.lineTo(28, 22); ctx.lineTo(-28, 22); ctx.closePath(); ctx.fillStyle = lg(0, -8, 0, 22, ['#d8a860', '#9a6a2a']); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#4a2a0a'; ctx.stroke();
  ctx.strokeStyle = 'rgba(74,42,10,.5)'; ctx.lineWidth = 1.2; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-36 + i * 2, -1 + i * 8); ctx.lineTo(36 - i * 2, -1 + i * 8); ctx.stroke(); }
  ctx.restore();
}
function drawItem(k, x, y, rot, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); const c = ITEMS[k].c;
  if (ITEMS[k].good) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; circ(0, 0, 24); ctx.fillStyle = 'rgba(255,230,150,.14)'; ctx.fill(); ctx.restore(); }
  if (k === 'marigold' || k === 'rose' || k === 'jasmine') { const n = k === 'jasmine' ? 5 : 10; for (let i = 0; i < n; i++) { ctx.save(); ctx.rotate(i / n * TAU); ell(0, -9, k === 'jasmine' ? 5 : 6, 9); ctx.fillStyle = shade(c, i % 2 ? -.12 : 0); ctx.fill(); ctx.restore(); } circ(0, 0, 5); ctx.fillStyle = k === 'jasmine' ? '#ffe14a' : shade(c, -.3); ctx.fill(); }
  else if (k === 'lotusF') { ctx.rotate(-rot); lotus(0, 6, 15, 1); }
  else if (k === 'mango') { ell(0, 0, 13, 17, .4); ctx.fillStyle = lg(-10, -10, 10, 14, ['#ffe060', '#ffa020', '#e05a10']); ctx.fill(); ctx.strokeStyle = '#7a3a04'; ctx.lineWidth = 1.5; ctx.stroke(); ell(6, -16, 6, 3, -.5); ctx.fillStyle = '#3a8a2a'; ctx.fill(); }
  else if (k === 'banana') { for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(-6 + i * 6, -16, 20, .9, 2.0); ctx.lineWidth = 7; ctx.strokeStyle = '#6a5a10'; ctx.stroke(); ctx.lineWidth = 5; ctx.strokeStyle = c; ctx.stroke(); } }
  else if (k === 'jamun') { for (let i = 0; i < 5; i++) { circ(Math.cos(i * 1.3) * 7, Math.sin(i * 1.3) * 7, 6); ctx.fillStyle = rg(-2, -2, 1, 7, ['#a87ad8', c, '#2a0a3a']); ctx.fill(); } }
  else if (k === 'thorn') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; circ(0, 0, 26); ctx.fillStyle = 'rgba(120,255,120,.12)'; ctx.fill(); ctx.restore(); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-22, 10); ctx.quadraticCurveTo(0, -4, 22, -10); ctx.lineWidth = 8; ctx.strokeStyle = '#1a1006'; ctx.stroke(); ctx.lineWidth = 5; ctx.strokeStyle = '#8a6a2a'; ctx.stroke(); for (let i = 0; i < 6; i++) { const px = -17 + i * 7, py = 7 - i * 3.2, up = i % 2 ? 1 : -1; poly([[px - 3, py], [px + 1, py + up * 13], [px + 3, py]]); ctx.fillStyle = '#e8e0c0'; ctx.fill(); ctx.strokeStyle = '#1a1006'; ctx.lineWidth = 1; ctx.stroke(); } ell(14, -14, 7, 4, -.5); ctx.fillStyle = '#3a8a2a'; ctx.fill(); }
  else if (k === 'snake') { ctx.rotate(-rot); ctx.lineCap = 'round'; ctx.beginPath(); for (let i = 0; i <= 14; i++) { const xx = -28 + i * 4, yy = Math.sin(t * 8 + i * .7) * 6; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.lineWidth = 9; ctx.strokeStyle = '#1a4a1a'; ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = c; ctx.stroke(); ell(30, Math.sin(t * 8 + 10) * 6, 8, 6); ctx.fillStyle = c; ctx.fill(); circ(33, Math.sin(t * 8 + 10) * 6 - 2, 1.5); ctx.fillStyle = '#ffec3a'; ctx.fill(); }
  else if (k === 'stone') { circ(0, 0, 15); ctx.fillStyle = rg(-4, -4, 2, 16, ['#a8a298', c, '#3a3630']); ctx.fill(); ctx.strokeStyle = '#2a2620'; ctx.lineWidth = 1.5; ctx.stroke(); }
  if (!ITEMS[k].good) { ctx.rotate(-rot); T('✖', 0, -26, 14, '#ff6a5a', 'center', { w: 900, stroke: '#2a0806', sw: 3 }); }
  ctx.restore();
}
ENGINES.catch = ch => new Catch(ch);
