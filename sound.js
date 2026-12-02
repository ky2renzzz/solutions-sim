/* ==========================================================================
   .solutions // AMBIENT ANALOG AUDIO ENGINE (Tone.js + Crossfading BGM)
   Warm tape-filtered IDM textures & G#m9/Bmaj7 harmonies tuned to Xtal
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
  let warmthFilter = null;
  let reverb = null;
  let keySynth = null;
  let padSynth = null;
  let subSynth = null;
  let noiseSynth = null;
  let noiseFilter = null;

  /* --- SEAMLESS DUAL-DECK CROSSFADING BGM (assets/xtal.mp3) --- */
  const BGM_SRC = 'assets/xtal.mp3';
  const BGM_VOLUME = 0.26;
  const FADE_IN_MS = 2800;
  const FADE_OUT_MS = 450;
  const CROSSFADE_MS = 4200;
  const CROSSFADE_LEAD_SEC = 4.5;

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
      // Smooth cosine S-curve for natural analog fade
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
      if (a.paused || !Number.isFinite(a.duration) || a.duration <= 10) return;
      const remaining = a.duration - a.currentTime;
      if (remaining <= CROSSFADE_LEAD_SEC && remaining > 0.2) {
        triggerCrossfade();
      }
    }, 150);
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
    master = new Tone.Volume(muted ? -Infinity : -14).connect(limiter);

    // Tape-warmth low-pass rolloff matching Xtal's analog haze
    warmthFilter = new Tone.Filter({ type: 'lowpass', frequency: 1550, Q: 0.5 }).connect(master);

    // Lush, dreamy ambient space
    reverb = new Tone.Reverb({ decay: 3.4, wet: 0.48 }).connect(warmthFilter);

    // Soft analog Rhodes / Juno-like key voice
    keySynth = new Tone.Synth({
      oscillator: { type: 'triangle' },
      envelope: { attack: 0.032, decay: 0.34, sustain: 0.06, release: 0.58 },
      volume: -15
    }).connect(reverb);

    // Warm detuned ambient pad for chords & milestones
    padSynth = new Tone.PolySynth(Tone.Synth, {
      maxPolyphony: 6,
      options: {
        oscillator: { type: 'sine' },
        envelope: { attack: 0.08, decay: 0.55, sustain: 0.22, release: 1.2 },
        volume: -16
      }
    }).connect(reverb);

    // Deep, rounded sub-bass (never harsh)
    subSynth = new Tone.Synth({
      oscillator: { type: 'sine' },
      envelope: { attack: 0.045, decay: 0.4, sustain: 0.1, release: 0.65 },
      volume: -15
    }).connect(reverb);

    // Whisper-soft tape air for drawers & drag
    noiseFilter = new Tone.Filter({ type: 'lowpass', frequency: 650, Q: 0.6 }).connect(reverb);
    noiseSynth = new Tone.NoiseSynth({
      noise: { type: 'pink' },
      envelope: { attack: 0.05, decay: 0.16, sustain: 0, release: 0.16 },
      volume: -29
    }).connect(noiseFilter);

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

  // Deterministic harmonic cycle in G#m9 / Bmaj7 (matching Xtal's tonality)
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
        master.volume.value = muted ? -Infinity : -14;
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
        /* --- WARM AMBIENT UI (G#m9 / Bmaj7) --- */
        case 'drawerOpen': {
          if (!throttle('drawer', 160)) return;
          noiseFilter.frequency.setValueAtTime(420, now);
          noiseFilter.frequency.exponentialRampToValueAtTime(920, now + 0.16);
          noiseSynth.triggerAttackRelease(0.16, now);
          keySynth.volume.value = -19;
          keySynth.triggerAttackRelease('D#4', 0.16, now + 0.02);
          break;
        }
        case 'drawerClose': {
          if (!throttle('drawer', 160)) return;
          noiseFilter.frequency.setValueAtTime(860, now);
          noiseFilter.frequency.exponentialRampToValueAtTime(360, now + 0.14);
          noiseSynth.triggerAttackRelease(0.14, now);
          break;
        }
        case 'speed': {
          if (!throttle('speed', 140)) return;
          const s = opts.speed ?? 1;
          keySynth.volume.value = -18;
          if (s === 0) {
            keySynth.triggerAttackRelease('G#3', 0.22, now);
          } else if (s === 2) {
            keySynth.triggerAttackRelease('D#4', 0.18, now);
            keySynth.triggerAttackRelease('F#4', 0.24, now + 0.1);
          } else {
            keySynth.triggerAttackRelease('B3', 0.2, now);
          }
          break;
        }
        case 'action': {
          if (!throttle('action', 160)) return;
          keySynth.volume.value = -16;
          keySynth.triggerAttackRelease('B4', 0.2, now);
          keySynth.triggerAttackRelease('F#5', 0.3, now + 0.09);
          break;
        }
        case 'rest': {
          if (!throttle('action', 250)) return;
          padSynth.triggerAttackRelease(['G#3', 'B3', 'D#4', 'F#4'], 1.0, now);
          break;
        }
        case 'turbo': {
          if (!throttle('action', 200)) return;
          noiseFilter.frequency.setValueAtTime(400, now);
          noiseFilter.frequency.exponentialRampToValueAtTime(1050, now + 0.22);
          noiseSynth.triggerAttackRelease(0.2, now);
          keySynth.volume.value = -17;
          keySynth.triggerAttackRelease('C#5', 0.2, now + 0.07);
          break;
        }
        case 'craftStart': {
          if (!throttle('action', 250)) return;
          padSynth.triggerAttackRelease(['G#3', 'D#4', 'A#4'], 0.8, now);
          break;
        }
        case 'banBots': {
          if (!throttle('action', 200)) return;
          subSynth.triggerAttackRelease('G#2', 0.25, now);
          keySynth.volume.value = -16;
          keySynth.triggerAttackRelease('D#5', 0.26, now + 0.08);
          break;
        }
        case 'reject': {
          if (!throttle('action', 180)) return;
          subSynth.triggerAttackRelease('F#2', 0.22, now);
          break;
        }
        case 'reset': {
          padSynth.triggerAttackRelease(['B3', 'F#4', 'D#5'], 0.65, now);
          break;
        }

        /* --- MASCOT INTERACTIONS (soft analog keys, no toy boings) --- */
        case 'poke': {
          if (!throttle('poke', 150)) return;
          const strength = Math.max(0.25, Math.min(1, opts.strength ?? 0.65));
          const notes = ['G#3', 'B3', 'D#4', 'F#4'];
          keySynth.volume.value = -20 + strength * 4;
          keySynth.triggerAttackRelease(cycleNote(notes), 0.22, now);
          break;
        }
        case 'dragSplash': {
          if (!throttle('splash', 280)) return;
          noiseFilter.frequency.setValueAtTime(480, now);
          noiseFilter.frequency.exponentialRampToValueAtTime(980, now + 0.18);
          noiseSynth.triggerAttackRelease(0.18, now);
          keySynth.volume.value = -18;
          keySynth.triggerAttackRelease('F#4', 0.18, now + 0.04);
          break;
        }
        case 'mascotHappy': {
          if (!throttle('emo', 550)) return;
          keySynth.volume.value = -17;
          keySynth.triggerAttackRelease('D#5', 0.2, now);
          keySynth.triggerAttackRelease('F#5', 0.28, now + 0.11);
          break;
        }
        case 'mascotRoast': {
          if (!throttle('emo', 600)) return;
          subSynth.triggerAttackRelease('E2', 0.28, now);
          break;
        }
        case 'mascotSad': {
          if (!throttle('emo', 700)) return;
          keySynth.volume.value = -17;
          keySynth.triggerAttackRelease('D#4', 0.28, now);
          keySynth.triggerAttackRelease('B3', 0.42, now + 0.18);
          break;
        }

        /* --- SIMULATION MILESTONES (lush ambient chords) --- */
        case 'dropLaunch': {
          padSynth.triggerAttackRelease(['B3', 'F#4', 'A#4', 'D#5'], 1.0, now);
          break;
        }
        case 'soldOut': {
          const arp = ['G#4', 'B4', 'D#5', 'F#5'];
          keySynth.volume.value = -15;
          arp.forEach((n, i) => {
            keySynth.triggerAttackRelease(n, 0.34, now + i * 0.11);
          });
          break;
        }
        case 'fail': {
          padSynth.triggerAttackRelease(['E3', 'G#3', 'B3'], 0.85, now);
          break;
        }
        case 'botAttack': {
          if (!throttle('alert', 1200)) return;
          subSynth.triggerAttackRelease('F#2', 0.26, now);
          subSynth.triggerAttackRelease('E2', 0.28, now + 0.28);
          break;
        }
        case 'achievement': {
          const notes = ['B4', 'D#5', 'F#5'];
          keySynth.volume.value = -15;
          notes.forEach((n, i) => {
            keySynth.triggerAttackRelease(n, 0.36, now + i * 0.1);
          });
          break;
        }
        case 'stageUp': {
          padSynth.triggerAttackRelease(['G#3', 'D#4', 'F#4', 'A#4'], 1.1, now);
          break;
        }
        case 'event': {
          padSynth.triggerAttackRelease(['F#3', 'C#4', 'G#4'], 0.9, now);
          break;
        }
        case 'win': {
          const chords = [
            ['G#3', 'B3', 'D#4', 'F#4'],
            ['E3', 'G#3', 'B3', 'D#4'],
            ['B3', 'D#4', 'F#4', 'A#4']
          ];
          chords.forEach((ch, i) => {
            padSynth.triggerAttackRelease(ch, 1.1, now + i * 0.34);
          });
          break;
        }
        case 'gameOver': {
          subSynth.triggerAttackRelease('E2', 0.75, now);
          padSynth.triggerAttackRelease(['E3', 'G#3', 'B3'], 1.3, now + 0.18);
          break;
        }
      }
    }
  };

  window.SOUND_API = API;
})();
