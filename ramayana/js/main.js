'use strict';
/* =========================================================
   main.js - scenes: title, hero select, chapter map,
   cinematic story panels, how-to, play, result, ending
   ========================================================= */
const SAVE_KEY = 'ramayana_path_of_dharma_v1';
function cleanSave(s) {
  const d = { stars: {}, done: {}, fails: {}, saga: 0, voice: true };
  const obj = v => !!v && typeof v === 'object' && !Array.isArray(v);
  if (!obj(s)) return d; // never trust stored data: keep only well-formed fields
  const ok = k => typeof k === 'string' && k.length < 40 && k !== '__proto__';
  for (const k of ['stars', 'fails']) if (obj(s[k])) for (const [i, v] of Object.entries(s[k])) if (ok(i) && Number.isFinite(v) && v >= 0 && v < 1e4) d[k][i] = v;
  if (obj(s.done)) for (const [i, v] of Object.entries(s.done)) if (ok(i) && v) d.done[i] = 1;
  if (Number.isFinite(s.saga) && s.saga >= 0 && s.saga < 100) d.saga = Math.floor(s.saga);
  if (typeof s.voice === 'boolean') d.voice = s.voice;
  return d;
}
function loadSave() { try { return cleanSave(JSON.parse(localStorage.getItem(SAVE_KEY) || '{}')); } catch (e) { return cleanSave(null); } }
let SAVE = loadSave();
function save() { const j = JSON.stringify(SAVE); try { localStorage.setItem(SAVE_KEY, j); } catch (e) { } CG.call(sdk => sdk.data.setItem(SAVE_KEY, j)); }
VOICE.on = SAVE.voice !== false;

const S = { scene: 'title', t: 0, hero: null, mode: 'hero', chId: null, cine: null, game: null, endT: 0, paused: false, trans: null, res: null, credT: 0 };
const ENGINE_NAME = { archery: _t('Archery'), trial: _t('Trial of Strength'), dialogue: _t('Choices of Dharma'), bridge: _t('Bridge Building'), diya: _t('Festival of Lights'), catch: _t('Gathering'), drop: _t('Jewel Trail'), trace: _t('Sacred Line'), brawl: _t('Battle'), flight: _t('Flight'), stealth: _t('Stealth'), runner: _t('Rooftop Run') };
const CTRL = {
  archery: [[_t('Mouse / drag'), _t('Aim the bow')], [_t('Hold, then release'), _t('Draw and shoot')], [_t('↑ ↓ + Space'), _t('Keyboard aiming')]],
  trial: [[_t('Tap / Space fast'), _t('Lift the bow')], [_t('Tap in the gold'), _t('Bend it')], [_t('Hold, release on red'), _t('Draw the string')]],
  dialogue: [[_t('Click / 1 2 3'), _t('Choose your words')], [_t('Click / Space'), _t('Continue')]],
  bridge: [[_t('Click / Space'), _t('Drop the stone')], [_t('Good timing'), _t('Land on the bridge end')]],
  diya: [[_t('Click or drag'), _t('Light diyas')], [_t('Arrows + Space'), _t('Keyboard')], [_t('Watch out'), _t('Wind gusts')]],
  catch: [[_t('Mouse / ← →'), _t('Move the basket')], [_t('Catch'), _t('Flowers & fruits')], [_t('Avoid'), _t('Anything marked ✖')]],
  drop: [[_t('Click / Space'), _t('Drop a jewel')], [_t('Drop early'), _t('Jewels fall forward')]],
  trace: [[_t('Hold & drag'), _t('Draw the line')], [_t('Arrow keys'), _t('Keyboard drawing')], [_t('Avoid'), _t('Purple illusions')]],
  brawl: [['← → / A D', _t('Move')], [_t('W / ↑ / Space'), _t('Jump')], [_t('Click / J'), _t('Strike')]],
  flight: [[_t('Mouse / ↑ ↓'), _t('Fly up & down')], [_t('Hold mouse / Space'), _t('Shrink (great leap)')]],
  stealth: [[_t('← → / hold mouse'), _t('Sneak')], [_t('Pillars & urns'), _t('Hide from lanterns')]],
  runner: [[_t('Space / click'), _t('Jump')], [_t('Again in mid-air'), _t('Double jump')]],
};
/* phone / tablet wording for the how-to screen */
const CTRL_TOUCH = {
  archery: [[_t('Drag'), _t('Aim the bow')], [_t('Hold, then release'), _t('Draw and shoot')]],
  trial: [[_t('Tap fast'), _t('Lift the bow')], [_t('Tap in the gold'), _t('Bend it')], [_t('Hold, release on red'), _t('Draw the string')]],
  dialogue: [[_t('Tap a choice'), _t('Choose your words')], [_t('Tap'), _t('Continue')]],
  bridge: [[_t('Tap'), _t('Drop the stone')], [_t('Good timing'), _t('Land on the bridge end')]],
  diya: [[_t('Tap or drag'), _t('Light diyas')], [_t('Watch out'), _t('Wind gusts')]],
  catch: [[_t('Drag'), _t('Move the basket')], [_t('Catch'), _t('Flowers & fruits')], [_t('Avoid'), _t('Anything marked ✖')]],
  drop: [[_t('Tap'), _t('Drop a jewel')], [_t('Drop early'), _t('Jewels fall forward')]],
  trace: [[_t('Hold & drag'), _t('Draw the line')], [_t('Avoid'), _t('Purple illusions')]],
  brawl: [[_t('◀ ▶ buttons'), _t('Move')], [_t('⤒ button'), _t('Jump')], [_t('⚔ button'), _t('Strike')]],
  flight: [[_t('Drag up / down'), _t('Fly up & down')], [_t('SHRINK button'), _t('Shrink (great leap)')]],
  stealth: [[_t('◀ ▶ buttons'), _t('Sneak')], [_t('Pillars & urns'), _t('Hide from lanterns')]],
  runner: [[_t('JUMP button'), _t('Jump')], [_t('Again in mid-air'), _t('Double jump')]],
};
const ctrlRows = e => (TOUCH && CTRL_TOUCH[e]) || CTRL[e] || [];

