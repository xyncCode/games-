'use strict';
/* =========================================================
   games3.js - engines: handi (Dahi Handi human pyramid),
   fire (swallowing the forest fire, SB 10.17 / 10.19)
   ========================================================= */

const tapNow = () => kp('Space', 'Enter') || (IN.tap && !IN.tap.used && !pointerOnHUD() && (IN.tap.used = true));

/* ---------- DAHI HANDI: "Govinda aala re!" ---------- */
class Handi extends Base {
  constructor(ch) {
    super(ch); this.hearts = this.maxHearts = 3; this.loseMsg = _t('The pyramid tumbled into a giggling heap! Line each friend up right on top, then try again.');
    this.CX = 640; this.TH = 92; this.base = GROUND + 30;
    // tier 0 (base) is ready; the player places the rest
    this.slots = [[-38, 1, 'gopa2'], [38, 1, 'gopa3'], [0, 2, 'gopa'], [0, 3, 'krishna']];
    this.placed = [[-80, 0, 'gopa'], [0, 0, 'gopa2'], [80, 0, 'gopa3']].map(([dx, tier, id]) => this.mk(id, dx, tier));
    this.k = 0; this.cx = this.CX - 300; this.cdir = 1; this.sway = .1; this.ph = 0; this.fall = null; this.wait = 1.1;
    this.splT = 3.5; this.water = []; this.phase = 'stack'; this.pot = { ph: rand(0, 6), broken: false, t: 0 }; this.perfects = 0;
    this.crowd = [['gopi', 120, 1], ['gopi2', 230, 1], ['yashoda', 1050, -1], ['gopi3', 1160, -1]].map(([id, x, d]) => new Actor(id, x, GROUND + 50, { s: .78, pose: 'cheer', dir: d }));
    this.banner(_t('Govinda aala re!'));
  }
  mk(id, dx, tier) { const a = new Actor(id, 0, 0, { s: .72, pose: tier === 0 ? 'lift' : 'lift' }); a.dx = dx; a.tier = tier; return a; }
  off(tier) { return Math.sin(this.ph) * this.sway * 34 * tier; }          // sideways lean of each tier
  footY(tier) { return this.base - tier * this.TH; }
  potPos() { const sw = this.pot.broken ? 0 : Math.sin(this.t * 1.55 + this.pot.ph) * 150 + Math.sin(this.t * .7) * 30; return [this.CX + sw, this.footY(3) - 176]; }
  update(dt) {
    this.tickBase(dt); this.crowd.forEach(a => a.update(dt));
    this.ph += dt * 2.3; this.sway = Math.max(.1, this.sway - dt * .05);
    for (const a of this.placed) { a.x = this.CX + a.dx + this.off(a.tier); a.y = this.footY(a.tier); a.update(dt); }
    for (const w of this.water) { w.t += dt; } this.water = this.water.filter(w => w.t < 1.1);
    if (this.res) return;
    // spectators splash water on the pyramid (a Dahi Handi tradition)
    this.splT -= dt;
    if (this.splT <= 0) { this.splT = rand(3.2, 5); const fromL = Math.random() < .5; this.water.push({ x0: fromL ? 230 : 1050, t: 0 }); this.sway += .22; sfx.splash(); floatText(_t('Splash!'), fromL ? 330 : 950, 420, '#bfe8ff', 26); }
    if (this.fall) { const f = this.fall; f.vy += 1400 * dt; f.a.y += f.vy * dt; f.a.x += f.vx * dt; f.a.update(dt); if (f.a.y > H + 160) { this.fall = null; this.wait = .6; } return; }
    if (this.wait > 0) { this.wait -= dt; return; }
    if (this.phase === 'stack') {
      const [dx, tier, id] = this.slots[this.k];
      if (!this.cl) { this.cl = new Actor(id, this.cx, this.footY(tier) - 18, { s: .72, pose: id === 'krishna' ? 'jump' : 'jump' }); }
      const spd = 230 + this.k * 70 + this.sway * 160;
      this.cx += this.cdir * spd * dt; if (this.cx > this.CX + 300) { this.cx = this.CX + 300; this.cdir = -1; } if (this.cx < this.CX - 300) { this.cx = this.CX - 300; this.cdir = 1; }
      this.cl.x = this.cx; this.cl.y = this.footY(tier) - 18 + Math.sin(this.t * 9) * 4; this.cl.dir = this.cdir; this.cl.update(dt);
      if (tapNow()) {
        const tx = this.CX + dx + this.off(tier), e = this.cx - tx, ae = Math.abs(e);
        if (ae <= 64) {
          const a = this.mk(id, dx, tier); this.placed.push(a); this.cl = null;
          if (ae <= 15) { this.perfects++; floatText(_t('Perfect!'), tx, this.footY(tier) - 140, '#fff3b0', 26); sparks(tx, this.footY(tier) - 60, 14); sfx.good(); }
          else { this.sway += ae / 64 * .45; floatText(_t('Wobbly!'), tx, this.footY(tier) - 140, '#ffd0a0', 22); sfx.thud(); }
          this.k++; this.cx = this.cdir > 0 ? this.CX - 300 : this.CX + 300;
          if (this.k >= this.slots.length) { this.phase = 'strike'; this.kr = a; a.pose = 'lift'; this.banner(_t('Now smash the handi!')); }
        } else {
          this.fall = { a: this.cl, vy: -200, vx: Math.sign(e) * 160 }; this.cl.pose = 'hurt'; this.cl = null; this.sway += .3;
          this.hurt(1, this.cx, this.footY(tier) - 60); floatText(_t('Whoops!'), this.cx, this.footY(tier) - 150, '#ff9a8a', 26);
        }
      }
    } else if (this.phase === 'strike') {
      if (this.swing > 0) { this.swing -= dt; if (this.swing <= 0) this.kr.pose = 'lift'; }
      if (tapNow() && !(this.swing > 0)) {
        this.swing = .35; this.kr.pose = 'strike';
        const [px] = this.potPos(), hx = this.kr.x;
        if (Math.abs(px - hx) < 34) {
          this.pot.broken = true; this.phase = 'done'; sfx.thud(); hitFX('#fff3b0', .35);
          const [qx, qy] = this.potPos(); burst(qx, qy, 40, { k: 'drop', c: ['#ffffff', '#fff6d8', '#ffe9a8'], g: 700, up: -120, smin: 60, smax: 320, rmin: 3, rmax: 7 }); burst(qx, qy, 18, { k: 'star', c: ['#c8703a', '#8a4214'], g: 600, smin: 80, smax: 260 });
          this.placed.forEach(a => a.pose = 'cheer'); this.banner(_t('Govinda aala re!'));
          this.finish(true, this.hearts + (this.perfects >= 3 ? 1 : 0) - 0);
        } else { this.sway += .25; floatText(_t('Missed!'), hx, this.kr.y - 170, '#ff9a8a', 24); this.hurt(1, hx, this.kr.y - 120); }
      }
    }
  }
  draw() {
    drawBG('gokul', 0, this.t);
    // rope strung between two rooftops, pot hanging in the middle
    const [px, py] = this.potPos(), ry = py - 70;
    ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(60, 70); ctx.quadraticCurveTo(this.CX, ry + 30, W - 60, 70); ctx.stroke();
    for (let i = 0; i < 14; i++) { const t = (i + .5) / 14, x = lerp(60, W - 60, t), y = (1 - t) * (1 - t) * 70 + 2 * (1 - t) * t * (ry + 30) + t * t * 70; circ(x, y + 8, 7); ctx.fillStyle = i % 2 ? '#ff9f1c' : '#ffd23f'; ctx.fill(); }
    if (!this.pot.broken) {
      ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(this.CX, ry + 36); ctx.lineTo(px, py - 30); ctx.stroke();
      drawPot(px, py, 1.25, {}); ctx.fillStyle = '#fffaf0'; ell(px, py - 30, 16, 5); ctx.fill();
      for (let i = 0; i < 5; i++) { circ(px - 34 + i * 17, py + 4 + Math.abs(i - 2) * 3, 5); ctx.fillStyle = i % 2 ? '#ff9f1c' : '#ffd23f'; ctx.fill(); }
    }
    this.crowd.forEach(a => a.draw());
    // water splashes
    for (const w of this.water) { const k = w.t / 1.1, x = lerp(w.x0, this.CX, k), y = 470 - Math.sin(k * Math.PI) * 160; ctx.save(); ctx.globalAlpha = 1 - k * .6; for (let i = 0; i < 9; i++) { circ(x + Math.sin(i * 2.1) * 26 * k, y + Math.cos(i * 1.7) * 18 * k, 7 - k * 3); ctx.fillStyle = '#9ad8ff'; ctx.fill(); } ctx.restore(); }
    // tower (bottom to top)
    this.placed.slice().sort((a, b) => a.tier - b.tier).forEach(a => a.draw());
    if (this.cl) { const [dx, tier] = this.slots[this.k], tx = this.CX + dx + this.off(tier); ctx.save(); ctx.globalAlpha = .35 + .2 * Math.sin(this.t * 8); ell(tx, this.footY(tier) + 2, 30, 8); ctx.fillStyle = '#fff3b0'; ctx.fill(); ctx.restore(); this.cl.draw(); }
    if (this.fall) this.fall.a.draw();
    // sway meter
    glass(W - 230, 64, 200, 44, { r: 22, noShadow: true, lw: 2 }); T(_t('Wobble'), W - 214, 87, 15, '#ffe9b8', 'left', { w: 800, sh: false }); bar(W - 150, 79, 104, 14, clamp(this.sway / 1.2, 0, 1), this.sway > .8 ? '#ff6a5a' : '#7ee0a0');
    this.drawHearts();
    const n = Math.min(this.k, this.slots.length);
    progressHUD(this.phase === 'stack' ? _t('Pyramid ') + (n + 3) + _t(' / 7 govindas') : this.phase === 'strike' ? _t('Swing when the handi is above Kanha!') : _t('Handi broken!'), this.phase === 'stack' ? (n + 3) / 7 : 1, '#ffd27a');
    this.hint(TOUCH ? _t('Tap when the climber is right above the glowing spot') : _t('Press SPACE (or click) when the climber is right above the glowing spot'));
    this.drawBanners();
  }
}
ENGINES.handi = ch => new Handi(ch);

