'use strict';
/* =========================================================
   art.js - vector characters, props, stages (no image files)
   ========================================================= */
const OL = 'rgba(22,8,32,.92)';

/* ---------- character ---------- */
function drawChar(c, x, y, s = 1, o = {}) {
  const t = o.t != null ? o.t : CLOCK, dir = o.dir || 1, pose = o.pose || 'idle', mood = o.mood || 'happy';
  const ph = c.ph != null ? c.ph : (c.ph = hash(c.id) % 10);
  const wp = o.wp != null ? o.wp : t * 10, walk = pose === 'walk' ? Math.sin(wp) : 0;
  let bob = 0;
  if (pose === 'walk') bob = -Math.abs(Math.cos(wp)) * 3; else if (pose === 'idle') bob = Math.sin(t * 2.4 + ph) * 1.4;
  if (pose === 'win') bob = -Math.abs(Math.sin(t * 6 + ph)) * 9;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (o.alpha != null) ctx.globalAlpha *= o.alpha;
  if (o.glow) { ell(0, 0, 40, 12); ctx.fillStyle = rg(0, 0, 2, 40, [hexA(o.glow, .7), hexA(o.glow, 0)]); ctx.fill(); }
  if (!o.noShadow) { ell(0, 0, 26, 7); ctx.fillStyle = 'rgba(0,0,0,.32)'; ctx.fill(); }
  ctx.scale(dir, 1);
  if (pose === 'lean') ctx.rotate(-.28);
  if (pose === 'hurt') ctx.rotate(-.12);
  const sit = pose === 'sit';
  ctx.translate(0, bob + (sit ? 14 : 0));
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const skin = c.skin, skD = shade(skin, -.2), top = c.top, hs = c.hair.s, hc = c.hair.c, A = c.acc || [];
  const hy = -104;

  /* back hair */
  if (hs === 'long' || hs === 'wavy') {
    ctx.beginPath(); ctx.moveTo(-26, hy - 8); ctx.quadraticCurveTo(-34, hy + 40, -26, hy + (hs === 'long' ? 64 : 54));
    if (hs === 'wavy') { for (let i = 0; i < 4; i++) ctx.quadraticCurveTo(-19 + i * 13, hy + 64 + (i % 2 ? -8 : 6), -13 + i * 13, hy + 56); ctx.lineTo(26, hy + 54); }
    else ctx.lineTo(26, hy + 64);
    ctx.quadraticCurveTo(34, hy + 40, 26, hy - 8); ctx.closePath(); fs(shade(hc, -.12), OL, 2.4);
  }
  if (hs === 'pony') { ctx.save(); ctx.translate(20, hy - 14); ctx.rotate(.55 + Math.sin(t * 3 + ph) * .12); rr(-8, 0, 17, 50, 9); fs(hc, OL, 2.4); ctx.restore(); }

  /* legs */
  const leg = (hx, a, len) => { ctx.save(); ctx.translate(hx, -36); ctx.rotate(a); rr(-6.5, 0, 13, len, 6); fs(lg(-6, 0, 6, 0, [shade(c.pants, .1), shade(c.pants, -.15)]), OL, 2.4); ell(2, len, 9.5, 5.5); fs(c.shoe, OL, 2.2); ctx.restore(); };
  if (sit) { leg(-10, .2, 22); leg(10, -.2, 22); } else { leg(-8, walk * .5, 34); leg(8, -walk * .5, 34); }

  /* torso */
  const tt = top.t, long = tt === 'dress' || tt === 'kurta' || tt === 'saree', tl = long ? -20 : -34;
  const torso = () => {
    ctx.beginPath(); ctx.moveTo(-19, -74); ctx.quadraticCurveTo(0, -80, 19, -74);
    if (tt === 'dress' || tt === 'saree') { ctx.lineTo(15, -50); ctx.lineTo(27, tl); ctx.quadraticCurveTo(0, tl + 7, -27, tl); ctx.lineTo(-15, -50); }
    else { ctx.lineTo(17, tl); ctx.quadraticCurveTo(0, tl + 3, -17, tl); }
    ctx.closePath();
  };
  torso(); ctx.fillStyle = lg(-22, 0, 22, 0, [shade(top.c1, .15), top.c1, top.c2]); ctx.fill();
  ctx.save(); torso(); ctx.clip();
  switch (tt) {
    case 'hoodie':
      rr(-13, -54, 26, 13, 6); fs(shade(top.c1, -.18)); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-5, -74); ctx.lineTo(-6, -60); ctx.moveTo(5, -74); ctx.lineTo(6, -60); ctx.stroke();
      if (top.print) T(top.print, 0, -64, 9, 'rgba(255,255,255,.85)', 'center', { w: 800, sh: false }); break;
    case 'tshirt': if (top.print) T(top.print, 0, -58, 14, 'rgba(255,255,255,.9)', 'center', { w: 800, sh: false }); ctx.beginPath(); ctx.arc(0, -78, 8, .1 * Math.PI, .9 * Math.PI); ctx.strokeStyle = shade(top.c1, -.3); ctx.lineWidth = 2; ctx.stroke(); break;
    case 'shirt': ctx.strokeStyle = shade(top.c1, -.3); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(0, -76); ctx.lineTo(0, tl); ctx.stroke(); for (let i = 0; i < 4; i++) { circ(2.5, -68 + i * 9, 1.4); ctx.fillStyle = '#fff'; ctx.fill(); } ctx.beginPath(); ctx.moveTo(-9, -77); ctx.lineTo(0, -68); ctx.lineTo(9, -77); ctx.fillStyle = shade(top.c1, .35); ctx.fill(); break;
    case 'jacket': ctx.fillStyle = top.c3 || '#fff'; ctx.beginPath(); ctx.moveTo(-7, -78); ctx.lineTo(7, -78); ctx.lineTo(5, tl); ctx.lineTo(-5, tl); ctx.fill(); ctx.strokeStyle = shade(top.c1, -.35); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-8, -77); ctx.lineTo(-3, -58); ctx.moveTo(8, -77); ctx.lineTo(3, -58); ctx.stroke(); break;
    case 'tank': ctx.fillStyle = skin; ctx.fillRect(-20, -80, 9, 16); ctx.fillRect(11, -80, 9, 16); ctx.beginPath(); ctx.arc(0, -78, 9, 0, Math.PI); ctx.fill(); break;
    case 'track': ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.fillRect(-16, -74, 3, 44); ctx.fillRect(13, -74, 3, 44); ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, -78); ctx.lineTo(0, tl); ctx.stroke(); break;
    case 'kurta': ctx.fillStyle = '#c9a227'; ctx.fillRect(-2, -78, 4, 28); for (let i = 0; i < 3; i++) { circ(0, -72 + i * 8, 1.8); ctx.fillStyle = '#f7c948'; ctx.fill(); } ctx.strokeStyle = 'rgba(201,162,39,.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-26, -28); ctx.lineTo(26, -28); ctx.stroke(); break;
    case 'dress': ctx.fillStyle = shade(top.c1, -.25); ctx.fillRect(-20, -52, 40, 5); for (let i = 0; i < 5; i++) { ctx.fillStyle = 'rgba(255,255,255,.55)'; star4(-14 + i * 7, -36 + (i % 2) * 8, 2); } break;
    case 'saree': ctx.fillStyle = top.c2; ctx.beginPath(); ctx.moveTo(-19, -76); ctx.lineTo(-8, -76); ctx.lineTo(28, -26); ctx.lineTo(16, -20); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#f7c948'; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = '#f7c948'; ctx.fillRect(-28, -24, 56, 3); break;
  }
  ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(-19, -80, 9, 60);
  ctx.restore();
  torso(); ctx.lineWidth = 2.4; ctx.strokeStyle = OL; ctx.stroke();
  if (A.includes('chain')) { ctx.beginPath(); ctx.arc(0, -80, 13, .2 * Math.PI, .8 * Math.PI); ctx.strokeStyle = '#f7c948'; ctx.lineWidth = 2.6; ctx.stroke(); circ(0, -66, 3.6); fs('#ffd84a', OL, 1.2); }

  /* arms */
  const arm = (side, a, front) => {
    ctx.save(); ctx.translate(side * 19, -71); ctx.rotate(a);
    const sleeve = tt === 'tank' ? skin : top.c1;
    rr(-6, 0, 12, 30, 6); fs(lg(-6, 0, 6, 0, [shade(sleeve, .1), shade(sleeve, -.18)]), OL, 2.4);
    if (tt === 'track') { ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.fillRect(-1.5, 2, 3, 22); }
    const gl = A.includes('gloves') || o.gloves;
    if (o.prop === 'pillow' && front) { ctx.save(); ctx.translate(0, 34); ctx.rotate(-a * .6); rr(-20, -4, 40, 28, 10); fs(lg(0, -4, 0, 24, ['#ffffff', '#ffd9ec']), OL, 2.2); ctx.fillStyle = '#ff8ac0'; ctx.fillRect(-15, 8, 30, 4); ctx.restore(); }
    circ(0, 32, gl ? 9.5 : 6); fs(gl ? '#e8283f' : skin, OL, 2.2);
    ctx.restore();
  };
  let aL = .12 + Math.sin(t * 2 + ph) * .05, aR = -.12 - Math.sin(t * 2 + ph) * .05;
  if (pose === 'walk') { aL = walk * .6; aR = -walk * .6; }
  else if (pose === 'punch') { aR = -1.55; aL = .35; }
  else if (pose === 'wind') { aR = 2.5; aL = .3; }
  else if (pose === 'block') { aL = -2.55; aR = 2.55; }
  else if (pose === 'win') { aL = 2.75 + Math.sin(t * 8) * .15; aR = -2.75 - Math.sin(t * 8) * .15; }
  else if (pose === 'lean') { aL = -1.35; aR = -1.45; }
  else if (pose === 'hurt') { aL = 1 + Math.sin(t * 22) * .3; aR = -1 - Math.sin(t * 22) * .3; }
  else if (pose === 'sit') { aL = .45; aR = -.45; }
  else if (pose === 'wave') { aL = .15; aR = -2.6 + Math.sin(t * 9) * .35; }
  else if (pose === 'point') { aL = .15; aR = -1.6; }
  arm(-1, aL, false); arm(1, aR, true);

  /* neck + head */
  rr(-5, -84, 10, 11, 3); fs(skD);
  circ(-23, hy + 2, 5); fs(skin, OL, 2.2); circ(23, hy + 2, 5); fs(skin, OL, 2.2);
  ell(0, hy, 24, 25); fs(rg(-7, hy - 9, 2, 32, [shade(skin, .14), skin, skD]), OL, 2.4);

  /* face */
  const blink = ((t + ph * .37) % 3.9) < .13;
  const look = o.look || 0, ey = hy + 1;
  if (A.includes('beard')) { ctx.beginPath(); ctx.moveTo(-22, hy + 2); ctx.quadraticCurveTo(-21, hy + 27, 0, hy + 28); ctx.quadraticCurveTo(21, hy + 27, 22, hy + 2); ctx.quadraticCurveTo(14, hy + 15, 0, hy + 14); ctx.quadraticCurveTo(-14, hy + 15, -22, hy + 2); ctx.fillStyle = hexA(hc, .92); ctx.fill(); }
  for (const sx of [-1, 1]) {
    const X = sx * 8.5;
    if (mood === 'ko') { ctx.strokeStyle = OL; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(X - 4, ey - 4); ctx.lineTo(X + 4, ey + 4); ctx.moveTo(X + 4, ey - 4); ctx.lineTo(X - 4, ey + 4); ctx.stroke(); }
    else if (blink) { ctx.beginPath(); ctx.moveTo(X - 5, ey + 1); ctx.quadraticCurveTo(X, ey + 3, X + 5, ey + 1); ctx.strokeStyle = OL; ctx.lineWidth = 2.2; ctx.stroke(); }
    else {
      ell(X, ey, 5.4, mood === 'shock' ? 7.2 : 6.3); fs('#ffffff', OL, 1.6);
      circ(X + look * 1.6, ey + .8, 3.7); ctx.fillStyle = c.eye || '#3a2414'; ctx.fill();
      circ(X + look * 1.6, ey + .8, 1.8); ctx.fillStyle = '#000'; ctx.fill();
      circ(X + look * 1.6 - 1.3, ey - .9, 1.25); ctx.fillStyle = '#fff'; ctx.fill();
      if (c.f) { ctx.beginPath(); ctx.moveTo(X + sx * 4, ey - 5); ctx.lineTo(X + sx * 7.5, ey - 7.5); ctx.strokeStyle = OL; ctx.lineWidth = 1.8; ctx.stroke(); }
    }
    const by = ey - 10;
    const inner = { angry: by + 2.8, sad: by - 3, shock: by - 5 }[mood], outer = { angry: by - 2.5, sad: by + 1.2, shock: by - 5 }[mood];
    const iy = inner != null ? inner : by - 1, oy = outer != null ? outer : by - 1.8;
    ctx.beginPath(); ctx.moveTo(X + sx * 5.5, oy); ctx.quadraticCurveTo(X, Math.min(iy, oy) - 2, X - sx * 4.5, iy); ctx.strokeStyle = shade(hc, -.25); ctx.lineWidth = 2.6; ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(-1, hy + 6); ctx.quadraticCurveTo(2.5, hy + 9, -1, hy + 10.5); ctx.strokeStyle = skD; ctx.lineWidth = 1.7; ctx.stroke();
  if (c.f || mood === 'love') { ell(-14, hy + 10, 4.6, 2.6); ctx.fillStyle = 'rgba(255,90,130,.38)'; ctx.fill(); ell(14, hy + 10, 4.6, 2.6); ctx.fill(); }
  if (A.includes('mustache')) { ell(-4.5, hy + 12, 5.5, 2.2, .15); ctx.fillStyle = hc; ctx.fill(); ell(4.5, hy + 12, 5.5, 2.2, -.15); ctx.fill(); }
  const my = hy + 16;
  ctx.strokeStyle = OL; ctx.lineWidth = 2;
  switch (mood) {
    case 'happy': case 'love': ctx.beginPath(); ctx.moveTo(-7, my - 1); ctx.quadraticCurveTo(0, my + 9, 7, my - 1); ctx.closePath(); fs('#7a1f2b', OL, 1.8); ctx.fillStyle = '#fff'; ctx.fillRect(-4.5, my - .5, 9, 2.2); break;
    case 'sad': ctx.beginPath(); ctx.moveTo(-6, my + 4); ctx.quadraticCurveTo(0, my - 3, 6, my + 4); ctx.stroke(); break;
    case 'angry': rr(-7, my - 2, 14, 6, 2); fs('#ffffff', OL, 1.8); ctx.beginPath(); ctx.moveTo(-6, my + 1); ctx.lineTo(6, my + 1); ctx.stroke(); break;
    case 'shock': ell(0, my + 2, 4, 5.5); fs('#5a1020', OL, 1.6); break;
    case 'smirk': ctx.beginPath(); ctx.moveTo(-6, my + 1); ctx.quadraticCurveTo(2, my + 4, 7, my - 2); ctx.stroke(); break;
    case 'ko': ctx.beginPath(); ctx.moveTo(-6, my + 2); for (let i = 0; i < 4; i++) ctx.lineTo(-6 + (i + 1) * 3, my + (i % 2 ? 2 : -1)); ctx.stroke(); break;
    default: ctx.beginPath(); ctx.moveTo(-5, my + 1); ctx.lineTo(5, my + 1); ctx.stroke();
  }

  /* front hair */
  ctx.fillStyle = hc; ctx.strokeStyle = OL; ctx.lineWidth = 2.4;
  ctx.beginPath();
  switch (hs) {
    case 'short': ctx.moveTo(-24, hy - 1); ctx.quadraticCurveTo(-27, hy - 31, 0, hy - 30); ctx.quadraticCurveTo(27, hy - 31, 24, hy - 1); ctx.quadraticCurveTo(19, hy - 17, 8, hy - 15); ctx.quadraticCurveTo(-2, hy - 21, -10, hy - 14); ctx.quadraticCurveTo(-18, hy - 14, -24, hy - 1); break;
    case 'buzz': ctx.moveTo(-23, hy - 5); ctx.quadraticCurveTo(0, hy - 37, 23, hy - 5); ctx.quadraticCurveTo(0, hy - 21, -23, hy - 5); break;
    case 'spiky': [[-25, -1], [-29, -22], [-17, -20], [-15, -40], [-4, -27], [4, -44], [11, -27], [21, -38], [19, -20], [30, -21], [25, -1], [14, -14], [0, -18], [-14, -13]].forEach(([px, py], i) => i ? ctx.lineTo(px, hy + py) : ctx.moveTo(px, hy + py)); ctx.closePath(); break;
    case 'long': case 'wavy': case 'pony': ctx.moveTo(-26, hy + 6); ctx.quadraticCurveTo(-29, hy - 33, 0, hy - 31); ctx.quadraticCurveTo(29, hy - 33, 26, hy + 6); ctx.quadraticCurveTo(21, hy - 13, 6, hy - 19); ctx.quadraticCurveTo(-12, hy - 13, -26, hy + 6); break;
    case 'bun': circ(0, hy - 31, 11); fs(hc, OL, 2.4); ctx.beginPath(); ctx.moveTo(-24, hy - 2); ctx.quadraticCurveTo(-26, hy - 30, 0, hy - 28); ctx.quadraticCurveTo(26, hy - 30, 24, hy - 2); ctx.quadraticCurveTo(12, hy - 18, 0, hy - 19); ctx.quadraticCurveTo(-12, hy - 18, -24, hy - 2); break;
  }
  ctx.fillStyle = lg(0, hy - 35, 0, hy, [shade(hc, .25), hc]); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(-8, hy - 22, 8, 3, -.4, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.fill();

  /* head accessories */
  if (A.includes('cap')) { ctx.beginPath(); ctx.moveTo(-25, hy - 8); ctx.quadraticCurveTo(-26, hy - 37, 0, hy - 37); ctx.quadraticCurveTo(26, hy - 37, 25, hy - 8); ctx.closePath(); fs(lg(0, hy - 37, 0, hy - 8, [shade(c.capC, .3), c.capC]), OL, 2.4); ell(6, hy - 8, 27, 6); fs(shade(c.capC, -.25), OL, 2.2); circ(0, hy - 37, 3); fs('#f7c948'); }
  if (A.includes('headset')) { ctx.beginPath(); ctx.arc(0, hy - 4, 29, Math.PI * 1.1, Math.PI * 1.9); ctx.lineWidth = 5; ctx.strokeStyle = '#1a1a24'; ctx.stroke(); rr(-32, hy - 7, 11, 19, 4); fs('#ff2e4d', OL, 2); rr(21, hy - 7, 11, 19, 4); fs('#ff2e4d', OL, 2); ctx.beginPath(); ctx.moveTo(-27, hy + 10); ctx.quadraticCurveTo(-24, hy + 22, -10, hy + 19); ctx.lineWidth = 3; ctx.strokeStyle = '#1a1a24'; ctx.stroke(); circ(-9, hy + 19, 3); fs('#444'); }
  if (A.includes('sunglasses')) { rr(-16, hy - 5, 14, 9, 3); fs(lg(0, hy - 5, 0, hy + 4, ['#3a3a4a', '#05050a']), '#000', 1.5); rr(2, hy - 5, 14, 9, 3); fs(lg(0, hy - 5, 0, hy + 4, ['#3a3a4a', '#05050a']), '#000', 1.5); ctx.beginPath(); ctx.moveTo(-2, hy - 2); ctx.lineTo(2, hy - 2); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fillRect(-13, hy - 3, 4, 2); ctx.fillRect(5, hy - 3, 4, 2); }
  if (A.includes('glasses')) { ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 2; circ(-8.5, ey, 6.8); ctx.stroke(); circ(8.5, ey, 6.8); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-1.7, ey); ctx.lineTo(1.7, ey); ctx.stroke(); }
  if (A.includes('earrings')) { circ(-23, hy + 11, 3); fs('#f7c948', OL, 1); circ(23, hy + 11, 3); fs('#f7c948', OL, 1); }
  if (A.includes('bindi')) { circ(0, hy - 11, 2.2); fs('#e0103a'); }
  if (o.crown) drawCrown(0, hy - 40, .7);
  ctx.restore();

  if (o.tag) {
    ctx.font = `800 ${o.tagSize || 13}px ${FB}`; const tw = ctx.measureText(o.tag).width + 16, ty = y + 10 * s + 6;
    rr(x - tw / 2, ty - 10, tw, 20, 10); ctx.fillStyle = 'rgba(10,4,24,.82)'; ctx.fill(); ctx.strokeStyle = o.tagCol || 'rgba(255,255,255,.4)'; ctx.lineWidth = 1.5; ctx.stroke();
    T(o.tag, x, ty + 1, o.tagSize || 13, o.tagCol || '#fff', 'center', { w: 800, sh: false });
  }
}