/* ---------- transitions ---------- */
function go(fn) { if (S.trans) return; S.trans = { t: 0, fn, done: false }; }
function tickTrans(dt) { const tr = S.trans; if (!tr) return; tr.t += dt; if (!tr.done && tr.t >= .28) { tr.done = true; try { tr.fn(); } catch (e) { window.__lastErr = e.stack || String(e); console.error(e); } } if (tr.t >= .6) S.trans = null; }
function drawTrans() { const tr = S.trans; if (!tr) return; const a = tr.t < .28 ? tr.t / .28 : 1 - (tr.t - .28) / .32; ctx.fillStyle = `rgba(8,2,2,${clamp(a, 0, 1)})`; ctx.fillRect(0, 0, W, H); }

/* ---------- chapter flow ---------- */
const heroOf = id => HEROES.find(h => h.id === id);
function chapterList() { return S.mode === 'saga' ? SAGA : heroOf(S.hero).ch; }
function isUnlocked(id) { const L = chapterList(), i = L.indexOf(id); if (S.mode === 'saga') return i <= SAVE.saga || !!SAVE.done[id]; return i === 0 || !!SAVE.done[L[i - 1]]; }
function startChapter(id) {
  S.chId = id; const ch = CH[id]; S.game = null; S.res = null; PS = []; hush();
  music(ch.music || 'calm'); S.scene = 'cine';
  S.cine = { panels: ch.intro, i: 0, t: 0, chars: 0, title: ch, after: () => go(() => { S.scene = 'howto'; S.t = 0; hush(); }) }; buildPanel();
}
function playChapter() { const ch = CH[S.chId]; S.game = ENGINES[ch.engine](ch); S.scene = 'play'; S.endT = 0; S.paused = false; S.res = null; PS = []; music(ch.music || 'battle'); hush(); }
function nextChapter() {
  const L = chapterList(), i = L.indexOf(S.chId);
  if (i + 1 < L.length) startChapter(L[i + 1]);
  else startEnding();
}
function startEnding() { hush(); music('joy'); S.scene = 'cine'; S.cine = { panels: ENDING, i: 0, t: 0, chars: 0, title: null, after: () => go(() => { S.scene = 'credits'; S.credT = 0; hush(); }) }; buildPanel(); }
function recordResult(res) {
  if (res.win) CG.happy();
  const id = S.chId;
  if (res.win) { SAVE.stars[id] = Math.max(SAVE.stars[id] || 0, res.stars); SAVE.done[id] = 1; SAVE.fails[id] = 0; if (S.mode === 'saga') SAVE.saga = Math.max(SAVE.saga, SAGA.indexOf(id) + 1); }
  else SAVE.fails[id] = (SAVE.fails[id] || 0) + 1;
  save();
}
function skipChapter() { const id = S.chId; SAVE.done[id] = 1; if (S.mode === 'saga') SAVE.saga = Math.max(SAVE.saga, SAGA.indexOf(id) + 1); save(); }

