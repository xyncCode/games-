'use strict';
/* =========================================================
   main.js - scenes: title, chapter map, cinematic story
   panels, how-to, play, result, ending, credits
   ========================================================= */
const SAVE_KEY = 'krishna_leela_v1';
function cleanSave(s) {
  const d = { stars: {}, done: {}, fails: {}, voice: true };
  const obj = v => !!v && typeof v === 'object' && !Array.isArray(v);
  if (!obj(s)) return d; // never trust stored data: keep only well-formed fields
  const ok = k => typeof k === 'string' && k.length < 40 && k !== '__proto__';
  for (const k of ['stars', 'fails']) if (obj(s[k])) for (const [i, v] of Object.entries(s[k])) if (ok(i) && Number.isFinite(v) && v >= 0 && v < 1e4) d[k][i] = v;
  if (obj(s.done)) for (const [i, v] of Object.entries(s.done)) if (ok(i) && v) d.done[i] = 1;
  if (typeof s.voice === 'boolean') d.voice = s.voice;
  return d;
}
function loadSave() { try { return cleanSave(JSON.parse(localStorage.getItem(SAVE_KEY) || '{}')); } catch (e) { return cleanSave(null); } }
let SAVE = loadSave();
function save() { const j = JSON.stringify(SAVE); try { localStorage.setItem(SAVE_KEY, j); } catch (e) { } CG.call(sdk => sdk.data.setItem(SAVE_KEY, j)); }
VOICE.on = SAVE.voice !== false;

const S = { scene: 'title', t: 0, chId: null, cine: null, game: null, endT: 0, paused: false, trans: null, res: null, credT: 0 };
const ENGINE_NAME = { crossing: _t('River Crossing'), butter: _t('Makhan Heist'), chase: _t('Chase'), mortar: _t('Crawl & Pull'), herd: _t('Herding'), crane: _t('Boss Battle'), rhythm: _t('Rhythm Dance'), govardhan: _t('Shelter'), melody: _t('Melody'), handi: _t('Human Pyramid'), fire: _t('Rescue'), arena: _t('Wrestling Arena') };
const CTRL = {
  crossing: [[_t('Hold → / mouse'), _t('Wade forward')], [_t('Let go'), _t('Brace when a big wave (!) comes')]],
  butter: [[_t('Click a pot / ← →'), _t('Choose a pot')], [_t('Hold mouse / Space'), _t('Climb up & eat')], [_t('Let go'), _t('Duck when the anklets jingle')]],
  chase: [[_t('Space / click'), _t('Jump over pots & calves')], [_t('↓ / click the ground'), _t('Slide under washing lines')]],
  mortar: [[_t('← then →'), _t('Crawl (keep alternating)')], [_t('Click / Space'), _t('Pull in the gold zone')]],
  herd: [[_t('Mouse / arrows'), _t('Walk with Krishna')], [_t('The glow'), _t('Cows inside it follow the flute')], [_t('Gaushala'), _t('Lead them into the pen')]],
  crane: [[_t('Mouse / ← →'), _t('Dodge the red shadow')], [_t('Click / Space'), _t('Strike the stuck beak')]],
  rhythm: [[_t('Click a hood / 1–5'), _t('Hit as the ring closes')], ['A S D F G', _t('Also play the hoods')]],
  govardhan: [[_t('Mouse / ← →'), _t('Slide the hill')], [_t('Watch the wind'), _t('Rain slants sideways')], [_t('⚡ warning'), _t('Catch lightning on the hill')]],
  melody: [[_t('Watch & listen'), _t('Lotuses light up')], [_t('Click / 1–5'), _t('Play them back in order')]],
  handi: [[_t('Click / Space'), _t('Drop the climber when he is right on top')], [_t('Watch the sway'), _t('Wobbly stacks swing more')], [_t('Click / Space'), _t('Swing when the pot is above Kanha')]],
  fire: [[_t('Mouse / arrows'), _t('Walk with Krishna')], [_t('The glow'), _t('Cows inside it follow the flute')], [_t('Hold mouse / Space'), _t('Swallow the fire at the end')]],
  arena: [[_t('Space / click'), _t('Slip aside, then grab a tusk')], ['↓  /  ↑', _t('Duck punches / jump sweeps')], [_t('Click / Space'), _t('Strike Chanura')]],
};
/* phone / tablet wording for the how-to screen */
const CTRL_TOUCH = {
  crossing: [[_t('Hold the screen'), _t('Wade forward')], [_t('Let go'), _t('Brace when a big wave (!) comes')]],
  butter: [[_t('Tap a pot'), _t('Choose a pot')], [_t('Hold your finger'), _t('Climb up & eat')], [_t('Let go'), _t('Duck when the anklets jingle')]],
  chase: [[_t('JUMP button'), _t('Jump over pots & calves')], [_t('SLIDE button'), _t('Slide under washing lines')]],
  mortar: [[_t('◀ then ▶ buttons'), _t('Crawl (keep alternating)')], [_t('Tap'), _t('Pull in the gold zone')]],
  herd: [[_t('Drag your finger'), _t('Walk with Krishna')], [_t('The glow'), _t('Cows inside it follow the flute')], [_t('Gaushala'), _t('Lead them into the pen')]],
  crane: [[_t('Drag left / right'), _t('Dodge the red shadow')], [_t('Tap'), _t('Strike the stuck beak')]],
  rhythm: [[_t('Tap a hood'), _t('Hit as the ring closes')]],
  govardhan: [[_t('Drag left / right'), _t('Slide the hill')], [_t('Watch the wind'), _t('Rain slants sideways')], [_t('⚡ warning'), _t('Catch lightning on the hill')]],
  melody: [[_t('Watch & listen'), _t('Lotuses light up')], [_t('Tap the lotuses'), _t('Play them back in order')]],
  handi: [[_t('Tap'), _t('Drop the climber when he is right on top')], [_t('Watch the sway'), _t('Wobbly stacks swing more')], [_t('Tap'), _t('Swing when the pot is above Kanha')]],
  fire: [[_t('Drag your finger'), _t('Walk with Krishna')], [_t('The glow'), _t('Cows inside it follow the flute')], [_t('Hold your finger'), _t('Swallow the fire at the end')]],
  arena: [[_t('Tap'), _t('Slip aside, then grab a tusk')], [_t('▼ / ▲ buttons'), _t('Duck punches / jump sweeps')], [_t('Tap'), _t('Strike Chanura')]],
};
const tipOf = ch => (TOUCH && ch.tipT) || ch.tip;
const ctrlRows = e => (TOUCH && CTRL_TOUCH[e]) || CTRL[e] || [];
const HOWTO_POSE = { crossing: 'headcarry', butter: 'eat', chase: 'run', mortar: 'tug', herd: 'flute', crane: 'victory', rhythm: 'dance', govardhan: 'govardhan', melody: 'flute', handi: 'lift', fire: 'flute', arena: 'hold' };

