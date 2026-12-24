'use strict';
/* =========================================================
   tasks.js - Bigg Boss task mini-games + task runner
   Each task: { title, sub, stat, desc, controls, opp, update(dt), draw(ph), done, win, result, winner }
   ========================================================= */
const TASKS = {};
const TASKINFO = {
  torture: { name: 'TADAP CHAIR', type: 'Torture Task' }, pillow: { name: 'PILLOW DANGAL', type: 'Fight Task' }, tug: { name: 'RASSA-KASHI', type: 'Tug of War' },
  chairs: { name: 'KURSI KI JUNG', type: 'Musical Chairs' }, cake: { name: 'CAKE TOWER', type: 'Birthday Task' }, ration: { name: 'MISSION RATION', type: 'Memory Task' }, punch: { name: 'PHOTO SMASH', type: 'Nomination Task' }
};

/* ---------- runner ---------- */
SC.task = {
  enter(a) { this.a = a; this.tk = TASKS[a.id](a); this.ph = 'intro'; this.pt = 0; this.focus = 0; this.focusUsed = false; this.lastN = 4; this.endT = 0; music(a.id === 'chairs' ? 'off' : 'tension'); },
  frame(dt) {
    const tk = this.tk; this.pt += dt;
    let sdt = dt; if (this.focus > 0) { this.focus -= dt; sdt = dt * .45; }
    const canFocus = G.pc.id === 'scout' && this.ph === 'play' && !this.focusUsed && !tk.done, fb = [W - 180, 104, 160, 44];
    if (canFocus && (tapIn(...fb) || kp('KeyQ'))) { this.focus = 3; this.focusUsed = true; FX.flash = .25; FX.fcol = C.teal; sfx.whoosh(); toast('GAMER FOCUS! Time slowed.', C.teal); }
    if (this.ph === 'play' && !tk.done) tk.update(sdt);
    tk.draw(this.ph);
    if (this.focus > 0) { ctx.fillStyle = 'rgba(41,227,212,.08)'; ctx.fillRect(0, 0, W, H); ctx.strokeStyle = hexA(C.teal, .6); ctx.lineWidth = 8; ctx.strokeRect(4, 4, W - 8, H - 8); T('GAMER FOCUS ' + this.focus.toFixed(1), W / 2, 700, 18, C.teal, 'center', { w: 800, f: FH }); }
    if (canFocus) button(...fb, 'FOCUS (Q)', { theme: 'teal', size: 17 });
    if (this.ph === 'intro') this.intro();
    else if (this.ph === 'count') {
      const n = 3 - Math.floor(this.pt); if (n !== this.lastN) { this.lastN = n; n > 0 ? tone(660, .12, 'square', .06) : tone(1320, .3, 'square', .07); }
      const s = 1 + (1 - (this.pt % 1)) * .6; ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(s, s); goldText(n > 0 ? String(n) : 'GO!', 0, 0, 130, { grad: n > 0 ? undefined : TEALGRAD }); ctx.restore();
      if (this.pt >= 3.5) { this.ph = 'play'; this.pt = 0; if (this.a.id === 'chairs') music('chairs'); }
    }
    else if (this.ph === 'play' && tk.done) { this.endT += dt; if (this.endT > 1.1) { this.ph = 'end'; this.pt = 0; music('off'); if (tk.win) { sfx.win(); confetti(W / 2, 300, 80); } else sfx.lose(); } }
    else if (this.ph === 'end') {
      ctx.fillStyle = 'rgba(5,2,12,.55)'; ctx.fillRect(0, 0, W, H);
      const s = ease.back(Math.min(1, this.pt * 2.5));
      ctx.save(); ctx.translate(W / 2, 250); ctx.scale(s, s); goldText(tk.win ? 'TASK WON!' : 'TASK LOST', 0, 0, 92, { grad: tk.win ? undefined : REDGRAD }); ctx.restore();
      T(tk.result || '', W / 2, 340, 24, '#fff', 'center', { w: 700 });
      const k = this.a.kind; T(this.a.ticket ? (tk.win ? 'TICKET TO FINALE! You are safe from next week\'s nominations.' : 'No ticket - finale week will be a fight.') : k === 'captain' ? (tk.win ? 'You are the new CAPTAIN - immune from nominations!' : 'No captaincy this week.') : k === 'finale' ? (tk.win ? 'HUGE fan boost before the final vote!' : 'The fans saw you fall...') : (tk.win ? '+12 fame. Luxury budget won!' : '-3 fame. ' + (tk.opp[0] ? tk.opp[0].name + ' gains the fans.' : '')), W / 2, 384, 19, tk.win ? C.green : C.red, 'center', { w: 700 });
      if (this.pt > .6 && button(W / 2 - 130, 430, 260, 64, 'CONTINUE', { key: ['Enter', 'Space'] })) { const r = { win: tk.win, winner: tk.winner }; this.a.cb(r); }
    }
  },
  intro() {
    const tk = this.tk, a = this.a, info = TASKINFO[a.id];
    ctx.fillStyle = 'rgba(5,2,12,.6)'; ctx.fillRect(0, 0, W, H);
    glass(150, 70, 980, 590);
    const kl = a.ticket ? 'TICKET TO FINALE TASK' : a.kind === 'captain' ? 'CAPTAINCY TASK' : a.kind === 'finale' ? 'GRAND FINALE TASK' : 'WEEKLY LUXURY TASK';
    T(kl + '  ·  ' + info.type.toUpperCase(), 640, 112, 18, a.kind === 'captain' ? C.gold : a.kind === 'finale' ? C.pink : C.teal, 'center', { w: 800 });
    goldText(info.name, 640, 168, 66);
    TW(tk.desc, 640, 230, 860, 19, '#fff', 'center');
    T('CONTROLS: ' + tk.controls, 640, 404, 16, C.teal, 'center', { w: 800 });
    const sv = pstat(tk.stat); T('Uses your ' + STATN[tk.stat].toUpperCase() + ': ' + sv + '/10' + (sv >= 8 ? '  (advantage!)' : sv <= 4 ? '  (weakness!)' : ''), 640, 432, 16, STATC[tk.stat], 'center', { w: 800 });
    drawPortrait(G.pc, 470, 520, 52, { glow: C.teal }); T('YOU', 470, 588, 15, C.teal, 'center', { w: 800 });
    goldText('VS', 640, 520, 54, { grad: REDGRAD });
    tk.opp.slice(0, 4).forEach((o, i, arr) => { const x = 810 + (i - (arr.length - 1) / 2) * 110 + (arr.length > 1 ? 40 : 0); drawPortrait(o, x, 520, arr.length > 1 ? 42 : 52, { mood: 'angry' }); T(o.name, x, 588, 14, '#fff', 'center', { w: 800 }); });
    if (button(W / 2 - 130, 604, 260, 50, 'START TASK', { key: ['Enter', 'Space'], size: 22 })) { this.ph = 'count'; this.pt = 0; this.lastN = 4; }
  }
};
function taskTimer(t, dur, y = 72) { const left = Math.max(0, dur - t); circ(W / 2, y + 26, 30); fs('rgba(10,4,24,.85)', left < 5 ? C.red : C.gold, 3); ctx.beginPath(); ctx.arc(W / 2, y + 26, 30, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (left / dur)); ctx.strokeStyle = left < 5 ? C.red : C.teal; ctx.lineWidth = 5; ctx.stroke(); T(Math.ceil(left), W / 2, y + 28, 24, '#fff', 'center', { w: 800, f: FH }); }
function vsBars(lc, lv, rc, rv, label, colL = C.teal, colR = C.red) {
  glass(20, 20, 520, 70, { r: 16, noShadow: true }); glass(W - 540, 20, 520, 70, { r: 16, noShadow: true });
  drawPortrait(lc, 58, 55, 28); T(lc.name, 96, 38, 16, '#fff', 'left', { w: 800 }); bar(96, 54, 420, 20, lv, colL);
  drawPortrait(rc, W - 58, 55, 28); T(rc.name, W - 96, 38, 16, '#fff', 'right', { w: 800 }); ctx.save(); ctx.translate(W, 0); ctx.scale(-1, 1); bar(96, 54, 420, 20, rv, colR); ctx.restore();
  if (label) T(label, W / 2, 30, 14, C.dim, 'center', { w: 800 });
}

