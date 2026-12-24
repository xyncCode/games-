/* =========================================================
   mobile.js - phone & tablet helpers shared by the games
   - "turn your phone sideways" screen in portrait
   - full screen + landscape lock on the first tap
     (skipped inside game-portal iframes, which do their own)
   - no long-press menus / text selection / double-tap zoom
   ========================================================= */
(function () {
  'use strict';
  const coarse = !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);
  const embedded = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();

  /* rotate prompt (games that already ship one keep theirs) */
  function addRotate() {
    if (document.getElementById('rotate')) return;
    const st = document.createElement('style');
    st.textContent = '#rotate{display:none;position:fixed;inset:0;z-index:50;background:#0d0620;color:#ffe9b8;font:600 20px system-ui,sans-serif;text-align:center;align-items:center;justify-content:center;flex-direction:column;gap:14px;padding:24px;box-sizing:border-box}' +
      '#rotate b{font-size:56px;display:block;animation:mrot 2s ease-in-out infinite}' +
      '@keyframes mrot{0%,30%{transform:rotate(0)}60%,100%{transform:rotate(90deg)}}' +
      '@media (orientation:portrait) and (pointer:coarse){#rotate{display:flex}}';
    document.head.appendChild(st);
    const d = document.createElement('div'); d.id = 'rotate';
    d.innerHTML = '<b>📱</b>Please turn your phone sideways to play';
    document.body.appendChild(d);
  }
  if (document.body) addRotate(); else addEventListener('DOMContentLoaded', addRotate);

  /* no context menu on long-press, no pinch / double-tap zoom */
  addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('gesturestart', e => e.preventDefault());
  addEventListener('dblclick', e => e.preventDefault());

  if (!coarse || embedded) return;

  /* full screen on the first tap; stop asking if the player leaves it on purpose */
  const de = document.documentElement;
  const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
  let wasFull = false, optOut = false;
  const onFs = () => { if (fsEl()) wasFull = true; else if (wasFull) optOut = true; };
  document.addEventListener('fullscreenchange', onFs);
  document.addEventListener('webkitfullscreenchange', onFs);
  function enter() {
    if (optOut || fsEl()) return;
    const req = de.requestFullscreen || de.webkitRequestFullscreen; if (!req) return;   // iPhone Safari: no element full screen
    try {
      const p = req.call(de, { navigationUI: 'hide' });
      const lock = () => { try { const o = screen.orientation; if (o && o.lock) o.lock('landscape').catch(() => { }); } catch (e) { } };
      if (p && p.then) p.then(lock).catch(() => { }); else lock();
    } catch (e) { }
  }
  addEventListener('pointerup', enter);
})();
