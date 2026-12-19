/* ==========================================================================
   .solutions // 3D SOFT-BODY LIQUID MASCOT (EMOTIONS + ENVIRONMENT + PHYSICS)
   ========================================================================== */

(() => {
  const canvas = document.getElementById('mascot-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const playSfx = (name, opts) => {
    if (window.SOUND_API && window.SOUND_API.play) window.SOUND_API.play(name, opts);
  };
  const shadowEl = document.querySelector('.floor-shadow');
  const arenaEl = document.querySelector('.mascot-arena');
  const tabWinTea = document.getElementById('tab-window-tea');
  const tabWinContact = document.getElementById('tab-window-contact');
  const drawerPanelEl = document.getElementById('drawer-panel');
  const modalEls = [
    'setup-modal',
    'ob-ask-modal',
    'ob-brief-modal',
    'passport-modal',
    'download-modal',
    'event-modal'
  ].map((id) => document.getElementById(id));
  const isMascotObscured = () => {
    if (tabWinTea && !tabWinTea.classList.contains('hidden') && !tabWinTea.classList.contains('is-leaving')) return true;
    if (tabWinContact && !tabWinContact.classList.contains('hidden') && !tabWinContact.classList.contains('is-leaving')) return true;
    if (window.innerWidth <= 980 && drawerPanelEl && !drawerPanelEl.classList.contains('hidden')) return true;
    for (let i = 0; i < modalEls.length; i++) {
      if (modalEls[i] && !modalEls[i].classList.contains('hidden')) return true;
    }
    return false;
  };

  // Logical coordinate space is 210x238; supersample for crisp vector-like edges (tuned for mobile GPU)
  const W = 210;
  const H = 238;
  const isCoarsePointer = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  const dpr = isCoarsePointer
    ? Math.min(window.devicePixelRatio || 1, 1.5)
    : Math.min(Math.max(window.devicePixelRatio || 1, 3), 5);
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = isCoarsePointer ? 'medium' : 'high';

  const BASE_PTS = [
    { x: 105, y: 25 },  // 0: Crown top
    { x: 127, y: 29 },  // 1: Crown right
    { x: 146, y: 42 },  // 2: Temple right
    { x: 158, y: 62 },  // 3: Upper cheek right
    { x: 161, y: 85 },  // 4: Lower cheek right
    { x: 153, y: 107 }, // 5: Soft waist right
    { x: 162, y: 130 }, // 6: Upper belly right
    { x: 168, y: 155 }, // 7: Plump belly right
    { x: 163, y: 183 }, // 8: Lower curve right
    { x: 153, y: 208 }, // 9: Right foot outer
    { x: 136, y: 220 }, // 10: Right foot bottom
    { x: 119, y: 211 }, // 11: Inner arch right
    { x: 105, y: 199 }, // 12: Center arch
    { x:  91, y: 211 }, // 13: Inner arch left
    { x:  74, y: 220 }, // 14: Left foot bottom
    { x:  57, y: 208 }, // 15: Left foot outer
    { x:  47, y: 183 }, // 16: Lower curve left
    { x:  42, y: 155 }, // 17: Plump belly left
    { x:  48, y: 130 }, // 18: Upper belly left
    { x:  57, y: 107 }, // 19: Soft waist left
    { x:  49, y:  85 }, // 20: Lower cheek left
    { x:  52, y:  62 }, // 21: Upper cheek left
    { x:  64, y:  42 }, // 22: Temple left
    { x:  83, y:  29 }  // 23: Crown left
  ];
  const N = BASE_PTS.length;

  const nodes = BASE_PTS.map((p) => ({
    bx: p.x, by: p.y, dx: 0, dy: 0, vx: 0, vy: 0
  }));

  const body = {
    x: 0, y: 0, vx: 0, vy: 0,
    sx: 1, sy: 1, vsx: 0, vsy: 0,
    tilt: 0, vtilt: 0,
    targetSy: 1, targetSx: 1, targetY: 0,
    flash: 0
  };

  const droplets = [];
  const envParticles = [];
  let detSeq = 1;
  function det(salt = 0) {
    detSeq += 1;
    return ((detSeq * 0.61803398875 + salt * 0.38196601125) % 1);
  }

  const mascotState = {
    mood: 'idle', // idle | craft | drop | alert | burnout | gameover
    meta: { burnout: 10, hype: 40, loyalty: 65, speed: 1, cash: 1500000 },
    emotion: 'neutral',        // target emotion
    displayEmotion: 'neutral', // rendered emotion (fades out smoothly via emotionBlend)
    emotionUntil: 0,
    emotionBlend: 0,
    lastAutoEmotionAt: performance.now(),
    nextAutoDelay: 13000 + det() * 6000,
    lastInteractionAt: performance.now(),
    lastWaveAt: 0,
    lastDragAt: 0,
    pokeHistory: [],
    onComment: null,

    targetLookX: 0,
    targetLookY: 0,
    lookX: 0,
    lookY: 0,
    overrideLook: null,

    blinkTimer: 0,
    nextBlink: 3.6,
    speechPulse: 0,

    // Cached head/eye world coordinates for accurate particle spawning
    eyeL: { x: 80, y: 76 },
    eyeR: { x: 130, y: 76 },
    headTop: { x: 105, y: 25 },

    pointer: {
      inside: false,
      down: false,
      x: 110, y: 120,
      prevX: 110, prevY: 120,
      downX: 110, downY: 120,
      dragDist: 0
    }
  };

  let envSpawnTimer = 0;

  const face = {
    eyeHL: 1, eyeHR: 1,
    eyeWL: 1, eyeWR: 1,
    arcL: 0, arcR: 0,
    browAlphaL: 0, browAlphaR: 0,
    browTiltL: 0, browTiltR: 0,
    browArchL: 0, browArchR: 0,
    mouthAlpha: 0,
    mouthCurve: 0,
    mouthW: 5.5,
    mouthShiftX: 0,
    tongueAlpha: 0,
    zigAlpha: 0
  };

  function getEmotionTarget(emo) {
    switch (emo) {
      case 'happy':
        return { eyeHL: 0.25, eyeHR: 0.25, eyeWL: 1, eyeWR: 1, arcL: 1, arcR: 1, browAlphaL: 0, browAlphaR: 0, browTiltL: 0, browTiltR: 0, browArchL: 0, browArchR: 0, mouthAlpha: 1, mouthCurve: 6.5, mouthW: 7.5, mouthShiftX: 0, tongueAlpha: 0, zigAlpha: 0 };
      case 'sad':
        return { eyeHL: 0.68, eyeHR: 0.68, eyeWL: 1, eyeWR: 1, arcL: 0, arcR: 0, browAlphaL: 1, browAlphaR: 1, browTiltL: -3.5, browTiltR: 3.5, browArchL: 0, browArchR: 0, mouthAlpha: 1, mouthCurve: -5.2, mouthW: 6.8, mouthShiftX: 0, tongueAlpha: 0, zigAlpha: 0 };
      case 'angry':
        return { eyeHL: 0.74, eyeHR: 0.74, eyeWL: 1, eyeWR: 1, arcL: 0, arcR: 0, browAlphaL: 1, browAlphaR: 1, browTiltL: 4, browTiltR: -4, browArchL: 0, browArchR: 0, mouthAlpha: 1, mouthCurve: -2, mouthW: 8, mouthShiftX: 0, tongueAlpha: 0, zigAlpha: 1 };
      case 'bored':
        return { eyeHL: 0.78, eyeHR: 0.78, eyeWL: 1, eyeWR: 1, arcL: 0, arcR: 0, browAlphaL: 0, browAlphaR: 0, browTiltL: 0, browTiltR: 0, browArchL: 0, browArchR: 0, mouthAlpha: 0.85, mouthCurve: 1.2, mouthW: 4.5, mouthShiftX: 2.0, tongueAlpha: 0, zigAlpha: 0 };
      case 'thinking':
        return { eyeHL: 0.94, eyeHR: 1.02, eyeWL: 1, eyeWR: 1, arcL: 0, arcR: 0, browAlphaL: 0, browAlphaR: 1, browTiltL: 0, browTiltR: -1, browArchL: 0, browArchR: 4, mouthAlpha: 0.95, mouthCurve: -1.8, mouthW: 5.5, mouthShiftX: 1.5, tongueAlpha: 0, zigAlpha: 0 };
      case 'roast':
        return { eyeHL: 0.5, eyeHR: 0.68, eyeWL: 1, eyeWR: 1, arcL: 0, arcR: 0, browAlphaL: 1, browAlphaR: 1, browTiltL: -1, browTiltR: 0, browArchL: 0, browArchR: 4, mouthAlpha: 1, mouthCurve: 3.2, mouthW: 7, mouthShiftX: 2, tongueAlpha: 0, zigAlpha: 0 };
      case 'goofy':
        return { eyeHL: 1, eyeHR: 0.25, eyeWL: 1.12, eyeWR: 1, arcL: 0, arcR: 1, browAlphaL: 0, browAlphaR: 0, browTiltL: 0, browTiltR: 0, browArchL: 0, browArchR: 0, mouthAlpha: 1, mouthCurve: 6, mouthW: 7, mouthShiftX: 0, tongueAlpha: 1, zigAlpha: 0 };
      default:
        return { eyeHL: 1, eyeHR: 1, eyeWL: 1, eyeWR: 1, arcL: 0, arcR: 0, browAlphaL: 0, browAlphaR: 0, browTiltL: 0, browTiltR: 0, browArchL: 0, browArchR: 0, mouthAlpha: 0, mouthCurve: 0, mouthW: 5.5, mouthShiftX: 0, tongueAlpha: 0, zigAlpha: 0 };
    }
  }

  function setEmotion(emo, durationMs = 3200) {
    if (mascotState.mood === 'gameover' && emo !== 'sad') return;
    const changed = mascotState.emotion !== emo;
    mascotState.emotion = emo;
    if (emo !== 'neutral') {
      mascotState.displayEmotion = emo;
      mascotState.emotionUntil = durationMs === Infinity ? Infinity : performance.now() + durationMs;
      if (changed) envSpawnTimer = 0.55; // spawn first env particle quickly
    } else {
      mascotState.emotionUntil = 0;
    }
    if (arenaEl) {
      arenaEl.setAttribute('data-emotion', emo);
    }
  }

  function spawnDroplets(count, originX = 110, originY = 95, speedScale = 1) {
    for (let i = 0; i < count; i++) {
      if (droplets.length > 14) droplets.shift();
      const angle = -Math.PI / 2 + (det(i) - 0.5) * 2.2;
      const spd = (35 + det(i + 1) * 65) * speedScale;
      droplets.push({
        x: originX + (det(i + 2) - 0.5) * 20,
        y: originY + (det(i + 3) - 0.5) * 14,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 15,
        r: 2.0 + det(i + 4) * 3.0,
        life: 0,
        maxLife: 0.7 + det(i + 5) * 0.55
      });
    }
  }

  function spawnEnvParticle(kind, x, y, vx = 0, vy = -24, size = 4, text = '') {
    if (envParticles.length > 16) envParticles.shift();
    envParticles.push({
      kind, x, y, vx, vy, size, text,
      life: 0,
      maxLife: kind === 'tear' ? 1.05 : (kind === 'z' ? 1.75 : 1.3)
    });
  }

  let lastPokeAt = 0;
  function applyPoke(px, py, strength = 0.65, vxAdd = 0, vyAdd = 0) {
    const now = performance.now();
    const dtPoke = now - lastPokeAt;
    lastPokeAt = now;
    // Attenuate rapid spam clicks so jelly stays silky smooth instead of stacking infinite energy
    const spamScale = dtPoke < 180 ? Math.max(0.28, dtPoke / 180) : 1;
    const s = strength * spamScale;

    const cx = 105 + body.x;
    const cy = 125 + body.y;
    const dirX = cx - px;
    const dirY = cy - py;
    const dist = Math.hypot(dirX, dirY) || 1;

    body.vx = Math.max(-95, Math.min(95, body.vx + (dirX / dist) * 24 * s + vxAdd * 0.12));
    body.vy = Math.max(-95, Math.min(95, body.vy + (dirY / dist) * 18 * s + vyAdd * 0.12));
    body.vtilt = Math.max(-0.45, Math.min(0.45, body.vtilt + ((px - cx) / 85) * 0.42 * s));

    const verticalHit = Math.abs(dirY) > Math.abs(dirX);
    if (verticalHit) {
      body.vsy = Math.max(-1.8, Math.min(1.8, body.vsy - 0.65 * s));
      body.vsx = Math.max(-1.8, Math.min(1.8, body.vsx + 0.6 * s));
    }

    if (typeof window.MASCOT_SHAKE_SNOW === 'function') {
      const rapidBoost = dtPoke < 260 ? 0.16 : 0.06;
      window.MASCOT_SHAKE_SNOW(rapidBoost * s);
    } else {
      body.vsx = Math.max(-1.8, Math.min(1.8, body.vsx - 0.55 * s));
      body.vsy = Math.max(-1.8, Math.min(1.8, body.vsy + 0.48 * s));
    }

    for (let i = 0; i < N; i++) {
      const n = nodes[i];
      const nx = n.bx + n.dx + body.x;
      const ny = n.by + n.dy + body.y;
      const ndx = nx - px;
      const ndy = ny - py;
      const d = Math.hypot(ndx, ndy) || 1;
      const falloff = Math.exp(-(d * d) / (2 * 38 * 38));
      const push = 55 * s * falloff;
      n.vx = Math.max(-140, Math.min(140, n.vx + (ndx / d) * push + vxAdd * falloff * 0.18));
      n.vy = Math.max(-140, Math.min(140, n.vy + (ndy / d) * push + vyAdd * falloff * 0.18));
    }
  }

  function applyWave(mode = 'bounce', strength = 0.65) {
    mascotState.lastWaveAt = performance.now();
    if (mode === 'bounce') {
      body.vy -= 72 * strength;
      body.vsy += 1.05 * strength;
      body.vsx -= 0.85 * strength;
      for (let i = 0; i < N; i++) {
        const ang = (i / N) * Math.PI * 2;
        nodes[i].vy -= Math.cos(ang) * 32 * strength;
        nodes[i].vx += Math.sin(ang * 2) * 18 * strength;
      }
    } else if (mode === 'shock') {
      body.vsy -= 1.05 * strength;
      body.vsx += 1.05 * strength;
      body.vtilt += (det() - 0.5) * 0.9 * strength;
      for (let i = 0; i < N; i++) {
        const ripple = (i % 2 === 0 ? 1 : -1) * 42 * strength;
        const dx = nodes[i].bx - 110;
        const dy = nodes[i].by - 125;
        const d = Math.hypot(dx, dy) || 1;
        nodes[i].vx += (dx / d) * ripple;
        nodes[i].vy += (dy / d) * ripple;
      }
    } else if (mode === 'swell') {
      body.vsx += 0.8 * strength;
      body.vsy += 0.8 * strength;
      for (let i = 0; i < N; i++) {
        const dx = nodes[i].bx - 110;
        const dy = nodes[i].by - 125;
        const d = Math.hypot(dx, dy) || 1;
        nodes[i].vx += (dx / d) * 38 * strength;
        nodes[i].vy += (dy / d) * 38 * strength;
      }
    }
  }

  window.MASCOT_API = {
    setMood(m, meta = {}) {
      const prevMood = mascotState.mood;
      mascotState.mood = m;
      mascotState.meta = { ...mascotState.meta, ...meta };

      if (m === 'gameover') {
        setEmotion('sad', Infinity);
      } else if (prevMood === 'gameover') {
        setEmotion('neutral', 0);
      } else if (m === 'alert') {
        if (mascotState.emotion !== 'angry') {
          setEmotion('angry', Infinity);
        }
      } else if (prevMood === 'alert' && mascotState.emotion === 'angry') {
        // РџР»Р°РІРЅРѕ РіР°СЃРёРј РіРЅРµРІ РїРѕСЃР»Рµ СЃРЅСЏС‚РёСЏ Р°Р»РµСЂС‚Р° вЂ” РЅРµ РјРіРЅРѕРІРµРЅРЅРѕ
        mascotState.emotionUntil = performance.now() + 800;
        mascotState.emotion = 'neutral'; // СЂР°Р·СЂРµС€Р°РµРј fade
      }
    },
    touch() {
      mascotState.lastInteractionAt = performance.now();
    },
    wasRecentDrag() {
      return performance.now() - mascotState.lastDragAt < 250;
    },
    setLookTarget(nx, ny, durationMs = 750) {
      mascotState.overrideLook = {
        x: Math.max(-1, Math.min(1, nx)) * 5.2,
        y: Math.max(-1, Math.min(1, ny)) * 3.8,
        until: performance.now() + durationMs
      };
    },
    onComment(cb) {
      mascotState.onComment = cb;
    },
    triggerJelly(px = 110, py = 95) {
      applyPoke(px, py, 0.68);
    },
    react(type, payload = {}) {
      const now = performance.now();

      switch (type) {
        case 'sale':
          // Background tick: do NOT reset lastInteractionAt
          applyWave('bounce', 0.35);
          body.flash = Math.max(body.flash, 0.3);
          if (payload.big) {
            setEmotion('happy', 2200);
            spawnDroplets(3, 110, 50, 0.7);
          }
          break;
        case 'dropLaunch':
          mascotState.lastInteractionAt = now;
          setEmotion('happy', 3200);
          applyWave('bounce', 0.95);
          body.flash = 0.75;
          spawnDroplets(7, 110, 55, 1.0);
          break;
        case 'achievement':
          mascotState.lastInteractionAt = now;
          setEmotion('happy', 3200);
          applyWave('swell', 0.85);
          body.flash = 0.85;
          spawnDroplets(6, 110, 42, 0.95);
          break;
        case 'botAttack':
          setEmotion('angry', Infinity);
          applyWave('shock', 0.9);
          spawnEnvParticle('spark', mascotState.headTop.x - 42, mascotState.headTop.y + 18, -16, -22, 5, '!');
          spawnEnvParticle('spark', mascotState.headTop.x + 42, mascotState.headTop.y + 18, 16, -22, 5, '!');
          break;
        case 'banBots':
          mascotState.lastInteractionAt = now;
          setEmotion('roast', 2800);
          applyWave('bounce', 0.8);
          body.flash = 0.55;
          spawnDroplets(4, 110, 60, 0.8);
          break;
        case 'overpriceFail':
        case 'badMove':
          mascotState.lastInteractionAt = now;
          setEmotion('roast', 3400);
          applyWave('shock', 0.55);
          break;
        case 'unsold':
        case 'sad':
          setEmotion('sad', 3600);
          spawnEnvParticle('tear', mascotState.eyeL.x, mascotState.eyeL.y + 10, -2, 26, 3.0);
          break;
        case 'thinking':
          mascotState.lastInteractionAt = now;
          if (mascotState.emotion === 'neutral' || mascotState.emotion === 'bored') {
            setEmotion('thinking', 2500);
            if (!mascotState.overrideLook || now > mascotState.overrideLook.until) {
              mascotState.overrideLook = { x: 4.0, y: -3.5, until: now + 1800 };
            }
          }
          break;
        case 'goofy':
          mascotState.lastInteractionAt = now;
          setEmotion('goofy', 2800);
          applyWave('bounce', 0.6);
          playSfx('mascotHappy');
          break;
        case 'speech':
          mascotState.speechPulse = 0.75;
          // Avoid double-wave if a stronger reaction wave just fired
          if (now - mascotState.lastWaveAt > 250) {
            applyWave('swell', 0.2);
          }
          break;
        case 'poke':
          mascotState.lastInteractionAt = now;
          applyPoke(payload.x ?? 110, payload.y ?? 100, payload.strength ?? 0.65);
          playSfx('poke', { strength: payload.strength ?? 0.65 });
          break;
      }
    }
  };

  document.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height * 0.36;
    const dx = Math.max(-1, Math.min(1, (e.clientX - cx) / 380));
    const dy = Math.max(-1, Math.min(1, (e.clientY - cy) / 380));
    mascotState.targetLookX = dx * 4.2;
    mascotState.targetLookY = dy * 2.8;
  });

  function toCanvasCoords(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * W,
      y: ((e.clientY - rect.top) / rect.height) * H
    };
  }

  canvas.addEventListener('pointerdown', (e) => {
    const now = performance.now();
    const p = toCanvasCoords(e);
    mascotState.pointer.down = true;
    mascotState.pointer.inside = true;
    mascotState.pointer.x = p.x;
    mascotState.pointer.y = p.y;
    mascotState.pointer.prevX = p.x;
    mascotState.pointer.prevY = p.y;
    mascotState.pointer.downX = p.x;
    mascotState.pointer.downY = p.y;
    mascotState.pointer.dragDist = 0;
    mascotState.lastInteractionAt = now;
    // Р—Р°С…РІР°С‚РёС‚СЊ СѓРєР°Р·Р°С‚РµР»СЊ вЂ” drag СЂР°Р±РѕС‚Р°РµС‚ РґР°Р¶Рµ Р·Р° РїСЂРµРґРµР»Р°РјРё canvas
    try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    applyPoke(p.x, p.y, 0.62);
    playSfx('poke', { strength: 0.62 });
  });

  canvas.addEventListener('pointermove', (e) => {
    const p = toCanvasCoords(e);
    const vx = p.x - mascotState.pointer.prevX;
    const vy = p.y - mascotState.pointer.prevY;
    mascotState.pointer.inside = true;
    mascotState.pointer.x = p.x;
    mascotState.pointer.y = p.y;

    if (mascotState.pointer.down) {
      mascotState.pointer.dragDist += Math.hypot(vx, vy);
      body.vx += vx * 1.25;
      body.vy += vy * 1.25;
      body.vtilt += vx * 0.01;
      const dragSpeed = Math.hypot(vx, vy);
      if (dragSpeed > 7 && typeof window.MASCOT_SHAKE_SNOW === 'function') {
        window.MASCOT_SHAKE_SNOW(Math.min(0.28, (dragSpeed - 7) * 0.014));
      }
      for (let i = 0; i < N; i++) {
        const nx = nodes[i].bx + nodes[i].dx + body.x;
        const ny = nodes[i].by + nodes[i].dy + body.y;
        const d = Math.hypot(nx - p.x, ny - p.y);
        const w = Math.exp(-(d * d) / (2 * 44 * 44));
        nodes[i].vx += vx * 3.2 * w;
        nodes[i].vy += vy * 3.2 * w;
      }
    } else {
      const speed = Math.hypot(vx, vy);
      if (speed > 12) {
        for (let i = 0; i < N; i++) {
          const nx = nodes[i].bx + nodes[i].dx + body.x;
          const ny = nodes[i].by + nodes[i].dy + body.y;
          const d = Math.hypot(nx - p.x, ny - p.y);
          if (d < 34) {
            const w = (1 - d / 34) * Math.min(0.45, speed / 32);
            nodes[i].vx += vx * 1.1 * w;
            nodes[i].vy += vy * 1.1 * w;
          }
        }
      }
    }

    mascotState.pointer.prevX = p.x;
    mascotState.pointer.prevY = p.y;
  });

  canvas.addEventListener('pointerup', (e) => {
    if (!mascotState.pointer.down) return;
    const now = performance.now();
    const isDrag = mascotState.pointer.dragDist > 10;
    mascotState.pointer.down = false;
    if (e && e.pointerType === 'touch') mascotState.pointer.inside = false;

    if (isDrag) {
      mascotState.lastDragAt = now;
      if (mascotState.pointer.dragDist > 26) {
        spawnDroplets(3, mascotState.pointer.x, mascotState.pointer.y, 0.7);
        playSfx('dragSplash');
      }
      if (mascotState.pointer.dragDist > 52 && mascotState.emotion === 'neutral') {
        setEmotion('goofy', 2200);
        playSfx('mascotHappy');
      }
      return;
    }

    // Genuine click (not a drag) -> smooth, non-cycling annoyance progression
    if (mascotState.emotion === 'angry' || mascotState.emotion === 'roast') {
      mascotState.emotionUntil = Math.max(mascotState.emotionUntil, now + 2400);
      if (mascotState.emotion === 'roast') {
        mascotState.pokeHistory = mascotState.pokeHistory.filter((ts) => now - ts < 3200);
        mascotState.pokeHistory.push(now);
        if (mascotState.pokeHistory.length >= 8) {
          setEmotion('angry', 3200);
          applyWave('shock', 0.55);
          playSfx('mascotRoast');
          if (mascotState.onComment) mascotState.onComment('angry_poke');
          mascotState.pokeHistory = [];
          mascotState.pokeCooldownUntil = now + 6500;
        }
      }
      return;
    }

    if (mascotState.pokeCooldownUntil && now < mascotState.pokeCooldownUntil) {
      return;
    }

    mascotState.pokeHistory = mascotState.pokeHistory.filter((ts) => now - ts < 3200);
    mascotState.pokeHistory.push(now);

    if (mascotState.pokeHistory.length >= 4) {
      setEmotion('roast', 2800);
      playSfx('mascotRoast');
      if (mascotState.onComment) mascotState.onComment('roast_poke');
    } else if (mascotState.emotion === 'bored') {
      setEmotion('goofy', 2200);
      playSfx('mascotHappy');
    }
  });

  canvas.addEventListener('pointerleave', () => {
    mascotState.pointer.inside = false;
  });

  canvas.addEventListener('pointercancel', () => {
    mascotState.pointer.down = false;
    mascotState.pointer.inside = false;
  });

  function traceSmoothClosed(pts) {
    const n = pts.length;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n];
      const p1 = pts[i];
      const p2 = pts[(i + 1) % n];
      const p3 = pts[(i + 2) % n];
      if (i === 0) ctx.moveTo(p1.x, p1.y);
      ctx.bezierCurveTo(
        p1.x + (p2.x - p0.x) / 6,
        p1.y + (p2.y - p0.y) / 6,
        p2.x - (p3.x - p1.x) / 6,
        p2.y - (p3.y - p1.y) / 6,
        p2.x,
        p2.y
      );
    }
    ctx.closePath();
  }

  let lastTime = performance.now();
  let t = 0;

  function stepAutonomousBehavior(now, dt) {
    // Expire timed emotion back to neutral
    if (mascotState.emotion !== 'neutral' && mascotState.mood !== 'gameover') {
      if (now > mascotState.emotionUntil) {
        mascotState.emotion = 'neutral';
        if (arenaEl) arenaEl.setAttribute('data-emotion', 'neutral');
      }
    }

    // Smooth liquid morph for all facial features (zero snapping between emotions!)
    const tgt = getEmotionTarget(mascotState.emotion);
    const morphRate = 1 - Math.exp(-8.5 * dt);
    Object.keys(tgt).forEach((k) => {
      face[k] += (tgt[k] - face[k]) * morphRate;
    });

    const targetBlend = mascotState.emotion === 'neutral' ? 0 : 1;
    mascotState.emotionBlend += (targetBlend - mascotState.emotionBlend) * morphRate;
    if (mascotState.emotion === 'neutral' && mascotState.emotionBlend < 0.02) {
      mascotState.emotionBlend = 0;
      mascotState.displayEmotion = 'neutral';
    } else if (mascotState.emotion !== 'neutral') {
      mascotState.displayEmotion = mascotState.emotion;
    }

    // Autonomous idle moments only when user hasn't interacted recently (> 8s)
    const idleTime = now - mascotState.lastInteractionAt;
    if (
      mascotState.emotion === 'neutral' &&
      mascotState.mood !== 'gameover' &&
      mascotState.mood !== 'alert' &&
      idleTime > 8000 &&
      now - mascotState.lastAutoEmotionAt > mascotState.nextAutoDelay
    ) {
      mascotState.lastAutoEmotionAt = now;
      mascotState.nextAutoDelay = 13000 + det() * 9000;

      const { burnout, loyalty, cash, speed } = mascotState.meta;

      if (burnout >= 70 || loyalty <= 30 || cash < 0) {
        setEmotion('sad', 3400);
        if (mascotState.onComment && detSeq % 2 === 0) mascotState.onComment('sad_auto');
      } else if (speed === 0 || (mascotState.mood === 'idle' && idleTime > 12000)) {
        setEmotion('bored', 3600);
        if (mascotState.onComment && detSeq % 2 === 0) mascotState.onComment('bored_auto');
      } else if (mascotState.mood === 'craft') {
        setEmotion('thinking', 3000);
      } else {
        const phase = detSeq % 3;
        if (phase === 0) {
          setEmotion('goofy', 2600);
          applyWave('bounce', 0.42);
          if (mascotState.onComment && detSeq % 6 === 0) mascotState.onComment('goofy_auto');
        } else if (phase === 1) {
          setEmotion('thinking', 3000);
          mascotState.overrideLook = { x: 4.0, y: -3.5, until: now + 2200 };
        } else {
          setEmotion('bored', 3000);
        }
      }
    }

    // Spawn environment particles relative to actual head & eye positions
    envSpawnTimer += dt;
    const emo = mascotState.emotion;
    const hx = mascotState.headTop.x;
    const hy = mascotState.headTop.y;

    if (emo === 'thinking' && envSpawnTimer > 0.62) {
      envSpawnTimer = 0;
      spawnEnvParticle('thought', hx + 36 + det() * 10, hy + 10, 6, -18, 3.5 + det(1) * 2.5);
    } else if (emo === 'angry' && envSpawnTimer > 0.55) {
      envSpawnTimer = 0;
      const side = detSeq % 2 === 0 ? -1 : 1;
      spawnEnvParticle(detSeq % 3 === 0 ? 'spark' : 'bolt', hx + side * 44, hy + 16, side * 14, -22, 4.5, '!');
    } else if (emo === 'sad' && envSpawnTimer > 0.85) {
      envSpawnTimer = 0;
      const eye = detSeq % 2 === 0 ? mascotState.eyeL : mascotState.eyeR;
      spawnEnvParticle('tear', eye.x, eye.y + 10, (eye.x - hx) * 0.08, 32, 3.0);
    } else if (emo === 'bored' && envSpawnTimer > 1.05) {
      envSpawnTimer = 0;
      spawnEnvParticle('bubble', hx + 22 + Math.sin(t * 1.15) * 6, hy + 56, 5 + Math.sin(t) * 4, -22, 4.5 + det() * 2.5);
    } else if (emo === 'goofy' && envSpawnTimer > 0.68) {
      envSpawnTimer = 0;
      spawnEnvParticle('star', hx + (det() - 0.5) * 76, hy + 8, (det(1) - 0.5) * 18, -22, 5.5);
    } else if (emo === 'happy' && envSpawnTimer > 0.58) {
      envSpawnTimer = 0;
      spawnEnvParticle('star', hx + (det() - 0.5) * 86, hy + 10, (det(1) - 0.5) * 20, -26, 6.5);
    } else if (emo === 'roast' && envSpawnTimer > 0.8) {
      envSpawnTimer = 0;
      spawnEnvParticle('spark', hx + 40, hy + 12, 10, -18, 6, '?!');
    }
  }

  function stepPhysics(dt, now) {
    stepAutonomousBehavior(now, dt);

    const mood = mascotState.mood;
    const emo = mascotState.emotion;
    const isGameOver = mood === 'gameover';
    const isBurnout = mood === 'burnout';
    const isAlert = mood === 'alert' || emo === 'angry';
    const isHappy = emo === 'happy';
    const isDropMood = mood === 'drop';
    const isCraft = mood === 'craft';
    const isSad = emo === 'sad';
    const isBored = emo === 'bored';
    const isGoofy = emo === 'goofy';

    if (isGameOver) {
      body.targetSy = 0.96 + Math.sin(t * 1.4) * 0.012;
      body.targetSx = 1.03 - Math.sin(t * 1.4) * 0.01;
      body.targetY = 2 + Math.sin(t * 1.1) * 1.0;
    } else if (isBurnout || isSad) {
      body.targetSy = 0.97 + Math.sin(t * 1.8) * 0.015;
      body.targetSx = 1.02 - Math.sin(t * 1.8) * 0.012;
      body.targetY = 1.5 + Math.sin(t * 1.4) * 1.2;
    } else if (isBored) {
      // Creative daydreaming sway: gentle liquid pendulum & weight shift
      body.targetSy = 0.99 + Math.sin(t * 2.3) * 0.024;
      body.targetSx = 1.01 - Math.sin(t * 2.3) * 0.018;
      body.targetY = 1.5 + Math.sin(t * 1.15) * 1.6;
    } else if (isGoofy) {
      body.targetSy = 1.03 + Math.sin(t * 6.0) * 0.035;
      body.targetSx = 0.97 - Math.sin(t * 6.0) * 0.025;
      body.targetY = Math.sin(t * 3.0) * 2.5;
    } else if (isHappy) {
      body.targetSy = 1.04 + Math.sin(t * 4.5) * 0.03;
      body.targetSx = 0.97 - Math.sin(t * 4.5) * 0.022;
      body.targetY = -Math.abs(Math.sin(t * 2.3)) * 4;
    } else if (isDropMood) {
      // Confident, slightly perky breathing (no perpetual bounce!)
      body.targetSy = 1.02 + Math.sin(t * 2.6) * 0.02;
      body.targetSx = 0.985 - Math.sin(t * 2.6) * 0.015;
      body.targetY = Math.sin(t * 2.2) * 1.4;
    } else if (isCraft) {
      // Focused work rhythm вЂ” slight forward lean bob, like nodding while concentrating
      body.targetSy = 0.985 + Math.sin(t * 3.8) * 0.022;
      body.targetSx = 1.012 - Math.sin(t * 3.8) * 0.016;
      body.targetY = 1.5 + Math.sin(t * 2.8) * 2.2;
    } else if (isAlert) {
      // Urgent micro-tremor вЂ” fast vibration but stays upright
      body.targetSy = 0.98 + Math.sin(t * 11.0) * 0.018;
      body.targetSx = 1.02 - Math.sin(t * 11.0) * 0.015;
      body.targetY = Math.sin(t * 8.5) * 2.8;
    } else {
      body.targetSy = 1 + Math.sin(t * 2.0) * 0.016;
      body.targetSx = 1 - Math.sin(t * 2.0) * 0.013;
      body.targetY = Math.sin(t * 1.3) * 1.2;
    }

    const activeLookX = (mascotState.overrideLook && now < mascotState.overrideLook.until)
      ? mascotState.overrideLook.x
      : (emo === 'bored' ? Math.sin(t * 0.95) * 3.8 : (isCraft ? Math.sin(t * 1.4) * 1.8 : mascotState.targetLookX));
    const activeLookY = (mascotState.overrideLook && now < mascotState.overrideLook.until)
      ? mascotState.overrideLook.y
      : (emo === 'sad' ? 3.0 : (emo === 'bored' ? -1.8 + Math.cos(t * 1.35) * 1.4 : (isCraft ? 2.5 : mascotState.targetLookY)));

    const lookLerp = 1 - Math.exp(-7.5 * dt);
    mascotState.lookX += (activeLookX - mascotState.lookX) * lookLerp;
    mascotState.lookY += (activeLookY - mascotState.lookY) * lookLerp;

    const goofyLean = isGoofy ? Math.sin(t * 4.2) * 0.045 : 0;
    const boredLean = isBored ? Math.sin(t * 1.15) * 0.055 : 0;
    const craftLean = isCraft ? Math.sin(t * 2.2) * 0.022 : 0;
    const roastLean = emo === 'roast' ? -0.038 : (emo === 'thinking' ? 0.042 : 0);
    const leanTilt = (mascotState.lookX / 7.5) * 0.024 + goofyLean + boredLean + craftLean + roastLean;

    const bodyK = isBurnout || isGameOver ? 80 : 120;
    const bodyDamp = isBurnout || isGameOver ? 10.5 : 9.8;

    body.vx += (-bodyK * body.x - bodyDamp * body.vx) * dt;
    body.vy += (bodyK * (body.targetY - body.y) - bodyDamp * body.vy) * dt;
    body.x += body.vx * dt;
    body.y = Math.max(-14, body.y + body.vy * dt);

    const scaleK = 140;
    const scaleDamp = 8.8;
    body.vsx += (scaleK * (body.targetSx - body.sx) - scaleDamp * body.vsx) * dt;
    body.vsy += (scaleK * (body.targetSy - body.sy) - scaleDamp * body.vsy) * dt;
    body.sx += body.vsx * dt;
    body.sy += body.vsy * dt;

    const volErr = body.sx * body.sy - 1;
    body.sx -= volErr * 0.14;
    body.sy -= volErr * 0.14;

    body.vtilt += (120 * (leanTilt - body.tilt) - 8.5 * body.vtilt) * dt;
    body.tilt += body.vtilt * dt;

    body.flash = Math.max(0, body.flash - dt * 1.5);
    mascotState.speechPulse = Math.max(0, mascotState.speechPulse - dt * 2.5);

    const stiffness = isGameOver ? 75 : (isBurnout || isSad ? 95 : 150);
    const tension = 165;
    const damping = isGameOver ? 9.5 : 8.2;

    const waveSpeed = isAlert ? 5.8 : (isCraft ? 3.4 : (isHappy ? 3.0 : 1.7));
    const waveAmp = isGameOver ? 0.4 : (isAlert ? 2.0 : (isHappy ? 2.0 : (isCraft ? 1.8 : 1.4)));

    const axArr = new Float32Array(N);
    const ayArr = new Float32Array(N);

    for (let i = 0; i < N; i++) {
      const n = nodes[i];
      const prev = nodes[(i - 1 + N) % N];
      const next = nodes[(i + 1) % N];

      const phase = i * 0.52 + t * waveSpeed;
      const ambX = Math.sin(phase) * waveAmp + (mascotState.speechPulse * Math.sin(i * 0.9) * 1.8);
      const ambY = Math.cos(phase * 0.85 + 0.7) * waveAmp * 0.8;

      const footAnchor = (i >= 9 && i <= 15) ? 0.3 : 1.0;
      let fx = stiffness * (ambX * footAnchor - n.dx);
      let fy = stiffness * (ambY * footAnchor - n.dy);

      fx += tension * ((prev.dx + next.dx) * 0.5 - n.dx);
      fy += tension * ((prev.dy + next.dy) * 0.5 - n.dy);

      fx -= damping * n.vx;
      fy -= damping * n.vy;
      axArr[i] = fx;
      ayArr[i] = fy;
    }

    for (let i = 0; i < N; i++) {
      const n = nodes[i];
      n.vx += axArr[i] * dt;
      n.vy += ayArr[i] * dt;
      n.dx += n.vx * dt;
      n.dy += n.vy * dt;
      n.dx = Math.max(-22, Math.min(22, n.dx));
      n.dy = Math.max(-22, Math.min(22, n.dy));
    }

    for (let i = droplets.length - 1; i >= 0; i--) {
      const d = droplets[i];
      d.life += dt;
      if (d.life >= d.maxLife) {
        droplets.splice(i, 1);
        continue;
      }
      d.vx += (110 + body.x - d.x) * 1.4 * dt;
      d.vy += 175 * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
    }

    for (let i = envParticles.length - 1; i >= 0; i--) {
      const ep = envParticles[i];
      ep.life += dt;
      if (ep.life >= ep.maxLife) {
        envParticles.splice(i, 1);
        continue;
      }
      if (ep.kind === 'tear') ep.vy += 45 * dt;
      ep.x += ep.vx * dt;
      ep.y += ep.vy * dt;
    }
  }

  function renderFace(exL, exR, ey, eyeW, eyeH, blinkScale, isGameOver, isDrop) {
    const emo = mascotState.displayEmotion;
    const b = mascotState.emotionBlend;
    const isDarkTheme = document.documentElement.getAttribute('data-theme') !== 'light';

    [exL, exR].forEach((ex, idx) => {
      const eyLocal = ey + (idx === 0 ? -body.tilt * 15 : body.tilt * 15);
      if (idx === 0) mascotState.eyeL = { x: ex, y: eyLocal };
      else mascotState.eyeR = { x: ex, y: eyLocal };

      const sock = ctx.createRadialGradient(ex, eyLocal + 1, 4, ex, eyLocal + 1, 18);
      sock.addColorStop(0, 'rgba(0, 0, 0, 0.26)');
      sock.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = sock;
      ctx.beginPath();
      ctx.ellipse(ex, eyLocal + 2, 15, 17, 0, 0, Math.PI * 2);
      ctx.fill();

      if (isGameOver) {
        ctx.strokeStyle = '#181818';
        ctx.lineWidth = 3.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(ex, eyLocal + 2, 7.5, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
        return;
      }

      const arcBlend = idx === 0 ? face.arcL : face.arcR;
      const emoScale = idx === 0 ? face.eyeHL : face.eyeHR;
      const wScale = idx === 0 ? face.eyeWL : face.eyeWR;

      const hClamped = Math.max(3, eyeH * emoScale);
      const wClamped = eyeW * wScale;

      if (arcBlend < 0.96) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - arcBlend);
        const eGrad = ctx.createRadialGradient(ex - 4, eyLocal - hClamped * 0.25, 2, ex, eyLocal, 16);
        eGrad.addColorStop(0, '#464646');
        eGrad.addColorStop(0.45, '#121212');
        eGrad.addColorStop(1, '#000000');
        ctx.fillStyle = eGrad;
        ctx.beginPath();
        ctx.roundRect(ex - wClamped / 2, eyLocal - hClamped / 2, wClamped, hClamped, Math.min(9.5, hClamped / 2));
        ctx.fill();

        if (hClamped > 6) {
          ctx.save();
          ctx.translate(ex - 3.6, eyLocal - hClamped * 0.22);
          ctx.rotate(-0.3);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.86)';
          ctx.beginPath();
          ctx.ellipse(0, 0, isDrop ? 4.2 : 3.6, isDrop ? 2.3 : 2.0, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        ctx.restore();
      }

      if (arcBlend > 0.04) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, arcBlend);
        ctx.strokeStyle = '#0e0e0e';
        ctx.lineWidth = 3.8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(ex, eyLocal + 3.5, 8.0, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
        ctx.restore();
      }

      // Smoothly morphed liquid eyebrows
      const browA = idx === 0 ? face.browAlphaL : face.browAlphaR;
      if (browA > 0.03) {
        const tilt = idx === 0 ? face.browTiltL : face.browTiltR;
        const arch = idx === 0 ? face.browArchL : face.browArchR;
        ctx.save();
        ctx.globalAlpha = browA;
        ctx.strokeStyle = '#181818';
        ctx.lineWidth = 2.8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        const browY = eyLocal - hClamped / 2 - 5.5;
        ctx.moveTo(ex - 8, browY - tilt);
        ctx.quadraticCurveTo(ex, browY - arch, ex + 8, browY + tilt);
        ctx.stroke();
        ctx.restore();
      }
    });

    // Smoothly morphed liquid mouth
    if (face.mouthAlpha > 0.03 && !isGameOver) {
      const mx = (exL + exR) * 0.5 + face.mouthShiftX;
      const my = ey + 21 * body.sy;
      ctx.save();
      ctx.translate(mx, my);
      ctx.rotate(body.tilt * 0.7);
      ctx.translate(-mx, -my);
      ctx.globalAlpha = face.mouthAlpha;
      ctx.strokeStyle = '#181818';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';

      if (face.zigAlpha > 0.08) {
        ctx.save();
        ctx.globalAlpha = face.mouthAlpha * face.zigAlpha;
        ctx.beginPath();
        ctx.moveTo(mx - 8, my + 2);
        ctx.lineTo(mx - 3, my - 1);
        ctx.lineTo(mx + 3, my + 2);
        ctx.lineTo(mx + 8, my - 1);
        ctx.stroke();
        ctx.restore();
      }

      if (face.zigAlpha < 0.92) {
        ctx.save();
        ctx.globalAlpha = face.mouthAlpha * (1 - face.zigAlpha);
        ctx.beginPath();
        ctx.moveTo(mx - face.mouthW, my);
        ctx.quadraticCurveTo(mx, my + face.mouthCurve, mx + face.mouthW, my);
        ctx.stroke();
        ctx.restore();
      }

      if (face.tongueAlpha > 0.05) {
        ctx.save();
        ctx.globalAlpha = face.mouthAlpha * face.tongueAlpha;
        ctx.fillStyle = isDarkTheme ? '#3a3a3a' : '#4a4a4a';
        ctx.beginPath();
        ctx.ellipse(mx + 3, my + 4.5, 3.6, 4.5, 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }
  }

  function renderEnvParticles() {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    const fg = isLight ? '20, 20, 20' : '245, 245, 245';

    envParticles.forEach((ep) => {
      const p = ep.life / ep.maxLife;
      const alpha = Math.sin(p * Math.PI) * 0.85;
      ctx.save();
      ctx.globalAlpha = alpha;
      if (ep.kind === 'thought') {
        ctx.fillStyle = `rgba(${fg}, 0.22)`;
        ctx.strokeStyle = `rgba(${fg}, 0.65)`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(ep.x, ep.y, ep.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (ep.kind === 'bubble') {
        const r = ep.size * (0.75 + p * 0.45);
        ctx.fillStyle = `rgba(${fg}, 0.1)`;
        ctx.strokeStyle = `rgba(${fg}, 0.55)`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(ep.x + Math.sin(p * 6) * 2.5, ep.y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = `rgba(${fg}, 0.7)`;
        ctx.beginPath();
        ctx.arc(ep.x + Math.sin(p * 6) * 2.5 - r * 0.35, ep.y - r * 0.35, Math.max(0.8, r * 0.2), 0, Math.PI * 2);
        ctx.fill();
      } else if (ep.kind === 'tear') {
        ctx.fillStyle = 'rgba(200, 220, 240, 0.8)';
        ctx.beginPath();
        ctx.ellipse(ep.x, ep.y, ep.size * 0.75, ep.size * 1.25, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (ep.kind === 'star') {
        const s = ep.size;
        ctx.fillStyle = `rgba(${fg}, 0.9)`;
        ctx.beginPath();
        ctx.moveTo(ep.x, ep.y - s);
        ctx.quadraticCurveTo(ep.x, ep.y, ep.x + s, ep.y);
        ctx.quadraticCurveTo(ep.x, ep.y, ep.x, ep.y + s);
        ctx.quadraticCurveTo(ep.x, ep.y, ep.x - s, ep.y);
        ctx.quadraticCurveTo(ep.x, ep.y, ep.x, ep.y - s);
        ctx.fill();
      } else if (ep.kind === 'bolt') {
        const s = ep.size;
        ctx.strokeStyle = `rgba(${fg}, 0.9)`;
        ctx.lineWidth = 1.6;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(ep.x + s * 0.3, ep.y - s);
        ctx.lineTo(ep.x - s * 0.4, ep.y + s * 0.1);
        ctx.lineTo(ep.x + s * 0.2, ep.y + s * 0.1);
        ctx.lineTo(ep.x - s * 0.3, ep.y + s);
        ctx.stroke();
      } else {
        ctx.fillStyle = `rgba(${fg}, 0.9)`;
        ctx.font = `700 ${Math.round(ep.size + 5)}px Inter, sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText(ep.text, ep.x, ep.y);
      }
      ctx.restore();
    });
  }

  const snowCap = {
    level: 0.0,
    targetLevel: 0.02,
    chunks: [],
  };

  window.MASCOT_SNOW_HIT = () => {
    if (window.SNOW_ACCUMULATION_ENABLED === false) return;
    snowCap.targetLevel = Math.min(1, snowCap.targetLevel + 0.010);
  };

  window.MASCOT_SHAKE_SNOW = (amount = 0.12) => {
    if (snowCap.level < 0.05) return;
    const drop = Math.min(snowCap.level, amount);
    snowCap.targetLevel = Math.max(0, snowCap.targetLevel - drop);
    snowCap.level = Math.max(0, snowCap.level - drop * 0.65);

    const head = mascotState.headTop || { x: 105, y: 26 };
    const count = Math.min(14, Math.max(2, Math.round(drop * 42)));
    for (let i = 0; i < count; i++) {
      if (snowCap.chunks.length > 55) snowCap.chunks.shift();
      snowCap.chunks.push({
        x: head.x + (Math.random() - 0.5) * 44,
        y: head.y + (Math.random() - 0.5) * 10,
        vx: body.vx * 0.35 + (Math.random() - 0.5) * 95,
        vy: body.vy * 0.2 - 20 - Math.random() * 55,
        r: 0.7 + Math.random() * 1.1,
        alpha: 0.8 + Math.random() * 0.2,
        life: 0,
        maxLife: 0.75 + Math.random() * 0.5,
      });
    }
  };

  function updateAndDrawSnowChunks(dt) {
    for (let i = snowCap.chunks.length - 1; i >= 0; i--) {
      const c = snowCap.chunks[i];
      c.life += dt;
      if (c.life >= c.maxLife || c.y > H + 10) {
        snowCap.chunks.splice(i, 1);
        continue;
      }
      c.vx *= Math.pow(0.25, dt);
      c.vy += 240 * dt;
      c.x += c.vx * dt;
      c.y += c.vy * dt;

      const fade = 1 - Math.pow(c.life / c.maxLife, 2);
      ctx.save();
      ctx.globalAlpha = c.alpha * fade;
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = 'rgba(130, 168, 210, 0.35)';
      ctx.shadowBlur = 2;
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function renderSnowCap(worldPts, dt) {
    if (window.SNOW_ACCUMULATION_ENABLED === false) {
      snowCap.targetLevel = 0;
      snowCap.level = 0;
      snowCap.chunks.length = 0;
      return;
    }
    // Slowly and naturally accumulate snow on the mascot's crown (~65-80s to full drift)
    snowCap.targetLevel = Math.min(1, snowCap.targetLevel + dt * 0.008);
    snowCap.level += (snowCap.targetLevel - snowCap.level) * Math.min(1, dt * 2.5);

    const t = snowCap.level;
    if (t < 0.015) {
      updateAndDrawSnowChunks(dt);
      return;
    }

    const p22 = worldPts[22]; // temple left
    const p23 = worldPts[23]; // crown left
    const p0  = worldPts[0];  // crown top
    const p1  = worldPts[1];  // crown right
    const p2  = worldPts[2];  // temple right

    const spread = Math.min(1, t * 1.35);
    const thick = (0.8 + 6.8 * Math.pow(t, 0.85)) * body.sy;

    const leftPt = {
      x: p0.x + (p22.x - p0.x) * spread,
      y: p0.y + (p22.y - p0.y) * spread + 1.5 * spread,
    };
    const rightPt = {
      x: p0.x + (p2.x - p0.x) * spread,
      y: p0.y + (p2.y - p0.y) * spread + 1.5 * spread,
    };

    ctx.save();

    // Soft contact shadow where snow rests on the head
    ctx.save();
    ctx.strokeStyle = `rgba(25, 48, 82, ${0.18 * Math.min(1, t * 1.6)})`;
    ctx.lineWidth = 2.8 * Math.min(1, t * 1.6);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(leftPt.x + 2, leftPt.y + 1.5);
    ctx.quadraticCurveTo(p0.x, p0.y + 2.8, rightPt.x - 2, rightPt.y + 1.5);
    ctx.stroke();
    ctx.restore();

    // Natural, smooth snowdrift resting on top of the head
    const snowGrad = ctx.createLinearGradient(p0.x, p0.y - thick, p0.x, leftPt.y + 2);
    snowGrad.addColorStop(0, '#ffffff');
    snowGrad.addColorStop(0.6, '#edf4fd');
    snowGrad.addColorStop(1, '#c5dcf2');

    ctx.save();
    ctx.shadowColor = 'rgba(30, 58, 98, 0.18)';
    ctx.shadowBlur = 2.5;
    ctx.shadowOffsetY = 1;

    ctx.beginPath();
    ctx.moveTo(leftPt.x, leftPt.y);
    ctx.quadraticCurveTo(
      p23.x - 1, p23.y - thick * 0.68,
      p0.x, p0.y - thick
    );
    ctx.quadraticCurveTo(
      p1.x + 1, p1.y - thick * 0.68,
      rightPt.x, rightPt.y
    );
    ctx.quadraticCurveTo(p1.x, p1.y + 2.2, p0.x, p0.y + 1.6);
    ctx.quadraticCurveTo(p23.x, p23.y + 2.2, leftPt.x, leftPt.y);
    ctx.closePath();

    ctx.fillStyle = snowGrad;
    ctx.fill();
    ctx.restore();

    ctx.restore();

    // Falling fine snow dust when shaken/clicked
    updateAndDrawSnowChunks(dt);
  }


  function render(now) {
    if (isMascotObscured()) {
      setTimeout(() => {
        if (!document.hidden) {
          lastTime = performance.now();
          rafId = requestAnimationFrame(render);
        } else {
          rafId = 0;
        }
      }, 140);
      return;
    }
    const rawDt = (now - lastTime) / 1000;
    if (isCoarsePointer && rawDt < 0.015) {
      if (!document.hidden) {
        rafId = requestAnimationFrame(render);
      } else {
        rafId = 0;
      }
      return;
    }
    const dt = Math.min(0.033, rawDt);
    lastTime = now;
    t += dt;

    stepPhysics(dt, now);

    const mood = mascotState.mood;
    const isGameOver = mood === 'gameover';
    const isBurnout = mood === 'burnout';
    const isCraft = mood === 'craft';
    const isDrop = mood === 'drop';

    mascotState.blinkTimer += dt;
    let blinkScale = 1;
    if (!isGameOver && mascotState.blinkTimer > mascotState.nextBlink) {
      const b = (mascotState.blinkTimer - mascotState.nextBlink) / 0.16;
      if (b < 1) {
        blinkScale = Math.max(0.06, Math.abs(Math.cos(b * Math.PI)));
      } else {
        mascotState.blinkTimer = 0;
        mascotState.nextBlink = 2.8 + det() * 2.8;
      }
    }

    ctx.clearRect(0, 0, W, H);

    const pivotX = 105;
    const pivotY = 220;
    const cosT = Math.cos(body.tilt);
    const sinT = Math.sin(body.tilt);

    const worldPts = nodes.map((n, idx) => {
      const lx = (n.bx + n.dx - pivotX) * body.sx;
      const ly = (n.by + n.dy - pivotY) * body.sy;
      const sloshW = (idx >= 9 && idx <= 15) ? 0.35 : 1.0;
      return {
        x: lx * cosT - ly * sinT + pivotX + body.x * sloshW,
        y: lx * sinT + ly * cosT + pivotY + body.y * sloshW
      };
    });

    mascotState.headTop = { x: worldPts[0].x, y: worldPts[0].y };

    if (shadowEl) {
      const lift = Math.max(0, -body.y);
      const sWidth = Math.max(0.75, body.sx * (1 - lift * 0.008));
      const sOpacity = Math.max(0.35, 1 - lift * 0.025);
      shadowEl.style.transform = `translate3d(${(body.x * 0.45).toFixed(1)}px, 0, 0) scale(${sWidth.toFixed(3)}, 1)`;
      shadowEl.style.opacity = sOpacity.toFixed(2);
    }

    droplets.forEach((d) => {
      const p = d.life / d.maxLife;
      const alpha = Math.sin(p * Math.PI) * 0.88;
      const r = d.r * (1 - p * 0.35);
      ctx.save();
      ctx.globalAlpha = alpha;
      const dg = ctx.createRadialGradient(d.x - r * 0.3, d.y - r * 0.3, 0.5, d.x, d.y, r);
      dg.addColorStop(0, '#ffffff');
      dg.addColorStop(0.55, '#c8c8c8');
      dg.addColorStop(1, '#686868');
      ctx.fillStyle = dg;
      ctx.beginPath();
      ctx.arc(d.x, d.y, Math.max(0.8, r), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    ctx.save();
    traceSmoothClosed(worldPts);

    const headCenter = {
      x: 105 + body.x * 0.9 + body.tilt * 45,
      y: 75 + body.y * 0.9
    };

    const mainGrad = ctx.createRadialGradient(
      headCenter.x - 24, headCenter.y - 18, 8,
      107 + body.x * 0.5, 128 + body.y * 0.5, 128
    );
    const brightBoost = Math.min(255, Math.round(232 + body.flash * 23));
    mainGrad.addColorStop(0, '#ffffff');
    mainGrad.addColorStop(0.26, `rgb(${brightBoost},${brightBoost},${brightBoost})`);
    mainGrad.addColorStop(0.60, isGameOver ? '#8e8e8e' : '#ababab');
    mainGrad.addColorStop(0.88, isGameOver ? '#565656' : '#696969');
    mainGrad.addColorStop(1, '#989898');
    ctx.fillStyle = mainGrad;
    ctx.fill();

    ctx.clip();

    const bellyGrad = ctx.createRadialGradient(
      102 + body.x * 0.8, 152 + body.y * 0.7, 6,
      110 + body.x * 0.6, 166 + body.y * 0.5, 68
    );
    bellyGrad.addColorStop(0, `rgba(255, 255, 255, ${0.34 + body.flash * 0.25})`);
    bellyGrad.addColorStop(0.6, 'rgba(255, 255, 255, 0.05)');
    bellyGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = bellyGrad;
    ctx.fillRect(0, 0, W, H);

    const causticX = 95 + Math.sin(t * 1.9) * 14 + body.vx * 0.05;
    const causticY = 120 + Math.cos(t * 1.5) * 10 + body.vy * 0.04;
    const caustic = ctx.createRadialGradient(causticX, causticY, 4, causticX, causticY, 55);
    caustic.addColorStop(0, 'rgba(255, 255, 255, 0.16)');
    caustic.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = caustic;
    ctx.fillRect(0, 0, W, H);

    const aoGrad = ctx.createRadialGradient(144 + body.x * 0.4, 168, 22, 110, 130, 132);
    aoGrad.addColorStop(0, 'rgba(0, 0, 0, 0.24)');
    aoGrad.addColorStop(0.7, 'rgba(0, 0, 0, 0.07)');
    aoGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = aoGrad;
    ctx.fillRect(0, 0, W, H);

    const crownPt = worldPts[0];
    const templeL = worldPts[22];
    const specX = crownPt.x * 0.55 + templeL.x * 0.45 - 4;
    const specY = crownPt.y * 0.5 + templeL.y * 0.5 + 12;

    ctx.save();
    ctx.translate(specX, specY);
    ctx.rotate(-0.42 + body.tilt * 0.8);
    const crownGloss = ctx.createLinearGradient(0, -8, 0, 8);
    crownGloss.addColorStop(0, `rgba(255, 255, 255, ${0.90 + body.flash * 0.1})`);
    crownGloss.addColorStop(1, 'rgba(255, 255, 255, 0.05)');
    ctx.fillStyle = crownGloss;
    ctx.beginPath();
    ctx.ellipse(0, 0, 18 * body.sx, 7.5 * body.sy, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const templeR = worldPts[2];
    ctx.fillStyle = 'rgba(255, 255, 255, 0.58)';
    ctx.beginPath();
    ctx.arc(templeR.x - 10, templeR.y + 11, 4.2, 0, Math.PI * 2);
    ctx.fill();

    const footL = worldPts[14];
    const footR = worldPts[10];
    ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.beginPath();
    ctx.ellipse(footL.x - 3, footL.y - 11, 6, 2.8, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(footR.x - 7, footR.y - 11, 6, 2.8, -0.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    renderSnowCap(worldPts, dt);

    const headDx = (nodes[0].dx + nodes[3].dx + nodes[21].dx) * 0.33;
    const headDy = (nodes[0].dy + nodes[3].dy + nodes[21].dy) * 0.33;
    const moodSquint = isBurnout ? 0.72 : (isCraft ? 0.82 : 1.0);
    const eyeH = 25 * blinkScale * moodSquint * body.sy;
    const eyeW = 20 * body.sx;

    const eyeCenterX = 105 + body.x * 0.92 + headDx * 0.45 + mascotState.lookX;
    const baseEyeY = (76 - pivotY) * body.sy + pivotY;
    const eyeCenterY = baseEyeY + body.y * 0.92 + headDy * 0.45 + mascotState.lookY + (isBurnout ? 1.5 : 0);
    const eyeSpread = 25 * body.sx;

    renderFace(
      eyeCenterX - eyeSpread,
      eyeCenterX + eyeSpread,
      eyeCenterY,
      eyeW,
      eyeH,
      blinkScale,
      isGameOver,
      isDrop
    );

    renderEnvParticles();

    if (!document.hidden) {
      rafId = requestAnimationFrame(render);
    } else {
      rafId = 0;
    }
  }

  let rafId = requestAnimationFrame(render);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !rafId) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(render);
    }
  });
})();