/* ========== TORTURE: TADAP CHAIR ========== */
TASKS.torture = a => {
  const o = byId(a.opp[0]), D = G.D, END = pstat('END'), PX = 390, PY = 600, OX = 890, OY = 600;
  const TY = [{ n: 'ICE WATER BUCKET', fx: 'water' }, { n: 'COLOR POWDER BLAST', fx: 'powder' }, { n: 'SLIME SHOWER', fx: 'slime' }, { n: 'FEATHER TICKLE', fx: 'feather' }, { n: 'TOMATO RAIN', fx: 'tomato' }, { n: 'AIR HORN SCREAM', fx: 'horn' }];
  const KEYS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'], ALT = { KeyW: 'ArrowUp', KeyS: 'ArrowDown', KeyA: 'ArrowLeft', KeyD: 'ArrowRight' }, SYM = { ArrowUp: '▲', ArrowDown: '▼', ArrowLeft: '◀', ArrowRight: '▶' };
  const s = { pw: 100, ow: 100, t: 0, next: 1, q: null, charge: 0, on: 2.2, dur: 55, ph: 0, oh: 0, tap: null };
  const red = G.pc.id === 'gullu' ? .65 : 1;
  function newQ() { const ty = pick(TY), len = clamp(D.qteLen + (s.t > 30 ? 1 : 0), 1, 4); s.q = { ty, seq: Array.from({ length: len }, () => pick(KEYS)), i: 0, t: 0, w: (D.qte + (END - 5) * .07) * (1 + .45 * (len - 1)) }; sfx.whoosh(); }
  function res(ok) {
    const q = s.q; s.q = null; s.next = rand(.45, 1);
    if (ok) { s.pw -= 2 * red; s.charge += 34; floatText('RESISTED!', PX, PY - 250, C.green, 30); sfx.good(); tortureFX(PX, PY, q.ty.fx, .3); }
    else { const l = (13 - (END - 5) * .8) * red; s.pw -= l; s.ph = .7; hitFX(C.red, .35); floatText('-' + Math.round(l), PX, PY - 250, C.red, 34); sfx.bad(); tortureFX(PX, PY, q.ty.fx, 1); }
    if (s.charge >= 100) { s.charge = 0; const d = rand(13, 19); s.ow -= d; s.oh = .8; tortureFX(OX, OY, pick(TY).fx, 1.2); floatText('REVENGE! -' + Math.round(d), OX, OY - 270, C.gold, 34); sfx.splash(); }
  }
  const tk = {
    stat: 'END', opp: [o], controls: 'Arrow keys / WASD, or tap the arrow buttons', done: false, win: false,
    desc: 'Stay seated while ' + o.name + '\'s team tortures you with ice water, slime and colour powder! When a torture hits, quickly press the ARROWS shown. Resist 3 tortures in a row to unleash REVENGE on ' + o.name + '. Whoever loses all willpower gets up from the chair and LOSES.',
    update(dt) {
      s.t += dt; s.pw -= dt * .45; s.ow -= dt * .45; s.ph = Math.max(0, s.ph - dt); s.oh = Math.max(0, s.oh - dt);
      if (!s.q) { s.next -= dt; if (s.next <= 0) newQ(); }
      else {
        const q = s.q; q.t += dt; let k = null;
        for (const c of KEYS) if (kp(c)) k = c; for (const c in ALT) if (kp(c)) k = ALT[c]; if (s.tap) { k = s.tap; s.tap = null; }
        if (k) { if (k === q.seq[q.i]) { q.i++; sfx.tick(); if (q.i >= q.seq.length) res(true); } else res(false); }
        else if (q.t >= q.w) res(false);
      }
      s.on -= dt;
      if (s.on <= 0) {
        s.on = rand(1.7, 2.8) / Math.sqrt(D.ai); const p = clamp(.45 + (o.st.END - 5) * .05 + (D.ai - 1) * .35, .2, .9);
        if (Math.random() < p) { s.ow -= 2; floatText('resisted', OX, OY - 250, '#9be8ff', 22); tortureFX(OX, OY, pick(TY).fx, .3); }
        else { const l = 11 * (1 - (o.st.END - 5) * .04); s.ow -= l; s.oh = .6; floatText('-' + Math.round(l), OX, OY - 250, C.red, 30); tortureFX(OX, OY, pick(TY).fx, 1); }
      }
      if (s.pw <= 0 || s.ow <= 0 || s.t >= s.dur) { s.pw = Math.max(0, s.pw); s.ow = Math.max(0, s.ow); tk.done = true; tk.win = s.ow <= 0 && s.pw > 0 ? true : s.pw <= 0 ? false : s.pw > s.ow; tk.winner = tk.win ? G.pc : o; tk.result = tk.win ? o.name + ' jumped off the chair!' : 'You got up from the chair...'; }
    },
    draw(ph) {
      stageBG('red', false); stageFX('red');
      [[PX, s.ph], [OX, s.oh]].forEach(([x, h]) => { ctx.strokeStyle = '#555'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 250); ctx.stroke(); ctx.save(); ctx.translate(x, 270); ctx.rotate(h > 0 ? 2.3 : Math.sin(CLOCK * 2 + x) * .05); rr(-26, -24, 52, 44, 6); fs(lg(-26, 0, 26, 0, ['#9aa6b8', '#e4e9f2', '#7f8ca3']), OL, 2.5); ctx.restore(); });
      drawThrone(PX, PY, 1.7, '#7b3fe4'); drawThrone(OX, OY, 1.7, '#a3132a');
      drawChar(G.pc, PX, PY - 20, 1.45, { pose: s.ph > 0 ? 'hurt' : 'sit', mood: s.ph > 0 ? 'shock' : s.pw < 30 ? 'sad' : 'angry', noShadow: 1 });
      drawChar(o, OX, OY - 20, 1.45, { pose: s.oh > 0 ? 'hurt' : 'sit', mood: s.oh > 0 ? 'shock' : s.ow < 30 ? 'sad' : 'angry', dir: -1, noShadow: 1 });
      vsBars(G.pc, s.pw / 100, o, s.ow / 100, 'WILLPOWER');
      T('REVENGE', 96, 108, 13, C.gold, 'left', { w: 800 }); bar(170, 100, 200, 14, s.charge / 100, C.gold);
      if (ph === 'play') taskTimer(s.t, s.dur, 96);
      if (s.q) {
        const q = s.q, n = q.seq.length, bw = 74, x0 = W / 2 - (n * bw + (n - 1) * 12) / 2;
        glass(W / 2 - 230, 190, 460, 180, { b1: '#ff9aa6', b2: '#a3132a' });
        goldText(q.ty.n + '!', W / 2, 226, 30, { grad: REDGRAD });
        q.seq.forEach((k, i) => { const x = x0 + i * (bw + 12), done = i < q.i, cur = i === q.i, pul = cur ? 1 + Math.sin(CLOCK * 14) * .06 : 1; ctx.save(); ctx.translate(x + bw / 2, 290); ctx.scale(pul, pul); rr(-bw / 2, -bw / 2 + 6, bw, bw - 12, 12); fs(done ? lg(0, -30, 0, 30, ['#c4f9dc', '#3ee08f']) : cur ? lg(0, -30, 0, 30, ['#fff0b0', '#f7c948']) : 'rgba(255,255,255,.12)', '#fff', 2.5); T(SYM[k], 0, 2, 34, done ? '#0b3a22' : '#2e1800', 'center', { w: 800, sh: false }); ctx.restore(); });
        bar(W / 2 - 200, 342, 400, 12, 1 - q.t / q.w, q.t / q.w > .7 ? C.red : C.teal);
      } else if (ph === 'play') T('Brace yourself...', W / 2, 260, 22, C.dim, 'center', { w: 700 });
      if (ph === 'play') {
        const bx = W / 2 - 160, by = 560;
        [['ArrowLeft', 0, 50], ['ArrowUp', 1, 0], ['ArrowDown', 1, 50], ['ArrowRight', 2, 50]].forEach(([k, cx, cy]) => { const x = bx + 40 + cx * 82, y = by + cy - 10; if (button(x, y, 76, 46, SYM[k], { theme: 'dark', size: 22, r: 10 })) s.tap = k; });
      }
    }
  };
  return tk;
};
function tortureFX(x, y, type, k = 1) {
  const hy = y - 150, n = Math.max(4, Math.round(30 * k));
  switch (type) {
    case 'water': for (let i = 0; i < n; i++) emit({ k: 'drop', x: x + rand(-55, 55), y: hy - rand(40, 140), vx: rand(-30, 30), vy: rand(200, 420), g: 700, c: pick(['#8fd8ff', '#bfeaff', '#5ab8ff']), r: rand(3, 6), life: rand(.6, 1) }); sfx.splash(); break;
    case 'powder': for (let i = 0; i < n; i++) emit({ k: 'puff', x: x + rand(-30, 30), y: hy + rand(-20, 60), vx: rand(-140, 140), vy: rand(-120, 40), drag: 2, grow: 34, c: pick(CONF), r: rand(8, 16), life: rand(.8, 1.4) }); noise(.3, .08, 3000, 'bandpass'); break;
    case 'slime': for (let i = 0; i < n; i++) emit({ k: 'drop', x: x + rand(-45, 45), y: hy - rand(20, 120), vx: rand(-20, 20), vy: rand(60, 200), g: 300, c: pick(['#7cff4f', '#4fd12a', '#a8ff7a']), r: rand(5, 9), life: rand(.8, 1.4) }); noise(.4, .08, 600); break;
    case 'feather': for (let i = 0; i < n; i++) emit({ k: 'feather', x: x + rand(-60, 60), y: hy - rand(0, 80), vx: rand(-60, 60), vy: rand(-40, 40), g: 40, drag: 1, vr: rand(-4, 4), c: '#ffffff', r: rand(4, 7), life: rand(1, 1.8) }); break;
    case 'tomato': for (let i = 0; i < n * .6; i++) emit({ k: 'dot', x: x + rand(-50, 50), y: hy - rand(80, 200), vx: rand(-40, 40), vy: rand(250, 400), g: 500, c: pick(['#ff3d55', '#d11a2a']), r: rand(6, 10), life: .7 }); noise(.2, .1, 500); break;
    case 'horn': for (let i = 0; i < 5; i++) emit({ k: 'ring', x, y: hy, r: 10 + i * 12, grow: 280, c: C.gold, life: .7 }); tone(311, .5, 'sawtooth', .06); tone(330, .5, 'square', .04); break;
  }
}

