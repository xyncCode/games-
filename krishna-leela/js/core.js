'use strict';
/* =========================================================
   core.js - crisp canvas, input, UI widgets, particles and
   Indian-classical style synth audio (no audio files needed)
   ========================================================= */
const W = 1280, H = 720;
const cv = document.getElementById('game');
const MAIN = cv.getContext('2d');
let ctx = MAIN, K = 1, CLOCK = 0;
const CACHE = new Map();

function resize() {
  const s = Math.min(innerWidth / W, innerHeight / H), d = Math.min(2.5, window.devicePixelRatio || 1);
  K = s * d;
  cv.width = Math.max(1, Math.round(W * K)); cv.height = Math.max(1, Math.round(H * K));
  cv.style.width = (W * s) + 'px'; cv.style.height = (H * s) + 'px';
  cv.style.left = ((innerWidth - W * s) / 2) + 'px'; cv.style.top = ((innerHeight - H * s) / 2) + 'px';
  CACHE.clear();
}
addEventListener('resize', resize); resize();

const FH = '"Yatra One","Baloo 2",Georgia,serif';
const FB = '"Baloo 2","Segoe UI",Arial,sans-serif';
if (document.fonts) {
  const SAMPLE = LANG === 'hi' ? 'Aअ' : 'A';   // the sample text decides which font subset loads (Latin / Devanagari)
  ['500', '600', '700', '800'].forEach(w => document.fonts.load(`${w} 20px "Baloo 2"`, SAMPLE).then(() => CACHE.clear()).catch(() => { }));
  document.fonts.load('400 20px "Yatra One"', SAMPLE).then(() => CACHE.clear()).catch(() => { });
}

const C = { gold: '#f7c948', gold2: '#b8860b', pink: '#ff7aa8', teal: '#3fd6c8', red: '#ff4a3d', green: '#6fd66a', purple: '#9a5fe0', ink: '#1a0806', dim: '#e8d2a8', blue: '#6b9cff', saffron: '#ff8a1f', maroon: '#6b1020', cream: '#fff1d6' };

/* ---------- math ---------- */
const TAU = Math.PI * 2;
const rand = (a = 0, b = 1) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(rand(a, b + 1));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ease = { out: t => 1 - Math.pow(1 - clamp(t, 0, 1), 3), back: t => { t = clamp(t, 0, 1); const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }, inOut: t => { t = clamp(t, 0, 1); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; } };
function hash(s) { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); }
function seeded(seed) { let s = (seed >>> 0) || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function hexRGB(hex) { let c = hex.replace('#', ''); if (c.length === 3) c = c.split('').map(x => x + x).join(''); const n = parseInt(c, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function hexA(hex, a) { const [r, g, b] = hexRGB(hex); return `rgba(${r},${g},${b},${a})`; }
function shade(hex, amt) { let [r, g, b] = hexRGB(hex); const f = amt < 0 ? 0 : 255, p = Math.abs(amt); r = Math.round((f - r) * p + r); g = Math.round((f - g) * p + g); b = Math.round((f - b) * p + b); return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1); }
function mix(h1, h2, t) { const a = hexRGB(h1), b = hexRGB(h2); return '#' + ((1 << 24) | (Math.round(lerp(a[0], b[0], t)) << 16) | (Math.round(lerp(a[1], b[1], t)) << 8) | Math.round(lerp(a[2], b[2], t))).toString(16).slice(1); }
const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);

/* ---------- caching (crisp offscreen layers) ---------- */
function withCtx(g, fn) { const o = ctx; ctx = g; try { fn(); } finally { ctx = o; } }
function cached(key, w, h, fn) {
  let c = CACHE.get(key);
  if (!c) { c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w * K)); c.height = Math.max(1, Math.ceil(h * K)); const g = c.getContext('2d'); g.setTransform(K, 0, 0, K, 0, 0); withCtx(g, fn); CACHE.set(key, c); }
  return c;
}
function blit(key, x, y, w, h, fn) { ctx.drawImage(cached(key, w, h, fn), x, y, w, h); }