/* ---------- cinematic panels ---------- */
function buildPanel() {
  const c = S.cine, p = c.panels[c.i]; c.t = 0; c.chars = 0;
  c.actors = p.cast.map(([id, x, pose, dir, o = {}], k) => { const a = new Actor(o.look || id, x, o.y || GROUND + 14, { s: o.s || 1.22, pose, dir: dir || 1, mood: o.mood }); a.delay = .15 + k * .2; a.baseX = x; if (pose === 'bow') { a.aim = .1; a.drawAmt = .6; a.nocked = true; } if (o.weapon !== undefined) a.weapon = o.weapon; a.snap(); return a; });
  if (BG[p.bg] && !S.chId) music(BG[p.bg].music);
  speak(p.text);
}
function drawProp(pr, t) {
  const [k, x, y, s = 1, o = {}] = pr;
  if (k === 'shivabow') { ctx.save(); ctx.translate(x, y); rr(-170 * s, 0, 340 * s, 70 * s, 8); ctx.fillStyle = lg(0, 0, 0, 70 * s, ['#6a6a7a', '#2a2a36']); ctx.fill(); ctx.strokeStyle = '#c8890e'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore(); drawShivaBow(x, y - 6, s, 0, 0, t); }
  else if (k === 'brokenbow') drawShivaBow(x, y, s, 0, 1, t);
  else if (k === 'deer') drawDeer(x, y, s, t, { dir: -1, glimmer: 1 });
  else if (k === 'stone') drawSetuStone(x, y + Math.sin(t * 2) * 4, 120 * s, 46 * s, t);
  else if (k === 'pushpaka') drawPushpaka(x, y + Math.sin(t * 1.5) * 8, s, t);
  else if (k === 'diyas') { for (let i = 0; i < 11; i++) drawDiya(x - 450 + i * 90, y, 1.1 * s, t + i, true); }
  else if (k === 'hut') hut(x, y, s);
  else if (k === 'jatayu') { if (o.down) { ctx.save(); ctx.translate(x, y); ctx.rotate(.35); drawBird(0, 0, s, 1.2, { dir: -1 }); ctx.restore(); } else drawBird(x, y + Math.sin(t * 2) * 10, s, t, { dir: -1 }); }
  else if (k === 'yagna') drawYagna(x, y, s, t, 1);
  else if (k === 'kabandha') { const arms = [0, 1].map(i => ({ i, cut: 0, st: 'idle', sx: x - (i ? 40 : 110) * s, sy: y - (i ? 330 : 300) * s, hx: x - (i ? 300 : 420) * s, hy: y - (i ? 260 : 180) * s })); ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.translate(-x, -y); drawKabandha(x, y, 1, t, arms.map(a => Object.assign(a, { sx: x - (a.i ? 40 : 110), sy: y - (a.i ? 330 : 300), hx: x - (a.i ? 300 : 420) + Math.sin(t * 2 + a.i) * 20, hy: y - (a.i ? 260 : 170) }))); ctx.restore(); }
  else if (k === 'fire') drawFlame(x, y, s, t);
  else if (k === 'mountain') drawMountain(x, y + Math.sin(t * 1.4) * 6, s, t);
}
function updCine(dt) {
  const c = S.cine, p = c.panels[c.i]; c.t += dt; c.chars = Math.min(p.text.length, c.chars + dt * 46);
  c.actors.forEach(a => a.update(dt));
}
function cineInput() {
  const c = S.cine, p = c.panels[c.i];
  if (S.trans) return;
  if (button(W - 150, 44, 130, 40, _t('Skip ▶▶'), { theme: 'dark', size: 16, key: 'Escape' })) { hush(); c.after(); return; }
  const adv = kp('Space', 'Enter', 'ArrowRight') || (IN.tap && !IN.tap.used && (IN.tap.used = true));
  if (adv) { if (c.chars < p.text.length) c.chars = p.text.length; else if (c.i + 1 < c.panels.length) { c.i++; buildPanel(); sfx.click(); } else { hush(); c.after(); } }
}
function drawCine() {
  const c = S.cine, p = c.panels[c.i], z = 1 + Math.min(c.t, 12) * .005;
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2 - 96);
  drawBG(p.bg, c.t * 10, CLOCK);
  const flying = pr => ['pushpaka', 'jatayu', 'mountain'].includes(pr[0]) && !(pr[4] && pr[4].down);
  p.props.filter(pr => !flying(pr)).forEach(pr => { const q = pr.slice(); q[2] = Math.min(q[2], q[0] === 'shivabow' ? 634 - 72 * (q[3] || 1) : q[0] === 'brokenbow' ? 600 : 630); drawProp(q, CLOCK); });
  for (const a of c.actors) { const e = clamp((c.t - a.delay) * 2.2, 0, 1); a.alpha = e; a.x = a.baseX - (1 - ease.out(e)) * 40 * a.dir; a.draw(); }
  p.props.filter(flying).forEach(pr => { const q = pr.slice(); q[2] += 56; drawProp(q, CLOCK); });
  ctx.restore();
  ctx.fillStyle = lg(0, 540, 0, 625, ['rgba(0,0,0,0)', '#000']); ctx.fillRect(0, 540, W, H - 540);
  vignette();
  // letterbox
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, 34); ctx.fillRect(0, H - 22, W, 22);
  // chapter title card
  if (c.title && c.i === 0) { const a = clamp(Math.min(c.t * 2, (4.2 - c.t) * 1.5), 0, 1); if (a > 0) { ctx.save(); ctx.globalAlpha = a; T(KANDAS[c.title.kanda] + '  ·  ' + LOOK[c.title.hero].name, W / 2, 84, 20, '#ffe9b8', 'center', { w: 700, stroke: '#1a0604', sw: 4 }); goldText(c.title.title, W / 2, 134, 54); ctx.restore(); } }
  // narration box
  glass(100, 540, 1080, 150, { r: 22 });
  TW(p.text.slice(0, Math.floor(c.chars)), 134, 578, 1010, 22, '#fff1d6', 'left', { w: 600, lh: 30 });
  for (let i = 0; i < c.panels.length; i++) { circ(W / 2 - (c.panels.length - 1) * 9 + i * 18, 676, i === c.i ? 5 : 3.5); ctx.fillStyle = i === c.i ? '#ffd27a' : 'rgba(255,230,180,.35)'; ctx.fill(); }
  if (c.chars >= p.text.length) T(_t('▶ Click / Space'), 1150, 670, 16, `rgba(255,230,180,${.6 + .4 * Math.sin(CLOCK * 4)})`, 'right', { w: 700, sh: false });
  cineInput();
}

