'use strict';
/* =========================================================
   game.js - game state, weekly flow, screens
   ========================================================= */
const SC = {};
let G = null, scene = null, sceneName = '';
const TR = { a: 0, dir: 0, next: null };
function setScene(n, arg) { sceneName = n; scene = SC[n]; scene.t = 0; if (scene.enter) scene.enter(arg); }
function go(n, arg) { if (TR.dir) return; TR.dir = 1; TR.a = 0; TR.next = [n, arg]; sfx.whoosh(); }

/* ---------- state helpers ---------- */
const pstat = k => G.st[k];
function addFame(id, v) { G.fame[id] = clamp((G.fame[id] || 0) + v, 0, 100); }
function addBond(id, v) { if (G.bond[id] == null) return; G.bond[id] = clamp(G.bond[id] + v, -100, 100); }
const aliveNPC = () => G.alive.filter(id => id !== G.pc.id);
function saveWin() { try { const w = wins(); w[G.pc.id] = Math.max(w[G.pc.id] || 0, { easy: 1, hard: 2, pro: 3 }[G.D.id]); localStorage.setItem('bbw_wins', JSON.stringify(w)); } catch (e) {} CG.push(); }
function wins() { const o = {}; try { const w = JSON.parse(localStorage.getItem('bbw_wins') || '{}'); if (w && typeof w === 'object' && !Array.isArray(w)) for (const id of CAST.map(c => c.id)) if (Number.isFinite(w[id]) && w[id] >= 1 && w[id] <= 3) o[id] = w[id]; } catch (e) { } return o; }

function newGame(pcId, dId) {
  const pc = byId(pcId), D = DIFF[dId];
  G = { pc, D, week: 1, apMax: D.ap, ap: D.ap, st: Object.assign({}, pc.st), fame: {}, bond: {}, nnb: {}, alive: CAST.map(c => c.id), allies: new Set(), captain: null, lives: D.lives + (pc.id === 'mahhi' ? 1 : 0), trust: 70, token: false, evicted: [], tasksWon: 0, tasksPlayed: 0, lastTask: null, weekStats: {} };
  CAST.forEach(c => { G.fame[c.id] = c.id === pc.id ? 40 : clamp(26 + c.st.CHR * 3 + rand(-8, 8), 10, 90); if (c.id !== pc.id) G.bond[c.id] = Math.round(rand(-12, 14) + (pc.st.CHR - 5) * 2); });
  CAST.forEach(a => { G.nnb[a.id] = {}; CAST.forEach(b => { if (a.id !== b.id) G.nnb[a.id][b.id] = (G.nnb[b.id] && G.nnb[b.id][a.id] != null) ? G.nnb[b.id][a.id] : Math.round(rand(-40, 40)); }); });
  if (pc.id === 'scout') G.bond.love = 30;
}
function startWeek() { G.ap = G.apMax; G.weekStats = {}; G.loveDone = false; G.eventDone = false; G.captain = null; G.double = G.week === 5; G.micDone = false; const jp = aliveNPC().filter(id => !(G.pc.id === 'scout' && id === 'love')); G.jailed = G.week >= 2 && jp.length > 3 && Math.random() < .75 ? pick(jp) : null; go('weekcard'); }
function afterHouse() {
  const id = G.week % 2 ? 'chairs' : 'tug';
  const pool = shuffle(aliveNPC()), cont = pool.slice(0, id === 'chairs' ? 4 : 3);
  const opp = id === 'chairs' ? cont : [cont.sort((a, b) => byId(b).st.STR - byId(a).st.STR)[0]];
  go('task', { id, kind: 'captain', opp, cb: r => {
    G.tasksPlayed++;
    if (r.win) { G.captain = G.pc.id; addFame(G.pc.id, 6); G.tasksWon++; toast('You are CAPTAIN this week!', C.gold); }
    else G.captain = r.winner && r.winner.id !== G.pc.id ? r.winner.id : opp[0];
    go('nominate');
  } });
}
function weeklyTask() {
  const pool = ['torture', 'pillow', 'cake', 'ration', 'punch'].filter(x => x !== G.lastTask), id = pick(pool); G.lastTask = id;
  const noms = G.noms.by[G.pc.id] || [], cands = noms.filter(x => x !== G.pc.id && G.alive.includes(x));
  const opp = cands.length ? pick(cands) : pick(aliveNPC()), ticket = G.week === WEEKS - 1;
  go('task', { id, kind: 'weekly', ticket, opp: [opp], cb: r => {
    G.tasksPlayed++; G.weekStats.task = r.win;
    if (ticket && r.win) { G.ticket = true; toast('TICKET TO FINALE! You cannot be nominated next week.', C.gold); }
    if (r.win) { addFame(G.pc.id, 12); G.tasksWon++; addFame(opp, -3); } else { addFame(G.pc.id, -3); addFame(opp, 8); }
    go('wkv');
  } });
}
function computeNPCNoms() {
  const pool = G.alive.filter(id => id !== G.captain), picks = {};
  aliveNPC().forEach(n => {
    const sc = pool.filter(id => id !== n).map(id => {
      let s = -(id === G.pc.id ? G.bond[n] : G.nnb[n][id]) + rand(0, 35) + (G.fame[id] - 50) * .2 * G.D.ai;
      if (id === G.pc.id) { s += G.D.npcBoost; if (G.allies.has(n)) s -= 300; if (G.pc.id === 'scout' && n === 'love') s -= 300; }
      return [id, s];
    }).sort((a, b) => b[1] - a[1]);
    picks[n] = sc.slice(0, 2).map(x => x[0]);
  });
  return picks;
}
function finalizeNoms(myPicks) {
  const votes = {}, by = {}, log = [];
  const add = (from, to) => { votes[to] = (votes[to] || 0) + 1; (by[to] = by[to] || []).push(from); };
  myPicks.forEach(t => { add(G.pc.id, t); addBond(t, -8); });
  log.push([G.pc.id, myPicks]);
  for (const n in G.npcPicks) { if (!G.alive.includes(n)) continue; G.npcPicks[n].forEach(t => add(n, t)); log.push([n, G.npcPicks[n]]); }
  let tokenUsed = false;
  if (G.ticket && G.week === WEEKS) tokenUsed = 'ticket'; else if (G.token && votes[G.pc.id]) { G.token = false; tokenUsed = true; }
  const list = Object.keys(votes).filter(id => id !== G.captain && !(tokenUsed && id === G.pc.id)).sort((a, b) => votes[b] - votes[a] || Math.random() - .5).slice(0, G.double ? 5 : 4);
  G.noms = { votes, by, log, list, tokenUsed };
}
function fanScore(id) {
  let s = G.fame[id] + rand(-G.D.noise, G.D.noise);
  if (id === G.pc.id) s += G.allies.size * 2; else s += G.D.npcBoost;
  if (G.pc.id === 'scout' && id === 'love') s += 999;
  return s;
}
function endWeek() {
  aliveNPC().forEach(id => addFame(id, rand(-5, 5) + (byId(id).st.CHR - 5) * .5));
  addFame(G.pc.id, -G.D.decay + (G.pc.id === 'arishfa' ? 4 : 0));
  if (G.pc.id === 'scout') { G.trust = Math.max(0, G.trust - 2); if (G.trust <= 0) { lose('trust'); return; } }
  aliveNPC().forEach(id => { G.bond[id] *= .94; });
  G.week++;
  if (G.week > WEEKS) go(G.pc.id === 'scout' ? 'kchoice' : 'finale'); else startWeek();
}
function lose(why) { go('lose', why); }