/* ========== FIGHT: PILLOW DANGAL ========== */
TASKS.pillow = a => {
  const o = byId(a.opp[0]), D = G.D, ai = D.ai * (a.kind === 'finale' ? 1.15 : 1), FL = 600, MINX = 170, MAXX = 1110;
  const mk = (x, dir) => ({ x, dir, hp: 100, st: 'idle', stT: 0, blk: false, cool: 0, heavy: false, wp: 0, armor: 0, recoil: false });
  const P = mk(430, 1), O = mk(850, -1); let pow = 0, t = 0, dur = 60, think = .8, blkT = 0, hold = { l: 0, r: 0, b: 0 }, tap = {};
  const pDmg = (7 + pstat('STR') * .75) * (G.pc.id === 'mary' ? 1.5 : 1), oDmg = (6 + o.st.STR * .7) * ai;
  const pSpd = 220 + pstat('REF') * 9, oSpd = (190 + o.st.REF * 8) * Math.sqrt(ai);
  function startAtk(f, heavy) { if ((f.st !== 'idle' && f.st !== 'walk') || f.cool > 0) return; f.st = 'wind'; f.stT = heavy ? .32 : (f === O ? .27 / ai : .12); f.heavy = heavy; f.blk = false; }
  function upd(f, dt, other, dmg) {
    f.cool -= dt; f.armor -= dt;
    if (f.st === 'wind') { f.stT -= dt; if (f.stT <= 0) { f.st = 'act'; f.stT = .12;
      if (Math.abs(f.x - other.x) < 125 && Math.sign(other.x - f.x) === f.dir) {
        let d = dmg * (f.heavy ? 2.2 : 1); const blocked = other.blk && !f.heavy;
        if (blocked) { d *= .12; f.recoil = true; floatText('BLOCK', other.x, FL - 230, '#9be8ff', 26); tone(500, .05, 'square', .04); }
        else { if (other.armor <= 0 || f.heavy) { other.st = 'hurt'; other.stT = .28; } other.x = clamp(other.x + f.dir * (f.heavy ? 95 : 34), MINX, MAXX); hitFX(f === P ? '#ffffff' : C.red, f.heavy ? .5 : .2); sfx.hit(); burst(other.x, FL - 110, f.heavy ? 30 : 14, { k: 'feather', c: ['#ffffff', '#ffe6f2', '#fff7d6'], g: 80, drag: 1.2, smin: 80, smax: 320, rmin: 3, rmax: 6, lmin: .8, lmax: 1.6 }); floatText('-' + Math.round(d), other.x, FL - 250, f === P ? C.gold : C.red, f.heavy ? 40 : 30); }
        other.hp = Math.max(0, other.hp - d); if (f === P) pow = Math.min(100, pow + (blocked ? 5 : 18)); else pow = Math.min(100, pow + 8);
      } else tone(300, .05, 'triangle', .03);
    } }
    else if (f.st === 'act') { f.stT -= dt; if (f.stT <= 0) { f.st = 'rec'; f.stT = f.recoil ? .6 : f.heavy ? .45 : .24; f.recoil = false; } }
    else if (f.st === 'rec' || f.st === 'hurt') { f.stT -= dt; if (f.stT <= 0) { if (f.st === 'hurt') f.armor = .75; f.st = 'idle'; f.cool = f === P ? .16 : .06; } }
  }
  const pose = f => f.blk ? 'block' : f.st === 'wind' ? 'wind' : (f.st === 'act' || f.st === 'rec') ? 'punch' : f.st === 'hurt' ? 'hurt' : f.st === 'walk' ? 'walk' : 'idle';
  const tk = {
    stat: 'STR', opp: [o], controls: 'A/D move · J attack · K block (hold) · L power swing · or tap the buttons', done: false, win: false,
    desc: 'Pillow fight in the Bigg Boss arena! No punches allowed, only pillows. Knock ' + o.name + '\'s HP to zero, or have more HP when the 60 seconds run out. Block when ' + o.name + ' winds up (red glow). Landing hits charges your POWER SWING.',
    update(dt) {
      t += dt;
      const L = kd('ArrowLeft', 'KeyA') || hold.l, R = kd('ArrowRight', 'KeyD') || hold.r;
      P.blk = (kd('KeyK', 'KeyX', 'ArrowDown', 'KeyS') || hold.b) && (P.st === 'idle' || P.st === 'walk');
      if (!P.blk && (P.st === 'idle' || P.st === 'walk')) { const mv = (R ? 1 : 0) - (L ? 1 : 0); if (mv) { P.x = clamp(P.x + mv * pSpd * dt, MINX, MAXX); P.st = 'walk'; P.wp += dt * 12; } else P.st = 'idle'; }
      if (kp('KeyJ', 'Space', 'KeyZ') || tap.atk) startAtk(P, false);
      if ((kp('KeyL', 'KeyC') || tap.pow) && pow >= 100) { pow = 0; startAtk(P, true); floatText('POWER SWING!', P.x, FL - 290, C.pink, 32); }
      tap = {};
      P.dir = O.x > P.x ? 1 : -1; O.dir = P.x > O.x ? 1 : -1;
      think -= dt; const d = Math.abs(P.x - O.x);
      if (O.st === 'idle' || O.st === 'walk') {
        if (blkT > 0) { blkT -= dt; O.blk = true; } else O.blk = false;
        if (!O.blk) {
          if ((P.st === 'wind' && d < 150 && Math.random() < dt * 11 * ai * (.4 + o.st.REF / 20)) || (d < 130 && O.cool > 0 && Math.random() < dt * 1.2 * ai)) { blkT = rand(.35, .6); O.blk = true; }
          else if (d > 108) { O.x += Math.sign(P.x - O.x) * oSpd * dt; O.st = 'walk'; O.wp += dt * 12; }
          else { O.st = 'idle'; if (think <= 0) { think = rand(.35, .9) / ai; if (Math.random() < .76) startAtk(O, Math.random() < .12 * ai); else O.x = clamp(O.x - O.dir * 70, MINX, MAXX); } }
        }
      } else O.blk = false;
      O.x = clamp(O.x, MINX, MAXX);
      if (Math.abs(P.x - O.x) < 64) { const m = (64 - Math.abs(P.x - O.x)) / 2, sg = Math.sign(P.x - O.x) || 1; P.x = clamp(P.x + sg * m, MINX, MAXX); O.x = clamp(O.x - sg * m, MINX, MAXX); }
      upd(P, dt, O, pDmg); upd(O, dt, P, oDmg);
      if (P.hp <= 0 || O.hp <= 0 || t >= dur) { tk.done = true; tk.win = O.hp <= 0 || (P.hp > 0 && P.hp > O.hp); tk.winner = tk.win ? G.pc : o; tk.result = O.hp <= 0 ? 'K.O.! ' + o.name + ' is out of pillow power!' : P.hp <= 0 ? 'K.O.! You got knocked out...' : 'Time up! ' + (tk.win ? 'You win on HP.' : o.name + ' wins on HP.'); }
    },
    draw(ph) {
      stageBG('purple'); stageFX('purple');
      ctx.beginPath(); ctx.moveTo(150, 500); ctx.lineTo(1130, 500); ctx.lineTo(1230, 690); ctx.lineTo(50, 690); ctx.closePath(); fs(lg(0, 500, 0, 690, ['#3d1a8a', '#24104f']), '#f7c948', 4);
      ctx.beginPath(); ctx.moveTo(150, 500); ctx.lineTo(1130, 500); ctx.lineTo(1230, 690); ctx.lineTo(50, 690); ctx.closePath(); ctx.save(); ctx.clip(); ell(640, 600, 160, 50); ctx.strokeStyle = 'rgba(247,201,72,.35)'; ctx.lineWidth = 4; ctx.stroke(); T('BB DANGAL', 640, 602, 26, 'rgba(247,201,72,.35)', 'center', { w: 800, f: FH, sh: false }); ctx.restore();
      [[150, 500], [1130, 500]].forEach(([x, y]) => { rr(x - 8, y - 150, 16, 150, 4); fs('#d0d0dc', OL, 2); });
      ['#ff3d55', '#ffffff', '#4f8cff'].forEach((c, i) => { ctx.strokeStyle = c; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(150, 380 + i * 40); ctx.quadraticCurveTo(640, 392 + i * 40, 1130, 380 + i * 40); ctx.stroke(); });
      if (O.st === 'wind') { ell(O.x, FL - 70, 70, 90); ctx.fillStyle = rg(O.x, FL - 70, 10, 90, ['rgba(255,61,85,.45)', 'rgba(255,61,85,0)']); ctx.fill(); }
      const fs_ = [[P, G.pc], [O, o]].sort((x, y) => x[0].x - y[0].x);
      for (const [f, c] of fs_) drawChar(c, f.x, FL, 1.55, { pose: pose(f), wp: f.wp, dir: f.dir, mood: f.st === 'hurt' ? 'shock' : f.hp < 25 ? 'sad' : 'angry', prop: 'pillow', alpha: tk.done && f.hp <= 0 ? .6 : 1 });
      vsBars(G.pc, P.hp / 100, o, O.hp / 100, 'PILLOW HP');
      T('POWER', 96, 108, 13, C.pink, 'left', { w: 800 }); bar(160, 100, 200, 14, pow / 100, C.pink); if (pow >= 100) T('READY! (L)', 370, 108, 13, C.pink, 'left', { w: 800 });
      if (ph === 'play') {
        taskTimer(t, dur, 96);
        const hb = (x, y, w, h, l) => { const held = heldIn(x, y, w, h); rr(x, y, w, h, 14); fs(held ? 'rgba(41,227,212,.5)' : 'rgba(20,8,40,.75)', C.teal, 2.5); T(l, x + w / 2, y + h / 2, 22, '#fff', 'center', { w: 800, sh: false }); return held; };
        hold.l = hb(30, 620, 86, 76, '◀'); hold.r = hb(126, 620, 86, 76, '▶'); hold.b = hb(W - 330, 620, 96, 76, 'BLOCK');
        if (button(W - 224, 620, 100, 76, 'HIT', { theme: 'gold', size: 24 })) tap.atk = 1;
        if (button(W - 114, 620, 96, 76, 'POWER', { theme: pow >= 100 ? 'pink' : 'dark', size: 18, dis: pow < 100 })) tap.pow = 1;
      }
    }
  };
  return tk;
};

