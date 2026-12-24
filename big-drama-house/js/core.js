'use strict';
/* =========================================================
   core.js - crisp canvas, input, UI widgets, particles, audio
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

const FH = '"Baloo 2","Segoe UI Black","Arial Black",sans-serif';
const FB = '"Baloo 2","Segoe UI",Arial,sans-serif';
if (document.fonts) ['500', '700', '800'].forEach(w => document.fonts.load(`${w} 20px "Baloo 2"`).then(() => CACHE.clear()).catch(() => {}));

const C = { gold: '#f7c948', gold2: '#b8860b', pink: '#ff4fa0', teal: '#29e3d4', red: '#ff3d55', green: '#3ee08f', purple: '#7b3fe4', ink: '#140a26', dim: '#b9a8d9', blue: '#4f8cff' };

/* ---------- math ---------- */
const rand = (a = 0, b = 1) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(rand(a, b + 1));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ease = { out: t => 1 - Math.pow(1 - t, 3), back: t => { const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }, inOut: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2 };
function hash(s) { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); }
function seeded(seed) { let s = (seed >>> 0) || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function hexRGB(hex) { let c = hex.replace('#', ''); if (c.length === 3) c = c.split('').map(x => x + x).join(''); const n = parseInt(c, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function hexA(hex, a) { const [r, g, b] = hexRGB(hex); return `rgba(${r},${g},${b},${a})`; }
function shade(hex, amt) { let [r, g, b] = hexRGB(hex); const f = amt < 0 ? 0 : 255, p = Math.abs(amt); r = Math.round((f - r) * p + r); g = Math.round((f - g) * p + g); b = Math.round((f - b) * p + b); return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1); }

/* ---------- caching (crisp offscreen layers) ---------- */
function withCtx(g, fn) { const o = ctx; ctx = g; try { fn(); } finally { ctx = o; } }
function cached(key, w, h, fn) {
  let c = CACHE.get(key);
  if (!c) { c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w * K)); c.height = Math.max(1, Math.ceil(h * K)); const g = c.getContext('2d'); g.setTransform(K, 0, 0, K, 0, 0); withCtx(g, fn); CACHE.set(key, c); }
  return c;
}
function blit(key, x, y, w, h, fn) { ctx.drawImage(cached(key, w, h, fn), x, y, w, h); }

/* ---------- primitives ---------- */
function rr(x, y, w, h, r) { ctx.beginPath(); if (ctx.roundRect) { ctx.roundRect(x, y, w, h, r); return; } if (Array.isArray(r)) r = r[0]; r = Math.min(r || 0, w / 2, h / 2); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function circ(x, y, r) { ctx.beginPath(); ctx.arc(x, y, Math.max(.1, r), 0, Math.PI * 2); }
function ell(x, y, rx, ry, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), rot, 0, Math.PI * 2); }
function lg(x0, y0, x1, y1, st) { const g = ctx.createLinearGradient(x0, y0, x1, y1); st.forEach((c, i) => g.addColorStop(i / (st.length - 1), c)); return g; }
function rg(x, y, r0, r1, st) { const g = ctx.createRadialGradient(x, y, r0, x, y, r1); st.forEach((c, i) => g.addColorStop(i / (st.length - 1), c)); return g; }
function fs(fill, stroke, lw) { if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.lineWidth = lw || 2; ctx.strokeStyle = stroke; ctx.stroke(); } }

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
  ctx.save(); ctx.font = `800 ${size}px ${FH}`; ctx.textAlign = o.al || 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.shadowColor = o.glow || 'rgba(247,201,72,.55)'; ctx.shadowBlur = size * .35; ctx.lineWidth = size * .17; ctx.strokeStyle = o.stroke || '#2a0a4a'; ctx.strokeText(s, x, y); ctx.shadowBlur = 0;
  ctx.fillStyle = o.ex || '#6e3f00'; ctx.fillText(s, x, y + size * .06);
  const g = ctx.createLinearGradient(0, y - size * .5, 0, y + size * .5); (o.grad || ['#fffbe0', '#ffe27a', '#f7c948', '#c8890e']).forEach((c, i, a) => g.addColorStop(i / (a.length - 1), c));
  ctx.fillStyle = g; ctx.fillText(s, x, y); ctx.restore();
}
const PINKGRAD = ['#fff0f8', '#ff9fcf', '#ff4fa0', '#b0175f'];
const TEALGRAD = ['#f0fffd', '#8ff7ee', '#29e3d4', '#0d8f86'];
const REDGRAD = ['#fff0f2', '#ff9aa6', '#ff3d55', '#a3132a'];