/* ---------- common backgrounds ---------- */
function houseDim(a = .55) { blit('house', 0, 0, W, H, drawHouseBase); ctx.fillStyle = `rgba(8,3,20,${a})`; ctx.fillRect(0, 0, W, H); }

/* ========== TITLE ========== */
SC.title = {
  enter() { music('stage'); this.par = CAST.slice(0, 10).map((c, i) => ({ c, x: -120 - i * 140, wp: rand(0, 6) })); },
  frame(dt) {
    stageBG('purple', false); stageFX('purple');
    drawEye(640, 165, 1.05, CLOCK);
    for (const p of this.par) { p.x += dt * 80; p.wp += dt * 9; if (p.x > W + 120) p.x -= 10 * 140; drawChar(p.c, p.x, 700, .85, { pose: 'walk', wp: p.wp, dir: 1 }); }
    const s = 1 + Math.sin(CLOCK * 2) * .015; ctx.save(); ctx.translate(640, 318); ctx.scale(s, s); goldText('BIG DRAMA HOUSE', 0, 0, 84); ctx.restore();
    goldText('WONDERLAND', 640, 392, 54, { grad: PINKGRAD, glow: 'rgba(255,79,160,.6)' });
    T('A HOUSE OF CHOICES  ·  14 CONTESTANTS  ·  1 TROPHY', 640, 434, 17, '#e9dcff', 'center', { w: 800 });
    if (button(510, 456, 260, 66, 'PLAY', { key: ['Enter', 'Space'], size: 34 })) go('select');
    if (button(510, 534, 260, 46, 'HOW TO PLAY', { theme: 'teal', size: 19, key: 'KeyH' })) go('help');
    if (button(W - 76, 14, 60, 44, AU.muted ? '🔇' : '🔊', { theme: 'dark', size: 20 })) { AU.muted = !AU.muted; }
    { const tv = 'DID YOU KNOW?  ' + TRIVIA[Math.floor(CLOCK / 5) % TRIVIA.length]; ctx.font = `700 14px ${FB}`; const tw = ctx.measureText(tv).width + 36; rr(640 - tw / 2, 590, tw, 30, 15); ctx.fillStyle = 'rgba(10,4,24,.82)'; ctx.fill(); ctx.strokeStyle = 'rgba(247,201,72,.5)'; ctx.lineWidth = 1.5; ctx.stroke(); T(tv, 640, 605, 14, '#ffe9a8', 'center', { w: 700, sh: false }); }
    T('An original cartoon reality-show parody. All characters and events are fictional.', 640, 712, 11, 'rgba(233,220,255,.55)', 'center', { w: 600, sh: false });
  }
};

/* ========== HELP ========== */
SC.help = {
  frame() {
    stageBG('purple', false); glass(90, 40, 1100, 620); goldText('HOW TO PLAY', 640, 90, 48);
    const L = [
      ['CHOOSE A CONTESTANT', 'Each has 5 stats (Strength, Endurance, Mind, Reflex, Charm) and a unique special power.'],
      ['HOUSE TIME', 'Walk around the house (tap / WASD). Talk to housemates (E): Chat, Roast, Gossip, form Alliances. Visit the Kitchen, Gym, Pool and Confession Room. You only get a few actions per day.'],
      ['CAPTAINCY TASK', 'Musical Chairs or Tug of War. Win to become CAPTAIN = immune from nominations.'],
      ['NOMINATIONS', 'Nominate 2 housemates. Housemates who dislike you will nominate YOU. Allies never do.'],
      ['WEEKLY TASK', 'Torture Chair, Pillow Dangal, Cake Tower, Mission Ration or Photo Smash. Win for big fame.'],
      ['WEEKEND VERDICT', 'Fans vote out the nominee with the lowest fame. An extra life can save you once.'],
      ['GRAND FINALE', 'Survive 8 weeks. The finalist with the highest fame lifts the trophy.'],
      ['SECRET: SCOUT\'S CHEAT CODE', 'Play as Scout and the finale is different: Kahani or Hate? Choose KAHANI and you win. Choose HATE and you fail. Keep Kahani\'s trust high on the way!']
    ];
    let y = 142; L.forEach(([h, d], i) => { T(h, 130, y, 18, i === 7 ? C.pink : C.gold, 'left', { w: 800, f: FH }); y += 26; y += TW(d, 130, y, 1020, 16, '#fff', 'left', { lh: 21 }) + 8; });
    if (button(540, 596, 200, 50, 'BACK', { theme: 'teal', key: ['Escape', 'Enter'] })) go('title');
  }
};