/* ---------- title ---------- */
let TITLE_CAST = null;
function drawTitle(dt) {
  drawBG('ayodhya', CLOCK * 6, CLOCK);
  if (!TITLE_CAST) TITLE_CAST = [new Actor('lakshmana', 360, GROUND + 30, { s: 1.15, pose: 'hold' }), new Actor('rama', 560, GROUND + 30, { s: 1.22, pose: 'bless' }), new Actor('sita', 720, GROUND + 30, { s: 1.15, pose: 'namaste', dir: -1 }), new Actor('hanuman', 920, GROUND + 30, { s: 1.12, pose: 'kneel', dir: -1 })];
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rg(640, 420, 20, 420, ['rgba(255,220,140,.35)', 'rgba(255,200,120,0)']); ctx.fillRect(0, 0, W, H); ctx.restore();
  TITLE_CAST.forEach(a => { a.update(dt); a.draw(); });
  vignette();
  ctx.save(); ctx.fillStyle = lg(0, 0, 0, 250, ['rgba(30,6,4,.75)', 'rgba(30,6,4,0)']); ctx.fillRect(0, 0, W, 250); ctx.restore();
  goldText(LANG === 'hi' ? 'RAMAYANA' : 'रामायण', W / 2, 56, 40, { grad: SAFFGRAD });
  goldText(_t('RAMAYANA'), W / 2, 122, 92);
  T(LANG === 'hi' ? 'धर्म का मार्ग' : 'T H E   P A T H   O F   D H A R M A', W / 2, 184, 22, '#ffe9b8', 'center', { w: 700, stroke: '#1a0604', sw: 4 });
  const bx = W / 2 - 170;
  if (button(bx - 190, 600, 340, 64, _t('Choose Your Hero'), { theme: 'saffron', size: 24, sub: _t('Rama · Sita · Lakshmana · Hanuman'), key: 'Enter' })) go(() => { S.scene = 'heroes'; });
  if (button(bx + 190, 600, 340, 64, _t('The Complete Ramayana'), { theme: 'gold', size: 22, sub: _t('23 chapters in story order') })) go(() => { S.mode = 'saga'; S.scene = 'map'; });
  if (button(20, 660, 200, 44, (VOICE.on ? _t('🔊 Narration ON') : _t('🔇 Narration OFF')), { theme: 'dark', size: 16 })) { VOICE.on = !VOICE.on; SAVE.voice = VOICE.on; save(); if (VOICE.on) speak(_t('Narration on.')); else hush(); }
  if (button(W - 220, 660, 200, 44, AU.muted ? _t('🔈 Sound OFF') : _t('🎵 Sound ON'), { theme: 'dark', size: 16 })) { AU.muted = !AU.muted; if (AU.muted) hush(); }
  if (button(W - 200, 20, 180, 46, LANG === 'hi' ? '🌐 English' : '🌐 हिंदी', { theme: 'dark', size: 18 })) { hush(); setLang(LANG === 'hi' ? 'en' : 'hi'); }
  T(_t('Inspired by Valmiki\'s Ramayana · told with reverence'), W / 2, 700, 14, 'rgba(255,230,190,.75)', 'center', { w: 600, sh: false });
}

