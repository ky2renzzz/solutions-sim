/* ==========================================================================
   .solutions // CRISP AMBIENT AUDIO ENGINE (Tone.js + Crossfading BGM)
   Quiet atmospheric BGM + light, crystalline, zero-drone UI & milestone SFX
   ========================================================================== */

(() => {
  const MUTE_KEY = 'solutions_sim_muted';
  let muted = false;
  try {
    muted = localStorage.getItem(MUTE_KEY) === '1';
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
  let chordSynth = null;
  let bassSynth = null;
  let airNoise = null;
  let airFilter = null;
  let hatNoise = null;
  let hatFilter = null;

  /* --- SEAMLESS DUAL-DECK CROSSFADING BGM (assets/xtal.mp3) --- */
  const BGM_SRC = 'assets/xtal.mp3';
  const BGM_VOLUME = 0.11;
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

  function createDeck() {
    const audio = new Audio(BGM_SRC);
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
      gain.connect(webAudioCtx.destination);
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
      if (muted || document.hidden || crossfading) return;
      const a = activeDeck.audio;
      if (a.paused || !Number.isFinite(a.duration) || a.duration <= 20) return;
      const remaining = a.duration - a.currentTime;
      if (remaining <= CROSSFADE_LEAD_SEC && remaining > 0.3) {
        triggerCrossfade();
      }
    }, 180);
  }

  async function triggerCrossfade() {
    if (crossfading || muted || document.hidden) return;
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
    fadeDeck(incoming, BGM_VOLUME, CROSSFADE_MS);
    fadeDeck(outgoing, 0, CROSSFADE_MS, () => {
      outgoing.audio.pause();
      outgoing.audio.currentTime = 0;
      activeDeck = incoming;
      standbyDeck = outgoing;
      crossfading = false;
    });
  }

  async function syncBgmState() {
    if (muted || document.hidden) {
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
        fadeDeck(activeDeck, BGM_VOLUME, FADE_IN_MS);
        return true;
      } catch (_) {
        return false;
      }
    } else {
      bgmStarted = true;
      startLoopMonitor();
      if (activeDeck.currentGain < BGM_VOLUME * 0.9) {
        fadeDeck(activeDeck, BGM_VOLUME, FADE_IN_MS);
      }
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

    // High-pass out low-end mud so SFX never drone over the music
    clarityFilter = new Tone.Filter({ type: 'highpass', frequency: 240, Q: 0.5 }).connect(master);
    // Gentle top rolloff for silky smoothness without harshness
    airShelf = new Tone.Filter({ type: 'lowpass', frequency: 4800, Q: 0.5 }).connect(clarityFilter);

    // Tight, airy space (no long muddy tail)
    reverb = new Tone.Reverb({ decay: 1.15, wet: 0.22 }).connect(airShelf);

    // Crisp, delicate crystalline pluck (short & clean)
    keySynth = new Tone.Synth({
      oscillator: { type: 'sine' },
      envelope: { attack: 0.008, decay: 0.14, sustain: 0, release: 0.18 },
      volume: -14
    }).connect(reverb);

    // Light, short chime chord (no sustain drone)
    chordSynth = new Tone.PolySynth(Tone.Synth, {
      maxPolyphony: 5,
      options: {
        oscillator: { type: 'sine' },
        envelope: { attack: 0.014, decay: 0.24, sustain: 0, release: 0.28 },
        volume: -17
      }
    }).connect(reverb);

    // Tight mid-low tap for warnings/rejections (never sub-boomy)
    bassSynth = new Tone.Synth({
      oscillator: { type: 'triangle' },
      envelope: { attack: 0.01, decay: 0.16, sustain: 0, release: 0.16 },
      volume: -16
    }).connect(reverb);

    // Light air brush for drawers
    airFilter = new Tone.Filter({ type: 'bandpass', frequency: 1200, Q: 0.8 }).connect(reverb);
    airNoise = new Tone.NoiseSynth({
      noise: { type: 'pink' },
      envelope: { attack: 0.015, decay: 0.09, sustain: 0, release: 0.06 },
      volume: -28
    }).connect(airFilter);

    // Crisp analog hat/shaker tick
    hatFilter = new Tone.Filter({ type: 'bandpass', frequency: 3800, Q: 1.4 }).connect(reverb);
    hatNoise = new Tone.NoiseSynth({
      noise: { type: 'white' },
      envelope: { attack: 0.002, decay: 0.032, sustain: 0, release: 0.02 },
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
    if (muted || typeof window.Tone === 'undefined') return false;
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
      if ((toneOk || typeof window.Tone === 'undefined') && (bgmOk || muted)) {
        window.removeEventListener('pointerdown', unlockHandler, true);
        window.removeEventListener('keydown', unlockHandler, true);
      }
    });
  };
  window.addEventListener('pointerdown', unlockHandler, true);
  window.addEventListener('keydown', unlockHandler, true);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (bgmStarted && !muted) {
        bgmPausedForHidden = true;
        syncBgmState();
      }
    } else if (bgmPausedForHidden && !muted) {
      bgmPausedForHidden = false;
      syncBgmState();
    }
  });

  // Deterministic Dm9 / Fmaj7 high-register notes (sit cleanly above BGM)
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

    play(name, opts = {}) {
      if (!canPlay()) return;
      const Tone = window.Tone;
      const now = Tone.now();

      switch (name) {
        /* --- CRISP UI & NAVIGATION --- */
        case 'drawerOpen': {
          if (!throttle('drawer', 140)) return;
          hatNoise.triggerAttackRelease(0.03, now);
          keySynth.volume.value = -18;
          keySynth.triggerAttackRelease('A4', 0.08, now + 0.015);
          break;
        }
        case 'drawerClose': {
          if (!throttle('drawer', 140)) return;
          airNoise.triggerAttackRelease(0.07, now);
          break;
        }
        case 'speed': {
          if (!throttle('speed', 120)) return;
          const s = opts.speed ?? 1;
          hatNoise.triggerAttackRelease(0.025, now);
          keySynth.volume.value = -17;
          if (s === 0) {
            keySynth.triggerAttackRelease('D4', 0.09, now);
          } else if (s === 2) {
            keySynth.triggerAttackRelease('A4', 0.08, now);
            keySynth.triggerAttackRelease('E5', 0.1, now + 0.06);
          } else {
            keySynth.triggerAttackRelease('F4', 0.09, now);
          }
          break;
        }
        case 'action': {
          if (!throttle('action', 140)) return;
          hatNoise.triggerAttackRelease(0.028, now);
          keySynth.volume.value = -15;
          keySynth.triggerAttackRelease('A4', 0.09, now);
          keySynth.triggerAttackRelease('E5', 0.13, now + 0.06);
          break;
        }
        case 'rest': {
          if (!throttle('action', 220)) return;
          chordSynth.triggerAttackRelease(['D4', 'A4', 'E5'], 0.28, now);
          break;
        }
        case 'turbo': {
          if (!throttle('action', 180)) return;
          hatNoise.triggerAttackRelease(0.03, now);
          hatNoise.triggerAttackRelease(0.03, now + 0.06);
          keySynth.volume.value = -16;
          keySynth.triggerAttackRelease('C5', 0.1, now + 0.04);
          break;
        }
        case 'craftStart': {
          if (!throttle('action', 220)) return;
          chordSynth.triggerAttackRelease(['F4', 'C5', 'E5'], 0.24, now);
          break;
        }
        case 'banBots': {
          if (!throttle('action', 180)) return;
          bassSynth.triggerAttackRelease('D3', 0.12, now);
          keySynth.volume.value = -15;
          keySynth.triggerAttackRelease('A4', 0.12, now + 0.05);
          break;
        }
        case 'reject': {
          if (!throttle('action', 160)) return;
          bassSynth.triggerAttackRelease('C3', 0.12, now);
          break;
        }
        case 'reset': {
          chordSynth.triggerAttackRelease(['F4', 'A4', 'E5'], 0.25, now);
          break;
        }

        /* --- MASCOT INTERACTIONS (light crystalline taps) --- */
        case 'poke': {
          if (!throttle('poke', 130)) return;
          const strength = Math.max(0.25, Math.min(1, opts.strength ?? 0.65));
          const notes = ['D4', 'F4', 'A4', 'C5', 'E5'];
          keySynth.volume.value = -19 + strength * 4;
          keySynth.triggerAttackRelease(cycleNote(notes), 0.1, now);
          break;
        }
        case 'dragSplash': {
          if (!throttle('splash', 240)) return;
          airNoise.triggerAttackRelease(0.09, now);
          keySynth.volume.value = -17;
          keySynth.triggerAttackRelease('C5', 0.1, now + 0.02);
          break;
        }
        case 'mascotHappy': {
          if (!throttle('emo', 500)) return;
          keySynth.volume.value = -16;
          keySynth.triggerAttackRelease('A4', 0.1, now);
          keySynth.triggerAttackRelease('E5', 0.14, now + 0.07);
          break;
        }
        case 'mascotRoast': {
          if (!throttle('emo', 550)) return;
          bassSynth.triggerAttackRelease('D3', 0.14, now);
          break;
        }
        case 'mascotSad': {
          if (!throttle('emo', 600)) return;
          keySynth.volume.value = -17;
          keySynth.triggerAttackRelease('A4', 0.12, now);
          keySynth.triggerAttackRelease('F4', 0.18, now + 0.11);
          break;
        }

        /* --- SIMULATION MILESTONES (clean, airy chimes) --- */
        case 'dropLaunch': {
          chordSynth.triggerAttackRelease(['F4', 'A4', 'C5', 'E5'], 0.3, now);
          break;
        }
        case 'soldOut': {
          const arp = ['D4', 'F4', 'A4', 'C5', 'E5'];
          keySynth.volume.value = -14;
          arp.forEach((n, i) => {
            keySynth.triggerAttackRelease(n, 0.16, now + i * 0.075);
          });
          break;
        }
        case 'fail': {
          chordSynth.triggerAttackRelease(['D4', 'F4', 'A4'], 0.28, now);
          break;
        }
        case 'botAttack': {
          if (!throttle('alert', 1200)) return;
          bassSynth.triggerAttackRelease('F3', 0.14, now);
          bassSynth.triggerAttackRelease('D3', 0.16, now + 0.18);
          break;
        }
        case 'achievement': {
          const notes = ['F4', 'A4', 'C5'];
          keySynth.volume.value = -14;
          notes.forEach((n, i) => {
            keySynth.triggerAttackRelease(n, 0.16, now + i * 0.08);
          });
          break;
        }
        case 'stageUp': {
          chordSynth.triggerAttackRelease(['D4', 'F4', 'A4', 'E5'], 0.34, now);
          break;
        }
        case 'event': {
          hatNoise.triggerAttackRelease(0.025, now);
          keySynth.volume.value = -16;
          keySynth.triggerAttackRelease('E5', 0.09, now + 0.015);
          keySynth.triggerAttackRelease('A4', 0.13, now + 0.075);
          break;
        }
        case 'win': {
          const chords = [
            ['D4', 'F4', 'A4', 'C5'],
            ['F4', 'A4', 'C5', 'E5'],
            ['A4', 'C5', 'E5', 'G5']
          ];
          chords.forEach((ch, i) => {
            chordSynth.triggerAttackRelease(ch, 0.36, now + i * 0.22);
          });
          break;
        }
        case 'gameOver': {
          bassSynth.triggerAttackRelease('D3', 0.24, now);
          chordSynth.triggerAttackRelease(['D4', 'F4', 'A4'], 0.38, now + 0.12);
          break;
        }
      }
    }
  };

  window.SOUND_API = API;
})();