/* ========== TUG OF WAR: RASSA-KASHI ========== */
TASKS.tug = a => {
  const o = byId(a.opp[0]), D = G.D; let r = 0, t = 0, dur = 35, lastK = null, needle = 0, cd = 0, oH = rand(2.5, 4), msg = '', msgT = 0, tapSide = null, tapPow = false, shake = 0;
  const imp = .034 * (.75 + pstat('STR') * .05) * (G.pc.id === 'mary' ? 1.2 : 1), oF = (.2 + o.st.STR * .014) * D.ai;
  const tk = {
    stat: 'STR', opp: [o], controls: 'Alternate ◀ ▶ (A / D) fast · SPACE in the green zone = POWER HEAVE · or tap left/right halves', done: false, win: false,
    desc: 'Classic tug of war over the MUD PIT! Mash LEFT and RIGHT alternately to pull. Hit SPACE when the needle is in the GREEN zone for a huge heave. Drag ' + o.name + ' into the mud to win!',
    update(dt) {
      t += dt; cd -= dt; msgT -= dt; shake = Math.max(0, shake - dt); needle = (Math.sin(t * 3.1) + 1) / 2;
      let k = null; if (kp('ArrowLeft', 'KeyA')) k = 'L'; if (kp('ArrowRight', 'KeyD')) k = 'R'; if (tapSide) { k = tapSide; tapSide = null; }
      if (k) { if (k !== lastK) { r -= imp; lastK = k; sfx.tick(); } else { msg = 'ALTERNATE!'; msgT = .5; } }
      if ((kp('Space') || tapPow) && cd <= 0) { cd = 1.2; if (needle > .4 && needle < .6) { r -= imp * 6; msg = 'POWER HEAVE!'; msgT = .8; sfx.good(); hitFX(C.gold, .25); } else { r += imp * 1.5; msg = 'SLIPPED!'; msgT = .6; sfx.bad(); } }
      tapPow = false;
      const wob = .85 + .15 * Math.sin(t * 1.7 + 1) + .1 * Math.sin(t * 4.3);
      r += oF * .92 * wob * dt; oH -= dt; if (oH <= 0) { oH = rand(2.5, 4.5) / D.ai; r += .07 * D.ai; msg = o.name.toUpperCase() + ' HEAVES!'; msgT = .7; shake = .3; tone(140, .2, 'sawtooth', .05); }
      if (r <= -1 || r >= 1 || t >= dur) { tk.done = true; tk.win = r < 0; tk.winner = tk.win ? G.pc : o; tk.result = tk.win ? o.name + ' fell into the mud!' : 'SPLASH! You fell into the mud...'; const mx = tk.win ? 640 + 230 * (1 + Math.max(r, -1)) - 230 : 640; burst(640, 600, 50, { k: 'dot', c: ['#6b4a2a', '#8a5a34', '#4a3018'], g: 600, up: -320, smin: 80, smax: 360, rmin: 4, rmax: 9 }); sfx.splash(); }
    },
    draw(ph) {
      ctx.fillStyle = lg(0, 0, 0, 420, ['#5ab8ff', '#bfeaff']); ctx.fillRect(0, 0, W, 420);
      ctx.fillStyle = '#f7c948'; circ(1120, 120, 50); ctx.fill();
      blit('tug_bg', 0, 0, W, H, () => { ctx.fillStyle = lg(0, 380, 0, 720, ['#4fae45', '#2f7a30']); ctx.fillRect(0, 380, W, 340); const R = seeded(9); for (let i = 0; i < 900; i++) { ctx.strokeStyle = R() > .5 ? '#5fc055' : '#2a6a2a'; ctx.lineWidth = 1.5; const x = R() * W, y = 380 + R() * 340; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + R() * 4 - 2, y - 6); ctx.stroke(); } });
      ctx.fillStyle = '#2a0f52'; ctx.fillRect(0, 300, W, 90); for (let i = 0; i < 12; i++) { rr(20 + i * 106, 312, 90, 66, 8); ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fill(); } T('BIGG BOSS  ·  RASSA-KASHI', W / 2, 345, 30, C.gold, 'center', { w: 800, f: FH });
      ell(640, 600, 150, 46); fs(rg(640, 600, 10, 150, ['#8a5a34', '#5a3a1a', '#3a2410']), '#2a1a08', 4); for (let i = 0; i < 6; i++) { circ(580 + i * 24 + Math.sin(CLOCK * 2 + i) * 6, 598 + Math.sin(CLOCK * 3 + i * 2) * 10, 4 + Math.sin(CLOCK * 4 + i) * 2); fs('rgba(255,255,255,.12)'); }
      const sh = shake > 0 ? rand(-3, 3) : 0, px = 410 + r * 230 + sh, ox = 870 + r * 230 + sh;
      const ropeY = 520;
      ctx.strokeStyle = '#c9a26a'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(px - 60, ropeY + 6); ctx.quadraticCurveTo(640 + r * 230, ropeY + 10 + Math.sin(CLOCK * 30) * (shake > 0 ? 4 : 1), ox + 60, ropeY + 6); ctx.stroke();
      ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 2; ctx.setLineDash([8, 6]); ctx.stroke(); ctx.setLineDash([]);
      const cx = 640 + r * 230; ctx.fillStyle = C.red; ctx.beginPath(); ctx.moveTo(cx, ropeY); ctx.lineTo(cx - 12, ropeY + 34); ctx.lineTo(cx + 12, ropeY + 34); ctx.fill();
      drawChar(G.pc, px, 640, 1.3, { pose: 'lean', dir: 1, mood: r > .4 ? 'shock' : 'angry' });
      drawChar(o, ox, 640, 1.3, { pose: 'lean', dir: -1, mood: r < -.4 ? 'shock' : 'angry' });
      vsBars(G.pc, (1 - r) / 2, o, (1 + r) / 2, 'ROPE CONTROL');
      if (ph === 'play') {
        taskTimer(t, dur, 96);
        glass(W / 2 - 220, 150, 440, 80, { r: 16 }); T('POWER HEAVE (SPACE)', W / 2, 170, 14, C.gold, 'center', { w: 800 });
        const gx = W / 2 - 190; bar(gx, 188, 380, 22, 1, '#3a2a5a'); ctx.fillStyle = hexA(C.green, .8); ctx.fillRect(gx + 380 * .4, 188, 380 * .2, 22); const nx = gx + needle * 380; ctx.fillStyle = '#fff'; ctx.fillRect(nx - 3, 182, 6, 34); if (cd > 0) { ctx.fillStyle = 'rgba(0,0,0,.55)'; rr(gx, 188, 380, 22, 11); ctx.fill(); }
        if (msgT > 0) goldText(msg, W / 2, 268, 36, { grad: msg.includes('POWER') ? TEALGRAD : REDGRAD });
        if (button(W / 2 - 90, 660, 180, 52, 'HEAVE!', { theme: cd > 0 ? 'dark' : 'green', size: 22 })) tapPow = true;
        const tp = tapAny(); if (tp && tp.y > 120) { tapSide = tp.x < W / 2 ? 'L' : 'R'; emit({ k: 'ring', x: tp.x, y: tp.y, r: 8, grow: 120, c: C.teal, life: .3 }); }
        T('◀ TAP', 120, 690, 18, 'rgba(255,255,255,.6)', 'center', { w: 800 }); T('TAP ▶', W - 120, 690, 18, 'rgba(255,255,255,.6)', 'center', { w: 800 });
      }
    }
  };
  return tk;
};