/* ---------- hero select ---------- */
let HERO_ACTORS = null;
function drawHeroes(dt) {
  drawBG('court', 0, CLOCK); ctx.fillStyle = 'rgba(10,2,2,.45)'; ctx.fillRect(0, 0, W, H);
  goldText(_t('Choose Your Hero'), W / 2, 52, 50);
  if (button(20, 20, 120, 42, _t('◀ Back'), { theme: 'dark', size: 17, key: 'Escape' })) go(() => { S.scene = 'title'; });
  if (!HERO_ACTORS) HERO_ACTORS = HEROES.map(h => new Actor(h.id, 0, 0, { s: 1.22, pose: h.pose }));
  HEROES.forEach((h, i) => {
    const x = 30 + i * 310, y = 96, w = 290, hh = 600, hov = hoverIn(x, y, w, hh);
    ctx.save(); if (hov) { ctx.shadowColor = h.col; ctx.shadowBlur = 30; }
    glass(x, y, w, hh, { r: 22, b1: hov ? '#fff3c0' : '#ffe08a' }); ctx.restore();
    ctx.save(); rr(x + 8, y + 8, w - 16, 290, 16); ctx.clip(); ctx.fillStyle = rg(x + w / 2, y + 200, 10, 220, [hexA(h.col, .55), hexA(h.col, .05)]); ctx.fillRect(x, y, w, 300);
    const a = HERO_ACTORS[i]; a.x = x + w / 2 - 6; a.y = y + 292; a.pose = hov ? (h.id === 'sita' ? 'bless' : 'victory') : h.pose; a.update(dt); a.draw(); ctx.restore();
    goldText(h.name, x + w / 2, y + 328, 32);
    T(h.title, x + w / 2, y + 362, 16, '#ffd27a', 'center', { w: 700, sh: false });
    TW(h.desc, x + 22, y + 396, w - 44, 15, '#fff1d6', 'left', { w: 600, lh: 21 });
    const done = h.ch.filter(id => SAVE.done[id]).length, st = h.ch.reduce((s, id) => s + (SAVE.stars[id] || 0), 0);
    T(done + ' / ' + h.ch.length + _t(' chapters   ★ ') + st + ' / ' + h.ch.length * 3, x + w / 2, y + 520, 16, '#ffe9b8', 'center', { w: 800, sh: false });
    if (button(x + 30, y + 540, w - 60, 46, _t('Play as ') + h.name.replace(_t('Shri '), '').replace(_t('Mata '), ''), { theme: hov ? 'saffron' : 'gold', size: 18, key: 'Digit' + (i + 1) }) || tapIn(x, y, w, 500)) { sfx.conch(); go(() => { S.mode = 'hero'; S.hero = h.id; S.scene = 'map'; }); }
  });
}

/* ---------- chapter map ---------- */
function drawMap() {
  const saga = S.mode === 'saga', L = chapterList(), hero = saga ? null : heroOf(S.hero);
  drawBG(saga ? 'ashram' : hero.bg, CLOCK * 4, CLOCK); ctx.fillStyle = 'rgba(10,2,2,.5)'; ctx.fillRect(0, 0, W, H);
  goldText(saga ? _t('The Complete Ramayana') : _t('The Path of ') + hero.name.replace(_t('Shri '), '').replace(_t('Mata '), ''), W / 2, 50, 46);
  if (button(20, 20, 120, 42, _t('◀ Back'), { theme: 'dark', size: 17, key: 'Escape' })) go(() => { S.scene = saga ? 'title' : 'heroes'; });
  const big = L.length > (saga ? 24 : 8), cols = saga ? (big ? 7 : 6) : (big ? 5 : 4), tw = saga ? (big ? 170 : 195) : (big ? 236 : 280), th = saga ? 124 : (big ? 200 : 210), gap = saga ? (big ? 10 : 12) : (big ? 14 : 22), x0 = (W - (cols * tw + (cols - 1) * gap)) / 2, y0 = saga ? 104 : 120;
  L.forEach((id, i) => {
    const ch = CH[id], x = x0 + (i % cols) * (tw + gap), y = y0 + Math.floor(i / cols) * (th + gap), un = isUnlocked(id), hov = un && hoverIn(x, y, tw, th);
    ctx.save(); if (!un) ctx.globalAlpha = .55; if (hov) { ctx.shadowColor = '#ffd27a'; ctx.shadowBlur = 24; }
    glass(x, y, tw, th, { r: 16, noShadow: !hov, c1: hov ? 'rgba(130,40,20,.95)' : undefined }); ctx.restore();
    ctx.save(); if (!un) ctx.globalAlpha = .55;
    const hc = heroOf(ch.hero).col; circ(x + 26, y + 26, 16); ctx.fillStyle = hc; ctx.fill(); T(String(i + 1), x + 26, y + 27, 16, '#fff', 'center', { w: 800, sh: false });
    T(saga ? KANDAS[ch.kanda].replace(_t(' Kanda'), '') : KANDAS[ch.kanda], x + 50, y + 26, saga ? 12 : 14, '#ffd27a', 'left', { w: 700, sh: false });
    const tl = wrapLines(ch.title, tw - 24, saga ? 17 : 23, 800); tl.slice(0, 2).forEach((l, k) => T(l, x + 14, y + (saga ? 56 : 66) + k * (saga ? 20 : 28), saga ? 17 : 23, '#fff1d6', 'left', { w: 800, sh: false }));
    T((saga ? LOOK[ch.hero].name.replace(_t('Shri '), '').replace(_t('Mata '), '') + ' · ' : '') + ENGINE_NAME[ch.engine], x + 14, y + th - (saga ? 22 : 56), saga ? 12 : 15, 'rgba(255,230,190,.8)', 'left', { w: 600, sh: false });
    if (!saga) TW(ch.tip, x + 14, y + th - 34, tw - 28, 12, 'rgba(255,230,190,.55)', 'left', { w: 500, lh: 14 });
    const st = SAVE.stars[id] || 0; for (let k = 0; k < 3; k++) T('★', x + tw - 20 - (2 - k) * (saga ? 17 : 22), y + 26, saga ? 17 : 22, k < st ? '#ffd23f' : 'rgba(255,255,255,.2)', 'center', { w: 800, sh: false });
    if (!un) { if (saga) T('🔒', x + tw - 20, y + th - 22, 18, '#fff', 'center', { sh: false }); else T('🔒', x + tw / 2, y + th / 2 + 8, 30, '#fff', 'center', { sh: false }); }
    else if (SAVE.done[id] && !st) T('skipped', x + tw - 14, y + th - 14, 12, 'rgba(255,200,160,.7)', 'right', { w: 700, sh: false });
    ctx.restore();
    if (un && tapIn(x, y, tw, th)) { sfx.click(); go(() => startChapter(id)); }
  });
  if (!saga) { const next = L.find(id => !SAVE.done[id] && isUnlocked(id)); if (next && button(W / 2 - 160, 640, 320, 56, _t('Continue: ') + CH[next].title, { theme: 'saffron', size: 19, key: 'Enter' })) go(() => startChapter(next)); }
  else { const next = SAGA[Math.min(SAVE.saga, SAGA.length - 1)]; if (button(W / 2 - 170, 660, 340, 50, SAVE.saga ? _t('Continue the Story ▶') : _t('Begin the Story ▶'), { theme: 'saffron', size: 20, key: 'Enter' })) go(() => startChapter(next)); }
}

