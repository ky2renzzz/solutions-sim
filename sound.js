/* ==========================================================================
   .solutions // CALM PROCEDURAL AUDIO ENGINE (Tone.js)
   Smooth, warm, low-fatigue ambient UI & liquid-jelly mascot audio
   ========================================================================== */

(() => {
  const MUTE_KEY = 'solutions_sim_muted';
  let muted = false;
  try {
    muted = localStorage.getItem(MUTE_KEY) === '1';
  } catch (_) {}

  let initialized = false;
  let unlocked = false;
  let bgmAudio = null;
  let bgmStarted = false;
  const BGM_SRC = 'assets/xtal.mp3';
  const BGM_VOLUME = 0.28;
  const lastPlayed = Object.create(null);

  let master = null;
  let limiter = null;
  let warmthFilter = null;
  let reverb = null;
  let jellySynth = null;
  let pluckSynth = null;
  let polySynth = null;
  let bassSynth = null;
  let noiseSynth = null;
  let noiseFilter = null;

  function throttle(key, minGapMs) {
    const now = performance.now();
    if (lastPlayed[key] && now - lastPlayed[key] < minGapMs) return false;
    lastPlayed[key] = now;
    return true;
  }

  function buildGraph() {
    if (initialized || typeof window.Tone === 'undefined') return false;
    const Tone = window.Tone;

    limiter = new Tone.Limiter(-4).toDestination();
    master = new Tone.Volume(muted ? -Infinity : -11).connect(limiter);

    // Warm low-pass rolloff so nothing ever sounds harsh or piercing
    warmthFilter = new Tone.Filter({ type: 'lowpass', frequency: 2100, Q: 0.6 }).connect(master);

    // Smooth ambient tail for natural decay
    reverb = new Tone.Reverb({ decay: 2.1, wet: 0.36 }).connect(warmthFilter);

    // Soft liquid-jelly membrane for mascot interactions
    jellySynth = new Tone.MembraneSynth({
      pitchDecay: 0.075,
      octaves: 1.8,
      oscillator: { type: 'sine' },
      envelope: { attack: 0.018, decay: 0.22, sustain: 0, release: 0.18 },
      volume: -12
    }).connect(reverb);

    // Warm, rounded sine pluck (soft attack, smooth release)
    pluckSynth = new Tone.Synth({
      oscillator: { type: 'sine' },
      envelope: { attack: 0.025, decay: 0.28, sustain: 0.04, release: 0.42 },
      volume: -12
    }).connect(reverb);

    // Lush soft pad-like poly synth for milestones & drops
    polySynth = new Tone.PolySynth(Tone.Synth, {
      maxPolyphony: 6,
      options: {
        oscillator: { type: 'sine' },
        envelope: { attack: 0.045, decay: 0.45, sustain: 0.18, release: 0.85 },
        volume: -13
      }
    }).connect(reverb);

    // Gentle sub-bass tone for warnings / game over
    bassSynth = new Tone.Synth({
      oscillator: { type: 'triangle' },
      envelope: { attack: 0.035, decay: 0.35, sustain: 0.08, release: 0.45 },
      volume: -14
    }).connect(reverb);

    // Very soft filtered air-whoosh for drawers & splashes
    noiseFilter = new Tone.Filter({ type: 'lowpass', frequency: 900, Q: 0.8 }).connect(reverb);
    noiseSynth = new Tone.NoiseSynth({
      noise: { type: 'pink' },
      envelope: { attack: 0.04, decay: 0.16, sustain: 0, release: 0.12 },
      volume: -24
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

  function ensureBgm() {
    if (bgmAudio) return bgmAudio;
    const audio = new Audio(BGM_SRC);
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = muted ? 0 : BGM_VOLUME;
    audio.muted = muted;
    audio.playsInline = true;
    bgmAudio = audio;
    return bgmAudio;
  }

  async function syncBgmState() {
    const audio = ensureBgm();
    audio.muted = muted;
    audio.volume = muted ? 0 : BGM_VOLUME;
    if (muted || document.hidden) {
      if (!audio.paused) audio.pause();
      return false;
    }
    if (audio.paused) {
      try {
        await audio.play();
        bgmStarted = true;
        return true;
      } catch (_) {
        return false;
      }
    }
    bgmStarted = true;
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
      if (bgmAudio && !bgmAudio.paused) bgmAudio.pause();
    } else if (!muted && bgmStarted) {
      syncBgmState();
    }
  });

  let noteSeq = 0;
  function rndNote(notes) {
    noteSeq += 1;
    return notes[(noteSeq * 3) % notes.length];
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
        master.volume.value = muted ? -Infinity : -11;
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
        /* --- SMOOTH UI & ACTIONS (only meaningful moments) --- */
        case 'drawerOpen': {
          if (!throttle('drawer', 160)) return;
          noiseFilter.frequency.setValueAtTime(550, now);
          noiseFilter.frequency.exponentialRampToValueAtTime(1250, now + 0.14);
          noiseSynth.triggerAttackRelease(0.14, now);
          pluckSynth.volume.value = -16;
          pluckSynth.triggerAttackRelease('E4', 0.12, now + 0.02);
          break;
        }
        case 'drawerClose': {
          if (!throttle('drawer', 160)) return;
          noiseFilter.frequency.setValueAtTime(1100, now);
          noiseFilter.frequency.exponentialRampToValueAtTime(420, now + 0.12);
          noiseSynth.triggerAttackRelease(0.12, now);
          break;
        }
        case 'speed': {
          if (!throttle('speed', 140)) return;
          const s = opts.speed ?? 1;
          pluckSynth.volume.value = -15;
          if (s === 0) {
            pluckSynth.triggerAttackRelease('C4', 0.18, now);
          } else if (s === 2) {
            pluckSynth.triggerAttackRelease('G4', 0.14, now);
            pluckSynth.triggerAttackRelease('D5', 0.18, now + 0.09);
          } else {
            pluckSynth.triggerAttackRelease('E4', 0.16, now);
          }
          break;
        }
        case 'action': {
          if (!throttle('action', 160)) return;
          pluckSynth.volume.value = -13;
          pluckSynth.triggerAttackRelease('C5', 0.16, now);
          pluckSynth.triggerAttackRelease('G5', 0.24, now + 0.08);
          break;
        }
        case 'rest': {
          if (!throttle('action', 250)) return;
          polySynth.triggerAttackRelease(['C4', 'E4', 'G4', 'B4'], 0.75, now);
          break;
        }
        case 'turbo': {
          if (!throttle('action', 200)) return;
          noiseFilter.frequency.setValueAtTime(450, now);
          noiseFilter.frequency.exponentialRampToValueAtTime(1400, now + 0.2);
          noiseSynth.triggerAttackRelease(0.18, now);
          pluckSynth.volume.value = -14;
          pluckSynth.triggerAttackRelease('D5', 0.15, now + 0.06);
          break;
        }
        case 'craftStart': {
          if (!throttle('action', 250)) return;
          polySynth.triggerAttackRelease(['D4', 'A4', 'E5'], 0.55, now);
          break;
        }
        case 'banBots': {
          if (!throttle('action', 200)) return;
          bassSynth.triggerAttackRelease('G3', 0.2, now);
          pluckSynth.volume.value = -14;
          pluckSynth.triggerAttackRelease('D5', 0.22, now + 0.07);
          break;
        }
        case 'reject': {
          if (!throttle('action', 180)) return;
          bassSynth.triggerAttackRelease('C3', 0.16, now);
          break;
        }
        case 'reset': {
          polySynth.triggerAttackRelease(['G4', 'D5'], 0.45, now);
          break;
        }

        /* --- MASCOT ANIMATIONS (soft liquid) --- */
        case 'poke': {
          if (!throttle('poke', 140)) return;
          const strength = Math.max(0.25, Math.min(1, opts.strength ?? 0.65));
          const notes = ['C3', 'D3', 'E3', 'G3'];
          jellySynth.volume.value = -17 + strength * 4;
          jellySynth.triggerAttackRelease(rndNote(notes), 0.18, now);
          break;
        }
        case 'dragSplash': {
          if (!throttle('splash', 280)) return;
          noiseFilter.frequency.setValueAtTime(600, now);
          noiseFilter.frequency.exponentialRampToValueAtTime(1350, now + 0.16);
          noiseSynth.triggerAttackRelease(0.16, now);
          jellySynth.volume.value = -14;
          jellySynth.triggerAttackRelease('G3', 0.15, now + 0.03);
          break;
        }
        case 'mascotHappy': {
          if (!throttle('emo', 550)) return;
          pluckSynth.volume.value = -15;
          pluckSynth.triggerAttackRelease('E5', 0.16, now);
          pluckSynth.triggerAttackRelease('B5', 0.22, now + 0.09);
          break;
        }
        case 'mascotRoast': {
          if (!throttle('emo', 600)) return;
          bassSynth.triggerAttackRelease('E2', 0.22, now);
          break;
        }
        case 'mascotSad': {
          if (!throttle('emo', 700)) return;
          pluckSynth.volume.value = -15;
          pluckSynth.triggerAttackRelease('E4', 0.22, now);
          pluckSynth.triggerAttackRelease('C4', 0.34, now + 0.15);
          break;
        }

        /* --- KEY SIMULATION MILESTONES (no constant tick/sale spam) --- */
        case 'dropLaunch': {
          polySynth.triggerAttackRelease(['C4', 'G4', 'D5', 'E5'], 0.75, now);
          break;
        }
        case 'soldOut': {
          const arp = ['C5', 'E5', 'G5', 'B5'];
          pluckSynth.volume.value = -12;
          arp.forEach((n, i) => {
            pluckSynth.triggerAttackRelease(n, 0.28, now + i * 0.09);
          });
          break;
        }
        case 'fail': {
          polySynth.triggerAttackRelease(['E3', 'G3', 'B3'], 0.6, now);
          break;
        }
        case 'botAttack': {
          if (!throttle('alert', 1200)) return;
          bassSynth.triggerAttackRelease('F3', 0.22, now);
          bassSynth.triggerAttackRelease('F3', 0.22, now + 0.26);
          break;
        }
        case 'achievement': {
          const notes = ['G5', 'B5', 'D6'];
          pluckSynth.volume.value = -12;
          notes.forEach((n, i) => {
            pluckSynth.triggerAttackRelease(n, 0.32, now + i * 0.09);
          });
          break;
        }
        case 'stageUp': {
          polySynth.triggerAttackRelease(['D4', 'F#4', 'A4', 'E5'], 0.85, now);
          break;
        }
        case 'event': {
          polySynth.triggerAttackRelease(['A3', 'E4', 'B4'], 0.7, now);
          break;
        }
        case 'win': {
          const chords = [
            ['C4', 'E4', 'G4', 'B4'],
            ['D4', 'F#4', 'A4', 'C#5'],
            ['E4', 'G#4', 'B4', 'D#5']
          ];
          chords.forEach((ch, i) => {
            polySynth.triggerAttackRelease(ch, 0.85, now + i * 0.28);
          });
          break;
        }
        case 'gameOver': {
          bassSynth.triggerAttackRelease('D2', 0.65, now);
          polySynth.triggerAttackRelease(['D3', 'F3', 'Ab3'], 1.1, now + 0.15);
          break;
        }
      }
    }
  };

  window.SOUND_API = API;
})();
