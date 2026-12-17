/* ==========================================================================
   .solutions // CRISP AMBIENT AUDIO ENGINE (Tone.js + Crossfading BGM)
   Quiet atmospheric BGM with volume/mute controls + crisp keySynth SFX
   ========================================================================== */

(() => {
  const MUTE_KEY = 'solutions_sim_muted';
  const SFX_MUTE_KEY = 'solutions_sim_sfx_muted';
  const BGM_MUTE_KEY = 'solutions_sim_bgm_muted';
  const BGM_VOL_KEY = 'solutions_sim_bgm_vol';
  const BGM_MIN_VOLUME = 0.02;
  const BGM_MAX_VOLUME = 1;
  const BGM_OUTPUT_GAIN = 0.9;

  let muted = false;
  let sfxMuted = false;
  let bgmMuted = false;
  let bgmVolume = 0.11;
  try {
    muted = localStorage.getItem(MUTE_KEY) === '1';
    sfxMuted = localStorage.getItem(SFX_MUTE_KEY) === '1';
    bgmMuted = localStorage.getItem(BGM_MUTE_KEY) === '1';
    const savedVol = Number(localStorage.getItem(BGM_VOL_KEY));
    if (Number.isFinite(savedVol) && savedVol >= BGM_MIN_VOLUME && savedVol <= BGM_MAX_VOLUME) {
      bgmVolume = savedVol;
    }
  } catch (_) {}

  let initialized = false;
  let unlocked = false;
  const lastPlayed = Object.create(null);

  let master = null;
  let limiter = null;
  let clarityFilter = null;
  let airShelf = null;
  let reverb = null;
  let keySynth = null;
  let hatNoise = null;
  let hatFilter = null;

  /* --- SEAMLESS DUAL-DECK CROSSFADING BGM --- */
  const BGM_TRACK_KEY = 'solutions_sim_bgm_track';
  const BGM_TRACKS = [
    { name: 'xtal', src: 'assets/xtal.mp3' },
    { name: 'tag', src: 'assets/tag.mp3' }
  ];
  let bgmTrackIdx = 0;
  try {
    const saved = Number(localStorage.getItem(BGM_TRACK_KEY));
    if (Number.isInteger(saved) && saved >= 0 && saved < BGM_TRACKS.length) bgmTrackIdx = saved;
  } catch (_) {}
  const currentBgmSrc = () => BGM_TRACKS[bgmTrackIdx].src;
  const FADE_IN_MS = 3200;
  const FADE_OUT_MS = 500;
  const CROSSFADE_MS = 8500;
  const CROSSFADE_LEAD_SEC = 10.5;

  let bgmStarted = false;
  let bgmPausedForHidden = false;
  let crossfading = false;
  let loopMonitorId = null;
  let webAudioCtx = null;
  let useWebAudioGain = false;
  let bgmBus = null;

  function bgmOutputGain() {
    return bgmVolume * BGM_OUTPUT_GAIN;
  }

  function ensureBgmBus() {
    if (bgmBus || !webAudioCtx) return bgmBus;
    try {
      const compressor = webAudioCtx.createDynamicsCompressor();
      compressor.threshold.value = -14;
      compressor.knee.value = 18;
      compressor.ratio.value = 4;
      compressor.attack.value = 0.003;
      compressor.release.value = 0.25;
      compressor.connect(webAudioCtx.destination);
      bgmBus = compressor;
    } catch (_) {}
    return bgmBus;
  }

  function createDeck() {
    const audio = new Audio(currentBgmSrc());
    audio.preload = 'auto';
    audio.loop = false;
    audio.playsInline = true;
    audio.volume = 0;
    return {
      audio,
      gainNode: null,
      sourceConnected: false,
      currentGain: 0,
      fadeRaf: 0
    };
  }

  const deckA = createDeck();
  const deckB = createDeck();
  let activeDeck = deckA;
  let standbyDeck = deckB;

  function ensureDeckGain(deck) {
    if (deck.sourceConnected) return;
    if (window.location && window.location.protocol === 'file:') return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!webAudioCtx) {
        if (window.Tone && window.Tone.context && window.Tone.context.rawContext) {
          webAudioCtx = window.Tone.context.rawContext;
        } else if (Ctx) {
          webAudioCtx = new Ctx();
        }
      }
      if (!webAudioCtx) return;
      const src = webAudioCtx.createMediaElementSource(deck.audio);
      const gain = webAudioCtx.createGain();
      gain.gain.value = deck.currentGain;
      src.connect(gain);
      gain.connect(ensureBgmBus() || webAudioCtx.destination);
      deck.gainNode = gain;
      deck.sourceConnected = true;
      deck.audio.volume = 1;
      useWebAudioGain = true;
    } catch (_) {
      useWebAudioGain = false;
    }
  }

  function applyDeckGain(deck, val) {
    const v = Math.max(0, Math.min(1, val));
    deck.currentGain = v;
    if (useWebAudioGain && deck.gainNode && webAudioCtx) {
      deck.gainNode.gain.setValueAtTime(v, webAudioCtx.currentTime);
    } else {
      try {
        deck.audio.volume = v;
      } catch (_) {}
    }
  }

  function fadeDeck(deck, targetGain, durationMs, onDone) {
    if (deck.fadeRaf) cancelAnimationFrame(deck.fadeRaf);
    const startGain = deck.currentGain;
    const delta = targetGain - startGain;
    if (durationMs <= 16 || Math.abs(delta) < 0.001) {
      applyDeckGain(deck, targetGain);
      if (onDone) onDone();
      return;
    }
    const startTime = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - startTime) / durationMs);
      const eased = 0.5 - 0.5 * Math.cos(Math.PI * t);
      applyDeckGain(deck, startGain + delta * eased);
      if (t < 1) {
        deck.fadeRaf = requestAnimationFrame(step);
      } else {
        deck.fadeRaf = 0;
        if (onDone) onDone();
      }
    };
    deck.fadeRaf = requestAnimationFrame(step);
  }

  function startLoopMonitor() {
    if (loopMonitorId) return;
    loopMonitorId = setInterval(() => {
      if (muted || bgmMuted || document.hidden || crossfading) return;
      const a = activeDeck.audio;
      if (a.paused || !Number.isFinite(a.duration) || a.duration <= 20) return;
      const remaining = a.duration - a.currentTime;
      if (remaining <= CROSSFADE_LEAD_SEC && remaining > 0.3) {
        triggerCrossfade();
      }
    }, 180);
  }

  async function triggerCrossfade() {
    if (crossfading || muted || bgmMuted || document.hidden) return;
    crossfading = true;
    const outgoing = activeDeck;
    const incoming = standbyDeck;
    ensureDeckGain(incoming);
    applyDeckGain(incoming, 0);
    try {
      incoming.audio.currentTime = 0;
      await incoming.audio.play();
    } catch (_) {
      crossfading = false;
      return;
    }
    fadeDeck(incoming, bgmOutputGain(), CROSSFADE_MS);
    fadeDeck(outgoing, 0, CROSSFADE_MS, () => {
      outgoing.audio.pause();
      outgoing.audio.currentTime = 0;
      activeDeck = incoming;
      standbyDeck = outgoing;
      crossfading = false;
    });
  }

  async function syncBgmState() {
    if (muted || bgmMuted || document.hidden) {
      [deckA, deckB].forEach((d) => {
        if (!d.audio.paused) {
          fadeDeck(d, 0, FADE_OUT_MS, () => d.audio.pause());
        }
      });
      crossfading = false;
      return false;
    }

    ensureDeckGain(activeDeck);
    if (webAudioCtx && webAudioCtx.state === 'suspended') {
      webAudioCtx.resume().catch(() => {});
    }

    if (activeDeck.audio.paused) {
      applyDeckGain(activeDeck, 0);
      try {
        await activeDeck.audio.play();
        bgmStarted = true;
        startLoopMonitor();
        fadeDeck(activeDeck, bgmOutputGain(), FADE_IN_MS);
        return true;
      } catch (_) {
        return false;
      }
    } else {
      bgmStarted = true;
      startLoopMonitor();
      fadeDeck(activeDeck, bgmOutputGain(), 240);
      return true;
    }
  }

  function throttle(key, minGapMs) {
    const now = performance.now();
    if (lastPlayed[key] && now - lastPlayed[key] < minGapMs) return false;
    lastPlayed[key] = now;
    return true;
  }

  function buildGraph() {
    if (initialized || typeof window.Tone === 'undefined') return false;
    const Tone = window.Tone;

    limiter = new Tone.Limiter(-6).toDestination();
    master = new Tone.Volume(muted ? -Infinity : -16).connect(limiter);

    clarityFilter = new Tone.Filter({ type: 'highpass', frequency: 280, Q: 0.5 }).connect(master);
    airShelf = new Tone.Filter({ type: 'lowpass', frequency: 4800, Q: 0.5 }).connect(clarityFilter);
    reverb = new Tone.Reverb({ decay: 0.9, wet: 0.18 }).connect(airShelf);

    keySynth = new Tone.Synth({
      oscillator: { type: 'sine' },
      envelope: { attack: 0.008, decay: 0.13, sustain: 0, release: 0.16 },
      volume: -14
    }).connect(reverb);

    hatFilter = new Tone.Filter({ type: 'bandpass', frequency: 3800, Q: 1.4 }).connect(reverb);
    hatNoise = new Tone.NoiseSynth({
      noise: { type: 'white' },
      envelope: { attack: 0.002, decay: 0.028, sustain: 0, release: 0.02 },
      volume: -26
    }).connect(hatFilter);

    initialized = true;
    return true;
  }

  async function ensureAudio() {
    if (muted || typeof window.Tone === 'undefined') return false;
    if (!initialized && !buildGraph()) return false;
    if (!unlocked) {
      try {
        await window.Tone.start();
        unlocked = window.Tone.context.state === 'running';
      } catch (_) {
        return false;
      }
    }
    return unlocked;
  }

  function canPlay() {
    if (muted || sfxMuted || typeof window.Tone === 'undefined') return false;
    if (!initialized) buildGraph();
    if (!initialized) return false;
    if (window.Tone.context.state !== 'running') {
      window.Tone.context.resume().catch(() => {});
      if (window.Tone.context.state !== 'running') return false;
    }
    unlocked = true;
    return true;
  }

  const unlockHandler = () => {
    Promise.all([ensureAudio(), syncBgmState()]).then(([toneOk, bgmOk]) => {
      if ((toneOk || typeof window.Tone === 'undefined') && (bgmOk || muted || bgmMuted)) {
        window.removeEventListener('pointerdown', unlockHandler, true);
        window.removeEventListener('keydown', unlockHandler, true);
      }
    });
  };
  window.addEventListener('pointerdown', unlockHandler, true);
  window.addEventListener('keydown', unlockHandler, true);

  function handleAppBackground(isHidden) {
    if (isHidden) {
      if (bgmStarted && !muted && !bgmMuted) {
        bgmPausedForHidden = true;
        syncBgmState();
      }
    } else if (bgmPausedForHidden && !muted && !bgmMuted) {
      bgmPausedForHidden = false;
      syncBgmState();
    }
  }

  document.addEventListener('visibilitychange', () => {
    handleAppBackground(document.hidden);
  });
  window.addEventListener('pagehide', () => {
    handleAppBackground(true);
  });
  try {
    const appPlugin = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
    if (appPlugin && typeof appPlugin.addListener === 'function') {
      appPlugin.addListener('appStateChange', (state) => {
        if (state && typeof state.isActive === 'boolean') {
          handleAppBackground(!state.isActive);
        }
      });
    }
  } catch (_) {}

  let noteSeq = 0;
  function cycleNote(notes) {
    const n = notes[noteSeq % notes.length];
    noteSeq += 1;
    return n;
  }

  const API = {
    isMuted() {
      return muted;
    },
    setMuted(next) {
      muted = Boolean(next);
      try {
        localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
      } catch (_) {}
      if (master) {
        master.volume.value = muted ? -Infinity : -16;
      }
      if (!muted) ensureAudio();
      syncBgmState();
      return muted;
    },
    toggleMute() {
      const next = API.setMuted(!muted);
      if (!next) {
        ensureAudio().then((ok) => {
          if (ok) API.play('drawerOpen');
        });
      }
      return next;
    },

    isSfxMuted() {
      return sfxMuted;
    },
    setSfxMuted(next) {
      sfxMuted = Boolean(next);
      try {
        localStorage.setItem(SFX_MUTE_KEY, sfxMuted ? '1' : '0');
      } catch (_) {}
      if (!sfxMuted) ensureAudio();
      return sfxMuted;
    },
    toggleSfxMute() {
      const next = API.setSfxMuted(!sfxMuted);
      if (!next) {
        ensureAudio().then((ok) => {
          if (ok) API.play('drawerOpen');
        });
      }
      return next;
    },

    isBgmMuted() {
      return bgmMuted;
    },
    setBgmMuted(next) {
      bgmMuted = Boolean(next);
      try {
        localStorage.setItem(BGM_MUTE_KEY, bgmMuted ? '1' : '0');
      } catch (_) {}
      syncBgmState();
      return bgmMuted;
    },
    toggleBgmMute() {
      return API.setBgmMuted(!bgmMuted);
    },
    getBgmVolume() {
      return bgmVolume;
    },
    setBgmVolume(val) {
      bgmVolume = Math.max(BGM_MIN_VOLUME, Math.min(BGM_MAX_VOLUME, Number(val) || 0.11));
      try {
        localStorage.setItem(BGM_VOL_KEY, String(bgmVolume));
      } catch (_) {}
      if (bgmMuted && bgmVolume > 0) bgmMuted = false;
      syncBgmState();
      return bgmVolume;
    },
    stepBgmVolume(delta) {
      return API.setBgmVolume(bgmVolume + delta);
    },
    getBgmTrack() {
      return { index: bgmTrackIdx, name: BGM_TRACKS[bgmTrackIdx].name, count: BGM_TRACKS.length };
    },
    setBgmTrack(index) {
      const next = ((Number(index) % BGM_TRACKS.length) + BGM_TRACKS.length) % BGM_TRACKS.length;
      if (next === bgmTrackIdx) return API.getBgmTrack();
      bgmTrackIdx = next;
      try {
        localStorage.setItem(BGM_TRACK_KEY, String(bgmTrackIdx));
      } catch (_) {}
      [deckA, deckB].forEach((d) => {
        if (d.fadeRaf) cancelAnimationFrame(d.fadeRaf);
        d.fadeRaf = 0;
        d.audio.pause();
        d.audio.src = currentBgmSrc();
        d.audio.load();
        applyDeckGain(d, 0);
        d.audio.currentTime = 0;
      });
      activeDeck = deckA;
      standbyDeck = deckB;
      crossfading = false;
      bgmStarted = false;
      syncBgmState();
      return API.getBgmTrack();
    },
    stepBgmTrack(delta) {
      return API.setBgmTrack(bgmTrackIdx + delta);
    },

    play(name, opts = {}) {
      if (!canPlay()) return;
      try {
        const Tone = window.Tone;
        const now = Tone.now();

        switch (name) {
        case 'drawerOpen': {
          if (!throttle('drawer', 140)) return;
          hatNoise.triggerAttackRelease(0.025, now);
          keySynth.volume.value = -17;
          keySynth.triggerAttackRelease('A4', 0.08, now + 0.015);
          break;
        }
        case 'drawerClose': {
          if (!throttle('drawer', 140)) return;
          hatNoise.triggerAttackRelease(0.02, now);
          keySynth.volume.value = -19;
          keySynth.triggerAttackRelease('F4', 0.07, now + 0.015);
          break;
        }
        case 'speed': {
          if (!throttle('speed', 120)) return;
          const s = opts.speed ?? 1;
          hatNoise.triggerAttackRelease(0.022, now);
          keySynth.volume.value = -16;
          if (s === 0) {
            keySynth.triggerAttackRelease('D4', 0.08, now);
          } else if (s === 2) {
            keySynth.triggerAttackRelease('A4', 0.08, now);
            keySynth.triggerAttackRelease('E5', 0.1, now + 0.06);
          } else {
            keySynth.triggerAttackRelease('F4', 0.08, now);
          }
          break;
        }
        case 'action': {
          if (!throttle('action', 140)) return;
          hatNoise.triggerAttackRelease(0.025, now);
          keySynth.volume.value = -15;
          keySynth.triggerAttackRelease('A4', 0.09, now);
          keySynth.triggerAttackRelease('E5', 0.12, now + 0.06);
          break;
        }
        case 'rest': {
          if (!throttle('action', 200)) return;
          keySynth.volume.value = -16;
          keySynth.triggerAttackRelease('A4', 0.09, now);
          keySynth.triggerAttackRelease('D5', 0.12, now + 0.065);
          break;
        }
        case 'turbo': {
          if (!throttle('action', 180)) return;
          hatNoise.triggerAttackRelease(0.025, now);
          keySynth.volume.value = -16;
          keySynth.triggerAttackRelease('C5', 0.08, now + 0.03);
          keySynth.triggerAttackRelease('F5', 0.1, now + 0.09);
          break;
        }
        case 'craftStart': {
          if (!throttle('action', 200)) return;
          hatNoise.triggerAttackRelease(0.025, now);
          keySynth.volume.value = -16;
          keySynth.triggerAttackRelease('F4', 0.09, now);
          keySynth.triggerAttackRelease('C5', 0.12, now + 0.06);
          break;
        }
        case 'banBots': {
          if (!throttle('action', 180)) return;
          hatNoise.triggerAttackRelease(0.028, now);
          keySynth.volume.value = -15;
          keySynth.triggerAttackRelease('E5', 0.08, now);
          keySynth.triggerAttackRelease('A4', 0.11, now + 0.06);
          break;
        }
        case 'reject': {
          if (!throttle('action', 160)) return;
          keySynth.volume.value = -17;
          keySynth.triggerAttackRelease('F4', 0.08, now);
          keySynth.triggerAttackRelease('D4', 0.1, now + 0.06);
          break;
        }
        case 'reset': {
          hatNoise.triggerAttackRelease(0.025, now);
          keySynth.volume.value = -16;
          keySynth.triggerAttackRelease('F4', 0.08, now);
          keySynth.triggerAttackRelease('A4', 0.11, now + 0.06);
          break;
        }

        /* --- MASCOT INTERACTIONS --- */
        case 'poke': {
          if (!throttle('poke', 130)) return;
          const strength = Math.max(0.25, Math.min(1, opts.strength ?? 0.65));
          const notes = ['D4', 'F4', 'A4', 'C5', 'E5'];
          keySynth.volume.value = -19 + strength * 4;
          keySynth.triggerAttackRelease(cycleNote(notes), 0.09, now);
          break;
        }
        case 'dragSplash': {
          if (!throttle('splash', 240)) return;
          hatNoise.triggerAttackRelease(0.025, now);
          keySynth.volume.value = -17;
          keySynth.triggerAttackRelease('C5', 0.09, now + 0.02);
          break;
        }
        case 'mascotHappy': {
          if (!throttle('emo', 500)) return;
          keySynth.volume.value = -16;
          keySynth.triggerAttackRelease('A4', 0.09, now);
          keySynth.triggerAttackRelease('E5', 0.13, now + 0.065);
          break;
        }
        case 'mascotRoast': {
          if (!throttle('emo', 550)) return;
          keySynth.volume.value = -17;
          keySynth.triggerAttackRelease('E4', 0.09, now);
          break;
        }
        case 'mascotSad': {
          if (!throttle('emo', 600)) return;
          keySynth.volume.value = -17;
          keySynth.triggerAttackRelease('A4', 0.1, now);
          keySynth.triggerAttackRelease('F4', 0.13, now + 0.08);
          break;
        }

        /* --- SIMULATION MILESTONES (crisp keySynth only, zero drone) --- */
        case 'dropLaunch': {
          hatNoise.triggerAttackRelease(0.028, now);
          keySynth.volume.value = -15;
          keySynth.triggerAttackRelease('F4', 0.09, now);
          keySynth.triggerAttackRelease('A4', 0.09, now + 0.06);
          keySynth.triggerAttackRelease('E5', 0.14, now + 0.12);
          break;
        }
        case 'soldOut': {
          const arp = ['D4', 'F4', 'A4', 'C5', 'E5'];
          keySynth.volume.value = -15;
          arp.forEach((n, i) => {
            keySynth.triggerAttackRelease(n, 0.11, now + i * 0.065);
          });
          break;
        }
        case 'fail': {
          keySynth.volume.value = -16;
          keySynth.triggerAttackRelease('A4', 0.09, now);
          keySynth.triggerAttackRelease('F4', 0.09, now + 0.07);
          keySynth.triggerAttackRelease('D4', 0.13, now + 0.14);
          break;
        }
        case 'botAttack': {
          if (!throttle('alert', 1200)) return;
          hatNoise.triggerAttackRelease(0.028, now);
          keySynth.volume.value = -15;
          keySynth.triggerAttackRelease('C5', 0.08, now);
          keySynth.triggerAttackRelease('C5', 0.08, now + 0.12);
          break;
        }
        case 'achievement': {
          const notes = ['F4', 'A4', 'C5'];
          keySynth.volume.value = -15;
          notes.forEach((n, i) => {
            keySynth.triggerAttackRelease(n, 0.11, now + i * 0.07);
          });
          break;
        }
        case 'stageUp': {
          hatNoise.triggerAttackRelease(0.028, now);
          const notes = ['D4', 'A4', 'E5'];
          keySynth.volume.value = -15;
          notes.forEach((n, i) => {
            keySynth.triggerAttackRelease(n, 0.12, now + i * 0.07);
          });
          break;
        }
        case 'event': {
          hatNoise.triggerAttackRelease(0.025, now);
          keySynth.volume.value = -16;
          keySynth.triggerAttackRelease('E5', 0.09, now + 0.015);
          keySynth.triggerAttackRelease('A4', 0.12, now + 0.075);
          break;
        }
        case 'chime': {
          if (!throttle('chime', 120)) return;
          keySynth.volume.value = -17;
          keySynth.triggerAttackRelease('B5', 0.14, now);
          keySynth.triggerAttackRelease('E6', 0.22, now + 0.055);
          break;
        }
        case 'win': {
          const notes = ['D4', 'F4', 'A4', 'C5', 'E5', 'A5'];
          keySynth.volume.value = -15;
          notes.forEach((n, i) => {
            keySynth.triggerAttackRelease(n, 0.13, now + i * 0.075);
          });
          break;
        }
        case 'gameOver': {
          keySynth.volume.value = -16;
          keySynth.triggerAttackRelease('A4', 0.1, now);
          keySynth.triggerAttackRelease('F4', 0.1, now + 0.09);
          keySynth.triggerAttackRelease('D4', 0.14, now + 0.18);
          break;
        }
      }
      } catch (_) {}
    }
  };

  window.SOUND_API = API;
})();