/* ---------- transitions ---------- */
function go(fn) { if (S.trans) return; S.trans = { t: 0, fn, done: false }; }
function tickTrans(dt) { const tr = S.trans; if (!tr) return; tr.t += dt; if (!tr.done && tr.t >= .28) { tr.done = true; try { tr.fn(); } catch (e) { window.__lastErr = e.stack || String(e); console.error(e); } } if (tr.t >= .6) S.trans = null; }
function drawTrans() { const tr = S.trans; if (!tr) return; const a = tr.t < .28 ? tr.t / .28 : 1 - (tr.t - .28) / .32; ctx.fillStyle = `rgba(4,4,16,${clamp(a, 0, 1)})`; ctx.fillRect(0, 0, W, H); }

/* ---------- chapter flow ---------- */
function isUnlocked(id) { const i = ORDER.indexOf(id); return i === 0 || !!SAVE.done[ORDER[i - 1]] || !!SAVE.done[id]; }
function startChapter(id) {
  S.chId = id; const ch = CH[id]; S.game = null; S.res = null; PS = []; hush();
  music(ch.music || 'calm'); S.scene = 'cine';
  S.cine = { panels: ch.intro, i: 0, t: 0, chars: 0, title: ch, after: () => go(() => { S.scene = 'howto'; S.t = 0; hush(); }) }; buildPanel();
}
function playChapter() { const ch = CH[S.chId]; S.game = ENGINES[ch.engine](ch); S.scene = 'play'; S.endT = 0; S.paused = false; S.res = null; PS = []; music(ch.music || 'battle'); hush(); }
function nextChapter() { const i = ORDER.indexOf(S.chId); if (i + 1 < ORDER.length) startChapter(ORDER[i + 1]); else startEnding(); }
function startEnding() { hush(); music('calm'); S.scene = 'cine'; S.cine = { panels: ENDING, i: 0, t: 0, chars: 0, title: null, after: () => go(() => { S.scene = 'credits'; S.credT = 0; hush(); music('night'); }) }; buildPanel(); }
function recordResult(res) {
  if (res.win) CG.happy();
  const id = S.chId;
  if (res.win) { SAVE.stars[id] = Math.max(SAVE.stars[id] || 0, res.stars); SAVE.done[id] = 1; SAVE.fails[id] = 0; }
  else SAVE.fails[id] = (SAVE.fails[id] || 0) + 1;
  save();
}
function skipChapter() { SAVE.done[S.chId] = 1; save(); }