/* ---------- panels & bars ---------- */
function glass(x, y, w, h, o = {}) {
  const r = o.r || 18;
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = o.noShadow ? 0 : 26; ctx.shadowOffsetY = o.noShadow ? 0 : 8;
  rr(x, y, w, h, r); ctx.fillStyle = lg(0, y, 0, y + h, [o.c1 || 'rgba(52,20,100,.95)', o.c2 || 'rgba(14,5,32,.97)']); ctx.fill(); ctx.restore();
  ctx.save(); rr(x, y, w, h, r); ctx.strokeStyle = lg(x, y, x + w, y + h, [o.b1 || '#ffe08a', o.b2 || '#b8860b', o.b1 || '#ffe08a']); ctx.lineWidth = o.lw || 2.5; ctx.stroke();
  rr(x + 3, y + 3, w - 6, Math.min(44, h * .4), Math.max(2, r - 3)); ctx.fillStyle = lg(0, y, 0, y + 44, ['rgba(255,255,255,.13)', 'rgba(255,255,255,0)']); ctx.fill(); ctx.restore();
}
function bar(x, y, w, h, f, col, o = {}) {
  rr(x, y, w, h, h / 2); ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fill();
  const fw = w * clamp(f, 0, 1);
  if (fw > 1) { ctx.save(); rr(x, y, w, h, h / 2); ctx.clip(); ctx.fillStyle = lg(0, y, 0, y + h, [shade(col, .35), col, shade(col, -.3)]); ctx.fillRect(x, y, fw, h); ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.fillRect(x, y + 1, fw, h * .32); ctx.restore(); }
  rr(x, y, w, h, h / 2); ctx.lineWidth = 1.5; ctx.strokeStyle = o.border || 'rgba(255,255,255,.35)'; ctx.stroke();
}

/* ---------- input ---------- */
const IN = { x: -999, y: -999, down: false, tap: null, keys: {}, pressed: new Set(), lastMove: 0 };
function evPos(e) { const r = cv.getBoundingClientRect(); IN.x = (e.clientX - r.left) * W / r.width; IN.y = (e.clientY - r.top) * H / r.height; }
cv.addEventListener('pointermove', e => { evPos(e); IN.lastMove = performance.now(); });
cv.addEventListener('pointerdown', e => { e.preventDefault(); evPos(e); IN.down = true; IN.tap = { x: IN.x, y: IN.y, used: false }; IN.lastMove = performance.now(); unlockAudio(); try { cv.setPointerCapture(e.pointerId); } catch (_) {} });
addEventListener('pointerup', () => { IN.down = false; });
addEventListener('pointercancel', () => { IN.down = false; });
addEventListener('keydown', e => {
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault();
  unlockAudio(); if (!e.repeat) IN.pressed.add(e.code); IN.keys[e.code] = true;
  if (e.code === 'KeyM' && !e.repeat) { AU.muted = !AU.muted; toast(AU.muted ? 'Sound OFF (M)' : 'Sound ON (M)'); }
});
addEventListener('keyup', e => { IN.keys[e.code] = false; });
addEventListener('blur', () => { IN.keys = {}; IN.down = false; });
const kp = (...c) => c.some(x => IN.pressed.has(x));
const kd = (...c) => c.some(x => IN.keys[x]);
function hoverIn(x, y, w, h) { return IN.x >= x && IN.x <= x + w && IN.y >= y && IN.y <= y + h; }
function tapIn(x, y, w, h) { const t = IN.tap; if (t && !t.used && t.x >= x && t.x <= x + w && t.y >= y && t.y <= y + h) { t.used = true; return true; } return false; }
function tapAny() { const t = IN.tap; if (t && !t.used) { t.used = true; return t; } return null; }
function heldIn(x, y, w, h) { return IN.down && hoverIn(x, y, w, h); }
function endInputFrame() { IN.tap = null; IN.pressed.clear(); }

