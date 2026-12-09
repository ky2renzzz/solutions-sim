/* ==========================================================================
   .solutions // NATURAL FLUFFY SNOWDRIFT ACCUMULATION
   ========================================================================== */

(() => {
  window.SNOW_ACCUMULATION_ENABLED = localStorage.getItem('solutions_snow_accum') !== '0';

  const snowBtn = document.getElementById('btn-snow');
  const syncSnowBtn = () => {
    if (!snowBtn) return;
    const on = window.SNOW_ACCUMULATION_ENABLED;
    snowBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    snowBtn.title = on ? 'Накапливание снега: Вкл' : 'Накапливание снега: Выкл';
    snowBtn.style.opacity = on ? '1' : '0.45';
  };
  syncSnowBtn();
  if (snowBtn) {
    snowBtn.addEventListener('click', () => {
      window.SNOW_ACCUMULATION_ENABLED = !window.SNOW_ACCUMULATION_ENABLED;
      localStorage.setItem('solutions_snow_accum', window.SNOW_ACCUMULATION_ENABLED ? '1' : '0');
      if (!window.SNOW_ACCUMULATION_ENABLED) {
        for (const entry of widgetMap.values()) {
          entry.heights.fill(0);
        }
      }
      syncSnowBtn();
    });
  }

  const canvas = document.createElement('canvas');
  canvas.id = 'snow-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, {
    position: 'fixed',
    inset: '0',
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
    zIndex: '45',
  });
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  let W = window.innerWidth;
  let H = window.innerHeight;
  let dpr = window.innerWidth <= 620 ? 1 : Math.min(window.devicePixelRatio || 1, 2);

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    dpr = window.innerWidth <= 620 ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    syncWidgets(true);
  }

  function isLightTheme() {
    return document.documentElement.getAttribute('data-theme') === 'light';
  }

  const WIDGET_SELECTOR = '.menu-btn, .speech-bubble, .stage-tracker';
  const BIN_W = 4;
  const MAX_DRIFT_H = 7.0;
  const MAX_PUFFS_PER_WIDGET = 95;
  const widgetMap = new Map();

  function isElementVisible(el) {
    if (!el || !el.isConnected || el.classList.contains('hidden')) return false;
    const r = el.getBoundingClientRect();
    return r.width > 40 && r.height > 20 && r.bottom > 0 && r.top < H && r.right > 0 && r.left < W;
  }

  function syncWidgets(forceRebuild = false) {
    const els = document.querySelectorAll(WIDGET_SELECTOR);
    const seen = new Set();

    els.forEach((el) => {
      if (!isElementVisible(el)) return;
      seen.add(el);
      const rect = el.getBoundingClientRect();
      const binCount = Math.max(8, Math.floor(rect.width / BIN_W) + 1);

      let entry = widgetMap.get(el);
      if (!entry || forceRebuild || Math.abs(entry.width - rect.width) > 8) {
        entry = {
          el,
          rect,
          width: rect.width,
          seed: Math.random() * 100,
          bins: new Float32Array(binCount),
          puffs: [],
        };
        widgetMap.set(el, entry);
      } else {
        entry.rect = rect;
      }
    });

    for (const el of widgetMap.keys()) {
      if (!seen.has(el)) widgetMap.delete(el);
    }
  }

  function addSnowToWidget(entry, hitX, flakeR) {
    const { rect, bins, puffs, seed } = entry;
    const localX = hitX - rect.left;
    if (localX < 6 || localX > rect.width - 6) return false;

    const len = bins.length;
    const idx = Math.max(0, Math.min(len - 1, Math.round((localX / rect.width) * (len - 1))));

    // Taper near rounded widget corners so snow sits naturally
    const edgeDist = Math.min(localX, rect.width - localX);
    const cornerTaper = edgeDist < 14 ? 0.4 + 0.6 * (edgeDist / 14) : 1;
    const wave = 0.72 + 0.28 * Math.sin(idx * 0.28 + seed);
    const cap = MAX_DRIFT_H * cornerTaper * wave;

    const baseH = bins[idx];
    const rx = 5.5 + flakeR * 2.8 + Math.random() * 3.0;
    const ry = Math.min(cap, baseH + 1.4 + flakeR * 0.75 + Math.random() * 0.6);

    // Raise height map slightly where snow landed
    const spread = 2;
    for (let i = -spread; i <= spread; i++) {
      const k = idx + i;
      if (k < 0 || k >= len) continue;
      const w = Math.exp(-(i * i) / 2.2);
      bins[k] = Math.min(cap, bins[k] + (0.28 + flakeR * 0.14) * w);
    }

    puffs.push({
      x: localX,
      rx,
      ry,
      progress: 0.05,
    });
    if (puffs.length > MAX_PUFFS_PER_WIDGET) {
      // Keep the taller/foundational puffs, replace oldest small one
      puffs.shift();
    }
    return true;
  }

  function drawWidgetSnow(light, dt) {
    for (const entry of widgetMap.values()) {
      const rect = entry.el.getBoundingClientRect();
      entry.rect = rect;
      const { puffs } = entry;
      if (!puffs.length) continue;

      const topY = rect.top + 1.0;
      const leftX = rect.left;

      for (let i = 0; i < puffs.length; i++) {
        const p = puffs[i];
        if (p.progress < 1) {
          p.progress = Math.min(1, p.progress + dt * 1.8);
        }
        // Smooth ease-out bloom
        const t = 1 - Math.pow(1 - p.progress, 2.2);
        const rx = p.rx * (0.45 + 0.55 * t);
        const ry = p.ry * t;
        if (ry < 0.3) continue;

        const cx = leftX + p.x;
        const grad = ctx.createRadialGradient(cx, topY - ry * 0.25, 0, cx, topY, rx);
        if (light) {
          grad.addColorStop(0, `rgba(255, 255, 255, ${0.92 * t})`);
          grad.addColorStop(0.55, `rgba(232, 243, 255, ${0.72 * t})`);
          grad.addColorStop(1, 'rgba(210, 228, 248, 0)');
        } else {
          grad.addColorStop(0, `rgba(255, 255, 255, ${0.88 * t})`);
          grad.addColorStop(0.55, `rgba(225, 238, 254, ${0.58 * t})`);
          grad.addColorStop(1, 'rgba(195, 218, 245, 0)');
        }

        ctx.beginPath();
        ctx.ellipse(cx, topY, rx, ry, 0, Math.PI, 0);
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();
      }
    }
  }

  // --- Calm, atmospheric snowflakes ---
  const flakes = [];
  const targetCount = () => Math.min(105, Math.max(50, Math.floor(W / 14)));

  function spawnFlake(randomY = false) {
    const r = 0.65 + Math.random() * 1.15;
    const depth = (r - 0.65) / 1.15;
    return {
      x: Math.random() * W,
      y: randomY ? Math.random() * H : -8 - Math.random() * 24,
      r,
      vy: 16 + depth * 22 + Math.random() * 6,
      vx: -3 + Math.random() * 6,
      phase: Math.random() * Math.PI * 2,
      freq: 0.55 + Math.random() * 0.85,
      amp: 6 + Math.random() * 9,
      opacity: 0.25 + depth * 0.45,
    };
  }

  for (let i = 0; i < targetCount(); i++) {
    flakes.push(spawnFlake(true));
  }

  let mascotRect = null;
  let lastSync = 0;
  let lastTime = performance.now();

  function tick(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    if (now - lastSync > (W <= 620 ? 700 : 320)) {
      syncWidgets(false);
      const mc = document.getElementById('mascot-canvas');
      mascotRect = mc ? mc.getBoundingClientRect() : null;
      lastSync = now;
    }

    const desired = targetCount();
    while (flakes.length < desired) flakes.push(spawnFlake(false));
    if (flakes.length > desired + 15) flakes.length = desired;

    const light = isLightTheme();
    ctx.clearRect(0, 0, W, H);

    if (window.SNOW_ACCUMULATION_ENABLED) {
      drawWidgetSnow(light, dt);
    }

    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      const prevY = f.y;
      f.phase += f.freq * dt;
      f.x += (f.vx + Math.sin(f.phase) * f.amp) * dt;
      f.y += f.vy * dt;

      if (f.x < -10) f.x = W + 8;
      if (f.x > W + 10) f.x = -8;

      // Mascot crown hit
      if (window.SNOW_ACCUMULATION_ENABLED && mascotRect && window.MASCOT_SNOW_HIT) {
        const crownY = mascotRect.top + mascotRect.height * 0.14;
        const crownL = mascotRect.left + mascotRect.width * 0.24;
        const crownR = mascotRect.left + mascotRect.width * 0.76;
        if (prevY <= crownY && f.y >= crownY && f.x >= crownL && f.x <= crownR) {
          if (Math.random() < 0.6) {
            window.MASCOT_SNOW_HIT();
            flakes[i] = spawnFlake(false);
            continue;
          }
        }
      }

      // Widget landing
      let landed = false;
      if (window.SNOW_ACCUMULATION_ENABLED) {
        for (const entry of widgetMap.values()) {
          const r = entry.rect;
          if (prevY <= r.top && f.y >= r.top && f.x >= r.left + 5 && f.x <= r.right - 5) {
            if (Math.random() < 0.55) {
              if (addSnowToWidget(entry, f.x, f.r)) {
                landed = true;
                break;
              }
            }
          }
        }
      }

      if (landed || f.y > H + 10) {
        flakes[i] = spawnFlake(false);
        continue;
      }

      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      if (light) {
        ctx.fillStyle = `rgba(255, 255, 255, ${f.opacity})`;
        ctx.fill();
        if (f.r > 1.25) {
          ctx.strokeStyle = `rgba(140, 178, 218, ${f.opacity * 0.42})`;
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
      } else {
        ctx.fillStyle = `rgba(245, 250, 255, ${f.opacity})`;
        ctx.fill();
      }
    }

    if (!document.hidden) {
      snowRafId = requestAnimationFrame(tick);
    } else {
      snowRafId = 0;
    }
  }

  window.addEventListener('resize', resize, { passive: true });
  resize();
  let snowRafId = requestAnimationFrame(tick);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !snowRafId) {
      lastTime = performance.now();
      snowRafId = requestAnimationFrame(tick);
    }
  });
})();