/* ========== MUSICAL CHAIRS: KURSI KI JUNG ========== */
TASKS.chairs = a => {
  const D = G.D, CX = 640, CY = 450, RO = 250, RI = 118;
  const ps = [{ c: G.pc, pc: true }, ...a.opp.map(id => ({ c: byId(id) }))];
  ps.forEach((p, i) => { p.ang = i / ps.length * Math.PI * 2; p.out = false; p.seat = -1; p.wp = 0; p.react = 0; p.dir = 1; p.spd = p.pc ? 300 + pstat('REF') * 14 : (250 + p.c.st.REF * 11) * Math.sqrt(D.ai); place(p); });
  function place(p) { p.x = CX + Math.cos(p.ang) * RO; p.y = CY + Math.sin(p.ang) * RO * .55; }
  let chairs = [], phase = 'music', pt = 0, mlen = rand(2.5, 5.5), round = 1, elim = null, tx = null, ty = null;
  function setupChairs() { const n = ps.filter(p => !p.out).length - 1; chairs = []; for (let i = 0; i < n; i++) { const an = i / n * Math.PI * 2 + Math.PI / n; chairs.push({ x: CX + Math.cos(an) * RI, y: CY + Math.sin(an) * RI * .55, by: null }); } }
  setupChairs();
  const tk = {
    stat: 'REF', opp: a.opp.map(byId), controls: 'Wait for the BUZZER, then run with WASD / arrows or tap where to go', done: false, win: false,
    desc: 'Captaincy task! Everyone circles the chairs while the music plays. When the BUZZER sounds, rush to an empty chair. No chair = OUT. One chair is removed every round. Last one sitting becomes CAPTAIN!',
    update(dt) {
      pt += dt; const live = ps.filter(p => !p.out);
      if (phase === 'music') {
        live.forEach(p => { p.ang += dt * .8; place(p); p.wp += dt * 10; p.moving = true; p.dir = Math.sin(p.ang) > 0 ? -1 : 1; });
        if (Math.random() < dt * 3) emit({ k: 'note', s: pick(['♪', '♫']), x: rand(300, 980), y: rand(220, 420), vy: -50, vx: rand(-20, 20), c: pick(CONF), r: 26, life: 1.4 });
        if (pt >= mlen) { phase = 'rush'; pt = 0; music('off'); sfx.buzzer(); FX.flash = .3; FX.fcol = C.red; live.forEach(p => { p.react = p.pc ? 0 : rand(.14, .45) / D.ai; }); tx = null; }
      } else if (phase === 'rush') {
        const P = live.find(p => p.pc);
        if (P && P.seat < 0) {
          const mx = (kd('ArrowRight', 'KeyD') ? 1 : 0) - (kd('ArrowLeft', 'KeyA') ? 1 : 0), my = (kd('ArrowDown', 'KeyS') ? 1 : 0) - (kd('ArrowUp', 'KeyW') ? 1 : 0);
          if (tk.tp) { tx = tk.tp.x; ty = tk.tp.y; tk.tp = null; } if (IN.down && IN.y > 120) { tx = IN.x; ty = IN.y; }
          P.moving = false;
          if (mx || my) { const l = Math.hypot(mx, my); P.x += mx / l * P.spd * dt; P.y += my / l * P.spd * dt * .8; tx = null; P.moving = true; P.wp += dt * 12; if (mx) P.dir = mx; }
          else if (tx != null) { const dx = tx - P.x, dy = ty - P.y, d = Math.hypot(dx, dy); if (d > 4) { const m = Math.min(d, P.spd * dt); P.x += dx / d * m; P.y += dy / d * m; P.moving = true; P.wp += dt * 12; if (Math.abs(dx) > 2) P.dir = dx > 0 ? 1 : -1; } }
          P.x = clamp(P.x, 300, 980); P.y = clamp(P.y, 280, 620);
        }
        live.filter(p => !p.pc && p.seat < 0).forEach(p => {
          p.react -= dt; if (p.react > 0) { p.moving = false; return; }
          let best = null, bd = 1e9; chairs.forEach(ch => { if (ch.by) return; const d = Math.hypot(ch.x - p.x, ch.y - p.y); if (d < bd) { bd = d; best = ch; } });
          if (best) { const dx = best.x - p.x, dy = best.y - p.y, d = Math.hypot(dx, dy) || 1, m = Math.min(d, p.spd * dt); p.x += dx / d * m; p.y += dy / d * m; p.moving = true; p.wp += dt * 12; p.dir = dx > 0 ? 1 : -1; }
        });
        live.forEach(p => { if (p.seat >= 0) return; chairs.forEach((ch, i) => { if (!ch.by && p.seat < 0 && Math.hypot(ch.x - p.x, ch.y - p.y) < 26) { ch.by = p; p.seat = i; p.x = ch.x; p.y = ch.y; p.moving = false; if (p.pc) { sfx.good(); floatText('SEATED!', p.x, p.y - 150, C.green, 30); } else tone(500, .06, 'triangle', .04); } }); });
        if (chairs.every(ch => ch.by)) { elim = live.find(p => p.seat < 0); phase = 'elim'; pt = 0; if (elim) { elim.out = true; if (elim.pc) { tk.done = true; tk.win = false; tk.result = 'No chair for you! Out in round ' + round + '.'; const rest = ps.filter(p => !p.out); tk.winner = pick(rest).c; sfx.bad(); hitFX(); } else { floatText(elim.c.name + ' OUT!', elim.x, elim.y - 150, C.red, 30); sfx.stamp(); } } }
      } else if (phase === 'elim') {
        if (pt > 1.6) {
          const live2 = ps.filter(p => !p.out);
          if (live2.length <= 1) { tk.done = true; tk.win = !!(live2[0] && live2[0].pc); tk.winner = live2[0] ? live2[0].c : null; tk.result = tk.win ? 'Last one sitting! The captaincy is yours!' : 'Eliminated.'; return; }
          round++; live2.forEach((p, i) => { p.seat = -1; p.ang = i / live2.length * Math.PI * 2 + rand(0, .6); place(p); }); setupChairs(); phase = 'music'; pt = 0; mlen = rand(2.2, 5.8); music('chairs');
        }
      }
    },
    draw(ph) {
      stageBG('teal'); stageFX('teal');
      ell(CX, CY + 10, RO + 90, (RO + 90) * .55); fs(rg(CX, CY, 20, RO + 90, ['#1a6a7a', '#0b3a4a', '#062530']), C.gold, 5);
      ell(CX, CY + 10, RO, RO * .55); ctx.strokeStyle = 'rgba(247,201,72,.4)'; ctx.setLineDash([12, 10]); ctx.lineWidth = 3; ctx.stroke(); ctx.setLineDash([]);
      const items = [];
      chairs.forEach(ch => items.push({ y: ch.y - 1, d: () => { ctx.save(); ctx.translate(ch.x, ch.y + 4); ctx.scale(.55, .55); drawThrone(0, 0, 1, ch.by ? '#3ee08f' : '#7b3fe4'); ctx.restore(); } }));
      ps.forEach(p => { if (p.out && phase !== 'elim') return; if (p.out && p !== elim) return; items.push({ y: p.y, d: () => drawChar(p.c, p.x, p.y + (p.seat >= 0 ? -4 : 0), .85, { pose: p.seat >= 0 ? 'sit' : p.moving ? 'walk' : 'idle', wp: p.wp, dir: p.dir, mood: p.out ? 'sad' : phase === 'rush' ? 'shock' : 'happy', alpha: p.out ? .5 : 1, tag: p.pc ? 'YOU' : p.c.name, tagCol: p.pc ? C.teal : '#fff', tagSize: 11, glow: p.pc ? C.teal : null }) }); });
      items.sort((x, y) => x.y - y.y).forEach(i => i.d());
      glass(W / 2 - 200, 96, 400, 70, { r: 16 });
      if (phase === 'music') goldText('♪ MUSIC PLAYING ♪', W / 2, 131, 32, { grad: TEALGRAD });
      else if (phase === 'rush') { const s = 1 + Math.sin(CLOCK * 20) * .05; ctx.save(); ctx.translate(W / 2, 131); ctx.scale(s, s); goldText('SIT DOWN!!!', 0, 0, 40, { grad: REDGRAD }); ctx.restore(); }
      else T(elim ? elim.c.name + ' is OUT!' : '', W / 2, 131, 28, C.red, 'center', { w: 800, f: FH });
      T('ROUND ' + round + '  ·  ' + chairs.length + ' chair' + (chairs.length !== 1 ? 's' : '') + ' left', W / 2, 186, 16, C.dim, 'center', { w: 800 });
      if (ph === 'play') { const t = tapAny(); if (t) tk.tp = t; }
    }
  };
  return tk;
};