function drawPortrait(c, x, y, r, o = {}) {
  ctx.save();
  if (o.glow) { ctx.shadowColor = o.glow; ctx.shadowBlur = 22; }
  circ(x, y, r); ctx.fillStyle = rg(x, y - r * .3, 2, r * 1.25, [shade(c.top.c1, .45), c.top.c1, shade(c.top.c2, -.35)]); ctx.fill();
  ctx.shadowBlur = 0; ctx.save(); circ(x, y, r); ctx.clip();
  if (o.gray) ctx.filter = 'grayscale(1) brightness(.6)';
  const s = r / 38; drawChar(c, x, y - r * .1 + 104 * s, s, { noShadow: 1, mood: o.mood, pose: 'idle', t: o.t });
  ctx.filter = 'none'; ctx.restore();
  circ(x, y, r); ctx.lineWidth = Math.max(2, r * .08); ctx.strokeStyle = o.ring || lg(x - r, y - r, x + r, y + r, ['#fff3b0', '#b8860b', '#ffe08a']); ctx.stroke();
  if (o.x) { ctx.strokeStyle = C.red; ctx.lineWidth = r * .14; ctx.beginPath(); ctx.moveTo(x - r * .6, y - r * .6); ctx.lineTo(x + r * .6, y + r * .6); ctx.moveTo(x + r * .6, y - r * .6); ctx.lineTo(x - r * .6, y + r * .6); ctx.stroke(); }
  ctx.restore();
}

