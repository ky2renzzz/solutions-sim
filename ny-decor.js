/* ==========================================================================
   .solutions // NEW YEAR DECORATIONS (GARLAND, SPARKLES & INTERACTIVE ORNAMENTS)
   ========================================================================== */

(() => {
  const garlandEl = document.getElementById('ny-garland');
  const sparklesEl = document.getElementById('ny-sparkles');

  const BULB_PALETTE = [
    { color: 'var(--ny-gold)', halo: 'var(--ny-gold-soft)' },
    { color: 'var(--ny-ice)', halo: 'rgba(220, 233, 255, 0.22)' },
    { color: '#ffd38a', halo: 'rgba(255, 211, 138, 0.22)' },
  ];

  function quadBezierY(y0, cy, y1, t) {
    const mt = 1 - t;
    return mt * mt * y0 + 2 * mt * t * cy + t * t * y1;
  }

  function buildGarland() {
    if (!garlandEl) return;
    const W = window.innerWidth;
    const isMobile = W <= 620;
    const H = isMobile ? 26 : 32;
    const sag = isMobile ? 16 : 21;
    const targetSpan = isMobile ? 120 : 175;
    const arcs = Math.max(3, Math.round(W / targetSpan));
    const span = W / arcs;

    let d = 'M 0 0';
    const bulbs = [];

    for (let i = 0; i < arcs; i++) {
      const x0 = i * span;
      const x1 = (i + 1) * span;
      const cx = (x0 + x1) * 0.5;
      const cy = sag * 2;
      d += ` Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x1.toFixed(1)} 0`;

      const stops = isMobile ? [0.28, 0.72] : [0.22, 0.5, 0.78];
      for (const t of stops) {
        const bx = x0 + span * t;
        const by = quadBezierY(0, cy, 0, t);
        bulbs.push({ x: bx, y: by });
      }
    }

    const svg = `<svg class="ny-garland-wire" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><path d="${d}"/></svg>`;
    const bulbHtml = bulbs
      .map((b, idx) => {
        const pal = BULB_PALETTE[idx % BULB_PALETTE.length];
        const dur = (3.0 + ((idx * 7) % 17) * 0.12).toFixed(2);
        const delay = (-((idx * 13) % 29) * 0.16).toFixed(2);
        return `<span class="ny-bulb" style="left:${b.x.toFixed(1)}px;top:${b.y.toFixed(1)}px;--bulb-color:${pal.color};--bulb-halo:${pal.halo};--twinkle-dur:${dur}s;--twinkle-delay:${delay}s"><span class="ny-bulb-cap"></span><span class="ny-bulb-glow"></span></span>`;
      })
      .join('');

    garlandEl.innerHTML = svg + bulbHtml;
  }

  function buildSparkles() {
    if (!sparklesEl) return;
    const spots = [
      { x: 6, y: 18, s: 7 },
      { x: 13, y: 42, s: 5 },
      { x: 8, y: 74, s: 8 },
      { x: 20, y: 86, s: 6 },
      { x: 86, y: 20, s: 6 },
      { x: 92, y: 48, s: 8 },
      { x: 88, y: 76, s: 6 },
      { x: 79, y: 88, s: 5 },
      { x: 26, y: 14, s: 5 },
      { x: 74, y: 15, s: 7 },
    ];

    sparklesEl.innerHTML = spots
      .map((sp, i) => {
        const color = i % 2 === 0 ? 'var(--ny-ice)' : 'var(--ny-gold)';
        const dur = (4.6 + (i % 4) * 0.9).toFixed(1);
        const delay = (-(i * 0.85)).toFixed(2);
        return `<span class="ny-spark" style="left:${sp.x}%;top:${sp.y}%;--sp-size:${sp.s}px;--sp-color:${color};--sp-dur:${dur}s;--sp-delay:${delay}s"></span>`;
      })
      .join('');
  }

  function emitBurst(x, y) {
    const count = 6;
    for (let i = 0; i < count; i++) {
      const spark = document.createElement('span');
      spark.className = 'ny-burst-spark';
      const angle = (Math.PI * 2 * i) / count + ((i % 2 === 0 ? 1 : -1) * 0.14);
      const dist = 24 + (i % 3) * 7;
      spark.style.left = `${x}px`;
      spark.style.top = `${y}px`;
      spark.style.setProperty('--bx', `${(Math.cos(angle) * dist).toFixed(1)}px`);
      spark.style.setProperty('--by', `${(Math.sin(angle) * dist).toFixed(1)}px`);
      document.body.appendChild(spark);
      setTimeout(() => spark.remove(), 700);
    }
  }

  function bindOrnaments() {
    document.querySelectorAll('.ny-ornament').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        el.classList.remove('ny-ringing');
        void el.offsetWidth;
        el.classList.add('ny-ringing');

        const svg = el.querySelector('.ny-orn-svg');
        const rect = (svg || el).getBoundingClientRect();
        emitBurst(rect.left + rect.width * 0.5, rect.top + rect.height * 0.55);

        if (window.SOUND_API && typeof window.SOUND_API.play === 'function') {
          window.SOUND_API.play('chime');
        }
      });

      el.addEventListener('animationend', (e) => {
        if (e.animationName === 'ny-swing-impulse') {
          el.classList.remove('ny-ringing');
        }
      });
    });
  }

  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(buildGarland, 140);
  });

  buildGarland();
  buildSparkles();
  bindOrnaments();
})();