/* ---------- THE FOREST FIRE ---------- */
class Fire extends Base {
  constructor(ch) {
    super(ch); this.hearts = this.maxHearts = 3; this.kx = 640; this.ky = 560; this.dir = 1; this.time = 0; this.DUR = 48;
    this.me = new Actor('krishna', 640, 560, { s: .8, pose: 'hold' });
    this.boys = [['gopa', 600], ['gopa2', 660], ['gopa3', 720]].map(([id, x]) => new Actor(id, x, 548, { s: .62, pose: 'grieve' }));
    const spots = [[260, 450], [360, 640], [200, 560], [1040, 440], [1120, 620], [960, 680], [460, 430], [820, 430], [1180, 520], [120, 660], [560, 690], [760, 690]];
    this.cows = spots.map(([x, y], i) => ({ x, y, coat: i % 5, calf: i % 4 === 3, st: 'graze', tx: x, ty: y, wt: rand(1, 4), ph: rand(0, 9), dir: Math.random() < .5 ? -1 : 1, walk: 0 }));
    this.phase = 'gather'; this.sw = 0; this.loseMsg = _t('Too many cows ran off into the smoke. Gather them faster - cows inside your glow follow you!');
    this.banner(_t('Gather everyone in the circle!'));
  }
  R() { return lerp(720, 250, clamp(this.time / this.DUR, 0, 1)); }            // fire ellipse x-radius (y-radius = R * .36)
  ed(x, y) { return Math.hypot((x - 640) / 1, (y - 560) / .36); }              // elliptical distance from the centre
  update(dt) {
    this.tickBase(dt); const me = this.me; this.boys.forEach(b => b.update(dt));
    if (this.res) { me.update(dt); return; }
    if (this.phase === 'gather') {
      this.time += dt;
      let vx = (kd('ArrowRight', 'KeyD') ? 1 : 0) - (kd('ArrowLeft', 'KeyA') ? 1 : 0), vy = (kd('ArrowDown', 'KeyS') ? 1 : 0) - (kd('ArrowUp', 'KeyW') ? 1 : 0);
      if (!vx && !vy && pointerActive() && !pointerOnHUD()) { const dx = IN.x - this.kx, dy = IN.y - this.ky, d = Math.hypot(dx, dy); if (d > 12) { vx = dx / d; vy = dy / d; } }
      const vl = Math.hypot(vx, vy) || 1; this.kx = clamp(this.kx + vx / vl * 240 * dt, 40, W - 40); this.ky = clamp(this.ky + vy / vl * 240 * dt, 410, 700);
      const R = this.R(), ke = this.ed(this.kx, this.ky); if (ke > R - 40) { const k = (R - 40) / ke; this.kx = 640 + (this.kx - 640) * k; this.ky = 560 + (this.ky - 560) * k; }
      if (Math.abs(vx) > .1) this.dir = Math.sign(vx); const moving = Math.hypot(vx, vy) > .1;
      me.x = this.kx; me.y = this.ky; me.dir = this.dir; me.pose = moving ? 'walk' : 'flute'; me.update(dt);
      if (!moving) flutes(this.kx + 24 * this.dir, this.ky - 120);
      const FR = 170, followers = this.cows.filter(c => c.st === 'follow');
      for (const c of this.cows) {
        const d = Math.hypot(c.x - this.kx, c.y - this.ky), ce = this.ed(c.x, c.y);
        if (c.st === 'fled') { c.x += c.dir * 260 * dt; c.walk = 1; continue; }
        if (c.st !== 'safe' && ce > R - 10) { c.st = 'fled'; c.dir = c.x < 640 ? -1 : 1; floatText(_t('Moo!'), c.x, c.y - 80, '#ffb0a0', 20); sfx.bad(); continue; }
        if (c.st === 'graze') { if (d < FR) { c.st = 'follow'; sfx.pop(); floatText(_t('Moo!'), c.x, c.y - 80, '#fff', 18); } else { c.wt -= dt; if (c.wt <= 0) { c.wt = rand(2, 4); c.tx = c.x + rand(-60, 60); c.ty = clamp(c.y + rand(-30, 30), 420, 690); } } }
        else if (c.st === 'follow') { if (d > FR * 1.8) { c.st = 'graze'; c.wt = rand(1, 2); continue; } const k = followers.indexOf(c); c.tx = this.kx - this.dir * (80 + Math.floor(k / 3) * 54); c.ty = this.ky + ((k % 3) - 1) * 40; }
        else if (c.st === 'safe') { c.wt -= dt; if (c.wt <= 0) { c.wt = rand(2, 4); const a = rand(0, TAU), r = rand(20, 120); c.tx = 640 + Math.cos(a) * r; c.ty = 560 + Math.sin(a) * r * .36; } }
        const dx = c.tx - c.x, dy = c.ty - c.y, dd = Math.hypot(dx, dy), cs = c.st === 'follow' ? 185 : 40;
        if (dd > 5) { c.x += dx / dd * Math.min(dd, cs * dt); c.y += dy / dd * Math.min(dd, cs * dt); c.walk = 1; if (Math.abs(dx) > 3) c.dir = Math.sign(dx); } else c.walk = 0;
        if (c.st === 'follow' && this.ed(c.x, c.y) < 150) { c.st = 'safe'; c.wt = 0; sfx.chime(); floatText(_t('Safe!'), c.x, c.y - 80, '#fff3b0', 22); }
      }
      for (let i = 0; i < this.cows.length; i++) for (let j = i + 1; j < this.cows.length; j++) { const a = this.cows[i], b = this.cows[j]; if (a.st === 'fled' || b.st === 'fled') continue; const dx = b.x - a.x, dy = (b.y - a.y) * 2, d = Math.hypot(dx, dy); if (d < 64 && d > .01) { const p = (64 - d) * 3 * dt; a.x -= dx / d * p; b.x += dx / d * p; } }
      const left = this.cows.filter(c => c.st === 'graze' || c.st === 'follow').length;
      if (this.time >= this.DUR || left === 0) {
        const safe = this.cows.filter(c => c.st === 'safe').length;
        if (safe < 7) { this.finish(false, 0, this.loseMsg); return; }
        this.cows.forEach(c => { if (c.st !== 'safe' && c.st !== 'fled') { c.st = 'fled'; c.dir = c.x < 640 ? -1 : 1; } });
        this.phase = 'swallow'; this.endR = this.R(); this.banner(_t('"Close your eyes, friends!"')); this.kx = 640; this.ky = 600; me.x = 640; me.y = 600; me.dir = 1;
      }
    } else if (this.phase === 'swallow') {
      const hold = kd('Space', 'Enter') || (IN.down && !pointerOnHUD());
      this.sw = clamp(this.sw + (hold ? dt : -dt * .5), 0, 3.2); me.pose = hold ? 'victory' : 'hold'; me.update(dt);
      if (hold && Math.random() < dt * 30) { const a = rand(0, TAU), R = this.endR * (1 - this.sw / 3.2); emit({ k: 'star', x: 640 + Math.cos(a) * R, y: 560 + Math.sin(a) * R * .36, vx: (640 - (640 + Math.cos(a) * R)) * 2, vy: (470 - (560 + Math.sin(a) * R * .36)) * 2, c: pick(['#ff9f1c', '#ffd23f', '#ff5a1a']), r: rand(3, 6), life: .5, add: true }); }
      if (this.sw >= 3.2) {
        const safe = this.cows.filter(c => c.st === 'safe').length; this.boys.forEach(b => b.pose = 'cheer'); this.banner(_t('The fire is gone!'));
        this.finish(true, safe >= 12 ? 3 : safe >= 10 ? 2 : 1);
      }
    }
  }
  flames(R, k) {
    if (k <= .02) return; const n = Math.round(R / 7);
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU, x = 640 + Math.cos(a) * R, y = 560 + Math.sin(a) * R * .36, h = (34 + 18 * Math.sin(this.t * 9 + i * 1.7)) * k * (y > 560 ? 1.2 : .9);
      ctx.save(); ctx.translate(x, y); ctx.beginPath(); ctx.moveTo(-12 * k, 0); ctx.quadraticCurveTo(-8 * k, -h * .6, 0, -h); ctx.quadraticCurveTo(8 * k, -h * .6, 12 * k, 0); ctx.closePath();
      ctx.fillStyle = lg(0, -h, 0, 0, ['#fff3b0', '#ffb020', '#e8401a']); ctx.fill(); ctx.restore();
    }
  }
  draw() {
    drawBG('vrindavan', 0, this.t);
    const k = this.phase === 'swallow' ? 1 - this.sw / 3.2 : 1, R = this.phase === 'swallow' ? this.endR : this.R();
    ctx.save(); ctx.fillStyle = `rgba(120,40,10,${.35 * k})`; ctx.fillRect(0, 0, W, H);
    // scorched land outside the ring
    ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.ellipse(640, 560, R, R * .36, 0, 0, TAU, true); ctx.fillStyle = `rgba(30,10,4,${.55 * k})`; ctx.fill('evenodd'); ctx.restore();
    // the safe circle
    ctx.save(); ctx.globalAlpha = .25 + .1 * Math.sin(this.t * 3); ell(640, 560, 150, 54); ctx.fillStyle = '#bfe8ff'; ctx.fill(); ctx.restore(); ell(640, 560, 150, 54); ctx.setLineDash([8, 8]); ctx.strokeStyle = 'rgba(220,240,255,.8)'; ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]);
    const ents = this.cows.map(c => ({ y: c.y, d: () => drawCow(c.x, c.y, (c.calf ? .5 : .72), this.t + c.ph, { coat: c.coat, dir: c.dir, walk: c.walk, calf: c.calf }) }));
    this.boys.forEach(b => ents.push({ y: b.y, d: () => b.draw() }));
    ents.push({ y: this.ky, d: () => { if (this.phase === 'gather') { ctx.save(); ctx.globalAlpha = .18; ell(this.kx, this.ky, 170, 60); ctx.fillStyle = '#fff3b0'; ctx.fill(); ctx.restore(); } this.me.draw(); } });
    ents.sort((a, b) => a.y - b.y).forEach(e => e.d());
    this.flames(R, k);
    if (this.phase === 'swallow' && this.sw > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; circ(640, 470, 30 + this.sw * 10); ctx.fillStyle = 'rgba(255,200,90,.25)'; ctx.fill(); ctx.restore(); }
    const safe = this.cows.filter(c => c.st === 'safe').length, fled = this.cows.filter(c => c.st === 'fled').length;
    this.drawHearts = () => { }; // no hearts in this leela
    progressHUD(_t('Cows safe ') + safe + ' / ' + this.cows.length, safe / this.cows.length, '#ffd27a');
    if (this.phase === 'gather') hudPill(W / 2, 92, _t('🔥 Fire closes in ') + fmtTime(this.DUR - this.time) + (fled ? _t('   ·   ran off: ') + fled : ''), this.DUR - this.time < 12 ? '#ff9a8a' : '#fff1d6');
    else { hudPill(W / 2, 92, TOUCH ? _t('Hold your finger down to swallow the fire!') : _t('HOLD Space (or the mouse) to swallow the fire!'), '#fff3b0'); bar(W / 2 - 150, 120, 300, 14, this.sw / 3.2, '#ffd23f'); }
    this.hint(TOUCH ? _t('Drag to walk · cows in your glow follow you into the circle') : _t('Mouse or arrow keys to walk · cows in your glow follow you into the circle'));
    this.drawBanners();
  }
}
ENGINES.fire = ch => new Fire(ch);