/* ========== CHARACTER SELECT ========== */
SC.select = {
  enter() { this.sel = this.sel || 'scout'; this.diff = this.diff || 'hard'; this.st = 0; music('stage'); },
  frame(dt) {
    stageBG('purple', false); stageFX('purple');
    goldText('CHOOSE YOUR CONTESTANT', 350, 46, 40);
    const play = CAST.filter(c => c.play), W8 = wins();
    play.forEach((c, i) => {
      const x = 30 + (i % 5) * 128, y = 86 + Math.floor(i / 5) * 178, sel = this.sel === c.id, hov = hoverIn(x, y, 118, 166);
      glass(x, y - (hov ? 3 : 0), 118, 166, { r: 14, noShadow: !sel, lw: sel ? 4 : 1.5, b1: sel ? '#ffffff' : '#7a5a2a', b2: sel ? C.gold : '#3a2a10', c1: sel ? 'rgba(90,40,170,.95)' : undefined });
      drawPortrait(c, x + 59, y + 62 - (hov ? 3 : 0), 46, { glow: sel ? C.gold : null, mood: sel ? 'happy' : 'neutral' });
      T(c.name, x + 59, y + 126, 15, sel ? C.gold : '#fff', 'center', { w: 800 }); T(c.tag, x + 59, y + 146, 10, C.dim, 'center', { w: 600, sh: false });
      if (W8[c.id]) { drawCrown(x + 100, y + 18, .6); }
      if (c.id === 'scout') { heartShape(x + 18, y + 18, 9, C.pink, 8); }
      if (tapIn(x, y, 118, 166)) { this.sel = c.id; this.st = 0; sfx.pop(); }
    });
    const ids = play.map(c => c.id), ix = ids.indexOf(this.sel);
    if (kp('ArrowRight')) { this.sel = ids[(ix + 1) % ids.length]; this.st = 0; sfx.tick(); } if (kp('ArrowLeft')) { this.sel = ids[(ix + ids.length - 1) % ids.length]; this.st = 0; sfx.tick(); }
    if (kp('ArrowDown') || kp('ArrowUp')) { this.sel = ids[(ix + 5) % ids.length]; this.st = 0; sfx.tick(); }
    this.st += dt;
    // detail panel
    const c = byId(this.sel); glass(690, 20, 570, 600, { r: 22 });
    ell(820, 560, 110, 22); ctx.fillStyle = rg(820, 560, 5, 110, [hexA(c.top.c1, .7), hexA(c.top.c1, 0)]); ctx.fill();
    const sc = ease.back(Math.min(1, this.st * 3));
    drawChar(c, 820, 560, 2.75 * sc, { pose: this.st < 1.2 ? 'win' : 'idle', mood: 'happy' });
    goldText(c.name.toUpperCase(), 1080, 66, 38, { al: 'center' }); T(c.tag, 1080, 100, 16, C.dim, 'center', { w: 700 });
    Object.keys(STATN).forEach((k, i) => { const y = 136 + i * 34; T(STATN[k], 950, y + 8, 14, '#fff', 'left', { w: 800 }); bar(1040, y, 190, 16, c.st[k] / 10 * Math.min(1, this.st * 2.5), STATC[k]); T(String(c.st[k]), 1238, y + 8, 13, '#fff', 'left', { w: 800, sh: false }); });
    glass(940, 312, 300, 140, { r: 14, noShadow: true, b1: C.teal, b2: '#0d8f86' }); T('⚡ ' + c.power, 956, 334, 17, C.teal, 'left', { w: 800, f: FH }); TW(c.pdesc, 956, 362, 270, 14, '#fff', 'left', { lh: 18 });
    TW(c.story, 950, 474, 290, 15, c.id === 'scout' ? C.pink : '#e9dcff', 'left', { lh: 20, w: 700 });
    if (c.id === 'scout') T('♥ SECRET FINALE: Kahani or Hate?', 950, 560, 15, C.pink, 'left', { w: 800 });
    // difficulty
    T('DIFFICULTY', 30, 466, 16, C.gold, 'left', { w: 800, f: FH });
    Object.values(DIFF).forEach((d, i) => { if (button(30 + i * 214, 484, 204, 74, d.name, { theme: this.diff === d.id ? (d.id === 'easy' ? 'green' : d.id === 'hard' ? 'gold' : 'red') : 'dark', sub: d.desc, size: 22, sel: this.diff === d.id, key: 'Digit' + (i + 1) })) this.diff = d.id; });
    if (button(30, 640, 160, 56, '◀ BACK', { theme: 'dark', size: 20, key: 'Escape' })) go('title');
    if (button(940, 640, 320, 64, 'ENTER THE HOUSE ▶', { key: 'Enter', size: 26 })) { newGame(this.sel, this.diff); go('story'); }
  }
};

/* ========== STORY INTRO ========== */
SC.story = {
  enter() { music('stage'); },
  frame() {
    houseDim(.5);
    drawChar(G.pc, 300, 600, 2.4, { pose: 'wave', mood: 'happy' });
    glass(520, 120, 700, 460);
    goldText('DAY 1', 870, 170, 46);
    TW('The doors of Big Drama House: Wonderland open... 14 contestants. ' + WEEKS + ' weeks. 104 cameras. One trophy.', 560, 220, 620, 20, '#fff', 'left');
    TW('You are ' + G.pc.name + ', the ' + G.pc.tag + '. Special power: ' + G.pc.power + '. ' + G.pc.pdesc, 560, 312, 620, 18, C.teal, 'left');
    if (G.pc.id === 'scout') TW('Kahani is watching every second from outside. Hate is inside the house... and she has her eyes on you. Remember: in the finale, only ONE choice wins.', 560, 400, 620, 18, C.pink, 'left', { w: 700 });
    else TW('Make friends, make enemies, make FOOTAGE. Win tasks, dodge nominations, and become the fans\' favourite.', 560, 400, 620, 18, '#e9dcff', 'left');
    T('Difficulty: ' + G.D.name, 560, 520, 16, G.D.col, 'left', { w: 800 });
    if (button(790, 600, 280, 62, 'LET\'S GO!', { key: ['Enter', 'Space'], size: 26 })) startWeek();
  }
};

