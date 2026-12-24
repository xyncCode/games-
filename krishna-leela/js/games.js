'use strict';
/* =========================================================
   games.js - shared play helpers + engines:
   crossing, butter, chase, mortar, herd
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
    if (this.hearts <= 0) this.finish(false, 0, this.loseMsg || _t('Try again, Kanha!'));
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
  hint(text) { if (this.t < 7 && !this.res) T(text, W / 2, H - 22, 18, '#fff1d6', 'center', { w: 700, stroke: '#2a0806', sw: 4 }); }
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
const fmtTime = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
/* on-screen pad for touch devices: read in update, draw in draw */
function padRead(defs) {
  const held = new Set(), tapped = new Set(); if (!TOUCH) return { held, tapped };
  for (const d of defs) { if (IN.down && dist(IN.x, IN.y, d.x, d.y) < d.r) held.add(d.k); if (IN.tap && !IN.tap.used && dist(IN.tap.x, IN.tap.y, d.x, d.y) < d.r) { tapped.add(d.k); IN.tap.used = true; } }
  return { held, tapped };
}
function padDraw(defs) {
  if (!TOUCH) return;
  for (const d of defs) { const on = IN.down && dist(IN.x, IN.y, d.x, d.y) < d.r; circ(d.x, d.y, d.r); ctx.fillStyle = on ? 'rgba(255,220,140,.35)' : 'rgba(40,10,6,.35)'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(255,226,150,.6)'; ctx.stroke(); T(d.label, d.x, d.y + 1, d.r * .42, '#fff1d6', 'center', { w: 800, sh: false }); }
}
const onPad = (defs, x, y) => TOUCH && defs.some(d => dist(x, y, d.x, d.y) < d.r);
const pointerOnHUD = () => IN.y < 70 && IN.x > 1140;
const pointerActive = () => IN.down || performance.now() - IN.lastMove < 1200;
function flutes(x, y) { if (Math.random() < .05) floatText(pick(['♪', '♫']), x + rand(-20, 30), y + rand(-10, 10), pick(['#fff3b0', '#bfe8ff', '#ffd0f0']), 26); }

/* ======================================================
   1. CROSSING - Vasudeva carries baby Krishna across the
   flooded Yamuna. Wade forward, brace against great waves.
   ====================================================== */
class Crossing extends Base {
  constructor(ch) {
    super(ch); this.hearts = this.maxHearts = 4; this.LEN = 3000; this.px = 140; this.cam = 0; this.waves = []; this.nextW = 1.2; this.time = 75; this.part = 0; this.stag = 0; this.bolt = null; this.nextBolt = rand(2.5, 5); this.braced = 0;
    this.me = new Actor('vasudeva', 0, GROUND + 8, { s: 1.05, pose: 'headcarry' }); this.out = {};
    this.loseMsg = _t('The flood was too strong. Let go and brace yourself whenever a great wave rises!'); this.banner(_t('Carry the Lord to Gokul'));
  }
  waterY(x) { let y = 552 + this.part * 62; for (const w of this.waves) { const d = (x - (w.x - this.cam)) / (w.big ? 70 : 54); y -= w.h * Math.exp(-d * d); } return y + Math.sin(x / 40 + this.t * 3) * 3; }
  update(dt) {
    this.tickBase(dt); if (this.res) { this.me.update(dt); return; }
    const pad = padRead([]);
    let mv = (kd('ArrowRight', 'KeyD', 'Space', 'ArrowUp') || (IN.down && !pointerOnHUD())) && this.stag <= 0;
    this.time -= dt; if (this.time <= 0) { this.finish(false, 0, _t('Dawn broke before you reached Gokul. Keep moving whenever the river is calm!')); return; }
    const deep = this.part < .5;
    if (mv) this.px += (deep ? 128 : 190) * dt;
    if (this.stag > 0) { this.stag -= dt; this.px -= 70 * dt; }
    this.px = Math.max(100, this.px);
    this.cam = this.px - 380;
    // waves roll in from upstream (right)
    const f = this.px / this.LEN;
    if (this.part < .2) { this.nextW -= dt; if (this.nextW <= 0) { const big = Math.random() < .42 + f * .3; this.waves.push({ x: this.cam + W + 80, h: big ? 74 : rand(16, 28), big, done: false }); this.nextW = big ? rand(1.4, 2.1) - f * .4 : rand(.7, 1.2); } }
    for (const w of this.waves) {
      w.x -= (250 + f * 90) * dt;
      if (!w.done && w.x <= this.px + 10) { w.done = true;
        if (w.big) { if (mv) { this.hurt(1, this.px - this.cam, 470); this.stag = .7; sfx.splash(); burst(this.px - this.cam, 520, 24, { k: 'drop', c: ['#bfe6ff', '#ffffff'], g: 700, up: -380, smin: 60, smax: 260 }); this.banner(_t('Brace when the wave rises!'), 'red', 1.4); }
          else { this.braced++; sfx.splash(); floatText(_t('Steady!'), this.px - this.cam, 360, '#bfe6ff', 26); burst(this.px - this.cam + 40, 520, 14, { k: 'drop', c: ['#bfe6ff', '#ffffff'], g: 700, up: -300, smin: 40, smax: 180 }); } }
      }
    }
    this.waves = this.waves.filter(w => w.x > this.cam - 200);
    if (this.px > this.LEN * .7 && this.part === 0) { this.part = .001; this.banner(_t('The Yamuna bows to touch his feet!'), '#ffe27a', 2.6); sfx.chime(); }
    if (this.part > 0) this.part = Math.min(1, this.part + dt * .6);
    // storm
    this.nextBolt -= dt; if (this.nextBolt <= 0) { this.nextBolt = rand(3, 6); this.bolt = { x: rand(100, W - 100), t: .35, seed: ri(1, 999) }; FX.flash = .18; FX.fcol = '#dfe6ff'; sfx.thunder(); }
    if (this.bolt) { this.bolt.t -= dt; if (this.bolt.t <= 0) this.bolt = null; }
    this.me.speed = mv ? 1.3 : 1; this.me.x = this.px - this.cam + (this.stag > 0 ? Math.sin(this.t * 40) * 4 : 0); this.me.update(dt);
    if (this.px >= this.LEN && !this.res) { this.banner(_t('Gokul at last!')); this.finish(true, this.hearts >= 4 ? 3 : this.hearts >= 3 ? 2 : 1); }
  }
  draw() {
    drawBG('yamuna_storm', this.cam, this.t);
    if (this.bolt) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(230,235,255,.9)'; ctx.lineWidth = 4; const R = seeded(this.bolt.seed); ctx.beginPath(); let x = this.bolt.x, y = 0; ctx.moveTo(x, y); while (y < 440) { y += 30 + R() * 30; x += (R() - .5) * 60; ctx.lineTo(x, y); } ctx.stroke(); ctx.restore(); }
    // banks: Mathura behind, Gokul ahead
    const sb = 100 - this.cam; if (sb > -400) { ctx.fillStyle = '#141820'; ctx.beginPath(); ctx.moveTo(sb - 600, 520); ctx.lineTo(sb + 40, 520); ctx.quadraticCurveTo(sb + 90, 600, sb + 60, H); ctx.lineTo(sb - 600, H); ctx.closePath(); ctx.fill(); }
    const eb = this.LEN + 80 - this.cam; if (eb < W + 200) { ctx.fillStyle = '#1e2a1a'; ctx.beginPath(); ctx.moveTo(eb, H); ctx.quadraticCurveTo(eb - 40, 580, eb + 40, 520); ctx.lineTo(eb + 900, 520); ctx.lineTo(eb + 900, H); ctx.closePath(); ctx.fill(); for (let i = 0; i < 4; i++) { ctx.save(); ctx.globalAlpha = .9; mudHut(eb + 140 + i * 170, 524, .55, '#5a4a3a'); ctx.restore(); circ(eb + 140 + i * 170, 500, 4); ctx.fillStyle = 'rgba(255,200,100,.8)'; ctx.fill(); } }
    // back water
    ctx.fillStyle = 'rgba(14,28,52,.9)'; ctx.fillRect(0, 548 + this.part * 62, W, H);
    this.me.draw({ out: this.out });
    if (this.out.hF) { const bx = (this.out.hF[0] + this.out.hB[0]) / 2, by = Math.min(this.out.hF[1], this.out.hB[1]) + 2; drawShesha(bx - 6, by - 18, .62, this.t); drawBasket(bx, by, .95, this.t); }
    // front water with rolling waves
    ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W; x += 8) ctx.lineTo(x, this.waterY(x)); ctx.lineTo(W, H); ctx.closePath();
    ctx.fillStyle = lg(0, 480, 0, H, ['rgba(60,100,150,.78)', 'rgba(20,40,70,.9)', 'rgba(8,16,32,.96)']); ctx.fill();
    ctx.beginPath(); for (let x = 0; x <= W; x += 8) { const y = this.waterY(x); x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(200,225,255,.55)'; ctx.stroke();
    for (const w of this.waves) { const sx = w.x - this.cam; if (sx < -100 || sx > W + 100) continue; if (w.big) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let k = -3; k <= 3; k++) { circ(sx + k * 14, this.waterY(sx + k * 14) + 4, 7 - Math.abs(k)); ctx.fillStyle = 'rgba(230,240,255,.45)'; ctx.fill(); } ctx.restore(); if (!w.done && sx > this.px - this.cam + 30 && sx < this.px - this.cam + 560) { const a = .6 + .4 * Math.sin(this.t * 14); T('!', sx, this.waterY(sx) - 40, 44, `rgba(255,120,90,${a})`, 'center', { w: 900, stroke: '#2a0604', sw: 6 }); } } }
    rainFX(this.t, .28, 130, .4, 5);
    this.drawHearts(); progressHUD(_t('To Gokul'), clamp(this.px / this.LEN, 0, 1), '#7ac8ff');
    hudPill(W / 2, 92, _t('🌙 Night left ') + fmtTime(this.time), this.time < 15 ? '#ff9a8a' : '#fff1d6');
    this.hint(TOUCH ? _t('Hold the screen to wade · let go to brace against big waves') : _t('Hold → or the mouse to wade · let go to brace when a big wave (!) comes'));
    this.drawBanners();
  }
}
ENGINES.crossing = ch => new Crossing(ch);

