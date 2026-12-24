'use strict';
/* =========================================================
   games2.js - engines: drop, trace, brawl, flight,
   stealth, runner (+ Kabandha drawing)
   ========================================================= */

/* ======================================================
   DROP: Sita's trail of jewels
   ====================================================== */
class Drop extends Base {
  constructor(ch) {
    super(ch); this.speed = 240; this.cam = 0; this.left = 7; this.need = 5; this.got = 0; this.orn = []; this.sx = 360;
    this.st = []; for (let i = 0; i < 6; i++) this.st.push({ x: 1150 + i * 1100 + (i % 2 ? 120 : -80), done: 0, a: new Actor(i === 2 ? 'hanuman' : i === 4 ? 'sugriva' : 'vanara', 0, 0, { s: .62, pose: 'idle', dir: -1 }) });
    this.sita = new Actor(ch.hero, 0, 0, { s: .62, pose: 'kneel', dir: 1 }); this.sOut = {}; this.rav = new Actor('ravana', 0, 0, { s: .62, pose: 'hold', dir: 1 }); this.throwT = -1;
    this.endX = this.st[5].x + 700; this.banner(_t('Leave a trail for Rama!'));
  }
  hillY(x) { return 600 - 46 * Math.sin(x * .0042) - 22 * Math.sin(x * .011 + 1.3); }
  update(dt) {
    this.tickBase(dt); this.cam += this.speed * dt;
    const cy = 262 + Math.sin(this.t * 1.6) * 8; this.cy = cy;
    this.sita.x = this.sx - 44; this.sita.y = cy + 10; this.rav.x = this.sx + 40; this.rav.y = cy + 9; this.sita.update(dt); this.rav.update(dt);
    if (this.throwT >= 0) { this.throwT += dt; this.sita.pose = 'throw'; this.sita.swing = clamp(this.throwT / .45, 0, 1); if (this.throwT > .45) { this.throwT = -1; this.sita.pose = 'kneel'; } }
    const press = kp('Space', 'Enter', 'ArrowDown') || (IN.tap && !IN.tap.used && !pointerOnHUD() && (IN.tap.used = true));
    if (press && this.left > 0 && !this.res && this.cam + this.sx < this.endX - 200) {
      this.left--; this.throwT = 0; const h = this.sOut.hF || [this.sx - 30, cy - 60];
      this.orn.push({ x: this.cam + h[0], y: h[1], vx: this.speed, vy: -60, k: this.left % 4, rot: 0 }); sfx.chime();
    }
    for (const o of this.orn) {
      o.vy += 520 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.rot += dt * 5;
      for (const s of this.st) { if (s.done) continue; const top = this.hillY(s.x) - 100; if (Math.abs(o.x - s.x) < 62 && o.y > top && o.y < top + 90) { s.done = 1; o.dead = 1; this.got++; s.a.pose = 'victory'; sfx.good(); sparks(s.x - this.cam, top, 20); floatText(_t('Caught! ') + this.got + ' / ' + this.need, s.x - this.cam, top - 50, '#ffe27a', 24); } }
      if (!o.dead && o.y > this.hillY(o.x)) { o.dead = 1; floatText(_t('Lost in the forest'), o.x - this.cam, o.y - 30, '#ffb0a0', 18); sfx.tick(); }
    }
    this.orn = this.orn.filter(o => !o.dead);
    for (const s of this.st) { s.a.x = s.x - this.cam; s.a.y = this.hillY(s.x); s.a.update(dt); if (!s.done && s.x - this.cam < this.sx - 120 && !s.missed) { s.missed = 1; s.a.pose = 'grieve'; } }
    if (this.got >= this.need && !this.res) this.finish(true, this.left >= 2 ? 3 : this.left >= 1 ? 2 : 1);
    if (!this.res && this.orn.length === 0 && (this.left + this.got < this.need || this.st.every(s => s.done || s.missed) || this.left === 0)) {
      if (this.got < this.need && (this.left === 0 || this.st.filter(s => !s.done && !s.missed).length < this.need - this.got)) this.finish(false, 0, _t('Not enough jewels reached the vanaras. Drop them a little earlier!'));
    }
  }
  draw() {
    drawBG('sky', this.cam * .5, this.t);
    // far hills
    ctx.save(); ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W; x += 16) { const wx = x + this.cam * .4; ctx.lineTo(x, 470 - 50 * Math.sin(wx * .003) - 20 * Math.sin(wx * .009)); } ctx.lineTo(W, H); ctx.fillStyle = '#7aa08a'; ctx.fill(); ctx.restore();
    // near ground
    ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W; x += 12) ctx.lineTo(x, this.hillY(x + this.cam)); ctx.lineTo(W, H); ctx.fillStyle = lg(0, 520, 0, H, ['#6a9a3a', '#3a6a22', '#24420e']); ctx.fill();
    for (let k = Math.floor(this.cam / 150) - 1; k < (this.cam + W) / 150 + 1; k++) { const wx = k * 150 + (hash(k) % 60), x = wx - this.cam; if (this.st.some(s => Math.abs(s.x - wx) < 120)) continue; treeBlob(x, this.hillY(wx) + 4, 26 + hash(k * 7) % 14, '#2e5a24'); }
    for (const s of this.st) { const x = s.x - this.cam; if (x < -80 || x > W + 80) continue; s.a.draw(); if (!s.done && !s.missed) { const p = .5 + .5 * Math.sin(this.t * 5); ctx.save(); ctx.strokeStyle = `rgba(255,230,120,${.4 + p * .4})`; ctx.lineWidth = 3; circ(x, this.hillY(s.x) - 100, 34 + p * 4); ctx.stroke(); ctx.restore(); } }
    // tutorial hint on first station
    const s0 = this.st.find(s => !s.done && !s.missed);
    if (s0 && this.got < 2) { const fall = Math.sqrt(2 * Math.max(40, this.hillY(s0.x) - 100 - (this.cy - 60)) / 520), ahead = s0.x - this.cam - this.sx + 30; if (Math.abs(ahead - fall * this.speed) < 60) T(_t('DROP NOW!'), this.sx, 330, 30, '#ffe27a', 'center', { w: 800, stroke: '#2a0806', sw: 6 }); }
    // chariot
    ctx.save(); ctx.translate(this.sx, this.cy + 34); ctx.scale(.62, .62);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ell(0, 70, 200, 40); ctx.fillStyle = 'rgba(255,200,140,.18)'; ctx.fill(); ctx.restore();
    ctx.restore();
    this.sita.draw({ out: this.sOut }); this.rav.draw();
    ctx.save(); ctx.translate(this.sx, this.cy + 34); ctx.scale(.62, .62); drawChariot(0, 0, this.t); ctx.restore();
    for (const o of this.orn) ornament(o.x - this.cam, o.y, o.k, o.rot);
    hudPill(140, 92, _t('💎 Jewels left: ') + this.left, this.left <= 1 ? '#ff9a8a' : '#fff1d6', 220);
    progressHUD(_t('Vanaras reached ') + this.got + ' / ' + this.need, this.got / this.need, '#ffd23f');
    if (this.t < 6 && !this.res) T(TOUCH ? _t('TAP to drop a jewel. Jewels fall forward as you fly!') : _t('Click / SPACE to drop a jewel. Drop early: jewels fall as you fly!'), W / 2, H - 22, 18, '#fff1d6', 'center', { w: 700, stroke: '#2a0806', sw: 4 });
    this.drawBanners();
  }
}
function ornament(x, y, k, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; circ(0, 0, 20); ctx.fillStyle = 'rgba(255,230,140,.3)'; ctx.fill(); ctx.restore();
  if (k === 0) { circ(0, 0, 11); ctx.lineWidth = 4; ctx.strokeStyle = '#f7c948'; ctx.stroke(); jewel(0, -11, 3.5); }
  else if (k === 1) { ctx.beginPath(); ctx.arc(0, -4, 12, .2, Math.PI - .2); ctx.lineWidth = 3; ctx.strokeStyle = '#f7c948'; ctx.stroke(); jewel(0, 8, 4.5, '#1aa06a'); }
  else if (k === 2) { for (let i = 0; i < 6; i++) { circ(Math.cos(i) * 9, Math.sin(i) * 9, 3); ctx.fillStyle = '#fffaf0'; ctx.fill(); } jewel(0, 0, 4); }
  else { circ(0, 0, 8); ctx.fillStyle = goldFill(-8, 8); ctx.fill(); jewel(0, 0, 3, '#2a6ae0'); }
  ctx.restore();
}
ENGINES.drop = ch => new Drop(ch);

/* ======================================================
   TRACE: the protective line around the hut
   ====================================================== */