/* ========== WEEK CARD ========== */
SC.weekcard = {
  enter() { music('stage'); sfx.drum(); [659, 784, 880, 784, 988, 1175].forEach((f, i) => tone(f, .16, 'triangle', .045, 0, .5 + i * .14)); },
  frame() {
    houseDim(.6);
    for (let i = 0; i < 4; i++) T(i % 2 ? '♪' : '♫', 330 + i * 207 + Math.sin(CLOCK * 3 + i) * 8, 72 + Math.sin(CLOCK * 4 + i * 1.7) * 5, 24, C.teal, 'center', { w: 800 });
    T('DAY ' + ((G.week - 1) * 7 + 1) + '  ·  WAKE-UP SONG!  Good morning, housemates!', 640, 74, 18, C.teal, 'center', { w: 800 });
    const s = ease.back(Math.min(1, this.t * 2)); ctx.save(); ctx.translate(640, 170); ctx.scale(s, s); goldText('WEEK ' + G.week, 0, 0, 110); ctx.restore();
    glass(290, 244, 700, 300);
    const lines = [];
    if (G.week === WEEKS) lines.push(['FINALE WEEK!', 'Survive this weekend and you reach the Grand Finale.', C.gold]);
    if (G.double) lines.push(['DOUBLE EVICTION', 'TWO housemates leave this Weekend Verdict.', C.red]);
    if (G.pc.id === 'scout' && G.week === 4) lines.push(['FAMILY WEEK', 'Someone special is coming to visit you...', C.pink]);
    lines.push(['THE HOUSE ANNOUNCES...', ('"...' + ANN[(G.week - 1) % ANN.length] + '"').slice(0, Math.floor(this.t * 45)), C.gold]);
    if (G.jailed) lines.push(['DARK ROOM', byId(G.jailed).name + ' starts the week in jail. Visit the JAIL room to bail them out (+bond).', C.red]);
    if (G.week === WEEKS - 1) lines.push(['TICKET TO FINALE', 'Win this week\'s task and you cannot be nominated in finale week!', C.gold]);
    lines.push(['THIS WEEK', 'House time  →  Captaincy: ' + (G.week % 2 ? 'MUSICAL CHAIRS' : 'TUG OF WAR') + '  →  Nominations  →  Weekly task  →  Weekend Verdict', '#fff']);
    let y = 280; lines.forEach(([h, d, c]) => { T(h, 330, y, 18, c, 'left', { w: 800, f: FH }); y += 24; y += TW(d, 330, y, 620, 16, '#e9dcff', 'left') + 8; });
    T('HOUSE RULE: ' + RULES[(G.week - 1) % RULES.length], 640, 506, 14, '#ffd6e8', 'center', { w: 700 });
    T('Housemates left: ' + G.alive.length + '   ·   Your fame: ' + Math.round(G.fame[G.pc.id]) + (G.pc.id === 'scout' ? '   ·   Kahani trust: ' + Math.round(G.trust) + '%' : ''), 640, 528, 15, C.dim, 'center', { w: 800 });
    if (button(510, 580, 260, 62, 'START WEEK', { key: ['Enter', 'Space'], size: 26 })) { if (G.week > 1) CG.midgame(() => go('house')); else go('house'); }
  }
};

/* ========== NOMINATIONS ========== */
SC.nominate = {
  enter() { music('tension'); this.sel = []; G.npcPicks = computeNPCNoms(); },
  frame() {
    houseDim(.7);
    goldText('NOMINATIONS', 640, 50, 46, { grad: REDGRAD });
    T(G.captain === G.pc.id ? 'You are CAPTAIN - immune this week! Still, nominate 2 housemates.' : 'Pick 2 housemates to nominate for eviction. They will find out (-8 bond).', 640, 92, 17, G.captain === G.pc.id ? C.gold : '#fff', 'center', { w: 700 });
    if (G.captain && G.captain !== G.pc.id) T('Captain this week: ' + byId(G.captain).name + ' (cannot be nominated)', 640, 116, 14, C.gold, 'center', { w: 700 });
    const list = aliveNPC().filter(id => id !== G.captain), aas = G.pc.id === 'aasif';
    const targets = {}; if (aas) for (const n in G.npcPicks) if (G.npcPicks[n].includes(G.pc.id)) targets[n] = 1;
    list.forEach((id, i) => {
      const c = byId(id), cols = 7, x = 30 + (i % cols) * 176, y = 140 + Math.floor(i / cols) * 230, sel = this.sel.includes(id), b = G.bond[id];
      glass(x, y, 166, 218, { r: 14, lw: sel ? 4 : 1.5, b1: sel ? '#ff9aa6' : G.allies.has(id) ? '#3ee08f' : '#7a5a2a', b2: sel ? '#a3132a' : G.allies.has(id) ? '#138a50' : '#3a2a10', noShadow: true });
      drawPortrait(c, x + 83, y + 64, 48, { mood: b < -25 ? 'angry' : b > 35 ? 'happy' : 'neutral', glow: sel ? C.red : null });
      T(c.name, x + 83, y + 130, 17, '#fff', 'center', { w: 800 });
      bar(x + 18, y + 148, 130, 10, (b + 100) / 200, b < 0 ? C.red : C.green); T('Bond ' + Math.round(b), x + 83, y + 172, 12, C.dim, 'center', { w: 700 });
      if (G.allies.has(id)) T('ALLY', x + 83, y + 192, 13, C.green, 'center', { w: 800 });
      if (aas && targets[id]) T('⚠ TARGETS YOU', x + 83, y + 206, 12, C.red, 'center', { w: 800 });
      if (sel) { ctx.save(); ctx.translate(x + 83, y + 64); ctx.rotate(-.2); rr(-62, -16, 124, 32, 6); fs('rgba(255,61,85,.88)', '#fff', 2); T('NOMINATED', 0, 1, 16, '#fff', 'center', { w: 800, f: FH, sh: false }); ctx.restore(); }
      if (tapIn(x, y, 166, 218)) { const k = this.sel.indexOf(id); if (k >= 0) this.sel.splice(k, 1); else { this.sel.push(id); if (this.sel.length > 2) this.sel.shift(); sfx.stamp(); } }
    });
    if (aas) T('VILLAGE WISDOM: you can see who plans to nominate you.', 640, 610, 15, C.teal, 'center', { w: 800 });
    if (button(500, 640, 280, 62, 'CONFIRM', { theme: 'red', dis: this.sel.length !== 2, key: 'Enter', size: 26 })) { finalizeNoms(this.sel.slice()); go('nomreveal'); }
  }
};
SC.nomreveal = {
  enter() { this.i = 0; this.tt = 0; this.tally = {}; this.done = false; },
  frame(dt) {
    houseDim(.75);
    const N = G.noms, log = N.log;
    this.tt += dt;
    if (!this.done && this.tt > .42) { this.tt = 0; if (this.i < log.length) { log[this.i][1].forEach(t => this.tally[t] = (this.tally[t] || 0) + 1); if (log[this.i][1].includes(G.pc.id)) { hitFX(C.red, .15); } sfx.tick(); this.i++; } else { this.done = true; sfx.stamp(); if (N.list.includes(G.pc.id)) { hitFX(C.red, .5); sfx.bad(); } } }
    goldText('NOMINATION RESULTS', 640, 50, 44, { grad: REDGRAD });
    glass(30, 90, 440, 600, { r: 16 });
    log.slice(Math.max(0, this.i - 12), this.i).forEach(([from, to], k) => { const y = 120 + k * 46, c = byId(from); drawPortrait(c, 60, y + 10, 18); T(c.id === G.pc.id ? 'YOU' : c.name, 86, y + 10, 15, c.id === G.pc.id ? C.teal : '#fff', 'left', { w: 800 }); T('→ ' + to.map(id => id === G.pc.id ? 'YOU' : byId(id).name).join(', '), 200, y + 10, 15, to.includes(G.pc.id) ? C.red : C.gold, 'left', { w: 800 }); });
    const all = G.alive.slice();
    all.forEach((id, i) => {
      const x = 520 + (i % 5) * 148, y = 110 + Math.floor(i / 5) * 160, c = byId(id), v = this.tally[id] || 0, nom = this.done && N.list.includes(id);
      drawPortrait(c, x + 60, y + 56, 46, { glow: nom ? C.red : id === G.pc.id ? C.teal : null, mood: nom ? 'shock' : 'neutral' });
      T(id === G.pc.id ? 'YOU' : c.name, x + 60, y + 118, 15, id === G.pc.id ? C.teal : '#fff', 'center', { w: 800 });
      if (v) { circ(x + 100, y + 18, 16); fs(C.red, '#fff', 2); T(String(v), x + 100, y + 19, 16, '#fff', 'center', { w: 800, sh: false }); }
      if (id === G.captain) drawCrown(x + 60, y + 6, .7);
      if (nom) { ctx.save(); ctx.translate(x + 60, y + 60); ctx.rotate(-.2); rr(-60, -14, 120, 28, 6); fs('rgba(255,61,85,.9)', '#fff', 2); T('NOMINATED', 0, 1, 15, '#fff', 'center', { w: 800, f: FH, sh: false }); ctx.restore(); }
    });
    if (this.done) {
      const me = N.list.includes(G.pc.id);
      T(N.tokenUsed === 'ticket' ? '🎫 Your TICKET TO FINALE keeps you safe this week!' : N.tokenUsed ? '🛡 Your IMMUNITY TOKEN saved you from nomination!' : me ? 'YOU ARE NOMINATED! Win the weekly task to win over the fans.' : G.captain === G.pc.id ? 'Captain\'s immunity keeps you safe this week.' : 'You are SAFE from nomination this week.', 860, 610, 18, me ? C.red : C.green, 'center', { w: 800 });
      if (button(740, 640, 260, 60, 'WEEKLY TASK ▶', { key: ['Enter', 'Space'], size: 22 })) weeklyTask();
    }
  }
};