/* ---------- buttons (immediate mode) ---------- */
const THEMES = {
  gold: ['#fff0b0', '#f7c948', '#b8860b', '#2e1800'], teal: ['#b8fff8', '#29e3d4', '#0d8f86', '#00302c'], pink: ['#ffc4e0', '#ff4fa0', '#b0175f', '#ffffff'],
  red: ['#ffb0ba', '#ff3d55', '#a3132a', '#ffffff'], green: ['#c4f9dc', '#3ee08f', '#138a50', '#00281a'], purple: ['#d6bcff', '#7b3fe4', '#3d1a8a', '#ffffff'], dark: ['#4a3370', '#2a1850', '#140a2a', '#ffffff']
};
function button(x, y, w, h, label, o = {}) {
  const th = THEMES[o.theme || 'gold'], hov = !o.dis && hoverIn(x, y, w, h), pr = hov && IN.down;
  let hit = false;
  if (!o.dis) { if (tapIn(x, y, w, h)) hit = true; if (o.key && kp(...[].concat(o.key))) hit = true; }
  const r = o.r != null ? o.r : Math.min(h / 2.3, 18);
  ctx.save(); ctx.translate(0, pr ? 1.5 : hov ? -2 : 0);
  if (o.dis) { rr(x, y, w, h, r); ctx.fillStyle = 'rgba(70,60,95,.75)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 2; ctx.stroke(); }
  else {
    ctx.shadowColor = hov ? th[1] : 'rgba(0,0,0,.5)'; ctx.shadowBlur = hov ? 24 : 10; ctx.shadowOffsetY = hov ? 0 : 4;
    rr(x, y, w, h, r); ctx.fillStyle = lg(0, y, 0, y + h, [th[0], th[1], th[2]]); ctx.fill();
    ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; ctx.lineWidth = o.sel ? 4 : 2; ctx.strokeStyle = o.sel ? '#ffffff' : 'rgba(255,255,255,.55)'; ctx.stroke();
    rr(x + 4, y + 3, w - 8, h * .42, Math.max(2, r - 4)); ctx.fillStyle = 'rgba(255,255,255,.26)'; ctx.fill();
  }
  const tc = o.dis ? '#b5abc9' : th[3], sz = o.size || Math.min(26, h * .42);
  if (o.wrap) { const L = wrapLines(label, w - 26, sz, 700), lh = sz * 1.15, y0 = y + h / 2 - (L.length - 1) * lh / 2; L.forEach((l, i) => T(l, x + w / 2, y0 + i * lh, sz, tc, 'center', { w: 700, sh: false })); }
  else {
    T(label, x + w / 2, y + h / 2 - (o.sub ? sz * .38 : 0) + 1, sz, tc, 'center', { w: 800, f: FH, sh: false });
    if (o.sub) T(o.sub, x + w / 2, y + h / 2 + sz * .55, Math.max(11, sz * .5), o.dis ? '#999' : hexA(tc === '#ffffff' ? '#ffffff' : '#2e1800', .85), 'center', { w: 600, sh: false });
  }
  if (o.badge) { circ(x + w - 6, y + 6, 11); ctx.fillStyle = C.red; ctx.fill(); T(o.badge, x + w - 6, y + 7, 12, '#fff', 'center', { w: 800, sh: false }); }
  ctx.restore();
  if (hit) sfx.click();
  return hit;
}
function keyCap(x, y, label, col = '#fff') { ctx.font = `800 14px ${FB}`; const w = Math.max(24, ctx.measureText(label).width + 12); rr(x - w / 2, y - 12, w, 24, 6); ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fill(); ctx.strokeStyle = hexA(col, .7); ctx.lineWidth = 1.5; ctx.stroke(); T(label, x, y + 1, 14, col, 'center', { w: 800, sh: false }); }

/* ---------- particles ---------- */
let PS = [];
function emit(o) { PS.push(Object.assign({ x: 0, y: 0, vx: 0, vy: 0, g: 0, life: 1, r: 4, c: '#fff', k: 'dot', rot: 0, vr: 0, drag: 0, grow: 0, s: '' }, o, { t: 0 })); }
function burst(x, y, n, o = {}) {
  for (let i = 0; i < n; i++) {
    const a = rand(0, Math.PI * 2), sp = rand(o.smin || 60, o.smax || 320);
    emit(Object.assign({}, o, { x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp + (o.up || 0), c: Array.isArray(o.c) ? pick(o.c) : (o.c || '#fff'), r: rand(o.rmin || 2, o.rmax || 5), rot: rand(0, 6), vr: o.k === 'drop' ? 0 : rand(-8, 8), life: rand(o.lmin || .5, o.lmax || 1.1) }));
  }
}
const CONF = ['#f7c948', '#ff4fa0', '#29e3d4', '#ffffff', '#7b3fe4', '#3ee08f'];
function confetti(x, y, n = 60) { burst(x, y, n, { k: 'conf', c: CONF, g: 420, drag: .6, smin: 150, smax: 520, up: -260, rmin: 4, rmax: 8, lmin: 1.2, lmax: 2.2 }); }
function floatText(s, x, y, c = '#fff', size = 24) { emit({ k: 'text', s, x, y, vy: -55, c, r: size, life: 1.15 }); }
function star4(x, y, r) { ctx.beginPath(); ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.quadraticCurveTo(x, y, x, y + r); ctx.quadraticCurveTo(x, y, x - r, y); ctx.quadraticCurveTo(x, y, x, y - r); ctx.fill(); }
function updParts(dt) { for (const p of PS) { p.t += dt; p.vy += p.g * dt; if (p.drag) { p.vx *= 1 - Math.min(1, p.drag * dt); p.vy *= 1 - Math.min(1, p.drag * dt); } p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; p.r = Math.max(.1, p.r + p.grow * dt); } PS = PS.filter(p => p.t < p.life); }
function drawParts() {
  for (const p of PS) {
    const a = clamp(1 - p.t / p.life, 0, 1); ctx.save(); ctx.globalAlpha = p.k === 'text' ? Math.min(1, a * 2.2) : a; ctx.translate(p.x, p.y);
    if (p.k !== 'text' && p.k !== 'drop') ctx.rotate(p.rot);
    switch (p.k) {
      case 'conf': ctx.fillStyle = p.c; ctx.fillRect(-p.r, -p.r * .45, p.r * 2, p.r * .9); break;
      case 'feather': ell(0, 0, p.r * 2.3, p.r * .8); ctx.fillStyle = p.c; ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-p.r * 2.2, 0); ctx.lineTo(p.r * 2.2, 0); ctx.stroke(); break;
      case 'puff': circ(0, 0, p.r); ctx.fillStyle = p.c; ctx.globalAlpha *= .5; ctx.fill(); break;
      case 'drop': ctx.beginPath(); ctx.moveTo(0, -p.r * 1.6); ctx.quadraticCurveTo(p.r, 0, 0, p.r); ctx.quadraticCurveTo(-p.r, 0, 0, -p.r * 1.6); ctx.fillStyle = p.c; ctx.fill(); break;
      case 'ring': circ(0, 0, p.r); ctx.strokeStyle = p.c; ctx.lineWidth = 3; ctx.stroke(); break;
      case 'star': ctx.fillStyle = p.c; star4(0, 0, p.r); break;
      case 'note': T(p.s || '♪', 0, 0, p.r, p.c, 'center', { w: 800, sh: false }); break;
      case 'text': T(p.s, 0, 0, p.r, p.c, 'center', { f: FH, w: 800, stroke: '#1a0630' }); break;
      default: circ(0, 0, p.r); ctx.fillStyle = p.c; ctx.fill();
    }
    ctx.restore();
  }
}