/* ========== BIRTHDAY CAKE TOWER (vs AI tower) ========== */
TASKS.cake = a => {
  const o = byId(a.opp[0]), D = G.D, goal = 10, lh = 26, base = 640;
  const mkS = cx => ({ cx, layers: [{ x: cx - 110, w: 220, c: 0 }], cur: { x: cx - 260, w: 220, dir: 1 }, placed: 0, fail: false, falls: [] });
  const P = mkS(330), A = mkS(950); let t = 0, dur = 45, aiT = 1.4, msg = '', msgT = 0;
  const spd = 190 + 70 * D.ai + G.week * 9, perfect = 4 + pstat('REF') * .6;
  function place(S, x, isP) {
    const p = S.layers[S.layers.length - 1], l = Math.max(x, p.x), r = Math.min(x + S.cur.w, p.x + p.w), ov = r - l, y = base - lh * (S.placed + 1);
    if (ov <= 3) { S.falls.push({ x, y, w: S.cur.w, vy: 0, c: S.placed + 1 }); S.fail = true; if (isP) { sfx.bad(); hitFX(); } return; }
    let nx = l, nw = ov;
    if (Math.abs(x - p.x) <= (isP ? perfect : 5)) { nx = p.x; nw = p.w; if (isP) { msg = 'PERFECT!'; msgT = .7; burst(nx + nw / 2, y, 12, { k: 'star', c: C.gold, smin: 40, smax: 160 }); sfx.good(); } }
    else { if (x < l) S.falls.push({ x, y, w: l - x, vy: 0, c: S.placed + 1 }); if (x + S.cur.w > r) S.falls.push({ x: r, y, w: x + S.cur.w - r, vy: 0, c: S.placed + 1 }); if (isP) sfx.hit(); }
    S.layers.push({ x: nx, w: nw, c: S.placed + 1 }); S.placed++; S.cur = { x: S.cur.dir > 0 ? S.cx - 270 : S.cx + 270 - nw, w: nw, dir: -S.cur.dir };
  }
  const tk = {
    stat: 'REF', opp: [o], controls: 'SPACE / click / tap to drop the moving layer', done: false, win: false,
    desc: 'It\'s a birthday in the house! Race ' + o.name + ' to build the tallest cake. Drop each sliding layer exactly on top of the last one; overhang gets sliced off. Miss completely and your tower collapses. First to ' + goal + ' layers, or the tallest cake after 45 seconds, wins!',
    update(dt) {
      t += dt; msgT -= dt;
      for (const S of [P, A]) { S.falls.forEach(f => { f.vy += 900 * dt; f.y += f.vy * dt; }); S.falls = S.falls.filter(f => f.y < 760); }
      if (!P.fail && P.placed < goal) { const c = P.cur; c.x += c.dir * spd * dt; if (c.x < P.cx - 270) { c.x = P.cx - 270; c.dir = 1; } if (c.x + c.w > P.cx + 270) { c.x = P.cx + 270 - c.w; c.dir = -1; } if (kp('Space', 'Enter') || tk.drop) place(P, c.x, true); }
      tk.drop = false;
      if (!A.fail && A.placed < goal) { aiT -= dt; if (aiT <= 0) { aiT = rand(1, 1.7) / D.ai; const p = A.layers[A.layers.length - 1], err = (rand(-1, 1) + rand(-1, 1)) * (32 - o.st.REF * 2.4) / D.ai; place(A, p.x + err, false); } }
      const pEnd = P.fail || P.placed >= goal, aEnd = A.fail || A.placed >= goal;
      if (P.placed >= goal || A.placed >= goal || (pEnd && aEnd) || t >= dur || (P.fail && A.placed > P.placed) || (A.fail && P.placed > A.placed && pEnd)) {
        if (!tk.done) { tk.done = true; tk.win = P.placed > A.placed || (P.placed === A.placed && P.layers[P.layers.length - 1].w > A.layers[A.layers.length - 1].w); tk.winner = tk.win ? G.pc : o; tk.result = 'Your cake: ' + P.placed + ' layers  ·  ' + o.name + ': ' + A.placed + ' layers'; }
      }
    },
    draw(ph) {
      stageBG('gold', false); stageFX('gold');
      for (const [S, c, isP] of [[P, G.pc, true], [A, o, false]]) {
        rr(S.cx - 280, base, 560, 30, 6); fs(lg(0, base, 0, base + 30, ['#8a5a34', '#5a3a1a']), OL, 2.5); ell(S.cx, base, 140, 12); fs('#f1f1f6', OL, 2);
        const lay = (x, w, y, ci) => { rr(x, y, w, lh - 2, 7); fs(lg(0, y, 0, y + lh, [shade(['#ff9fcf', '#ffe48a', '#8ff7ee', '#c9a6ff', '#ffb0ba', '#c4f9dc'][ci % 6], .1), ['#ff4fa0', '#f7c948', '#29e3d4', '#9b6bff', '#ff3d55', '#3ee08f'][ci % 6]]), OL, 2); ctx.fillStyle = '#fff'; rr(x + 2, y, w - 4, 6, 3); ctx.fill(); for (let k = 0; k < w / 16; k++) { ell(x + 8 + k * 16, y + 6, 4, 4 + (k % 2) * 3); ctx.fill(); } };
        S.layers.forEach((l, i) => { if (i > 0) lay(l.x, l.w, base - lh * i, l.c); });
        S.falls.forEach(f => lay(f.x, f.w, f.y, f.c));
        if (!S.fail && S.placed < goal && (isP || ph === 'play')) lay(S.cur.x, S.cur.w, base - lh * (S.placed + 1), S.placed + 1);
        if (S.placed >= goal) { const tl = S.layers[S.layers.length - 1]; for (let k = 0; k < 3; k++) { const cx = tl.x + tl.w * (k + 1) / 4, cy = base - lh * goal; ctx.fillStyle = '#fff'; ctx.fillRect(cx - 2, cy - 24, 4, 20); ell(cx, cy - 28 + Math.sin(CLOCK * 20 + k) * 1.5, 3, 6); ctx.fillStyle = '#ffb02e'; ctx.fill(); } }
        drawPortrait(c, S.cx - 230, 150, 30, { glow: isP ? C.teal : null }); T(isP ? 'YOU' : c.name, S.cx - 190, 140, 18, isP ? C.teal : '#fff', 'left', { w: 800 }); T(S.placed + ' / ' + goal + ' layers' + (S.fail ? '  ·  COLLAPSED!' : ''), S.cx - 190, 164, 15, S.fail ? C.red : C.gold, 'left', { w: 800 });
      }
      ctx.fillStyle = 'rgba(247,201,72,.35)'; ctx.fillRect(638, 200, 4, 480);
      if (msgT > 0) goldText(msg, P.cx, 220, 38, { grad: TEALGRAD });
      if (ph === 'play') { taskTimer(t, dur, 96); const tp = tapAny(); if (tp && tp.y > 120) tk.drop = true; }
    }
  };
  return tk;
};