/* ---------- primitives ---------- */
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function circ(x, y, r) { ctx.beginPath(); ctx.arc(x, y, Math.max(.1, r), 0, TAU); }
function ell(x, y, rx, ry, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), rot, 0, TAU); }
function lg(x0, y0, x1, y1, st) { const g = ctx.createLinearGradient(x0, y0, x1, y1); st.forEach((c, i) => g.addColorStop(i / (st.length - 1), c)); return g; }
function rg(x, y, r0, r1, st) { const g = ctx.createRadialGradient(x, y, r0, x, y, r1); st.forEach((c, i) => g.addColorStop(i / (st.length - 1), c)); return g; }
function fs(fill, stroke, lw) { if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.lineWidth = lw || 2; ctx.strokeStyle = stroke; ctx.stroke(); } }
function poly(pts) { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); }

/* ---------- text ---------- */
function T(s, x, y, size = 20, col = '#fff', al = 'left', o = {}) {
  ctx.font = `${o.w || 700} ${size}px ${o.f || FB}`; ctx.textAlign = al; ctx.textBaseline = o.base || 'middle';
  if (o.stroke) { ctx.lineJoin = 'round'; ctx.lineWidth = o.sw || size / 4.5; ctx.strokeStyle = o.stroke; ctx.strokeText(s, x, y); }
  else if (o.sh !== false) { ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillText(s, x + 1.5, y + 2); }
  ctx.fillStyle = col; ctx.fillText(s, x, y);
}
function wrapLines(s, maxW, size, w = 600, f = FB) {
  ctx.font = `${w} ${size}px ${f}`; const out = [];
  for (const para of String(s).split('\n')) { let line = ''; for (const wd of para.split(' ')) { const t = line ? line + ' ' + wd : wd; if (ctx.measureText(t).width > maxW && line) { out.push(line); line = wd; } else line = t; } out.push(line); }
  return out;
}
function TW(s, x, y, maxW, size, col = '#fff', al = 'left', o = {}) { const lh = o.lh || size * 1.32; const L = wrapLines(s, maxW, size, o.w || 600, o.f); L.forEach((l, i) => T(l, x, y + i * lh, size, col, al, Object.assign({ w: 600 }, o))); return L.length * lh; }
function goldText(s, x, y, size, o = {}) {
  ctx.save(); ctx.font = `${o.w || 400} ${size}px ${o.f || FH}`; ctx.textAlign = o.al || 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.shadowColor = o.glow || 'rgba(255,190,60,.55)'; ctx.shadowBlur = size * .35; ctx.lineWidth = size * .16; ctx.strokeStyle = o.stroke || '#3a0a08'; ctx.strokeText(s, x, y); ctx.shadowBlur = 0;
  ctx.fillStyle = o.ex || '#5e2a00'; ctx.fillText(s, x, y + size * .06);
  const g = ctx.createLinearGradient(0, y - size * .5, 0, y + size * .5); (o.grad || GOLDGRAD).forEach((c, i, a) => g.addColorStop(i / (a.length - 1), c));
  ctx.fillStyle = g; ctx.fillText(s, x, y); ctx.restore();
}
const GOLDGRAD = ['#fffbe0', '#ffe27a', '#f7c948', '#c8890e'];
const SAFFGRAD = ['#fff3d6', '#ffc27a', '#ff8a1f', '#c24e00'];
const REDGRAD = ['#fff0ec', '#ffa08a', '#ff4a3d', '#9a1408'];
const BLUEGRAD = ['#eef6ff', '#a8ccff', '#5b8cff', '#2a4aa8'];