/* ---------- toasts & fx ---------- */
let TOASTS = [];
function toast(m, c = '#fff') { TOASTS.push({ m, c, t: 0 }); if (TOASTS.length > 4) TOASTS.shift(); }
function drawToasts(dt) {
  TOASTS.forEach((t, i) => {
    t.t += dt; const a = clamp(Math.min(t.t * 5, (3.2 - t.t) * 2), 0, 1); ctx.globalAlpha = a;
    const y = H - 96 - (TOASTS.length - 1 - i) * 46; ctx.font = `700 18px ${FB}`; const w = ctx.measureText(t.m).width + 50;
    glass(W / 2 - w / 2, y, w, 38, { r: 19, lw: 2, noShadow: true }); T(t.m, W / 2, y + 20, 18, t.c, 'center', { sh: false }); ctx.globalAlpha = 1;
  });
  TOASTS = TOASTS.filter(t => t.t < 3.2);
}
const FX = { shake: 0, flash: 0, fcol: '#fff' };
function hitFX(col = '#ff3d55', sh = .35) { FX.shake = Math.max(FX.shake, sh); FX.flash = .3; FX.fcol = col; }

/* ---------- audio (synth, no files) ---------- */
const AU = { c: null, m: null, muted: false, mode: 'off', step: 0, next: 0 };
function unlockAudio() { try { if (!AU.c) { AU.c = new (window.AudioContext || window.webkitAudioContext)(); AU.m = AU.c.createGain(); AU.m.gain.value = .5; AU.m.connect(AU.c.destination); } if (AU.c.state === 'suspended') AU.c.resume(); } catch (e) {} }
function tone(f, d = .12, type = 'square', v = .06, slide = 0, delay = 0) {
  if (AU.muted || !AU.c) return; const c = AU.c, t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, f + slide), t + d);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(g); g.connect(AU.m); o.start(t); o.stop(t + d + .03);
}
let NOISE = null;
function noise(d = .2, v = .08, freq = 1200, type = 'lowpass', delay = 0) {
  if (AU.muted || !AU.c) return; const c = AU.c;
  if (!NOISE) { NOISE = c.createBuffer(1, c.sampleRate, c.sampleRate); const a = NOISE.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; }
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime + delay;
  s.buffer = NOISE; f.type = type; f.frequency.value = freq; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  s.connect(f); f.connect(g); g.connect(AU.m); s.start(t); s.stop(t + d + .03);
}
const sfx = {
  click: () => tone(700, .05, 'triangle', .05),
  good: () => { tone(660, .1, 'triangle', .07); tone(990, .16, 'triangle', .07, 0, .08); },
  bad: () => tone(220, .35, 'sawtooth', .06, -140),
  hit: () => { noise(.12, .14, 900); tone(160, .1, 'square', .05, -60); },
  whoosh: () => noise(.25, .05, 2400, 'bandpass'),
  splash: () => noise(.5, .12, 1800),
  buzzer: () => { tone(120, .7, 'sawtooth', .08); tone(124, .7, 'square', .05); },
  tick: () => tone(1250, .03, 'square', .03),
  win: () => [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, .32, 'triangle', .08, 0, i * .12)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, .38, 'sawtooth', .05, 0, i * .18)),
  drum: () => { for (let i = 0; i < 18; i++) noise(.08, .05 + i * .004, 420, 'lowpass', i * .07); },
  pop: () => tone(880, .06, 'sine', .06, 300),
  stamp: () => { noise(.2, .16, 300); tone(90, .25, 'square', .08, -40); },
  coin: () => { tone(988, .06, 'square', .04); tone(1319, .14, 'square', .04, 0, .06); }
};
const SONGS = {
  house: { bpm: 100, bass: [45, 0, 45, 0, 48, 0, 43, 0, 45, 0, 45, 0, 52, 0, 50, 0], lead: [0, 69, 0, 72, 0, 0, 76, 0, 0, 74, 0, 72, 0, 0, 69, 0], hat: 1 },
  tension: { bpm: 126, bass: [40, 40, 0, 40, 43, 0, 40, 0, 40, 40, 0, 40, 46, 0, 45, 0], lead: [0, 0, 0, 0, 64, 0, 0, 0, 0, 0, 0, 0, 63, 0, 0, 0], hat: 1 },
  chairs: { bpm: 152, bass: [48, 0, 55, 0, 48, 0, 55, 0, 50, 0, 57, 0, 50, 0, 57, 0], lead: [72, 74, 76, 77, 79, 77, 76, 74, 72, 74, 76, 72, 71, 72, 74, 0], hat: 0 },
  stage: { bpm: 92, bass: [38, 0, 0, 38, 0, 0, 41, 0, 38, 0, 0, 38, 0, 0, 36, 0], lead: [0, 0, 62, 0, 0, 0, 65, 0, 0, 0, 62, 0, 0, 0, 60, 0], hat: 0 },
  win: { bpm: 120, bass: [48, 0, 48, 0, 53, 0, 53, 0, 55, 0, 55, 0, 53, 0, 52, 0], lead: [72, 0, 76, 0, 79, 0, 84, 0, 79, 0, 76, 0, 77, 0, 76, 0], hat: 1 }
};
function music(m) { if (AU.mode === m) return; AU.mode = m; AU.step = 0; AU.next = 0; }
const mtof = n => 440 * Math.pow(2, (n - 69) / 12);
function musicTick() {
  if (!AU.c || AU.muted || !SONGS[AU.mode]) return;
  const s = SONGS[AU.mode], sp = 60 / s.bpm / 4, now = AU.c.currentTime;
  if (AU.next < now) AU.next = now + .05;
  while (AU.next < now + .2) {
    const i = AU.step % 16, dl = AU.next - now;
    if (s.bass[i]) tone(mtof(s.bass[i]), sp * 1.8, 'triangle', .05, 0, dl);
    if (s.lead[i]) tone(mtof(s.lead[i]), sp * 1.5, 'square', .016, 0, dl);
    if (s.hat && i % 2 === 0) noise(.04, .018, 7000, 'highpass', dl);
    if (i % 4 === 0) tone(62, .12, 'sine', .09, -30, dl);
    AU.step++; AU.next += sp;
  }
}