/* ======================================================
   2. BUTTER - Makhan Chor. Build a tower of friends under
   the hanging pots, eat, and duck when the gopi looks in.
   ====================================================== */
class Butter extends Base {
  constructor(ch) {
    super(ch); this.hearts = this.maxHearts = 3; this.time = 95;
    const tierY = { 1: 368, 2: 316, 3: 250 };
    this.pots = [[240, 2], [420, 3], [640, 1], [860, 3], [1000, 2]].map(([x, tier]) => ({ x, tier, y: tierY[tier], full: 1, done: false }));
    this.sel = 2; this.pos = 560; this.b = 0; this.st = 'ground';
    this.k = new Actor('krishna', 560, GROUND, { s: .8, pose: 'idle' }); this.k.weapon = null;
    this.ga = new Actor('gopa2', 530, GROUND, { s: .8, pose: 'idle' }); this.gb = new Actor('gopa', 600, GROUND, { s: .8, pose: 'idle', dir: -1 });
    this.monkey = new Actor('vanara', 150, 284, { s: .5, pose: 'sit' }); this.monkey.weapon = null;
    this.gopi = { st: 'away', t: rand(3, 4.5), x: 1320 }; this.gopiA = new Actor('gopi', 1320, 478, { s: 1.3, pose: 'talk', dir: -1 });
    this.loseMsg = _t('Caught by the gopis! Duck down the moment you hear the anklets.'); this.banner(_t('Steal the butter!')); this.bannerY = 150;
  }
  get target() { return this.pots[this.sel]; }
  hidden() { return this.b < .06 && this.st !== 'moving'; }
  update(dt) {
    this.tickBase(dt); const k = this.k;
    [k, this.ga, this.gb, this.monkey, this.gopiA].forEach(a => a.update(dt));
    if (this.res) return;
    this.time -= dt; if (this.time <= 0) { this.finish(false, 0, _t('The gopis came home! Eat faster when the coast is clear.')); return; }
    // choose a pot
    const left = this.pots.filter(p => !p.done);
    if (IN.down && !pointerOnHUD()) { let best = this.sel, bd = 1e9; this.pots.forEach((p, i) => { if (!p.done && Math.abs(p.x - IN.x) < bd) { bd = Math.abs(p.x - IN.x); best = i; } }); this.sel = best; }
    if (kp('ArrowLeft', 'KeyA') || kp('ArrowRight', 'KeyD')) { const d = kp('ArrowLeft', 'KeyA') ? -1 : 1; let i = this.sel; for (let n = 0; n < 5; n++) { i = (i + d + 5) % 5; if (!this.pots[i].done) break; } this.sel = i; }
    if (this.target.done && left.length) this.sel = this.pots.indexOf(left.reduce((a, p) => Math.abs(p.x - this.pos) < Math.abs(a.x - this.pos) ? p : a));
    const hold = (IN.down && !pointerOnHUD()) || kd('Space', 'ArrowUp', 'KeyW', 'Enter');
    const tp = this.target, tier = tp.tier;
    // move team / build tower
    if (Math.abs(this.pos - tp.x) > 4) { if (this.b > 0) this.b = Math.max(0, this.b - dt * 3.2); else if (hold) { this.st = 'moving'; this.pos += Math.sign(tp.x - this.pos) * Math.min(Math.abs(tp.x - this.pos), 430 * dt); } else this.st = 'ground'; }
    else { this.pos = tp.x; if (hold) { this.b = Math.min(1, this.b + dt / (.35 + tier * .2)); this.st = this.b >= 1 ? 'top' : 'climb'; } else { this.b = Math.max(0, this.b - dt * 3.2); this.st = 'ground'; } }
    if (this.st === 'top' && hold) { tp.full = Math.max(0, tp.full - dt * .5); if (Math.random() < dt * 8) burst(tp.x + 10, tp.y - 20, 2, { c: '#fffaf0', g: 500, smin: 20, smax: 90, rmin: 2, rmax: 4 });
      if (tp.full <= 0) { tp.done = true; sfx.good(); petals(tp.x, tp.y, 16); floatText(_t('Yum!'), tp.x, tp.y - 70, '#fff3b0', 28); this.monkey.pose = 'cheer'; setTimeout(() => { this.monkey.pose = 'sit'; }, 1200);
        if (this.pots.every(p => p.done)) { this.banner(_t('Every pot is empty!')); this.finish(true, this.hearts >= 3 ? 3 : this.hearts >= 2 ? 2 : 1); return; } } }
    // the gopi
    const g = this.gopi; g.t -= dt;
    if (g.st === 'away' && g.t <= 0) { g.st = 'warn'; g.t = 1.05; }
    else if (g.st === 'warn') { if (Math.floor((g.t + dt) * 7) !== Math.floor(g.t * 7)) { tone(2600 + rand(0, 400), .07, 'sine', .035); tone(3400, .05, 'sine', .02, 0, .03); } if (g.t <= 0) { g.st = 'look'; g.t = rand(1.3, 1.9); } }
    else if (g.st === 'look') { if (!this.hidden() && !this.res) { g.st = 'away'; g.t = rand(2.6, 4); this.b = 0; this.st = 'ground'; tp.full = Math.min(1, tp.full + .25); if (this.hurt(1, tp.x, tp.y)) this.banner(_t('"Kanha! I see you!"'), 'red', 1.6); } else if (g.t <= 0) { g.st = 'away'; g.t = rand(2.2, 4.4) - (5 - left.length) * .25; } }
    g.x += ((g.st === 'look' ? 1165 : 1330) - g.x) * (1 - Math.exp(-dt * 10)); this.gopiA.x = g.x;
    // place the boys
    const b = ease.out(this.b), X = this.pos;
    if (this.b < .02) { const crouch = this.gopi.st !== 'away'; k.x = X; k.y = GROUND; this.ga.x = X - 34; this.ga.y = GROUND; this.gb.x = X + 36; this.gb.y = GROUND; const p = this.st === 'moving' ? 'run' : crouch ? 'duck' : 'idle'; k.pose = this.ga.pose = this.gb.pose = p; k.dir = this.ga.dir = this.gb.dir = this.st === 'moving' ? Math.sign(tp.x - this.pos) || 1 : 1; this.gb.dir = this.st === 'moving' ? k.dir : -1; }
    else {
      k.dir = 1; this.ga.dir = 1; this.gb.dir = -1;
      if (tier === 1) { this.ga.x = X - 20; this.ga.y = GROUND; this.ga.pose = 'kneel'; this.gb.x = X + 70; this.gb.y = GROUND; this.gb.pose = 'cheer'; k.x = X - 6; k.y = lerp(GROUND, GROUND - 66, b); }
      else if (tier === 2) { this.ga.x = X - 10; this.ga.y = GROUND; this.ga.pose = 'hold'; this.gb.x = X + 76; this.gb.y = GROUND; this.gb.pose = 'cheer'; k.x = X - 8; k.y = lerp(GROUND, GROUND - 118, b); }
      else { this.ga.x = X - 20; this.ga.y = GROUND; this.ga.pose = 'kneel'; this.gb.x = X - 12; this.gb.y = lerp(GROUND, GROUND - 66, clamp(b * 2, 0, 1)); this.gb.pose = 'hold'; this.gb.dir = 1; k.x = X - 6; k.y = lerp(GROUND, GROUND - 184, b); }
      k.pose = this.st === 'top' ? 'scoop' : 'jump';
    }
  }
  draw() {
    drawBG('home', 0, this.t);
    const tp = this.target;
    for (let i = 0; i < this.pots.length; i++) { const p = this.pots[i]; drawPot(p.x, p.y, 1, { rope: p.y - 46, full: p.full, wobble: (this.st === 'top' && p === tp) ? .02 : 0 }); if (p.done) T('✔', p.x, p.y + 4, 26, '#6fd66a', 'center', { w: 900, stroke: '#1a3a0a', sw: 5 }); }
    if (!tp.done) { const a = .5 + .5 * Math.sin(this.t * 6); ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#ffe27a'; ctx.lineWidth = 3; ctx.setLineDash([6, 6]); circ(tp.x, tp.y, 48); ctx.stroke(); ctx.setLineDash([]); ctx.restore(); ctx.fillStyle = '#ffe27a'; poly([[tp.x - 9, GROUND + 52], [tp.x + 9, GROUND + 52], [tp.x, GROUND + 38]]); ctx.fill(); }
    this.monkey.draw();
    // gopi at the window (clipped)
    ctx.save(); rr(1100, 160, 130, 190, [65, 65, 0, 0]); ctx.clip(); this.gopiA.draw(); ctx.restore();
    if (this.gopi.st === 'warn') { ctx.fillStyle = 'rgba(0,0,0,.35)'; rr(1100, 160, 130, 190, [65, 65, 0, 0]); ctx.fill(); T(_t('chhan chhan...'), 1165, 130 + Math.sin(this.t * 30) * 2, 20, '#ffe27a', 'center', { w: 800, stroke: '#2a0806', sw: 4 }); T('🔔', 1120 + Math.sin(this.t * 25) * 6, 100, 26, '#fff', 'center', { sh: false }); }
    if (this.gopi.st === 'look') { T('👀', 1165, 128, 30, '#fff', 'center', { sh: false }); }
    // the boys, back to front
    [this.ga, this.gb, this.k].sort((a, b) => b.y - a.y).forEach(a => a.draw());
    // grain jar foreground
    ctx.save(); ctx.translate(70, GROUND + 40); ctx.scale(1.5, 1.5); drawPot(0, 0, 1, { full: 0 }); ctx.restore();
    this.drawHearts(); progressHUD(_t('Butter'), this.pots.filter(p => p.done).length / this.pots.length + (1 - tp.full) / this.pots.length * (tp.done ? 0 : 1), '#fff3b0');
    hudPill(W / 2, 92, '⏳ ' + fmtTime(this.time), this.time < 15 ? '#ff9a8a' : '#fff1d6');
    this.hint(TOUCH ? _t('Touch & hold under a pot to climb and eat · let go to duck!') : _t('Hold the mouse on a pot (or ← → + hold Space) · LET GO when the anklets jingle!'));
    this.drawBanners();
  }
}
ENGINES.butter = ch => new Butter(ch);

/* ======================================================
   3. CHASE - Yashoda chases Kanha around Gokul. Auto-run:
   jump pots and calves, slide under washing lines.
   ====================================================== */
const CHASE_PAD = [{ k: 'S', x: 110, y: 630, r: 58, label: _t('SLIDE') }, { k: 'J', x: 1170, y: 630, r: 58, label: _t('JUMP') }];
class Chase extends Base {
  constructor(ch) {
    super(ch); this.hearts = this.maxHearts = 3; this.LEN = 10400; this.px = 300; this.y = GROUND; this.vy = 0; this.air = false; this.slide = 0; this.gap = 330; this.hits = 0; this.cam = 0;
    this.me = new Actor('krishna', 0, GROUND, { s: .8, pose: 'run' }); this.me.weapon = null; this.ya = new Actor('yashoda', 0, GROUND, { s: 1.08, pose: 'run' });
    this.obs = []; let x = 1100; while (x < this.LEN - 400) { const k = pick(x < 2400 ? ['pot', 'pot', 'calf'] : ['pot', 'calf', 'line', 'line', 'pot']); this.obs.push({ k, x, hit: false, coat: ri(0, 4) }); x += k === 'line' ? rand(520, 720) : rand(430, 680); }
    this.butter = []; for (let i = 0; i < 18; i++) this.butter.push({ x: 900 + i * 520 + rand(-60, 60), y: rand(430, 520), got: false }); this.got = 0;
    this.loseMsg = _t('Maiya caught you! Jump and slide cleanly to stay ahead.'); this.banner(_t('Run, Kanha, run!'));
  }
  update(dt) {
    this.tickBase(dt); const me = this.me;
    if (this.res) { me.pose = 'idle'; this.ya.pose = 'idle'; me.update(dt); this.ya.update(dt); return; }
    const pad = padRead(CHASE_PAD), sp = 360 + (this.px / this.LEN) * 90;
    this.px += sp * dt;
    const jump = kp('Space', 'ArrowUp', 'KeyW') || pad.tapped.has('J') || (!TOUCH && IN.tap && !IN.tap.used && !pointerOnHUD() && IN.tap.y < 600 && (IN.tap.used = true));
    const slide = kp('ArrowDown', 'KeyS') || pad.tapped.has('S') || (!TOUCH && IN.tap && !IN.tap.used && IN.tap.y >= 600 && (IN.tap.used = true));
    if (jump && !this.air) { this.vy = -800; this.air = true; this.slide = 0; sfx.whoosh(); }
    if (slide && !this.air && this.slide <= 0) { this.slide = .62; sfx.whoosh(); }
    if (slide && this.air) this.vy = Math.max(this.vy, 600);
    this.slide = Math.max(0, this.slide - dt);
    if (this.air) { this.vy += 2300 * dt; this.y += this.vy * dt; if (this.y >= GROUND) { this.y = GROUND; this.vy = 0; this.air = false; burst(380, GROUND, 5, { k: 'puff', c: ['#c8a878'], smin: 20, smax: 70 }); } }
    // obstacles
    const top = this.y - (this.slide > 0 ? 56 : 150), bottom = this.y;
    for (const o of this.obs) {
      if (o.hit || Math.abs(o.x - this.px) > 60) continue;
      let hit = false;
      if (o.k === 'pot') hit = bottom > GROUND - 52 && Math.abs(o.x - this.px) < 38;
      else if (o.k === 'calf') hit = bottom > GROUND - 62 && Math.abs(o.x - this.px) < 52;
      else if (o.k === 'line') hit = top < GROUND - 92 && Math.abs(o.x - this.px) < 34;
      if (hit) { o.hit = true; this.hits++; this.gap -= 120; me.flash = .25; hitFX('#ff9a3a', .3); sfx.thud(); floatText(o.k === 'line' ? _t('Tangled!') : _t('Oops!'), 380, this.y - 170, '#ffd0a0', 24); if (o.k === 'pot') burst(o.x - this.cam, GROUND - 20, 14, { c: ['#c8703a', '#fffaf0'], g: 800, up: -300 }); if (this.gap <= 40) { this.hearts = 0; this.finish(false, 0, this.loseMsg); return; } }
    }
    for (const b of this.butter) if (!b.got && Math.abs(b.x - this.px) < 40 && Math.abs(b.y - (this.y - 90)) < 70) { b.got = true; this.got++; sfx.pop(); floatText(_t('+ makhan'), 380, b.y - 30, '#fff3b0', 20); }
    this.gap = Math.min(330, this.gap + dt * 14); this.hearts = this.gap > 230 ? 3 : this.gap > 130 ? 2 : 1;
    this.cam = this.px - 380;
    me.x = 380; me.y = this.y; me.pose = this.air ? 'jump' : this.slide > 0 ? 'slide' : 'run'; me.update(dt);
    this.ya.x = 380 - this.gap; this.ya.y = GROUND; this.ya.pose = 'run'; this.ya.speed = 1.05; this.ya.update(dt);
    if (this.px >= this.LEN) { this.banner(_t('Maiya is tired...')); this.finish(true, this.hits === 0 ? 3 : this.hits <= 2 ? 2 : 1); }
  }
  draw() {
    drawBG('gokul', this.cam, this.t);
    ctx.save(); ctx.translate(-this.cam, 0);
    for (const b of this.butter) if (!b.got && Math.abs(b.x - this.px) < W) { ctx.save(); ctx.translate(b.x, b.y + Math.sin(this.t * 3 + b.x) * 6); ctx.scale(.55, .55); drawPot(0, 0, 1, { full: 1 }); ctx.restore(); ctx.save(); ctx.globalCompositeOperation = 'lighter'; circ(b.x, b.y - 8, 30); ctx.fillStyle = 'rgba(255,240,180,.18)'; ctx.fill(); ctx.restore(); }
    for (const o of this.obs) { const sx = o.x - this.cam; if (sx < -200 || sx > W + 200) continue;
      if (o.k === 'pot') { if (!o.hit) drawPot(o.x, GROUND - 32, 1, { full: .6 }); else { ctx.fillStyle = '#8a4214'; for (let i = 0; i < 4; i++) { poly([[o.x - 30 + i * 16, GROUND], [o.x - 24 + i * 16, GROUND - 14], [o.x - 14 + i * 16, GROUND]]); ctx.fill(); } } }
      else if (o.k === 'calf') drawCow(o.x, GROUND, .55, this.t, { calf: 1, coat: o.coat, dir: -1, graze: .6 });
      else { const ly = GROUND - 196; ctx.strokeStyle = '#5a3a1a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(o.x - 70, GROUND); ctx.lineTo(o.x - 70, ly - 10); ctx.moveTo(o.x + 70, GROUND); ctx.lineTo(o.x + 70, ly - 10); ctx.stroke(); ctx.strokeStyle = '#d8c8a8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(o.x - 70, ly); ctx.quadraticCurveTo(o.x, ly + 14, o.x + 70, ly); ctx.stroke();
        for (let i = 0; i < 3; i++) { const cx = o.x - 48 + i * 40, sw = Math.sin(this.t * 3 + i) * 3; ctx.beginPath(); ctx.moveTo(cx - 16, ly + 6); ctx.lineTo(cx + 16, ly + 6); ctx.lineTo(cx + 14 + sw, GROUND - 92); ctx.lineTo(cx - 14 + sw, GROUND - 92); ctx.closePath(); ctx.fillStyle = ['#e8431a', '#2a8a8a', '#f7c21a'][i]; ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.fillStyle = '#ffd76a'; ctx.fillRect(cx - 14 + sw, GROUND - 98, 28, 5); } }
    }
    ctx.restore();
    this.ya.draw(); this.me.draw();
    if (this.gap < 200 && !this.res) T(_t('Maiya is close!'), 380 - this.gap, GROUND - 230, 20, '#ffb0a0', 'center', { w: 800, stroke: '#2a0806', sw: 4 });
    this.drawHearts(); progressHUD(_t('Run around Gokul'), clamp(this.px / this.LEN, 0, 1), '#ffb84a');
    hudPill(W / 2, 92, '🧈 ' + this.got);
    padDraw(CHASE_PAD);
    this.hint(TOUCH ? _t('JUMP over pots & calves · SLIDE under washing lines') : _t('SPACE / click to jump · ↓ (or click the ground strip) to slide under washing lines'));
    this.drawBanners();
  }
}
ENGINES.chase = ch => new Chase(ch);

/* ======================================================
   4. MORTAR - Damodar drags the mortar between the twin
   Arjuna trees and pulls them down, freeing two celestials.
   ====================================================== */
const MORTAR_PAD = [{ k: 'L', x: 110, y: 630, r: 58, label: '◀' }, { k: 'R', x: 1170, y: 630, r: 58, label: '▶' }];
function arjunaTree(x, y, rot, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.fillStyle = lg(-22, 0, 22, 0, ['#4a2e16', '#8a6038', '#5a3a1e']); ctx.beginPath(); ctx.moveTo(-26, 0); ctx.quadraticCurveTo(-16, -200, -20, -380); ctx.lineTo(18, -380); ctx.quadraticCurveTo(14, -200, 26, 0); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#2a1608'; ctx.lineWidth = 2; ctx.stroke();
  for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? '#2e6a2a' : '#3e7d32'; circ(Math.cos(i * .9) * 70, -400 - Math.sin(i * 1.3) * 40, 52 + (i % 3) * 8); ctx.fill(); }
  ctx.restore();
}
class Mortar extends Base {
  constructor(ch) {
    super(ch); this.hearts = this.maxHearts = 3; this.time = 42; this.ph = 'crawl'; this.x = 180; this.goal = 800; this.need = 'L'; this.stumble = 0; this.step = 0;
    this.pulls = 0; this.mk = 0; this.zone = .16; this.fall = 0; this.celest = 0; this.shake = 0;
    this.me = new Actor('krishna', 180, GROUND, { s: .82, pose: 'idle' }); this.me.weapon = null;
    this.c1 = new Actor('celestial', 940, GROUND, { s: 1.1, pose: 'namaste', dir: -1 }); this.c2 = new Actor('celestial2', 1080, GROUND, { s: 1.1, pose: 'namaste', dir: -1 });
    this.out = {}; this.loseMsg = _t('Maiya came back too soon! Crawl with steady left-right rhythm.'); this.banner(_t('Crawl to the twin trees!'));
  }
  update(dt) {
    this.tickBase(dt); this.me.update(dt); this.c1.update(dt); this.c2.update(dt);
    if (this.res) return;
    this.time -= dt; if (this.time <= 0 && this.ph !== 'done') { this.finish(false, 0, this.loseMsg); return; }
    const pad = padRead(MORTAR_PAD);
    if (this.ph === 'crawl') {
      const L = kp('ArrowLeft', 'KeyA') || pad.tapped.has('L') || (!TOUCH && IN.tap && !IN.tap.used && IN.tap.x < W / 2 && !pointerOnHUD() && (IN.tap.used = true));
      const R = kp('ArrowRight', 'KeyD') || pad.tapped.has('R') || (!TOUCH && IN.tap && !IN.tap.used && IN.tap.x >= W / 2 && !pointerOnHUD() && (IN.tap.used = true));
      this.stumble = Math.max(0, this.stumble - dt);
      if ((L || R) && this.stumble <= 0) { const k = L ? 'L' : 'R'; if (k === this.need) { this.step += 15; this.need = k === 'L' ? 'R' : 'L'; sfx.tick(); } else { this.stumble = .45; sfx.bad(); floatText(_t('Left, right!'), this.x, GROUND - 170, '#ffd0a0', 22); } }
      const mv = Math.min(this.step, 160 * dt); this.step -= mv; this.x += mv;
      this.me.pose = mv > 0 ? 'tug' : this.stumble > 0 ? 'hurt' : 'pull'; this.me.speed = mv > 0 ? 1.6 : 1; this.me.x = this.x; this.me.dir = 1;
      if (this.x >= this.goal) { this.ph = 'pull'; this.banner(_t('Now pull! Click in the gold.'), '#ffe27a', 2); }
    } else if (this.ph === 'pull') {
      this.mk = .5 + .5 * Math.sin(this.t * (2.6 + this.pulls * .45));
      const press = kp('Space', 'Enter', 'ArrowRight', 'KeyD') || pad.tapped.has('R') || pad.tapped.has('L') || (IN.tap && !IN.tap.used && !pointerOnHUD() && (IN.tap.used = true));
      if (press) { if (Math.abs(this.mk - .5) < this.zone / 2) { this.pulls++; this.shake = .5; sfx.thud(); FX.shake = .25; floatText([_t('Heave!'), _t('Pull!'), _t('Again!'), _t('Almost!'), _t('CRACK!')][Math.min(4, this.pulls - 1)], 900, 300, '#fff3b0', 30); this.zone = Math.max(.08, this.zone - .015); if (this.pulls >= 5) { this.ph = 'fall'; sfx.thunder(); } } else { sfx.bad(); floatText(_t('Slipped!'), this.x, GROUND - 170, '#ffd0a0', 22); this.me.flash = .2; } }
      this.me.pose = 'pull'; this.me.strain = .6;
    } else if (this.ph === 'fall') {
      this.fall = Math.min(1, this.fall + dt * .8); if (this.fall >= 1 && !this.celest) { this.celest = .001; FX.shake = .6; burst(930, GROUND - 20, 40, { k: 'puff', c: ['#c8a878', '#e8d8b8'], smin: 60, smax: 300 }); }
      if (this.celest) { this.celest = Math.min(1, this.celest + dt * .7); if (this.celest >= 1) { this.ph = 'done'; this.banner(_t('Nalakuvara and Manigriva are free!')); petals(930, 300, 60); this.finish(true, this.time >= 18 ? 3 : this.time >= 8 ? 2 : 1); } }
    }
    this.shake = Math.max(0, this.shake - dt);
  }
  draw() {
    drawBG('gokul', 0, this.t);
    const sh = Math.sin(this.t * 50) * this.shake * 4, fr = ease.inOut(this.fall);
    arjunaTree(900 + sh, GROUND + 6, -fr * 1.35, this.t); arjunaTree(980 - sh, GROUND + 6, fr * 1.3, this.t);
    if (this.celest) { ctx.save(); ctx.globalAlpha = this.celest; ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rg(940, 420, 20, 260, ['rgba(255,240,180,.7)', 'rgba(255,220,140,0)']); ctx.fillRect(640, 140, 600, 500); ctx.restore(); ctx.save(); ctx.globalAlpha = this.celest; this.c1.y = GROUND - 20 * (1 - this.celest); this.c2.y = this.c1.y; this.c1.draw({ glow: '#ffe9a0' }); this.c2.draw({ glow: '#ffe9a0' }); ctx.restore(); }
    // mortar dragged behind, lying on its side; wedged between the trees when pulling
    const mx = this.ph === 'crawl' ? this.x - 120 : 940, my = GROUND - 4;
    this.me.draw({ out: this.out });
    const wx = this.out.chest ? this.out.chest[0] - 4 : this.x, wy = this.out.chest ? this.out.chest[1] + 26 : GROUND - 70;
    ctx.strokeStyle = '#e8d8a8'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(wx, wy); const re_ = mx + (mx > wx ? -28 : 30); ctx.quadraticCurveTo((wx + re_) / 2, Math.max(wy, my - 30) + 26, re_, my - 34); ctx.stroke();
    drawMortar(mx, my, .85, { rot: -1.45 });
    if (this.ph === 'crawl') { const nk = TOUCH ? (this.need === 'L' ? '◀' : '▶') : this.need === 'L' ? '◀  A / ←' : 'D / →  ▶'; T(this.stumble > 0 ? '…' : nk, this.x, GROUND - 190, 24, '#fff3b0', 'center', { w: 800, stroke: '#2a0806', sw: 5 }); }
    if (this.ph === 'pull') { const bx = W / 2 - 200, by = 150; glass(bx - 20, by - 26, 440, 70, { r: 20, noShadow: true }); rr(bx, by, 400, 20, 10); ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fill(); rr(bx + 400 * (.5 - this.zone / 2), by, 400 * this.zone, 20, 6); ctx.fillStyle = '#f7c948'; ctx.fill(); ctx.fillStyle = '#fff'; rr(bx + 400 * this.mk - 4, by - 8, 8, 36, 3); ctx.fill(); T(_t('Pulls ') + this.pulls + ' / 5', W / 2, by + 34, 15, '#ffe9b8', 'center', { w: 800, sh: false }); }
    this.drawHearts(); progressHUD(this.ph === 'crawl' ? _t('Crawl to the trees') : _t('Uproot the trees'), this.ph === 'crawl' ? clamp((this.x - 180) / (this.goal - 180), 0, 1) : this.pulls / 5, '#a8e07a');
    hudPill(W / 2, 92, '⏳ ' + fmtTime(this.time), this.time < 12 ? '#ff9a8a' : '#fff1d6');
    padDraw(MORTAR_PAD);
    this.hint(TOUCH ? _t('Tap ◀ and ▶ in turn to crawl · tap when the marker is in the gold') : _t('Press ← and → in turn (or click left/right halves) · then click in the gold'));
    this.drawBanners();
  }
}
ENGINES.mortar = ch => new Mortar(ch);

