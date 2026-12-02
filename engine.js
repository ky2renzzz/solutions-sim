/* ==========================================================================
   .solutions // BRANCHING STREETWEAR SIMULATOR (AUTOSAVE + EXCEPTIONS)
   ========================================================================== */

(() => {
  const DATA = window.SOLUTIONS_DATA;
  const CFG = DATA.config;
  const STORAGE_KEY = 'solutions_sim_v4';
  const PROFILE_KEY = 'solutions_founder_profile_v1';
  const ONBOARD_KEY = 'solutions_sim_onboard_v1';
  const $ = (s) => document.querySelector(s);
  const clamp = (v, min = 0, max = 100) => Math.max(min, Math.min(max, Math.round(v)));
  const playSfx = (name, opts) => {
    if (window.SOUND_API && window.SOUND_API.play) window.SOUND_API.play(name, opts);
  };
  const fmtMoney = (n) => `${Math.round(n).toLocaleString('ru-RU')} ₽`;
  const fmtShort = (n) => Math.abs(n) >= 1000000 ? `${(n / 1000000).toFixed(2)}M ₽` : `${Math.round(n / 1000)}k ₽`;

  function uiIcon(name) {
    const map = {
      check: '<svg class="ui-icon ui-icon-sm" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="8" r="6"/><path d="M5.5 8.2l1.7 1.7 3.4-3.6"/></svg>',
      pending: '<svg class="ui-icon ui-icon-sm" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="8" cy="8" r="5.5"/></svg>',
      warn: '<svg class="ui-icon ui-icon-sm" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2.4L14 13H2L8 2.4z"/><path d="M8 6.4v3"/><circle cx="8" cy="11.2" r="0.6" fill="currentColor" stroke="none"/></svg>',
      star: '<svg class="ui-icon ui-icon-sm" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 1.8l1.7 4.2 4.5.4-3.4 3 1 4.4L8 11.4l-3.8 2.4 1-4.4-3.4-3 4.5-.4L8 1.8z"/></svg>',
      spark: '<svg class="ui-icon ui-icon-sm" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 1.5L9.7 6.3 14.5 8 9.7 9.7 8 14.5 6.3 9.7 1.5 8 6.3 6.3 8 1.5z"/></svg>'
    };
    return map[name] || '';
  }

  const STAGES = [
    {
      name: 'Этап 01 — Независимый старт',
      goals: [
        { label: 'Запустить первый дроп', check: (s) => s.dropsCount >= 1 },
        { label: 'Расширить студию (2+ дизайнера)', check: (s) => s.designers >= 2 },
        { label: 'Достичь 55% Хайпа', check: (s) => s.hype >= 55 }
      ]
    },
    {
      name: 'Этап 02 — Культ Telegram',
      goals: [
        { label: 'Выпустить 3 дропа', check: (s) => s.dropsCount >= 3 },
        { label: 'Укрепить комьюнити (75%+)', check: (s) => s.loyalty >= 75 },
        { label: 'Иметь 2+ курьеров на мопедах', check: (s) => s.mopeds >= 2 }
      ]
    },
    {
      name: 'Этап 03 — Индустрия и коллабы',
      goals: [
        { label: 'Накопить 2.50M ₽ бюджета', check: (s) => s.cash >= 2500000 },
        { label: 'Поднять качество до 85%+', check: (s) => s.quality >= 85 },
        { label: 'Выпустить 5 дропов', check: (s) => s.dropsCount >= 5 }
      ]
    },
    {
      name: 'Этап 04 — Икона .somewhere',
      goals: [
        { label: 'Капитал 5.00M ₽', check: (s) => s.cash >= 5000000 },
        { label: 'Хайп 90%+', check: (s) => s.hype >= 90 },
        { label: 'Выпустить 8 дропов', check: (s) => s.dropsCount >= 8 }
      ]
    }
  ];

  function createInitialState(profileOverride = null) {
    const init = CFG.initial;
    const profile = profileOverride || {
      nickname: 'ANON',
      difficulty: 'standard',
      targetDays: CFG.deadlines.defaultDays,
      signature: '',
      started: false
    };
    const diff = DATA.config.difficulties.find((d) => d.id === profile.difficulty) || DATA.config.difficulties[1];
    return {
      day: 1,
      speed: profile.started ? 1 : 0,
      cash: diff.startCash,
      hype: init.hype,
      quality: init.quality,
      loyalty: diff.startLoyalty,
      burnout: init.burnout,
      designers: init.designers,
      mopeds: init.mopeds,
      factoryId: init.factoryId,
      logisticsId: init.logisticsId,
      dropsCount: 0,
      b2bCount: 0,
      b2bCooldownUntilDay: 0,
      lastBotAttackDay: 0,
      stageIdx: 0,
      won: false,
      passportShown: false,
      profile,
      brand: {
        strategyId: init.brandStrategyId,
        dna: { underground: 52, craft: 50, avantgarde: 50, media: 48 }
      },
      lastProdId: null,
      selectedProdId: init.selectedProdId,
      selectedFormatId: init.selectedFormatId,
      draftQty: init.draftQty,
      draftPrice: init.draftPrice,
      crafting: false,
      craftProgress: 0,
      craftTarget: null,
      activeDrop: null,
      botAttackTicks: 0,
      botShield: false,
      deliveryQueue: 0,
      overloadDays: 0,
      lastMascotHypeDay: 0,
      flags: [],
      achievements: [],
      sys: {
        overpriceFails: 0,
        qualityStreak: 0,
        factoriesUsed: [],
        mopedDelivered: 0,
        botsBanned: 0
      },
      seenEvents: [],
      lastEventDay: 0,
      lastEventById: {},
      lastMascotCraftDay: 0,
      unlockedProposalStages: [0],
      activeDrawer: null,
      hubFilter: 'all',
      hubDirty: false,
      proposals: DATA.stageProposals[0].map((p) => ({ ...p })),
      news: [{ day: 1, tag: 'СТАРТ', text: `Операционный цикл .solutions запущен (${profile.nickname} · ${diff.name} · цель ${profile.targetDays} дн.).` }],
      activeEvent: null,
      gameOver: false
    };
  }

  function getDifficulty(s = state) {
    const id = s.profile?.difficulty || 'standard';
    return CFG.difficulties.find((d) => d.id === id) || CFG.difficulties[1];
  }

  function getBrandStrategy(s = state) {
    const id = s.brand?.strategyId || CFG.initial.brandStrategyId;
    return DATA.brandStrategies.find((b) => b.id === id) || DATA.brandStrategies[0];
  }

  function shiftDNA(delta) {
    if (!delta) return;
    if (!state.brand) state.brand = { strategyId: CFG.initial.brandStrategyId, dna: { underground: 50, craft: 50, avantgarde: 50, media: 50 } };
    const dna = state.brand.dna;
    ['underground', 'craft', 'avantgarde', 'media'].forEach((k) => {
      if (delta[k]) dna[k] = clamp(dna[k] + delta[k]);
    });
  }

  function calcDailyCost(s = state) {
    const diff = getDifficulty(s);
    const raw = CFG.dailyCost.base + s.designers * CFG.dailyCost.perDesigner + s.mopeds * CFG.dailyCost.perMoped;
    return Math.round(raw * diff.dailyCostMult);
  }

  function getLogisticsCapacity(s = state) {
    const logis = DATA.logisticsChannels.find((l) => l.id === s.logisticsId) || DATA.logisticsChannels[0];
    return logis.baseCap + s.mopeds * logis.perMoped;
  }

  function saveProfile(profile) {
    try {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    } catch (_) { }
  }

  function loadOnboard() {
    try {
      const raw = localStorage.getItem(ONBOARD_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          skipped: Boolean(parsed.skipped),
          briefSeen: Boolean(parsed.briefSeen),
          done: Array.isArray(parsed.done) ? parsed.done : [],
          activeId: null
        };
      }
    } catch (_) { }
    return { skipped: false, briefSeen: false, done: [], activeId: null };
  }

  function saveOnboard(ob) {
    try {
      localStorage.setItem(ONBOARD_KEY, JSON.stringify({
        skipped: ob.skipped,
        briefSeen: ob.briefSeen,
        done: ob.done
      }));
    } catch (_) { }
  }

  let onboardState = loadOnboard();

  function clearOnboardPulse() {
    document.querySelectorAll('.ob-pulse').forEach((el) => el.classList.remove('ob-pulse'));
  }

  function hideGuidePill() {
    const pill = $('#ob-guide-pill');
    if (pill) pill.classList.add('hidden');
    clearOnboardPulse();
    onboardState.activeId = null;
  }

  function setOnboardPulse(selector) {
    clearOnboardPulse();
    if (!selector) return;
    const el = document.querySelector(selector);
    if (el) el.classList.add('ob-pulse');
  }

  function markOnboardDone(id) {
    if (!onboardState.done.includes(id)) {
      onboardState.done.push(id);
      saveOnboard(onboardState);
    }
    if (onboardState.activeId === id) {
      hideGuidePill();
    }
  }

  function showOnboardStep(id, cfg) {
    if (onboardState.skipped || onboardState.done.includes(id)) return false;
    const pill = $('#ob-guide-pill');
    const stepEl = $('#ob-guide-step');
    const textEl = $('#ob-guide-text');
    const actEl = $('#ob-guide-act');
    if (!pill || !stepEl || !textEl || !actEl) return false;

    onboardState.activeId = id;
    setOnboardPulse(cfg.pulse);
    stepEl.textContent = cfg.tag || 'Подсказка';
    textEl.textContent = cfg.text;
    actEl.textContent = cfg.actionLabel || 'Понятно';
    actEl.onclick = () => {
      markOnboardDone(id);
      playSfx('action');
      if (cfg.onAction) cfg.onAction();
      evaluateOnboarding();
    };
    pill.classList.remove('hidden');
    return true;
  }

  if ($('#ob-guide-close')) {
    $('#ob-guide-close').addEventListener('click', () => {
      onboardState.skipped = true;
      saveOnboard(onboardState);
      hideGuidePill();
      playSfx('drawerClose');
    });
  }

  if ($('#ob-brief-go')) {
    $('#ob-brief-go').addEventListener('click', () => {
      onboardState.briefSeen = true;
      saveOnboard(onboardState);
      const modal = $('#ob-brief-modal');
      if (modal) modal.classList.add('hidden');
      setSpeed(1);
      playSfx('action');
      evaluateOnboarding();
    });
  }

  function evaluateOnboarding() {
    if (onboardState.skipped || !state.profile || !state.profile.started) {
      hideGuidePill();
      return;
    }
    const setupModal = $('#setup-modal');
    const briefModal = $('#ob-brief-modal');
    if ((setupModal && !setupModal.classList.contains('hidden')) || (briefModal && !briefModal.classList.contains('hidden'))) {
      hideGuidePill();
      return;
    }
    if (state.gameOver || state.activeEvent || state.botAttackTicks > 0) {
      hideGuidePill();
      return;
    }

    if (state.crafting || state.dropsCount > 0 || state.activeDrop) {
      markOnboardDone('ob_open_drops');
      markOnboardDone('ob_start_craft');
    }
    if (state.speed === 2 || state.designers >= 2) markOnboardDone('ob_crafting_speed');
    if (state.dropsCount >= 2 || state.stageIdx >= 1) markOnboardDone('ob_first_sale');
    if (state.mopeds >= 2) markOnboardDone('ob_queue_tip');

    if (!state.crafting && state.dropsCount === 0 && !state.activeDrop) {
      if (state.activeDrawer !== 'drops' && !onboardState.done.includes('ob_open_drops')) {
        showOnboardStep('ob_open_drops', {
          tag: 'ШАГ 1/4 · ДРОПЫ',
          text: 'Открой «Дропы» слева, чтобы выбрать первую вещь и запустить производство.',
          pulse: '[data-panel="drops"]',
          actionLabel: 'Открыть «Дропы»',
          onAction: () => openDrawer('drops')
        });
        return;
      }
      if (state.activeDrawer === 'drops' && !onboardState.done.includes('ob_start_craft')) {
        showOnboardStep('ob_start_craft', {
          tag: 'ШАГ 2/4 · ЗАПУСК',
          text: 'Настрой формат, тираж и цену (ближе к рек. = выше спрос), затем жми «Заказать отшив».',
          pulse: '#d-launch',
          actionLabel: 'Понятно'
        });
        return;
      }
    }

    if (state.crafting && state.dropsCount === 0 && !onboardState.done.includes('ob_crafting_speed')) {
      showOnboardStep('ob_crafting_speed', {
        tag: 'ШАГ 3/4 · ТЕМП',
        text: 'Цех шьёт. Включи 2x вверху или найми 2-го дизайнера в «Студии» (нужно для Этапа 01).',
        pulse: '#spd-2',
        actionLabel: 'Включить 2x',
        onAction: () => setSpeed(2)
      });
      return;
    }

    if (state.dropsCount === 1 && state.activeDrop && !onboardState.done.includes('ob_first_sale')) {
      showOnboardStep('ob_first_sale', {
        tag: 'ШАГ 4/4 · ЭТАПЫ',
        text: 'Дроп в продаже! Зайди в «Студию» (найми 2-го дизайнера) и качай Хайп до 55% для Этапа 02.',
        pulse: '[data-panel="team"]',
        actionLabel: 'Открыть «Студию»',
        onAction: () => openDrawer('team')
      });
      return;
    }

    if (state.deliveryQueue >= 30 && !onboardState.done.includes('ob_queue_tip')) {
      showOnboardStep('ob_queue_tip', {
        tag: 'ЛОГИСТИКА',
        text: `В очереди ${state.deliveryQueue} заказов (лимит 80 до возвратов). Найми курьера в «Доставке».`,
        pulse: '[data-panel="logistics"]',
        actionLabel: 'Открыть «Доставку»',
        onAction: () => openDrawer('logistics')
      });
      return;
    }

    if (state.burnout >= 65 && !onboardState.done.includes('ob_burnout_tip')) {
      showOnboardStep('ob_burnout_tip', {
        tag: 'УСТАЛОСТЬ',
        text: `Усталость ${state.burnout}% (на 75% пошив замедлится вдвое). Устрой отдых в «Студии».`,
        pulse: '[data-panel="team"]',
        actionLabel: 'Открыть «Студию»',
        onAction: () => openDrawer('team')
      });
      return;
    }

    hideGuidePill();
  }

  function loadProfile() {
    try {
      const raw = localStorage.getItem(PROFILE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && parsed.nickname ? parsed : null;
    } catch (_) {
      return null;
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) { }
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed.day === 'number' ? parsed : null;
    } catch (_) {
      return null;
    }
  }

  let state = loadState() || createInitialState();
  // Гарантировать наличие поля защиты от повторного advance при загрузке из старого save
  if (state._lastAdvancedToStage === undefined) {
    state._lastAdvancedToStage = state.stageIdx;
  }
  let timer = null;
  let fxSeq = 0;
  let lastThreatsSig = '';

  const VISIBLE_FLAGS = {
    office_meme: 'Офисный клерк',
    strict_nda: 'Закрытый цех',
    took_bank_b2b: 'Корпоративный контракт',
    refused_bank: 'Независимый',
    museum_collab: 'Музей «Гараж»',
    mainstream_icon: 'Forbes 30 до 30',
    cult_phantom: 'Фантом премии'
  };

  function unlockAchievement(id) {
    if (!state.achievements) state.achievements = [];
    if (state.achievements.includes(id)) return;
    const ach = DATA.achievements.find((a) => a.id === id);
    if (!ach) return;
    state.achievements.push(id);
    const fx = ach.fx || {};
    if (fx.cash) state.cash += fx.cash;
    if (fx.hype) state.hype = clamp(state.hype + fx.hype);
    if (fx.loyalty) state.loyalty = clamp(state.loyalty + fx.loyalty);
    if (fx.quality) state.quality = clamp(state.quality + fx.quality);
    addNews('Награда', `Открыто достижение «${ach.title}» (${ach.reward})!`);
    spawnFX(`Награда: ${ach.title}`);
    playSfx('achievement');
    playArenaLottie('clap', 3200, 'achievement');
    if (window.MASCOT_API && window.MASCOT_API.react) window.MASCOT_API.react('achievement');
  }

  function checkAchievements() {
    if (!state.sys) state.sys = { overpriceFails: 0, qualityStreak: 0, factoriesUsed: [], mopedDelivered: 0, botsBanned: 0 };
    if (state.sys.botsBanned >= 1) unlockAchievement('ach_bot_hunter');
    if (state.sys.factoriesUsed.length >= 2) unlockAchievement('ach_multi_factory');
    if (state.sys.mopedDelivered >= 250) unlockAchievement('ach_moped_cult');
    if (state.flags.includes('mainstream_icon') || state.flags.includes('cult_phantom')) unlockAchievement('ach_forbes');
    if (state.quality >= 85 && state.loyalty >= 85) unlockAchievement('ach_clean_rep');
    if (state.won) unlockAchievement('ach_icon');
  }

  function getFactory() {
    return DATA.factories.find((f) => f.id === state.factoryId) || DATA.factories[1];
  }

  function getLogistics() {
    return DATA.logisticsChannels.find((l) => l.id === state.logisticsId) || DATA.logisticsChannels[0];
  }

  function getFormat() {
    return DATA.dropFormats.find((f) => f.id === state.selectedFormatId) || DATA.dropFormats[0];
  }

  function addNews(tag, text) {
    state.news.unshift({ day: state.day, tag, text });
    if (state.news.length > 35) state.news.pop();
    state.hubDirty = true;
  }

  function spawnFX(text) {
    const layer = $('#fx-layer');
    if (!layer) return;
    while (layer.children.length >= 4) {
      layer.firstElementChild.remove();
    }
    const el = document.createElement('div');
    el.className = 'fx-pop';
    el.textContent = text;
    const slot = fxSeq % 5;
    fxSeq += 1;
    el.style.left = `${22 + slot * 13}%`;
    el.style.top = `${32 + (slot % 3) * 10}%`;
    layer.appendChild(el);
    setTimeout(() => el.remove(), 1300);
  }

  let arenaFxAnim = null;
  let arenaFxTimer = null;

  function lottieSourceOpts(name) {
    const bundled = window.LOTTIE_DATA && window.LOTTIE_DATA[name];
    if (bundled) {
      return { animationData: JSON.parse(JSON.stringify(bundled)) };
    }
    return { path: `assets/lottie/${name}.json` };
  }

  let arenaFxCleanupTimer = null;
  let lastArenaLottieEndedAt = 0;
  let lastArenaIntent = '';
  let lastArenaIntentAt = 0;
  let activeArenaPriority = 0;

  const STICKER_SEMANTICS = {
    cult:        { priority: 3, cooldownMs: 0 },
    stage:       { priority: 3, cooldownMs: 4000 },
    achievement: { priority: 2, cooldownMs: 3500 },
    drop:        { priority: 1, cooldownMs: 3000 }
  };

  function playArenaLottie(name = 'celebrate', durationMs = 3600, intent = 'drop') {
    const fx = $('#fx-layer');
    if (!fx || !window.lottie || !name) return;

    const now = performance.now();
    const sem = STICKER_SEMANTICS[intent] || { priority: 1, cooldownMs: 3000 };

    // Semantic deduplication: avoid repeating the same intent back-to-back
    if (intent === lastArenaIntent && now - lastArenaIntentAt < 6000) return;

    // If a sticker is currently active, only interrupt if the new intent has strictly higher semantic priority
    if (arenaFxAnim && sem.priority <= activeArenaPriority) return;

    // Breathing room after the previous sticker finished (unless high-priority milestone)
    if (!arenaFxAnim && sem.priority < 3 && now - lastArenaLottieEndedAt < sem.cooldownMs) return;

    activeArenaPriority = sem.priority;
    lastArenaIntent = intent;
    lastArenaIntentAt = now;

    if (arenaFxTimer) { clearTimeout(arenaFxTimer); arenaFxTimer = null; }
    if (arenaFxCleanupTimer) { clearTimeout(arenaFxCleanupTimer); arenaFxCleanupTimer = null; }
    if (arenaFxAnim) {
      arenaFxAnim.destroy();
      arenaFxAnim = null;
    }
    const prev = fx.querySelector('.fx-celebrate');
    if (prev) prev.remove();

    const el = document.createElement('div');
    el.className = 'fx-celebrate';
    fx.appendChild(el);
    requestAnimationFrame(() => el.classList.add('is-visible'));
    arenaFxAnim = window.lottie.loadAnimation({
      container: el,
      renderer: 'svg',
      loop: false,
      autoplay: true,
      ...lottieSourceOpts(name)
    });
    arenaFxTimer = setTimeout(() => {
      el.classList.remove('is-visible');
      arenaFxTimer = null;
      arenaFxCleanupTimer = setTimeout(() => {
        if (arenaFxAnim) {
          arenaFxAnim.destroy();
          arenaFxAnim = null;
        }
        el.remove();
        activeArenaPriority = 0;
        lastArenaLottieEndedAt = performance.now();
        arenaFxCleanupTimer = null;
      }, 560);
    }, durationMs);
  }

  function setBubble(tag, text, actionsHtml = '', force = false) {
    // Не перезаписывать активную кнопку бана ботов или сюжетного события без force
    if (!force && (state.botAttackTicks > 0 || state.activeEvent)) return;
    const bubble = $('#speech-bubble');
    if (bubble) {
      bubble.classList.remove('bubble-pop');
      bubble.offsetHeight;
      bubble.classList.add('bubble-pop');
    }
    if (window.MASCOT_API && window.MASCOT_API.react) window.MASCOT_API.react('speech');
    $('#bubble-tag').textContent = tag;
    $('#bubble-text').textContent = text;
    const actEl = $('#bubble-actions');
    if (actionsHtml) {
      actEl.innerHTML = actionsHtml;
      actEl.classList.remove('hidden');
    } else {
      actEl.innerHTML = '';
      actEl.classList.add('hidden');
    }
  }

  function launchDropFromCraft() {
    const target = state.craftTarget;
    state.crafting = false;
    state.craftProgress = 0;

    state.activeDrop = { ...target, daysActive: 0 };
    state.lastProdId = state.activeDrop.id;
    state.craftTarget = null;
    state.dropsCount += 1;

    state.hype = clamp(state.hype + target.format.hypeBonus);
    state.loyalty = clamp(state.loyalty + target.format.loyaltyMod);

    const strat = getBrandStrategy(state);
    if (strat.loyaltyPerDrop) state.loyalty = clamp(state.loyalty + strat.loyaltyPerDrop);
    if (strat.hypePerDrop) state.hype = clamp(state.hype + strat.hypePerDrop);
    shiftDNA(strat.dnaBias);
    if (target.isCultPrice) shiftDNA({ craft: 5, underground: 3 });
    if (target.format.id === 'hunt') shiftDNA({ underground: 4, avantgarde: 3 });

    // Скрытые системные флаги и износ качества от дешёвого цеха / выгорания
    if (!state.sys) state.sys = { overpriceFails: 0, qualityStreak: 0, factoriesUsed: [], mopedDelivered: 0, botsBanned: 0 };
    if (!state.sys.factoriesUsed.includes(state.factoryId)) state.sys.factoriesUsed.push(state.factoryId);
    if (target.effQuality >= 80) state.sys.qualityStreak += 1;
    else state.sys.qualityStreak = 0;

    if (state.factoryId === 'china_oem') {
      const qLoss = state.flags.includes('strict_nda') ? 1 : 4;
      state.quality = clamp(state.quality - qLoss);
      if (qLoss > 1) addNews('Цех', `Китай OEM снизил среднее качество бренда (-${qLoss}% Качество).`);
    }
    if (state.burnout >= CFG.threats.burnout) {
      state.quality = clamp(state.quality - 4);
      addNews('Студия', 'Выгорание команды привело к ошибкам в лекалах (-4% Качество).');
    }

    if (state.activeDrop.isCultPrice) {
      state.hype = clamp(state.hype + 6);
      state.loyalty = clamp(state.loyalty + 3);
      unlockAchievement('ach_cult_price');
      addNews('Культ', `Дорогая цена на ${state.activeDrop.name} сработала! Аудитория сметает редкий релиз.`);
      setBubble('Архив и культ', `Высокая цена на ${state.activeDrop.name} оправдана статусом и дефицитом!`);
    } else if (state.activeDrop.isBadOverprice) {
      state.sys.overpriceFails += 1;
      state.loyalty = clamp(state.loyalty - 10);
      state.hype = clamp(state.hype - 8);
      addNews('Провал', `Аудитория возмущена оверпрайсом на ${state.activeDrop.name}!`);
      setBubble('Провал', `Цена на ${state.activeDrop.name} не оправдана. Комьюнити хейтит дроп.`);
      if (window.MASCOT_API && window.MASCOT_API.react) window.MASCOT_API.react('overpriceFail');
    } else if (state.activeDrop.isDumping) {
      state.hype = clamp(state.hype - 4);
      addNews('Демпинг', `Слишком низкая цена на ${state.activeDrop.name} снизила статус бренда (-4% Хайп).`);
      setBubble('Дроп в эфире', `Релиз ${state.activeDrop.name} открыт, но демпинг цены ударил по престижу.`);
    } else {
      addNews('Релиз', `Дроп ${state.activeDrop.name} (${target.format.name}) вышел в продажу!`);
      setBubble('Дроп в эфире', `Релиз ${state.activeDrop.name} открыт! Формат: ${target.format.name}.`);
    }
    spawnFX('DROP LIVE!');
    if (state.activeDrop.isBadOverprice) {
      playSfx('fail');
    } else {
      playSfx('dropLaunch');
      if (window.MASCOT_API && window.MASCOT_API.react) {
        window.MASCOT_API.react('dropLaunch');
      }
    }
    if (state.activeDrawer === 'drops') renderDrawer();
  }

  function banBots() {
    if (state.gameOver || state.botAttackTicks <= 0) return;
    state.botAttackTicks = 0;
    if (state.sys) state.sys.botsBanned += 1;
    state.loyalty = clamp(state.loyalty + CFG.bots.banLoyalty);
    state.hype = clamp(state.hype + CFG.bots.banHype);
    addNews('Защита', 'Боты-реселлеры заблокированы вручную.');
    setBubble('Защита', 'Боты заблокированы, заказы достались живым людям.', '', true);
    spawnFX('Бот забанен');
    playSfx('banBots');
    if (window.MASCOT_API && window.MASCOT_API.react) window.MASCOT_API.react('banBots');
  }

  function performAction(actionId) {
    if (state.gameOver) return false;
    const act = CFG.actions[actionId];
    if (!act) return false;
    const cost = act.cost || 0;
    if (cost > 0 && state.cash < cost) {
      spawnFX('МАЛО БЮДЖЕТА');
      return false;
    }

    if (actionId === 'hire') {
      state.cash -= act.cost;
      state.designers += 1;
      state.burnout = clamp(state.burnout + act.burnout);
      addNews('Студия', `Нанят новый дизайнер (в команде ${state.designers}).`);
      setBubble('Студия', `Взяли ещё одного дизайнера (${state.designers}). Лекала пойдут быстрее.`);
      spawnFX('+1 дизайнер');
      playSfx('action');
    } else if (actionId === 'qc') {
      state.cash -= act.cost;
      state.quality = clamp(state.quality + act.quality);
      addNews('Цех', `Технолог усилил контроль качества: ${state.quality}%.`);
      setBubble('Технолог', `Контроль на фабрике усилен. Качество: ${state.quality}%.`);
      spawnFX(`+${act.quality}% качество`);
      playSfx('action');
    } else if (actionId === 'rest') {
      if (state.burnout < act.minBurnout) return false;
      state.cash -= act.cost;
      state.burnout = clamp(state.burnout + act.burnout);
      addNews('Студия', 'Дизайнеры перезагрузились. Усталость снижена.');
      setBubble('Студия', `Усталость упала до ${state.burnout}%. Готовы к новым дропам.`);
      spawnFX(`${act.burnout}% усталость`);
      playSfx('rest');
    } else if (actionId === 'b2b') {
      if (state.crafting || state.day < state.b2bCooldownUntilDay) return false;
      const b2bPay = state.flags.includes('took_bank_b2b') ? act.payBank : act.payBase;
      const b2bShort = fmtShort(b2bPay);
      state.cash += b2bPay;
      state.burnout = clamp(state.burnout + act.burnout);
      state.b2bCount += 1;
      state.b2bCooldownUntilDay = state.day + act.cooldownDays;
      if (state.b2bCount >= 2) {
        state.loyalty = clamp(state.loyalty + act.loyaltyPenalty);
        addNews('ihavefabrics', `Комьюнити ворчит из-за частых B2B-заказов (${act.loyaltyPenalty}% Комьюнити).`);
      } else {
        addNews('ihavefabrics', `Выполнен коммерческий дизайн-заказ (+${b2bShort}).`);
      }
      setBubble('ihavefabrics', `Сдали коммерческий проект: +${b2bShort} в кассу. Следующий заказ через ${act.cooldownDays} дней.`);
      spawnFX(`+${b2bShort}`);
      playSfx('action');
    } else if (actionId === 'moped') {
      state.cash -= act.cost;
      state.mopeds += 1;
      state.hype = clamp(state.hype + act.hype);
      addNews('Логистика', `На линию вышел ещё один мопед (всего ${state.mopeds}).`);
      setBubble('Логистика', `Выпустили на линию ещё один мопед (${state.mopeds}).`);
      spawnFX('+1 мопед');
      playSfx('turbo');
    } else if (actionId === 'turbo') {
      if (state.deliveryQueue <= 0) return false;
      state.cash -= act.cost;
      const sent = Math.min(state.deliveryQueue, act.clearQty);
      state.deliveryQueue -= sent;
      state.overloadDays = 0;
      state.loyalty = clamp(state.loyalty + act.loyalty);
      addNews('Логистика', `Экспресс-разгрузка: доставлено ${sent} заказов.`);
      setBubble('Логистика', `Срочно развезли ${sent} коробок. Очередь разгружена.`);
      spawnFX(`-${sent} шт.`);
      playSfx('turbo');
    } else if (actionId === 'hunt') {
      state.cash -= act.cost;
      state.hype = clamp(state.hype + act.hype);
      state.loyalty = clamp(state.loyalty + act.loyalty);
      addNews('Telegram', 'Проведена уличная охота по координатам из канала.');
      setBubble('Telegram', 'Скинули координаты в канал. Живой ажиотаж!');
      spawnFX(`+${act.hype}% хайп`);
      playSfx('action');
    } else if (actionId === 'shield') {
      if (state.botShield) return false;
      state.cash -= act.cost;
      state.botShield = true;
      state.botAttackTicks = 0;
      state.loyalty = clamp(state.loyalty + act.loyalty);
      addNews('Защита', 'Установлена постоянная защита от ботов-реселлеров.');
      setBubble('Защита', 'Боты больше не смогут скупать наши дропы.');
      spawnFX('Щит активен');
      playSfx('banBots');
    } else if (actionId === 'collab') {
      state.cash -= act.cost;
      state.hype = clamp(state.hype + act.hype);
      state.quality = clamp(state.quality + act.quality);
      addNews('Коллаб', `Запущена арт-коллаборация (+${act.hype}% Хайп).`);
      setBubble('Коллаб', 'Запустили совместный арт-проект. Охваты выросли!');
      spawnFX(`+${act.hype}% хайп`);
      playSfx('action');
    } else if (actionId === 'teaser') {
      state.cash -= act.cost;
      state.hype = clamp(state.hype + act.hype);
      addNews('Медиа', 'Выпущен загадочный тизер в Telegram.');
      spawnFX(`+${act.hype}% хайп`);
      playSfx('action');
    } else if (actionId === 'audit') {
      state.cash -= act.cost;
      state.quality = clamp(state.quality + act.quality);
      addNews('Цех', 'Проведена внеплановая проверка лекал и фурнитуры на фабрике.');
      spawnFX(`+${act.quality}% качество`);
      playSfx('action');
    }
    return true;
  }

  function getActiveThreats() {
    const list = [];
    const th = CFG.threats;
    const acts = CFG.actions;
    if (state.botAttackTicks > 0) {
      list.push({
        id: 't_bots',
        title: 'Атака ботов-реселлеров на сайт',
        desc: 'Высокий хайп без анти-бот защиты привлёк перекупщиков. Забаньте их!',
        btn: 'Забанить ботов',
        canAfford: true,
        action: banBots
      });
    }
    if (state.burnout >= th.burnout) {
      list.push({
        id: 't_burnout',
        title: `Творческое выгорание студии (${state.burnout}%)`,
        desc: 'Дизайнеры выдохлись: разработка концептов и лекал замедлилась вдвое.',
        btn: `Отпуск студии (${fmtShort(acts.rest.cost)})`,
        canAfford: state.cash >= acts.rest.cost,
        action: () => performAction('rest')
      });
    }
    if (state.deliveryQueue > th.queue) {
      list.push({
        id: 't_queue',
        title: `Коллапс доставки (${state.deliveryQueue} шт.)`,
        desc: `После ${CFG.limits.overloadGraceDays} дней задержки начнутся возвраты (-${fmtShort(CFG.limits.overloadFine)}/день) и падение комьюнити.`,
        btn: `Экспресс-вывоз (${fmtShort(acts.turbo.cost)})`,
        canAfford: state.cash >= acts.turbo.cost,
        action: () => performAction('turbo')
      });
    }
    if (state.hype < th.hypeLow) {
      list.push({
        id: 't_hype',
        title: `Опасное падение интереса (Хайп < ${th.hypeLow}%)`,
        desc: 'Аудитория забывает о бренде. Следующий дроп может не окупиться.',
        btn: `Тизер в Telegram (${fmtShort(acts.teaser.cost)})`,
        canAfford: state.cash >= acts.teaser.cost,
        action: () => performAction('teaser')
      });
    }
    if (state.quality < th.qualityLow) {
      list.push({
        id: 't_qc',
        title: `Критический уровень брака на фабрике (< ${th.qualityLow}%)`,
        desc: 'Покупатели недовольны пошивом. Необходим аудит производства.',
        btn: `Аудит фабрики (${fmtShort(acts.audit.cost)})`,
        canAfford: state.cash >= acts.audit.cost,
        action: () => performAction('audit')
      });
    }
    return list;
  }

  function updateStages() {
    const st = STAGES[Math.min(state.stageIdx, STAGES.length - 1)];
    const doneCount = st.goals.filter((g) => g.check(state)).length;

    $('#st-stage-name').textContent = state.won ? 'Все этапы пройдены' : st.name;
    $('#st-stage-pct').textContent = `${doneCount}/${st.goals.length}`;
    $('#st-steps').innerHTML = st.goals.map((g) => {
      const ok = g.check(state);
      return `<div class="st-row ${ok ? 'done' : ''}"><span>${ok ? uiIcon('check') : uiIcon('pending')}${g.label}</span><span>${ok ? 'Готово' : 'В процессе'}</span></div>`;
    }).join('');

    if (doneCount === st.goals.length && !state.won) {
      if (state.stageIdx < STAGES.length - 1) {
        // Переход на следующий этап — только если ещё не перешли на этот
        const nextIdx = state.stageIdx + 1;
        if (state._lastAdvancedToStage !== nextIdx) {
          state._lastAdvancedToStage = nextIdx;
          state.stageIdx = nextIdx;
          const nextSt = STAGES[state.stageIdx];
          // Открыть новые предложения этапа
          if (DATA.stageProposals[state.stageIdx] && !state.unlockedProposalStages.includes(state.stageIdx)) {
            state.unlockedProposalStages.push(state.stageIdx);
            state.proposals.push(...DATA.stageProposals[state.stageIdx].map((p) => ({ ...p })));
          }
          addNews('Этап', `Достигнут новый уровень: ${nextSt.name}! Появились новые предложения.`);
          setBubble('Новый этап', `Мы вышли на ${nextSt.name}. Во вкладке «Сводка» появились новые предложения.`);
          spawnFX('Новый этап!');
          playSfx('stageUp');
          playArenaLottie('clap', 3400, 'stage');
        }
      } else if (!state.won) {
        state.won = true;
        const hasBank = state.flags.includes('took_bank_b2b');
        const hasRefused = state.flags.includes('refused_bank');
        const hasMuseum = state.flags.includes('museum_collab');
        const hasForbes = state.flags.includes('mainstream_icon');
        const hasPhantom = state.flags.includes('cult_phantom');

        let styleSummary = 'Путь: Сбалансированный независимый бренд';
        if (hasBank && hasForbes) styleSummary = 'Путь: Крупный коммерческий дизайн-дом';
        else if (hasBank && hasPhantom) styleSummary = 'Путь: Двойная игра — корпорации и уличный фантом';
        else if (hasRefused && hasMuseum && hasPhantom) styleSummary = 'Путь: Абсолютный культ андеграунда и «Гаража»';
        else if (hasRefused && hasForbes) styleSummary = 'Путь: Независимый прорыв в Forbes';
        else if (hasRefused || hasPhantom) styleSummary = 'Путь: Культ андеграунда и .somewhere';
        else if (hasBank) styleSummary = 'Путь: Коммерческий дизайн-дом ihavefabrics';

        addNews('Финал', `Все этапы пройдены! ${styleSummary}.`);
        setBubble(
          'Культовый статус',
          `Все 4 этапа пройдены! (${styleSummary}). Зафиксируйте финал и получите паспорт .solutions или продолжайте игру.`,
          `<button class="btn-mini" id="bubble-passport-btn">Получить паспорт</button>`,
          true
        );
        const ppBtn = $('#bubble-passport-btn');
        if (ppBtn) ppBtn.addEventListener('click', () => openPassportModal());
        spawnFX('Культ .solutions');
        playSfx('win');
        playArenaLottie('celebrate', 4500, 'cult');
      }
    }
  }

  function setStatText(id, val) {
    const el = $(id);
    if (!el || el.textContent === val) return;
    el.textContent = val;
    const pill = el.closest('.stat-pill');
    if (pill) {
      pill.classList.remove('stat-pop');
      pill.offsetHeight;
      pill.classList.add('stat-pop');
    }
  }

  function renderHUD() {
    updateStages();
    checkAchievements();

    const fac = getFactory();
    const logis = getLogistics();
    const targetDays = state.profile?.targetDays || CFG.deadlines.defaultDays;
    $('#hud-day').textContent = `День ${String(state.day).padStart(2, '0')} / ${targetDays}`;
    setStatText('#hud-cash', fmtShort(state.cash));
    setStatText('#hud-hype', `${state.hype}%`);
    setStatText('#hud-quality', `${state.quality}%`);
    setStatText('#hud-loyalty', `${state.loyalty}%`);
    setStatText('#hud-burnout', `${state.burnout}%`);

    $('#sub-drops').textContent = state.activeDrop
      ? `Идёт дроп (${state.activeDrop.left} шт.)`
      : (state.crafting ? `Производство ${Math.round(state.craftProgress)}%` : `Дропов: ${state.dropsCount}`);
    $('#sub-team').textContent = `${fac.name} · Дизайнеры: ${state.designers}`;
    $('#sub-logistics').textContent = `${logis.name} · Очередь: ${state.deliveryQueue}`;
    $('#sub-community').textContent = `${getBrandStrategy(state).name} · ${state.loyalty}%`;

    const threats = getActiveThreats();
    const threatsSig = threats.map((t) => `${t.id}:${t.title}`).join('|');
    if (threatsSig !== lastThreatsSig) {
      lastThreatsSig = threatsSig;
      state.hubDirty = true;
    }
    const threatsCount = threats.length;
    $('#sub-hub').textContent = threatsCount > 0
      ? `Угроз: ${threatsCount} · Предложений: ${state.proposals.length}`
      : `Предложений: ${state.proposals.length} · Новостей: ${state.news.length}`;

    const pct = state.crafting ? Math.round(state.craftProgress) : (state.activeDrop ? 100 : 0);
    $('#studio-bar').style.width = `${pct}%`;

    let mascotMood = 'idle';
    if (state.gameOver) mascotMood = 'gameover';
    else if (state.botAttackTicks > 0) mascotMood = 'alert';
    else if (state.burnout >= 75) mascotMood = 'burnout';
    else if (state.crafting) mascotMood = 'craft';
    else if (state.activeDrop) mascotMood = 'drop';

    const arena = $('.mascot-arena');
    if (arena) arena.setAttribute('data-mood', mascotMood);

    if (window.MASCOT_API) {
      window.MASCOT_API.setMood(mascotMood, {
        burnout: state.burnout,
        hype: state.hype,
        loyalty: state.loyalty,
        speed: state.speed,
        cash: state.cash
      });
    }

    if (state.gameOver) {
      $('#char-status-text').textContent = 'Бренд закрыт · Сброс вверху';
    } else if (state.botAttackTicks > 0) {
      $('#char-status-text').textContent = 'Тревога: боты на сайте';
    } else if (state.burnout >= 80) {
      $('#char-status-text').textContent = `Выгорание студии (${state.burnout}%)`;
    } else if (state.activeDrop) {
      $('#char-status-text').textContent = `Дроп ${state.activeDrop.name}: ${state.activeDrop.left}/${state.activeDrop.total}`;
    } else if (state.crafting) {
      $('#char-status-text').textContent = `Цех (${fac.name}): ${pct}%`;
    } else {
      $('#char-status-text').textContent = `Усталость: ${state.burnout}% · Клик по маскоту — вдохновение`;
    }

    const achCount = (state.achievements || []).length;
    if ($('#sub-awards')) $('#sub-awards').textContent = `Открыто: ${achCount} / ${DATA.achievements.length}`;
  }

  function syncDrawerInPlace() {
    if (!state.activeDrawer) return;
    const fac = getFactory();
    const fmt = getFormat();

    if (state.activeDrawer === 'drops') {
      const btn = $('#d-launch');
      if (!btn) return;
      const prod = DATA.products.find((p) => p.id === state.selectedProdId);
      const unitCost = Math.round(prod.unitCost * fac.costMult * fmt.costMult);
      const upfrontCost = Math.round(unitCost * state.draftQty * fmt.upfrontMult);
      btn.disabled = state.gameOver || state.crafting || state.activeDrop || state.cash < upfrontCost;
      btn.textContent = state.activeDrop
        ? 'Идёт текущий дроп...'
        : state.crafting
          ? `Отшив (${Math.round(state.craftProgress)}%)`
          : `Заказать отшив (${fmtShort(upfrontCost)})`;
    } else if (state.activeDrawer === 'team') {
      const acts = CFG.actions;
      if ($('#d-hire')) $('#d-hire').disabled = state.gameOver || state.cash < acts.hire.cost;
      if ($('#d-qc')) $('#d-qc').disabled = state.gameOver || state.cash < acts.qc.cost;
      if ($('#d-rest')) $('#d-rest').disabled = state.gameOver || state.cash < acts.rest.cost || state.burnout < acts.rest.minBurnout;
      const b2b = $('#d-b2b');
      if (b2b) {
        const cd = Math.max(0, state.b2bCooldownUntilDay - state.day);
        b2b.disabled = state.gameOver || state.crafting || cd > 0;
        b2b.querySelector('span:first-child').textContent = cd > 0
          ? `Контракт ihavefabrics (ждать ${cd} дн.)`
          : acts.b2b.label;
      }
    } else if (state.activeDrawer === 'logistics') {
      const acts = CFG.actions;
      if ($('#d-moped')) $('#d-moped').disabled = state.gameOver || state.cash < acts.moped.cost;
      if ($('#d-turbo')) $('#d-turbo').disabled = state.gameOver || state.deliveryQueue === 0 || state.cash < acts.turbo.cost;
    } else if (state.activeDrawer === 'community') {
      const acts = CFG.actions;
      if ($('#d-hunt')) $('#d-hunt').disabled = state.gameOver || state.cash < acts.hunt.cost;
      if ($('#d-shield')) $('#d-shield').disabled = state.gameOver || state.botShield || state.cash < acts.shield.cost;
      if ($('#d-collab')) $('#d-collab').disabled = state.gameOver || state.cash < acts.collab.cost;
    } else if (state.activeDrawer === 'hub' && state.hubDirty) {
      state.hubDirty = false;
      renderHubDrawer($('#drawer-body'));
    }
  }

  const DRAWER_HERO_CFG = {
    drops: { lottie: 'drop', title: 'Дроп-студия .solutions', desc: 'Выбирай силуэт, тираж и формат релиза. Каждая коллекция влияет на хайп и статус бренда.' },
    team: { lottie: 'hand', title: 'Команда и производство', desc: 'Управляй дизайнерами, цехом и усталостью команды — от качества лекал зависит репутация.' },
    logistics: { lottie: 'delivery', title: 'Доставка и курьерская сеть', desc: 'Мопеды, СДЭК или точка .somewhere: следи за очередью заказов и скоростью развозки.' },
    community: { lottie: 'phone', title: 'Telegram-культ и анти-бот', desc: 'Прямой контакт с ядром аудитории, охота по координатам и защита релизов от реселлеров.' },
    hub: { lottie: 'handshake', title: 'Сделки, угрозы и лента', desc: 'Оперативная сводка студии: входящие коллаборации, кризисы и новости индустрии.' },
    awards: { lottie: 'award', title: 'Трофеи и наследие бренда', desc: 'Ключевые достижения .solutions — от первого солдаута до статуса культовой иконы.' }
  };
  let drawerHeroAnim = null;

  function mountDrawerHero(tab) {
    const body = $('#drawer-body');
    const cfg = DRAWER_HERO_CFG[tab];
    if (!body || !cfg) return;
    if (drawerHeroAnim) {
      drawerHeroAnim.destroy();
      drawerHeroAnim = null;
    }
    const oldHero = body.querySelector('.drawer-hero');
    if (oldHero) oldHero.remove();

    const hero = document.createElement('div');
    hero.className = 'drawer-hero';
    hero.innerHTML = `
      <div class="drawer-hero-anim"></div>
      <div class="drawer-hero-info">
        <div class="drawer-hero-title">${cfg.title}</div>
        <div class="drawer-hero-desc">${cfg.desc}</div>
      </div>
    `;
    body.prepend(hero);
    if (window.lottie) {
      const animBox = hero.querySelector('.drawer-hero-anim');
      drawerHeroAnim = window.lottie.loadAnimation({
        container: animBox,
        renderer: 'svg',
        loop: true,
        autoplay: true,
        ...lottieSourceOpts(cfg.lottie)
      });
      drawerHeroAnim.setSpeed(0.9);
      drawerHeroAnim.addEventListener('DOMLoaded', () => {
        requestAnimationFrame(() => animBox.classList.add('is-ready'));
      });
      // Fallback in case DOMLoaded already fired synchronously
      requestAnimationFrame(() => animBox.classList.add('is-ready'));
    }
  }

  function openDrawer(tab) {
    if (state.activeDrawer === tab) {
      closeDrawer();
      return;
    }
    state.activeDrawer = tab;
    document.querySelectorAll('.menu-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.panel === tab);
    });
    $('#drawer-panel').classList.remove('hidden');
    const bd = $('#drawer-backdrop');
    if (bd) bd.classList.add('visible');
    renderDrawer();
    playSfx('drawerOpen');
    evaluateOnboarding();
  }

  function closeDrawer() {
    if (!state.activeDrawer) return;
    state.activeDrawer = null;
    document.querySelectorAll('.menu-btn').forEach((b) => b.classList.remove('active'));
    $('#drawer-panel').classList.add('hidden');
    const bd = $('#drawer-backdrop');
    if (bd) bd.classList.remove('visible');
    playSfx('drawerClose');
    evaluateOnboarding();
  }

  function renderDrawer() {
    if (!state.activeDrawer) return;
    const body = $('#drawer-body');
    const fac = getFactory();
    const fmt = getFormat();

    if (state.activeDrawer === 'drops') {
      $('#drawer-title').textContent = 'Дропы и продукт';
      const prod = DATA.products.find((p) => p.id === state.selectedProdId);
      state.draftQty = Math.min(state.draftQty, fac.maxBatch);
      const ndaBonus = state.flags.includes('strict_nda') ? 3 : 0;
      const effQuality = clamp(state.quality + fac.qualityMod + ndaBonus);

      const calcDropMetrics = () => {
        const pr = CFG.pricing;
        const logis = getLogistics();
        const qty = state.draftQty;
        const unitCost = Math.round(prod.unitCost * fac.costMult * fmt.costMult);
        const totalCost = unitCost * qty;
        const upfrontCost = Math.round(totalCost * fmt.upfrontMult);
        const remainingUnitCost = fmt.upfrontMult < 1 ? Math.round(unitCost * (1 - fmt.upfrontMult)) : 0;

        const isHighPrice = state.draftPrice > prod.recPrice * (pr.highMult + getBrandStrategy(state).priceTolBonus);
        const isDumping = state.draftPrice < prod.recPrice * pr.dumpingMult;
        const isBelowCost = state.draftPrice <= unitCost + logis.costPerOrder;
        const isArchiveLuxury = isHighPrice && qty <= pr.archiveMaxQty && effQuality >= pr.archiveMinQual && state.hype >= pr.archiveMinHype;
        const isCultException = isHighPrice && ((state.loyalty >= pr.cultMinLoyalty && state.hype >= pr.cultMinHype) || state.flags.includes('cult_phantom') || state.flags.includes('museum_collab'));
        const isCultPrice = isArchiveLuxury || isCultException;
        const isBadOverprice = isHighPrice && !isCultPrice;
        const isRepeat = state.lastProdId === prod.id;
        const disabled = state.gameOver || state.crafting || state.activeDrop || state.cash < upfrontCost;

        let statusNote = '';
        if (isCultException && !isArchiveLuxury) {
          statusNote = `${uiIcon('star')}Исключение культа: высокая лояльность и статус заставляют аудиторию скупать даже дорогой дроп.`;
        } else if (isArchiveLuxury) {
          statusNote = `${uiIcon('spark')}Архивный люкс: малый тираж, качество и хайп оправдывают высокую цену.`;
        } else if (isBadOverprice) {
          statusNote = `${uiIcon('warn')}Риск оверпрайса: нужен тираж ≤${pr.archiveMaxQty} и качество ${pr.archiveMinQual}%+ (либо культовый статус ${pr.cultMinLoyalty}%+ комьюнити).`;
        }
        if (isDumping) {
          statusNote += (statusNote ? '<br>' : '') + `${uiIcon('warn')}Демпинг цены: слишком дёшево для бренда (-4% Хайп при запуске).`;
        }
        if (isBelowCost) {
          statusNote += (statusNote ? '<br>' : '') + `${uiIcon('warn')}Работа в минус: цена не покрывает себестоимость (${fmtMoney(unitCost)}) и доставку (${fmtMoney(logis.costPerOrder)}).`;
        }
        if (isRepeat) {
          statusNote += (statusNote ? '<br>' : '') + `${uiIcon('warn')}Повтор вещи подряд (-35% спроса).`;
        }
        if (remainingUnitCost > 0) {
          statusNote += (statusNote ? '<br>' : '') + `Предзаказ: с каждой продажи фабрике уйдёт ${fmtMoney(remainingUnitCost)}/шт. (70% себестоимости).`;
        }
        return { qty, unitCost, upfrontCost, remainingUnitCost, isCultPrice, isBadOverprice, isDumping, isRepeat, disabled, statusNote };
      };

      const m = calcDropMetrics();

      body.innerHTML = `
        <div class="pill-list">
          ${DATA.products.map((p) => `
            <button class="opt-pill ${p.id === state.selectedProdId ? 'active' : ''}" data-pid="${p.id}">${p.name}</button>
          `).join('')}
        </div>
        <div class="pill-list">
          ${DATA.dropFormats.map((f) => `
            <button class="opt-pill ${f.id === state.selectedFormatId ? 'active' : ''}" data-fmt="${f.id}">${f.name}</button>
          `).join('')}
        </div>
        <div class="hub-desc">${fmt.desc} · Цех: <strong>${fac.name}</strong> (кач. ${effQuality}%)</div>
        <div class="range-row">
          <span class="muted">Тираж: <strong id="d-qty-val">${m.qty} шт.</strong></span>
          <input id="d-qty" type="range" min="50" max="${fac.maxBatch}" step="50" value="${m.qty}" />
        </div>
        <div class="range-row">
          <span class="muted">Цена: <strong id="d-price-val">${fmtMoney(state.draftPrice)}</strong> (рек. ${fmtShort(prod.recPrice)})</span>
          <input id="d-price" type="range" min="${CFG.pricing.min}" max="${CFG.pricing.max}" step="${CFG.pricing.step}" value="${state.draftPrice}" />
        </div>
        <div id="d-note" class="hub-desc ${m.statusNote ? '' : 'hidden'}" style="color:var(--text); border-left:2px solid var(--accent); padding-left:8px;">${m.statusNote}</div>
        <button id="d-launch" class="btn-primary full-w" ${m.disabled ? 'disabled' : ''}>
          ${state.activeDrop ? 'Идёт текущий дроп...' : state.crafting ? `Отшив (${Math.round(state.craftProgress)}%)` : `Заказать отшив (${fmtShort(m.upfrontCost)})`}
        </button>
      `;

      const updateDropPreview = () => {
        const cur = calcDropMetrics();
        $('#d-qty-val').textContent = `${cur.qty} шт.`;
        $('#d-price-val').textContent = fmtMoney(state.draftPrice);
        const noteEl = $('#d-note');
        if (cur.statusNote) {
          noteEl.innerHTML = cur.statusNote;
          noteEl.classList.remove('hidden');
        } else {
          noteEl.innerHTML = '';
          noteEl.classList.add('hidden');
        }
        const btn = $('#d-launch');
        btn.disabled = cur.disabled;
        btn.textContent = state.activeDrop
          ? 'Идёт текущий дроп...'
          : state.crafting
            ? `Отшив (${Math.round(state.craftProgress)}%)`
            : `Заказать отшив (${fmtShort(cur.upfrontCost)})`;
      };

      body.querySelectorAll('[data-pid]').forEach((b) => {
        b.addEventListener('click', () => {
          state.selectedProdId = b.dataset.pid;
          const p = DATA.products.find((x) => x.id === state.selectedProdId);
          state.draftPrice = p.recPrice;
          renderDrawer();
        });
      });

      body.querySelectorAll('[data-fmt]').forEach((b) => {
        b.addEventListener('click', () => {
          state.selectedFormatId = b.dataset.fmt;
          renderDrawer();
        });
      });

      $('#d-qty').addEventListener('input', (e) => {
        state.draftQty = Number(e.target.value);
        updateDropPreview();
      });
      $('#d-price').addEventListener('input', (e) => {
        state.draftPrice = Number(e.target.value);
        updateDropPreview();
      });

      $('#d-launch').addEventListener('click', () => {
        const cur = calcDropMetrics();
        if (cur.disabled) return;
        state.cash -= cur.upfrontCost;
        state.crafting = true;
        state.craftProgress = 0;
        state.burnout = clamp(state.burnout + 7);

        state.craftTarget = {
          id: prod.id,
          name: prod.name,
          total: cur.qty,
          left: cur.qty,
          price: state.draftPrice,
          recPrice: prod.recPrice,
          remainingUnitCost: cur.remainingUnitCost,
          format: fmt,
          effQuality,
          isCultPrice: cur.isCultPrice,
          isBadOverprice: cur.isBadOverprice,
          isDumping: cur.isDumping,
          isRepeat: cur.isRepeat
        };

        addNews('Производство', `Лекала переданы в ${fac.name}: ${prod.name} (${cur.qty} шт., ${fmt.name}).`);
        setBubble('Производство', `Дизайнеры сдали лекала. ${fac.name} начал отшив ${prod.name}.`);
        spawnFX(`-${fmtShort(cur.upfrontCost)}`);
        playSfx('craftStart');
        if (state.speed === 0) setSpeed(1);
        renderHUD();
        renderDrawer();
        evaluateOnboarding();
      });
    }

    if (state.activeDrawer === 'team') {
      $('#drawer-title').textContent = 'Студия и фабрика';
      const acts = CFG.actions;
      const cd = Math.max(0, state.b2bCooldownUntilDay - state.day);
      const b2bPay = state.flags.includes('took_bank_b2b') ? acts.b2b.payBank : acts.b2b.payBase;
      const b2bShort = fmtShort(b2bPay);
      body.innerHTML = `
        <div class="hub-desc"><strong>Фабрика (кто шьёт тираж):</strong></div>
        <div class="pill-list">
          ${DATA.factories.map((f) => `
            <button class="opt-pill ${f.id === state.factoryId ? 'active' : ''}" data-fac="${f.id}" ${state.gameOver ? 'disabled' : ''}>${f.name}</button>
          `).join('')}
        </div>
        <div class="hub-desc">${fac.desc}</div>
        <button id="d-hire" class="act-btn" ${state.gameOver || state.cash < acts.hire.cost ? 'disabled' : ''}>
          <span>${acts.hire.label} (${fmtShort(acts.hire.cost)})</span>
          <span class="muted">${acts.hire.desc}</span>
        </button>
        <button id="d-qc" class="act-btn" ${state.gameOver || state.cash < acts.qc.cost ? 'disabled' : ''}>
          <span>${acts.qc.label} (${fmtShort(acts.qc.cost)})</span>
          <span class="muted">${acts.qc.desc}</span>
        </button>
        <button id="d-rest" class="act-btn" ${state.gameOver || state.cash < acts.rest.cost || state.burnout < acts.rest.minBurnout ? 'disabled' : ''}>
          <span>${acts.rest.label} (${fmtShort(acts.rest.cost)})</span>
          <span class="muted">${acts.rest.desc}</span>
        </button>
        <button id="d-b2b" class="act-btn" ${state.gameOver || state.crafting || cd > 0 ? 'disabled' : ''}>
          <span>${cd > 0 ? `Контракт ihavefabrics (ждать ${cd} дн.)` : acts.b2b.label}</span>
          <span class="muted">+${b2bShort}, +${acts.b2b.burnout}% Усталость, кулдаун ${acts.b2b.cooldownDays} дней</span>
        </button>
      `;

      body.querySelectorAll('[data-fac]').forEach((b) => {
        b.addEventListener('click', () => {
          if (state.gameOver) return;
          state.factoryId = b.dataset.fac;
          const nf = getFactory();
          state.draftQty = Math.min(state.draftQty, nf.maxBatch);
          addNews('Цех', `Подрядчик переключён на: ${nf.name}.`);
          renderHUD();
          renderDrawer();
        });
      });

      const bindTeamAct = (sel, actId) => {
        $(sel).addEventListener('click', () => {
          if (performAction(actId)) {
            renderHUD();
            renderDrawer();
          }
        });
      };
      bindTeamAct('#d-hire', 'hire');
      bindTeamAct('#d-qc', 'qc');
      bindTeamAct('#d-rest', 'rest');
      bindTeamAct('#d-b2b', 'b2b');
    }

    if (state.activeDrawer === 'logistics') {
      $('#drawer-title').textContent = 'Доставка и каналы';
      const acts = CFG.actions;
      const logis = getLogistics();
      body.innerHTML = `
        <div class="hub-desc"><strong>Канал доставки:</strong></div>
        <div class="pill-list">
          ${DATA.logisticsChannels.map((c) => `
            <button class="opt-pill ${c.id === state.logisticsId ? 'active' : ''}" data-log="${c.id}" ${state.gameOver ? 'disabled' : ''}>${c.name}</button>
          `).join('')}
        </div>
        <div class="hub-desc">${logis.desc} (${logis.costPerOrder} ₽/шт.)</div>
        <button id="d-moped" class="act-btn" ${state.gameOver || state.cash < acts.moped.cost ? 'disabled' : ''}>
          <span>${acts.moped.label} (${fmtShort(acts.moped.cost)})</span>
          <span class="muted">${acts.moped.desc}</span>
        </button>
        <button id="d-turbo" class="act-btn" ${state.gameOver || state.deliveryQueue === 0 || state.cash < acts.turbo.cost ? 'disabled' : ''}>
          <span>${acts.turbo.label} (${fmtShort(acts.turbo.cost)})</span>
          <span class="muted">${acts.turbo.desc}</span>
        </button>
      `;

      body.querySelectorAll('[data-log]').forEach((b) => {
        b.addEventListener('click', () => {
          if (state.gameOver) return;
          state.logisticsId = b.dataset.log;
          addNews('Логистика', `Канал доставки изменён на: ${getLogistics().name}.`);
          renderHUD();
          renderDrawer();
        });
      });

      $('#d-moped').addEventListener('click', () => {
        if (performAction('moped')) { renderHUD(); renderDrawer(); }
      });
      $('#d-turbo').addEventListener('click', () => {
        if (performAction('turbo')) { renderHUD(); renderDrawer(); }
      });
    }

    if (state.activeDrawer === 'community') {
      $('#drawer-title').textContent = 'Управление брендом и комьюнити';
      const acts = CFG.actions;
      const strat = getBrandStrategy(state);
      const dna = state.brand?.dna || { underground: 50, craft: 50, avantgarde: 50, media: 50 };
      const dnaLabels = [
        { k: 'underground', label: 'Андеграунд' },
        { k: 'craft', label: 'Крафт и люкс' },
        { k: 'avantgarde', label: 'Авангард' },
        { k: 'media', label: 'Медиа-шум' }
      ];
      body.innerHTML = `
        <div class="hub-desc"><strong>Позиционирование бренда:</strong></div>
        <div class="pill-list">
          ${DATA.brandStrategies.map((s) => `
            <button class="opt-pill ${s.id === strat.id ? 'active' : ''}" data-strat="${s.id}" ${state.gameOver ? 'disabled' : ''}>${s.name}</button>
          `).join('')}
        </div>
        <div class="hub-desc">${strat.desc}</div>
        <div class="dna-card">
          <div class="hub-meta"><span>ДНК бренда</span><span>${state.profile?.nickname || 'ANON'}</span></div>
          ${dnaLabels.map((d) => `
            <div class="dna-row">
              <span class="muted">${d.label}</span>
              <div class="dna-track"><div class="dna-fill" style="width:${dna[d.k]}%"></div></div>
              <strong>${dna[d.k]}%</strong>
            </div>
          `).join('')}
        </div>
        <button id="d-hunt" class="act-btn" ${state.gameOver || state.cash < acts.hunt.cost ? 'disabled' : ''}>
          <span>${acts.hunt.label} (${fmtShort(acts.hunt.cost)})</span>
          <span class="muted">${acts.hunt.desc}</span>
        </button>
        <button id="d-shield" class="act-btn" ${state.gameOver || state.botShield || state.cash < acts.shield.cost ? 'disabled' : ''}>
          <span>${state.botShield ? 'Анти-бот защита активна' : `${acts.shield.label} (${fmtShort(acts.shield.cost)})`}</span>
          <span class="muted">${acts.shield.desc}</span>
        </button>
        <button id="d-collab" class="act-btn" ${state.gameOver || state.cash < acts.collab.cost ? 'disabled' : ''}>
          <span>${acts.collab.label} (${fmtShort(acts.collab.cost)})</span>
          <span class="muted">${acts.collab.desc}</span>
        </button>
      `;

      body.querySelectorAll('[data-strat]').forEach((b) => {
        b.addEventListener('click', () => {
          if (state.gameOver) return;
          if (!state.brand) state.brand = { strategyId: b.dataset.strat, dna: { underground: 50, craft: 50, avantgarde: 50, media: 50 } };
          state.brand.strategyId = b.dataset.strat;
          const ns = getBrandStrategy(state);
          addNews('Бренд', `Стратегия бренда изменена на «${ns.name}».`);
          setBubble('Стратегия бренда', `Курс перестроен: ${ns.name}.`);
          renderHUD();
          renderDrawer();
        });
      });

      $('#d-hunt').addEventListener('click', () => {
        if (performAction('hunt')) { shiftDNA({ underground: 3, media: 3 }); renderHUD(); renderDrawer(); }
      });
      $('#d-shield').addEventListener('click', () => {
        if (performAction('shield')) { renderHUD(); renderDrawer(); }
      });
      $('#d-collab').addEventListener('click', () => {
        if (performAction('collab')) { shiftDNA({ avantgarde: 5, media: 4 }); renderHUD(); renderDrawer(); }
      });
    }

    if (state.activeDrawer === 'hub') {
      state.hubDirty = false;
      renderHubDrawer(body);
    }

    if (state.activeDrawer === 'awards') {
      $('#drawer-title').textContent = 'Награды и статусы';
      const unlocked = state.achievements || [];
      const visTags = state.flags
        .filter((f) => VISIBLE_FLAGS[f])
        .map((f) => `<span class="flag-tag">${VISIBLE_FLAGS[f]}</span>`);
      if (state.botShield) visTags.push('<span class="flag-tag">Анти-бот защита</span>');

      body.innerHTML = `
        ${(state.won || state.gameOver) ? `<button id="d-open-passport" class="btn-primary full-w" style="margin-bottom:10px;">Открыть паспорт .solutions</button>` : ''}
        <div class="hub-card">
          <div class="hub-meta"><span>Статусы бренда</span><span>${visTags.length} активно</span></div>
          <div class="flags-strip" style="border-top:none; padding-top:2px;">
            ${visTags.length ? visTags.join('') : '<span class="muted">Статусы появятся по ходу решений в событиях.</span>'}
          </div>
        </div>
        ${DATA.achievements.map((a) => {
        const ok = unlocked.includes(a.id);
        return `
            <div class="hub-card ${ok ? 'urgent' : ''}">
              <div class="hub-meta"><span>${ok ? 'Получено' : 'Закрыто'}</span><span>${a.reward}</span></div>
              <div class="hub-title">${a.title}</div>
              <div class="hub-desc">${a.desc}</div>
            </div>
          `;
      }).join('')}
      `;
      const ppOpenBtn = $('#d-open-passport');
      if (ppOpenBtn) ppOpenBtn.addEventListener('click', () => openPassportModal());
    }

    if (state.activeDrawer && state.activeDrawer !== 'hub') {
      mountDrawerHero(state.activeDrawer);
    }
  }

  function renderHubDrawer(body) {
    $('#drawer-title').textContent = 'Сводка и угрозы';
    const filters = [
      { id: 'all', label: 'Все' },
      { id: 'threats', label: 'Угрозы' },
      { id: 'proposals', label: 'Предложения' },
      { id: 'news', label: 'Новости' },
      { id: 'help', label: 'Помощь' }
    ];

    const threats = getActiveThreats();
    let cardsHtml = '';

    if (state.hubFilter === 'all' || state.hubFilter === 'threats') {
      if (threats.length === 0 && state.hubFilter === 'threats') {
        cardsHtml += `<div class="hub-card"><div class="hub-title">Угроз нет</div><div class="hub-desc">Все системы бренда работают стабильно.</div></div>`;
      } else {
        cardsHtml += threats.map((t) => `
          <div class="hub-card urgent">
            <div class="hub-meta"><span>Угроза</span><span>Требует реакции</span></div>
            <div class="hub-title">${t.title}</div>
            <div class="hub-desc">${t.desc}</div>
            <div class="hub-actions"><button class="btn-mini" data-threat="${t.id}" ${state.gameOver || !t.canAfford ? 'disabled' : ''}>${t.btn}</button></div>
          </div>
        `).join('');
      }
    }

    if (state.hubFilter === 'all' || state.hubFilter === 'proposals') {
      if (state.proposals.length === 0 && state.hubFilter === 'proposals') {
        cardsHtml += `<div class="hub-card"><div class="hub-title">Нет новых предложений</div><div class="hub-desc">Новые предложения откроются на следующем этапе.</div></div>`;
      } else {
        cardsHtml += state.proposals.map((p) => `
          <div class="hub-card">
            <div class="hub-meta"><span>Предложение</span><span>${(p.cash ?? 0) >= 0 ? (p.cash ? `+${fmtShort(p.cash)}` : '—') : fmtShort(p.cash)}</span></div>
            <div class="hub-title">${p.title}</div>
            <div class="hub-desc">${p.desc}</div>
            <div class="hub-actions">
              <button class="btn-mini" data-prop-ok="${p.id}" ${state.gameOver ? 'disabled' : ''}>Принять</button>
              <button class="opt-pill" data-prop-no="${p.id}" ${state.gameOver ? 'disabled' : ''}>Отклонить</button>
            </div>
          </div>
        `).join('');
      }
    }

    if (state.hubFilter === 'all' || state.hubFilter === 'news') {
      cardsHtml += state.news.slice(0, 10).map((n) => `
        <div class="hub-card">
          <div class="hub-meta"><span>${n.tag}</span><span>День ${String(n.day).padStart(2, '0')}</span></div>
          <div class="hub-desc">${n.text}</div>
        </div>
      `).join('');
    }

    if (state.hubFilter === 'help') {
      cardsHtml = `
        <div class="hub-card">
          <div class="hub-meta"><span>Справка</span><span>Индустрия и исключения</span></div>
          <div class="hub-title">Как устроен бренд .solutions</div>
          <div class="hub-desc">• Форматы дропа: Instock (сразу 100%), Предзаказ (30% старт, 70% после отшива), Охота (+10% хайпа, защита от ботов).</div>
          <div class="hub-desc">• Исключение оверпрайса: высокая цена работает при малом тираже и качестве ИЛИ при культовом статусе (Комьюнити ≥82% и Хайп ≥75%).</div>
          <div class="hub-desc">• Решения в событиях открывают уникальные сюжетные ветки (Музей «Гараж», Forbes, конфликт сцены).</div>
        </div>
      `;
      const ppOpenBtn = $('#d-open-passport');
      if (ppOpenBtn) ppOpenBtn.addEventListener('click', () => openPassportModal());
    }

    body.innerHTML = `
      <div class="hub-filters">
        ${filters.map((f) => `<button class="opt-pill ${state.hubFilter === f.id ? 'active' : ''}" data-hf="${f.id}">${f.label}</button>`).join('')}
      </div>
      ${cardsHtml}
    `;

    body.querySelectorAll('[data-hf]').forEach((b) => {
      b.addEventListener('click', () => {
        state.hubFilter = b.dataset.hf;
        renderHubDrawer(body);
      });
    });

    body.querySelectorAll('[data-threat]').forEach((b) => {
      b.addEventListener('click', () => {
        if (state.gameOver) return;
        const th = threats.find((x) => x.id === b.dataset.threat);
        if (th) {
          th.action();
          renderHUD();
          renderHubDrawer(body);
        }
      });
    });

    body.querySelectorAll('[data-prop-ok]').forEach((b) => {
      b.addEventListener('click', () => {
        if (state.gameOver) return;
        const p = state.proposals.find((x) => x.id === b.dataset.propOk);
        if (!p) return;
        if (p.cash < 0 && state.cash < Math.abs(p.cash)) {
          spawnFX('МАЛО БЮДЖЕТА');
          return;
        }
        state.cash += p.cash || 0;
        if (p.hype) state.hype = clamp(state.hype + p.hype);
        if (p.loyalty) state.loyalty = clamp(state.loyalty + p.loyalty);
        if (p.quality) state.quality = clamp(state.quality + p.quality);
        if (p.burnout) state.burnout = clamp(state.burnout + p.burnout);
        if (p.dna) shiftDNA(p.dna);
        if (p.setFlag && !state.flags.includes(p.setFlag)) state.flags.push(p.setFlag);
        state.proposals = state.proposals.filter((x) => x.id !== p.id);
        addNews('СДЕЛКА', `Принято предложение: ${p.title}.`);
        spawnFX('СДЕЛКА ПРИНЯТА');
        playSfx('action');
        renderHUD();
        renderHubDrawer(body);
      });
    });

    body.querySelectorAll('[data-prop-no]').forEach((b) => {
      b.addEventListener('click', () => {
        if (state.gameOver) return;
        state.proposals = state.proposals.filter((x) => x.id !== b.dataset.propNo);
        playSfx('reject');
        renderHUD();
        renderHubDrawer(body);
      });
    });

    mountDrawerHero('hub');
  }

  function tick() {
    if (state.speed === 0 || state.gameOver) return;
    state.day += 1;

    const dailyCost = calcDailyCost(state);
    state.cash -= dailyCost;

    if (!state.crafting && !state.activeDrop && state.day % 2 === 0) {
      state.burnout = clamp(state.burnout - 2);
    }

    let dropEndedThisTick = false;

    if (state.crafting && state.craftTarget) {
      const fac = getFactory();
      const burnoutMult = state.burnout >= CFG.threats.burnout ? 0.5 : 1;
      const qtyFactor = 110 / (60 + state.craftTarget.total * 0.35);
      state.craftProgress += (5 + state.designers * 3) * fac.speed * burnoutMult * qtyFactor;
      if (state.craftProgress >= 100) {
        launchDropFromCraft();
      }
    }

    if (state.activeDrop) {
      state.activeDrop.daysActive += 1;
      const rawRatio = state.activeDrop.recPrice / state.activeDrop.price;
      const priceFactor = Math.max(0.45, Math.min(1.55, rawRatio));
      const repeatMult = state.activeDrop.isRepeat ? 0.65 : 1;
      const priceTierMult = state.activeDrop.isCultPrice ? 1.25 : (state.activeDrop.isBadOverprice ? 0.25 : 1);
      const qualityMult = 0.6 + (state.activeDrop.effQuality / 100) * 0.6;
      const hiddenRepMult = (state.sys && state.sys.qualityStreak >= 3 ? 1.15 : 1) * (state.sys && state.sys.overpriceFails >= 2 ? 0.85 : 1);
      const branchMult = (state.flags.includes('office_meme') ? 1.1 : 1)
        * (state.flags.includes('mainstream_icon') ? 1.15 : 1)
        * (state.flags.includes('refused_bank') && state.activeDrop.format && state.activeDrop.format.id === 'hunt' ? 1.08 : 1);

      const diff = getDifficulty(state);
      const strat = getBrandStrategy(state);
      const demand = Math.max(
        2,
        Math.round((4 + state.hype * 0.14 + state.loyalty * 0.08) * priceFactor * repeatMult * priceTierMult * qualityMult * hiddenRepMult * branchMult * diff.demandMult * strat.demandMult)
      );

      const sold = Math.min(state.activeDrop.left, demand);
      const remPerUnit = state.activeDrop.remainingUnitCost || 0;
      if (sold > 0) {
        const netRev = sold * (state.activeDrop.price - remPerUnit);
        state.activeDrop.left -= sold;
        state.cash += netRev;
        state.deliveryQueue += sold;
        spawnFX(`${netRev >= 0 ? '+' : ''}${fmtShort(netRev)}`);
        if (window.MASCOT_API && window.MASCOT_API.react) window.MASCOT_API.react('sale');
      }

      // Охота защищена от ботов
      const isHunt = state.activeDrop.format && state.activeDrop.format.id === 'hunt';
      const botCfg = CFG.bots;
      let botSnipedOut = false;
      if (state.botAttackTicks > 0) {
        state.botAttackTicks -= 1;
        if (state.botAttackTicks === 0) {
          const sniped = Math.min(state.activeDrop.left, botCfg.snipeMax);
          if (sniped > 0) {
            state.activeDrop.left -= sniped;
            state.cash += sniped * (state.activeDrop.price - remPerUnit);
            state.deliveryQueue += sniped;
          }
          state.loyalty = clamp(state.loyalty + botCfg.loyaltyPenalty);
          state.hype = clamp(state.hype + botCfg.hypePenalty);
          addNews('Инцидент', `Боты скупили ${sniped} шт. дропа. Комьюнити в ярости (${botCfg.loyaltyPenalty}%).`);
          setBubble('Тревога', 'Боты-реселлеры скупили часть дропа. Лояльность упала.', '', true);
          if (state.activeDrop.left <= 0) botSnipedOut = true;
        }
      } else if (
        !isHunt &&
        !state.botShield &&
        state.hype >= (getDifficulty(state).botMinHype || botCfg.minHype) &&
        state.activeDrop.left > botCfg.minLeft &&
        state.activeDrop.daysActive >= 1 &&
        (state.day - (state.lastBotAttackDay || 0)) >= botCfg.cooldownDays
      ) {
        state.botAttackTicks = botCfg.attackTicks;
        state.lastBotAttackDay = state.day;
        playSfx('botAttack');
        if (window.MASCOT_API && window.MASCOT_API.react) window.MASCOT_API.react('botAttack');
        addNews('Угроза', 'Высокий хайп без защиты привлёк ботов-реселлеров!');
        setBubble(
          'Атака ботов',
          `Боты скупают дроп! Заблокируй их за ${botCfg.attackTicks} тика.`,
          `<button class="btn-mini" id="bubble-ban-btn">Забанить ботов</button>`,
          true
        );
        const banBtn = $('#bubble-ban-btn');
        if (banBtn) {
          banBtn.addEventListener('click', () => {
            banBots();
            renderHUD();
            syncDrawerInPlace();
          });
        }
      }

      if (state.activeDrop.left <= 0) {
        if (botSnipedOut) {
          addNews('Срыв дропа', `Остатки ${state.activeDrop.name} полностью выкупили боты.`);
          setBubble('Тревога', `Остатки ${state.activeDrop.name} выкупили боты-реселлеры. Солдаут не засчитан.`, '', true);
          playSfx('fail');
          if (window.MASCOT_API && window.MASCOT_API.react) window.MASCOT_API.react('badMove');
        } else {
          const soldOutHype = Math.max(3, Math.min(10, Math.round(state.activeDrop.total / 25)));
          state.hype = clamp(state.hype + soldOutHype);
          unlockAchievement('ach_first_soldout');
          addNews('Sold Out', `Полный солдаут ${state.activeDrop.name} (+${soldOutHype}% Хайп)!`);
          setBubble('Sold Out', `Полный солдаут ${state.activeDrop.name}! Хайп вырос на +${soldOutHype}%.`);
          playSfx('soldOut');
          playArenaLottie('celebrate', 3600, 'drop');
          if (window.MASCOT_API && window.MASCOT_API.react) window.MASCOT_API.react('dropLaunch');
        }
        state.activeDrop = null;
        state.botAttackTicks = 0;
        dropEndedThisTick = true;
        if (state.activeDrawer === 'drops') renderDrawer();
      } else if (state.activeDrop.daysActive >= CFG.limits.maxDropDays) {
        const unsold = state.activeDrop.left;
        addNews('Неликвид', `Дроп ${state.activeDrop.name} закрыт по сроку: ${unsold} шт. списано в архив.`);
        setBubble('Неликвид', `Срок дропа ${state.activeDrop.name} вышел. ${unsold} шт. остались нераспроданными.`);
        playSfx('fail');
        if (window.MASCOT_API && window.MASCOT_API.react) window.MASCOT_API.react('unsold');
        state.activeDrop = null;
        state.botAttackTicks = 0;
        dropEndedThisTick = true;
        if (state.activeDrawer === 'drops') renderDrawer();
      }
    }

    if (state.deliveryQueue > 0) {
      const logis = getLogistics();
      const cap = getLogisticsCapacity(state);
      const delivered = Math.min(state.deliveryQueue, cap);
      state.deliveryQueue -= delivered;
      state.cash -= delivered * logis.costPerOrder;
      if (logis.id === 'moped' && state.sys) state.sys.mopedDelivered += delivered;
      if (delivered > 0 && state.day % 3 === 0) {
        if (logis.hypeBonus > 0) state.hype = clamp(state.hype + Math.ceil(logis.hypeBonus / 2));
        if (logis.loyaltyBonus > 0) state.loyalty = clamp(state.loyalty + logis.loyaltyBonus);
      }
      if (logis.crowdThreshold && state.deliveryQueue > logis.crowdThreshold) {
        state.loyalty = clamp(state.loyalty - 1);
      }
    }

    const lim = CFG.limits;
    if (state.deliveryQueue > lim.overloadQueue) {
      state.overloadDays += 1;
      if (state.overloadDays >= lim.overloadGraceDays) {
        state.cash -= lim.overloadFine;
        state.loyalty = clamp(state.loyalty - lim.overloadLoyaltyLoss);
        addNews('ВОЗВРАТЫ', `Покупатели оформляют возвраты из-за задержки доставки (-${fmtShort(lim.overloadFine)}).`);
      }
    } else {
      state.overloadDays = 0;
    }

    if (state.day % 5 === 0 && !state.activeDrop && !state.crafting) {
      state.hype = clamp(state.hype - 1);
    }

    if (state.day % 4 === 0) {
      maybeProactiveRoast();
    }

    const targetDays = state.profile?.targetDays || CFG.deadlines.defaultDays;
    const seasonProgress = state.day / targetDays;
    const minEventGap = Math.max(3, Math.floor(targetDays / 8));
    const canTriggerEvent = !dropEndedThisTick
      && !state.activeEvent
      && state.botAttackTicks === 0
      && (state.day - (state.lastEventDay || 0)) >= minEventGap;

    if (canTriggerEvent) {
      const lastById = state.lastEventById || {};
      const ev = DATA.semanticEvents.find((e) => {
        if (e.repeatable) {
          const cd = Math.max(6, Math.round(targetDays * (e.cooldownRatio || 0.25)));
          const lastAt = lastById[e.id];
          if (typeof lastAt === 'number' && (state.day - lastAt) < cd) return false;
        } else if (state.seenEvents.includes(e.id)) {
          return false;
        }
        return e.condition(state, seasonProgress);
      });
      if (ev) triggerSemanticEvent(ev);
    }

    const deadlineReached = !state.won && state.day >= targetDays;
    if (state.cash < lim.bankruptCash || state.loyalty <= lim.minLoyalty || deadlineReached) {
      state.gameOver = true;
      setSpeed(0);
      playSfx('gameOver');
      const reason = state.cash < lim.bankruptCash
        ? `Кассовый разрыв: долги превысили ${fmtShort(lim.bankruptCash)}.`
        : state.loyalty <= lim.minLoyalty
          ? `Комьюнити отвернулось от бренда (Лояльность <= ${lim.minLoyalty}%).`
          : `Срок сезона (${targetDays} дн.) истёк. Этапы не завершены вовремя.`;
      addNews(deadlineReached ? 'Дедлайн' : 'Крах', reason);
      setBubble(deadlineReached ? 'Срок истёк' : 'Бренд закрыт', `${reason} Откройте паспорт или начните новый цикл.`, `<button class="btn-mini" id="bubble-gameover-pp">Открыть паспорт</button>`, true);
      const goBtn = $('#bubble-gameover-pp');
      if (goBtn) goBtn.addEventListener('click', () => openPassportModal());
      if (!state.passportShown) {
        state.passportShown = true;
        setTimeout(() => openPassportModal(), 650);
      }
    }

    renderHUD();
    syncDrawerInPlace();
    evaluateOnboarding();
    saveState();
  }

  function formatEventText(str) {
    const nick = state.profile?.nickname || 'ANON';
    const td = state.profile?.targetDays || CFG.deadlines.defaultDays;
    return String(str || '').replace(/\{nickname\}/g, nick).replace(/\{targetDays\}/g, String(td));
  }

  function triggerSemanticEvent(ev, isRestore = false) {
    setSpeed(0);
    const evTitle = formatEventText(ev.title);
    const evDesc = formatEventText(ev.desc);
    if (!isRestore) {
      if (!ev.repeatable && !state.seenEvents.includes(ev.id)) state.seenEvents.push(ev.id);
      state.lastEventDay = state.day;
      if (!state.lastEventById) state.lastEventById = {};
      state.lastEventById[ev.id] = state.day;
      state.activeEvent = ev;
      addNews('СОБЫТИЕ', evTitle);
      playSfx('event');
    }
    setBubble(
      ev.tag,
      `${evTitle}. ${evDesc}`,
      ev.choices.map((c, i) => {
        const cantAfford = c.fx && c.fx.cash < 0 && (state.cash + c.fx.cash) < CFG.limits.bankruptCash;
        return `<button class="btn-mini" data-bev="${i}" ${cantAfford ? 'disabled title="Недостаточно бюджета"' : ''}>${c.title}</button>`;
      }).join(''),
      true
    );

    $('#bubble-actions').querySelectorAll('[data-bev]').forEach((b) => {
      b.addEventListener('click', () => {
        if (state.gameOver) return;
        const ch = ev.choices[Number(b.dataset.bev)];
        if (ch.fx.cash) state.cash += ch.fx.cash;
        if (ch.fx.hype) state.hype = clamp(state.hype + ch.fx.hype);
        if (ch.fx.quality) state.quality = clamp(state.quality + ch.fx.quality);
        if (ch.fx.loyalty) state.loyalty = clamp(state.loyalty + ch.fx.loyalty);
        if (ch.fx.burnout) state.burnout = clamp(state.burnout + ch.fx.burnout);
        if (ch.fx.clearQueue) state.deliveryQueue = Math.max(0, state.deliveryQueue - ch.fx.clearQueue);
        if (ch.fx.dna) shiftDNA(ch.fx.dna);
        if (ch.setFlag && !state.flags.includes(ch.setFlag)) state.flags.push(ch.setFlag);
        state.activeEvent = null;
        playSfx('action');
        setBubble('.solutions', `Принято: «${ch.title}».`, '', true);
        setSpeed(1);
        renderHUD();
        syncDrawerInPlace();
        saveState();
      });
    });
  }

  $('#character-wrap').addEventListener('click', () => {
    if (state.gameOver) return;
    if (window.MASCOT_API && window.MASCOT_API.wasRecentDrag && window.MASCOT_API.wasRecentDrag()) return;
    if (state.crafting && state.craftTarget) {
      if ((state.lastMascotCraftDay || 0) < state.day) {
        state.lastMascotCraftDay = state.day;
        state.craftProgress = Math.min(100, state.craftProgress + 3);
        spawnFX('+3% ПОШИВ');
        if (state.craftProgress >= 100) {
          launchDropFromCraft();
        }
      }
    } else if (state.lastMascotHypeDay < state.day) {
      state.lastMascotHypeDay = state.day;
      state.hype = clamp(state.hype + 1);
      spawnFX('+1% ВДОХНОВЕНИЕ');
    } else {
      spawnFX('РАБОТАЕМ');
    }
    renderHUD();
    syncDrawerInPlace();
    evaluateOnboarding();
    saveState();
  });

  let lastCommentAt = 0;
  let lastRuleKey = '';
  let pokeEscalation = 0;
  let remarkSeq = 0;

  function buildSemanticRemark(kind) {
    const fac = getFactory();
    const logis = getLogistics();
    const dailyCost = calcDailyCost(state);
    const cap = getLogisticsCapacity(state);
    const cashDays = dailyCost > 0 ? Math.max(0, Math.floor(state.cash / dailyCost)) : 99;
    const isPoke = kind === 'angry_poke' || kind === 'roast_poke';
    const isAuto = kind === 'tick_auto' || kind === 'bored_auto' || kind === 'sad_auto' || kind === 'goofy_auto';

    // Deterministic semantic selector (no Math.random)
    const pick = (arr, salt = 0) => arr[(remarkSeq + state.day + pokeEscalation + salt) % arr.length];

    // Semantic lexicons keyed by severity & context
    const OPENERS = {
      poke_critical: [
        'Ты какого хуя в меня тычешь?!',
        'Блядь, палец убери от экрана!',
        'Хули ты меня трогаешь, у нас тут пиздец!',
        'Ты ебанулся тыкать, когда всё горит?!',
        'Отъебись от меня нахуй, смотри на цифры:'
      ],
      poke_mid: [
        'Хули ты тычешь?',
        'Заебал кликать, бля.',
        'Опять ты меня дрочишь?',
        'Палец не устал, ёпт?',
        'Слышь, хватит меня лапать —'
      ],
      poke_mild: [
        'Чё надо?',
        'Ну тыкай, тыкай, бля.',
        'Я тебе не кнопка «бабло», ёпт.',
        'Скучно стало или чё?'
      ],
      auto_critical: [
        'Пиздец,',
        'Блядь, проснись:',
        'Ну всё, приехали нахуй:',
        'Охуенно работаем, бля:',
        'Ёбаный рот,'
      ],
      auto_mid: [
        'Слышь,',
        'Хуйня какая-то:',
        'Бля, обрати внимание:',
        'Короче, пиздец намечается:',
        'Эй, фаундер, ёпт:'
      ]
    };

    const CLOSERS = {
      bot_attack: [
        'бань этих пидоров немедленно!',
        'жми бан нахуй, пока всё не вынесли!',
        'не тупи, блокируй ботов блядь!',
        'ебани защиту, иначе дроп уйдёт перекупам!'
      ],
      low_cash: [
        'запускай хоть что-то, иначе закроемся нахуй.',
        'поднимай бабки срочно, блядь.',
        'мы так реально по миру пойдём.',
        'хватит проёбывать бюджет, шевелись!'
      ],
      burnout: [
        'дай студии выдохнуть, садист ебучий.',
        'сбавь обороты нахуй, люди не железные.',
        'отдохни хоть тик, иначе качество сдохнет.',
        'перестань гнать цех в гроб, бля.'
      ],
      overprice: [
        'спустись на землю, не охуевай с прайсом.',
        'за такие бабки это даже мама твоя не купит.',
        'комьюнити уже ржёт над тобой, ёпт.',
        'перезапускай нормально, не жадничай блядь.'
      ],
      delivery_backlog: [
        'купи мопеды нахуй, люди шмот ждут!',
        'разгреби очередь, мы как Почта России блядь.',
        'найми курьеров, иначе лояльность улетит в пизду.',
        'логистика сдохла, шевелись ёпт!'
      ],
      reputation_low: [
        'чини лекала и комьюнити, не страдай хуйнёй.',
        'мы так бренд в помойку сольём нахуй.',
        'поднимай качество, бля, иначе никто не вернётся.',
        'пора спасать репутацию, а не ебланить.'
      ],
      no_shield: [
        'ставь анти-бота нахуй, пока не поздно!',
        'купи защиту, блядь, реселлеры уже на низком старте.',
        'без щита следующий дроп вынесут к хуям.'
      ],
      idle: [
        'запускай крафт, хватит ебланить!',
        'мы деньги в унитаз спускаем каждый день, бля.',
        'иди в «Дропы», не сиди как хуй на блюде.',
        'студия простаивает, шевели жопой ёпт!'
      ]
    };

    // Build semantic issues from live state
    const issues = [];

    if (state.botAttackTicks > 0) {
      const dName = state.activeDrop ? `«${state.activeDrop.name}»` : 'дроп';
      issues.push({
        key: 'bot_attack',
        sev: 100,
        facts: [
          `боты скупают ${dName}, осталось ${state.botAttackTicks} тик(а)`,
          `перекупы выносят ${dName} — через ${state.botAttackTicks} тик. всё сольют`,
          `на ${dName} налетели боты (${state.botAttackTicks} тик. до пиздеца)`
        ]
      });
    }

    if (state.cash < 140000 || cashDays <= 6) {
      issues.push({
        key: 'low_cash',
        sev: 90,
        facts: state.activeDrop
          ? [
            `в кассе ${fmtShort(state.cash)}, при расходе ${fmtShort(dailyCost)}/день жить ${cashDays} дн.`,
            `осталось ${fmtShort(state.cash)} (${cashDays} дн. до нуля), вся надежда на «${state.activeDrop.name}»`
          ]
          : [
            `бюджет ${fmtShort(state.cash)} — это ${cashDays} дн. до кассового разрыва, а цех пустой`,
            `на счету ${fmtShort(state.cash)}, расход ${fmtShort(dailyCost)}/день, и ноль дропов`
          ]
      });
    }

    if (state.burnout >= CFG.threats.burnout) {
      issues.push({
        key: 'burnout',
        sev: 82,
        facts: [
          `усталость ${state.burnout}% — цех «${fac.name}» уже в хлам`,
          `выгорание ${state.burnout}%, дизайнеры (${state.designers} чел.) на грани бунта`,
          `студия выжата на ${state.burnout}%${state.crafting ? ', а ты ещё и отшив гонишь' : ''}`
        ]
      });
    }

    if (state.activeDrop && state.activeDrop.isBadOverprice) {
      issues.push({
        key: 'overprice',
        sev: 78,
        facts: [
          `ценник ${fmtMoney(state.activeDrop.price)} за «${state.activeDrop.name}» — полный неадекват`,
          `«${state.activeDrop.name}» по ${fmtMoney(state.activeDrop.price)} тупо никто не берёт`
        ]
      });
    }

    if (state.deliveryQueue >= Math.max(25, cap * 2)) {
      issues.push({
        key: 'delivery_backlog',
        sev: 72,
        facts: [
          `в очереди ${state.deliveryQueue} заказов при мощности ${cap}/день`,
          `${state.deliveryQueue} посылок висят на «${logis.name}»${state.overloadDays > 0 ? ` (просрочка ${state.overloadDays} дн.)` : ''}`
        ]
      });
    }

    if (state.loyalty <= 40 || state.quality <= 48) {
      issues.push({
        key: 'reputation_low',
        sev: 68,
        facts: [
          `лояльность ${state.loyalty}%, качество ${state.quality}%`,
          `репутация в жопе: лояльность ${state.loyalty}% и качество ${state.quality}%`
        ]
      });
    }

    if (state.hype >= CFG.bots.minHype && !state.botShield) {
      issues.push({
        key: 'no_shield',
        sev: 60,
        facts: [
          `хайп ${state.hype}%, а анти-бота до сих пор нет`,
          `при хайпе ${state.hype}% без защиты реселлеры нас выебут`
        ]
      });
    }

    if (!state.crafting && !state.activeDrop && state.day >= 3) {
      issues.push({
        key: 'idle',
        sev: 55,
        facts: [
          `день ${state.day}, в цеху тишина, а ${fmtShort(dailyCost)}/день капает`,
          `ни крафта, ни дропа на ${state.day}-й день — просто жжём ${fmtShort(dailyCost)} в день`
        ]
      });
    }

    issues.sort((a, b) => b.sev - a.sev);
    let chosen = issues[0] || null;
    if (chosen && chosen.key === lastRuleKey && issues.length > 1) {
      chosen = issues[1];
    }

    if (isAuto && kind === 'tick_auto' && !chosen) {
      return null;
    }

    remarkSeq += 1;
    let key = chosen ? chosen.key : 'healthy';
    let text = '';

    if (chosen) {
      const isCrit = chosen.sev >= 80;
      const opener = isPoke
        ? pick(isCrit ? OPENERS.poke_critical : OPENERS.poke_mid, 1)
        : pick(isCrit ? OPENERS.auto_critical : OPENERS.auto_mid, 2);
      const fact = pick(chosen.facts, 3);
      const closer = pick(CLOSERS[chosen.key], 5);
      text = `${opener} ${fact} — ${closer}`;
    } else if (state.crafting && isPoke) {
      key = 'crafting_poke';
      const pName = state.craftTarget?.name || 'дроп';
      const opener = pick(OPENERS.poke_mid, 1);
      text = `${opener} я тут «${pName}» на ${Math.round(state.craftProgress)}% дошиваю, не заёбывай.`;
    } else if (state.activeDrop) {
      key = 'active_drop';
      text = isPoke
        ? `${pick(OPENERS.poke_mild, 1)} «${state.activeDrop.name}» в эфире (${state.activeDrop.left}/${state.activeDrop.total} шт.), в очереди ${state.deliveryQueue}. Не мешай, бля.`
        : `«${state.activeDrop.name}» продаётся: осталось ${state.activeDrop.left} шт., в очереди ${state.deliveryQueue}.`;
    } else {
      text = isPoke
        ? `${pick(OPENERS.poke_mild, 1)} День ${state.day}, касса ${fmtShort(state.cash)}, хайп ${state.hype}%.`
        : `День ${state.day}: касса ${fmtShort(state.cash)}, хайп ${state.hype}%. Можно готовить следующий ход.`;
    }

    if (key === lastRuleKey && isPoke) {
      pokeEscalation += 1;
      if (pokeEscalation >= 2) {
        const esc = pick(['Блядь, я повторяю:', 'Сука, до тебя не доходит?', 'Ещё раз для тупых:'], 7);
        text = `${esc} ${text.charAt(0).toLowerCase()}${text.slice(1)}`;
      }
    } else {
      pokeEscalation = 0;
      lastRuleKey = key;
    }

    return text;
  }

  function maybeProactiveRoast() {
    const now = performance.now();
    if (now - lastCommentAt < 9000 || state.gameOver || state.activeEvent) return;
    const text = buildSemanticRemark('tick_auto');
    if (!text) return;
    lastCommentAt = now;
    setBubble('.solutions', text);
  }

  if (window.MASCOT_API && window.MASCOT_API.onComment) {
    window.MASCOT_API.onComment((kind) => {
      const now = performance.now();
      if (now - lastCommentAt < 2800 || state.gameOver) return;
      const text = buildSemanticRemark(kind);
      if (!text) return;
      lastCommentAt = now;
      setBubble('.solutions', text);
    });
  }

  document.addEventListener('click', (e) => {
    if (e.target.closest('button') && window.MASCOT_API && window.MASCOT_API.touch) {
      window.MASCOT_API.touch();
    }
  });

  document.querySelectorAll('.menu-btn').forEach((b) => {
    b.addEventListener('click', () => {
      openDrawer(b.dataset.panel);
      if (window.MASCOT_API && window.MASCOT_API.react) window.MASCOT_API.react('thinking');
    });
    b.addEventListener('mouseenter', () => {
      if (!window.MASCOT_API || !window.MASCOT_API.setLookTarget) return;
      const isLeft = b.classList.contains('node-left');
      const idx = Array.from(b.parentElement.children).indexOf(b);
      window.MASCOT_API.setLookTarget(isLeft ? -0.95 : 0.95, (idx - 1) * 0.55, 850);
    });
  });
  $('#drawer-close').addEventListener('click', closeDrawer);
  const drawerBd = $('#drawer-backdrop');
  if (drawerBd) drawerBd.addEventListener('click', closeDrawer);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDrawer();
  });

  function setSpeed(s) {
    if (s > 0 && (state.gameOver || state.activeEvent)) {
      if (state.activeEvent) spawnFX('СНАЧАЛА ВЫБОР');
      s = 0;
    }
    state.speed = s;
    [0, 1, 2].forEach((n) => $(`#spd-${n}`).classList.toggle('active', n === s));
    if (timer) clearInterval(timer);
    if (s > 0) timer = setInterval(tick, s === 2 ? 1150 : 2200);
  }

  $('#spd-0').addEventListener('click', () => { playSfx('speed', { speed: 0 }); setSpeed(0); });
  $('#spd-1').addEventListener('click', () => { playSfx('speed', { speed: 1 }); setSpeed(1); });
  $('#spd-2').addEventListener('click', () => { playSfx('speed', { speed: 2 }); setSpeed(2); evaluateOnboarding(); });

  const soundBtn = $('#btn-sound');
  const audioPopover = $('#audio-popover');
  const sfxToggleBtn = $('#btn-sfx-toggle');
  const sfxStateEl = $('#sfx-state');
  const bgmMuteBtn = $('#btn-bgm-mute');
  const bgmStateEl = $('#bgm-state');
  const bgmVolLabel = $('#bgm-vol-label');
  const bgmDownBtn = $('#btn-bgm-down');
  const bgmUpBtn = $('#btn-bgm-up');

  const syncSoundBtn = () => {
    if (!soundBtn || !window.SOUND_API) return;
    const sfxOff = window.SOUND_API.isMuted() || window.SOUND_API.isSfxMuted();
    const bgmOff = window.SOUND_API.isMuted() || window.SOUND_API.isBgmMuted();
    const allOff = sfxOff && bgmOff;
    soundBtn.classList.toggle('muted', allOff);
    soundBtn.querySelector('.sound-on').classList.toggle('hidden', allOff);
    soundBtn.querySelector('.sound-off').classList.toggle('hidden', !allOff);
    if (sfxStateEl) {
      sfxStateEl.textContent = sfxOff ? 'Выкл' : 'Вкл';
      sfxStateEl.classList.toggle('is-off', sfxOff);
    }
  };

  const syncBgmBtn = () => {
    if (!window.SOUND_API) return;
    const off = window.SOUND_API.isMuted() || window.SOUND_API.isBgmMuted();
    const volPct = Math.round(window.SOUND_API.getBgmVolume() * 100);
    if (bgmStateEl) {
      bgmStateEl.textContent = off ? 'Выкл' : 'Вкл';
      bgmStateEl.classList.toggle('is-off', off);
    }
    if (bgmVolLabel) bgmVolLabel.textContent = `${volPct}%`;
  };

  if (soundBtn && audioPopover) {
    syncSoundBtn();
    syncBgmBtn();
    soundBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = audioPopover.classList.contains('hidden');
      audioPopover.classList.toggle('hidden', !willOpen);
      soundBtn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    });
    audioPopover.addEventListener('click', (e) => e.stopPropagation());
    document.addEventListener('click', () => {
      if (!audioPopover.classList.contains('hidden')) {
        audioPopover.classList.add('hidden');
        soundBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  if (sfxToggleBtn) {
    sfxToggleBtn.addEventListener('click', () => {
      if (window.SOUND_API) window.SOUND_API.toggleSfxMute();
      syncSoundBtn();
      syncBgmBtn();
    });
  }

  if (bgmMuteBtn) {
    bgmMuteBtn.addEventListener('click', () => {
      if (!window.SOUND_API) return;
      window.SOUND_API.toggleBgmMute();
      syncSoundBtn();
      syncBgmBtn();
    });
  }
  if (bgmDownBtn) {
    bgmDownBtn.addEventListener('click', () => {
      if (!window.SOUND_API) return;
      window.SOUND_API.stepBgmVolume(-0.03);
      syncBgmBtn();
    });
  }
  if (bgmUpBtn) {
    bgmUpBtn.addEventListener('click', () => {
      if (!window.SOUND_API) return;
      window.SOUND_API.stepBgmVolume(0.03);
      syncBgmBtn();
    });
  }

  $('#btn-theme').addEventListener('click', () => {
    const h = document.documentElement;
    h.setAttribute('data-theme', h.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  });

  // ── 10 ENDINGS + DYNAMIC .SOLUTIONS PASSPORT ──────────────────────────
  function resolveEnding(s = state) {
    const sorted = [...DATA.endings].sort((a, b) => b.priority - a.priority);
    return sorted.find((e) => e.match(s)) || DATA.endings[DATA.endings.length - 1];
  }

  function calcPassportGrade(s, ending) {
    if (ending.id === 'bankrupt_shadow' || ending.id === 'community_exile') return 'F';
    if (ending.id === 'burnout_collapse') return 'C';
    const diff = getDifficulty(s);
    const targetDays = s.profile?.targetDays || CFG.deadlines.defaultDays;
    const timeBonus = s.day <= targetDays ? 14 : -Math.min(18, Math.round((s.day - targetDays) * 0.8));
    const raw = (s.hype * 0.25 + s.quality * 0.28 + s.loyalty * 0.28 + Math.min(30, s.cash / 200000) + timeBonus) * diff.scoreMult;
    if (raw >= 105 && s.day <= targetDays) return 'S+';
    if (raw >= 88) return 'S';
    if (raw >= 72) return 'A';
    if (raw >= 56) return 'B';
    return 'C';
  }

  function buildSerial(s, ending) {
    const nick = (s.profile?.nickname || 'ANON').toUpperCase().replace(/[^A-Z0-9А-Я]/g, '').slice(0, 6) || 'ANON';
    let hash = 0;
    const seed = `${nick}:${ending.id}:${s.day}:${s.dropsCount}:${s.profile?.difficulty || 'std'}`;
    for (let i = 0; i < seed.length; i += 1) {
      hash = (hash * 31 + seed.charCodeAt(i)) % 9999;
    }
    return `SO1UT1ON5-${String(hash).padStart(4, '0')}`;
  }

  function getDominantDNA(s = state) {
    const dna = s.brand?.dna || { underground: 50, craft: 50, avantgarde: 50, media: 50 };
    const labels = { underground: 'Андеграунд', craft: 'Крафт', avantgarde: 'Авангард', media: 'Медиа' };
    let bestK = 'underground';
    Object.keys(labels).forEach((k) => {
      if ((dna[k] || 0) > (dna[bestK] || 0)) bestK = k;
    });
    return `${labels[bestK]} ${dna[bestK] || 50}%`;
  }

  let passportLottieAnim = null;
  let passportBaseJson = null;

  function hexToLottieRgba(hex) {
    const clean = String(hex || '#111111').replace('#', '');
    const n = parseInt(clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean, 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255, 1];
  }

  function recolorLottieNode(node, theme) {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) {
      node.forEach((item) => recolorLottieNode(item, theme));
      return;
    }
    if ((node.ty === 'fl' || node.ty === 'st') && node.c && Array.isArray(node.c.k) && typeof node.c.k[0] === 'number') {
      const lum = node.c.k[0] * 0.299 + node.c.k[1] * 0.587 + node.c.k[2] * 0.114;
      if (lum > 0.85) node.c.k = hexToLottieRgba(theme.card);
      else if (lum < 0.12) node.c.k = hexToLottieRgba(theme.ink);
      else if (lum < 0.45) node.c.k = hexToLottieRgba(theme.accent);
      else node.c.k = hexToLottieRgba(theme.foil);
    }
    Object.keys(node).forEach((k) => {
      if (k !== 'c' && typeof node[k] === 'object') recolorLottieNode(node[k], theme);
    });
  }

  // Pure Lottie ty:4 geometric vector glyphs (0-10 x 0-14 grid) — zero <text> overlays!
  const VECTOR_GLYPHS = {
    A: [[[0,14],[5,0],[10,14]], [[2,9],[8,9]]],
    B: [[[0,14],[0,0],[6,0],[9,2],[9,5],[6,7],[0,7]], [[6,7],[9,9],[9,12],[6,14],[0,14]]],
    C: [[[9,2],[6,0],[3,0],[0,3],[0,11],[3,14],[6,14],[9,12]]],
    D: [[[0,14],[0,0],[6,0],[9,3],[9,11],[6,14],[0,14]]],
    E: [[[9,0],[0,0],[0,14],[9,14]], [[0,7],[7,7]]],
    F: [[[9,0],[0,0],[0,14]], [[0,7],[7,7]]],
    G: [[[9,2],[6,0],[3,0],[0,3],[0,11],[3,14],[7,14],[9,11],[9,8],[5,8]]],
    H: [[[0,0],[0,14]], [[9,0],[9,14]], [[0,7],[9,7]]],
    I: [[[2,0],[7,0]], [[4.5,0],[4.5,14]], [[2,14],[7,14]]],
    J: [[[8,0],[8,11],[5,14],[2,14],[0,11]]],
    K: [[[0,0],[0,14]], [[9,0],[0,7],[9,14]]],
    L: [[[0,0],[0,14],[9,14]]],
    M: [[[0,14],[0,0],[5,8],[10,0],[10,14]]],
    N: [[[0,14],[0,0],[9,14],[9,0]]],
    O: [[[3,0],[6,0],[9,3],[9,11],[6,14],[3,14],[0,11],[0,3],[3,0]]],
    P: [[[0,14],[0,0],[6,0],[9,2],[9,5],[6,7],[0,7]]],
    Q: [[[3,0],[6,0],[9,3],[9,11],[6,14],[3,14],[0,11],[0,3],[3,0]], [[6,10],[10,14]]],
    R: [[[0,14],[0,0],[6,0],[9,2],[9,5],[6,7],[0,7]], [[5,7],[9,14]]],
    S: [[[9,2],[6,0],[3,0],[0,2],[0,5],[3,7],[6,7],[9,9],[9,12],[6,14],[3,14],[0,12]]],
    T: [[[0,0],[9,0]], [[4.5,0],[4.5,14]]],
    U: [[[0,0],[0,11],[3,14],[6,14],[9,11],[9,0]]],
    V: [[[0,0],[4.5,14],[9,0]]],
    W: [[[0,0],[2.5,14],[5,6],[7.5,14],[10,0]]],
    X: [[[0,0],[9,14]], [[9,0],[0,14]]],
    Y: [[[0,0],[4.5,7],[9,0]], [[4.5,7],[4.5,14]]],
    Z: [[[0,0],[9,0],[0,14],[9,14]]],
    '0': [[[3,0],[6,0],[9,3],[9,11],[6,14],[3,14],[0,11],[0,3],[3,0]], [[1,11],[8,3]]],
    '1': [[[2,3],[5,0],[5,14]], [[2,14],[8,14]]],
    '2': [[[0,3],[3,0],[6,0],[9,3],[9,6],[0,14],[9,14]]],
    '3': [[[0,2],[3,0],[6,0],[9,2],[9,5],[6,7],[4,7]], [[6,7],[9,9],[9,12],[6,14],[3,14],[0,12]]],
    '4': [[[7,14],[7,0],[0,9],[9,9]]],
    '5': [[[9,0],[0,0],[0,6],[6,6],[9,8],[9,12],[6,14],[2,14],[0,12]]],
    '6': [[[8,2],[6,0],[3,0],[0,3],[0,11],[3,14],[6,14],[9,11],[9,8],[6,6],[0,6]]],
    '7': [[[0,0],[9,0],[3,14]]],
    '8': [[[3,0],[6,0],[9,2],[9,5],[6,7],[3,7],[0,5],[0,2],[3,0]], [[3,7],[0,9],[0,12],[3,14],[6,14],[9,12],[9,9],[6,7]]],
    '9': [[[9,8],[3,8],[0,5],[0,2],[3,0],[6,0],[9,3],[9,11],[6,14],[3,14],[1,12]]],
    'А': [[[0,14],[5,0],[10,14]], [[2,9],[8,9]]],
    'Б': [[[8,0],[0,0],[0,14],[6,14],[9,11],[9,8],[6,6],[0,6]]],
    'В': [[[0,14],[0,0],[6,0],[9,2],[9,5],[6,7],[0,7]], [[6,7],[9,9],[9,12],[6,14],[0,14]]],
    'Г': [[[0,14],[0,0],[9,0]]],
    'Д': [[[1,11],[3,0],[8,0],[8,11]], [[0,14],[0,11],[9,11],[9,14]]],
    'Е': [[[9,0],[0,0],[0,14],[9,14]], [[0,7],[7,7]]],
    'Ё': [[[9,0],[0,0],[0,14],[9,14]], [[0,7],[7,7]], [[2,-2],[3,-2]], [[6,-2],[7,-2]]],
    'Ж': [[[0,0],[9,14]], [[9,0],[0,14]], [[4.5,0],[4.5,14]]],
    'З': [[[0,2],[3,0],[6,0],[9,2],[9,5],[6,7],[4,7]], [[6,7],[9,9],[9,12],[6,14],[3,14],[0,12]]],
    'И': [[[0,0],[0,14],[9,0],[9,14]]],
    'Й': [[[0,0],[0,14],[9,0],[9,14]], [[3,-2],[6,-2]]],
    'К': [[[0,0],[0,14]], [[9,0],[0,7],[9,14]]],
    'Л': [[[0,14],[2,0],[9,0],[9,14]]],
    'М': [[[0,14],[0,0],[5,8],[10,0],[10,14]]],
    'Н': [[[0,0],[0,14]], [[9,0],[9,14]], [[0,7],[9,7]]],
    'О': [[[3,0],[6,0],[9,3],[9,11],[6,14],[3,14],[0,11],[0,3],[3,0]]],
    'П': [[[0,14],[0,0],[9,0],[9,14]]],
    'Р': [[[0,14],[0,0],[6,0],[9,2],[9,5],[6,7],[0,7]]],
    'С': [[[9,2],[6,0],[3,0],[0,3],[0,11],[3,14],[6,14],[9,12]]],
    'Т': [[[0,0],[9,0]], [[4.5,0],[4.5,14]]],
    'У': [[[0,0],[4.5,7],[9,0]], [[4.5,7],[2,14]]],
    'Ф': [[[4.5,0],[4.5,14]], [[3,3],[6,3],[9,5],[9,9],[6,11],[3,11],[0,9],[0,5],[3,3]]],
    'Х': [[[0,0],[9,14]], [[9,0],[0,14]]],
    'Ц': [[[0,0],[0,12],[8,12],[8,0]], [[8,12],[9.5,14]]],
    'Ч': [[[0,0],[0,7],[9,7]], [[9,0],[9,14]]],
    'Ш': [[[0,0],[0,14],[10,14],[10,0]], [[5,0],[5,14]]],
    'Щ': [[[0,0],[0,12],[9,12],[9,0]], [[4.5,0],[4.5,12]], [[9,12],[10,14]]],
    'Ъ': [[[0,0],[3,0],[3,14],[7,14],[9,12],[9,9],[7,7],[3,7]]],
    'Ы': [[[0,0],[0,14],[4,14],[6,12],[6,9],[4,7],[0,7]], [[9,0],[9,14]]],
    'Ь': [[[0,0],[0,14],[6,14],[9,12],[9,9],[6,7],[0,7]]],
    'Э': [[[0,2],[3,0],[6,0],[9,3],[9,11],[6,14],[3,14],[0,12]], [[3,7],[9,7]]],
    'Ю': [[[0,0],[0,14]], [[0,7],[3,7]], [[5,0],[8,0],[10,3],[10,11],[8,14],[5,14],[3,11],[3,3],[5,0]]],
    'Я': [[[9,14],[9,0],[3,0],[0,2],[0,5],[3,7],[9,7]], [[5,7],[0,14]]],
    '-': [[[2,7],[7,7]]],
    '.': [[[4,12.5],[5.2,12.5],[5.2,13.8],[4,13.8],[4,12.5]]],
    '·': [[[4,6.5],[5.2,6.5],[5.2,7.8],[4,7.8],[4,6.5]]],
    ':': [[[4,4],[5.2,4],[5.2,5.2],[4,5.2],[4,4]], [[4,10],[5.2,10],[5.2,11.2],[4,11.2],[4,10]]],
    '(': [[[6,0],[3,3],[3,11],[6,14]]],
    ')': [[[3,0],[6,3],[6,11],[3,14]]],
    '/': [[[8,0],[1,14]]],
    '+': [[[4.5,3],[4.5,11]], [[1,7],[8,7]]],
    '₽': [[[1,14],[1,0],[6,0],[9,2],[9,5],[6,7],[1,7]], [[0,10],[7,10]]]
  };

  function makeTrimPath(startF, endF) {
    return {
      ty: 'tm',
      s: { a: 0, k: 0 },
      e: {
        a: 1,
        k: [
          { t: startF, s: [0], e: [100], i: { x: [0.22], y: [1] }, o: { x: [0.36], y: [0] } },
          { t: endF, s: [100] }
        ]
      },
      o: { a: 0, k: 0 },
      m: 1,
      nm: 'TrimPaths'
    };
  }

  function makeFadeOpacity(startF, endF) {
    return {
      a: 1,
      k: [
        { t: startF, s: [0], e: [100], i: { x: [0.22], y: [1] }, o: { x: [0.36], y: [0] } },
        { t: endF, s: [100] }
      ]
    };
  }

  function makeLottieVectorTextLayer(baseLayer, text, scaleFactor, rgb, strokeW = 1.6, opts = {}) {
    const str = String(text || '').toUpperCase();
    const advance = 12.2;
    const totalW = Math.max(1, str.length * advance - 3);
    const startX = opts.align === 'right' ? -totalW : (opts.align === 'left' ? 0 : -totalW / 2);
    const startY = -7;
    const shapes = [];

    for (let i = 0; i < str.length; i += 1) {
      const ch = str[i];
      const strokes = VECTOR_GLYPHS[ch];
      if (!strokes) continue;
      const ox = startX + i * advance;
      strokes.forEach((pts, sIdx) => {
        const mapped = pts.map(([px, py]) => [
          Math.round((ox + px) * scaleFactor * 10) / 10,
          Math.round((startY + py) * scaleFactor * 10) / 10
        ]);
        shapes.push({
          ty: 'gr',
          nm: `G_${i}_${sIdx}`,
          it: [
            {
              ind: 0,
              ty: 'sh',
              ix: 1,
              ks: {
                a: 0,
                k: {
                  i: mapped.map(() => [0, 0]),
                  o: mapped.map(() => [0, 0]),
                  v: mapped,
                  c: false
                }
              }
            },
            {
              ty: 'st',
              c: { a: 0, k: [...rgb, 1] },
              o: { a: 0, k: 100 },
              w: { a: 0, k: strokeW },
              lc: 2,
              lj: 2,
              nm: 'Stroke'
            },
            {
              ty: 'tr',
              p: { a: 0, k: [0, 0] },
              a: { a: 0, k: [0, 0] },
              s: { a: 0, k: [100, 100] },
              r: { a: 0, k: 0 },
              o: { a: 0, k: 100 }
            }
          ]
        });
      });
    }

    const tStart = opts.tStart ?? 68;
    const tEnd = opts.tEnd ?? 108;
    shapes.push(makeTrimPath(tStart, tEnd));

    const cloned = JSON.parse(JSON.stringify(baseLayer));
    cloned.ty = 4;
    cloned.ks.a = { a: 0, k: [0, 0, 0] };
    cloned.ks.s = { a: 0, k: [100, 100, 100] };
    cloned.ks.o = makeFadeOpacity(tStart, Math.min(tEnd, tStart + 14));
    if (opts.x !== undefined && opts.y !== undefined) {
      cloned.ks.p = { a: 0, k: [opts.x, opts.y, 0] };
    }
    cloned.shapes = shapes;
    return cloned;
  }

  function makeLottieSignatureLayer(strokes, rgb) {
    const shapes = (strokes || [])
      .filter((pts) => pts.length >= 2)
      .map((pts, idx) => ({
        ty: 'gr',
        nm: `SigStroke_${idx}`,
        it: [
          {
            ind: 0,
            ty: 'sh',
            ix: 1,
            ks: {
              a: 0,
              k: {
                i: pts.map(() => [0, 0]),
                o: pts.map(() => [0, 0]),
                v: pts,
                c: false
              }
            }
          },
          {
            ty: 'st',
            c: { a: 0, k: [...rgb, 1] },
            o: { a: 0, k: 100 },
            w: { a: 0, k: 2.6 },
            lc: 2,
            lj: 2,
            nm: 'Stroke'
          },
          {
            ty: 'tr',
            p: { a: 0, k: [0, 0] },
            a: { a: 0, k: [0, 0] },
            s: { a: 0, k: [100, 100] },
            r: { a: 0, k: 0 },
            o: { a: 0, k: 100 }
          }
        ]
      }));

    shapes.push(makeTrimPath(76, 128));

    return {
      ddd: 0,
      ind: 99,
      ty: 4,
      nm: 'FounderSignature',
      parent: 17, // Inherit Shape Layer 1's exact t:81->103->130 pulse animation!
      sr: 1,
      ks: {
        o: makeFadeOpacity(72, 86),
        r: { a: 0, k: 0 },
        p: { a: 0, k: [-136.532, 109.861, 0] }, // Exact Shape Layer 1 anchor center
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [95, 95, 100] }
      },
      ao: 0,
      shapes,
      ip: 0,
      op: 240,
      st: 0,
      bm: 0
    };
  }

  function prepareAdaptivePassportJson(baseJson, theme, payload) {
    const cloned = JSON.parse(JSON.stringify(baseJson));
    const comp0 = (cloned.assets || []).find((a) => a.id === 'comp_0');
    if (comp0 && Array.isArray(comp0.layers)) {
      const inkRgb = hexToLottieRgba('#141416').slice(0, 3);
      const mutedRgb = hexToLottieRgba('#393939').slice(0, 3);
      const lightRgb = hexToLottieRgba('#F2F2F1').slice(0, 3);
      const hideLayers = new Set(['R  Outlines', 'Shape Layer 5', 'Shape Layer 3', 'Shape Layer 4']);

      let refLayer = null;
      comp0.layers = comp0.layers.map((layer) => {
        if (hideLayers.has(layer.nm)) {
          layer.hd = true;
          return layer;
        }
        if (layer.nm === 'SO1UT1ON5 Outlines') {
          return makeLottieVectorTextLayer(layer, payload.serial, 0.46, mutedRgb, 1.25, { align: 'right', x: 174, y: -64, tStart: 64, tEnd: 96 });
        }
        if (layer.nm === 'SURNAME Outlines') {
          return makeLottieVectorTextLayer(layer, payload.endingTitle.slice(0, 18), 0.66, inkRgb, 1.65, { align: 'left', x: -58, y: -18, tStart: 70, tEnd: 106 });
        }
        if (layer.nm === 'NAME Outlines') {
          return makeLottieVectorTextLayer(layer, `${payload.nick} · ${payload.diffName}`, 0.56, inkRgb, 1.45, { align: 'left', x: -58, y: 12, tStart: 78, tEnd: 114 });
        }
        if (layer.nm === 'CEO Outlines') {
          refLayer = layer;
          return makeLottieVectorTextLayer(layer, `${payload.grade} · ${payload.shortDays} · ${payload.cashText}`, 0.46, mutedRgb, 1.2, { align: 'left', x: -58, y: 38, tStart: 86, tEnd: 122 });
        }
        return layer;
      });

      if (refLayer) {
        const statsLayer = makeLottieVectorTextLayer(
          refLayer,
          `H${payload.hype} Q${payload.quality} L${payload.loyalty} · ${payload.dnaShort}`,
          0.40,
          mutedRgb,
          1.05,
          { align: 'left', x: -58, y: 58, tStart: 94, tEnd: 130 }
        );
        statsLayer.ind = 98;
        statsLayer.nm = 'StatsVectorLine';
        statsLayer.ip = 0;
        statsLayer.op = 240;
        comp0.layers.unshift(statsLayer);

        if (payload.signatureStrokes && payload.signatureStrokes.length > 0) {
          comp0.layers.unshift(makeLottieSignatureLayer(payload.signatureStrokes, lightRgb));
        } else {
          const fallbackSig = makeLottieVectorTextLayer(refLayer, payload.nick.slice(0, 8), 0.50, lightRgb, 1.4, { align: 'center', x: -135, y: 86, tStart: 76, tEnd: 128 });
          fallbackSig.ind = 99;
          fallbackSig.nm = 'FounderSignature';
          fallbackSig.ip = 0;
          fallbackSig.op = 240;
          comp0.layers.unshift(fallbackSig);
        }
      }
    }
    return cloned;
  }

  function renderPassportFallback(box, payload) {
    if (!box) return;
    const sigHtml = payload.signature
      ? `<img class="pp-fb-sig" src="${payload.signature}" alt="Подпись" />`
      : `<span>${payload.nick}</span>`;
    box.innerHTML = `
      <div class="pp-fallback-card">
        <div class="pp-fb-top">
          <span>.SOLUTIONS PASSPORT · ${payload.serial}</span>
          <span class="pp-fb-grade">GRADE ${payload.grade}</span>
        </div>
        <div>
          <div class="pp-fb-title">${payload.endingTitle}</div>
          <div class="pp-fb-sub">${payload.nick} · ${payload.diffName} · ${payload.daysText}</div>
        </div>
        <div class="pp-fb-stats">
          <div><span>КЭШ</span><strong>${payload.cashText}</strong></div>
          <div><span>ХАЙП / КАЧ</span><strong>${payload.hype}% / ${payload.quality}%</strong></div>
          <div><span>КОМЬЮНИТИ</span><strong>${payload.loyalty}%</strong></div>
        </div>
        <div class="pp-fb-foot">
          <span>ДНК: ${payload.dna}</span>
          ${sigHtml}
        </div>
      </div>
    `;
  }

  async function mountPassportLottie(theme, payload) {
    const box = $('#pp-lottie');
    if (!box) return;
    if (passportLottieAnim) {
      passportLottieAnim.destroy();
      passportLottieAnim = null;
    }
    box.innerHTML = '';
    if (!window.lottie) {
      renderPassportFallback(box, payload);
      return;
    }
    try {
      if (!passportBaseJson) {
        if (window.LOTTIE_DATA && window.LOTTIE_DATA.passport) {
          passportBaseJson = window.LOTTIE_DATA.passport;
        } else {
          const res = await fetch('assets/lottie/passport.json');
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          passportBaseJson = await res.json();
        }
      }
      let animData = passportBaseJson;
      try {
        animData = prepareAdaptivePassportJson(passportBaseJson, theme, payload);
      } catch (_) {
        animData = JSON.parse(JSON.stringify(passportBaseJson));
      }
      passportLottieAnim = window.lottie.loadAnimation({
        container: box,
        renderer: 'svg',
        loop: true,
        autoplay: true,
        animationData: animData
      });
      passportLottieAnim.addEventListener('DOMLoaded', () => {
        if (passportLottieAnim) passportLottieAnim.goToAndPlay(0, true);
      });
      passportLottieAnim.addEventListener('data_failed', () => {
        renderPassportFallback(box, payload);
      });
      setTimeout(() => {
        if (!box.querySelector('svg') && !box.querySelector('.pp-fallback-card')) {
          renderPassportFallback(box, payload);
        }
      }, 1200);
    } catch (_) {
      renderPassportFallback(box, payload);
    }
  }

  function bindPassportHoloTilt() {
    const card = $('#passport-card');
    if (!card || card.dataset.holoBound) return;
    card.dataset.holoBound = '1';
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      const rx = (0.5 - py) * 10;
      const ry = (px - 0.5) * 12;
      card.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      card.style.setProperty('--foil-x', `${Math.round(px * 100)}%`);
      card.style.setProperty('--foil-y', `${Math.round(py * 100)}%`);
    });
    card.addEventListener('pointerleave', () => {
      card.style.transform = 'rotateX(0deg) rotateY(0deg)';
      card.style.setProperty('--foil-x', '50%');
      card.style.setProperty('--foil-y', '50%');
    });
  }

  function openPassportModal() {
    const modal = $('#passport-modal');
    if (!modal) return;
    setSpeed(0);
    const ending = resolveEnding(state);
    const diff = getDifficulty(state);
    const grade = calcPassportGrade(state, ending);
    const serial = buildSerial(state, ending);
    const nick = state.profile?.nickname || 'ANON';
    const targetDays = state.profile?.targetDays || CFG.deadlines.defaultDays;
    const timeStatus = state.day <= targetDays ? 'В СРОК' : `ПРОСРОЧКА +${state.day - targetDays}`;

    const t = ending.theme;
    modal.style.setProperty('--pp-bg', t.bg);
    modal.style.setProperty('--pp-card', t.card);
    modal.style.setProperty('--pp-ink', t.ink);
    modal.style.setProperty('--pp-muted', t.muted);
    modal.style.setProperty('--pp-accent', t.accent);
    modal.style.setProperty('--pp-foil', t.foil);
    modal.style.setProperty('--pp-foil-glow', `${t.accent}26`);

    if ($('#pp-grade')) $('#pp-grade').textContent = `GRADE ${grade}`;
    if ($('#pp-code')) $('#pp-code').textContent = ending.code;
    if ($('#pp-rank')) $('#pp-rank').textContent = ending.rank;
    if ($('#pp-ending-title')) $('#pp-ending-title').textContent = ending.title;
    if ($('#pp-ending-desc')) $('#pp-ending-desc').textContent = ending.desc;

    const contBtn = $('#pp-continue');
    if (contBtn) contBtn.style.display = state.gameOver ? 'none' : 'inline-flex';
    closePassportExportPreview();
    modal.classList.remove('hidden');
    mountPassportLottie(t, {
      theme: t,
      serial,
      nick,
      diffName: diff.name,
      endingTitle: ending.title,
      rank: ending.rank,
      grade,
      stamp: ending.stamp,
      daysText: `${state.day}/${targetDays} дн. (${timeStatus})`,
      shortDays: `${state.day}/${targetDays} ДН`,
      cashText: fmtShort(state.cash),
      hype: state.hype,
      quality: state.quality,
      loyalty: state.loyalty,
      dna: getDominantDNA(state),
      dnaShort: getDominantDNA(state).slice(0, 14),
      signature: state.profile?.signature || '',
      signatureStrokes: state.profile?.signatureStrokes || []
    });
    bindPassportHoloTilt();
  }

  function svgToCanvasFrame(svgEl, size, bg = null) {
    return new Promise((resolve, reject) => {
      const clone = svgEl.cloneNode(true);
      clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      clone.setAttribute('width', String(size));
      clone.setAttribute('height', String(size));
      clone.style.width = `${size}px`;
      clone.style.height = `${size}px`;
      const xml = new XMLSerializer().serializeToString(clone);
      const blob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
      const blobUrl = URL.createObjectURL(blob);
      const img = new Image();
      let triedDataUrl = false;
      img.onload = () => {
        const c = document.createElement('canvas');
        c.width = size;
        c.height = size;
        const ctx = c.getContext('2d');
        if (bg) {
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, size, size);
        }
        ctx.drawImage(img, 0, 0, size, size);
        URL.revokeObjectURL(blobUrl);
        resolve(c);
      };
      img.onerror = (err) => {
        URL.revokeObjectURL(blobUrl);
        if (!triedDataUrl) {
          triedDataUrl = true;
          img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`;
          return;
        }
        reject(err);
      };
      img.src = blobUrl;
    });
  }

  function canvasToPngBlob(canvas) {
    return new Promise((resolve, reject) => {
      if (canvas.toBlob) {
        canvas.toBlob((blob) => {
          if (blob) resolve(blob);
          else reject(new Error('toBlob failed'));
        }, 'image/png');
      } else {
        try {
          const dataUrl = canvas.toDataURL('image/png');
          const parts = dataUrl.split(',');
          const bin = atob(parts[1]);
          const arr = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i += 1) arr[i] = bin.charCodeAt(i);
          resolve(new Blob([arr], { type: 'image/png' }));
        } catch (err) {
          reject(err);
        }
      }
    });
  }

  function isMobileDevice() {
    return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
      (navigator.maxTouchPoints > 1 && window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  }

  function triggerDomDownload(blobUrl, filename) {
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = filename;
    a.rel = 'noopener';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => a.remove(), 1000);
  }

  let activeExportBlobUrl = null;
  let activeExportFile = null;

  function closePassportExportPreview() {
    const preview = $('#pp-export-preview');
    const img = $('#pp-export-img');
    if (preview) preview.classList.add('hidden');
    if (img) img.removeAttribute('src');
    if (activeExportBlobUrl) {
      URL.revokeObjectURL(activeExportBlobUrl);
      activeExportBlobUrl = null;
    }
    activeExportFile = null;
  }

  function showPassportExportPreview(blob, filename, mimeType) {
    closePassportExportPreview();
    const preview = $('#pp-export-preview');
    const img = $('#pp-export-img');
    const link = $('#pp-export-link');
    const shareBtn = $('#pp-export-share');
    if (!preview || !img) return false;

    const blobUrl = URL.createObjectURL(blob);
    activeExportBlobUrl = blobUrl;
    activeExportFile = typeof File !== 'undefined' ? new File([blob], filename, { type: mimeType }) : null;

    img.src = blobUrl;
    if (link) {
      link.href = blobUrl;
      link.download = filename;
    }
    if (shareBtn) {
      const canShareFile = Boolean(activeExportFile && navigator.share && navigator.canShare && navigator.canShare({ files: [activeExportFile] }));
      shareBtn.classList.toggle('hidden', !canShareFile);
    }
    preview.classList.remove('hidden');
    return true;
  }

  async function deliverPassportBlob(blob, filename, mimeType) {
    const file = typeof File !== 'undefined' ? new File([blob], filename, { type: mimeType }) : null;
    const mobile = isMobileDevice();

    if (mobile && file && navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: 'Паспорт .solutions' });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
        // NotAllowedError (expired user gesture after async render) or WebView restriction -> show preview
      }
    }

    if (mobile) {
      if (showPassportExportPreview(blob, filename, mimeType)) {
        // On Android Chrome (non-iOS), also try direct download if not iOS/WebKit
        const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
        if (!isIOS && activeExportBlobUrl) {
          triggerDomDownload(activeExportBlobUrl, filename);
        }
        return;
      }
    }

    const url = URL.createObjectURL(blob);
    triggerDomDownload(url, filename);
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }

  async function downloadPassportPNG() {
    const svg = $('#pp-lottie svg');
    if (!svg) return;
    const btn = $('#pp-download');
    const nick = state.profile?.nickname || 'founder';
    const filename = `solutions-passport-${nick.toLowerCase().replace(/[^a-z0-9а-я]/gi, '_') || 'founder'}.png`;
    const prevText = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = 'Подготовка...'; }
    try {
      const c = await svgToCanvasFrame(svg, 1024, null);
      const blob = await canvasToPngBlob(c);
      await deliverPassportBlob(blob, filename, 'image/png');
    } catch (_) {
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = prevText; }
    }
  }

  function encodeGif89a(frames, width, height, delayCs = 8) {
    // Build 256-color palette: 216 web-safe (6x6x6) + 40 grayscale
    const palette = new Uint8Array(256 * 3);
    let p = 0;
    for (let r = 0; r < 6; r += 1) {
      for (let g = 0; g < 6; g += 1) {
        for (let b = 0; b < 6; b += 1) {
          palette[p++] = r * 51;
          palette[p++] = g * 51;
          palette[p++] = b * 51;
        }
      }
    }
    for (let i = 0; i < 40; i += 1) {
      const v = Math.round((i / 39) * 255);
      palette[p++] = v;
      palette[p++] = v;
      palette[p++] = v;
    }

    const out = [];
    const writeStr = (s) => { for (let i = 0; i < s.length; i += 1) out.push(s.charCodeAt(i)); };
    const write16 = (v) => { out.push(v & 255, (v >> 8) & 255); };

    writeStr('GIF89a');
    write16(width);
    write16(height);
    out.push(0xf7, 0x00, 0x00); // Global color table (256 colors)
    for (let i = 0; i < palette.length; i += 1) out.push(palette[i]);

    // Netscape 2.0 loop extension (infinite loop)
    out.push(0x21, 0xff, 0x0b);
    writeStr('NETSCAPE2.0');
    out.push(0x03, 0x01, 0x00, 0x00, 0x00);

    const lzwEncode = (indexed) => {
      const minCodeSize = 8;
      const clearCode = 256;
      const eoiCode = 257;
      const bytes = [minCodeSize];
      let curSub = [];
      const flushSub = () => {
        if (curSub.length > 0) {
          bytes.push(curSub.length, ...curSub);
          curSub = [];
        }
      };
      let bitBuf = 0;
      let bitCount = 0;
      const emit = (code, size) => {
        bitBuf |= code << bitCount;
        bitCount += size;
        while (bitCount >= 8) {
          curSub.push(bitBuf & 255);
          if (curSub.length === 255) flushSub();
          bitBuf >>= 8;
          bitCount -= 8;
        }
      };

      let dict = new Map();
      let codeSize = 9;
      let nextCode = 258;
      const resetDict = () => {
        dict = new Map();
        codeSize = 9;
        nextCode = 258;
      };

      emit(clearCode, codeSize);
      let prefix = indexed[0];
      for (let i = 1; i < indexed.length; i += 1) {
        const k = indexed[i];
        const key = (prefix << 8) | k;
        if (dict.has(key)) {
          prefix = dict.get(key);
        } else {
          emit(prefix, codeSize);
          if (nextCode < 4096) {
            dict.set(key, nextCode++);
            if (nextCode > (1 << codeSize) && codeSize < 12) codeSize += 1;
          } else {
            emit(clearCode, codeSize);
            resetDict();
          }
          prefix = k;
        }
      }
      emit(prefix, codeSize);
      emit(eoiCode, codeSize);
      if (bitCount > 0) curSub.push(bitBuf & 255);
      flushSub();
      bytes.push(0x00);
      return bytes;
    };

    frames.forEach((rgba) => {
      out.push(0x21, 0xf9, 0x04, 0x04);
      write16(delayCs);
      out.push(0x00, 0x00);
      out.push(0x2c);
      write16(0); write16(0); write16(width); write16(height);
      out.push(0x00);

      const indexed = new Uint8Array(width * height);
      for (let i = 0; i < indexed.length; i += 1) {
        const r = rgba[i * 4];
        const g = rgba[i * 4 + 1];
        const b = rgba[i * 4 + 2];
        if (Math.abs(r - g) < 10 && Math.abs(g - b) < 10) {
          indexed[i] = 216 + Math.round((r / 255) * 39);
        } else {
          indexed[i] = Math.round(r / 51) * 36 + Math.round(g / 51) * 6 + Math.round(b / 51);
        }
      }
      const lzw = lzwEncode(indexed);
      for (let i = 0; i < lzw.length; i += 1) out.push(lzw[i]);
    });

    out.push(0x3b);
    return new Blob([new Uint8Array(out)], { type: 'image/gif' });
  }

  async function downloadPassportGIF() {
    const anim = passportLottieAnim;
    const svg = $('#pp-lottie svg');
    const btn = $('#pp-download-gif');
    if (!anim || !svg) return;
    const nick = state.profile?.nickname || 'founder';
    const prevText = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = 'Рендер GIF...'; }
    try {
      const size = 400;
      const total = anim.totalFrames || 180;
      const step = Math.max(1, Math.floor(total / 24));
      const frames = [];
      anim.pause();
      for (let f = 0; f < total; f += step) {
        anim.goToAndStop(f, true);
        const c = await svgToCanvasFrame(svg, size, '#121214');
        frames.push(c.getContext('2d').getImageData(0, 0, size, size).data);
      }
      anim.play();
      const blob = encodeGif89a(frames, size, size, 8);
      const filename = `solutions-passport-${nick.toLowerCase().replace(/[^a-z0-9а-я]/gi, '_') || 'founder'}.gif`;
      await deliverPassportBlob(blob, filename, 'image/gif');
    } catch (_) {
      anim.play();
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = prevText; }
    }
  }

  if ($('#pp-continue')) {
    $('#pp-continue').addEventListener('click', () => {
      closePassportExportPreview();
      $('#passport-modal').classList.add('hidden');
      setSpeed(1);
    });
  }
  if ($('#pp-download')) {
    $('#pp-download').addEventListener('click', downloadPassportPNG);
  }
  if ($('#pp-download-gif')) {
    $('#pp-download-gif').addEventListener('click', downloadPassportGIF);
  }
  if ($('#pp-export-close')) {
    $('#pp-export-close').addEventListener('click', closePassportExportPreview);
  }
  if ($('#pp-export-share')) {
    $('#pp-export-share').addEventListener('click', async () => {
      if (!activeExportFile || !navigator.share) return;
      try {
        await navigator.share({ files: [activeExportFile], title: 'Паспорт .solutions' });
      } catch (_) {}
    });
  }
  if ($('#pp-restart')) {
    $('#pp-restart').addEventListener('click', () => {
      closePassportExportPreview();
      $('#passport-modal').classList.add('hidden');
      openSetupModal();
    });
  }

  // ── STARTUP CONTRACT / SETUP MODAL + SIGNATURE PAD ────────────────────
  let setupDiffId = 'standard';
  let setupSigDirty = false;
  let setupSigStrokes = [];

  function initSignaturePad() {
    const canvas = $('#setup-sig-canvas');
    if (!canvas || canvas.dataset.bound) return;
    canvas.dataset.bound = '1';
    const ctx = canvas.getContext('2d');
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#ffffff';
    let drawing = false;
    let curStroke = null;

    const getPos = (e) => {
      const rect = canvas.getBoundingClientRect();
      const pt = e.touches ? e.touches[0] : e;
      return {
        x: ((pt.clientX - rect.left) / rect.width) * canvas.width,
        y: ((pt.clientY - rect.top) / rect.height) * canvas.height
      };
    };

    const toLottiePt = (p) => [
      Math.round(((p.x / canvas.width) - 0.5) * 110 * 10) / 10,
      Math.round(((p.y / canvas.height) - 0.5) * 44 * 10) / 10
    ];

    const start = (e) => {
      drawing = true;
      setupSigDirty = true;
      const p = getPos(e);
      curStroke = [toLottiePt(p)];
      setupSigStrokes.push(curStroke);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
    };
    const move = (e) => {
      if (!drawing) return;
      const p = getPos(e);
      if (curStroke) curStroke.push(toLottiePt(p));
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    };
    const end = () => {
      drawing = false;
      curStroke = null;
    };

    canvas.addEventListener('pointerdown', start);
    canvas.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);

    $('#setup-sig-clear').addEventListener('click', () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      setupSigDirty = false;
      setupSigStrokes = [];
    });
  }

  function openSetupModal() {
    const modal = $('#setup-modal');
    if (!modal) return;
    setSpeed(0);
    initSignaturePad();

    const saved = loadProfile() || (state.profile && state.profile.started ? state.profile : null);
    if (saved) {
      if ($('#setup-nick')) $('#setup-nick').value = saved.nickname || '';
      if (saved.difficulty) setupDiffId = saved.difficulty;
    }

    const daysEl = $('#setup-days');
    const daysValEl = $('#setup-days-val');
    daysEl.min = CFG.deadlines.min;
    daysEl.max = CFG.deadlines.max;
    daysEl.step = CFG.deadlines.step;
    daysEl.value = saved?.targetDays || CFG.deadlines.defaultDays;
    daysValEl.textContent = `${daysEl.value} дней`;

    $('#setup-days-presets').innerHTML = CFG.deadlines.presets
      .map((d) => `<button type="button" class="opt-pill ${d === Number(daysEl.value) ? 'active' : ''}" data-preset-d="${d}">${d} дн.</button>`)
      .join('');

    daysEl.oninput = () => {
      daysValEl.textContent = `${daysEl.value} дней`;
      $('#setup-days-presets').querySelectorAll('[data-preset-d]').forEach((b) => {
        b.classList.toggle('active', Number(b.dataset.presetD) === Number(daysEl.value));
      });
    };
    $('#setup-days-presets').querySelectorAll('[data-preset-d]').forEach((b) => {
      b.addEventListener('click', () => {
        daysEl.value = b.dataset.presetD;
        daysEl.oninput();
      });
    });

    const renderDiffs = () => {
      $('#setup-diff').innerHTML = CFG.difficulties.map((d) => `
        <button type="button" class="diff-card ${d.id === setupDiffId ? 'active' : ''}" data-diff="${d.id}">
          <span class="d-name">${d.name}</span>
          <span class="d-desc">${d.desc}</span>
        </button>
      `).join('');
      $('#setup-diff').querySelectorAll('[data-diff]').forEach((b) => {
        b.addEventListener('click', () => {
          setupDiffId = b.dataset.diff;
          renderDiffs();
        });
      });
    };
    renderDiffs();

    const sigCanvas = $('#setup-sig-canvas');
    if (sigCanvas) {
      const sctx = sigCanvas.getContext('2d');
      sctx.clearRect(0, 0, sigCanvas.width, sigCanvas.height);
      setupSigDirty = false;
      setupSigStrokes = Array.isArray(saved?.signatureStrokes) ? saved.signatureStrokes : [];
      if (saved?.signature) {
        const img = new Image();
        img.onload = () => {
          sctx.drawImage(img, 0, 0, sigCanvas.width, sigCanvas.height);
          setupSigDirty = true;
        };
        img.src = saved.signature;
      }
    }
    modal.classList.remove('hidden');
  }

  if ($('#setup-start')) {
    $('#setup-start').addEventListener('click', () => {
      const nick = ($('#setup-nick').value || '').trim() || 'ANON';
      const targetDays = Number($('#setup-days').value) || CFG.deadlines.defaultDays;
      const sigCanvas = $('#setup-sig-canvas');
      const signature = (sigCanvas && setupSigDirty) ? sigCanvas.toDataURL('image/png') : '';

      const profile = {
        nickname: nick,
        difficulty: setupDiffId,
        targetDays,
        signature,
        signatureStrokes: setupSigDirty ? setupSigStrokes : [],
        started: true
      };
      saveProfile(profile);
      state = createInitialState(profile);
      saveState();
      $('#setup-modal').classList.add('hidden');
      closeDrawer();
      setBubble('.solutions', `Контракт подписан, ${nick}. Цель: ${targetDays} дн. Выбирай первый дроп.`, '', true);
      renderHUD();
      playSfx('reset');
      const briefModal = $('#ob-brief-modal');
      if (!onboardState.briefSeen && !onboardState.skipped && briefModal) {
        setSpeed(0);
        briefModal.classList.remove('hidden');
      } else {
        setSpeed(1);
        evaluateOnboarding();
      }
    });
  }

  $('#btn-reset').addEventListener('click', () => {
    openSetupModal();
  });

  renderHUD();
  if (!state.profile || !state.profile.started) {
    openSetupModal();
  } else if (state.gameOver) {
    setSpeed(0);
    const reason = state.cash < CFG.limits.bankruptCash
      ? `Кассовый разрыв: долги превысили ${fmtShort(CFG.limits.bankruptCash)}.`
      : `Комьюнити отвернулось от бренда (Лояльность <= ${CFG.limits.minLoyalty}%).`;
    setBubble('Бренд закрыт', `${reason} Нажмите кнопку сброса вверху, чтобы начать заново.`, `<button class="btn-mini" id="bubble-gameover-pp">Открыть паспорт</button>`, true);
    const goBtn = $('#bubble-gameover-pp');
    if (goBtn) goBtn.addEventListener('click', () => openPassportModal());
  } else if (state.activeEvent) {
    // Восстановить живой объект события по id — JSON не сохраняет функции
    const liveEv = DATA.semanticEvents.find((e) => e.id === state.activeEvent.id);
    if (liveEv) {
      state.activeEvent = liveEv;
      triggerSemanticEvent(liveEv, true);
    } else {
      state.activeEvent = null;
      setSpeed(state.speed || 1);
    }
  } else {
    setSpeed(state.speed || 1);
    evaluateOnboarding();
  }

  // ── Liquid momentum scroll for drawer-body ─────────────────────────────
  // Dynamically offset drawer panel below the sticky header
  (function offsetDrawer() {
    const panel = $('#drawer-panel');
    const backdrop = $('#drawer-backdrop');
    const header = document.querySelector('.header');
    function sync() {
      if (!header || !panel) return;
      const hh = header.getBoundingClientRect().height + 'px';
      panel.style.top = hh;
      panel.style.height = `calc(100dvh - ${hh})`;
      if (backdrop) { backdrop.style.top = hh; }
    }
    sync();
    new ResizeObserver(sync).observe(document.body);
  })();
  (function installMomentumScroll() {
    let vel = 0, lastY = 0, rafId = null, touching = false;
    function getBody() { return $('#drawer-body'); }
    function step() {
      const el = getBody();
      if (!el || Math.abs(vel) < 0.3) { vel = 0; rafId = null; return; }
      el.scrollTop += vel;
      vel *= 0.88;
      rafId = requestAnimationFrame(step);
    }
    document.addEventListener('wheel', (e) => {
      const el = getBody();
      if (!el || !el.contains(e.target) && e.target !== el) return;
      e.preventDefault();
      vel += e.deltaY * 0.52;
      vel = Math.max(-38, Math.min(38, vel));
      if (!rafId) rafId = requestAnimationFrame(step);
    }, { passive: false });
    document.addEventListener('touchstart', (e) => {
      const el = getBody();
      if (!el || (!el.contains(e.target) && e.target !== el)) return;
      touching = true;
      lastY = e.touches[0].clientY;
      vel = 0;
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    }, { passive: true });
    document.addEventListener('touchmove', (e) => {
      if (!touching) return;
      const el = getBody();
      if (!el) return;
      const dy = lastY - e.touches[0].clientY;
      lastY = e.touches[0].clientY;
      vel = dy * 1.1;
      el.scrollTop += dy;
    }, { passive: true });
    document.addEventListener('touchend', () => {
      if (!touching) return;
      touching = false;
      if (!rafId) rafId = requestAnimationFrame(step);
    });
  })();
})();