/* ========== MISSION RATION (memory) ========== */
TASKS.ration = a => {
  const o = byId(a.opp[0]), D = G.D, qz = G.pc.id === 'qazi';
  const target = clamp(Math.round(3 + o.st.MND * .55 * D.ai + rand(-1, 1)), 4, 11), L = target + 1, seq = Array.from({ length: L }, () => ri(0, 3));
  const pads = [{ n: 'ATTA', c: '#e0334c', x: 330, y: 230 }, { n: 'DAL', c: '#f7a400', x: 650, y: 230 }, { n: 'CHAI', c: '#2fbf6b', x: 330, y: 450 }, { n: 'NAMAK', c: '#4f8cff', x: 650, y: 450 }];
  let round = 1, phase = 'wait', pt = 0, lit = -1, inp = 0, mist = 0, done = 0, pressT = 0, pressI = -1, lives = D.id === 'easy' ? 1 : 0, tapI = -1;
  const on = (qz ? .68 : .5) * (1.12 - D.ai * .12), gap = .2, lim = r => (2.2 + r * 1.0) * (qz ? 1.4 : 1) * (1 + (pstat('MND') - 5) * .05);
  function press(i) { if (phase !== 'input') return; pressI = i; pressT = .18; tone(300 + i * 140, .15, 'triangle', .06); if (seq[inp] === i) { inp++; if (inp === round) { done++; round++; burst(pads[i].x + 150, pads[i].y + 90, 14, { k: 'star', c: C.gold }); if (round > L) { tk.done = true; tk.win = true; } else { phase = 'wait'; pt = 0; } } } else fail(); }
  function fail() { sfx.bad(); hitFX(C.red, .25); mist++; if (mist > lives) { tk.done = true; tk.win = done >= L; } else { phase = 'wait'; pt = 0; toast('Wrong! One life used.', C.red); } }
  const tk = {
    stat: 'MND', opp: [o], controls: 'Click / tap the pads or press keys 1-4', done: false, win: false,
    desc: 'The house ration depends on YOU! Watch the grocery pads light up, then repeat the pattern. Every round adds one more item. ' + o.name + ' remembered ' + target + ' rounds. Beat that record to win the ration for your team!',
    update(dt) {
      pt += dt; pressT -= dt;
      if (phase === 'wait' && pt > .9) { phase = 'show'; pt = 0; }
      else if (phase === 'show') { const cyc = on + gap, i = Math.floor(pt / cyc); if (i >= round) { phase = 'input'; pt = 0; inp = 0; lit = -1; } else { const nl = (pt % cyc < on) ? seq[i] : -1; if (nl !== lit && nl >= 0) tone(300 + nl * 140, .18, 'triangle', .06); lit = nl; } }
      else if (phase === 'input') { lit = -1; if (pt > lim(round)) fail(); }
      if (tapI >= 0) { press(tapI); tapI = -1; }
      const m = { Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3, Numpad1: 0, Numpad2: 1, Numpad3: 2, Numpad4: 3 }; for (const k in m) if (kp(k)) press(m[k]);
      if (tk.done) { tk.winner = tk.win ? G.pc : o; tk.result = 'You remembered ' + done + ' rounds  ·  ' + o.name + '\'s record: ' + target; }
    },
    draw(ph) {
      stageBG('teal', false); stageFX('teal');
      glass(980, 230, 270, 370, { r: 18 }); drawPortrait(o, 1115, 310, 50, { mood: 'smirk' }); T(o.name.toUpperCase() + '\'S RECORD', 1115, 384, 15, C.dim, 'center', { w: 800 }); goldText(String(target), 1115, 430, 54); T('rounds', 1115, 466, 15, C.dim, 'center');
      T('YOU', 1115, 510, 15, C.teal, 'center', { w: 800 }); goldText(String(done), 1115, 548, 44, { grad: TEALGRAD });
      goldText(phase === 'show' ? 'WATCH...' : phase === 'input' ? 'YOUR TURN!' : 'GET READY', 640, 175, 38, { grad: phase === 'input' ? TEALGRAD : undefined });
      pads.forEach((p, i) => {
        const lt = lit === i || (pressT > 0 && pressI === i);
        ctx.save(); if (lt) { ctx.shadowColor = p.c; ctx.shadowBlur = 50; }
        rr(p.x, p.y, 300, 190, 24); fs(lt ? lg(0, p.y, 0, p.y + 190, [shade(p.c, .4), p.c]) : lg(0, p.y, 0, p.y + 190, [hexA(p.c, .3), hexA(p.c, .12)]), lt ? '#fff' : p.c, lt ? 6 : 4); ctx.restore();
        groceryIcon(i, p.x + 90, p.y + 95, lt ? 1.5 : 1.3); T(p.n, p.x + 205, p.y + 82, 30, '#fff', 'center', { w: 800, f: FH }); keyCap(p.x + 205, p.y + 124, String(i + 1));
        if (ph === 'play' && tapIn(p.x, p.y, 300, 190)) tapI = i;
      });
      T('Round ' + Math.min(round, L) + ' / ' + L + (lives ? '   ·   Spare life: ' + (lives - mist) : ''), 640, 674, 18, '#fff', 'center', { w: 800 });
      if (phase === 'input') bar(330, 652, 620, 10, 1 - pt / lim(round), pt / lim(round) > .7 ? C.red : C.teal);
    }
  };
  return tk;
};