/* ---------- how-to ---------- */
let HOWTO_ACTOR = null;
function drawHowto(dt) {
  const ch = CH[S.chId];
  drawBG(ch.bg, 0, CLOCK); ctx.fillStyle = 'rgba(10,2,2,.55)'; ctx.fillRect(0, 0, W, H);
  glass(190, 90, 900, 540, { r: 26 });
  if (!HOWTO_ACTOR || HOWTO_ACTOR.id !== ch.hero) HOWTO_ACTOR = new Actor(ch.hero, 330, 560, { s: 1.25, pose: 'hold' });
  HOWTO_ACTOR.pose = ['rama', 'lakshmana'].includes(ch.hero) && ch.engine === 'archery' ? 'bow' : ch.hero === 'sita' ? 'namaste' : 'hold';
  if (HOWTO_ACTOR.pose === 'bow') { HOWTO_ACTOR.aim = .25; HOWTO_ACTOR.drawAmt = .5 + .5 * Math.sin(CLOCK * 2); HOWTO_ACTOR.nocked = true; }
  HOWTO_ACTOR.update(dt); HOWTO_ACTOR.draw();
  T(ENGINE_NAME[ch.engine].toUpperCase(), 480, 140, 18, '#ffd27a', 'left', { w: 800, sh: false });
  goldText(ch.title, 480, 186, 42, { al: 'left' });
  TW(ch.tip, 480, 240, 560, 21, '#fff1d6', 'left', { w: 600, lh: 29 });
  ctrlRows(ch.engine).forEach(([k, v], i) => { const y = 380 + i * 50; rr(480, y - 19, 230, 38, 10); ctx.fillStyle = 'rgba(255,220,150,.12)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,220,150,.45)'; ctx.lineWidth = 1.5; ctx.stroke(); T(k, 595, y + 1, 16, '#ffe9b8', 'center', { w: 800, sh: false }); T(v, 730, y + 1, 18, '#fff1d6', 'left', { w: 600, sh: false }); });
  const f = SAVE.fails[S.chId] || 0; if (f) T(_t('Attempts so far: ') + f, 480, 548, 15, 'rgba(255,200,170,.75)', 'left', { w: 600, sh: false });
  if (button(780, 556, 280, 56, _t('Begin ▶'), { theme: 'saffron', size: 24, key: ['Enter', 'Space'] })) go(playChapter);
  if (button(20, 20, 150, 42, _t('◀ Chapters'), { theme: 'dark', size: 17, key: 'Escape' })) go(() => { S.scene = 'map'; });
}