/* ========== WEEKEND VERDICT ========== */
SC.wkv = {
  enter() {
    music('stage');
    const nom = G.noms.list.filter(id => G.alive.includes(id));
    this.sc = nom.map(id => ({ id, s: fanScore(id) })).sort((a, b) => b.s - a.s);
    const nEv = Math.min(G.double ? 2 : 1, Math.max(0, this.sc.length - 1));
    this.ev = this.sc.slice(this.sc.length - nEv); this.safe = this.sc.slice(0, this.sc.length - nEv);
    this.saved = false; this.out = false;
    const pi = this.ev.findIndex(x => x.id === G.pc.id);
    if (pi >= 0) {
      if (G.lives > 0) { G.lives--; this.saved = true; this.ev.splice(pi, 1); const nxt = this.safe.pop(); if (nxt) this.ev.push(nxt); this.safe.push({ id: G.pc.id, s: -1 }); }
      else this.out = true;
    }
    const ws = G.weekStats; let line;
    if (G.pc.id === 'scout' && ws.loveBad) line = pick(HOSTL.scoutBad); else if (G.pc.id === 'scout' && ws.loveGood) line = pick(HOSTL.scoutGood);
    else line = (ws.task || G.captain === G.pc.id || G.fame[G.pc.id] > 60) ? pick(HOSTL.praise) : pick(HOSTL.roast);
    this.line = line; this.ph = 'talk'; this.pt = 0; this.k = 0;
  },
  frame(dt) {
    stageBG('red', this.ph === 'talk'); stageFX('red'); this.pt += dt;
    drawChar(HOST, 170, 690, 2.3, { pose: this.ph === 'talk' ? 'point' : 'idle', mood: 'smirk' });
    goldText('WEEKEND VERDICT', 760, 52, 50);
    glass(340, 88, 880, 92, { r: 16 }); T('THE HOST', 366, 110, 14, C.gold, 'left', { w: 800 }); TW('"' + this.line.slice(0, Math.floor(this.pt * 60)) + '"', 366, 140, 830, 19, '#fff', 'left');
    const all = this.safe.concat(this.ev), n = all.length;
    if (this.ph === 'talk') { if (this.pt > 2.2 && button(660, 620, 260, 60, 'THE VERDICT', { key: ['Enter', 'Space'], size: 22 })) { this.ph = 'reveal'; this.pt = 0; this.k = 0; sfx.drum(); } }
    if (this.ph !== 'talk') {
      T(n ? 'NOMINATED THIS WEEK' : 'No nominations this week', 780, 214, 18, C.dim, 'center', { w: 800 });
      if (this.ph === 'reveal' && this.pt > 1.1) { this.pt = 0; if (this.k < this.safe.length) { this.k++; sfx.coin(); } else { this.ph = 'drum'; sfx.drum(); } }
      if (this.ph === 'drum' && this.pt > 1.8) { this.ph = 'out'; this.pt = 0; sfx.stamp(); hitFX(C.red, .5); }
      all.forEach((x, i) => {
        const c = byId(x.id), cx = 780 + (i - (n - 1) / 2) * Math.min(170, 860 / Math.max(n, 1)), cy = 330, isSafe = i < this.k, isOut = this.ph === 'out' && i >= this.safe.length;
        const pul = this.ph === 'drum' && !isSafe ? 1 + Math.sin(CLOCK * 14) * .04 : 1;
        ctx.save(); ctx.translate(cx, cy); ctx.scale(pul, pul); drawPortrait(c, 0, 0, 62, { glow: isSafe ? C.green : isOut ? C.red : C.gold, gray: isOut, mood: isOut ? 'sad' : isSafe ? 'happy' : 'shock' }); ctx.restore();
        T(x.id === G.pc.id ? 'YOU' : c.name, cx, cy + 86, 17, x.id === G.pc.id ? C.teal : '#fff', 'center', { w: 800 });
        if (isSafe) { ctx.save(); ctx.translate(cx, cy + 30); ctx.rotate(-.15); rr(-50, -15, 100, 30, 6); fs('rgba(62,224,143,.92)', '#fff', 2); T(x.id === G.pc.id && this.saved ? 'SAVED!' : 'SAFE', 0, 1, 17, '#00281a', 'center', { w: 800, f: FH, sh: false }); ctx.restore(); }
        if (isOut) { ctx.save(); ctx.translate(cx, cy + 30); ctx.rotate(-.15); rr(-58, -16, 116, 32, 6); fs('rgba(255,61,85,.95)', '#fff', 2); T('EVICTED', 0, 1, 18, '#fff', 'center', { w: 800, f: FH, sh: false }); ctx.restore(); }
      });
      if (this.ph === 'drum') goldText('AND THE HOUSEMATE LEAVING IS...', 780, 470, 30, { grad: REDGRAD });
      if (this.ph === 'out' || (n === 0)) {
        if (this.out) goldText('YOU ARE EVICTED!', 780, 480, 46, { grad: REDGRAD });
        else if (this.saved) { goldText('EXTRA LIFE SAVED YOU!', 780, 480, 40, { grad: TEALGRAD }); T('You used a life. ' + G.lives + ' left.', 780, 520, 17, '#fff', 'center', { w: 700 }); }
        else if (this.ev.length) T(this.ev.map(x => byId(x.id).name).join(' & ') + (this.ev.length > 1 ? ' leave' : ' leaves') + ' the Wonderland house.', 780, 480, 22, '#fff', 'center', { w: 700 });
        if (this.pt > .8 && button(660, 620, 260, 60, this.out ? 'CONTINUE' : (G.week >= WEEKS ? 'GRAND FINALE ▶' : 'NEXT WEEK ▶'), { key: ['Enter', 'Space'], size: 22 })) {
          if (this.out) { lose('evicted'); return; }
          this.ev.forEach(x => { G.alive = G.alive.filter(id => id !== x.id); G.allies.delete(x.id); G.evicted.push(x.id); });
          endWeek();
        }
      }
    }
  }
};

