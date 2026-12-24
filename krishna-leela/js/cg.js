'use strict';
/* =========================================================
   cg.js - CrazyGames SDK v3 bridge.
   Does nothing unless the SDK script is on the page and the
   game is running on CrazyGames (or its local test mode).
   ========================================================= */
const CG = {
  on: false, sdk: null, inAd: false, busy: false, playing: false, sysMute: false, forced: false, saved: false,
  async init() {
    const s = window.CrazyGames && window.CrazyGames.SDK; if (!s) return;
    try {
      await s.init();
      if (s.environment !== 'crazygames' && s.environment !== 'local') return;
      this.sdk = s; this.on = true;
      try { s.game.loadingStart(); s.game.loadingStop(); } catch (e) { }
      const apply = st => { this.sysMute = !!(st && st.muteAudio); this.sync(); };
      apply(s.game.settings); s.game.addSettingsChangeListener(apply);
    } catch (e) { console.warn('CrazyGames SDK unavailable', e); }
  },
  call(f) { if (!this.on) return; try { f(this.sdk); } catch (e) { console.warn('CrazyGames SDK', e); } },
  // force-mute while an ad plays or when CrazyGames asks for silence; restore the player's own choice after
  sync() {
    const want = this.inAd || this.sysMute;
    if (want && !this.forced) { this.forced = true; this.saved = AU.muted; AU.muted = true; hush(); try { if (AU.c) AU.c.suspend(); } catch (e) { } }
    else if (!want && this.forced) { this.forced = false; AU.muted = this.saved; try { if (AU.c) AU.c.resume(); } catch (e) { } }
  },
  track(playing) { if (playing === this.playing) return; this.playing = playing; this.call(s => playing ? s.game.gameplayStart() : s.game.gameplayStop()); },
  happy() { this.call(s => s.game.happytime()); },
  // natural break (between chapters): show a midgame ad if one is ready, then continue
  midgame(done) {
    if (!this.on) { done(); return; }
    if (this.busy) return; this.busy = true;
    let fin = false; const end = () => { if (fin) return; fin = true; this.inAd = false; this.busy = false; this.sync(); done(); };
    this.track(false);
    try {
      this.sdk.ad.requestAd('midgame', {
        adStarted: () => { this.inAd = true; this.sync(); },
        adFinished: end,
        adError: end,
      });
    } catch (e) { end(); }
  },
};
