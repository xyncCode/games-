'use strict';
/* =========================================================
   games2.js - engines: crane, rhythm, govardhan, melody, arena
   ========================================================= */
function padReadAll(defs) {      // like padRead, but for buttons shown on every device
  const held = new Set(), tapped = new Set();
  for (const d of defs) { if (IN.down && dist(IN.x, IN.y, d.x, d.y) < d.r) held.add(d.k); if (IN.tap && !IN.tap.used && dist(IN.tap.x, IN.tap.y, d.x, d.y) < d.r) { tapped.add(d.k); IN.tap.used = true; } }
  return { held, tapped };
}
function padDrawAll(defs, lit) { const t = TOUCH; for (const d of defs) { const on = (IN.down && dist(IN.x, IN.y, d.x, d.y) < d.r) || (lit && lit.has(d.k)); circ(d.x, d.y, d.r); ctx.fillStyle = on ? 'rgba(255,220,140,.4)' : 'rgba(40,10,6,.45)'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(255,226,150,.7)'; ctx.stroke(); T(d.label, d.x, d.y - (d.sub ? 6 : -1), d.r * .38, '#fff1d6', 'center', { w: 800, sh: false }); if (d.sub && !t) T(d.sub, d.x, d.y + d.r * .42, 12, '#ffe9b8', 'center', { w: 700, sh: false }); } }
const LANE_KEYS = [['Digit1', 'KeyA', 'Numpad1'], ['Digit2', 'KeyS', 'Numpad2'], ['Digit3', 'KeyD', 'Numpad3'], ['Digit4', 'KeyF', 'Numpad4'], ['Digit5', 'KeyG', 'Numpad5']];

/* ======================================================
   6. CRANE - Bakasura swoops from the sky. Dodge the red
   shadow; when the beak sticks in the ground, strike!
   ====================================================== */
class Crane extends Base {
  constructor(ch) {
    super(ch); this.hearts = this.maxHearts = 4; this.hp = this.maxHp = 6; this.kx = 640; this.cx = 1000; this.cy = 220; this.dir = -1; this.cs = .9;
    this.st = 'hover'; this.stT = 2.2; this.tx = 640; this.double = 0; this.hx = 0; this.hy = 0; this.ba = 0; this.flash = 0; this.dead = 0; this.gust = 0; this.gustT = 6;
    this.me = new Actor('krishna', 640, GROUND + 8, { s: .82, pose: 'idle' }); this.me.weapon = null; this.atk = 0;
    this.gp = [new Actor('gopa', 110, GROUND - 40, { s: .62, pose: 'grieve' }), new Actor('gopa3', 1180, GROUND - 40, { s: .62, pose: 'grieve', dir: -1 })];
    this.loseMsg = _t('Bakasura was too quick. Watch the red shadow and step aside before the beak falls!'); this.banner(_t('Beware the giant crane!')); this.rest();
  }
  rest() { const s = this.cs; return [this.cx + 150 * s * this.dir, this.cy - 60 * s, this.dir > 0 ? .2 : Math.PI - .2]; }
  aimHead(tipX, tipY) { const s = this.cs, nx = this.cx + 50 * s * this.dir, ny = this.cy - 18 * s; const ba = Math.atan2(tipY - ny, tipX - nx); return [tipX - Math.cos(ba) * 150 * s, tipY - Math.sin(ba) * 150 * s, ba]; }
  update(dt) {
    this.tickBase(dt); const me = this.me; this.gp.forEach(g => g.update(dt));
    this.flash = Math.max(0, this.flash - dt); this.atk = Math.max(0, this.atk - dt);
    if (this.res) { me.pose = this.res.win ? 'victory' : 'hurt'; me.update(dt); if (this.dead) this.dead = Math.min(1, this.dead + dt * .5); return; }
    const phase2 = this.hp <= 3;
    // Krishna moves
    let vx = (kd('ArrowRight', 'KeyD') ? 1 : 0) - (kd('ArrowLeft', 'KeyA') ? 1 : 0);
    if (!vx && pointerActive() && !pointerOnHUD() && this.atk <= 0) { const d = IN.x - this.kx; if (Math.abs(d) > 10) vx = clamp(d / 60, -1, 1); }
    if (this.gust > 0) { this.gust -= dt; this.kx += this.gustDir * 150 * dt; }
    if (this.atk <= 0) this.kx += vx * 360 * dt;
    this.kx = clamp(this.kx, 140, W - 140);
    // crane cycle
    this.stT -= dt; const s = this.cs;
    const sideX = this.kx < W / 2 ? this.kx + 360 : this.kx - 360;
    const low = this.st === 'aim' || this.st === 'strike' || this.st === 'stuck';
    const gx = low ? clamp(this.tx - this.dir * 300, 160, W - 160) : sideX, gy = (low ? 330 : 210) + Math.sin(this.t * 1.7) * (low ? 6 : 18);
    if (this.st !== 'strike' && this.st !== 'stuck') { this.cx += (gx - this.cx) * (1 - Math.exp(-dt * (low ? 3 : 1.6))); this.cy += (gy - this.cy) * (1 - Math.exp(-dt * (low ? 4 : 2))); }
    if (this.st === 'hover') { const nd = Math.sign(this.kx - this.cx) || this.dir; this.dir = nd; }
    let goal = this.rest(), k = 8;
    if (this.st === 'hover') { if (this.stT <= 0) { this.st = 'aim'; this.stT = phase2 ? .75 : .95; this.tx = this.kx; tone(1200, .12, 'square', .03, 300); } if (phase2 && this.gustT > 0) { this.gustT -= dt; if (this.gustT <= 0) { this.gust = .9; this.gustDir = this.dir; this.gustT = rand(5, 8); sfx.whoosh(); this.banner(_t('A gust of wind!'), '#bfe6ff', 1.1); } } }
    else if (this.st === 'aim') { if (this.stT > .35) this.tx += (this.kx - this.tx) * (1 - Math.exp(-dt * 7)); const [ax, ay, ab] = this.aimHead(this.tx, GROUND - 90); goal = [lerp(goal[0], ax, .25), lerp(goal[1], ay - 40, .25), ab]; if (this.stT <= 0) { this.st = 'strike'; this.stT = .2; sfx.whoosh(); } }
    else if (this.st === 'strike') { goal = this.aimHead(this.tx, GROUND + 14); k = 30; if (this.stT <= 0) { FX.shake = .3; sfx.thud(); burst(this.tx, GROUND + 10, 16, { k: 'puff', c: ['#c8a878', '#e8d8b8'], smin: 40, smax: 200, up: -120 });
        if (Math.abs(this.kx - this.tx) < 62) { this.hurt(1, this.kx, GROUND - 60); }
        if (phase2 && !this.double) { this.double = 1; this.st = 'recoil'; this.stT = .3; } else { this.double = 0; this.st = 'stuck'; this.stT = 1.45; this.banner(_t('The beak is stuck! Strike!'), '#ffe27a', 1.1); } } }
    else if (this.st === 'stuck') { goal = this.aimHead(this.tx + Math.sin(this.t * 30) * 3, GROUND + 14); k = 30;
      const press = kp('Space', 'Enter', 'KeyJ') || (IN.tap && !IN.tap.used && !pointerOnHUD() && (IN.tap.used = true));
      if (press) { if (Math.abs(this.kx - this.tx) < 170) { this.hp--; this.flash = .35; this.atk = .35; me.swing = 0; sfx.hit(); FX.shake = .35; sparks((this.hx + this.tx) / 2, GROUND - 60, 22); floatText([_t('Pow!'), _t('Take that!'), _t('Hai!')][this.hp % 3], this.tx, GROUND - 200, '#fff3b0', 30); this.st = 'recoil'; this.stT = .55;
          if (this.hp <= 0) { this.st = 'down'; this.dead = .001; this.banner(_t('Bakasura is defeated!')); petals(this.cx, this.cy, 60); this.finish(true, this.hearts >= 4 ? 3 : this.hearts >= 2 ? 2 : 1); } }
        else floatText(_t('Too far!'), this.kx, GROUND - 190, '#ffd0a0', 22); }
      if (this.stT <= 0 && this.st === 'stuck') { this.st = 'recoil'; this.stT = .5; } }
    else if (this.st === 'recoil') { k = 10; if (this.stT <= 0) { this.st = this.double ? 'aim' : 'hover'; this.stT = this.double ? .5 : rand(1.3, 2.1) - (phase2 ? .5 : 0); if (this.double) this.tx = this.kx; } }
    const a = 1 - Math.exp(-dt * k); if (!this.hx) [this.hx, this.hy, this.ba] = goal;
    this.hx += (goal[0] - this.hx) * a; this.hy += (goal[1] - this.hy) * a; let db = goal[2] - this.ba; while (db > Math.PI) db -= TAU; while (db < -Math.PI) db += TAU; this.ba += db * a;
    // Krishna pose
    me.x = this.kx; me.dir = this.atk > 0 ? Math.sign(this.tx - this.kx) || 1 : (Math.sign(this.cx - this.kx) || 1);
    if (this.atk > 0) { me.pose = 'strike'; me.swing = clamp(me.swing + dt * 3, 0, 1); } else if (Math.abs(vx) > .1) { me.pose = 'run'; me.dir = Math.sign(vx); } else me.pose = 'idle';
    me.update(dt);
  }
  draw() {
    drawBG('yamuna', 0, this.t);
    this.gp.forEach(g => g.draw());
    // red shadow on the ground
    if (this.st === 'aim' || this.st === 'strike') { const p = this.st === 'aim' ? 1 - this.stT / .95 : 1; ctx.save(); ctx.globalAlpha = .25 + .45 * p; ell(this.tx, GROUND + 14, 70 - 30 * p, 16 - 6 * p); ctx.fillStyle = '#ff2a1a'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#ffd0a0'; ctx.stroke(); ctx.restore(); }
    const dy = this.dead ? ease.inOut(this.dead) * 360 : 0;
    ctx.save(); if (this.dead) { ctx.globalAlpha = 1 - this.dead * .9; }
    drawCrane(this.cx, this.cy + dy, this.cs, this.t, { dir: this.dir, flap: this.st === 'stuck' ? Math.sin(this.t * 16) * .8 : undefined, hx: this.hx, hy: this.hy + dy, ba: this.ba, open: this.st === 'aim' ? .4 : this.st === 'stuck' ? .2 : 0, flash: this.flash });
    ctx.restore();
    this.me.draw();
    if (this.st === 'stuck' && Math.abs(this.kx - this.tx) < 170) T(_t('STRIKE!'), this.tx, GROUND - 170, 26, '#fff3b0', 'center', { w: 900, stroke: '#2a0806', sw: 6 });
    this.drawHearts();
    progressHUD(_t('Bakasura'), this.hp / this.maxHp, '#ff6a5a');
    this.hint(TOUCH ? _t('Drag to dodge the red shadow · tap to strike the stuck beak') : _t('← → or the mouse to dodge the red shadow · click / Space to strike the stuck beak'));
    this.drawBanners();
  }
}
ENGINES.crane = ch => new Crane(ch);

/* ======================================================
   7. RHYTHM - Kaliya Daman. Dance on the serpent's hoods
   in time with the tabla until his pride is humbled.
   ====================================================== */
class Rhythm extends Base {
  constructor(ch) {
    super(ch); this.hearts = this.maxHearts = 0; this.bpm = 104; this.beat = 60 / this.bpm; this.app = 1.1; this.song = -1.6; this.lastBeat = -99;
    const R = seeded(77), notes = []; let lane = 2;
    const pat = ['x.x.x.x.', 'x.x.xx..', 'x.xxx.x.', 'x..xx.xx', 'xx.xx.x.', 'x.x.xxx.', 'xxx.x.xx'];
    for (let bar = 0; bar < 10; bar++) { const p = pat[bar % pat.length]; for (let i = 0; i < 8; i++) if (p[i] === 'x') { const step = R() < .5 ? 1 : 2; lane = clamp(lane + (R() < .5 ? -step : step), 0, 4); if (R() < .15) lane = 2; notes.push({ t: 1.0 + (bar * 8 + i) * this.beat / 2, lane, st: 0 }); } } this.notes = notes; this.total = notes.length; this.end = notes[notes.length - 1].t + 1.2;
    this.hits = 0; this.perf = 0; this.miss = 0; this.stum = 0; this.combo = 0; this.on = 2; this.jump = 1; this.from = 2; this.sq = [0, 0, 0, 0, 0]; this.lit = [0, 0, 0, 0, 0];
    this.me = new Actor('krishna', 640, 300, { s: .62, pose: 'dance' }); this.loseMsg = _t('Kaliya\'s pride held firm. Tap each hood just as its golden ring closes!');
    this.banner(_t('Dance on Kaliya\'s hoods!')); this.bannerY = 120;
  }
  hx(i) { return 640 + (i - 2) * 190; }
  hy(i) { return 352 + Math.sin(this.t * 2 + i * 1.3) * 8 + this.sq[i] * 16 + (i === 2 ? -24 : Math.abs(i - 2) * 6); }
  hr(i) { return i === 2 ? 70 : 60; }
  press(lane) {
    let best = null, bd = 9; for (const n of this.notes) if (!n.st && n.lane === lane) { const d = Math.abs(this.song - n.t); if (d < bd) { bd = d; best = n; } }
    if (best && bd < .16) { best.st = 1; this.hits++; this.combo++; const perfect = bd < .07; if (perfect) this.perf++; this.sq[lane] = 1; this.lit[lane] = 1; this.from = this.on; this.on = lane; this.jump = 0;
      floatText(perfect ? _t('Perfect!') : _t('Good'), this.hx(lane), this.hy(lane) - 140, perfect ? '#fff3b0' : '#bfe6ff', perfect ? 26 : 22); tabla(perfect ? 'D' : 'n', 0); burst(this.hx(lane), this.hy(lane) - 50, perfect ? 12 : 6, { k: 'star', c: ['#fff3b0', '#ffd23f'], add: true, smin: 60, smax: 220, lmin: .3, lmax: .6 }); }
    else { this.stum++; this.combo = 0; sfx.bad(); floatText(_t('Off beat'), this.hx(lane), this.hy(lane) - 120, '#ffb0a0', 20); }
  }
  update(dt) {
    this.tickBase(dt); music('off');
    this.me.update(dt); this.sq = this.sq.map(v => Math.max(0, v - dt * 5)); this.lit = this.lit.map(v => Math.max(0, v - dt * 2.5));
    this.jump = Math.min(1, this.jump + dt * 6);
    if (this.res) return;
    this.song += dt;
    const b = Math.floor(this.song / this.beat); if (b !== this.lastBeat && this.song > -this.beat * 4 + 0.01) { this.lastBeat = b; const ph = ((b % 4) + 4) % 4; tabla(ph === 0 ? 'D' : ph === 2 ? 'g' : 't', 0); if (ph === 0 && this.song > 0) tone(mtof(50), this.beat * 3.5, 'sine', .018); }
    for (let i = 0; i < 5; i++) if (kp(...LANE_KEYS[i])) this.press(i);
    if (IN.tap && !IN.tap.used && !pointerOnHUD()) { for (let i = 0; i < 5; i++) if (Math.abs(IN.tap.x - this.hx(i)) < 95 && IN.tap.y > 200 && IN.tap.y < 560) { IN.tap.used = true; this.press(i); break; } }
    for (const n of this.notes) if (!n.st && this.song - n.t > .16) { n.st = 2; this.miss++; this.combo = 0; floatText(_t('Miss'), this.hx(n.lane), this.hy(n.lane) - 120, '#ff9a8a', 20); this.sq[n.lane] = -.6; }
    const score = this.hits - this.stum * .5, need = Math.ceil(this.total * .7);
    if (this.total - this.miss - this.stum * .5 < need && !this.res) { this.finish(false, 0, this.loseMsg); return; }
    if (this.song > this.end) { if (score >= need) { this.banner(_t('Kaliya bows to Krishna!')); petals(640, 300, 60); this.finish(true, this.miss + this.stum <= 3 ? 3 : this.miss + this.stum <= 8 ? 2 : 1); } else this.finish(false, 0, this.loseMsg); }
    const j = ease.inOut(this.jump), fx = this.hx(this.from), tx = this.hx(this.on);
    this.me.x = lerp(fx, tx, j); this.me.y = lerp(this.hy(this.from), this.hy(this.on), j) - this.hr(this.on) * .95 - Math.sin(j * Math.PI) * 70; this.me.dir = tx >= fx ? 1 : -1; this.me.pose = this.jump < 1 ? 'jump' : 'dance';
  }
  draw() {
    drawBG('kaliya', 0, this.t);
    // coils in the dark water
    ctx.save(); ctx.lineCap = 'round'; for (let k = 0; k < 3; k++) { ctx.beginPath(); for (let x = 120; x <= 1160; x += 20) { const y = 560 + k * 46 + Math.sin(x / 90 + this.t * 1.5 + k) * 18; x === 120 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.lineWidth = 46 - k * 8; ctx.strokeStyle = '#173a40'; ctx.stroke(); ctx.lineWidth = 30 - k * 6; ctx.strokeStyle = '#24555c'; ctx.stroke(); } ctx.restore();
    for (let i = 0; i < 5; i++) { const x = this.hx(i), y = this.hy(i); ctx.beginPath(); ctx.moveTo(x - 24, 560); ctx.quadraticCurveTo(x + (i - 2) * -26, (y + 560) / 2, x, y + 30); ctx.lineWidth = 40; ctx.strokeStyle = '#173a40'; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = 30; ctx.strokeStyle = '#24555c'; ctx.stroke(); }
    ctx.fillStyle = 'rgba(10,30,40,.55)'; ctx.fillRect(0, 548, W, H - 548);
    for (let i = 0; i < 5; i++) nagaHood(this.hx(i), this.hy(i), this.hr(i), this.t, { col: '#1e4a52', light: '#8ad0b0', squash: Math.max(0, this.sq[i]), lit: this.lit[i] > .05 ? '#ffe27a' : null, gem: i === 2 ? '#e0283a' : null, eye: this.res && this.res.win ? '#bfe6ff' : '#ffd23f' });
    // approach rings
    for (const n of this.notes) { if (n.st) continue; const r = (n.t - this.song) / this.app; if (r > 1 || r < -.16 / this.app) continue; const x = this.hx(n.lane), y = this.hy(n.lane) - 10, base = this.hr(n.lane) * .9;
      ctx.save(); ctx.globalAlpha = clamp(1 - r, 0, 1); ctx.lineWidth = 5; ctx.strokeStyle = r < .12 ? '#fff3b0' : '#f7c948'; circ(x, y, base * (1 + Math.max(0, r) * 2.2)); ctx.stroke(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,255,255,.35)'; circ(x, y, base); ctx.stroke(); ctx.restore(); }
    this.me.draw();
    for (let i = 0; i < 5; i++) T(TOUCH ? '' : String(i + 1), this.hx(i), 520, 18, 'rgba(255,240,200,.75)', 'center', { w: 800, stroke: '#0a1a20', sw: 4 });
    const need = Math.ceil(this.total * .7), sc = Math.max(0, this.hits - this.stum * .5);
    progressHUD(_t('Kaliya\'s pride'), clamp(1 - sc / need, 0, 1), '#5ad0a0');
    hudPill(W / 2, 92, (this.combo > 2 ? '🔥 ' + this.combo + _t(' combo · ') : '') + this.hits + ' / ' + this.total);
    if (this.song < 0 && !this.res) T(String(Math.ceil(-this.song / this.beat / 1)) , W / 2, 200, 60, '#fff3b0', 'center', { w: 900, stroke: '#0a1a20', sw: 8 });
    this.hint(TOUCH ? _t('Tap a hood just as its golden ring closes') : _t('Click a hood or press 1–5 (A S D F G) just as its golden ring closes'));
    this.drawBanners();
  }
}
ENGINES.rhythm = ch => new Rhythm(ch);

/* ======================================================
   8. GOVARDHAN - Krishna lifts the hill on his little
   finger. Slide it against the slanting rain to keep
   Vraj dry, and catch every bolt of lightning on the hill.
   ====================================================== */
class Govardhan extends Base {
  constructor(ch) {
    super(ch); this.hearts = this.maxHearts = 4; this.kx = 640; this.wind = 0; this.windT = 0; this.windGoal = .25; this.day = 1; this.dayT = 0; this.DAYS = 7; this.DAYLEN = 9; this.shelter = 1;
    this.bolts = []; this.nextBolt = 4; this.lift = 0; this.out = {}; this.ms = .92; this.baseY = 300;
    this.me = new Actor('krishna', 640, GROUND, { s: .9, pose: 'govardhan' }); this.me.weapon = null;
    const V = [['gopi', 506], ['gopa', 548], ['nanda', 596], ['yashoda', 690], ['gopa2', 736], ['gopi2', 776], ['balarama', 572], ['gopa3', 664]];
    this.vill = V.map(([id, x], i) => ({ a: new Actor(id, x, GROUND + 6 + (i % 2) * 10, { s: id.startsWith('gopa') || id === 'balarama' ? .72 : .86, pose: 'namaste', dir: x < 640 ? 1 : -1 }), x, wet: 0 }));
    this.vill.forEach(v => { if (v.a.id === 'balarama') v.a.weapon = null; });
    this.cows = [{ x: 470, coat: 0 }, { x: 812, coat: 3 }, { x: 630, coat: 2, calf: 1 }].map(c => Object.assign(c, { wet: 0 }));
    this.loseMsg = _t('The storm soaked Vraj. Slide the hill against the wind, and catch the lightning on it!'); this.banner(_t('Shelter all of Vraj!')); this.bannerY = 120;
  }
  dryRange(y) { const off = (y - this.baseY) * Math.tan(this.wind); return [this.kx - 280 * this.ms + 20 + off, this.kx + 280 * this.ms - 20 + off]; }
  update(dt) {
    this.tickBase(dt); const me = this.me;
    this.lift = Math.min(1, this.lift + dt * .9);
    [...this.vill.map(v => v.a), me].forEach(a => a.update(dt));
    if (this.res) return;
    let vx = (kd('ArrowRight', 'KeyD') ? 1 : 0) - (kd('ArrowLeft', 'KeyA') ? 1 : 0);
    if (!vx && pointerActive() && !pointerOnHUD()) { const d = IN.x - this.kx; if (Math.abs(d) > 8) vx = clamp(d / 50, -1, 1); }
    this.kx = clamp(this.kx + vx * 300 * dt, 260, W - 260); me.x = this.kx; me.dir = vx < -.1 ? -1 : 1;
    // wind and days
    this.dayT += dt; if (this.dayT >= this.DAYLEN) { this.dayT = 0; this.day++; if (this.day > this.DAYS) { this.banner(_t('Indra bows before Krishna. The storm is over!')); petals(640, 200, 70); const st = this.hearts >= 4 && this.shelter > .7 ? 3 : this.hearts >= 2 ? 2 : 1; this.finish(true, st); return; } this.banner(_t('Day ') + this.day + _t(' of ') + this.DAYS, '#bfe6ff', 1.4); }
    const lvl = (this.day - 1) / (this.DAYS - 1);
    this.windT -= dt; if (this.windT <= 0) { this.windT = rand(2.4, 4) - lvl; const m = .45 + lvl * .45; this.windGoal = (Math.random() < .5 ? -1 : 1) * rand(m * .6, m); }
    this.wind += (this.windGoal - this.wind) * (1 - Math.exp(-dt * 1.2));
    if (this.lift < 1) { this.wind *= .5; }
    // shelter
    let wetN = 0, all = 0;
    const chk = (o, y) => { const [a, b] = this.dryRange(y); const wet = this.lift >= 1 && (o.x < a || o.x > b); o.wet = clamp(o.wet + (wet ? dt * 2 : -dt * 2), 0, 1); all++; if (wet) wetN++; return wet; };
    this.vill.forEach(v => { chk(v, GROUND - 80); v.a.pose = v.wet > .5 ? 'grieve' : 'namaste'; });
    this.cows.forEach(c => chk(c, GROUND - 70));
    this.shelter = clamp(this.shelter + (wetN ? -wetN / all * dt * .32 : dt * .07), 0, 1);
    if (this.shelter <= 0) { this.finish(false, 0, this.loseMsg); return; }
    // lightning
    this.nextBolt -= dt; if (this.nextBolt <= 0 && this.lift >= 1) { this.nextBolt = rand(3.4, 5) - lvl * 1.6; this.bolts.push({ x: 640 + (Math.random() < .5 ? -1 : 1) * rand(120, 340), t: .95, seed: ri(1, 999), hit: false }); tone(90, .6, 'sine', .04); }
    for (const b of this.bolts) { b.t -= dt; if (b.t <= 0 && !b.hit) { b.hit = true; b.life = .3; sfx.thunder(); FX.flash = .25; FX.fcol = '#e8eeff';
        const [a, c] = [this.kx - 290 * this.ms, this.kx + 290 * this.ms]; b.blocked = b.x > a && b.x < c;
        if (b.blocked) { sparks(b.x, this.baseY - 180 * this.ms, 26); floatText(_t('Blocked!'), b.x, this.baseY - 260 * this.ms, '#fff3b0', 24); } else { FX.shake = .4; burst(b.x, GROUND, 20, { k: 'ember', c: ['#ffe27a', '#ff9a3a'], g: 600, up: -300 }); if (b.x > 280 && b.x < 1000) { this.hurt(1, b.x, GROUND - 60); this.inv = 0; } } }
      if (b.hit) b.life -= dt; }
    this.bolts = this.bolts.filter(b => !b.hit || b.life > 0);
    me.pose = this.lift < .35 ? 'lift' : 'govardhan'; me.lift = this.lift * 2.5;
  }
  rainClip() {
    const yb = this.baseY, yg = H + 20, offG = (yg - yb) * Math.tan(this.wind), L = this.kx - 280 * this.ms, Rr = this.kx + 280 * this.ms;
    ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.moveTo(L, yb); ctx.lineTo(L + offG, yg); ctx.lineTo(Rr + offG, yg); ctx.lineTo(Rr, yb); ctx.closePath(); ctx.clip('evenodd');
  }
  draw() {
    drawBG('storm', 0, this.t);
    // the hill's position follows Krishna's raised hand
    const sh = this.out.hF;
    const liftY = sh ? sh[1] - 8 : GROUND - 200;
    const baseY = lerp(GROUND + 30, liftY, ease.inOut(this.lift)); this.baseY = baseY;
    const hillX = sh ? sh[0] : this.kx;
    // dry ground under the hill
    if (this.lift >= .6) { const [a, b] = this.dryRange(GROUND + 10); ctx.save(); ctx.globalAlpha = .28; ctx.fillStyle = '#e8d0a0'; ell((a + b) / 2, GROUND + 16, (b - a) / 2, 22); ctx.fill(); ctx.restore(); }
    // villagers and cows
    for (const c of this.cows) { drawCow(c.x, GROUND + 12, c.calf ? .5 : .72, this.t + c.x, { coat: c.coat, calf: c.calf, dir: c.x < 640 ? 1 : -1 }); }
    for (const v of this.vill) { v.a.x = v.x + (v.wet > .5 ? Math.sin(this.t * 40) * 1.5 : 0); v.a.draw(); if (v.wet > .5) T('💧', v.x + 16, GROUND - 150 * v.a.s, 18, '#fff', 'center', { sh: false }); }
    this.me.draw({ out: this.out });
    // rain, clipped out of the sheltered parallelogram
    ctx.save(); if (this.lift >= .6) this.rainClip();
    ctx.strokeStyle = 'rgba(190,210,240,.42)'; ctx.lineWidth = 1.6; const dx = Math.sin(this.wind) * 26, dy = Math.cos(this.wind) * 26, R = seeded(9);
    ctx.beginPath(); for (let i = 0; i < 230; i++) { const sp = 900 + R() * 300, ox = R() * (W + 600) - 300, oy = R() * H; let y = (oy + this.t * sp) % (H + 60) - 30; const x = ox + (y + 30) * Math.tan(this.wind); ctx.moveTo(x, y); ctx.lineTo(x + dx, y + dy); } ctx.stroke(); ctx.restore();
    drawGovardhan(hillX, baseY, this.ms, this.t);
    // lightning
    for (const b of this.bolts) { if (!b.hit) { const a = .3 + .5 * (Math.floor(b.t * 14) % 2); ctx.save(); ctx.globalAlpha = a; ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rg(b.x, 50, 4, 110, ['rgba(255,245,210,.55)', 'rgba(255,240,200,0)']); ctx.fillRect(b.x - 120, 0, 240, 170); ctx.restore(); T('⚡', b.x, 70, 34, '#fff3b0', 'center', { sh: false }); ctx.save(); ctx.globalAlpha = .35; ctx.setLineDash([8, 10]); ctx.strokeStyle = '#fff3b0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(b.x, 90); ctx.lineTo(b.x, GROUND); ctx.stroke(); ctx.restore(); }
      else { const endY = b.blocked ? baseY - 200 * this.ms : GROUND; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(230,235,255,${clamp(b.life / .3, 0, 1)})`; ctx.lineWidth = 5; const RR = seeded(b.seed); ctx.beginPath(); let x = b.x, y = 0; ctx.moveTo(x, y); while (y < endY) { y = Math.min(endY, y + 28 + RR() * 24); x = b.x + (RR() - .5) * 50; ctx.lineTo(x, y); } ctx.stroke(); ctx.restore(); } }
    // wind arrow
    const wx = W - 120, wy = 150; glass(wx - 70, wy - 34, 140, 68, { r: 20, noShadow: true }); ctx.save(); ctx.translate(wx, wy - 6); ctx.rotate(Math.sign(this.wind) > 0 ? 0 : Math.PI); ctx.fillStyle = '#bfe6ff'; const L = 14 + Math.abs(this.wind) * 60; poly([[-L, -4], [L - 10, -4], [L - 10, -12], [L + 6, 0], [L - 10, 12], [L - 10, 4], [-L, 4]]); ctx.fill(); ctx.restore(); T(_t('wind'), wx, wy + 22, 13, '#ffe9b8', 'center', { w: 700, sh: false });
    this.drawHearts();
    progressHUD(_t('Shelter'), this.shelter, this.shelter < .3 ? '#ff6a5a' : '#7ac8ff');
    hudPill(W / 2, 92, _t('⛈ Day ') + Math.min(this.day, this.DAYS) + _t(' of ') + this.DAYS);
    this.hint(TOUCH ? _t('Drag to slide the hill against the slanting rain · catch the lightning on it') : _t('Mouse or ← → to slide the hill against the slanting rain · catch lightning (⚡) on it'));
    this.drawBanners();
  }
}
ENGINES.govardhan = ch => new Govardhan(ch);

/* ======================================================
   9. MELODY - Krishna plays a melody under the full moon;
   play it back on the singing lotuses. All of Vraj gathers.
   ====================================================== */
const LOTUS_MIDI = [62, 64, 66, 69, 71], LOTUS_COL = ['#ff8fb8', '#ffb86a', '#fff0a0', '#9ae0ff', '#c8a8ff'];
class Melody extends Base {
  constructor(ch) {
    super(ch); this.hearts = this.maxHearts = 3; this.round = 0; this.ROUNDS = 6; const R = seeded(31); this.seq = []; let p = 2;
    for (let i = 0; i < 8; i++) { let n; do { n = Math.floor(R() * 5); } while (n === p); this.seq.push(n); p = n; }
    this.ph = 'wait'; this.phT = 1.4; this.idx = 0; this.lit = [0, 0, 0, 0, 0]; this.pos = 0; this.errors = 0;
    this.me = new Actor('krishna', 640, 470, { s: .78, pose: 'flute' });
    const L = [['gopi', 400, 482, -1], ['peacock', 920, 470], ['gopi2', 880, 486, -1], ['cow', 300, 486], ['radha', 520, 476, 1], ['gopi3', 1000, 490, -1], ['peacock', 200, 478]];
    this.ls = L.map(([id, x, y, d]) => ({ id, x, y, d: d || 1, a: id === 'peacock' || id === 'cow' ? null : new Actor(id, x, y, { s: .72, pose: 'idle', dir: d || 1 }), on: 0 }));
    this.loseMsg = _t('The melody slipped away. Watch the lotuses light up and play them back in the same order.'); this.banner(_t('Listen to the flute...')); this.bannerY = 120;
  }
  get len() { return 3 + this.round; }
  lx(i) { return 640 + (i - 2) * 200; }
  ly(i) { return 618 + Math.abs(i - 2) * -10; }
  play(i, d = .42) { flute(mtof(LOTUS_MIDI[i]), d, .07); this.lit[i] = 1; }
  update(dt) {
    this.tickBase(dt); this.lit = this.lit.map(v => Math.max(0, v - dt * 2.2)); this.me.update(dt);
    this.ls.forEach(l => { if (l.a) { l.a.pose = l.on ? 'dance' : 'idle'; l.a.update(dt); } l.on = Math.min(1, l.on + (l.join ? dt * 1.5 : 0)); });
    if (this.res) return;
    music('off');
    this.phT -= dt;
    if (this.ph === 'wait' && this.phT <= 0) { this.ph = 'listen'; this.idx = 0; this.phT = .2; }
    else if (this.ph === 'listen') { this.me.pose = 'flute'; if (this.phT <= 0) { if (this.idx < this.len) { this.play(this.seq[this.idx]); this.idx++; this.phT = Math.max(.42, .62 - this.round * .03); } else { this.ph = 'play'; this.pos = 0; this.banner(_t('Your turn!'), '#ffe27a', 1.2); } } if (Math.random() < .08) flutes(this.me.x + 40, this.me.y - 130); }
    else if (this.ph === 'play') {
      let pick_ = -1; for (let i = 0; i < 5; i++) if (kp(...LANE_KEYS[i])) pick_ = i;
      if (IN.tap && !IN.tap.used && !pointerOnHUD()) for (let i = 0; i < 5; i++) if (dist(IN.tap.x, IN.tap.y, this.lx(i), this.ly(i) - 20) < 80) { pick_ = i; IN.tap.used = true; }
      this.idle = pick_ >= 0 ? 0 : (this.idle || 0) + dt;
      if (this.idle > 7) { this.idle = 0; this.pos = 0; this.ph = 'wait'; this.phT = .4; this.banner(_t('Listen again...'), '#bfe6ff', 1.2); }
      if (pick_ >= 0) {
        if (pick_ === this.seq[this.pos]) { this.play(pick_, .32); this.pos++; burst(this.lx(pick_), this.ly(pick_) - 30, 8, { k: 'star', c: ['#fff3b0', LOTUS_COL[pick_]], add: true, smin: 40, smax: 160, lmin: .3, lmax: .6 });
          if (this.pos >= this.len) { this.round++; sfx.chime(); const L = this.ls[this.round - 1]; if (L) { L.join = 1; floatText(L.id === 'peacock' ? _t('A peacock dances!') : L.id === 'cow' ? _t('The cows come to listen') : _t('A gopi joins the dance!'), L.x, L.y - 150, '#fff3b0', 22); } if (this.round === this.ROUNDS - 1 && this.ls[6]) this.ls[6].join = 1;
            if (this.round >= this.ROUNDS) { this.banner(_t('All of Vraj dances to the flute!')); petals(640, 300, 70); this.finish(true, this.errors === 0 ? 3 : this.errors === 1 ? 2 : 1); return; }
            this.ph = 'wait'; this.phT = 1.2; this.banner([_t('Lovely!'), _t('Wonderful!'), _t('Beautiful!'), _t('Divine!'), _t('One more...')][Math.min(4, this.round - 1)], '#ffe27a', 1); } }
        else { this.errors++; sfx.bad(); this.hurt(1, this.lx(pick_), this.ly(pick_) - 40); this.inv = 0; if (this.res) return; this.ph = 'wait'; this.phT = 1.3; this.banner(_t('Listen again...'), '#bfe6ff', 1.2); }
      }
    }
  }
  draw() {
    drawBG('raas', 0, this.t);
    // listeners
    const ents = this.ls.filter(l => l.on > 0).map(l => ({ y: l.y, d: () => { ctx.save(); ctx.globalAlpha = l.on; if (l.a) l.a.draw(); else if (l.id === 'peacock') drawPeacock(l.x, l.y, .9, this.t, { fan: .5 + .5 * Math.sin(this.t * 1.5) * .3 + .3, dir: l.x < 640 ? 1 : -1 }); else drawCow(l.x, l.y, .66, this.t, { coat: 3, dir: 1 }); ctx.restore(); } }));
    ents.push({ y: 470, d: () => this.me.draw() }); ents.sort((a, b) => a.y - b.y).forEach(e => e.d());
    // pond and lotuses
    ctx.save(); ell(640, 640, 560, 84); ctx.fillStyle = lg(0, 560, 0, 720, ['rgba(40,70,120,.85)', 'rgba(14,26,60,.95)']); ctx.fill(); ctx.strokeStyle = 'rgba(200,220,255,.35)'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
    ctx.save(); ctx.globalAlpha = .35; ell(640, 600, 90, 10); ctx.fillStyle = '#fff8e0'; ctx.fill(); ctx.restore();
    for (let i = 0; i < 5; i++) { const lit = this.lit[i]; drawLotus(this.lx(i), this.ly(i) - lit * 6, 40 + lit * 6, LOTUS_COL[i], { glow: lit > .05 ? LOTUS_COL[i] : null }); if (!TOUCH) T(String(i + 1), this.lx(i), this.ly(i) + 40, 16, 'rgba(255,240,200,.7)', 'center', { w: 800, stroke: '#0a1030', sw: 4 }); }
    if (this.ph === 'play') for (let i = 0; i < this.len; i++) { circ(W / 2 - (this.len - 1) * 14 + i * 28, 150, 8); ctx.fillStyle = i < this.pos ? '#fff3b0' : 'rgba(255,255,255,.18)'; ctx.fill(); }
    this.drawHearts(); progressHUD(_t('Melody ') + this.round + ' / ' + this.ROUNDS, this.round / this.ROUNDS, '#c8a8ff');
    hudPill(W / 2, 92, this.ph === 'play' ? _t('🎶 Your turn') : _t('👂 Listen...'), this.ph === 'play' ? '#fff3b0' : '#bfe6ff');
    this.hint(TOUCH ? _t('Watch the lotuses, then tap them in the same order') : _t('Watch the lotuses, then click them (or press 1–5) in the same order'));
    this.drawBanners();
  }
}
ENGINES.melody = ch => new Melody(ch);

/* ======================================================
   10. ARENA - Mathura. Tame the elephant Kuvalayapida,
   then out-wrestle the champion Chanura.
   ====================================================== */
const ARENA_PAD = [{ k: 'U', x: 1180, y: 520, r: 54, label: '▲', sub: _t('↑ jump') }, { k: 'D', x: 1180, y: 640, r: 54, label: '▼', sub: _t('↓ duck') }];
class Arena extends Base {
  constructor(ch) {
    super(ch); this.hearts = this.maxHearts = 5; this.ph = 'elephant'; this.kx = 640;
    this.ex = 1150; this.edir = -1; this.est = 'pace'; this.eT = 2.2; this.tusk = 0; this.eflash = 0; this.slip = 0; this.grab = 0; this.eAlpha = 1;
    this.cx = 860; this.cst = 'idle'; this.cT = 1.6; this.chp = 6; this.atk = 0; this.cflash = 0; this.dodge = null; this.dT = 0; this.vy = 0; this.y = GROUND; this.kb = 0;
    this.me = new Actor('krishna_teen', 640, GROUND, { s: .95, pose: 'idle' }); this.me.weapon = null;
    this.chan = new Actor('chanura', 860, GROUND, { s: 1.02, pose: 'idle', dir: -1 });
    this.bal = new Actor('balarama_teen', 1010, GROUND - 74, { s: .62, pose: 'pull' }); this.bal.weapon = null; this.mu = new Actor('mushtika', 1080, GROUND - 74, { s: .66, pose: 'pull', dir: -1 });
    this.loseMsg = _t('Krishna needs another try. Time your slip and your dodges, then strike when the opening comes!'); this.banner(_t('Kuvalayapida charges!'), 'red'); this.bannerY = 150;
  }
  front() { return this.ex + this.edir * 150 * .78; }
  update(dt) {
    this.tickBase(dt); const me = this.me; this.eflash = Math.max(0, this.eflash - dt); this.cflash = Math.max(0, this.cflash - dt);
    [me, this.chan, this.bal, this.mu].forEach(a => a.update(dt));
    this.bal.strain = this.mu.strain = .5; const sw = Math.sin(this.t * .8); this.bal.x = 1010 + sw * 10; this.mu.x = 1080 + sw * 10;
    if (this.res) { me.pose = this.res.win ? 'victory' : 'hurt'; return; }
    const pad = padReadAll(this.ph === 'chanura' ? ARENA_PAD : []);
    const act = kp('Space', 'Enter', 'KeyJ') || (IN.tap && !IN.tap.used && !pointerOnHUD() && (IN.tap.used = true));
    if (this.ph === 'elephant') this.upElephant(dt, act); else if (this.ph === 'chanura') this.upChanura(dt, act, pad);
    else if (this.ph === 'between') { this.eAlpha = Math.max(0, this.eAlpha - dt * .6); this.ex += this.edir * 120 * dt; this.kx += (520 - this.kx) * (1 - Math.exp(-dt * 3)); me.x = this.kx; me.dir = 1; me.pose = 'idle'; this.cT -= dt; if (this.cT <= 0) { this.ph = 'chanura'; this.cst = 'idle'; this.cT = 1.4; this.banner(_t('Chanura steps into the ring!'), 'red'); sfx.roar(); } }
  }
  upElephant(dt, act) {
    const me = this.me; this.eT -= dt; const s = .78;
    if (this.est === 'pace') { this.ex += this.edir * -40 * dt * Math.sin(this.t * 2); if (this.eT <= 0) { this.est = 'charge'; sfx.roar(); this.banner(_t('Slip aside at the right moment!'), '#ffe27a', 1.2); } }
    else if (this.est === 'charge') {
      this.ex += this.edir * 640 * dt; const d = (this.front() - this.kx) * -this.edir; // distance still to travel before reaching Krishna
      if (act && this.slip <= 0) { if (d > 40 && d < 190) { this.slip = .7; sfx.whoosh(); floatText(_t('Slip!'), this.kx, GROUND - 200, '#fff3b0', 26); } else if (d >= 190) { this.slip = -.6; floatText(_t('Too early!'), this.kx, GROUND - 200, '#ffd0a0', 22); } }
      if (d <= 20 && d > -260 && this.slip <= 0 && !this.kb) { this.kb = 1; this.hurt(1, this.kx, GROUND - 100); this.kx = clamp(this.kx + this.edir * 160, 160, W - 160); }
      if ((this.edir < 0 && this.ex < 330) || (this.edir > 0 && this.ex > W - 330)) { this.est = 'dazed'; this.eT = 2.3; FX.shake = .5; sfx.thud(); burst(this.front(), GROUND - 120, 20, { k: 'puff', c: ['#c8a878', '#e8d8b8'], smin: 60, smax: 260 }); this.kb = 0; }
    }
    else if (this.est === 'dazed') {
      if (act && this.slip <= .2 && !this.grab) { this.grab = .9; this.kx = this.front() + this.edir * 46; }
      if (this.grab > 0) { this.grab -= dt; if (this.grab <= 0) { this.tusk++; this.eflash = .3; FX.shake = .3; sfx.thud(); floatText([_t('Grip!'), _t('Pull!'), _t('Tamed!')][this.tusk - 1], this.ex, GROUND - 260, '#fff3b0', 30); sparks(this.front(), GROUND - 140, 16);
          if (this.tusk >= 3) { this.est = 'leave'; this.ph = 'between'; this.cT = 2.6; this.edir *= -1; this.banner(_t('Kuvalayapida is tamed!')); petals(this.ex, 300, 30); return; }
          this.est = 'turn'; this.eT = .9; this.grab = 0; } }
      else if (this.eT <= 0) { this.est = 'turn'; this.eT = .9; }
    }
    else if (this.est === 'turn') { const goal = this.edir < 0 ? 150 : W - 150; this.ex += Math.sign(goal - this.ex) * Math.min(Math.abs(goal - this.ex), 170 * dt); if (Math.abs(goal - this.ex) < 2 && this.eT <= 0) { this.edir *= -1; this.est = 'pace'; this.eT = rand(1, 1.8); } }
    this.slip = this.slip > 0 ? this.slip - dt : Math.min(0, this.slip + dt);
    // Krishna
    if (this.grab > 0) { me.pose = 'tug'; me.dir = this.edir > 0 ? 1 : -1; me.x = this.kx; }
    else { const home = this.est === 'pace' || this.est === 'turn' ? 640 : this.kx; this.kx += (home - this.kx) * (1 - Math.exp(-dt * 2.5)); me.x = this.kx; me.dir = this.est === 'dazed' ? (this.ex > this.kx ? 1 : -1) : -this.edir; me.pose = this.slip > 0 ? 'slide' : this.kb && this.est === 'charge' ? 'hurt' : Math.abs(home - this.kx) > 20 ? 'run' : 'idle'; if (me.pose === 'run') me.dir = Math.sign(home - this.kx); }
  }
  upChanura(dt, act, pad) {
    const me = this.me, c = this.chan; this.cT -= dt;
    const up = kp('ArrowUp', 'KeyW') || pad.tapped.has('U'), down = kd('ArrowDown', 'KeyS') || pad.held.has('D');
    if (up && this.y >= GROUND && this.dT <= 0) { this.vy = -720; this.dodge = 'jump'; this.dT = .6; sfx.whoosh(); }
    if (this.y < GROUND || this.vy < 0) { this.vy += 2200 * dt; this.y = Math.min(GROUND, this.y + this.vy * dt); if (this.y >= GROUND) this.vy = 0; }
    const ducking = down && this.y >= GROUND; this.dT = Math.max(0, this.dT - dt);
    // Chanura's moves
    if (this.cst === 'idle') { c.pose = 'idle'; c.x += (this.kx + 230 - c.x) * (1 - Math.exp(-dt * 2)); if (this.cT <= 0) { this.cst = Math.random() < .5 ? 'punch' : 'sweep'; this.cT = this.chp <= 3 ? .65 : .85; } }
    else if (this.cst === 'punch' || this.cst === 'sweep') {
      c.pose = this.cst === 'punch' ? 'strike' : 'duck'; c.swing = this.cst === 'punch' ? clamp((1 - this.cT / .85) * .5, 0, .35) : 0;
      if (this.cT <= 0) { const safe = this.cst === 'punch' ? ducking : this.y < GROUND - 50; c.swing = .6; sfx.whoosh();
        if (safe) { this.cst = 'open'; this.cT = 1.2; floatText(_t('Dodged!'), this.kx, GROUND - 230, '#bfe6ff', 24); } else { this.hurt(1, this.kx, GROUND - 120); this.cst = 'recover'; this.cT = .8; } } }
    else if (this.cst === 'open') { c.pose = 'hurt'; if (this.cT <= 0) { this.cst = 'idle'; this.cT = rand(.8, 1.4); } }
    else if (this.cst === 'recover') { c.pose = 'idle'; if (this.cT <= 0) { this.cst = 'idle'; this.cT = rand(.7, 1.2); } }
    else if (this.cst === 'down') { c.pose = 'kneel'; }
    if (act && this.atk <= 0) { this.atk = .4; me.swing = 0;
      if (this.cst === 'open') { this.chp--; this.cflash = .3; sfx.hit(); FX.shake = .35; sparks(c.x - 40, GROUND - 150, 18); c.x += 60; floatText([_t('Hai!'), _t('Take that!'), _t('Ha!')][this.chp % 3], c.x, GROUND - 260, '#fff3b0', 28); this.cst = 'recover'; this.cT = .7;
        if (this.chp <= 0) { this.cst = 'down'; this.banner(_t('Chanura is beaten!')); petals(640, 260, 70); this.finish(true, this.hearts >= 4 ? 3 : this.hearts >= 2 ? 2 : 1); } }
      else { sfx.tick(); floatText(_t('Blocked'), c.x - 30, GROUND - 220, '#ffd0a0', 20); } }
    this.atk = Math.max(0, this.atk - dt);
    me.x = this.kx; me.y = this.y; me.dir = 1;
    if (this.atk > 0) { me.pose = 'strike'; me.swing = clamp(me.swing + dt * 2.6, 0, 1); } else me.pose = this.y < GROUND - 2 ? 'jump' : ducking ? 'duck' : 'idle';
    c.dir = -1;
  }
  draw() {
    drawBG('mathura', 0, this.t);
    this.bal.draw(); this.mu.draw();
    if (this.ph !== 'chanura' && this.eAlpha > 0) { ctx.save(); ctx.globalAlpha = this.eAlpha; drawElephant(this.ex, GROUND + 4, .78, this.t, { dir: this.edir, run: this.est === 'charge' ? 1 : this.ph === 'between' || this.est === 'turn' ? .5 : 0, flash: this.eflash, dazed: this.est === 'dazed', raise: this.ph === 'between' ? -.8 : this.grab > 0 ? -.3 : 0, noTusk: false }); ctx.restore(); }
    if (this.ph === 'chanura' || this.ph === 'between' && this.cT < 1.2) { ctx.save(); if (this.ph === 'between') ctx.globalAlpha = clamp(1 - this.cT / 1.2, 0, 1); this.chan.draw({ flash: this.cflash }); ctx.restore(); }
    this.me.draw();
    if (this.ph === 'elephant' && this.est === 'charge') { const d = (this.front() - this.kx) * -this.edir; if (d > 40 && d < 190) T(_t('NOW!'), this.kx, GROUND - 230, 30, '#fff3b0', 'center', { w: 900, stroke: '#2a0806', sw: 6 }); }
    if (this.ph === 'elephant' && this.est === 'dazed' && !this.grab) T(_t('Grab the tusk!'), this.front(), GROUND - 290, 24, '#fff3b0', 'center', { w: 900, stroke: '#2a0806', sw: 6 });
    if (this.ph === 'chanura' && (this.cst === 'punch' || this.cst === 'sweep')) T(this.cst === 'punch' ? _t('▼ DUCK!') : _t('▲ JUMP!'), this.chan.x, GROUND - 300, 28, this.cst === 'punch' ? '#ffb0a0' : '#bfe6ff', 'center', { w: 900, stroke: '#2a0806', sw: 6 });
    if (this.ph === 'chanura' && this.cst === 'open') T(_t('STRIKE!'), this.chan.x, GROUND - 300, 28, '#fff3b0', 'center', { w: 900, stroke: '#2a0806', sw: 6 });
    this.drawHearts();
    if (this.ph === 'elephant') progressHUD(_t('Tame Kuvalayapida'), this.tusk / 3, '#c8c8d8');
    else progressHUD(_t('Chanura'), this.chp / 6, '#ff6a5a');
    if (this.ph === 'chanura') padDrawAll(ARENA_PAD);
    this.hint(this.ph === 'elephant' ? (TOUCH ? _t('Tap at NOW! to slip aside · tap again to grab the tusk') : _t('Space / click at NOW! to slip aside · then again to grab the tusk')) : _t('Chanura: ↓ duck the punch · ↑ jump the sweep · then click / Space to strike'));
    this.drawBanners();
  }
}
ENGINES.arena = ch => new Arena(ch);
