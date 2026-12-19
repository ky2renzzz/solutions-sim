/* ==========================================================================
   .solutions // CALM FLUFFY SNOWFALL
   ========================================================================== */

(() => {
  // Accumulation removed — keep the flag disabled so the mascot snow-cap
  // subsystem stays dormant via its own guards.
  window.SNOW_ACCUMULATION_ENABLED = false;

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
  const isCoarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  const isMobileLike = () => isCoarse || window.innerWidth <= 768;
  const tabWinTea = document.getElementById('tab-window-tea');
  const tabWinContact = document.getElementById('tab-window-contact');
  const drawerPanelEl = document.getElementById('drawer-panel');
  const modalEls = [
    'setup-modal',
    'ob-ask-modal',
    'ob-brief-modal',
    'passport-modal',
    'download-modal',
    'event-modal',
    'ob-tour-overlay'
  ].map((id) => document.getElementById(id));
  const isTabCovering = () => {
    if (tabWinTea && !tabWinTea.classList.contains('hidden') && !tabWinTea.classList.contains('is-leaving')) return true;
    if (tabWinContact && !tabWinContact.classList.contains('hidden') && !tabWinContact.classList.contains('is-leaving')) return true;
    if (window.innerWidth <= 640 && drawerPanelEl && !drawerPanelEl.classList.contains('hidden')) return true;
    for (let i = 0; i < modalEls.length; i++) {
      if (modalEls[i] && !modalEls[i].classList.contains('hidden')) return true;
    }
    return false;
  };
  let W = window.innerWidth;
  let H = window.innerHeight;
  let dpr = isMobileLike() ? 1 : Math.min(window.devicePixelRatio || 1, 2);

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    dpr = isMobileLike() ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function isLightTheme() {
    return document.documentElement.getAttribute('data-theme') === 'light';
  }

  const flakes = [];
  const targetCount = () => (isMobileLike()
    ? Math.min(16, Math.max(10, Math.floor(W / 28)))
    : Math.min(105, Math.max(50, Math.floor(W / 14))));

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

  let lastTime = performance.now();

  function tick(now) {
    const mobile = isMobileLike();
    if (mobile && isTabCovering()) {
      setTimeout(() => {
        if (!document.hidden) {
          lastTime = performance.now();
          snowRafId = requestAnimationFrame(tick);
        } else {
          snowRafId = 0;
        }
      }, 160);
      return;
    }
    const rawDt = (now - lastTime) / 1000;
    if (mobile && rawDt < 0.030) {
      if (!document.hidden) {
        snowRafId = requestAnimationFrame(tick);
      } else {
        snowRafId = 0;
      }
      return;
    }
    const dt = Math.min(0.06, rawDt);
    lastTime = now;

    const desired = targetCount();
    while (flakes.length < desired) flakes.push(spawnFlake(false));
    if (flakes.length > desired + 15) flakes.length = desired;

    const light = isLightTheme();
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = light ? '#ffffff' : '#f5faff';

    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      f.phase += f.freq * dt;
      f.x += (f.vx + Math.sin(f.phase) * f.amp) * dt;
      f.y += f.vy * dt;

      if (f.x < -10) f.x = W + 8;
      if (f.x > W + 10) f.x = -8;

      if (f.y > H + 10) {
        flakes[i] = spawnFlake(false);
        continue;
      }

      ctx.globalAlpha = f.opacity;
      if (mobile) {
        const s = f.r * 2;
        ctx.fillRect(f.x - f.r, f.y - f.r, s, s);
      } else {
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
        if (light && f.r > 1.25) {
          ctx.globalAlpha = f.opacity * 0.42;
          ctx.strokeStyle = '#8cb2da';
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
      }
    }
    ctx.globalAlpha = 1;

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