/* ---------- panels & bars ---------- */
function glass(x, y, w, h, o = {}) {
  const r = o.r || 18;
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = o.noShadow ? 0 : 26; ctx.shadowOffsetY = o.noShadow ? 0 : 8;
  rr(x, y, w, h, r); ctx.fillStyle = lg(0, y, 0, y + h, [o.c1 || 'rgba(96,26,16,.94)', o.c2 || 'rgba(34,8,6,.96)']); ctx.fill(); ctx.restore();
  ctx.save(); rr(x, y, w, h, r); ctx.strokeStyle = lg(x, y, x + w, y + h, [o.b1 || '#ffe08a', o.b2 || '#b8860b', o.b1 || '#ffe08a']); ctx.lineWidth = o.lw || 2.5; ctx.stroke();
  rr(x + 6, y + 6, w - 12, h - 12, Math.max(2, r - 5)); ctx.strokeStyle = 'rgba(255,214,120,.18)'; ctx.lineWidth = 1; ctx.stroke();
  rr(x + 3, y + 3, w - 6, Math.min(44, h * .4), Math.max(2, r - 3)); ctx.fillStyle = lg(0, y, 0, y + 44, ['rgba(255,240,200,.12)', 'rgba(255,240,200,0)']); ctx.fill(); ctx.restore();
}
function bar(x, y, w, h, f, col, o = {}) {
  rr(x, y, w, h, h / 2); ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fill();
  const fw = w * clamp(f, 0, 1);
  if (fw > 1) { ctx.save(); rr(x, y, w, h, h / 2); ctx.clip(); ctx.fillStyle = lg(0, y, 0, y + h, [shade(col, .35), col, shade(col, -.3)]); ctx.fillRect(x, y, fw, h); ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.fillRect(x, y + 1, fw, h * .32); ctx.restore(); }
  rr(x, y, w, h, h / 2); ctx.lineWidth = 1.5; ctx.strokeStyle = o.border || 'rgba(255,230,170,.45)'; ctx.stroke();
}

/* ---------- input ---------- */
const IN = { x: -999, y: -999, down: false, tap: null, up: null, keys: {}, pressed: new Set(), lastMove: 0 };
function evPos(e) { const r = cv.getBoundingClientRect(); IN.x = (e.clientX - r.left) * W / r.width; IN.y = (e.clientY - r.top) * H / r.height; }
cv.addEventListener('pointermove', e => { evPos(e); IN.lastMove = performance.now(); });
cv.addEventListener('pointerdown', e => { e.preventDefault(); evPos(e); IN.down = true; IN.tap = { x: IN.x, y: IN.y, used: false }; IN.lastMove = performance.now(); unlockAudio(); try { cv.setPointerCapture(e.pointerId); } catch (_) { } });
addEventListener('pointerup', e => { if (IN.down) IN.up = { x: IN.x, y: IN.y }; IN.down = false; });
addEventListener('pointercancel', () => { IN.down = false; });
addEventListener('keydown', e => {
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault();
  unlockAudio(); if (!e.repeat) IN.pressed.add(e.code); IN.keys[e.code] = true;
  if (e.code === 'KeyM' && !e.repeat) { AU.muted = !AU.muted; toast(AU.muted ? _t('Sound OFF (M)') : _t('Sound ON (M)')); if (AU.muted && window.speechSynthesis) speechSynthesis.cancel(); }
});
addEventListener('keyup', e => { IN.keys[e.code] = false; });
addEventListener('blur', () => { IN.keys = {}; IN.down = false; });
const kp = (...c) => c.some(x => IN.pressed.has(x));
const kd = (...c) => c.some(x => IN.keys[x]);
function hoverIn(x, y, w, h) { return IN.x >= x && IN.x <= x + w && IN.y >= y && IN.y <= y + h; }
function tapIn(x, y, w, h) { const t = IN.tap; if (t && !t.used && t.x >= x && t.x <= x + w && t.y >= y && t.y <= y + h) { t.used = true; return true; } return false; }
function tapAny() { const t = IN.tap; if (t && !t.used) { t.used = true; return t; } return null; }
function heldIn(x, y, w, h) { return IN.down && hoverIn(x, y, w, h); }
function endInputFrame() { IN.tap = null; IN.up = null; IN.pressed.clear(); }