/* ---------- cinematic panels ---------- */
function buildPanel() {
  const c = S.cine, p = c.panels[c.i]; c.t = 0; c.chars = 0;
  c.actors = p.cast.map(([id, x, pose, dir, o = {}], k) => { const a = new Actor(o.look || id, x, o.y || GROUND + 14, { s: o.s || 1.22, pose, dir: dir || 1, mood: o.mood }); a.delay = .15 + k * .2; a.baseX = x; a.out = {}; if (o.weapon !== undefined) a.weapon = o.weapon; a.snap(); return a; });
  speak(p.text);
}
function twinTrees(x, y, s, t) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); arjunaTree(-44, 0, -.03, t); arjunaTree(44, 0, .04, t); ctx.restore(); }
function kaliyaProp(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.lineCap = 'round'; for (let k = 0; k < 2; k++) { ctx.beginPath(); for (let dx = -300; dx <= 300; dx += 20) { const yy = -10 + k * 30 + Math.sin(dx / 70 + t * 1.5 + k) * 12; dx === -300 ? ctx.moveTo(dx, yy) : ctx.lineTo(dx, yy); } ctx.lineWidth = 40 - k * 8; ctx.strokeStyle = '#173a40'; ctx.stroke(); ctx.lineWidth = 26 - k * 6; ctx.strokeStyle = '#24555c'; ctx.stroke(); }
  for (let i = 0; i < 5; i++) { const hx = (i - 2) * 120, hy = -210 - (i === 2 ? 30 : 0) + Math.abs(i - 2) * 10 + Math.sin(t * 2 + i) * 6; ctx.beginPath(); ctx.moveTo(hx * .3, -10); ctx.quadraticCurveTo(hx * .8, (hy - 10) / 2, hx, hy + 30); ctx.lineWidth = 34; ctx.strokeStyle = '#173a40'; ctx.stroke(); ctx.lineWidth = 24; ctx.strokeStyle = '#24555c'; ctx.stroke(); }
  for (let i = 0; i < 5; i++) { const hx = (i - 2) * 120, hy = -210 - (i === 2 ? 30 : 0) + Math.abs(i - 2) * 10 + Math.sin(t * 2 + i) * 6; nagaHood(hx, hy, i === 2 ? 58 : 50, t, { gem: i === 2 ? '#e0283a' : null, rot: (i - 2) * .12 }); }
  ctx.restore();
}
function drawProp(pr, t) {
  const [k, x, y, s = 1, o = {}] = pr;
  if (k === 'basket') drawBasket(x, y - 18 * s, s, t);
  else if (k === 'pot') { if (o.broken) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ell(0, 6, 60, 12); ctx.fillStyle = 'rgba(255,250,240,.9)'; ctx.fill(); ctx.fillStyle = '#a8501c'; for (let i = 0; i < 5; i++) { poly([[-46 + i * 20, 4], [-40 + i * 20, -14 - (i % 2) * 8], [-30 + i * 20, 6]]); ctx.fill(); } ctx.restore(); } else drawPot(x, y, s, { rope: o.rope || 120, full: 1 }); }
  else if (k === 'mortar') drawMortar(x, y, s);
  else if (k === 'twintrees') twinTrees(x, y, s, t);
  else if (k === 'cow') drawCow(x, y, s, t + x, { coat: o.coat || 0, dir: o.dir || -1, graze: o.graze || 0 });
  else if (k === 'crane') drawCrane(x, y + Math.sin(t * 1.6) * 10, s, t, { dir: -1 });
  else if (k === 'kaliya') kaliyaProp(x, y, s, t);
  else if (k === 'peacock') drawPeacock(x, y, s, t, { fan: o.fan || 0, dir: o.dir || -1 });
  else if (k === 'flames') { for (let i = 0; i < 5; i++) { const fx = x + (i - 2) * 46 * s, h = (70 + 40 * Math.sin(t * 7 + i * 1.7)) * s * (i % 2 ? .8 : 1.1); ctx.fillStyle = i % 2 ? '#ffb02e' : '#ff5a1f'; ctx.beginPath(); ctx.moveTo(fx - 26 * s, y); ctx.quadraticCurveTo(fx - 20 * s, y - h * .6, fx + 4 * Math.sin(t * 9 + i) * s, y - h); ctx.quadraticCurveTo(fx + 20 * s, y - h * .6, fx + 26 * s, y); ctx.fill(); ctx.fillStyle = '#ffe27a'; ctx.beginPath(); ctx.moveTo(fx - 10 * s, y); ctx.quadraticCurveTo(fx, y - h * .55, fx + 10 * s, y); ctx.fill(); } }
  else if (k === 'elephant') drawElephant(x, y, s, t, { dir: o.dir || -1 });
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
const ATTACHED = ['carried', 'govardhan'], FLYING = ['crane'];
function drawCine() {
  const c = S.cine, p = c.panels[c.i], z = 1 + Math.min(c.t, 12) * .005;
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2 - 96);
  drawBG(p.bg, c.t * 10, CLOCK);
  if (p.bg === 'yamuna_storm' || p.bg === 'storm') rainFX(CLOCK, .25, 110, .35, 4);
  p.props.filter(pr => !FLYING.includes(pr[0]) && !ATTACHED.includes(pr[0])).forEach(pr => { const q = pr.slice(); if (q[0] !== 'pot' || (q[4] && q[4].broken)) q[2] = Math.min(q[2], 630); drawProp(q, CLOCK); });
  for (const a of c.actors) { const e = clamp((c.t - a.delay) * 2.2, 0, 1); a.alpha = e; a.x = a.baseX - (1 - ease.out(e)) * 40 * a.dir; a.draw({ out: a.out }); }
  for (const pr of p.props.filter(q => ATTACHED.includes(q[0]))) {
    const [k, , , s = 1] = pr;
    if (k === 'carried') { const a = c.actors.find(a => a.pose === 'headcarry'); if (a && a.out.hF) { ctx.save(); ctx.globalAlpha = a.alpha; const bx = (a.out.hF[0] + a.out.hB[0]) / 2, by = Math.min(a.out.hF[1], a.out.hB[1]) + 2; drawShesha(bx - 6, by - 18, .62 * s * a.s / 1.05, CLOCK); drawBasket(bx, by, .95 * s * a.s / 1.05, CLOCK); ctx.restore(); } }
    if (k === 'govardhan') { const a = c.actors.find(a => a.pose === 'govardhan'); if (a && a.out.hF) { ctx.save(); ctx.globalAlpha = a.alpha; drawGovardhan(a.out.hF[0], a.out.hF[1] - 6, s, CLOCK); ctx.restore(); } }
  }
  p.props.filter(pr => FLYING.includes(pr[0])).forEach(pr => { const q = pr.slice(); q[2] += 56; drawProp(q, CLOCK); });
  ctx.restore();
  ctx.fillStyle = lg(0, 540, 0, 625, ['rgba(0,0,0,0)', '#000']); ctx.fillRect(0, 540, W, H - 540);
  vignette();
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, 34); ctx.fillRect(0, H - 22, W, 22);
  if (c.title && c.i === 0) { const a = clamp(Math.min(c.t * 2, (4.2 - c.t) * 1.5), 0, 1); if (a > 0) { ctx.save(); ctx.globalAlpha = a; T(_t('Leela ') + (ORDER.indexOf(S.chId) + 1) + '  ·  ' + PLACES[c.title.place], W / 2, 84, 20, '#ffe9b8', 'center', { w: 700, stroke: '#0a0418', sw: 4 }); goldText(c.title.title, W / 2, 134, 54); ctx.restore(); } }
  glass(100, 540, 1080, 150, { r: 22 });
  TW(p.text.slice(0, Math.floor(c.chars)), 134, 578, 1010, 22, '#fff1d6', 'left', { w: 600, lh: 30 });
  for (let i = 0; i < c.panels.length; i++) { circ(W / 2 - (c.panels.length - 1) * 9 + i * 18, 676, i === c.i ? 5 : 3.5); ctx.fillStyle = i === c.i ? '#ffd27a' : 'rgba(255,230,180,.35)'; ctx.fill(); }
  if (c.chars >= p.text.length) T(_t('▶ Click / Space'), 1150, 670, 16, `rgba(255,230,180,${.6 + .4 * Math.sin(CLOCK * 4)})`, 'right', { w: 700, sh: false });
  cineInput();
}