/* ========== FINALE (non-Scout) ========== */
SC.finale = {
  enter() { music('stage'); const npcs = aliveNPC().sort((a, b) => G.fame[b] - G.fame[a]); this.rival = npcs[0]; },
  frame() {
    stageBG('gold'); stageFX('gold');
    goldText('GRAND FINALE', 640, 70, 72);
    const fin = G.alive; fin.forEach((id, i) => { const x = 640 + (i - (fin.length - 1) / 2) * 190; drawChar(byId(id), x, 470, 1.35, { pose: 'idle', mood: 'happy', tag: id === G.pc.id ? 'YOU' : byId(id).name, tagCol: id === G.pc.id ? C.teal : '#fff' }); });
    drawTrophy(640, 200, 1.1);
    glass(240, 520, 800, 110, { r: 16 });
    TW('The finalists stand on the stage. One last task decides the fans\' mood: a GRAND FINALE PILLOW DANGAL against the fan favourite, ' + byId(this.rival).name + '!', 640, 552, 740, 18, '#fff', 'center');
    if (button(510, 644, 260, 60, 'FIGHT!', { key: ['Enter', 'Space'], size: 26 })) go('task', { id: 'pillow', kind: 'finale', opp: [this.rival], cb: r => { G.finalBonus = r.win ? 18 : 0; go('reveal'); } });
  }
};
SC.reveal = {
  enter() { music('stage'); this.rank = G.alive.map(id => ({ id, s: G.fame[id] + (id === G.pc.id ? G.finalBonus : 0) + rand(-G.D.noise / 2, G.D.noise / 2) + (id === G.pc.id ? 0 : G.D.npcBoost / 2) })).sort((a, b) => a.s - b.s); this.k = 0; this.pt = 0; this.ph = 'go'; },
  frame(dt) {
    stageBG('gold'); stageFX('gold'); this.pt += dt;
    goldText('AND THE WINNER IS...', 640, 70, 52);
    const n = this.rank.length;
    if (this.ph === 'go' && this.pt > 1.5) { this.pt = 0; if (this.k < n - 1) { this.k++; sfx.coin(); } else { this.ph = 'drum'; sfx.drum(); } }
    if (this.ph === 'drum' && this.pt > 2.2) { this.ph = 'done'; this.pt = 0; const w = this.rank[n - 1].id; if (w === G.pc.id) { saveWin(); go('win'); } else { this.winner = w; sfx.lose(); } }
    this.rank.forEach((x, i) => { const cx = 640 + (i - (n - 1) / 2) * 200, out = i < this.k; drawPortrait(byId(x.id), cx, 300, 66, { gray: out, glow: out ? null : C.gold }); T(x.id === G.pc.id ? 'YOU' : byId(x.id).name, cx, 392, 17, x.id === G.pc.id ? C.teal : '#fff', 'center', { w: 800 }); if (out) T('#' + (n - i), cx, 300, 40, '#fff', 'center', { w: 800, f: FH, stroke: '#000' }); });
    if (this.ph === 'done' && this.winner) {
      goldText(byId(this.winner).name.toUpperCase() + ' WINS!', 640, 480, 50, { grad: REDGRAD });
      const myRank = n - this.rank.findIndex(x => x.id === G.pc.id); T('You finished #' + myRank + '. So close!', 640, 530, 20, '#fff', 'center', { w: 700 });
      if (this.pt > 1 && button(510, 590, 260, 60, 'CONTINUE', { key: 'Enter' })) lose('runnerup');
    }
  }
};