/* ---------- props ---------- */
function drawCrown(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(-18, 8); ctx.lineTo(-20, -10); ctx.lineTo(-9, 0); ctx.lineTo(0, -16); ctx.lineTo(9, 0); ctx.lineTo(20, -10); ctx.lineTo(18, 8); ctx.closePath();
  fs(lg(0, -16, 0, 8, ['#fff3b0', '#f7c948', '#b8860b']), OL, 2); circ(0, -16, 3); fs(C.red); circ(-20, -10, 2.5); fs(C.teal); circ(20, -10, 2.5); fs(C.teal); ctx.restore();
}
function heartShape(x, y, r, col, glow) {
  ctx.save(); if (glow) { ctx.shadowColor = col; ctx.shadowBlur = glow; }
  ctx.beginPath(); ctx.moveTo(x, y + r * .9); ctx.bezierCurveTo(x - r * 1.7, y - r * .1, x - r * .9, y - r * 1.15, x, y - r * .45); ctx.bezierCurveTo(x + r * .9, y - r * 1.15, x + r * 1.7, y - r * .1, x, y + r * .9);
  ctx.fillStyle = lg(0, y - r, 0, y + r, [shade(col, .35), col, shade(col, -.25)]); ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.stroke(); ctx.restore();
}
function drawEye(x, y, s = 1, t = CLOCK, rays = true) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (rays) { ctx.save(); ctx.rotate(t * .12); for (let i = 0; i < 24; i++) { ctx.rotate(Math.PI / 12); ctx.fillStyle = i % 2 ? 'rgba(247,201,72,.09)' : 'rgba(255,79,160,.06)'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-16, -260); ctx.lineTo(16, -260); ctx.fill(); } ctx.restore(); }
  ctx.shadowColor = 'rgba(247,201,72,.85)'; ctx.shadowBlur = 34;
  circ(0, 0, 104); ctx.fillStyle = lg(0, -104, 0, 104, ['#fff3b0', '#f7c948', '#8a5a05']); ctx.fill(); ctx.shadowBlur = 0;
  circ(0, 0, 93); ctx.fillStyle = '#1a0830'; ctx.fill();
  ctx.strokeStyle = 'rgba(247,201,72,.6)'; ctx.lineWidth = 3;
  for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 84, Math.sin(a) * 84); ctx.lineTo(Math.cos(a) * 91, Math.sin(a) * 91); ctx.stroke(); }
  circ(0, 0, 80); ctx.fillStyle = rg(-20, -24, 6, 80, ['#3a1a66', '#14052a', '#05010c']); ctx.fill();
  const ap = 32 + Math.sin(t * .8) * 6, L = Math.sqrt(80 * 80 - ap * ap);
  ctx.save(); ctx.rotate(t * .25); ctx.strokeStyle = 'rgba(255,79,160,.4)'; ctx.lineWidth = 2.5;
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, px = Math.cos(a) * ap, py = Math.sin(a) * ap; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - Math.sin(a) * L, py + Math.cos(a) * L); ctx.stroke(); }
  ctx.restore();
  circ(0, 0, ap); ctx.fillStyle = rg(0, 0, 2, ap, ['#ffd0ea', '#ff4fa0', '#a3135f', '#2a0520']); ctx.fill();
  circ(0, 0, ap * .42); ctx.fillStyle = '#07010c'; ctx.fill();
  circ(-30, -34, 14); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fill(); circ(24, 26, 5); ctx.fill();
  if ((t % 1.4) < 1) { ctx.shadowColor = '#ff2d3d'; ctx.shadowBlur = 16; circ(74, -74, 11); ctx.fillStyle = '#ff2d3d'; ctx.fill(); ctx.shadowBlur = 0; }
  ctx.restore();
}
function drawTrophy(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.shadowColor = 'rgba(247,201,72,.9)'; ctx.shadowBlur = 30;
  const g = lg(-34, 0, 34, 0, ['#8a5a05', '#fff3b0', '#f7c948', '#fff3b0', '#8a5a05']);
  ctx.beginPath(); ctx.moveTo(-34, -46); ctx.lineTo(34, -46); ctx.quadraticCurveTo(34, 6, 0, 16); ctx.quadraticCurveTo(-34, 6, -34, -46); ctx.fillStyle = g; ctx.fill(); ctx.shadowBlur = 0; ctx.strokeStyle = '#6a4000'; ctx.lineWidth = 2; ctx.stroke();
  ctx.lineWidth = 6; ctx.strokeStyle = '#d89a12'; ctx.beginPath(); ctx.arc(-36, -26, 13, Math.PI * .5, Math.PI * 1.5); ctx.stroke(); ctx.beginPath(); ctx.arc(36, -26, 13, -Math.PI * .5, Math.PI * .5); ctx.stroke();
  ctx.fillStyle = g; ctx.fillRect(-5, 14, 10, 18); rr(-26, 30, 52, 12, 3); ctx.fill(); rr(-32, 41, 64, 14, 3); ctx.fillStyle = '#2a0a4a'; ctx.fill(); ctx.strokeStyle = '#f7c948'; ctx.lineWidth = 2; ctx.stroke();
  T('BDH', 0, 48.5, 10, '#f7c948', 'center', { w: 800, sh: false });
  ctx.save(); ctx.translate(0, -18); ctx.scale(.16, .16); drawEye(0, 0, 1, CLOCK, false); ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.beginPath(); ctx.ellipse(-16, -30, 5, 14, .2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
function drawThrone(x, y, s = 1, col = '#7b3fe4') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ell(0, 0, 40, 9); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fill();
  ctx.fillStyle = '#6a4000'; ctx.fillRect(-30, -24, 6, 24); ctx.fillRect(24, -24, 6, 24);
  rr(-32, -130, 64, 100, [30, 30, 6, 6]); fs(lg(-32, 0, 32, 0, [shade(col, .2), col, shade(col, -.3)]), '#f7c948', 4);
  rr(-22, -118, 44, 76, [22, 22, 4, 4]); fs(lg(0, -118, 0, -42, [shade(col, -.15), shade(col, -.4)]));
  for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) { circ(-12 + i * 12, -104 + j * 16, 2); fs('#f7c948'); }
  rr(-38, -40, 76, 18, 6); fs(lg(0, -40, 0, -22, [shade(col, .3), shade(col, -.2)]), '#f7c948', 3);
  rr(-42, -62, 10, 30, 4); fs('#d89a12', OL, 1.5); rr(32, -62, 10, 30, 4); fs('#d89a12', OL, 1.5);
  circ(0, -132, 7); fs('#f7c948', OL, 1.5);
  ctx.restore();
}
function bubble(x, y, text, col = '#fff', bg = 'rgba(255,255,255,.95)', tc = '#1a0a2a') {
  ctx.font = `700 13px ${FB}`; const w = Math.min(220, ctx.measureText(text).width + 20), L = wrapLines(text, 200, 13, 700), h = L.length * 16 + 12;
  ctx.save(); rr(x - w / 2, y - h, w, h, 10); ctx.fillStyle = bg; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 6, y - 1); ctx.lineTo(x, y + 8); ctx.lineTo(x + 6, y - 1); ctx.fillStyle = bg; ctx.fill();
  L.forEach((l, i) => T(l, x, y - h + 14 + i * 16, 13, tc, 'center', { w: 700, sh: false })); ctx.restore();
}
function groceryIcon(i, x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineWidth = 2.5; ctx.strokeStyle = OL;
  if (i === 0) { ctx.beginPath(); ctx.moveTo(-22, -26); ctx.lineTo(22, -26); ctx.lineTo(26, 28); ctx.lineTo(-26, 28); ctx.closePath(); fs('#f2e6c8', OL, 2.5); ctx.fillStyle = '#c0392b'; ctx.fillRect(-18, -4, 36, 14); T('ATTA', 0, 3, 11, '#fff', 'center', { w: 800, sh: false }); ctx.beginPath(); ctx.moveTo(-22, -26); ctx.lineTo(-14, -34); ctx.lineTo(14, -34); ctx.lineTo(22, -26); ctx.stroke(); }
  else if (i === 1) { ell(0, 6, 30, 16); fs('#f1f1f1', OL, 2.5); ell(0, 0, 26, 8); fs('#f7b733'); for (let k = 0; k < 8; k++) { circ(-16 + k * 4.5, -1 + (k % 2) * 3, 2); fs('#e08a00'); } }
  else if (i === 2) { rr(-18, -18, 32, 38, [4, 4, 14, 14]); fs('#ffffff', OL, 2.5); ctx.beginPath(); ctx.arc(18, 0, 9, -Math.PI / 2, Math.PI / 2); ctx.stroke(); rr(-15, -14, 26, 8, 2); fs('#a0522d'); for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(-8 + k * 8, -24); ctx.quadraticCurveTo(-4 + k * 8, -32, -8 + k * 8, -40); ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.stroke(); } }
  else { rr(-14, -14, 28, 42, 8); fs('#f4f8ff', OL, 2.5); rr(-14, -26, 28, 14, [8, 8, 0, 0]); fs('#9aa6b8', OL, 2.5); for (let k = 0; k < 3; k++) { circ(-6 + k * 6, -20, 1.6); fs('#333'); } T('SALT', 0, 8, 9, '#333', 'center', { w: 800, sh: false }); }
  ctx.restore();
}