/* ---------- title ---------- */
let TITLE_CAST = null;
function drawTitle(dt) {
  drawBG('vrindavan', CLOCK * 6, CLOCK);
  if (!TITLE_CAST) { TITLE_CAST = [new Actor('balarama', 430, GROUND + 30, { s: 1.05, pose: 'cheer' }), new Actor('krishna', 640, GROUND + 30, { s: 1.12, pose: 'flute' }), new Actor('radha', 850, GROUND + 30, { s: 1.12, pose: 'namaste', dir: -1 })]; TITLE_CAST[0].weapon = null; }
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rg(640, 440, 20, 420, ['rgba(255,230,150,.35)', 'rgba(255,200,120,0)']); ctx.fillRect(0, 0, W, H); ctx.restore();
  drawCow(200, GROUND + 44, .95, CLOCK, { coat: 3, dir: 1, graze: .6 }); drawCow(1090, GROUND + 50, 1, CLOCK + 3, { coat: 0, dir: -1 }); drawCow(1010, GROUND + 60, .55, CLOCK + 1, { coat: 2, dir: -1, calf: 1 });
  drawPeacock(300, GROUND - 6, 1.1, CLOCK, { fan: .7 + .3 * Math.sin(CLOCK * .8), dir: 1 });
  TITLE_CAST.forEach(a => { a.update(dt); a.draw(); });
  if (Math.random() < dt * 2.5) floatText(pick(['♪', '♫']), 690 + rand(0, 40), GROUND - 140, pick(['#fff3b0', '#bfe8ff', '#ffd0f0']), 26);
  vignette();
  ctx.save(); ctx.fillStyle = lg(0, 0, 0, 260, ['rgba(8,6,30,.75)', 'rgba(8,6,30,0)']); ctx.fillRect(0, 0, W, 260); ctx.restore();
  goldText(LANG === 'hi' ? 'KRISHNA LEELA' : 'कृष्ण लीला', W / 2, 56, 40, { grad: SAFFGRAD });
  goldText(_t('KRISHNA LEELA'), W / 2, 122, 88);
  T(LANG === 'hi' ? 'दिव्य लीला' : 'T H E   D I V I N E   P L A Y', W / 2, 184, 22, '#ffe9b8', 'center', { w: 700, stroke: '#0a0418', sw: 4 });
  const done = ORDER.filter(id => SAVE.done[id]).length;
  if (button(W / 2 - 180, 600, 360, 64, done ? _t('Continue the Leela ▶') : _t('Begin the Leela ▶'), { theme: 'saffron', size: 24, sub: ORDER.length + _t(' stories of Krishna · ') + done + ' / ' + ORDER.length + _t(' played'), key: 'Enter' })) { sfx.conch(); go(() => { S.scene = 'map'; }); }
  if (button(20, 660, 200, 44, (VOICE.on ? _t('🔊 Narration ON') : _t('🔇 Narration OFF')), { theme: 'dark', size: 16 })) { VOICE.on = !VOICE.on; SAVE.voice = VOICE.on; save(); if (VOICE.on) speak(_t('Narration on.')); else hush(); }
  if (button(W - 220, 660, 200, 44, AU.muted ? _t('🔈 Sound OFF') : _t('🎵 Sound ON'), { theme: 'dark', size: 16 })) { AU.muted = !AU.muted; if (AU.muted) hush(); }
  if (button(W - 200, 20, 180, 46, LANG === 'hi' ? '🌐 English' : '🌐 हिंदी', { theme: 'dark', size: 18 })) { hush(); setLang(LANG === 'hi' ? 'en' : 'hi'); }
  T(_t('Inspired by the Bhagavata Purana · told with devotion'), W / 2, 700, 14, 'rgba(255,230,190,.75)', 'center', { w: 600, sh: false });
}