/* ========== SCOUT'S FINALE: KAHANI or HATE ========== */
SC.kchoice = {
  enter() { music('tension'); this.ph = 'intro'; this.pt = 0; this.r = 0; },
  mk() {
    const D = G.D, r = this.r; this.sp = (150 + 70 * r) * D.fsp; this.left = this.tmax = D.finT[r];
    const w = 110 + G.trust * .9, b = [];
    for (let i = 0; i < D.nLove; i++) { const a = rand(0, 6.28); b.push({ x: rand(60, 1000), y: rand(200, 520), w: 220, h: 96, vx: Math.cos(a) * this.sp * rand(.7, 1.1), vy: Math.sin(a) * this.sp * rand(.7, 1.1), k: false }); }
    const a = rand(0, 6.28); b.push({ x: rand(300, 800), y: rand(240, 480), w, h: 80, vx: Math.cos(a) * this.sp, vy: Math.sin(a) * this.sp, k: true }); this.b = b;
  },
  frame(dt) {
    stageBG('gold'); stageFX('gold'); this.pt += dt;
    if (this.ph === 'intro') {
      drawTrophy(640, 200, 1.3);
      drawChar(KAHANI, 260, 620, 2.2, { pose: 'wave', mood: 'love' }); drawChar(G.pc, 640, 650, 2.2, { pose: 'idle', mood: 'shock' }); drawChar(byId('love'), 1020, 620, 2.2, { pose: 'wave', mood: 'love', dir: -1 });
      T('KAHANI', 260, 650, 22, C.gold, 'center', { w: 800, f: FH }); T('HATE', 1020, 650, 22, C.pink, 'center', { w: 800, f: FH });
      goldText('THE FINAL CHOICE', 640, 60, 56, { grad: PINKGRAD });
      glass(330, 300, 620, 150, { r: 16 });
      TW('Scout, you made it to the finale! Kahani walks onto the stage. Hate takes your other hand. The host asks: "WHO DO YOU CHOOSE?" Click KAHANI 3 times. Hate\'s buttons will try to block you!', 640, 330, 580, 17, '#fff', 'center');
      if (this.pt > 1 && button(510, 460, 260, 60, 'CHOOSE...', { theme: 'pink', key: ['Enter', 'Space'], size: 24 })) { this.ph = 'play'; this.pt = 0; this.mk(); }
      return;
    }
    if (this.ph === 'play') {
      this.left -= dt; const D = G.D;
      for (const b of this.b) {
        b.x += b.vx * dt; b.y += b.vy * dt;
        if (b.x < 20 || b.x + b.w > W - 20) { b.vx *= -1; b.x = clamp(b.x, 20, W - 20 - b.w); }
        if (b.y < 170 || b.y + b.h > H - 20) { b.vy *= -1; b.y = clamp(b.y, 170, H - 20 - b.h); }
        if (b.k && D.flee) { const dx = b.x + b.w / 2 - IN.x, dy = b.y + b.h / 2 - IN.y, d = Math.hypot(dx, dy); if (d < 150 && d > 1) { b.vx += dx / d * 300 * dt; b.vy += dy / d * 300 * dt; const sp = Math.hypot(b.vx, b.vy), mx = this.sp * 1.7; if (sp > mx) { b.vx *= mx / sp; b.vy *= mx / sp; } } }
      }
      if (this.left <= 0) { lose('hesitate'); this.ph = 'x'; return; }
    }
    goldText('KAHANI or HATE?', 640, 52, 48, { grad: PINKGRAD });
    T(['"Do you choose me?"', '"Are you sure, Scout?"', '"Last time... CHOOSE!"'][Math.min(2, this.r)] + '   Round ' + (this.r + 1) + '/3', 640, 100, 22, '#fff', 'center', { w: 800 });
    bar(80, 130, 1120, 14, this.left / this.tmax, this.left < 1 ? C.red : C.gold);
    if (!this.b) return;
    for (const b of this.b) {
      ctx.save();
      if (b.k) { ctx.shadowColor = C.gold; ctx.shadowBlur = 26 + 10 * Math.sin(CLOCK * 8); rr(b.x, b.y, b.w, b.h, 18); ctx.fillStyle = lg(0, b.y, 0, b.y + b.h, ['#fff3b0', '#f7c948', '#c8890e']); ctx.fill(); ctx.shadowBlur = 0; ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; ctx.stroke(); drawPortrait(KAHANI, b.x + 38, b.y + b.h / 2, 28); T('KAHANI', b.x + 72 + (b.w - 72) / 2, b.y + b.h / 2, Math.min(26, (b.w - 72) / 4.2), '#3a1a00', 'center', { w: 800, f: FH, sh: false }); }
      else { rr(b.x, b.y, b.w, b.h, 22); ctx.fillStyle = lg(0, b.y, 0, b.y + b.h, ['#ffc4e0', '#ff4fa0', '#b0175f']); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.stroke(); drawPortrait(byId('love'), b.x + 46, b.y + b.h / 2, 34, { ring: '#fff' }); heartShape(b.x + b.w - 30, b.y + 26, 12, '#ff1f7a', 12); T('HATE', b.x + 140, b.y + b.h / 2, 32, '#fff', 'center', { w: 800, f: FH, sh: false }); }
      ctx.restore();
    }
    if (this.ph === 'play') {
      const t = tapAny();
      if (t) {
        const k = this.b.find(b => b.k), hitK = t.x >= k.x && t.x <= k.x + k.w && t.y >= k.y && t.y <= k.y + k.h;
        if (hitK) { this.r++; sfx.good(); confetti(t.x, t.y, 30); if (this.r >= 3) { this.ph = 'x'; saveWin(); go('win'); } else this.mk(); }
        else if (this.b.some(b => !b.k && t.x >= b.x && t.x <= b.x + b.w && t.y >= b.y && t.y <= b.y + b.h)) { this.ph = 'x'; lose('love'); }
      }
    }
  }
};