/* ---------- buttons (immediate mode) ---------- */
const THEMES = {
  gold: ['#fff0b0', '#f7c948', '#b8860b', '#3a1600'], saffron: ['#ffd9a8', '#ff8a1f', '#b34700', '#ffffff'], teal: ['#c8fff6', '#3fd6c8', '#0f8a80', '#002e2a'],
  red: ['#ffb8ae', '#ff4a3d', '#a3180e', '#ffffff'], green: ['#d2f7c8', '#6fd66a', '#2a8a26', '#0a2a06'], blue: ['#d2e2ff', '#5b8cff', '#2a4aa8', '#ffffff'], dark: ['#6a2a20', '#3e140e', '#200806', '#fff1d6']
};
function button(x, y, w, h, label, o = {}) {
  const th = THEMES[o.theme || 'gold'], hov = !o.dis && hoverIn(x, y, w, h), pr = hov && IN.down;
  let hit = false;
  if (!o.dis) { if (tapIn(x, y, w, h)) hit = true; if (o.key && kp(...[].concat(o.key))) hit = true; }
  const r = o.r != null ? o.r : Math.min(h / 2.3, 18);
  ctx.save(); ctx.translate(0, pr ? 1.5 : hov ? -2 : 0);
  if (o.dis) { rr(x, y, w, h, r); ctx.fillStyle = 'rgba(70,40,30,.75)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 2; ctx.stroke(); }
  else {
    ctx.shadowColor = hov ? th[1] : 'rgba(0,0,0,.5)'; ctx.shadowBlur = hov ? 24 : 10; ctx.shadowOffsetY = hov ? 0 : 4;
    rr(x, y, w, h, r); ctx.fillStyle = lg(0, y, 0, y + h, [th[0], th[1], th[2]]); ctx.fill();
    ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; ctx.lineWidth = o.sel ? 4 : 2; ctx.strokeStyle = o.sel ? '#ffffff' : 'rgba(255,255,255,.55)'; ctx.stroke();
    rr(x + 4, y + 3, w - 8, h * .42, Math.max(2, r - 4)); ctx.fillStyle = 'rgba(255,255,255,.24)'; ctx.fill();
  }
  const tc = o.dis ? '#c9b5a5' : th[3], sz = o.size || Math.min(26, h * .42);
  if (o.wrap) { const L = wrapLines(label, w - 26, sz, 700), lh = sz * 1.15, y0 = y + h / 2 - (L.length - 1) * lh / 2; L.forEach((l, i) => T(l, x + w / 2, y0 + i * lh, sz, tc, 'center', { w: 700, sh: false })); }
  else {
    T(label, x + w / 2, y + h / 2 - (o.sub ? sz * .38 : 0) + 1, sz, tc, 'center', { w: 800, sh: false });
    if (o.sub) T(o.sub, x + w / 2, y + h / 2 + sz * .55, Math.max(11, sz * .5), o.dis ? '#999' : hexA(tc === '#ffffff' ? '#ffffff' : '#2e1000', .85), 'center', { w: 600, sh: false });
  }
  ctx.restore();
  if (hit) sfx.click();
  return hit;
}
function keyCap(x, y, label, col = '#fff') { ctx.font = `800 14px ${FB}`; const w = Math.max(24, ctx.measureText(label).width + 12); rr(x - w / 2, y - 12, w, 24, 6); ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fill(); ctx.strokeStyle = hexA(col, .7); ctx.lineWidth = 1.5; ctx.stroke(); T(label, x, y + 1, 14, col, 'center', { w: 800, sh: false }); }

/* ---------- particles ---------- */
let PS = [];
function emit(o) { PS.push(Object.assign({ x: 0, y: 0, vx: 0, vy: 0, g: 0, life: 1, r: 4, c: '#fff', k: 'dot', rot: 0, vr: 0, drag: 0, grow: 0, s: '', add: false }, o, { t: 0 })); }
function burst(x, y, n, o = {}) {
  for (let i = 0; i < n; i++) {
    const a = rand(0, TAU), sp = rand(o.smin || 60, o.smax || 320);
    emit(Object.assign({}, o, { x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp + (o.up || 0), c: Array.isArray(o.c) ? pick(o.c) : (o.c || '#fff'), r: rand(o.rmin || 2, o.rmax || 5), rot: rand(0, 6), vr: rand(-8, 8), life: rand(o.lmin || .5, o.lmax || 1.1) }));
  }
}
const PETALS = ['#ff9f1c', '#ffd23f', '#ff5d8f', '#ffffff', '#ff3d3d'];
function petals(x, y, n = 50) { burst(x, y, n, { k: 'petal', c: PETALS, g: 120, drag: 1.2, smin: 120, smax: 420, up: -200, rmin: 4, rmax: 8, lmin: 1.6, lmax: 2.8 }); }
function sparks(x, y, n = 20, c = ['#fff3b0', '#ffd23f', '#ff9f1c']) { burst(x, y, n, { k: 'star', c, add: true, drag: 2, smin: 80, smax: 360, rmin: 3, rmax: 7, lmin: .3, lmax: .8 }); }
function floatText(s, x, y, c = '#fff', size = 24) { emit({ k: 'text', s, x, y, vy: -55, c, r: size, life: 1.15 }); }
function star4(x, y, r) { ctx.beginPath(); ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.quadraticCurveTo(x, y, x, y + r); ctx.quadraticCurveTo(x, y, x - r, y); ctx.quadraticCurveTo(x, y, x, y - r); ctx.fill(); }
function updParts(dt) { for (const p of PS) { p.t += dt; p.vy += p.g * dt; if (p.drag) { p.vx *= 1 - Math.min(1, p.drag * dt); p.vy *= 1 - Math.min(1, p.drag * dt); } p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; p.r = Math.max(.1, p.r + p.grow * dt); } PS = PS.filter(p => p.t < p.life); }
function drawParts() {
  for (const p of PS) {
    const a = clamp(1 - p.t / p.life, 0, 1); ctx.save(); ctx.globalAlpha = p.k === 'text' ? Math.min(1, a * 2.2) : a; ctx.translate(p.x, p.y);
    if (p.add) ctx.globalCompositeOperation = 'lighter';
    if (p.k !== 'text') ctx.rotate(p.rot);
    switch (p.k) {
      case 'petal': ell(0, 0, p.r * 1.4, p.r * .7); ctx.fillStyle = p.c; ctx.fill(); break;
      case 'puff': circ(0, 0, p.r); ctx.fillStyle = p.c; ctx.globalAlpha *= .45; ctx.fill(); break;
      case 'ring': circ(0, 0, p.r); ctx.strokeStyle = p.c; ctx.lineWidth = 3; ctx.stroke(); break;
      case 'star': ctx.fillStyle = p.c; star4(0, 0, p.r); break;
      case 'ember': circ(0, 0, p.r); ctx.fillStyle = p.c; ctx.fill(); break;
      case 'leaf': ell(0, 0, p.r * 1.6, p.r * .6); ctx.fillStyle = p.c; ctx.fill(); break;
      case 'drop': ctx.beginPath(); ctx.moveTo(0, -p.r * 1.6); ctx.quadraticCurveTo(p.r, 0, 0, p.r); ctx.quadraticCurveTo(-p.r, 0, 0, -p.r * 1.6); ctx.fillStyle = p.c; ctx.fill(); break;
      case 'text': T(p.s, 0, 0, p.r, p.c, 'center', { w: 800, stroke: '#2a0806' }); break;
      default: circ(0, 0, p.r); ctx.fillStyle = p.c; ctx.fill();
    }
    ctx.restore();
  }
}

/* ---------- toasts & fx ---------- */
let TOASTS = [];
function toast(m, c = '#fff') { TOASTS.push({ m, c, t: 0 }); if (TOASTS.length > 3) TOASTS.shift(); }
function drawToasts(dt) {
  TOASTS.forEach((t, i) => {
    t.t += dt; const a = clamp(Math.min(t.t * 5, (3.2 - t.t) * 2), 0, 1); ctx.globalAlpha = a;
    const y = H - 96 - (TOASTS.length - 1 - i) * 46; ctx.font = `700 18px ${FB}`; const w = ctx.measureText(t.m).width + 50;
    glass(W / 2 - w / 2, y, w, 38, { r: 19, lw: 2, noShadow: true }); T(t.m, W / 2, y + 20, 18, t.c, 'center', { sh: false }); ctx.globalAlpha = 1;
  });
  TOASTS = TOASTS.filter(t => t.t < 3.2);
}
const FX = { shake: 0, flash: 0, fcol: '#fff' };
function hitFX(col = '#ff4a3d', sh = .35) { FX.shake = Math.max(FX.shake, sh); FX.flash = .3; FX.fcol = col; }

/* ---------- audio: synth with tanpura drone, bansuri, tabla ---------- */
const AU = { c: null, m: null, muted: false, mode: 'off', step: 0, next: 0 };
function unlockAudio() { try { if (!AU.c) { AU.c = new (window.AudioContext || window.webkitAudioContext)(); AU.m = AU.c.createGain(); AU.m.gain.value = .5; AU.m.connect(AU.c.destination); } if (AU.c.state === 'suspended') AU.c.resume(); } catch (e) { } }
function tone(f, d = .12, type = 'square', v = .06, slide = 0, delay = 0) {
  if (AU.muted || !AU.c) return; const c = AU.c, t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, f + slide), t + d);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(g); g.connect(AU.m); o.start(t); o.stop(t + d + .03);
}
// breathy flute with vibrato and soft attack
function flute(f, d, v = .05, delay = 0) {
  if (AU.muted || !AU.c) return; const c = AU.c, t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain(), l = c.createOscillator(), lg_ = c.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(f * .985, t); o.frequency.linearRampToValueAtTime(f, t + .06);
  l.frequency.value = 5.2; lg_.gain.value = f * .012; l.connect(lg_); lg_.connect(o.frequency);
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .07); g.gain.setValueAtTime(v * .85, t + Math.max(.08, d - .08)); g.gain.exponentialRampToValueAtTime(.0001, t + d + .12);
  o.connect(g); g.connect(AU.m); o.start(t); l.start(t); o.stop(t + d + .15); l.stop(t + d + .15);
}
let NOISE = null;
function noise(d = .2, v = .08, freq = 1200, type = 'lowpass', delay = 0) {
  if (AU.muted || !AU.c) return; const c = AU.c;
  if (!NOISE) { NOISE = c.createBuffer(1, c.sampleRate, c.sampleRate); const a = NOISE.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; }
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime + delay;
  s.buffer = NOISE; f.type = type; f.frequency.value = freq; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  s.connect(f); f.connect(g); g.connect(AU.m); s.start(t); s.stop(t + d + .03);
}
function tabla(k, delay) {
  if (k === 'D') { tone(95, .28, 'sine', .11, -35, delay); tone(330, .07, 'triangle', .025, 0, delay); }      // dha (bass + rim)
  else if (k === 'g') tone(85, .3, 'sine', .09, 45, delay);                                                   // ge (bayan glide)
  else if (k === 'n') { tone(520, .09, 'triangle', .04, -40, delay); noise(.03, .02, 3000, 'bandpass', delay); } // na
  else if (k === 't') tone(780, .06, 'triangle', .03, -60, delay);                                            // tin
  else if (k === 'k') noise(.05, .04, 900, 'bandpass', delay);                                                // ka
}
const sfx = {
  click: () => tone(700, .05, 'triangle', .05),
  good: () => { tone(660, .1, 'triangle', .07); tone(990, .16, 'triangle', .07, 0, .08); },
  bad: () => tone(220, .35, 'sawtooth', .05, -140),
  hit: () => { noise(.12, .14, 900); tone(160, .1, 'square', .05, -60); },
  thud: () => { noise(.18, .18, 500); tone(90, .2, 'sine', .12, -40); },
  whoosh: () => noise(.25, .05, 2400, 'bandpass'),
  twang: () => { tone(220, .22, 'triangle', .07, 180); noise(.06, .04, 4000, 'highpass'); },
  arrow: () => noise(.18, .05, 3200, 'bandpass'),
  fire: () => noise(.5, .07, 700),
  splash: () => noise(.5, .12, 1800),
  tick: () => tone(1250, .03, 'square', .025),
  bell: () => { tone(1318, 1.2, 'sine', .05); tone(1975, .8, 'sine', .025); tone(659, 1.4, 'sine', .03); },
  conch: () => { if (AU.muted || !AU.c) return; flute(277, 1.1, .07); flute(554, 1.1, .02); tone(139, 1.2, 'sawtooth', .015); },
  thunder: () => { noise(1.6, .25, 300); noise(.4, .2, 1200, 'lowpass', .05); tone(55, 1.2, 'sine', .14, -20); },
  win: () => [587, 740, 880, 1175, 1480].forEach((f, i) => flute(f, .35, .06, i * .11)),
  lose: () => [440, 392, 330, 294].forEach((f, i) => flute(f, .45, .05, i * .2)),
  pop: () => tone(880, .06, 'sine', .06, 300),
  chime: () => { tone(1568, .4, 'sine', .04); tone(2093, .5, 'sine', .03, 0, .07); },
  roar: () => { tone(110, .6, 'sawtooth', .07, -50); noise(.6, .1, 600); }
};
/* songs: drone = tanpura notes per beat, mel = 16-step bansuri line (midi, 0 = rest), tab = 16-step tabla pattern */
const SONGS = {
  calm: { bpm: 72, drone: [50, 57, 62, 62], mel: [74, 0, 71, 0, 69, 0, 66, 69, 71, 0, 0, 0, 69, 0, 66, 64], tab: 'D..t..n.D..t..n.', mv: .045 },
  court: { bpm: 88, drone: [50, 57, 62, 62], mel: [69, 71, 74, 0, 76, 74, 71, 0, 69, 0, 66, 69, 71, 0, 0, 0], tab: 'D.ntD.nt' + 'D.n.Dktn', mv: .04 },
  night: { bpm: 64, drone: [50, 57, 62, 57], mel: [0, 0, 69, 0, 70, 0, 0, 67, 0, 0, 66, 0, 63, 0, 62, 0], tab: 'g.......g...n...', mv: .04 },
  battle: { bpm: 126, drone: [38, 45, 50, 45], mel: [62, 63, 66, 67, 69, 0, 70, 69, 67, 66, 63, 0, 62, 0, 0, 0], tab: 'DnDtDnDtDkDtDnDD', mv: .035 },
  quest: { bpm: 110, drone: [50, 57, 62, 57], mel: [62, 64, 66, 69, 71, 0, 69, 66, 64, 0, 66, 69, 66, 0, 64, 62], tab: 'D.ntD.nkD.ntDtnk', mv: .04 },
  joy: { bpm: 112, drone: [50, 57, 62, 62], mel: [69, 71, 73, 74, 73, 71, 69, 0, 66, 68, 69, 71, 69, 0, 66, 0], tab: 'DtnDtnDtDtnDtnDt', mv: .045 },
  sad: { bpm: 60, drone: [50, 57, 62, 57], mel: [69, 0, 0, 67, 0, 65, 0, 0, 64, 0, 0, 0, 62, 0, 0, 0], tab: 'g...............', mv: .04 }
};
function music(m) { if (AU.mode === m) return; AU.mode = m; AU.step = 0; AU.next = 0; }
const mtof = n => 440 * Math.pow(2, (n - 69) / 12);
function musicTick() {
  if (!AU.c || AU.muted || !SONGS[AU.mode]) return;
  const s = SONGS[AU.mode], sp = 60 / s.bpm / 4, now = AU.c.currentTime;
  if (AU.next < now) AU.next = now + .05;
  while (AU.next < now + .25) {
    const i = AU.step % 16, dl = AU.next - now;
    if (i % 4 === 0) { const n = s.drone[(i / 4) | 0]; tone(mtof(n), sp * 7, 'sawtooth', .012, 0, dl); tone(mtof(n) * 2.003, sp * 5, 'triangle', .01, 0, dl); }
    if (s.mel[i]) flute(mtof(s.mel[i]), sp * 1.7, s.mv, dl);
    const tk = s.tab[i]; if (tk && tk !== '.') tabla(tk, dl);
    AU.step++; AU.next += sp;
  }
}

/* ---------- narration voice (browser speech, optional) ---------- */
const VOICE = { on: true, v: null };
function pickVoice() { if (!window.speechSynthesis) return; const vs = speechSynthesis.getVoices(); if (LANG === 'hi') { VOICE.v = vs.find(v => /^hi/i.test(v.lang)) || null; return; } VOICE.v = vs.find(v => /en-IN/i.test(v.lang)) || vs.find(v => /India|Ravi|Heera|Prabhat|Neerja/i.test(v.name)) || vs.find(v => /^en/i.test(v.lang)) || null; }
if (window.speechSynthesis) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
function speak(text) {
  if (!VOICE.on || AU.muted || !window.speechSynthesis) return;
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); if (LANG === 'hi') u.lang = 'hi-IN'; if (VOICE.v) u.voice = VOICE.v; u.rate = .98; u.pitch = .95; u.volume = .9; speechSynthesis.speak(u); } catch (e) { }
}
function hush() { try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) { } }