/* ---------- play / pause / result ---------- */
function updPlay(dt) {
  const g = S.game;
  if (S.paused) return;
  if (kp('Escape', 'KeyP') && !g.res) { S.paused = true; hush(); IN.pressed.delete('Escape'); IN.pressed.delete('KeyP'); return; }
  g.update(dt);
  if (g.res) { if (!S.res) { S.res = g.res; recordResult(g.res); } S.endT += dt; if (S.endT > (g.res.win ? 2.2 : 1.6)) { S.scene = 'result'; S.t = 0; if (g.res.win) speak(CH[S.chId].win); } }
}
function drawPlayHUD() {
  const ch = CH[S.chId];
  T(ch.title, 20, 26, 20, '#ffe9b8', 'left', { w: 800, stroke: '#1a0604', sw: 4 });
  T(KANDAS[ch.kanda], 20, 50, 13, 'rgba(255,220,170,.8)', 'left', { w: 700, stroke: '#1a0604', sw: 3 });
  if (!S.game.res && button(W - 64, 12, 50, 44, 'II', { theme: 'dark', size: 18 })) { S.paused = true; hush(); }
}
function drawPause() {
  ctx.fillStyle = 'rgba(8,2,2,.6)'; ctx.fillRect(0, 0, W, H);
  glass(W / 2 - 220, 140, 440, 430, { r: 24 }); goldText(_t('Paused'), W / 2, 196, 48);
  if (button(W / 2 - 160, 250, 320, 56, _t('Resume'), { theme: 'saffron', size: 22, key: ['Escape', 'KeyP', 'Enter'] })) S.paused = false;
  if (button(W / 2 - 160, 320, 320, 52, _t('Restart Chapter'), { theme: 'gold', size: 20 })) go(playChapter);
  if (button(W / 2 - 160, 386, 320, 52, VOICE.on ? _t('🔊 Narration ON') : _t('🔇 Narration OFF'), { theme: 'dark', size: 18 })) { VOICE.on = !VOICE.on; SAVE.voice = VOICE.on; save(); }
  if (button(W / 2 - 160, 452, 320, 52, _t('Quit to Chapters'), { theme: 'dark', size: 18 })) go(() => { S.scene = 'map'; S.game = null; music('calm'); });
  T(_t('M: sound on/off'), W / 2, 540, 15, 'rgba(255,230,190,.7)', 'center', { w: 600, sh: false });
}
function drawResult(dt) {
  S.t += dt; const g = S.game, r = S.res, ch = CH[S.chId];
  g.draw(); ctx.fillStyle = 'rgba(10,2,2,.62)'; ctx.fillRect(0, 0, W, H);
  const a = ease.back(S.t * 2.5); ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(.85 + .15 * a, .85 + .15 * a); ctx.translate(-W / 2, -H / 2);
  glass(W / 2 - 360, 110, 720, 500, { r: 28 });
  if (r.win) {
    goldText(_t('Chapter Complete'), W / 2, 168, 50);
    for (let k = 0; k < 3; k++) { const on = k < r.stars, ap = clamp((S.t - .3 - k * .25) * 4, 0, 1), s = on ? .6 + .4 * ease.back(ap) : 1; ctx.save(); ctx.translate(W / 2 + (k - 1) * 90, 250 - (k === 1 ? 14 : 0)); ctx.scale(s, s); T('★', 0, 0, 82, on && ap > 0 ? '#ffd23f' : 'rgba(255,255,255,.16)', 'center', { w: 900, stroke: on && ap > 0 ? '#7a4a04' : null, sw: 6 }); ctx.restore(); if (on && Math.abs(S.t - .3 - k * .25) < dt) { sfx.chime(); sparks(W / 2 + (k - 1) * 90, 250, 16); } }
    TW(ch.win, W / 2 - 300, 330, 600, 21, '#fff1d6', 'left', { w: 600, lh: 30 });
    const L = chapterList(), last = L.indexOf(S.chId) === L.length - 1;
    if (button(W / 2 - 300, 520, 270, 60, last ? _t('The Ending ▶') : _t('Continue ▶'), { theme: 'saffron', size: 22, key: ['Enter', 'Space'] })) CG.midgame(() => go(nextChapter));
    if (button(W / 2 - 14, 520, 150, 60, _t('Replay'), { theme: 'gold', size: 20 })) CG.midgame(() => go(playChapter));
    if (button(W / 2 + 150, 520, 150, 60, _t('Chapters'), { theme: 'dark', size: 18, key: 'Escape' })) go(() => { S.scene = 'map'; S.game = null; music('calm'); });
    wisdom(S.chId, true);
  } else {
    goldText(_t('Try Again'), W / 2, 168, 52, { grad: REDGRAD });
    TW(r.msg || _t('Do not lose heart.'), W / 2 - 300, 240, 600, 22, '#fff1d6', 'left', { w: 600, lh: 31 });
    T(_t('"Dharma protects those who protect dharma."'), W / 2, 410, 18, '#ffd27a', 'center', { w: 600, sh: false });
    const fails = SAVE.fails[S.chId] || 0, canSkip = fails >= 3;
    if (button(W / 2 - 300, 520, 250, 60, _t('Try Again'), { theme: 'saffron', size: 22, key: ['Enter', 'Space'] })) CG.midgame(() => go(playChapter));
    if (button(W / 2 - 34, 520, 180, 60, _t('Skip Chapter'), { theme: 'gold', size: 18, dis: !canSkip })) { skipChapter(); CG.midgame(() => go(nextChapter)); }
    if (button(W / 2 + 162, 520, 140, 60, _t('Chapters'), { theme: 'dark', size: 18, key: 'Escape' })) go(() => { S.scene = 'map'; S.game = null; music('calm'); });
    if (!canSkip) T(_t('Skip unlocks after 3 tries (') + fails + ' / 3)', W / 2 + 56, 596, 13, 'rgba(255,220,190,.65)', 'center', { w: 600, sh: false });
    wisdom(S.chId, false);
  }
  ctx.restore();
}
function wisdom(id, win) {
  const sh = win && SHLOKA[id], f = FACTS[id]; if (!sh && !f) return;
  glass(W / 2 - 420, 622, 840, 86, { r: 20, noShadow: true, lw: 2 });
  if (sh) { T('ॐ  ' + sh[0], W / 2, 648, 19, '#ffd27a', 'center', { w: 800, f: 'Georgia, serif', sh: false }); TW(sh[1], W / 2, 676, 780, 15, '#fff1d6', 'center', { w: 600, lh: 18 }); }
  else { T(_t('DID YOU KNOW?'), W / 2 - 390, 646, 14, '#ffd27a', 'left', { w: 900, sh: false }); TW(f, W / 2 - 390, 668, 780, 15, '#fff1d6', 'left', { w: 600, lh: 19 }); }
}

