'use strict';
/* =========================================================
   cg.js - CrazyGames SDK v3 bridge.
   Does nothing unless the SDK script is on the page and the
   game is running on CrazyGames (or its local test mode).
   CG.init({ keys, mute }) - keys: localStorage keys to mirror into
   CrazyGames cloud saves; mute(on): game hook to force-mute audio.
   ========================================================= */
const CG = {
  on: false, sdk: null, inAd: false, busy: false, playing: false, sysMute: false, forced: false, keys: [], mute: null,
  async init(o = {}) {
    this.keys = o.keys || []; this.mute = o.mute || null;
    const s = window.CrazyGames && window.CrazyGames.SDK; if (!s) return;
    try {
      await s.init();
      if (s.environment !== 'crazygames' && s.environment !== 'local') return;
      this.sdk = s; this.on = true;
      try { s.game.loadingStart(); s.game.loadingStop(); } catch (e) { }
      this.pull();
      const apply = st => { this.sysMute = !!(st && st.muteAudio); this.sync(); };
      apply(s.game.settings); s.game.addSettingsChangeListener(apply);
    } catch (e) { console.warn('CrazyGames SDK unavailable', e); }
  },
  call(f) { if (!this.on) return; try { f(this.sdk); } catch (e) { console.warn('CrazyGames SDK', e); } },
  // cloud saves: copy saved progress from CrazyGames into localStorage at start, and back after each save
  pull() { this.call(s => { for (const k of this.keys) { const v = s.data.getItem(k); if (v != null) try { localStorage.setItem(k, v); } catch (e) { } } }); },
  push() { this.call(s => { for (const k of this.keys) { let v = null; try { v = localStorage.getItem(k); } catch (e) { } if (v != null) s.data.setItem(k, v); } }); },
  // force-mute while an ad plays or when CrazyGames asks for silence
  sync() { const want = this.inAd || this.sysMute; if (want !== this.forced) { this.forced = want; if (this.mute) try { this.mute(want); } catch (e) { } } },
  track(playing) { if (playing === this.playing) return; this.playing = playing; this.call(s => playing ? s.game.gameplayStart() : s.game.gameplayStop()); },
  happy() { this.call(s => s.game.happytime()); },
  // natural break: show a midgame ad if one is ready, then continue
  midgame(done) {
    if (!this.on) { done(); return; }
    if (this.busy) return; this.busy = true;
    let fin = false; const end = () => { if (fin) return; fin = true; this.inAd = false; this.busy = false; this.sync(); done(); };
    this.track(false);
    try { this.sdk.ad.requestAd('midgame', { adStarted: () => { this.inAd = true; this.sync(); }, adFinished: end, adError: end }); } catch (e) { end(); }
  },
};