/* ---------- chapter map ---------- */
function drawMap() {
  drawBG('vrindavan', CLOCK * 4, CLOCK); ctx.fillStyle = 'rgba(6,4,24,.55)'; ctx.fillRect(0, 0, W, H);
  goldText(_t('The Leelas of Krishna'), W / 2, 50, 46);
  if (button(20, 20, 120, 42, _t('◀ Back'), { theme: 'dark', size: 17, key: 'Escape' })) go(() => { S.scene = 'title'; });
  const big = ORDER.length > 10, cols = big ? 6 : 5, tw = big ? 190 : 228, th = 214, gap = big ? 12 : 14, x0 = (W - (cols * tw + (cols - 1) * gap)) / 2, y0 = 100;
  ORDER.forEach((id, i) => {
    const ch = CH[id], x = x0 + (i % cols) * (tw + gap), y = y0 + Math.floor(i / cols) * (th + gap), un = isUnlocked(id), hov = un && hoverIn(x, y, tw, th);
    ctx.save(); if (!un) ctx.globalAlpha = .55; if (hov) { ctx.shadowColor = '#ffd27a'; ctx.shadowBlur = 24; }
    glass(x, y, tw, th, { r: 16, noShadow: !hov, c1: hov ? 'rgba(40,50,130,.95)' : undefined }); ctx.restore();
    ctx.save(); if (!un) ctx.globalAlpha = .55;
    circ(x + 26, y + 26, 16); ctx.fillStyle = '#3d5fae'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#f7c21a'; ctx.stroke(); T(String(i + 1), x + 26, y + 27, 16, '#fff', 'center', { w: 800, sh: false });
    T(PLACES[ch.place], x + 50, y + 26, 14, '#ffd27a', 'left', { w: 700, sh: false });
    const tl = wrapLines(ch.title, tw - 24, 21, 800); tl.slice(0, 2).forEach((l, k) => T(l, x + 14, y + 64 + k * 26, 21, '#fff1d6', 'left', { w: 800, sh: false }));
    T(ENGINE_NAME[ch.engine], x + 14, y + th - 74, 14, 'rgba(255,230,190,.85)', 'left', { w: 700, sh: false });
    TW(tipOf(ch), x + 14, y + th - 52, tw - 28, 11, 'rgba(255,230,190,.55)', 'left', { w: 500, lh: 13 });
    const st = SAVE.stars[id] || 0; for (let k = 0; k < 3; k++) T('★', x + tw - 20 - (2 - k) * 20, y + 26, 20, k < st ? '#ffd23f' : 'rgba(255,255,255,.2)', 'center', { w: 800, sh: false });
    if (!un) T('🔒', x + tw - 22, y + th - 22, 18, '#fff', 'center', { sh: false });
    else if (SAVE.done[id] && !st) T('skipped', x + tw - 14, y + th - 12, 12, 'rgba(255,200,160,.7)', 'right', { w: 700, sh: false });
    ctx.restore();
    if (un && tapIn(x, y, tw, th)) { sfx.click(); go(() => startChapter(id)); }
  });
  const total = ORDER.reduce((s, id) => s + (SAVE.stars[id] || 0), 0);
  T('★ ' + total + ' / ' + ORDER.length * 3, W - 30, 50, 20, '#ffd23f', 'right', { w: 800, stroke: '#0a0418', sw: 4 });
  const named = ORDER.filter(id => SAVE.stars[id] > 0).length;
  T(_t('🪈 Names of Krishna: ') + named + ' / ' + ORDER.length, W - 30, 78, 14, '#ffd27a', 'right', { w: 700, stroke: '#0a0418', sw: 3 });
  const next = ORDER.find(id => !SAVE.done[id] && isUnlocked(id));
  if (next) { if (button(W / 2 - 190, 580, 380, 56, (SAVE.done[ORDER[0]] ? _t('Continue: ') : _t('Begin: ')) + CH[next].title, { theme: 'saffron', size: 19, key: 'Enter' })) go(() => startChapter(next)); }
  else if (button(W / 2 - 190, 580, 380, 56, _t('Watch the Ending ▶'), { theme: 'saffron', size: 20, key: 'Enter' })) go(startEnding);
}