/* ---------- stage backgrounds ---------- */
const STAGEPAL = { purple: ['#1a0838', '#3d1278', '#9b6bff'], red: ['#2a0612', '#6b0f2a', '#ff5a70'], teal: ['#03202a', '#0b4f5c', '#29e3d4'], gold: ['#241500', '#5c3c00', '#f7c948'], pink: ['#2a0620', '#6b0f4e', '#ff4fa0'] };
function stageBG(v = 'purple', eye = true) {
  const p = STAGEPAL[v] || STAGEPAL.purple;
  blit('stage_' + v + eye, 0, 0, W, H, () => {
    ctx.fillStyle = lg(0, 0, 0, H, [p[0], p[1], '#07020f']); ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 17; i++) for (let j = 0; j < 6; j++) { const x = 4 + i * 75, y = 66 + j * 56; rr(x, y, 70, 50, 6); ctx.fillStyle = `rgba(255,255,255,${.025 + ((i * 7 + j * 3) % 5) * .012})`; ctx.fill(); ctx.strokeStyle = hexA(p[2], .22); ctx.lineWidth = 1; ctx.stroke(); }
    ctx.fillStyle = '#23232f'; ctx.fillRect(0, 18, W, 18); ctx.strokeStyle = '#4a4a5e'; ctx.lineWidth = 2; for (let x = 0; x < W; x += 24) { ctx.beginPath(); ctx.moveTo(x, 18); ctx.lineTo(x + 12, 36); ctx.lineTo(x + 24, 18); ctx.stroke(); }
    for (let i = 0; i < 10; i++) { const x = 64 + i * 128; rr(x - 11, 34, 22, 24, 5); ctx.fillStyle = '#111118'; ctx.fill(); circ(x, 58, 8); ctx.fillStyle = rg(x, 58, 1, 8, ['#ffffff', p[2]]); ctx.fill(); }
    const fy = 440; ctx.fillStyle = lg(0, fy, 0, H, ['#14072a', shade(p[1], -.25), '#05010c']); ctx.fillRect(0, fy, W, H - fy);
    ctx.strokeStyle = hexA(p[2], .16); ctx.lineWidth = 1.5;
    for (let i = -14; i <= 14; i++) { ctx.beginPath(); ctx.moveTo(640 + i * 46, fy); ctx.lineTo(640 + i * 160, H); ctx.stroke(); }
    for (let k = 1; k < 9; k++) { const y = fy + Math.pow(k / 9, 1.7) * (H - fy); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    ctx.fillStyle = lg(0, fy - 5, 0, fy + 12, [hexA(p[2], 0), hexA(p[2], .95), hexA(p[2], 0)]); ctx.fillRect(0, fy - 5, W, 17);
    if (eye) { ctx.globalAlpha = .9; drawEye(640, 250, 1.05, 2.2); ctx.globalAlpha = 1; }
    ctx.fillStyle = rg(640, fy + 140, 10, 520, [hexA(p[2], .18), hexA(p[2], 0)]); ctx.fillRect(0, fy, W, H - fy);
  });
}
function stageFX(v = 'purple') {
  const col = (STAGEPAL[v] || STAGEPAL.purple)[2];
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 4; i++) { const x0 = 160 + i * 320, a = Math.sin(CLOCK * .55 + i * 1.7) * .42; ctx.save(); ctx.translate(x0, 58); ctx.rotate(a); ctx.fillStyle = lg(0, 0, 0, 660, [hexA(col, .2), hexA(col, 0)]); ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(8, 0); ctx.lineTo(130, 660); ctx.lineTo(-130, 660); ctx.fill(); ctx.restore(); }
  const sx = (CLOCK * 260) % (W + 400) - 200; ctx.fillStyle = lg(sx - 130, 0, sx + 130, 0, ['rgba(255,255,255,0)', 'rgba(255,255,255,.06)', 'rgba(255,255,255,0)']); ctx.fillRect(sx - 130, 66, 260, 336);
  ctx.restore();
}