/* ========== PHOTO SMASH (nomination task) ========== */
TASKS.punch = a => {
  const o = byId(a.opp[0]), D = G.D, sc = G.pc.id === 'scout'; let t = 0, dur = 25, pts = 0, ai = 0, sp = .3, slots = [];
  for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) slots.push({ x: 150 + i * 200, y: 200 + j * 150, f: null });
  const tk = {
    stat: 'REF', opp: [o], controls: 'Click / tap the photo frames', done: false, win: false,
    desc: 'Photos of housemates flash on the Wall of Fame. SMASH the red-framed RIVALS (+1). Do NOT smash green-framed ALLIES (-2). Golden Bigg Boss eyes are +3!' + (sc ? ' Scout: Kashvi\'s photo (gold heart) costs -3 and trust. Love\'s photos give +2 but cost trust.' : '') + ' Score more than ' + o.name + ' in 25 seconds.',
    update(dt) {
      t += dt; sp -= dt;
      ai += dt * (.55 + o.st.REF * .06) * D.ai * rand(.6, 1.4);
      if (sp <= 0 && t < dur - .5) {
        sp = rand(.28, .5) / Math.sqrt(D.ai); const free = slots.filter(s => !s.f); if (free.length) {
          const s = pick(free), r = Math.random(); let f;
          if (sc && r < .1) f = { ty: 'k', c: KASHVI }; else if (sc && r < .22 && G.alive.includes('love')) f = { ty: 'l', c: byId('love') };
          else if (r < .3) f = { ty: 'eye' }; else { const ids = aliveNPC(), al = ids.filter(id => G.allies.has(id) || G.bond[id] > 30), rv = ids.filter(id => !al.includes(id)); if (Math.random() < .3 && al.length) f = { ty: 'ally', c: byId(pick(al)) }; else f = { ty: 'rival', c: byId(pick(rv.length ? rv : ids)) }; }
          f.life = f.max = rand(1.1, 1.7) / D.ai; s.f = f;
        }
      }
      slots.forEach(s => { if (s.f) { s.f.life -= dt; if (s.f.life <= 0) s.f = null; } });
      if (tk.hit) { const s = tk.hit; tk.hit = null; const f = s.f; s.f = null; const cx = s.x + 80, cy = s.y + 60;
        let v = 0, m = '', col = C.green;
        if (f.ty === 'rival') { v = 1; m = '+1'; } else if (f.ty === 'eye') { v = 3; m = '+3 BIGG BOSS!'; col = C.gold; } else if (f.ty === 'ally') { v = -2; m = 'ALLY! -2'; col = C.red; addBond(f.c.id, -3); } else if (f.ty === 'k') { v = -3; m = 'KASHVI?! -3'; col = C.red; G.trust = Math.max(0, G.trust - 5); } else { v = 2; m = '+2 (trust -4)'; col = C.pink; G.trust = Math.max(0, G.trust - 4); }
        pts = Math.max(0, pts + v); floatText(m, cx, cy - 40, col, 28); burst(cx, cy, 18, { k: 'dot', c: ['#ffffff', '#c9d6ff', '#9aa6b8'], smin: 100, smax: 360, g: 500, rmin: 2, rmax: 5 }); v > 0 ? sfx.hit() : (sfx.bad(), hitFX(C.red, .2)); }
      if (t >= dur) { tk.done = true; tk.win = pts > Math.floor(ai); tk.winner = tk.win ? G.pc : o; tk.result = 'Your score: ' + pts + '  ·  ' + o.name + ': ' + Math.floor(ai); }
    },
    draw(ph) {
      stageBG('pink', false); stageFX('pink');
      glass(20, 20, 300, 70, { r: 16, noShadow: true }); drawPortrait(G.pc, 58, 55, 28); T('YOU', 96, 40, 16, C.teal, 'left', { w: 800 }); goldText(String(pts), 260, 58, 40, { grad: TEALGRAD });
      glass(W - 320, 20, 300, 70, { r: 16, noShadow: true }); drawPortrait(o, W - 58, 55, 28); T(o.name, W - 96, 40, 16, '#fff', 'right', { w: 800 }); goldText(String(Math.floor(ai)), W - 260, 58, 40, { grad: REDGRAD });
      if (ph === 'play') taskTimer(t, dur, 18);
      slots.forEach(s => {
        rr(s.x, s.y, 160, 120, 10); fs('rgba(10,4,24,.7)', 'rgba(247,201,72,.35)', 2);
        const f = s.f; if (!f) return; const k = f.life / f.max, sc2 = ease.back(clamp((f.max - f.life) * 6, 0, 1));
        const col = { rival: C.red, ally: C.green, eye: C.gold, k: C.gold, l: C.pink }[f.ty];
        ctx.save(); ctx.translate(s.x + 80, s.y + 60); ctx.scale(sc2, sc2); rr(-76, -56, 152, 112, 10); fs(lg(0, -56, 0, 56, ['#2a1050', '#12052a']), col, 5);
        if (f.ty === 'eye') { ctx.save(); ctx.scale(.42, .42); drawEye(0, 0, 1, CLOCK, false); ctx.restore(); }
        else { drawPortrait(f.c, 0, -6, 40, { ring: col }); T(f.c.name, 0, 44, 13, '#fff', 'center', { w: 800 }); if (f.ty === 'k') heartShape(48, -38, 12, C.gold, 10); if (f.ty === 'l') heartShape(48, -38, 12, C.pink, 10); if (f.ty === 'ally') T('ALLY', -50, -40, 12, C.green, 'center', { w: 800 }); }
        ctx.restore(); bar(s.x + 10, s.y + 126, 140, 6, k, col);
        if (ph === 'play' && !tk.done && tapIn(s.x, s.y, 160, 120)) tk.hit = s;
      });
      if (ph === 'play') { const tp = tapAny(); if (tp) { pts = Math.max(0, pts); tone(200, .04, 'square', .03); } }
    }
  };
  return tk;
};