/* ---------- how-to ---------- */
let HOWTO_ACTOR = null;
function drawHowto(dt) {
  const ch = CH[S.chId];
  drawBG(ch.bg, 0, CLOCK); ctx.fillStyle = 'rgba(6,4,24,.55)'; ctx.fillRect(0, 0, W, H);
  glass(190, 90, 900, 540, { r: 26 });
  if (!HOWTO_ACTOR || HOWTO_ACTOR.id !== ch.hero || HOWTO_ACTOR.eng !== ch.engine) { HOWTO_ACTOR = new Actor(ch.hero, 330, 560, { s: ch.hero === 'krishna' ? 1.05 : 1.1, pose: HOWTO_POSE[ch.engine] || 'idle' }); HOWTO_ACTOR.eng = ch.engine; HOWTO_ACTOR.out = {}; if (ch.engine !== 'herd' && ch.engine !== 'melody') HOWTO_ACTOR.weapon = null; if (ch.engine === 'govardhan') HOWTO_ACTOR.dir = 1; }
  HOWTO_ACTOR.update(dt); HOWTO_ACTOR.draw({ out: HOWTO_ACTOR.out });
  const o = HOWTO_ACTOR.out;
  if (ch.engine === 'crossing' && o.hF) { const bx = (o.hF[0] + o.hB[0]) / 2, by = Math.min(o.hF[1], o.hB[1]) + 2; drawShesha(bx - 6, by - 18, .62, CLOCK); drawBasket(bx, by, .95, CLOCK); }
  if (ch.engine === 'butter') drawPot(330, 300, .9, { full: 1, rope: 160 });
  if (ch.engine === 'govardhan' && o.hF) drawGovardhan(o.hF[0], o.hF[1] - 6, .3, CLOCK);
  T(ENGINE_NAME[ch.engine].toUpperCase(), 480, 140, 18, '#ffd27a', 'left', { w: 800, sh: false });
  goldText(ch.title, 480, 186, 40, { al: 'left' });
  TW(tipOf(ch), 480, 240, 560, 21, '#fff1d6', 'left', { w: 600, lh: 29 });
  ctrlRows(ch.engine).forEach(([k, v], i) => { const y = 390 + i * 50; rr(480, y - 19, 230, 38, 10); ctx.fillStyle = 'rgba(255,220,150,.12)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,220,150,.45)'; ctx.lineWidth = 1.5; ctx.stroke(); T(k, 595, y + 1, 16, '#ffe9b8', 'center', { w: 800, sh: false }); T(v, 730, y + 1, 17, '#fff1d6', 'left', { w: 600, sh: false }); });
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
  if (g.res) { if (!S.res) { S.res = g.res; recordResult(g.res); } S.endT += dt; if (S.endT > (g.res.win ? 2.2 : 1.6)) { S.scene = 'result'; S.t = 0; if (g.res.win) speak(CH[S.chId].win); music(g.res.win ? 'joy' : 'sad'); } }
}
function drawPlayHUD() {
  const ch = CH[S.chId];
  T(ch.title, 20, 26, 20, '#ffe9b8', 'left', { w: 800, stroke: '#0a0418', sw: 4 });
  T(_t('Leela ') + (ORDER.indexOf(S.chId) + 1) + ' · ' + PLACES[ch.place], 20, 50, 13, 'rgba(255,220,170,.8)', 'left', { w: 700, stroke: '#0a0418', sw: 3 });
  if (!S.game.res && button(W - 64, 12, 50, 44, 'II', { theme: 'dark', size: 18 })) { S.paused = true; hush(); }
}
function drawPause() {
  ctx.fillStyle = 'rgba(4,4,16,.6)'; ctx.fillRect(0, 0, W, H);
  glass(W / 2 - 220, 140, 440, 430, { r: 24 }); goldText(_t('Paused'), W / 2, 196, 48);
  if (button(W / 2 - 160, 250, 320, 56, _t('Resume'), { theme: 'saffron', size: 22, key: ['Escape', 'KeyP', 'Enter'] })) S.paused = false;
  if (button(W / 2 - 160, 320, 320, 52, _t('Restart Chapter'), { theme: 'gold', size: 20 })) go(playChapter);
  if (button(W / 2 - 160, 386, 320, 52, VOICE.on ? _t('🔊 Narration ON') : _t('🔇 Narration OFF'), { theme: 'dark', size: 18 })) { VOICE.on = !VOICE.on; SAVE.voice = VOICE.on; save(); }
  if (button(W / 2 - 160, 452, 320, 52, _t('Quit to Chapters'), { theme: 'dark', size: 18 })) go(() => { S.scene = 'map'; S.game = null; music('calm'); });
  T(_t('M: sound on/off'), W / 2, 540, 15, 'rgba(255,230,190,.7)', 'center', { w: 600, sh: false });
}
function drawResult(dt) {
  S.t += dt; const g = S.game, r = S.res, ch = CH[S.chId];
  g.draw(); ctx.fillStyle = 'rgba(6,4,24,.62)'; ctx.fillRect(0, 0, W, H);
  const a = ease.back(S.t * 2.5); ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(.85 + .15 * a, .85 + .15 * a); ctx.translate(-W / 2, -H / 2);
  glass(W / 2 - 360, 110, 720, 500, { r: 28 });
  if (r.win) {
    goldText(_t('Leela Complete'), W / 2, 168, 50);
    for (let k = 0; k < 3; k++) { const on = k < r.stars, ap = clamp((S.t - .3 - k * .25) * 4, 0, 1), s = on ? .6 + .4 * ease.back(ap) : 1; ctx.save(); ctx.translate(W / 2 + (k - 1) * 90, 250 - (k === 1 ? 14 : 0)); ctx.scale(s, s); T('★', 0, 0, 82, on && ap > 0 ? '#ffd23f' : 'rgba(255,255,255,.16)', 'center', { w: 900, stroke: on && ap > 0 ? '#7a4a04' : null, sw: 6 }); ctx.restore(); if (on && Math.abs(S.t - .3 - k * .25) < dt) { sfx.chime(); sparks(W / 2 + (k - 1) * 90, 250, 16); } }
    TW(ch.win, W / 2 - 300, 330, 600, 21, '#fff1d6', 'left', { w: 600, lh: 30 });
    const nm = NAMES[S.chId]; if (nm) { const ap = clamp((S.t - 1.1) * 3, 0, 1); ctx.save(); ctx.globalAlpha = ap; T(_t('NAME EARNED'), W / 2, 452, 13, 'rgba(255,220,170,.75)', 'center', { w: 800, sh: false }); T(nm[0] + '  ·  ' + nm[1], W / 2, 480, 22, '#ffd23f', 'center', { w: 800, sh: false }); ctx.restore(); }
    const last = ORDER.indexOf(S.chId) === ORDER.length - 1;
    if (button(W / 2 - 300, 520, 270, 60, last ? _t('The Ending ▶') : _t('Continue ▶'), { theme: 'saffron', size: 22, key: ['Enter', 'Space'] })) CG.midgame(() => go(nextChapter));
    if (button(W / 2 - 14, 520, 150, 60, _t('Replay'), { theme: 'gold', size: 20 })) CG.midgame(() => go(playChapter));
    if (button(W / 2 + 150, 520, 150, 60, _t('Chapters'), { theme: 'dark', size: 18, key: 'Escape' })) go(() => { S.scene = 'map'; S.game = null; music('calm'); });
  } else {
    goldText(_t('Try Again'), W / 2, 168, 52, { grad: REDGRAD });
    TW(r.msg || _t('Do not lose heart.'), W / 2 - 300, 240, 600, 22, '#fff1d6', 'left', { w: 600, lh: 31 });
    T(_t('"Keep smiling and try once more, just like Kanha!"'), W / 2, 410, 18, '#ffd27a', 'center', { w: 600, sh: false });
    const fails = SAVE.fails[S.chId] || 0, canSkip = fails >= 3;
    if (button(W / 2 - 300, 520, 250, 60, _t('Try Again'), { theme: 'saffron', size: 22, key: ['Enter', 'Space'] })) CG.midgame(() => go(playChapter));
    if (button(W / 2 - 34, 520, 180, 60, _t('Skip Chapter'), { theme: 'gold', size: 18, dis: !canSkip })) { skipChapter(); CG.midgame(() => go(nextChapter)); }
    if (button(W / 2 + 162, 520, 140, 60, _t('Chapters'), { theme: 'dark', size: 18, key: 'Escape' })) go(() => { S.scene = 'map'; S.game = null; music('calm'); });
    if (!canSkip) T(_t('Skip unlocks after 3 tries (') + fails + ' / 3)', W / 2 + 56, 596, 13, 'rgba(255,220,190,.65)', 'center', { w: 600, sh: false });
  }
  ctx.restore();
  wisdom(S.chId, r.win);
}
function wisdom(id, win) {
  const sh = win && SHLOKA[id], f = FACTS[id]; if (!sh && !f) return;
  const ap = clamp((S.t - .8) * 2, 0, 1); ctx.save(); ctx.globalAlpha = ap;
  glass(W / 2 - 470, 626, 940, 80, { r: 18, c1: 'rgba(60,30,8,.9)', c2: 'rgba(30,14,4,.9)' });
  if (sh) { T('🕉 ' + sh[0], W / 2, 654, 19, '#ffd27a', 'center', { w: 700, sh: false }); T(sh[1], W / 2, 684, 15, 'rgba(255,240,220,.85)', 'center', { w: 500, sh: false }); }
  else { T(_t('DID YOU KNOW?'), W / 2 - 450, 646, 13, '#ffb347', 'left', { w: 800, sh: false }); TW(f, W / 2 - 450, 666, 900, 15, '#fff1d6', 'left', { w: 500, lh: 19 }); }
  ctx.restore();
}