/* ========== WIN / LOSE ========== */
SC.win = {
  enter() { music('win'); sfx.win(); this.pt = 0; CG.happy(); },
  frame(dt) {
    stageBG('gold', false); stageFX('gold'); this.pt += dt;
    if (Math.random() < dt * 6) confetti(rand(100, 1180), rand(-20, 80), 14);
    const sc = G.pc.id === 'scout';
    const s = ease.back(Math.min(1, this.pt * 1.5)); ctx.save(); ctx.translate(640, 80); ctx.scale(s, s); goldText(sc ? 'KAHANI CHOSEN!' : 'WINNER!', 0, 0, 80); ctx.restore();
    goldText(G.pc.name.toUpperCase() + ' WINS BIG DRAMA HOUSE', 640, 150, 40, { grad: TEALGRAD });
    drawTrophy(sc ? 560 : 640, 300, 1.6);
    drawChar(G.pc, sc ? 560 : 640, 640, 2.4, { pose: 'win', mood: 'happy', crown: true });
    if (sc) { drawChar(KAHANI, 760, 640, 2.3, { pose: 'win', mood: 'love' }); drawChar(byId('love'), 1080, 650, 1.7, { pose: 'idle', mood: 'sad', alpha: .65, tag: 'HATE - FAILED', tagCol: '#999' }); }
    glass(sc ? 40 : 900, 230, 330, 260, { r: 16 });
    const x0 = sc ? 64 : 924;
    T('SEASON STATS', x0, 260, 18, C.gold, 'left', { w: 800, f: FH });
    [['Difficulty', G.D.name], ['Tasks won', G.tasksWon + ' / ' + G.tasksPlayed], ['Final fame', Math.round(G.fame[G.pc.id])], ['Allies', G.allies.size], sc ? ['Kahani trust', Math.round(G.trust) + '%'] : ['Lives left', G.lives]].forEach(([k, v], i) => { T(k, x0, 298 + i * 36, 16, C.dim, 'left', { w: 700 }); T(String(v), x0 + 290, 298 + i * 36, 18, '#fff', 'right', { w: 800 }); });
    if (sc) TW('The cheat code of the heart: Scout chose Kahani over Hate and lifted the trophy!', 640, 196, 900, 17, C.pink, 'center');
    if (this.pt > 1.5) {
      if (button(sc ? 40 : 900, 510, 330, 56, 'PLAY AGAIN', { key: 'Enter', size: 22 })) CG.midgame(() => { newGame(G.pc.id, G.D.id); go('story'); });
      if (button(sc ? 40 : 900, 578, 330, 50, 'CHOOSE CHARACTER', { theme: 'teal', size: 18 })) go('select');
    }
  }
};
SC.lose = {
  enter(why) { this.why = why; music('off'); sfx.lose(); this.pt = 0; },
  frame(dt) {
    stageBG('red', false); this.pt += dt; ctx.fillStyle = 'rgba(40,0,10,.35)'; ctx.fillRect(0, 0, W, H);
    const R = {
      evicted: ['EVICTED!', 'The fans voted you out of the Wonderland house.'],
      trust: ['KAHANI WALKED AWAY', 'Her trust hit zero. Without her, the cheat code is gone. GAME OVER.'],
      love: ['YOU CHOSE HATE...', 'Kahani turns away in tears. The trophy slips from your hands. FAIL!'],
      hesitate: ['YOU HESITATED', 'The clock ran out. Hate grabbed your hand first. FAIL!'],
      runnerup: ['RUNNER-UP', 'You made the finale, but the fans picked someone else.']
    }[this.why] || ['GAME OVER', ''];
    const s = ease.back(Math.min(1, this.pt * 2)); ctx.save(); ctx.translate(640, 110); ctx.scale(s, s); goldText(R[0], 0, 0, 76, { grad: REDGRAD }); ctx.restore();
    T(R[1], 640, 190, 22, '#fff', 'center', { w: 700 });
    T('You reached week ' + Math.min(G.week, WEEKS) + ' of ' + WEEKS + '  ·  ' + G.D.name + '  ·  Tasks won ' + G.tasksWon + '/' + G.tasksPlayed, 640, 228, 17, C.gold, 'center', { w: 800 });
    drawChar(G.pc, 640, 620, 2.4, { pose: 'idle', mood: 'sad' });
    if (this.why === 'love' || this.why === 'hesitate') { drawChar(byId('love'), 880, 620, 2.1, { pose: 'win', mood: 'love', dir: -1 }); drawChar(KAHANI, 340, 620, 2, { pose: 'idle', mood: 'sad', alpha: .6 }); }
    if (this.why === 'trust') drawChar(KAHANI, 340, 620, 2, { pose: 'idle', mood: 'sad', alpha: .5, dir: -1 });
    if (this.pt > 1) {
      if (button(360, 650, 260, 56, 'TRY AGAIN', { key: 'Enter', size: 22 })) CG.midgame(() => { newGame(G.pc.id, G.D.id); go('story'); });
      if (button(660, 650, 260, 56, 'CHOOSE CHARACTER', { theme: 'teal', size: 18 })) go('select');
    }
  }
};

/* ========== main loop ========== */
let last = performance.now();
function drawTransition(dt) {
  if (!TR.dir && TR.a <= 0) return;
  if (TR.dir === 1) { TR.a += dt * 3.2; if (TR.a >= 1) { TR.a = 1; const [n, arg] = TR.next; setScene(n, arg); TR.dir = -1; } }
  else if (TR.dir === -1) { TR.a -= dt * 2.6; if (TR.a <= 0) { TR.a = 0; TR.dir = 0; } }
  const a = ease.inOut(clamp(TR.a, 0, 1)), R = (1 - a) * Math.hypot(W, H) * .6;
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.arc(W / 2, H / 2, Math.max(0, R), 0, Math.PI * 2, true); ctx.fillStyle = '#07020f'; ctx.fill('evenodd'); ctx.restore();
  if (a > .65) { ctx.globalAlpha = (a - .65) / .35; drawEye(W / 2, H / 2, .8, CLOCK, false); ctx.globalAlpha = 1; }
}
function loop(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  tick(dt);
  requestAnimationFrame(loop);
}
window.step = (n = 1, dt = 1 / 60) => { for (let i = 0; i < n; i++) tick(dt); };
function tick(dt) {
  if (CG.inAd) { endInputFrame(); return; }
  CLOCK += dt;
  try {
    musicTick();
    ctx = MAIN; ctx.setTransform(K, 0, 0, K, 0, 0); ctx.clearRect(0, 0, W, H);
    if (TR.dir) { IN.tap = null; IN.pressed.clear(); }
    ctx.save();
    if (FX.shake > 0) { ctx.translate(rand(-1, 1) * FX.shake * 14, rand(-1, 1) * FX.shake * 14); FX.shake = Math.max(0, FX.shake - dt * 2); }
    scene.t += dt; scene.frame(dt);
    updParts(dt); drawParts();
    ctx.restore();
    drawToasts(dt);
    blit('vig', 0, 0, W, H, () => { ctx.fillStyle = rg(W / 2, H / 2, H * .5, H * 1.05, ['rgba(0,0,0,0)', 'rgba(0,0,0,.5)']); ctx.fillRect(0, 0, W, H); });
    if (FX.flash > 0) { ctx.globalAlpha = Math.min(.45, FX.flash); ctx.fillStyle = FX.fcol; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; FX.flash -= dt; }
    drawTransition(dt);
    CG.track(!['title', 'help', 'select', 'story', 'win', 'lose'].includes(sceneName));
  } catch (e) { console.error(e); window.__lastErr = e; }
  endInputFrame();
}
addEventListener('load', () => { setScene('title'); requestAnimationFrame(loop); });
CG.init({ keys: ['bbw_wins'], mute: on => { if (on) { CG.saved = AU.muted; AU.muted = true; try { if (AU.c) AU.c.suspend(); } catch (e) { } } else { AU.muted = CG.saved; try { if (AU.c) AU.c.resume(); } catch (e) { } } } });