/* ======================================================
   5. HERD - Gau Charan. Cows near Krishna follow his flute;
   lead the whole herd into the pen before sunset.
   ====================================================== */
const PEN = { x0: 40, x1: 250, y0: 440, y1: 650 };
const depth = y => lerp(.6, 1.02, clamp((y - 380) / 320, 0, 1));
class Herd extends Base {
  constructor(ch) {
    super(ch); this.hearts = this.maxHearts = 3; this.time = 75; this.kx = 420; this.ky = 560; this.dir = 1;
    this.me = new Actor('krishna', 420, 560, { s: .8, pose: 'flute' });
    const spots = [[560, 430], [720, 470], [880, 420], [1040, 480], [1180, 440], [640, 600], [820, 660], [1000, 620], [1160, 600], [900, 540], [760, 560], [1100, 690]];
    this.cows = spots.map(([x, y], i) => ({ x, y, coat: i % 5, calf: i % 4 === 3, st: 'graze', tx: x, ty: y, wt: rand(1, 4), ph: rand(0, 9), dir: Math.random() < .5 ? -1 : 1, walk: 0, slot: i }));
    this.loseMsg = _t('The sun set before the herd was home. Walk slowly so the cows can keep up!'); this.banner(_t('Bring the cows home'));
  }
  update(dt) {
    this.tickBase(dt); const me = this.me;
    if (this.res) { me.update(dt); return; }
    this.time -= dt;
    const penned = this.cows.filter(c => c.st === 'pen').length;
    if (this.time <= 0) { if (penned >= this.cows.length - 2) this.finish(true, 1); else this.finish(false, 0, this.loseMsg); return; }
    // Krishna moves toward the pointer or with the keys
    let vx = (kd('ArrowRight', 'KeyD') ? 1 : 0) - (kd('ArrowLeft', 'KeyA') ? 1 : 0), vy = (kd('ArrowDown', 'KeyS') ? 1 : 0) - (kd('ArrowUp', 'KeyW') ? 1 : 0);
    if (!vx && !vy && pointerActive() && !pointerOnHUD()) { const dx = IN.x - this.kx, dy = IN.y - this.ky, d = Math.hypot(dx, dy); if (d > 12) { vx = dx / d; vy = dy / d; } }
    const vl = Math.hypot(vx, vy) || 1, spd = 220;
    this.kx = clamp(this.kx + vx / vl * spd * dt, 40, W - 40); this.ky = clamp(this.ky + vy / vl * spd * dt, 400, 700);
    if (Math.abs(vx) > .1) this.dir = Math.sign(vx);
    const moving = Math.hypot(vx, vy) > .1;
    me.x = this.kx; me.y = this.ky; me.s = .8 * depth(this.ky); me.dir = this.dir; me.pose = moving ? 'walk' : 'flute'; me.update(dt);
    if (!moving) flutes(this.kx + 30 * this.dir, this.ky - 150 * depth(this.ky));
    else if (Math.random() < dt * 2) floatText('♪', this.kx + 20 * this.dir, this.ky - 140 * depth(this.ky), '#fff3b0', 22);
    // cows
    const R = 180, followers = this.cows.filter(c => c.st === 'follow');
    for (const c of this.cows) {
      const d = Math.hypot(c.x - this.kx, c.y - this.ky);
      if (c.st === 'graze') { if (d < R) { c.st = 'follow'; sfx.pop(); floatText(_t('Moo!'), c.x, c.y - 90 * depth(c.y), '#fff', 18); } else { c.wt -= dt; if (c.wt <= 0) { c.wt = rand(2, 5); c.tx = clamp(c.x + rand(-120, 120), 300, W - 60); c.ty = clamp(c.y + rand(-60, 60), 410, 690); } } }
      else if (c.st === 'follow') { if (d > R * 1.75) { c.st = 'graze'; c.wt = rand(1, 3); floatText('?', c.x, c.y - 90 * depth(c.y), '#ffd0a0', 22); continue; } const k = followers.indexOf(c), row = Math.floor(k / 3), col = k % 3; c.tx = this.kx - this.dir * (85 + row * 58); c.ty = clamp(this.ky + (col - 1) * 46 + (row % 2) * 12, 410, 700); }
      else if (c.st === 'pen') { c.wt -= dt; if (c.wt <= 0) { c.wt = rand(2, 5); c.tx = rand(PEN.x0 + 40, PEN.x1 - 40); c.ty = rand(PEN.y0 + 30, PEN.y1 - 20); } }
      const dx = c.tx - c.x, dy = c.ty - c.y, dd = Math.hypot(dx, dy), cs = c.st === 'follow' ? 175 : c.st === 'pen' ? 50 : 35;
      if (dd > 6) { c.x += dx / dd * Math.min(dd, cs * dt); c.y += dy / dd * Math.min(dd, cs * dt); c.walk = 1; if (Math.abs(dx) > 4) c.dir = Math.sign(dx); } else c.walk = 0;
      if (c.st !== 'pen' && c.x > PEN.x0 && c.x < PEN.x1 - 20 && c.y > PEN.y0 && c.y < PEN.y1) { c.st = 'pen'; c.wt = 0; sfx.chime(); floatText(_t('Home!'), c.x, c.y - 90, '#fff3b0', 22); }
      if (c.st === 'pen') { c.x = clamp(c.x, PEN.x0 + 30, PEN.x1 - 30); c.y = clamp(c.y, PEN.y0 + 20, PEN.y1 - 10); }
    }
    // keep cows from stacking on one another
    for (let i = 0; i < this.cows.length; i++) for (let j = i + 1; j < this.cows.length; j++) { const a = this.cows[i], b = this.cows[j], dx = b.x - a.x, dy = (b.y - a.y) * 2, d = Math.hypot(dx, dy); if (d < 70 && d > .01) { const p = (70 - d) * .5 * dt * 6, ux = dx / d, uy = dy / d / 2; a.x -= ux * p; a.y -= uy * p; b.x += ux * p; b.y += uy * p; } }
    if (penned === this.cows.length) { this.banner(_t('All the cows are home!')); this.finish(true, this.time >= 38 ? 3 : this.time >= 18 ? 2 : 1); }
  }
  draw() {
    drawBG('vrindavan', 0, this.t);
    const dusk = clamp(1 - this.time / 75, 0, 1);
    // pen
    fence(PEN.x0, PEN.y0, PEN.x1, PEN.y0); fence(PEN.x0, PEN.y0, PEN.x0, PEN.y1);
    ctx.fillStyle = 'rgba(200,160,90,.35)'; ctx.fillRect(PEN.x0, PEN.y0, PEN.x1 - PEN.x0, PEN.y1 - PEN.y0);
    T(_t('Gaushala'), (PEN.x0 + PEN.x1) / 2, PEN.y0 - 58, 20, '#fff3b0', 'center', { w: 800, stroke: '#2a1406', sw: 4 });
    const ents = this.cows.map(c => ({ y: c.y, d: () => { if (c.st === 'follow') { ctx.save(); ctx.globalAlpha = .35; circ(c.x, c.y - 4, 10 * depth(c.y)); ctx.fillStyle = '#fff3b0'; ctx.fill(); ctx.restore(); } drawCow(c.x, c.y, (c.calf ? .55 : .8) * depth(c.y), this.t + c.ph, { dir: c.dir, walk: c.walk, coat: c.coat, calf: c.calf, graze: c.st === 'graze' && !c.walk ? .8 : 0, ph: c.ph }); } }));
    ents.push({ y: this.ky, d: () => { ctx.save(); ctx.globalAlpha = .18; ell(this.kx, this.ky, 210, 70); ctx.fillStyle = '#fff3b0'; ctx.fill(); ctx.restore(); this.me.draw(); } });
    ents.sort((a, b) => a.y - b.y).forEach(e => e.d());
    fence(PEN.x0, PEN.y1, PEN.x1, PEN.y1);
    function fence(x0, y0, x1, y1) { ctx.save(); ctx.strokeStyle = '#6a4424'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x0, y0 - 26); ctx.lineTo(x1, y1 - 26); ctx.stroke(); for (let k = 0; k <= 6; k++) { const x = lerp(x0, x1, k / 6), y = lerp(y0, y1, k / 6); ctx.beginPath(); ctx.moveTo(x, y + 4); ctx.lineTo(x, y - 40); ctx.stroke(); } ctx.restore(); }
    if (dusk > 0) { ctx.save(); ctx.fillStyle = `rgba(90,30,60,${dusk * .45})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    const penned = this.cows.filter(c => c.st === 'pen').length;
    this.drawHearts(); progressHUD(_t('Cows home ') + penned + ' / ' + this.cows.length, penned / this.cows.length, '#ffd27a');
    hudPill(W / 2, 92, _t('🌇 Sunset in ') + fmtTime(this.time), this.time < 20 ? '#ff9a8a' : '#fff1d6');
    this.hint(TOUCH ? _t('Drag to walk · cows inside the glow follow your flute') : _t('Move the mouse or use the arrow keys · cows inside the glow follow your flute'));
    this.drawBanners();
  }
}
ENGINES.herd = ch => new Herd(ch);