/* ---------- credits ---------- */
function drawCredits(dt) {
  S.credT += dt; drawBG('raas', CLOCK * 5, CLOCK);
  ctx.fillStyle = 'rgba(6,4,24,.35)'; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 9; i++) drawLotus(100 + i * 135, 668 + (i % 2) * 10, 26, LOTUS_COL[i % 5]);
  const lines = [[_t('Jai Shri Krishna'), 64, 'g'], ['', 20], [_t('Thank you for playing Krishna Leela'), 26], ['', 16], [_t('The butter thief taught us joy.'), 22], [_t('The cowherd taught us care for every creature.'), 22], [_t('The flute player taught us love.'), 22], [_t('The lifter of Govardhan taught us to shelter others.'), 22], ['', 22], [_t('Inspired by the Bhagavata Purana'), 18], [_t('Characters are artistic depictions, made with devotion.'), 16]];
  let y = 120;
  for (const [l, s, k] of lines) { if (k === 'g') goldText(l, W / 2, y, s); else if (l) T(l, W / 2, y, s, '#fff1d6', 'center', { w: 600, stroke: '#0a0418', sw: 4 }); y += s * 1.5; }
  if (S.credT > 1.5 && button(W / 2 - 140, 560, 280, 56, _t('Back to Title'), { theme: 'saffron', size: 22, key: ['Enter', 'Escape'] })) go(() => { S.scene = 'title'; music('calm'); });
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
  ctx.fillStyle = '#06040f'; ctx.fillRect(0, 0, W, H);
  ctx.save();
  if (FX.shake > 0 && S.scene === 'play') ctx.translate(rand(-1, 1) * FX.shake * 16, rand(-1, 1) * FX.shake * 16);
  switch (S.scene) {
    case 'title': drawTitle(dt); break;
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
window.KL = { S, SAVE, startChapter, playChapter, startEnding, CH, ORDER, go };
addEventListener('pointerdown', () => { if (!STARTED) { STARTED = true; music('calm'); } });
addEventListener('keydown', () => { if (!STARTED) { STARTED = true; music('calm'); } });
document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); });
requestAnimationFrame(frame);
// on CrazyGames, progress lives in the SDK Data Module (synced to the player's account)
CG.init().then(() => { if (!CG.on) return; try { const v = CG.sdk.data.getItem(SAVE_KEY); if (v) { SAVE = cleanSave(JSON.parse(v)); VOICE.on = SAVE.voice !== false; } else save(); } catch (e) { console.warn('CrazyGames data', e); } });