class Trace extends Base {
  constructor(ch) {
    super(ch); this.cx = 640; this.cy = 548; this.rx = 360; this.ry = 112; this.N = 64; this.pts = [];
    for (let i = 0; i <= this.N; i++) { const a = Math.PI / 2 + i / this.N * TAU; this.pts.push([this.cx + Math.cos(a) * this.rx, this.cy + Math.sin(a) * this.ry]); }
    this.idx = 0; this.pen = null; this.drawing = false; this.timeLeft = 40; this.hearts = this.maxHearts = 4;
    this.wisps = [0, 2.1, 4.2].map((a, k) => ({ a, k, sp: .32 + k * .05, pop: 0 }));
    this.lak = new Actor(ch.hero, this.pts[0][0] - 58, this.pts[0][1] - 6, { s: .84, pose: 'point' }); this.lak.weapon = 'bow';
    this.loseMsg = _t('The illusions broke your focus. Trace slowly and carefully!'); this.banner(_t('Draw the protective line!'));
  }
  nearestD(x, y) { let m = 1e9; for (const p of this.pts) m = Math.min(m, dist(x, y, p[0], p[1])); return m; }
  slip(msg) { this.drawing = false; this.kbPen = null; this.hurt(1, this.pen ? this.pen[0] : 640, this.pen ? this.pen[1] : 500); floatText(msg, this.pen ? this.pen[0] : 640, (this.pen ? this.pen[1] : 500) - 60, '#ff9a8a', 24); }
  update(dt) {
    this.tickBase(dt); this.lak.update(dt); if (this.res) return;
    this.timeLeft -= dt; if (this.timeLeft <= 0) { this.finish(false, 0, _t('Time ran out. Be quicker, Lakshmana!')); return; }
    const cur = this.pts[this.idx];
    const kx = (kd('ArrowRight', 'KeyD') ? 1 : 0) - (kd('ArrowLeft', 'KeyA') ? 1 : 0), ky = (kd('ArrowDown', 'KeyS') ? 1 : 0) - (kd('ArrowUp', 'KeyW') ? 1 : 0);
    let prev = this.pen ? this.pen.slice() : null;
    if (kx || ky) { if (!this.kbPen) this.kbPen = cur.slice(); this.kbPen[0] += kx * 260 * dt; this.kbPen[1] += ky * 200 * dt; this.pen = this.kbPen; this.drawing = true; }
    else if (IN.down && !pointerOnHUD()) {
      if (!this.drawing) { if (dist(IN.x, IN.y, cur[0], cur[1]) < 60) { this.drawing = true; sfx.chime(); } }
      this.pen = [IN.x, IN.y];
    } else { if (this.drawing && !this.kbPen) this.drawing = false; if (this.kbPen && !(kx || ky)) { this.drawing = false; this.kbPen = null; } if (!IN.down) this.pen = this.pen && this.drawing ? this.pen : null; }
    if (this.drawing && this.pen) {
      for (let j = this.idx + 1; j <= Math.min(this.N, this.idx + 4); j++) if (dist(this.pen[0], this.pen[1], this.pts[j][0], this.pts[j][1]) < 42) { this.idx = j; if (j % 4 === 0) { tone(440 + j * 9, .12, 'sine', .04); } sparks(this.pts[j][0], this.pts[j][1], 3, ['#fff3b0', '#ff9f1c']); }
      if (this.nearestD(this.pen[0], this.pen[1]) > 62) this.slip(_t('The line wavers!'));
      for (const w of this.wisps) { const p = this.wispPos(w); if (!w.pop && this.pen && dist(p[0], p[1], this.pen[0], this.pen[1]) < 34) { w.pop = 1.5; sfx.bad(); burst(p[0], p[1], 16, { k: 'puff', c: ['#9a5fe0', '#5a2a8a'], smin: 30, smax: 160, rmin: 4, rmax: 10 }); this.slip(_t('An illusion!')); } }
      if (this.idx >= this.N) { this.banner(_t('The line blazes with power!')); petals(640, 420, 40); sfx.conch(); this.finish(true, this.hearts >= 4 ? 3 : this.hearts >= 3 ? 2 : 1); }
    }
    for (const w of this.wisps) { w.a += w.sp * dt; if (w.pop) w.pop = Math.max(0, w.pop - dt); }
    // Lakshmana walks with the pen
    const tgt = this.pts[Math.min(this.N, this.idx + (this.drawing ? 1 : 0))], dx = tgt[0] - 58 * this.lak.dir - this.lak.x, dy = tgt[1] - 6 - this.lak.y, d = Math.hypot(dx, dy), sp = Math.min(d, 420 * dt);
    if (d > 2) { this.lak.x += dx / d * sp; this.lak.y += dy / d * sp; if (Math.abs(dx) > 6) this.lak.dir = Math.sign(dx); }
    this.lak.pose = d > 8 ? 'walk' : 'point'; this.lak.s = .62 + (this.lak.y - (this.cy - this.ry)) / (2 * this.ry) * .22;
    void prev;
  }
  wispPos(w) { const r = 1 + .32 * Math.sin(this.t * 1.4 + w.k * 2); return [this.cx + Math.cos(w.a) * this.rx * r, this.cy + Math.sin(w.a) * this.ry * r - 20]; }
  drawPath(back) {
    ctx.save(); ctx.lineCap = 'round';
    for (let i = 0; i < this.N; i++) {
      const a = this.pts[i], b = this.pts[i + 1], isBack = (a[1] + b[1]) / 2 < this.cy; if (isBack !== back) continue;
      if (i < this.idx) { ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,170,60,.55)'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.strokeStyle = '#fff3b0'; ctx.lineWidth = 4; ctx.stroke(); ctx.globalCompositeOperation = 'source-over'; }
      else { ctx.strokeStyle = i < this.idx + 6 ? `rgba(255,230,150,${.7 - (i - this.idx) * .08})` : 'rgba(255,230,180,.22)'; ctx.lineWidth = 3; ctx.setLineDash([4, 8]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.setLineDash([]); }
    }
    ctx.restore();
  }
  draw() {
    drawBG('dusk', 0, this.t);
    this.drawPath(true);
    const lakBehind = this.lak.y < this.cy - 10;
    if (lakBehind) this.lak.draw();
    hut(640, 566, 1.7);
    if (!lakBehind) this.lak.draw();
    this.drawPath(false);
    const cur = this.pts[Math.min(this.idx, this.N)]; if (!this.res) { const p = .5 + .5 * Math.sin(this.t * 6); ctx.save(); ctx.globalCompositeOperation = 'lighter'; circ(cur[0], cur[1], 16 + p * 8); ctx.fillStyle = `rgba(255,220,120,${.35 + p * .3})`; ctx.fill(); ctx.restore(); if (!this.drawing) T(TOUCH ? _t('Touch here & trace') : _t('Press here & trace'), cur[0], cur[1] + 36, 17, '#ffe9b8', 'center', { w: 800, stroke: '#2a0806', sw: 4 }); }
    for (const w of this.wisps) { if (w.pop) continue; const [x, y] = this.wispPos(w); ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { circ(x + Math.sin(this.t * 5 + i) * 6, y + Math.cos(this.t * 4 + i) * 6 - i * 5, 16 - i * 3); ctx.fillStyle = `rgba(170,90,255,${.3 - i * .05})`; ctx.fill(); } ctx.restore(); circ(x - 4, y - 4, 2.2); ctx.fillStyle = '#fff'; ctx.fill(); circ(x + 4, y - 4, 2.2); ctx.fill(); }
    if (this.drawing && this.pen) { sparks(this.pen[0], this.pen[1], 1, ['#fff3b0', '#ff9f1c']); }
    this.drawHearts(); progressHUD(_t('Protective line'), this.idx / this.N, '#ff9f1c');
    hudPill(110, 126, '⏱ ' + Math.ceil(this.timeLeft) + 's', this.timeLeft < 10 ? '#ff9a8a' : '#fff1d6', 120);
    if (this.t < 6 && !this.res) T(TOUCH ? _t('Keep your finger on the path. Avoid purple illusions.') : _t('Hold the mouse and follow the path (or use arrow keys). Avoid purple illusions.'), W / 2, H - 22, 17, '#fff1d6', 'center', { w: 700, stroke: '#2a0806', sw: 4 });
    this.drawBanners();
  }
}
ENGINES.trace = ch => new Trace(ch);

/* ======================================================
   BRAWL: Kabandha / Ashoka Vatika
   ====================================================== */
const BRAWL_PAD = [{ k: 'L', x: 90, y: 640, r: 46, label: '◀' }, { k: 'R', x: 200, y: 640, r: 46, label: '▶' }, { k: 'J', x: 1060, y: 650, r: 44, label: '⤒' }, { k: 'A', x: 1180, y: 610, r: 54, label: '⚔' }];
class Brawl extends Base {
  constructor(ch) {
    super(ch); this.mode = ch.cfg.mode; this.hearts = this.maxHearts = 6;
    this.p = { x: 300, y: GROUND, vy: 0, air: false, dir: 1, swing: -1, q: false, moving: false };
    this.me = new Actor(ch.hero, 300, GROUND, { s: 1.05, pose: 'hold' }); this.me.weapon = ch.hero === 'hanuman' ? 'gada' : 'sword';
    this.en = []; this.wave = 0; this.queue = []; this.spawnT = 1; this.bossOn = false; this.done = 0;
    if (this.mode === 'vatika') { this.waves = [3, 4, 5]; this.nextWave(); }
    if (this.mode === 'kabandha') {
      this.kx = 1030; this.atkT = 1.8; this.turn = 0; this.fallen = []; this.free = 0;
      this.arms = [0, 1].map(i => ({ i, hp: 7, st: 'idle', t: 0, sx: this.kx - (i ? 40 : 110), sy: GROUND - (i ? 330 : 300), hx: 0, hy: 0, tx: 0, ty: 0, low: true, cut: 0 }));
      this.arms.forEach(a => { a.hx = a.sx - 110; a.hy = a.sy + 140; });
      this.rama = new Actor('rama', 80, GROUND - 6, { s: .95, pose: 'bow' }); this.rama.weapon = 'bow'; this.rama.aim = .3; this.ramaT = 4; this.ramaArrows = [];
      this.banner(_t('Strike Kabandha\'s arms!'));
    }
    this.loseMsg = _t('You were overwhelmed. Rise again, warrior!');
  }
  nextWave() {
    if (this.wave < this.waves.length) { const n = this.waves[this.wave]; this.wave++; for (let i = 0; i < n; i++) this.queue.push({ side: i % 2 ? 1 : -1, id: pick(['rakshasa', 'rakshasa2', 'rakshasa3']) }); this.spawnT = .8; this.banner(_t('Wave ') + this.wave + _t(' of ') + this.waves.length, 'red'); }
    else if (!this.bossOn) { this.bossOn = true; this.queue.push({ side: 1, id: 'akshaya', boss: 1 }); this.spawnT = 1.2; this.banner(_t('Prince Akshaya Kumara!'), 'red', 2.6); sfx.roar(); }
  }
  spawn(q) {
    const x = q.side > 0 ? W + 60 : -60, a = new Actor(q.id, x, GROUND, { s: q.boss ? 1.12 : 1, pose: 'walk', dir: -q.side });
    this.en.push({ a, x, hp: q.boss ? 12 : 3, max: q.boss ? 12 : 3, st: 'walk', t: 0, sp: q.boss ? 175 : rand(110, 150), boss: q.boss, vx: 0, stun: 0, cd: rand(.3, .8), wind: q.boss ? .38 : .6, dashT: 3 });
  }
  hitPoint() { return [this.p.x + this.p.dir * 72, this.p.y - 100]; }
  doHit() {
    const [hx, hy] = this.hitPoint(); let any = false, dmg = 1;
    for (const e of this.en) {
      if (e.dead || Math.abs(e.x - hx) > 82 || Math.abs(GROUND - this.p.y) > 120) continue;
      e.hp -= dmg; e.hits = (e.hits || 0) + 1; if (!e.boss || e.hits % 3 === 0) { e.stun = e.boss ? .3 : .42; e.vx = this.p.dir * (e.boss ? 300 : 440); } e.a.flash = .25; if (e.stun > 0) e.st = 'walk'; any = true;
      sparks(e.x, GROUND - 120, 10); floatText(e.hp > 0 ? '-' + dmg : _t('Defeated!'), e.x, GROUND - 230, '#ffe27a', 22);
      if (e.hp <= 0) { e.dead = 0.001; e.a.pose = 'hurt'; sfx.thud(); if (e.boss) { this.banner(_t('Akshaya Kumara falls!')); } }
    }
    if (this.mode === 'kabandha') {
      for (const a of this.arms) {
        if (a.cut || !(a.st === 'rest' || a.st === 'retract' || a.st === 'lunge')) continue;
        const d = segDist(hx, hy, a.sx, a.sy, a.hx, a.hy), d2 = segDist(hx, GROUND - 40, a.sx, a.sy, a.hx, a.hy);
        if (Math.min(d, d2) < 70) { this.armHit(a, 1); any = true; }
      }
      if (!any && hx > this.kx - 170) { floatText(_t('Strike the arms!'), hx, hy - 40, '#ffd0a0', 20); }
    }
    if (any) { sfx.hit(); FX.shake = Math.max(FX.shake, .15); }
  }
  armHit(a, d) {
    a.hp -= d; sparks(a.hx, a.hy, 10, ['#ffffff', '#ffd23f']); floatText('-' + d, a.hx, a.hy - 30, '#ffe27a', 22);
    if (a.hp <= 0 && !a.cut) { a.cut = 1; this.fallen.push({ sx: a.hx + 120, sy: GROUND - 20, hx: a.hx, hy: GROUND - 10, t: 0 }); sfx.thud(); FX.shake = .5; sfx.roar(); this.banner(this.arms.every(x => x.cut) ? _t('Kabandha is defeated!') : _t('An arm is severed!')); }
  }
  update(dt) {
    this.tickBase(dt); const p = this.p, me = this.me;
    const pad = padRead(BRAWL_PAD);
    if (!this.res) {
      const L = kd('ArrowLeft', 'KeyA') || pad.held.has('L'), R = kd('ArrowRight', 'KeyD') || pad.held.has('R');
      const mv = (R ? 1 : 0) - (L ? 1 : 0); p.moving = !!mv && p.swing < 0;
      if (mv && p.swing < 0) p.dir = mv;
      p.x += mv * (p.swing >= 0 ? 120 : 310) * dt;
      p.x = clamp(p.x, 40, this.mode === 'kabandha' ? this.kx - 190 : W - 40);
      if ((kp('ArrowUp', 'KeyW', 'Space') || pad.tapped.has('J')) && !p.air) { p.vy = -800; p.air = true; sfx.whoosh(); }
      let atk = kp('KeyJ', 'KeyX', 'KeyK', 'Enter') || pad.tapped.has('A');
      if (!TOUCH && IN.tap && !IN.tap.used && !pointerOnHUD()) { IN.tap.used = true; atk = true; if (Math.abs(IN.tap.x - p.x) > 30) p.dir = Math.sign(IN.tap.x - p.x); }
      if (atk) { if (p.swing < 0) { p.swing = 0; sfx.whoosh(); } else if (p.swing > .45) p.q = true; }
    }
    if (p.swing >= 0) { const pr = p.swing; p.swing += dt / .42; if (pr < .45 && p.swing >= .45) this.doHit(); if (p.swing >= 1) { p.swing = -1; if (p.q) { p.q = false; p.swing = 0; sfx.whoosh(); } } }
    p.vy += 2100 * dt; p.y += p.vy * dt; if (p.y >= GROUND) { if (p.air) { burst(p.x, GROUND, 6, { k: 'puff', c: ['#b8a888'], smin: 20, smax: 80 }); } p.y = GROUND; p.vy = 0; p.air = false; }
    me.x = p.x; me.y = p.y; me.dir = p.dir;
    if (p.swing >= 0) { me.pose = 'strike'; me.swing = p.swing; } else if (p.air) me.pose = 'jump'; else if (p.moving) me.pose = 'run'; else me.pose = 'hold';
    me.update(dt);
    if (this.mode === 'vatika') this.uVatika(dt); else this.uKabandha(dt);
  }
  uVatika(dt) {
    const p = this.p;
    this.spawnT -= dt; if (this.queue.length && this.spawnT <= 0) { this.spawn(this.queue.shift()); this.spawnT = .9; }
    for (const e of this.en) {
      const a = e.a; a.update(dt);
      if (e.dead) { e.dead += dt; a.alpha = clamp(1 - e.dead / .9, 0, 1); e.x += e.vx * dt; e.vx *= 1 - Math.min(1, 5 * dt); a.x = e.x; continue; }
      if (e.stun > 0) { e.stun -= dt; e.x += e.vx * dt; e.vx *= 1 - Math.min(1, 6 * dt); a.pose = 'hurt'; a.x = e.x; continue; }
      const dx = p.x - e.x, adx = Math.abs(dx);
      if (e.st === 'walk') {
        a.dir = Math.sign(dx) || 1;
        if (e.boss) { e.dashT -= dt; if (e.dashT <= 0 && adx > 220) { e.st = 'dash'; e.t = 0; e.dashDir = a.dir; sfx.roar(); } }
        if (e.st === 'walk') { if (adx > 78) { e.x += a.dir * e.sp * dt; a.pose = 'walk'; } else { a.pose = 'hold'; e.cd -= dt; if (e.cd <= 0) { e.st = 'wind'; e.t = 0; } } }
      } else if (e.st === 'wind') { e.t += dt; a.pose = 'strike'; a.swing = e.t / e.wind * .35; if (e.t >= e.wind) { e.st = 'atk'; e.t = 0; e.hit = false; sfx.whoosh(); } }
      else if (e.st === 'atk') {
        e.t += dt; a.swing = .35 + e.t / .26 * .65;
        if (!e.hit && a.swing >= .5) { e.hit = true; if (adx < 108 && dx * a.dir > -20 && p.y > GROUND - 70) { if (this.hurt(1, p.x, p.y - 100)) { p.x += a.dir * 60; this.me.flash = .3; } } }
        if (e.t >= .26) { e.st = 'rest'; e.t = 0; }
      } else if (e.st === 'rest') { e.t += dt; a.pose = 'hold'; if (e.t > (e.boss ? .45 : .7)) { e.st = 'walk'; e.cd = e.boss ? rand(.1, .4) : rand(.4, 1.1); } }
      else if (e.st === 'dash') { e.t += dt; a.pose = 'run'; e.x += e.dashDir * 620 * dt; if (Math.abs(p.x - e.x) < 50 && p.y > GROUND - 70 && !e.dashHit) { e.dashHit = 1; if (this.hurt(1, p.x, p.y - 100)) p.x += e.dashDir * 80; } if (e.t > .55 || e.x < 40 || e.x > W - 40) { e.st = 'rest'; e.t = 0; e.dashT = rand(3, 4.5); e.dashHit = 0; } }
      e.x = clamp(e.x, -80, W + 80); a.x = e.x;
    }
    const live = this.en.filter(e => !e.dead);
    for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) { const d = live[j].x - live[i].x; if (Math.abs(d) < 56) { const push = (56 - Math.abs(d)) / 2 * (d >= 0 ? 1 : -1); live[i].x -= push; live[j].x += push; } }
    this.en = this.en.filter(e => !e.dead || e.dead < 1);
    if (!this.res && !this.queue.length && !this.en.some(e => !e.dead)) { if (this.bossOn) this.finish(true, this.hearts >= 5 ? 3 : this.hearts >= 3 ? 2 : 1); else this.nextWave(); }
  }
  uKabandha(dt) {
    const p = this.p; this.rama.update(dt);
    if (this.arms.every(a => a.cut)) { this.free += dt; if (this.free > 1.8 && !this.res) this.finish(true, this.hearts >= 5 ? 3 : this.hearts >= 3 ? 2 : 1); }
    this.atkT -= dt;
    const busy = this.arms.some(a => a.st === 'tele' || a.st === 'lunge');
    if (this.atkT <= 0 && !busy && !this.free) {
      const avail = this.arms.filter(a => !a.cut && a.st === 'idle');
      if (avail.length) { const a = avail.length > 1 ? avail[this.turn++ % 2] : avail[0]; a.st = 'tele'; a.t = 0; a.low = Math.random() < .55; a.tx = clamp(p.x + rand(-20, 20), 70, this.kx - 200); a.ty = a.low ? GROUND - 18 : GROUND - 120; sfx.roar(); }
      this.atkT = this.arms.filter(a => !a.cut).length > 1 ? rand(1.3, 1.9) : rand(.9, 1.3);
    }
    for (const a of this.arms) {
      if (a.cut) continue; a.t += dt; const rx = a.sx - 110 + Math.sin(this.t * 1.5 + a.i) * 14, ry = a.sy + 140 + Math.cos(this.t * 1.7 + a.i) * 10;
      if (a.st === 'idle') { a.hx += (rx - a.hx) * (1 - Math.exp(-dt * 5)); a.hy += (ry - a.hy) * (1 - Math.exp(-dt * 5)); }
      else if (a.st === 'tele') { const k = a.t / .85; a.hx = lerp(rx, rx + 60, k) + Math.sin(a.t * 40) * 3; a.hy = lerp(ry, ry - 80, k); if (a.t >= .85) { a.st = 'lunge'; a.t = 0; a.fx = a.hx; a.fy = a.hy; sfx.whoosh(); } }
      else if (a.st === 'lunge') {
        const k = ease.out(a.t / .26); a.hx = lerp(a.fx, a.tx, k); a.hy = lerp(a.fy, a.ty, k);
        if (a.t >= .26) { a.st = 'rest'; a.t = 0; FX.shake = .3; sfx.thud(); burst(a.tx, GROUND, 10, { k: 'puff', c: ['#7a6a4a', '#5a4a3a'], up: -100, smin: 40, smax: 180, rmin: 6, rmax: 12 });
          const near = Math.abs(p.x - a.tx) < 80; if (near && (!a.low || p.y > GROUND - 55)) { if (this.hurt(1, p.x, p.y - 100)) { p.x = clamp(p.x - 120, 40, 2000); floatText(a.low ? _t('Jump over the sweep!') : _t('Kabandha grabs you!'), p.x, p.y - 220, '#ffb0a0', 22); } } }
      }
      else if (a.st === 'rest') { if (a.t >= 1.5) { a.st = 'retract'; a.t = 0; } }
      else if (a.st === 'retract') { a.hx += (rx - a.hx) * (1 - Math.exp(-dt * 6)); a.hy += (ry - a.hy) * (1 - Math.exp(-dt * 6)); if (a.t > .5) a.st = 'idle'; }
    }
    // Rama helps with arrows
    this.ramaT -= dt; const tg = this.arms.find(a => !a.cut && a.st === 'rest');
    if (tg && this.ramaT <= 0) { this.ramaT = rand(4, 6); const ax = this.rama.x + 30, ay = this.rama.y - 170, d = dist(ax, ay, tg.hx, tg.hy); this.ramaArrows.push({ a: new Arrow(ax, ay, (tg.hx - ax) / d * 1300, (tg.hy - ay) / d * 1300, { g: 0, ally: 1 }), arm: tg, tl: d / 1300 }); this.rama.drawAmt = 1; this.rama.aim = Math.atan2(-(tg.hy - ay), tg.hx - ax); sfx.twang(); }
    else this.rama.drawAmt = Math.max(0, this.rama.drawAmt - dt * 2);
    for (const r of this.ramaArrows) { r.a.update(dt); r.tl -= dt; if (r.tl <= 0 && !r.done) { r.done = 1; r.a.alive = false; if (!r.arm.cut) this.armHit(r.arm, 1); } }
    this.ramaArrows = this.ramaArrows.filter(r => r.a.alive);
    this.fallen.forEach(f => f.t += dt);
  }
  draw() {
    drawBG(this.ch.bg, 0, this.t);
    if (this.mode === 'kabandha') {
      this.rama.draw();
      for (const f of this.fallen) { ctx.save(); ctx.globalAlpha = clamp(2.5 - f.t * .5, 0, 1); limb([[f.sx, f.sy], [f.hx, f.hy]], 34, 26, '#4a5a3a', '#1a2210'); ctx.restore(); }
      drawKabandha(this.kx, GROUND, 1, this.t, this.arms, { free: this.free });
      for (const a of this.arms) if (a.st === 'tele') { const p = .5 + .5 * Math.sin(this.t * 20); ctx.save(); ctx.globalAlpha = .5 + p * .4; ell(a.tx, GROUND + 8, 80, 16); ctx.strokeStyle = '#ff3d3d'; ctx.lineWidth = 4; ctx.stroke(); T(a.low ? _t('JUMP!') : _t('MOVE AWAY!'), a.tx, GROUND - (a.low ? 60 : 260), 26, '#ff8a7a', 'center', { w: 800, stroke: '#2a0806', sw: 5 }); ctx.restore(); }
        else if (a.st === 'rest' && !a.cut) T(_t('STRIKE!'), a.hx + 40, a.hy - 50, 22, '#ffe27a', 'center', { w: 800, stroke: '#2a0806', sw: 5 });
      this.ramaArrows.forEach(r => r.a.draw());
    }
    for (const e of this.en) { e.a.draw(); if (!e.dead && e.st === 'wind') T('!', e.x, GROUND - 250 * e.a.s, 34, '#ff4a3d', 'center', { w: 900, stroke: '#2a0806', sw: 5 }); if (!e.dead && (e.hp < e.max || e.boss)) bar(e.x - 34, GROUND - 255 * e.a.s, 68, 8, e.hp / e.max, e.boss ? '#ff8a1f' : '#ff4a3d'); }
    this.me.draw();
    if (this.p.swing >= .35 && this.p.swing < .6) { const [hx, hy] = this.hitPoint(); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,240,190,.6)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(this.p.x, this.p.y - 120, 95, this.p.dir > 0 ? -1.4 : Math.PI - .2, this.p.dir > 0 ? .2 : Math.PI + 1.4); ctx.stroke(); ctx.restore(); void hx; void hy; }
    this.drawHearts();
    if (this.mode === 'kabandha') { const hp = this.arms.reduce((s, a) => s + Math.max(0, a.hp), 0); progressHUD(_t('Kabandha\'s arms'), hp / 14, '#7ab04a'); }
    else { const boss = this.en.find(e => e.boss && !e.dead); if (boss) progressHUD(_t('Akshaya Kumara'), boss.hp / boss.max, '#ff8a1f'); else progressHUD(_t('Wave ') + this.wave + ' / ' + this.waves.length, (this.wave - 1 + (1 - (this.en.filter(e => !e.dead).length + this.queue.length) / this.waves[this.wave - 1])) / this.waves.length, '#ff4a3d'); }
    padDraw(BRAWL_PAD);
    if (this.t < 7 && !this.res && !TOUCH) T(_t('← → move · W / ↑ / Space jump · Click / J strike'), W / 2, H - 22, 18, '#fff1d6', 'center', { w: 700, stroke: '#2a0806', sw: 4 });
    this.drawBanners();
  }
}
function segDist(px, py, ax, ay, bx, by) { const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1, t = clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1); return dist(px, py, ax + dx * t, ay + dy * t); }
function drawKabandha(x, y, s, t, arms, o = {}) {
  ctx.save();
  if (o.free) { ctx.globalAlpha = clamp(1 - o.free * .45, 0, 1); }
  const skin = '#4a5a3a', ol = '#1a2210', by = y - 210 * s + Math.sin(t * 1.3) * 3;
  // legs
  limb([[x - 50 * s, by + 100 * s], [x - 60 * s, y - 50 * s], [x - 54 * s, y]], 44 * s, 38 * s, shade(skin, -.12), ol);
  limb([[x + 50 * s, by + 100 * s], [x + 62 * s, y - 50 * s], [x + 58 * s, y]], 44 * s, 38 * s, skin, ol);
  // back arm
  const drawArm = (a, far) => { if (a.cut) { limb([[a.sx, a.sy], [a.sx - 40, a.sy + 30]], 34 * s, 30 * s, far ? shade(skin, -.15) : skin, ol); circ(a.sx - 40, a.sy + 30, 14); ctx.fillStyle = '#8a1a10'; ctx.fill(); return; }
    const mx = (a.sx + a.hx) / 2, my = Math.min(a.sy, a.hy) - 60, glow = a.st === 'tele';
    const pts = []; for (let i = 0; i <= 8; i++) { const k = i / 8; pts.push([(1 - k) * (1 - k) * a.sx + 2 * (1 - k) * k * mx + k * k * a.hx, (1 - k) * (1 - k) * a.sy + 2 * (1 - k) * k * my + k * k * a.hy]); }
    if (glow) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(255,60,40,${.3 + .2 * Math.sin(t * 30)})`; ctx.lineWidth = 60 * s; ctx.lineCap = 'round'; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.restore(); }
    limb(pts, 36 * s, 24 * s, far ? shade(skin, -.15) : skin, ol);
    ctx.fillStyle = far ? shade(skin, -.15) : skin; for (let f = -2; f <= 2; f++) { ctx.save(); ctx.translate(a.hx, a.hy); ctx.rotate(f * .35 + Math.PI); ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(0, 34); ctx.lineTo(6, 0); ctx.fill(); ctx.restore(); } circ(a.hx, a.hy, 20 * s); ctx.fill(); ctx.strokeStyle = ol; ctx.lineWidth = 2; ctx.stroke(); };
  drawArm(arms[1], true);
  // body
  ell(x, by, 150 * s, 130 * s); ctx.fillStyle = rg(x - 40, by - 50, 20, 180 * s, [shade(skin, .2), skin, shade(skin, -.35)]); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = ol; ctx.stroke();
  ctx.strokeStyle = 'rgba(20,30,10,.35)'; ctx.lineWidth = 2; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(x, by - 40, 60 + i * 14, 2.2, 2.9); ctx.stroke(); }
  // single great eye on the chest
  ell(x - 30 * s, by - 60 * s, 34 * s, 22 * s); ctx.fillStyle = '#ffe9a0'; ctx.fill(); ctx.strokeStyle = ol; ctx.lineWidth = 3; ctx.stroke();
  const ex = clamp(Math.sin(t * .8) * 8, -10, 10); circ(x - 36 * s + ex, by - 60 * s, 12 * s); ctx.fillStyle = '#c01010'; ctx.fill(); circ(x - 36 * s + ex, by - 60 * s, 5 * s); ctx.fillStyle = '#100404'; ctx.fill();
  // mouth in the belly
  const mo = 18 + Math.sin(t * 2.2) * 8; ctx.beginPath(); ctx.ellipse(x - 20 * s, by + 50 * s, 70 * s, mo * s, 0, 0, TAU); ctx.fillStyle = '#3a0806'; ctx.fill(); ctx.strokeStyle = ol; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#f4ecd8'; for (let i = -3; i <= 3; i++) { poly([[x - 20 * s + i * 18 - 7, by + (50 - mo) * s], [x - 20 * s + i * 18, by + (50 - mo + 16) * s], [x - 20 * s + i * 18 + 7, by + (50 - mo) * s]]); ctx.fill(); poly([[x - 20 * s + i * 18 - 7, by + (50 + mo) * s], [x - 20 * s + i * 18, by + (50 + mo - 14) * s], [x - 20 * s + i * 18 + 7, by + (50 + mo) * s]]); ctx.fill(); }
  drawArm(arms[0], false);
  ctx.restore();
  if (o.free) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rg(x, y - 220, 10, 260, [`rgba(255,240,200,${Math.min(.8, o.free * .5)})`, 'rgba(255,200,120,0)']); ctx.fillRect(x - 300, y - 500, 600, 520); ctx.restore(); }
}
ENGINES.brawl = ch => new Brawl(ch);

/* ======================================================
   FLIGHT: the great leap / the Sanjeevani mountain
   ====================================================== */
const FLY_PAD = [{ k: 'S', x: 1160, y: 620, r: 58, label: _t('SHRINK') }];
class Flight extends Base {
  constructor(ch) {
    super(ch); this.mode = ch.cfg.mode; this.len = ch.cfg.len || 9000; this.dist = 0; this.speed = this.mode === 'leap' ? 430 : 380; this.px = 260; this.py = 330; this.sc = 1; this.hearts = this.maxHearts = 4; this.orbs = 0;
    this.me = new Actor(ch.hero, 0, 0, { s: .85, pose: this.mode === 'leap' ? 'fly' : 'carry' }); if (this.mode !== 'leap') this.me.weapon = null; this.out = {};
    this.obs = []; this.gen(); this.loseMsg = this.mode === 'leap' ? _t('The ocean defeated you this time. Fly again, son of the Wind!') : _t('The storm was too strong. Try again before the dawn!');
    this.banner(this.mode === 'leap' ? _t('Leap to Lanka!') : _t('Reach Lanka before sunrise!'));
  }
  gen() {
    const L = this.len, sp = [];
    if (this.mode === 'leap') { sp.push({ t: 'mainaka', x: L * .26 }); sp.push({ t: 'surasa', x: L * .5, gy: rand(260, 420) }); sp.push({ t: 'simhika', x: L * .72, x2: L * .72 + 1500 }); }
    let x = 1100; const types = this.mode === 'leap' ? ['cloud', 'wave', 'makara', 'cloud', 'wave'] : ['cloud', 'peak', 'peak', 'cloud', 'orb', 'orb'];
    while (x < L - 700) {
      if (!sp.some(s => x > s.x - 650 && x < (s.x2 || s.x) + 650)) { const t = pick(types); const o = { t, x, ph: rand(0, 6), y: rand(80, 210), h: rand(180, 300) }; if (t === 'orb') o.y = rand(140, 560); if (t === 'peak') o.h = rand(200, 360); this.obs.push(o); if (this.mode === 'sanjeevani' && Math.random() < .5) this.obs.push({ t: 'orb', x: x + 220, y: rand(150, 520), ph: 0 }); }
      x += rand(440, 620) - (x / L) * 90;
    }
    this.obs.push(...sp);
  }
  hitCircles() { const c = [[this.px + 36 * this.sc, this.py, 34 * this.sc]]; if (this.mode === 'sanjeevani' && this.out.hF) c.push([this.out.hF[0] + 4, this.out.hF[1] - 50, 48]); return c; }
  update(dt) {
    this.tickBase(dt); if (!this.res) this.dist += this.speed * dt;
    const pad = padRead(this.mode === 'leap' ? FLY_PAD : []);
    let ty = this.py; const maxV = this.mode === 'leap' ? 560 : 400;
    const ptrOK = performance.now() - IN.lastMove < 2500 && IN.x > 0 && !onPad(this.mode === 'leap' ? FLY_PAD : [], IN.x, IN.y) && (!TOUCH || IN.down);
    if (ptrOK) ty = IN.y; if (kd('ArrowUp', 'KeyW')) ty = this.py - 80; if (kd('ArrowDown', 'KeyS')) ty = this.py + 80;
    this.py += clamp(ty - this.py, -maxV * dt, maxV * dt);
    const shrink = this.mode === 'leap' && (kd('Space', 'ShiftLeft', 'ShiftRight') || pad.held.has('S') || (!TOUCH && IN.down && !pointerOnHUD()));
    this.sc += ((shrink ? .36 : 1) - this.sc) * (1 - Math.exp(-dt * 10));
    // Simhika's pull
    const wx = this.dist + this.px, sim = this.obs.find(o => o.t === 'simhika');
    this.pull = sim && wx > sim.x && wx < sim.x2 ? 1 : 0;
    if (this.pull) { this.py += 300 * dt; if (!this.simMsg) { this.simMsg = 1; this.banner(_t('Simhika pulls your shadow! Fly UP!'), 'red'); sfx.roar(); } if (this.py > 585) { if (this.hurt(1, this.px, this.py)) this.py = 470; } }
    if (sim && wx > sim.x2 && !this.simDone) { this.simDone = 1; this.banner(_t('Hanuman defeats Simhika!')); FX.flash = .4; FX.fcol = '#fff3b0'; sfx.thud(); }
    this.py = clamp(this.py, 70, 640);
    const sc_ = .85 * this.sc; this.me.s = sc_; this.me.x = this.px; this.me.y = this.py + 96 * sc_ * 1.08; this.me.update(dt);
    // obstacles
    const C = this.hitCircles(), T_ = this.t;
    for (const o of this.obs) {
      const sx = o.x - this.dist; if (sx < -400 || sx > W + 400) continue;
      const hitC = (cx, cy, r) => C.some(([x, y, rr_]) => dist(x, y, cx, cy) < r + rr_);
      let hit = false;
      if (o.t === 'cloud') { hit = C.some(([x, y, rr_]) => ((x - sx) / (120 + rr_)) ** 2 + ((y - o.y) / (46 + rr_)) ** 2 < 1); const ph = (T_ + o.ph) % 2.6; if (ph > 2.05 && ph < 2.4 && C.some(([x, y, rr_]) => Math.abs(x - sx) < 22 + rr_ && y > o.y + 30)) hit = true; }
      else if (o.t === 'wave') { const cy = 640 - (90 + 70 * Math.sin(T_ * 1.6 + o.ph)); hit = hitC(sx, cy + 70, 78); }
      else if (o.t === 'makara') { const p = ((T_ * .55 + o.ph) % 1.7) / 1.3; if (p < 1) { const mx = sx + (p - .5) * 300, my = 650 - Math.sin(p * Math.PI) * o.h; hit = hitC(mx, my, 36); } }
      else if (o.t === 'peak') { const w = o.h * 1.1; hit = C.some(([x, y, rr_]) => y + rr_ > H - o.h + Math.abs(x - sx) * (2 * o.h / w) && Math.abs(x - sx) < w / 2 + rr_); }
      else if (o.t === 'orb') { if (!o.got && hitC(sx, o.y, 22)) { o.got = 1; this.orbs++; sfx.chime(); sparks(sx, o.y, 14); floatText('राम', sx, o.y - 30, '#ffe27a', 26); } continue; }
      else if (o.t === 'mainaka') { if (!o.got && hitC(sx, 430, 110)) { o.got = 1; this.hearts = Math.min(this.maxHearts, this.hearts + 1); this.banner(_t('Mainaka mountain offers rest! +1 ❤')); sfx.good(); sparks(sx, 400, 30); } continue; }
      else if (o.t === 'surasa') {
        if (!o.warn && sx < W + 200) { o.warn = 1; this.banner(_t('Surasa blocks the way! HOLD to shrink!'), 'red', 2.6); sfx.roar(); }
        const inX = C.some(([x, y, rr_]) => Math.abs(x - sx) < 120 + rr_);
        if (inX) { const tiny = this.sc < .55, inGap = Math.abs(this.py - o.gy) < 52 - 34 * this.sc; if (!(tiny && inGap)) { hit = true; o.fail = 1; } }
        if (sx < this.px - 160 && !o.passed) { o.passed = 1; if (!o.fail) { this.banner(_t('Surasa is pleased and blesses you!')); petals(this.px, this.py, 30); sfx.good(); } }
      }
      if (hit && this.hurt(1, this.px, this.py)) this.me.flash = .3;
    }
    if (this.dist >= this.len && !this.res) { this.banner(this.mode === 'leap' ? _t('Lanka at last!') : _t('The Sanjeevani reaches Lanka!')); this.finish(true, this.hearts >= 4 ? 3 : this.hearts >= 2 ? 2 : 1); }
  }
  draw() {
    const leap = this.mode === 'leap', f = clamp(this.dist / this.len, 0, 1);
    drawBG(leap ? 'ocean' : 'himalaya', this.dist, this.t);
    if (!leap) { ctx.save(); ctx.fillStyle = lg(0, 200, 0, H, ['rgba(255,140,60,0)', `rgba(255,150,70,${f * .3})`]); ctx.fillRect(0, 0, W, H); ctx.restore(); if (f > .8) { circ(W - 160, H + 60 - (f - .8) * 600, 80); ctx.fillStyle = 'rgba(255,220,150,.8)'; ctx.fill(); } }
    // speed lines
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 2; for (let i = 0; i < 12; i++) { const y = (i * 61 + 40) % 600 + 50, x = W - ((this.t * 900 + i * 173) % (W + 300)); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 80, y); ctx.stroke(); } ctx.restore();
    const T_ = this.t;
    for (const o of this.obs) {
      const sx = o.x - this.dist; if (sx < -500 || sx > W + 500) continue;
      if (o.t === 'cloud') { stormCloud(sx, o.y, 1.1, T_); const ph = (T_ + o.ph) % 2.6; if (ph > 1.5 && ph < 2.05 && Math.floor(T_ * 16) % 2) { ctx.save(); ctx.setLineDash([6, 10]); ctx.strokeStyle = 'rgba(255,240,200,.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sx, o.y + 40); ctx.lineTo(sx, H); ctx.stroke(); ctx.restore(); } if (ph > 2.05 && ph < 2.4) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = '#e8e8ff'; ctx.lineWidth = 7; ctx.beginPath(); let y = o.y + 30, x = sx; ctx.moveTo(x, y); while (y < H) { y += 40; x = sx + rand(-16, 16); ctx.lineTo(x, y); } ctx.stroke(); ctx.lineWidth = 22; ctx.strokeStyle = 'rgba(160,170,255,.25)'; ctx.stroke(); ctx.restore(); } }
      else if (o.t === 'wave') { const cy = 640 - (90 + 70 * Math.sin(T_ * 1.6 + o.ph)); ctx.beginPath(); ctx.moveTo(sx - 160, H); ctx.quadraticCurveTo(sx - 120, cy + 40, sx - 20, cy); ctx.quadraticCurveTo(sx + 60, cy - 30, sx + 70, cy + 20); ctx.quadraticCurveTo(sx + 30, cy + 10, sx + 30, cy + 40); ctx.quadraticCurveTo(sx + 100, cy + 80, sx + 170, H); ctx.closePath(); ctx.fillStyle = lg(0, cy, 0, H, ['#bfe6ff', '#2a8ad8', '#0a3a6a']); ctx.fill(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke(); }
      else if (o.t === 'makara') { const p = ((T_ * .55 + o.ph) % 1.7) / 1.3; if (p < 1) { const mx = sx + (p - .5) * 300, my = 650 - Math.sin(p * Math.PI) * o.h, ang = Math.atan2(-Math.cos(p * Math.PI) * o.h * Math.PI, 300); makara(mx, my, -ang, T_); } }
      else if (o.t === 'peak') { const w = o.h * 1.1; ctx.beginPath(); ctx.moveTo(sx - w / 2, H); ctx.lineTo(sx - w * .12, H - o.h * .8); ctx.lineTo(sx, H - o.h); ctx.lineTo(sx + w * .15, H - o.h * .78); ctx.lineTo(sx + w / 2, H); ctx.closePath(); ctx.fillStyle = lg(0, H - o.h, 0, H, ['#f4f8ff', '#8a9ac0', '#2a3450']); ctx.fill(); ctx.strokeStyle = '#1a2030'; ctx.lineWidth = 2; ctx.stroke(); }
      else if (o.t === 'orb' && !o.got) { const y = o.y + Math.sin(T_ * 3 + o.x) * 6; ctx.save(); ctx.globalCompositeOperation = 'lighter'; circ(sx, y, 26); ctx.fillStyle = 'rgba(255,210,90,.35)'; ctx.fill(); ctx.restore(); circ(sx, y, 16); ctx.fillStyle = rg(sx - 4, y - 4, 2, 18, ['#fff8d0', '#ffcf3a', '#c8890e']); ctx.fill(); T('राम', sx, y + 1, 13, '#7a2a04', 'center', { w: 800, sh: false }); }
      else if (o.t === 'mainaka') { ctx.save(); ctx.translate(sx, 470); ctx.beginPath(); ctx.moveTo(-200, 40); ctx.lineTo(-60, -60); ctx.lineTo(0, -120); ctx.lineTo(70, -50); ctx.lineTo(210, 40); ctx.closePath(); ctx.fillStyle = lg(0, -120, 0, 40, ['#fff3b0', '#e8a020', '#7a4a04']); ctx.fill(); ctx.strokeStyle = '#5a3a04'; ctx.lineWidth = 2; ctx.stroke(); if (!o.got) { ctx.globalCompositeOperation = 'lighter'; circ(0, -100, 30 + Math.sin(T_ * 4) * 6); ctx.fillStyle = 'rgba(255,230,140,.4)'; ctx.fill(); } ctx.restore(); }
      else if (o.t === 'surasa') surasa(sx, o.gy, T_);
      else if (o.t === 'simhika') { const x1 = o.x - this.dist, x2 = o.x2 - this.dist; if (x2 > -100 && x1 < W + 100) { ctx.save(); ctx.fillStyle = lg(0, 520, 0, H, ['rgba(20,0,20,0)', 'rgba(20,0,30,.75)']); ctx.fillRect(Math.max(0, x1), 520, Math.min(W, x2) - Math.max(0, x1), 200); if (this.pull) { const hx = this.px + 30, hy = 610 + Math.sin(T_ * 3) * 10; ctx.fillStyle = '#1a0a1e'; ctx.beginPath(); ctx.ellipse(hx, hy + 60, 160, 90, 0, Math.PI, TAU); ctx.fill(); ctx.fillStyle = '#ffec3a'; circ(hx - 60, hy + 20, 8); ctx.fill(); circ(hx + 60, hy + 20, 8); ctx.fill(); ctx.fillStyle = '#f4ecd8'; for (let i = -4; i <= 4; i++) { poly([[hx + i * 26 - 9, hy + 56], [hx + i * 26, hy + 30], [hx + i * 26 + 9, hy + 56]]); ctx.fill(); } ctx.strokeStyle = 'rgba(120,40,160,.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(this.px, this.py + 40); ctx.lineTo(hx, hy + 20); ctx.stroke(); } ctx.restore(); } }
    }
    // goal
    const gx = this.len - this.dist + this.px + 200; if (gx < W + 400) { ctx.save(); ctx.translate(gx + 200, leap ? 520 : 600); if (leap) lankaIsle(this.t); else { ctx.scale(.8, .8); lankaIsle(this.t); } ctx.restore(); }
    this.me.draw({ out: this.out, glow: this.sc < .6 ? '#ffd23f' : null });
    if (!leap && this.out.hF) drawMountain(this.out.hF[0] + 4, this.out.hF[1] - 6, .78, this.t);
    this.drawHearts(); progressHUD(leap ? _t('Distance to Lanka') : _t('Night is passing...'), f, leap ? '#7ac8ff' : '#ffb060');
    if (!leap) hudPill(W / 2, 92, _t('✨ राम orbs: ') + this.orbs);
    padDraw(leap ? FLY_PAD : []);
    if (this.t < 7 && !this.res) T(TOUCH ? (leap ? _t('Drag to fly up & down · hold SHRINK to become tiny') : _t('Drag to fly up & down')) : (leap ? _t('Move the mouse (or ↑ ↓) · hold mouse / SPACE to shrink') : _t('Move the mouse (or ↑ ↓) to fly')), W / 2, H - 22, 18, '#fff1d6', 'center', { w: 700, stroke: '#2a0806', sw: 4 });
    this.drawBanners();
  }
}
function makara(x, y, a, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.beginPath(); ctx.moveTo(-70, 0); ctx.quadraticCurveTo(-30, -26, 30, -18); ctx.quadraticCurveTo(70, -10, 78, 4); ctx.quadraticCurveTo(40, 22, -20, 18); ctx.quadraticCurveTo(-50, 14, -70, 0); ctx.closePath();
  ctx.fillStyle = lg(0, -26, 0, 22, ['#5ad8b0', '#1a8a6a', '#0a4a3a']); ctx.fill(); ctx.strokeStyle = '#052a20'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#1a8a6a'; poly([[-70, 0], [-96, -20 + Math.sin(t * 10) * 6], [-92, 16]]); ctx.fill(); poly([[0, -20], [14, -40], [24, -18]]); ctx.fill();
  circ(52, -6, 4); ctx.fillStyle = '#ffec3a'; ctx.fill(); ctx.fillStyle = '#f4ecd8'; for (let i = 0; i < 4; i++) { poly([[58 + i * 5, 6], [60 + i * 5, 12], [62 + i * 5, 6]]); ctx.fill(); }
  ctx.restore();
}
function surasa(x, gy, t) {
  ctx.save();
  // coiled body behind
  ctx.lineCap = 'round'; ctx.strokeStyle = '#1a6a3a'; ctx.lineWidth = 90; ctx.beginPath(); ctx.moveTo(x + 120, gy); ctx.bezierCurveTo(x + 300, gy - 50, x + 380, H, x + 520, H + 80); ctx.stroke(); ctx.strokeStyle = '#2a9a5a'; ctx.lineWidth = 70; ctx.stroke();
  const jaw = (up) => { const sgn = up ? -1 : 1, edge = gy + sgn * 52; const far = up ? -20 : H + 20; ctx.beginPath(); ctx.moveTo(x - 140, edge); ctx.quadraticCurveTo(x, edge + sgn * 20, x + 150, edge + sgn * 10); ctx.bezierCurveTo(x + 250, edge + sgn * 30, x + 270, edge + sgn * 170, x + 200, edge + sgn * 260); ctx.quadraticCurveTo(x + 170, edge + sgn * 300, x + 150, far); ctx.lineTo(x - 60, far); ctx.quadraticCurveTo(x - 200, edge + sgn * 120, x - 140, edge); ctx.closePath(); ctx.fillStyle = lg(0, up ? 0 : edge, 0, up ? edge : H, up ? ['#0a4a2a', '#2aaa5a'] : ['#2aaa5a', '#0a4a2a']); ctx.fill(); ctx.strokeStyle = '#052a14'; ctx.lineWidth = 3; ctx.stroke(); ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(5,42,20,.35)'; ctx.lineWidth = 2; for (let r = 0; r < 9; r++) for (let c = 0; c < 12; c++) { ctx.beginPath(); ctx.arc(x - 150 + c * 40 + (r % 2) * 20, edge + sgn * (40 + r * 34), 20, up ? Math.PI * .1 : Math.PI * 1.1, up ? Math.PI * .9 : Math.PI * 1.9); ctx.stroke(); } ctx.restore(); ctx.fillStyle = '#f4ecd8'; for (let i = 0; i < 9; i++) { const tx = x - 120 + i * 30; poly([[tx - 9, edge + sgn * 6], [tx, edge - sgn * 22], [tx + 9, edge + sgn * 6]]); ctx.fill(); } };
  rr(x - 130, gy - 60, 330, 120, [0, 60, 60, 0]); ctx.fillStyle = lg(x - 130, 0, x + 200, 0, ['#5a0e0a', '#2a0404', '#120202']); ctx.fill();
  jaw(true); jaw(false);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ell(x, gy, 120, 40); ctx.fillStyle = `rgba(255,220,120,${.15 + .1 * Math.sin(t * 5)})`; ctx.fill(); ctx.restore();
  circ(x + 60, gy - 150, 18); ctx.fillStyle = '#ffec3a'; ctx.fill(); ell(x + 60, gy - 150, 5, 14); ctx.fillStyle = '#100404'; ctx.fill();
  crownAt(x + 40, gy - 230, 1.6);
  ctx.restore();
}
function crownAt(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); crown('small'); ctx.restore(); }
ENGINES.flight = ch => new Flight(ch);

/* ======================================================
   STEALTH: searching Lanka by night
   ====================================================== */
const STEALTH_PAD = [{ k: 'L', x: 90, y: 640, r: 46, label: '◀' }, { k: 'R', x: 200, y: 640, r: 46, label: '▶' }];
class Stealth extends Base {
  constructor(ch) {
    super(ch); this.LEN = 4600; this.hx = 120; this.cam = 0; this.det = 0; this.hearts = this.maxHearts = 3; this.check = 120; this.caught = 0;
    this.me = new Actor(ch.hero, 120, GROUND, { s: .55, pose: 'idle' }); this.me.weapon = null;
    this.covers = [460, 860, 1300, 1720, 2150, 2560, 2980, 3420, 3860, 4240].map((x, i) => ({ x, w: i % 3 === 1 ? 130 : 96, kind: i % 3 === 1 ? 'urn' : 'pillar' }));
    const G = (x, dir, o = {}) => Object.assign({ x, dir, t: 0, turnT: rand(2.4, 3.4), warn: 0, len: 340, patrol: null, a: new Actor('guard', x, GROUND, { s: .95, pose: 'idle', dir }) }, o);
    this.guards = [G(1050, -1), G(1560, -1, { patrol: [1420, 1980] }), G(2350, -1), G(2780, 1, { patrol: [2640, 3220] }), G(3640, -1), G(4060, -1, { len: 300 })];
    this.loseMsg = _t('Too many guards spotted you. Move only when the lanterns look away!'); this.banner(_t('Find Sita, unseen.'));
  }
  hidden() { return this.covers.some(c => Math.abs(this.hx - c.x) < c.w / 2 - 6); }
  inCone(g, x) { const dx = (x - g.x) * g.dir; if (dx < -14) return false; if (dx < 46) return true; if (dx > g.len) return false; const ey = GROUND - 140, ang = Math.atan2(GROUND - 26 - ey, dx); return ang > .04 && ang < 1.2; }
  update(dt) {
    this.tickBase(dt); const me = this.me;
    const pad = padRead(STEALTH_PAD);
    let mv = (kd('ArrowRight', 'KeyD') || pad.held.has('R') ? 1 : 0) - (kd('ArrowLeft', 'KeyA') || pad.held.has('L') ? 1 : 0);
    if (!mv && IN.down && !pointerOnHUD() && !onPad(STEALTH_PAD, IN.x, IN.y)) { const wx = IN.x + this.cam; if (Math.abs(wx - this.hx) > 14) mv = Math.sign(wx - this.hx); }
    if (this.res) mv = 0;
    if (this.respawn > 0) { this.respawn -= dt; mv = 0; }
    this.hx = clamp(this.hx + mv * 250 * dt, 60, this.LEN); if (mv) me.dir = mv;
    me.pose = mv ? 'walk' : 'idle'; me.speed = mv ? 1.25 : 1; me.x = this.hx; me.update(dt);
    this.cam += (clamp(this.hx - 460, 0, this.LEN - W + 200) - this.cam) * (1 - Math.exp(-dt * 5));
    for (const c of this.covers) if (this.hx > c.x && c.x > this.check) this.check = c.x;
    // guards
    let seen = false;
    for (const g of this.guards) {
      g.a.update(dt);
      if (g.patrol) { g.x += g.dir * 70 * dt; g.a.pose = 'walk'; if (g.x < g.patrol[0]) { g.x = g.patrol[0]; g.dir = 1; } if (g.x > g.patrol[1]) { g.x = g.patrol[1]; g.dir = -1; } }
      else { g.turnT -= dt; g.warn = g.turnT < .75; g.a.pose = 'hold'; if (g.turnT <= 0) { g.dir = -g.dir; g.turnT = rand(2.2, 3.6); } }
      g.a.x = g.x; g.a.dir = g.dir;
      g.sees = this.inCone(g, this.hx) && !this.hidden() && !this.res && !(this.respawn > 0);
      if (g.sees) seen = true;
    }
    this.det = seen ? this.det + dt * 1.7 : Math.max(0, this.det - dt * .7);
    if (this.det >= 1 && !this.res) { this.det = 0; sfx.bell(); this.banner(_t('Spotted! Back to the shadows...'), 'red'); this.caught++; if (this.hurt(1, this.hx - this.cam, GROUND - 40)) { this.hx = this.check - 70 > 60 ? this.check - 70 : 120; this.respawn = .8; } }
    if (this.hx >= this.LEN - 60 && !this.res) { this.banner(_t('Ashoka Vatika!')); this.finish(true, this.hearts >= 3 ? 3 : this.hearts >= 2 ? 2 : 1); }
  }
  draw() {
    drawBG('lanka', this.cam * .6, this.t);
    ctx.save(); ctx.translate(-this.cam, 0);
    // street facades
    for (let k = Math.floor(this.cam / 320) - 1; k <= (this.cam + W) / 320 + 1; k++) { const x = k * 320; if (x > this.LEN + 300) continue; facade(x, k); }
    // ground
    ctx.fillStyle = lg(0, GROUND, 0, H, ['#3a2a2a', '#1a1010']); ctx.fillRect(this.cam - 10, GROUND, W + 20, H - GROUND);
    ctx.strokeStyle = 'rgba(255,220,150,.08)'; for (let k = Math.floor(this.cam / 60); k <= (this.cam + W) / 60; k++) { ctx.beginPath(); ctx.moveTo(k * 60, GROUND); ctx.lineTo(k * 60 - 30, H); ctx.stroke(); }
    // Ashoka grove at the end
    ctx.save(); ctx.translate(this.LEN, 0); for (let i = 0; i < 4; i++) treeBlob(40 + i * 90, GROUND, 70, '#123a1a'); for (let i = 0; i < 40; i++) { circ(20 + (i * 37) % 340, GROUND - 60 - (i * 53) % 120, 3); ctx.fillStyle = '#ff4a3a'; ctx.fill(); } T(_t('Ashoka Vatika'), 160, GROUND - 210, 24, '#ffe27a', 'center', { w: 800, f: FH, stroke: '#1a0806', sw: 5 }); ctx.restore();
    // cones
    for (const g of this.guards) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const ex = g.x + g.dir * 14, ey = GROUND - 140; ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex + g.dir * g.len * Math.cos(.04), ey + g.len * Math.sin(.04)); ctx.lineTo(ex + g.dir * Math.min(g.len, 140 / Math.tan(1.2) + 30), GROUND); ctx.lineTo(ex + g.dir * Math.min(g.len, 140 / Math.tan(.04)), GROUND); ctx.closePath(); ctx.fillStyle = lg(ex, 0, ex + g.dir * g.len, 0, [g.sees ? 'rgba(255,80,50,.45)' : 'rgba(255,220,120,.32)', 'rgba(255,200,80,0)']); ctx.fill(); circ(ex + g.dir * 10, ey + 20, 10); ctx.fillStyle = 'rgba(255,220,120,.8)'; ctx.fill(); ctx.restore(); }
    for (const g of this.guards) { g.a.draw(); if (g.warn && !g.patrol) T('?', g.x, GROUND - 175, 30, '#ffe27a', 'center', { w: 900, stroke: '#1a0806', sw: 5 }); }
    this.me.alpha = this.hidden() ? .55 : 1; this.me.draw();
    for (const c of this.covers) cover(c, this.t);
    if (this.det > 0) { const x = this.hx, y = GROUND - 110; ctx.beginPath(); ctx.ellipse(x, y, 20, 12, 0, 0, TAU); ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fill(); ctx.save(); ctx.beginPath(); ctx.ellipse(x, y, 20, 12, 0, 0, TAU); ctx.clip(); ctx.fillStyle = '#ff4a3d'; ctx.fillRect(x - 20, y + 12 - 24 * this.det, 40, 24 * this.det); ctx.restore(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y, 20, 12, 0, 0, TAU); ctx.stroke(); circ(x, y, 4); ctx.fillStyle = '#fff'; ctx.fill(); }
    ctx.restore();
    this.drawHearts(); progressHUD(_t('Search Lanka'), this.hx / this.LEN, '#9a8aff');
    if (this.hidden()) hudPill(W / 2, 92, _t('🌑 Hidden in the shadows'), '#bfe0ff');
    padDraw(STEALTH_PAD);
    if (this.t < 7 && !this.res) T(TOUCH ? _t('Hold ◀ ▶ to sneak. Hide behind pillars and urns!') : _t('← → (or hold the mouse) to sneak. Stop behind pillars & urns when lanterns face you!'), W / 2, H - 22, 17, '#fff1d6', 'center', { w: 700, stroke: '#2a0806', sw: 4 });
    this.drawBanners();
  }
}
function facade(x, k) {
  const R = seeded(k * 13 + 7), h = 260 + R() * 80;
  ctx.fillStyle = lg(0, GROUND - h, 0, GROUND, ['#5a3a2a', '#3a2418']); ctx.fillRect(x, GROUND - h, 322, h);
  ctx.fillStyle = '#2a1810'; ctx.fillRect(x, GROUND - h - 14, 322, 14); for (let i = 0; i < 10; i++) ctx.fillRect(x + i * 33, GROUND - h - 26, 18, 12);
  for (let i = 0; i < 3; i++) { const ax = x + 50 + i * 100; ctx.beginPath(); ctx.moveTo(ax - 30, GROUND); ctx.lineTo(ax - 30, GROUND - 120); ctx.quadraticCurveTo(ax, GROUND - 170, ax + 30, GROUND - 120); ctx.lineTo(ax + 30, GROUND); ctx.closePath(); ctx.fillStyle = '#140a08'; ctx.fill(); ctx.strokeStyle = '#a8782a'; ctx.lineWidth = 2; ctx.stroke(); if (R() < .5) { rr(ax - 12, GROUND - h + 40, 24, 34, [12, 12, 0, 0]); ctx.fillStyle = 'rgba(255,200,100,.8)'; ctx.fill(); } }
}
function cover(c, t) {
  if (c.kind === 'pillar') { const x = c.x - c.w / 2; ctx.fillStyle = lg(x, 0, x + c.w, 0, ['#2a1a14', '#6a4a30', '#3a2418']); ctx.fillRect(x + 10, GROUND - 300, c.w - 20, 300); ctx.fillStyle = '#7a5a2a'; ctx.fillRect(x, GROUND - 316, c.w, 18); ctx.fillRect(x, GROUND - 18, c.w, 18); ctx.strokeStyle = 'rgba(0,0,0,.3)'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x + 20 + i * (c.w - 40) / 3, GROUND - 298); ctx.lineTo(x + 20 + i * (c.w - 40) / 3, GROUND - 18); ctx.stroke(); } }
  else { for (let i = 0; i < 2; i++) { const ux = c.x - 30 + i * 60, uy = GROUND; ctx.beginPath(); ctx.moveTo(ux - 18, uy); ctx.quadraticCurveTo(ux - 42, uy - 50, ux - 16, uy - 92); ctx.lineTo(ux + 16, uy - 92); ctx.quadraticCurveTo(ux + 42, uy - 50, ux + 18, uy); ctx.closePath(); ctx.fillStyle = lg(ux - 40, 0, ux + 40, 0, ['#3a1a0a', '#9a5a2a', '#4a240e']); ctx.fill(); ctx.strokeStyle = '#1a0804'; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = '#c8890e'; ctx.fillRect(ux - 20, uy - 98, 40, 8); } }
}
ENGINES.stealth = ch => new Stealth(ch);

/* ======================================================
   RUNNER: Lanka Dahan
   ====================================================== */
const RUN_PAD = [{ k: 'J', x: 1160, y: 620, r: 60, label: _t('JUMP') }];
class Runner extends Base {
  constructor(ch) {
    super(ch); this.len = ch.cfg.len || 7000; this.hearts = this.maxHearts = 3;
    this.p = { x: 200, y: 520, vy: 0, air: false, dbl: true };
    this.me = new Actor(ch.hero, 200, 520, { s: .8, pose: 'run' }); this.me.weapon = null; this.out = {};
    this.roofs = [{ x: -300, w: 1000, y: 520, fire: 0 }]; let x = 700, y = 520;
    while (x < this.len) { const gap = rand(110, 200) * (1 + x / this.len * .35); x += gap; const hasG = x > 1200 && Math.random() < .5; const w = hasG ? rand(640, 760) : rand(280, 560); y = clamp(y + rand(-80, 70), 400, 570); const r = { x, w, y, fire: 0 }; if (hasG) r.guard = { x: x + rand(400, w - 250), a: new Actor('guard', 0, y, { s: .85, dir: -1, pose: 'hold' }), down: 0 }; this.roofs.push(r); x += w; }
    this.loseMsg = _t('You fell too many times. Run again, son of Vayu!'); this.banner(_t('Set Lanka ablaze!'));
  }
  roofAt(x) { return this.roofs.find(r => x >= r.x && x <= r.x + r.w); }
  update(dt) {
    this.tickBase(dt); const p = this.p, me = this.me; const pad = padRead(RUN_PAD);
    const speed = 400 + (p.x / this.len) * 140;
    if (!this.res) p.x += speed * dt;
    const jump = kp('Space', 'ArrowUp', 'KeyW') || pad.tapped.has('J') || (!TOUCH && IN.tap && !IN.tap.used && !pointerOnHUD() && (IN.tap.used = true)) || (TOUCH && IN.tap && !IN.tap.used && !pointerOnHUD() && (IN.tap.used = true));
    if (jump && !this.res) { if (!p.air) { p.vy = -830; p.air = true; p.dbl = true; sfx.whoosh(); } else if (p.dbl) { p.dbl = false; p.vy = -700; sfx.whoosh(); burst(p.x - this.cam, p.y - 60, 8, { k: 'ember', c: ['#ff9f1c', '#ffd23f'], add: true, smin: 40, smax: 160 }); } }
    const prevY = p.y; p.vy += 2100 * dt; p.y += p.vy * dt;
    const r = this.roofAt(p.x);
    if (r && prevY <= r.y + 2 && p.y >= r.y && p.vy >= 0) { if (p.air) burst(p.x - this.cam, r.y, 6, { k: 'puff', c: ['#8a6a4a'], smin: 20, smax: 80 }); p.y = r.y; p.vy = 0; p.air = false; p.dbl = true; }
    else if (r && prevY > r.y + 2 && p.y - r.y < 46 && p.x - r.x < 30) { p.y = r.y; p.vy = 0; p.air = false; p.dbl = true; }
    else if (r && p.y > r.y + 2 && p.x - r.x < 30) { p.x = r.x - 1; p.air = true; }
    else if (!r || p.y < r.y - 2) p.air = true;
    if (r && !p.air) { const f = clamp((p.x - r.x) / r.w + .08, 0, 1); if (f > r.fire) { if (r.fire === 0) sfx.fire(); r.fire = f; } }
    if (p.y > H + 80 && !this.res) { this.inv = 0; this.hurt(1, p.x - this.cam, H - 40); if (this.hearts > 0) { const nx = this.roofs.find(rr_ => rr_.x > p.x - 50); if (nx) { p.x = nx.x + 40; p.y = nx.y - 160; p.vy = 0; p.air = true; p.dbl = true; } } else p.y = H + 80; }
    // guards
    for (const rf of this.roofs) { const g = rf.guard; if (!g) continue; g.a.update(dt); if (g.down) { g.down += dt; continue; } if (Math.abs(p.x - g.x) < 30 && p.y > rf.y - 96) { if (p.vy > 0 && p.y < rf.y - 46) { g.down = .001; p.vy = -600; sfx.thud(); floatText(_t('Whoosh!'), g.x - this.cam, rf.y - 160, '#ffe27a', 22); } else if (this.hurt(1, p.x - this.cam, p.y - 80)) { g.down = .001; } } }
    this.cam = p.x - 300;
    me.x = p.x; me.y = p.y; me.pose = p.air ? 'jump' : 'run'; me.update(dt);
    if (p.x >= this.len + 120 && !this.res) { const burnt = this.roofs.filter(rf => rf.fire > .5).length / (this.roofs.length - 1); this.banner(_t('Lanka is ablaze!')); sfx.splash(); this.finish(true, this.hearts >= 3 ? 3 : this.hearts >= 2 ? 2 : 1); this.burnt = burnt; }
  }
  draw() {
    const burnt = this.roofs.filter(rf => rf.fire > 0).length / this.roofs.length;
    drawBG('lanka', this.cam * .5, this.t);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = lg(0, 0, 0, H, ['rgba(255,80,20,0)', `rgba(255,110,30,${.1 + burnt * .4})`]); ctx.fillRect(0, 0, W, H); ctx.restore();
    ctx.save(); ctx.translate(-this.cam, 0);
    // sea at the end
    const sx = this.len + 60; if (sx - this.cam < W + 50) { ctx.fillStyle = lg(0, 560, 0, H, ['#1a3a6a', '#0a1a3a']); ctx.fillRect(sx, 560, 3000, 200); }
    for (const r of this.roofs) {
      if (r.x > this.cam + W + 50 || r.x + r.w < this.cam - 50) continue;
      ctx.fillStyle = lg(0, r.y, 0, H, ['#e8b040', '#a8701a', '#5a3a0a']); ctx.fillRect(r.x, r.y, r.w, H - r.y + 10);
      ctx.fillStyle = '#7a4a0a'; ctx.fillRect(r.x - 6, r.y - 10, r.w + 12, 14); for (let i = 0; i < r.w / 34; i++) ctx.fillRect(r.x + i * 34, r.y - 22, 18, 12);
      for (let i = 0; i < r.w / 80 - 1; i++) { rr(r.x + 40 + i * 80, r.y + 50, 30, 46, [15, 15, 0, 0]); ctx.fillStyle = r.fire > (i * 80 + 40) / r.w ? '#ff8a1a' : 'rgba(255,230,160,.85)'; ctx.fill(); }
      if (r.fire > 0) { for (let fx = r.x + 30; fx < r.x + r.w * r.fire; fx += 64) drawFlame(fx, r.y - 18, .85 + Math.sin(fx) * .2, this.t + fx * .01); }
      if (r.guard && !r.guard.down) { r.guard.a.x = r.guard.x; r.guard.a.y = r.y - 10; r.guard.a.draw(); }
      else if (r.guard && r.guard.down < 1.2) { r.guard.a.x = r.guard.x + r.guard.down * 200; r.guard.a.y = r.y - 10 + r.guard.down * r.guard.down * 500; r.guard.a.pose = 'hurt'; r.guard.a.draw(); }
    }
    this.me.draw({ out: this.out });
    if (this.out.tail) drawFlame(this.out.tail[0], this.out.tail[1] + 8, .55, this.t);
    ctx.restore();
    this.drawHearts(); progressHUD(_t('Across Lanka'), clamp(this.p.x / this.len, 0, 1), '#ff6a1a');
    padDraw(RUN_PAD);
    if (this.t < 6 && !this.res) T(TOUCH ? _t('Tap to jump, tap again in the air to double jump') : _t('SPACE / click to jump — press again in mid-air to double jump'), W / 2, H - 22, 18, '#fff1d6', 'center', { w: 700, stroke: '#2a0806', sw: 4 });
    this.drawBanners();
  }
}
ENGINES.runner = ch => new Runner(ch);