/* ---------- credits ---------- */
function drawCredits(dt) {
  S.credT += dt; drawBG('ayodhya_night', CLOCK * 5, CLOCK);
  for (let i = 0; i < 15; i++) drawDiya(80 + i * 80, 680, 1, CLOCK + i, true);
  const lines = [[_t('Jai Shri Ram'), 64, 'g'], ['', 20], [_t('Thank you for walking the Path of Dharma'), 26], ['', 16], [_t('Rama taught us truth.'), 22], [_t('Sita taught us courage.'), 22], [_t('Lakshmana taught us loyalty.'), 22], [_t('Hanuman taught us devotion.'), 22], ['', 22], [_t('Inspired by the Ramayana of Maharshi Valmiki'), 18], [_t('Characters are artistic depictions, made with reverence.'), 16]];
  let y = 140 - Math.max(0, S.credT - 6) * 0;
  for (const [l, s, k] of lines) { if (k === 'g') goldText(l, W / 2, y, s); else if (l) T(l, W / 2, y, s, '#fff1d6', 'center', { w: 600, stroke: '#1a0604', sw: 4 }); y += s * 1.5; }
  if (S.credT > 1.5 && button(W / 2 - 140, 570, 280, 56, _t('Back to Title'), { theme: 'saffron', size: 22, key: ['Enter', 'Escape'] })) go(() => { S.scene = 'title'; music('court'); });
  if (Math.random() < dt * 3) petals(rand(100, W - 100), -10, 6);
}

/* ---------- main loop ---------- */
let LAST = performance.now(), STARTED = false;
function update(dt) {
  tickTrans(dt);
  FX.shake = Math.max(0, FX.shake - dt); FX.flash = Math.max(0, FX.flash - dt);
  updParts(dt);
  if (!S.trans || S.trans.done) {
    if (S.scene === 'cine') updCine(dt);
    else if (S.scene === 'play') updPlay(dt);
  }
}
function render(dt) {
  ctx = MAIN; ctx.setTransform(K, 0, 0, K, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#100404'; ctx.fillRect(0, 0, W, H);
  ctx.save();
  if (FX.shake > 0 && S.scene === 'play') ctx.translate(rand(-1, 1) * FX.shake * 16, rand(-1, 1) * FX.shake * 16);
  switch (S.scene) {
    case 'title': drawTitle(dt); break;
    case 'heroes': drawHeroes(dt); break;
    case 'map': drawMap(); break;
    case 'cine': drawCine(); break;
    case 'howto': drawHowto(dt); break;
    case 'play': S.game.draw(); drawPlayHUD(); break;
    case 'result': drawResult(dt); break;
    case 'credits': drawCredits(dt); break;
  }
  drawParts();
  ctx.restore();
  if (S.scene === 'play' && S.paused) drawPause();
  if (FX.flash > 0) { ctx.save(); ctx.globalAlpha = clamp(FX.flash * 1.4, 0, .7); ctx.fillStyle = FX.fcol; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  drawToasts(dt);
  drawTrans();
}
function tick(dt) {
  if (CG.inAd) { endInputFrame(); return; }
  try { CLOCK += dt; musicTick(); update(dt); render(dt); CG.track(S.scene === 'play' && !S.paused && !S.res); }
  catch (e) { window.__lastErr = (e && e.stack) || String(e); console.error(e); try { if (MAIN.reset) MAIN.reset(); } catch (_) { } }
  endInputFrame();
}
function frame(now) { const dt = Math.min(.05, Math.max(0, (now - LAST) / 1000)); LAST = now; tick(dt); requestAnimationFrame(frame); }
window.step = (n = 1, dt = 1 / 60) => { for (let i = 0; i < n; i++) tick(dt); };
window.RM = { S, SAVE, startChapter, playChapter, CH, go };
addEventListener('pointerdown', () => { if (!STARTED) { STARTED = true; music('court'); } });
addEventListener('keydown', () => { if (!STARTED) { STARTED = true; music('court'); } });
document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); });
requestAnimationFrame(frame);
// on CrazyGames, progress lives in the SDK Data Module (synced to the player's account)
CG.init().then(() => { if (!CG.on) return; try { const v = CG.sdk.data.getItem(SAVE_KEY); if (v) { SAVE = cleanSave(JSON.parse(v)); VOICE.on = SAVE.voice !== false; } else save(); } catch (e) { console.warn('CrazyGames data', e); } });
