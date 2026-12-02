/* ==========================================================================
   .solutions // AMBIENT IDM AUDIO ENGINE (Tone.js + Crossfading BGM)
   Tuned directly to Xtal: Dm9 / Fmaj7 harmony, warm tape pads,
   soft Rhodes bells, dusty analog hat ticks & deep round sub-bass.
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
  let airNoise = null;
  let airFilter = null;
  let hatNoise = null;
  let hatFilter = null;

  /* --- SEAMLESS DUAL-DECK CROSSFADING BGM (assets/xtal.mp3) --- */
  const BGM_SRC = 'assets/xtal.mp3';
  const BGM_VOLUME = 0.28;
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
    master = new Tone.Volume(muted ? -Infinity : -15).connect(limiter);

    // Warm 90s tape rolloff matching the hazy analog texture of Xtal
    warmthFilter = new Tone.Filter({ type: 'lowpass', frequency: 1400, Q: 0.45 }).connect(master);

    // Deep dreamy reverb space
    reverb = new Tone.Reverb({ decay: 3.8, wet: 0.52 }).connect(warmthFilter);

    // Soft dreamy sine/Rhodes bell
    keySynth = new Tone.Synth({
      oscillator: { type: 'sine' },
      envelope: { attack: 0.024, decay: 0.38, sustain: 0.05, release: 0.65 },
      volume: -15
    }).connect(reverb);

    // Lush analog pad (slow bloom, long tail)
    padSynth = new Tone.PolySynth(Tone.Synth, {
      maxPolyphony: 6,
      options: {
        oscillator: { type: 'triangle' },
        envelope: { attack: 0.11, decay: 0.6, sustain: 0.25, release: 1.4 },
        volume: -18
      }
    }).connect(reverb);

    // Warm, round analog sub-bass (D2 / F2 / A2 / C2)
    subSynth = new Tone.Synth({
      oscillator: { type: 'sine' },
      envelope: { attack: 0.04, decay: 0.42, sustain: 0.12, release: 0.7 },
      volume: -14
    }).connect(reverb);

    // Soft tape air for drawers & drag
    airFilter = new Tone.Filter({ type: 'lowpass', frequency: 680, Q: 0.5 }).connect(reverb);
    airNoise = new Tone.NoiseSynth({
      noise: { type: 'pink' },
      envelope: { attack: 0.05, decay: 0.16, sustain: 0, release: 0.16 },
      volume: -30
    }).connect(airFilter);

    // Dusty 90s analog hat/shaker tick (sits inside the track's groove)
    hatFilter = new Tone.Filter({ type: 'bandpass', frequency: 3200, Q: 1.2 }).connect(reverb);
    hatNoise = new Tone.NoiseSynth({
      noise: { type: 'white' },
      envelope: { attack: 0.004, decay: 0.045, sustain: 0, release: 0.03 },
      volume: -28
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

  // Deterministic Dm9 / Fmaj7 cycle matching the track's tonality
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
        master.volume.value = muted ? -Infinity : -15;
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
        /* --- UI & NAVIGATION (Dm9 / Fmaj7 + dusty hat ticks) --- */
        case 'drawerOpen': {
          if (!throttle('drawer', 160)) return;
          hatNoise.triggerAttackRelease(0.04, now);
          airFilter.frequency.setValueAtTime(420, now);
          airFilter.frequency.exponentialRampToValueAtTime(880, now + 0.16);
          airNoise.triggerAttackRelease(0.16, now);
          keySynth.volume.value = -19;
          keySynth.triggerAttackRelease('A4', 0.18, now + 0.02);
          break;
        }
        case 'drawerClose': {
          if (!throttle('drawer', 160)) return;
          hatNoise.triggerAttackRelease(0.035, now);
          airFilter.frequency.setValueAtTime(820, now);
          airFilter.frequency.exponentialRampToValueAtTime(340, now + 0.14);
          airNoise.triggerAttackRelease(0.14, now);
          break;
        }
        case 'speed': {
          if (!throttle('speed', 140)) return;
          const s = opts.speed ?? 1;
          hatNoise.triggerAttackRelease(0.03, now);
          keySynth.volume.value = -19;
          if (s === 0) {
            keySynth.triggerAttackRelease('D4', 0.22, now);
          } else if (s === 2) {
            keySynth.triggerAttackRelease('A4', 0.18, now);
            keySynth.triggerAttackRelease('E5', 0.24, now + 0.09);
          } else {
            keySynth.triggerAttackRelease('F4', 0.2, now);
          }
          break;
        }
        case 'action': {
          if (!throttle('action', 160)) return;
          hatNoise.triggerAttackRelease(0.035, now);
          keySynth.volume.value = -16;
          keySynth.triggerAttackRelease('A4', 0.2, now);
          keySynth.triggerAttackRelease('E5', 0.32, now + 0.09);
          break;
        }
        case 'rest': {
          if (!throttle('action', 250)) return;
          padSynth.triggerAttackRelease(['D4', 'F4', 'A4', 'C5'], 1.2, now);
          break;
        }
        case 'turbo': {
          if (!throttle('action', 200)) return;
          hatNoise.triggerAttackRelease(0.04, now);
          hatNoise.triggerAttackRelease(0.04, now + 0.08);
          keySynth.volume.value = -17;
          keySynth.triggerAttackRelease('C5', 0.22, now + 0.05);
          break;
        }
        case 'craftStart': {
          if (!throttle('action', 250)) return;
          padSynth.triggerAttackRelease(['D4', 'A4', 'E5'], 0.9, now);
          break;
        }
        case 'banBots': {
          if (!throttle('action', 200)) return;
          subSynth.triggerAttackRelease('D2', 0.26, now);
          keySynth.volume.value = -16;
          keySynth.triggerAttackRelease('A4', 0.28, now + 0.08);
          break;
        }
        case 'reject': {
          if (!throttle('action', 180)) return;
          subSynth.triggerAttackRelease('C2', 0.24, now);
          break;
        }
        case 'reset': {
          padSynth.triggerAttackRelease(['F4', 'C5', 'G5'], 0.75, now);
          break;
        }

        /* --- MASCOT INTERACTIONS (dreamy bells in Dm9) --- */
        case 'poke': {
          if (!throttle('poke', 150)) return;
          const strength = Math.max(0.25, Math.min(1, opts.strength ?? 0.65));
          const notes = ['D4', 'F4', 'A4', 'C5'];
          keySynth.volume.value = -20 + strength * 4;
          keySynth.triggerAttackRelease(cycleNote(notes), 0.24, now);
          break;
        }
        case 'dragSplash': {
          if (!throttle('splash', 280)) return;
          airFilter.frequency.setValueAtTime(460, now);
          airFilter.frequency.exponentialRampToValueAtTime(940, now + 0.18);
          airNoise.triggerAttackRelease(0.18, now);
          keySynth.volume.value = -18;
          keySynth.triggerAttackRelease('C5', 0.2, now + 0.04);
          break;
        }
        case 'mascotHappy': {
          if (!throttle('emo', 550)) return;
          keySynth.volume.value = -17;
          keySynth.triggerAttackRelease('A4', 0.22, now);
          keySynth.triggerAttackRelease('E5', 0.3, now + 0.11);
          break;
        }
        case 'mascotRoast': {
          if (!throttle('emo', 600)) return;
          subSynth.triggerAttackRelease('D2', 0.3, now);
          break;
        }
        case 'mascotSad': {
          if (!throttle('emo', 700)) return;
          keySynth.volume.value = -17;
          keySynth.triggerAttackRelease('A4', 0.28, now);
          keySynth.triggerAttackRelease('F4', 0.44, now + 0.18);
          break;
        }

        /* --- SIMULATION MILESTONES (lush Fmaj7 / Dm9 pads) --- */
        case 'dropLaunch': {
          padSynth.triggerAttackRelease(['F4', 'A4', 'C5', 'E5'], 1.1, now);
          break;
        }
        case 'soldOut': {
          const arp = ['D4', 'F4', 'A4', 'C5', 'E5'];
          keySynth.volume.value = -15;
          arp.forEach((n, i) => {
            keySynth.triggerAttackRelease(n, 0.36, now + i * 0.11);
          });
          break;
        }
        case 'fail': {
          padSynth.triggerAttackRelease(['D3', 'F3', 'A3'], 0.9, now);
          break;
        }
        case 'botAttack': {
          if (!throttle('alert', 1200)) return;
          subSynth.triggerAttackRelease('F2', 0.26, now);
          subSynth.triggerAttackRelease('D2', 0.3, now + 0.28);
          break;
        }
        case 'achievement': {
          const notes = ['F4', 'A4', 'C5'];
          keySynth.volume.value = -15;
          notes.forEach((n, i) => {
            keySynth.triggerAttackRelease(n, 0.38, now + i * 0.11);
          });
          break;
        }
        case 'stageUp': {
          padSynth.triggerAttackRelease(['D4', 'F4', 'A4', 'E5'], 1.25, now);
          break;
        }
        case 'event': {
          padSynth.triggerAttackRelease(['A3', 'E4', 'G4'], 1.0, now);
          break;
        }
        case 'win': {
          const chords = [
            ['D4', 'F4', 'A4', 'C5'],
            ['F4', 'A4', 'C5', 'E5'],
            ['A3', 'C4', 'E4', 'G4']
          ];
          chords.forEach((ch, i) => {
            padSynth.triggerAttackRelease(ch, 1.3, now + i * 0.38);
          });
          break;
        }
        case 'gameOver': {
          subSynth.triggerAttackRelease('D2', 0.8, now);
          padSynth.triggerAttackRelease(['D3', 'F3', 'A3'], 1.4, now + 0.18);
          break;
        }
      }
    }
  };

  window.SOUND_API = API;
})();
