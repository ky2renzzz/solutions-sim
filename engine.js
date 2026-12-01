/* ==========================================================================
   .solutions // BRANCHING STREETWEAR SIMULATOR (AUTOSAVE + EXCEPTIONS)
   ========================================================================== */

(() => {
  const DATA = window.SOLUTIONS_DATA;
  const STORAGE_KEY = 'solutions_sim_v3';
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

  function createInitialState() {
    return {
      day: 1,
      speed: 1,
      cash: 1500000,
      hype: 40,
      quality: 72,
      loyalty: 65,
      burnout: 10,
      designers: 1,
      mopeds: 1,
      factoryId: 'ru_outsource',
      logisticsId: 'moped',
      dropsCount: 0,
      b2bCount: 0,
      b2bCooldownUntilDay: 0,
      stageIdx: 0,
      won: false,
      lastProdId: null,
      selectedProdId: 'abc_bomber',
      selectedFormatId: 'instock',
      draftQty: 150,
      draftPrice: 28000,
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
      unlockedProposalStages: [0],
      activeDrawer: null,
      hubFilter: 'all',
      hubDirty: false,
      proposals: DATA.stageProposals[0].map((p) => ({ ...p })),
      news: [{ day: 1, tag: 'СТАРТ', text: 'Операционный цикл .solutions запущен. Прогресс сохраняется автоматически.' }],
      activeEvent: null,
      gameOver: false
    };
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
    if (id === 'ach_first_soldout') state.hype = clamp(state.hype + 3);
    if (id === 'ach_bot_hunter') state.loyalty = clamp(state.loyalty + 3);
    if (id === 'ach_cult_price') state.hype = clamp(state.hype + 4);
    if (id === 'ach_multi_factory') state.cash += 50000;
    if (id === 'ach_moped_cult') state.hype = clamp(state.hype + 5);
    if (id === 'ach_clean_rep') state.cash += 100000;
    addNews('Награда', `Открыто достижение «${ach.title}» (${ach.reward})!`);
    spawnFX(`Награда: ${ach.title}`);
    playSfx('achievement');
    playArenaLottie('clap', 3200);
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

  function playArenaLottie(name = 'celebrate', durationMs = 3600) {
    const fx = $('#fx-layer');
    if (!fx || !window.lottie || !name) return;
    if (arenaFxTimer) clearTimeout(arenaFxTimer);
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
      path: `assets/lottie/${name}.json`
    });
    arenaFxTimer = setTimeout(() => {
      el.classList.remove('is-visible');
      setTimeout(() => {
        if (arenaFxAnim) {
          arenaFxAnim.destroy();
          arenaFxAnim = null;
        }
        el.remove();
      }, 560);
      arenaFxTimer = null;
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

    // Списать остаток 70% по предзаказу при выходе с фабрики
    if (target.remainingCost > 0) {
      state.cash -= target.remainingCost;
      addNews('ПРЕДЗАКАЗ', `Оплачен остаток фабрике за ${target.name}: -${fmtShort(target.remainingCost)}.`);
    }

    state.activeDrop = { ...target, daysActive: 0 };
    state.lastProdId = state.activeDrop.id;
    state.craftTarget = null;
    state.dropsCount += 1;

    state.hype = clamp(state.hype + target.format.hypeBonus);
    state.loyalty = clamp(state.loyalty + target.format.loyaltyMod);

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
    if (state.burnout >= 75) {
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

  function getActiveThreats() {
    const list = [];
    if (state.botAttackTicks > 0) {
      list.push({
        id: 't_bots',
        title: 'Атака ботов-реселлеров на сайт',
        desc: 'Высокий хайп без анти-бот защиты привлёк перекупщиков. Забаньте их!',
        btn: 'Забанить ботов',
        action: () => {
          if (state.gameOver) return;
          state.botAttackTicks = 0;
          if (state.sys) state.sys.botsBanned += 1;
          state.loyalty = clamp(state.loyalty + 5);
          state.hype = clamp(state.hype + 3);
          addNews('Защита', 'Боты-реселлеры заблокированы вручную.');
          setBubble('Защита', 'Боты заблокированы.', '', true);
          spawnFX('Бот забанен');
          playSfx('banBots');
        }
      });
    }
    if (state.burnout >= 75) {
      list.push({
        id: 't_burnout',
        title: `Творческое выгорание студии (${state.burnout}%)`,
        desc: 'Дизайнеры выдохлись: разработка концептов и лекал замедлилась вдвое.',
        btn: 'Отпуск студии (65k ₽)',
        action: () => {
          if (state.gameOver || state.cash < 65000) return;
          state.cash -= 65000;
          state.burnout = clamp(state.burnout - 35);
          addNews('Команда', 'Дизайнеры отдохнули: усталость снижена.');
          spawnFX('-35% усталость');
          playSfx('rest');
        }
      });
    }
    if (state.deliveryQueue > 80) {
      list.push({
        id: 't_queue',
        title: `Коллапс доставки (${state.deliveryQueue} шт.)`,
        desc: 'После 3 дней задержки начнутся возвраты денег (-45k ₽/день) и падение комьюнити.',
        btn: 'Экспресс-вывоз (35k ₽)',
        action: () => {
          if (state.gameOver || state.cash < 35000) return;
          state.cash -= 35000;
          const sent = Math.min(state.deliveryQueue, 55);
          state.deliveryQueue -= sent;
          state.overloadDays = 0;
          state.loyalty = clamp(state.loyalty + 4);
          addNews('Логистика', `Срочно доставлено ${sent} зависших заказов.`);
          spawnFX(`-${sent} шт.`);
          playSfx('turbo');
        }
      });
    }
    if (state.hype < 35) {
      list.push({
        id: 't_hype',
        title: 'Опасное падение интереса (Хайп < 35%)',
        desc: 'Аудитория забывает о бренде. Следующий дроп может не окупиться.',
        btn: 'Тизер в Telegram (25k ₽)',
        action: () => {
          if (state.gameOver || state.cash < 25000) return;
          state.cash -= 25000;
          state.hype = clamp(state.hype + 10);
          addNews('Медиа', 'Выпущен загадочный тизер в Telegram.');
          spawnFX('+10% хайп');
          playSfx('action');
        }
      });
    }
    if (state.quality < 65) {
      list.push({
        id: 't_qc',
        title: 'Критический уровень брака на фабрике (< 65%)',
        desc: 'Покупатели недовольны пошивом. Необходим аудит производства.',
        btn: 'Аудит фабрики (60k ₽)',
        action: () => {
          if (state.gameOver || state.cash < 60000) return;
          state.cash -= 60000;
          state.quality = clamp(state.quality + 12);
          addNews('Цех', 'Проведена внеплановая проверка лекал и фурнитуры на фабрике.');
          spawnFX('+12% качество');
          playSfx('action');
        }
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
          playArenaLottie('clap', 3400);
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
        setBubble('Культовый статус', `Все 4 этапа пройдены! (${styleSummary}). Можно продолжать свободный режим.`);
        spawnFX('Культ .solutions');
        playSfx('win');
        playArenaLottie('celebrate', 4500);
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
    $('#hud-day').textContent = `День ${String(state.day).padStart(2, '0')}`;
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
    $('#sub-community').textContent = `Лояльность: ${state.loyalty}%`;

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
      if ($('#d-hire')) $('#d-hire').disabled = state.gameOver || state.cash < 120000;
      if ($('#d-qc')) $('#d-qc').disabled = state.gameOver || state.cash < 90000;
      if ($('#d-rest')) $('#d-rest').disabled = state.gameOver || state.cash < 65000 || state.burnout < 10;
      const b2b = $('#d-b2b');
      if (b2b) {
        const cd = Math.max(0, state.b2bCooldownUntilDay - state.day);
        b2b.disabled = state.gameOver || state.crafting || cd > 0;
        b2b.querySelector('span:first-child').textContent = cd > 0
          ? `Контракт ihavefabrics (ждать ${cd} дн.)`
          : 'Дизайн-контракт ihavefabrics';
      }
    } else if (state.activeDrawer === 'logistics') {
      if ($('#d-moped')) $('#d-moped').disabled = state.gameOver || state.cash < 75000;
      if ($('#d-turbo')) $('#d-turbo').disabled = state.gameOver || state.deliveryQueue === 0 || state.cash < 35000;
    } else if (state.activeDrawer === 'community') {
      if ($('#d-hunt')) $('#d-hunt').disabled = state.gameOver || state.cash < 40000;
      if ($('#d-shield')) $('#d-shield').disabled = state.gameOver || state.botShield || state.cash < 110000;
      if ($('#d-collab')) $('#d-collab').disabled = state.gameOver || state.cash < 150000;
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
        path: `assets/lottie/${cfg.lottie}.json`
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
  }

  function closeDrawer() {
    if (!state.activeDrawer) return;
    state.activeDrawer = null;
    document.querySelectorAll('.menu-btn').forEach((b) => b.classList.remove('active'));
    $('#drawer-panel').classList.add('hidden');
    const bd = $('#drawer-backdrop');
    if (bd) bd.classList.remove('visible');
    playSfx('drawerClose');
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
        const qty = state.draftQty;
        const unitCost = Math.round(prod.unitCost * fac.costMult * fmt.costMult);
        const totalCost = unitCost * qty;
        const upfrontCost = Math.round(totalCost * fmt.upfrontMult);
        const remainingCost = totalCost - upfrontCost;

        const isHighPrice = state.draftPrice > prod.recPrice * 1.3;
        const isArchiveLuxury = isHighPrice && qty <= 150 && effQuality >= 75 && state.hype >= 55;
        const isCultException = isHighPrice && ((state.loyalty >= 82 && state.hype >= 75) || state.flags.includes('cult_phantom') || state.flags.includes('museum_collab'));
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
          statusNote = `${uiIcon('warn')}Риск оверпрайса: нужен тираж ≤150 и качество 75%+ (либо культовый статус 82%+ комьюнити).`;
        }
        if (isRepeat) {
          statusNote += (statusNote ? '<br>' : '') + `${uiIcon('warn')}Повтор вещи подряд (-35% спроса).`;
        }
        if (remainingCost > 0) {
          statusNote += (statusNote ? '<br>' : '') + `Остаток 70% после отшива: ${fmtShort(remainingCost)}.`;
        }
        return { qty, upfrontCost, remainingCost, isCultPrice, isBadOverprice, isRepeat, disabled, statusNote };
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
          <input id="d-price" type="range" min="8000" max="52000" step="1000" value="${state.draftPrice}" />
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
          remainingCost: cur.remainingCost,
          format: fmt,
          effQuality,
          isCultPrice: cur.isCultPrice,
          isBadOverprice: cur.isBadOverprice,
          isRepeat: cur.isRepeat
        };

        addNews('Производство', `Лекала переданы в ${fac.name}: ${prod.name} (${cur.qty} шт., ${fmt.name}).`);
        setBubble('Производство', `Дизайнеры сдали лекала. ${fac.name} начал отшив ${prod.name}.`);
        spawnFX(`-${fmtShort(cur.upfrontCost)}`);
        playSfx('craftStart');
        if (state.speed === 0) setSpeed(1);
        renderHUD();
        renderDrawer();
      });
    }

    if (state.activeDrawer === 'team') {
      $('#drawer-title').textContent = 'Студия и фабрика';
      const cd = Math.max(0, state.b2bCooldownUntilDay - state.day);
      const b2bPay = state.flags.includes('took_bank_b2b') ? 220000 : 180000;
      const b2bShort = fmtShort(b2bPay);
      body.innerHTML = `
        <div class="hub-desc"><strong>Фабрика (кто шьёт тираж):</strong></div>
        <div class="pill-list">
          ${DATA.factories.map((f) => `
            <button class="opt-pill ${f.id === state.factoryId ? 'active' : ''}" data-fac="${f.id}" ${state.gameOver ? 'disabled' : ''}>${f.name}</button>
          `).join('')}
        </div>
        <div class="hub-desc">${fac.desc}</div>
        <button id="d-hire" class="act-btn" ${state.gameOver || state.cash < 120000 ? 'disabled' : ''}>
          <span>Нанять дизайнера (120k ₽)</span>
          <span class="muted">Ускоряет разработку концептов и лекал</span>
        </button>
        <button id="d-qc" class="act-btn" ${state.gameOver || state.cash < 90000 ? 'disabled' : ''}>
          <span>Технолог и контроль качества (90k ₽)</span>
          <span class="muted">Качество бренда +10%</span>
        </button>
        <button id="d-rest" class="act-btn" ${state.gameOver || state.cash < 65000 || state.burnout < 10 ? 'disabled' : ''}>
          <span>Отпуск для дизайнеров (65k ₽)</span>
          <span class="muted">Снимает 35% усталости студии</span>
        </button>
        <button id="d-b2b" class="act-btn" ${state.gameOver || state.crafting || cd > 0 ? 'disabled' : ''}>
          <span>${cd > 0 ? `Контракт ihavefabrics (ждать ${cd} дн.)` : 'Дизайн-контракт ihavefabrics'}</span>
          <span class="muted">+${b2bShort}, +12% Усталость, кулдаун 10 дней</span>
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

      $('#d-hire').addEventListener('click', () => {
        if (state.gameOver || state.cash < 120000) return;
        state.cash -= 120000;
        state.designers += 1;
        state.burnout = clamp(state.burnout - 10);
        addNews('Студия', `Нанят новый дизайнер (в команде ${state.designers}).`);
        setBubble('Студия', `Взяли ещё одного дизайнера (${state.designers}). Лекала пойдут быстрее.`);
        spawnFX('+1 дизайнер');
        playSfx('action');
        renderHUD();
        renderDrawer();
      });
      $('#d-qc').addEventListener('click', () => {
        if (state.gameOver || state.cash < 90000) return;
        state.cash -= 90000;
        state.quality = clamp(state.quality + 10);
        addNews('Цех', `Технолог усилил контроль качества: ${state.quality}%.`);
        setBubble('Технолог', `Контроль на фабрике усилен. Качество: ${state.quality}%.`);
        spawnFX('+10% качество');
        playSfx('action');
        renderHUD();
        renderDrawer();
      });
      $('#d-rest').addEventListener('click', () => {
        if (state.gameOver || state.cash < 65000) return;
        state.cash -= 65000;
        state.burnout = clamp(state.burnout - 35);
        addNews('Студия', 'Дизайнеры перезагрузились. Усталость снижена.');
        setBubble('Студия', `Усталость упала до ${state.burnout}%. Готовы к новым дропам.`);
        spawnFX('-35% усталость');
        playSfx('rest');
        renderHUD();
        renderDrawer();
      });
      $('#d-b2b').addEventListener('click', () => {
        if (state.gameOver || state.crafting || state.day < state.b2bCooldownUntilDay) return;
        state.cash += b2bPay;
        state.burnout = clamp(state.burnout + 12);
        state.b2bCount += 1;
        state.b2bCooldownUntilDay = state.day + 7;
        if (state.b2bCount >= 2) {
          state.loyalty = clamp(state.loyalty - 6);
          addNews('ihavefabrics', 'Комьюнити ворчит из-за частых B2B-заказов (-6% Комьюнити).');
        } else {
          addNews('ihavefabrics', `Выполнен коммерческий дизайн-заказ (+${b2bShort}).`);
        }
        setBubble('ihavefabrics', `Сдали коммерческий проект: +${b2bShort} в кассу. Следующий заказ через 10 дней.`);
        spawnFX(`+${b2bShort}`);
        playSfx('action');
        renderHUD();
        renderDrawer();
      });
    }

    if (state.activeDrawer === 'logistics') {
      $('#drawer-title').textContent = 'Доставка и каналы';
      const logis = getLogistics();
      body.innerHTML = `
        <div class="hub-desc"><strong>Канал доставки:</strong></div>
        <div class="pill-list">
          ${DATA.logisticsChannels.map((c) => `
            <button class="opt-pill ${c.id === state.logisticsId ? 'active' : ''}" data-log="${c.id}" ${state.gameOver ? 'disabled' : ''}>${c.name}</button>
          `).join('')}
        </div>
        <div class="hub-desc">${logis.desc} (${logis.costPerOrder} ₽/шт.)</div>
        <button id="d-moped" class="act-btn" ${state.gameOver || state.cash < 75000 ? 'disabled' : ''}>
          <span>Добавить курьера на мопеде (75k ₽)</span>
          <span class="muted">Ускоряет доставку и даёт +4% Хайп</span>
        </button>
        <button id="d-turbo" class="act-btn" ${state.gameOver || state.deliveryQueue === 0 || state.cash < 35000 ? 'disabled' : ''}>
          <span>Экспресс-разгрузка (35k ₽)</span>
          <span class="muted">Мгновенно доставить до 55 заказов</span>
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
        if (state.gameOver || state.cash < 75000) return;
        state.cash -= 75000;
        state.mopeds += 1;
        state.hype = clamp(state.hype + 4);
        addNews('Логистика', `На линию вышел ещё один мопед (всего ${state.mopeds}).`);
        setBubble('Логистика', `Выпустили на линию ещё один мопед (${state.mopeds}).`);
        spawnFX('+1 мопед');
        playSfx('turbo');
        renderHUD();
        renderDrawer();
      });
      $('#d-turbo').addEventListener('click', () => {
        if (state.gameOver || state.deliveryQueue === 0 || state.cash < 35000) return;
        state.cash -= 35000;
        const sent = Math.min(state.deliveryQueue, 55);
        state.deliveryQueue -= sent;
        state.overloadDays = 0;
        state.loyalty = clamp(state.loyalty + 3);
        addNews('Логистика', `Экспресс-разгрузка: доставлено ${sent} заказов.`);
        setBubble('Логистика', `Срочно развезли ${sent} коробок. Очередь разгружена.`);
        spawnFX(`-${sent} шт.`);
        playSfx('turbo');
        renderHUD();
        renderDrawer();
      });
    }

    if (state.activeDrawer === 'community') {
      $('#drawer-title').textContent = 'Комьюнити и Telegram';
      body.innerHTML = `
        <button id="d-hunt" class="act-btn" ${state.gameOver || state.cash < 40000 ? 'disabled' : ''}>
          <span>Охота / квест в Telegram (40k ₽)</span>
          <span class="muted">+12% Хайп, +8% Комьюнити</span>
        </button>
        <button id="d-shield" class="act-btn" ${state.gameOver || state.botShield || state.cash < 110000 ? 'disabled' : ''}>
          <span>${state.botShield ? 'Анти-бот защита активна' : 'Купить анти-бот защиту (110k ₽)'}</span>
          <span class="muted">Блокирует атаки реселлеров навсегда</span>
        </button>
        <button id="d-collab" class="act-btn" ${state.gameOver || state.cash < 150000 ? 'disabled' : ''}>
          <span>Арт-коллаборация (150k ₽)</span>
          <span class="muted">+15% Хайп, +4% Качество</span>
        </button>
      `;

      $('#d-hunt').addEventListener('click', () => {
        if (state.gameOver || state.cash < 40000) return;
        state.cash -= 40000;
        state.hype = clamp(state.hype + 12);
        state.loyalty = clamp(state.loyalty + 8);
        addNews('Telegram', 'Проведена уличная охота по координатам из канала.');
        setBubble('Telegram', 'Скинули координаты в канал. Живой ажиотаж!');
        spawnFX('+12% хайп');
        playSfx('action');
        renderHUD();
        renderDrawer();
      });
      $('#d-shield').addEventListener('click', () => {
        if (state.gameOver || state.botShield || state.cash < 110000) return;
        state.cash -= 110000;
        state.botShield = true;
        state.botAttackTicks = 0;
        state.loyalty = clamp(state.loyalty + 6);
        addNews('Защита', 'Установлена постоянная защита от ботов-реселлеров.');
        setBubble('Защита', 'Боты больше не смогут скупать наши дропы.');
        spawnFX('Щит активен');
        playSfx('banBots');
        renderHUD();
        renderDrawer();
      });
      $('#d-collab').addEventListener('click', () => {
        if (state.gameOver || state.cash < 150000) return;
        state.cash -= 150000;
        state.hype = clamp(state.hype + 15);
        state.quality = clamp(state.quality + 4);
        addNews('Коллаб', 'Запущена арт-коллаборация (+15% Хайп).');
        setBubble('Коллаб', 'Запустили совместный арт-проект. Охваты выросли!');
        spawnFX('+15% хайп');
        playSfx('action');
        renderHUD();
        renderDrawer();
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
            <div class="hub-actions"><button class="btn-mini" data-threat="${t.id}" ${state.gameOver ? 'disabled' : ''}>${t.btn}</button></div>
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

    const dailyCost = 3500 + state.designers * 2600 + state.mopeds * 1200;
    state.cash -= dailyCost;

    if (!state.crafting && !state.activeDrop && state.day % 2 === 0) {
      state.burnout = clamp(state.burnout - 2);
    }

    let dropEndedThisTick = false;

    if (state.crafting && state.craftTarget) {
      const fac = getFactory();
      const burnoutMult = state.burnout >= 75 ? 0.5 : 1;
      state.craftProgress += (5 + state.designers * 3) * fac.speed * burnoutMult;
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

      const demand = Math.max(
        2,
        Math.round((4 + state.hype * 0.14 + state.loyalty * 0.08) * priceFactor * repeatMult * priceTierMult * qualityMult * hiddenRepMult * branchMult)
      );

      const sold = Math.min(state.activeDrop.left, demand);
      if (sold > 0) {
        const rev = sold * state.activeDrop.price;
        state.activeDrop.left -= sold;
        state.cash += rev;
        state.deliveryQueue += sold;
        spawnFX(`+${fmtShort(rev)}`);
        if (window.MASCOT_API && window.MASCOT_API.react) window.MASCOT_API.react('sale');
      }

      // Охота защищена от ботов
      const isHunt = state.activeDrop.format && state.activeDrop.format.id === 'hunt';
      let botSnipedOut = false;
      if (state.botAttackTicks > 0) {
        state.botAttackTicks -= 1;
        if (state.botAttackTicks === 0) {
          const sniped = Math.min(state.activeDrop.left, 20);
          state.activeDrop.left -= sniped;
          state.loyalty = clamp(state.loyalty - 9);
          addNews('Инцидент', `Боты скупили ${sniped} шт. дропа. Комьюнити в ярости (-9%).`);
          setBubble('Тревога', 'Боты-реселлеры скупили часть дропа. Лояльность упала.', '', true);
          if (state.activeDrop.left <= 0) botSnipedOut = true;
        }
      } else if (!isHunt && !state.botShield && state.hype >= 72 && state.loyalty < 70 && state.activeDrop.left > 25) {
        state.botAttackTicks = 4;
        playSfx('botAttack');
        if (window.MASCOT_API && window.MASCOT_API.react) window.MASCOT_API.react('botAttack');
        addNews('Угроза', 'Высокий хайп без защиты привлёк ботов-реселлеров!');
        setBubble(
          'Атака ботов',
          'Боты скупают дроп! Заблокируй их за 4 тика.',
          `<button class="btn-mini" id="bubble-ban-btn">Забанить ботов</button>`,
          true
        );
        // Слушатель добавляем только один раз — innerHTML уже заменил элемент
        const banBtn = $('#bubble-ban-btn');
        if (banBtn) {
          banBtn.addEventListener('click', () => {
            if (state.gameOver) return;
            state.botAttackTicks = 0;
            if (state.sys) state.sys.botsBanned += 1;
            state.loyalty = clamp(state.loyalty + 5);
            state.hype = clamp(state.hype + 3);
            addNews('Защита', 'Боты заблокированы вручную.');
            setBubble('Защита', 'Боты заблокированы, заказы достались живым людям.', '', true);
            spawnFX('Бот забанен');
            playSfx('banBots');
            if (window.MASCOT_API && window.MASCOT_API.react) window.MASCOT_API.react('banBots');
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
          state.hype = clamp(state.hype + 8);
          unlockAchievement('ach_first_soldout');
          addNews('Sold Out', `Полный солдаут ${state.activeDrop.name}!`);
          setBubble('Sold Out', `Полный солдаут ${state.activeDrop.name}! Хайп вырос.`);
          playSfx('soldOut');
          playArenaLottie('celebrate', 3600);
          if (window.MASCOT_API && window.MASCOT_API.react) window.MASCOT_API.react('dropLaunch');
        }
        state.activeDrop = null;
        state.botAttackTicks = 0;
        dropEndedThisTick = true;
        if (state.activeDrawer === 'drops') renderDrawer();
      } else if (state.activeDrop.daysActive >= 35) {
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
      const cap = logis.baseCap + state.mopeds * logis.perMoped;
      const delivered = Math.min(state.deliveryQueue, cap);
      state.deliveryQueue -= delivered;
      state.cash -= delivered * logis.costPerOrder;
      if (logis.id === 'moped' && state.sys) state.sys.mopedDelivered += delivered;
      if (delivered > 0 && logis.hypeBonus > 0 && state.day % 3 === 0) {
        state.hype = clamp(state.hype + Math.ceil(logis.hypeBonus / 2));
      }
    }

    if (state.deliveryQueue > 80) {
      state.overloadDays += 1;
      if (state.overloadDays >= 3) {
        state.cash -= 45000;
        state.loyalty = clamp(state.loyalty - 4);
        addNews('ВОЗВРАТЫ', 'Покупатели оформляют возвраты из-за задержки доставки (-45k ₽).');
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

    if (!dropEndedThisTick && !state.activeEvent && !state.activeDrop) {
      const ev = DATA.semanticEvents.find((e) => !state.seenEvents.includes(e.id) && e.condition(state));
      if (ev) triggerSemanticEvent(ev);
    }

    if (state.cash < -150000 || state.loyalty <= 10) {
      state.gameOver = true;
      setSpeed(0);
      playSfx('gameOver');
      const reason = state.cash < -150000 ? 'Кассовый разрыв: долги превысили -150k ₽.' : 'Комьюнити отвернулось от бренда (Лояльность <= 10%).';
      addNews('Крах', reason);
      setBubble('Бренд закрыт', `${reason} Нажмите кнопку сброса вверху, чтобы начать заново.`, '', true);
    }

    renderHUD();
    syncDrawerInPlace();
    saveState();
  }

  function triggerSemanticEvent(ev, isRestore = false) {
    setSpeed(0);
    if (!isRestore) {
      if (!state.seenEvents.includes(ev.id)) state.seenEvents.push(ev.id);
      state.activeEvent = ev;
      addNews('СОБЫТИЕ', ev.title);
      playSfx('event');
    }
    setBubble(
      ev.tag,
      `${ev.title}. ${ev.desc}`,
      ev.choices.map((c, i) => `<button class="btn-mini" data-bev="${i}">${c.title}</button>`).join(''),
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
      state.craftProgress = Math.min(100, state.craftProgress + 10);
      spawnFX('+10% ПРОГРЕСС');
      if (state.craftProgress >= 100) {
        launchDropFromCraft();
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
    saveState();
  });

  let lastCommentAt = 0;
  let lastRuleKey = '';
  let pokeEscalation = 0;
  let remarkSeq = 0;

  function buildSemanticRemark(kind) {
    const fac = getFactory();
    const logis = getLogistics();
    const dailyCost = 3500 + state.designers * 2600 + state.mopeds * 1200;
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

    if (state.burnout >= 75) {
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

    if (state.deliveryQueue >= 18 && state.mopeds === 0) {
      issues.push({
        key: 'delivery_backlog',
        sev: 72,
        facts: [
          `в очереди ${state.deliveryQueue} заказов пылятся, а мопедов 0`,
          `${state.deliveryQueue} посылок висят на «${logis.name}» без единого курьера`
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

    if (state.hype >= 72 && !state.botShield) {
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
      const pName = state.craftTarget?.prod?.name || 'дроп';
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
    if (s > 0) timer = setInterval(tick, s === 2 ? 800 : 1800);
  }

  $('#spd-0').addEventListener('click', () => { playSfx('speed', { speed: 0 }); setSpeed(0); });
  $('#spd-1').addEventListener('click', () => { playSfx('speed', { speed: 1 }); setSpeed(1); });
  $('#spd-2').addEventListener('click', () => { playSfx('speed', { speed: 2 }); setSpeed(2); });

  const soundBtn = $('#btn-sound');
  const syncSoundBtn = () => {
    if (!soundBtn || !window.SOUND_API) return;
    const isMuted = window.SOUND_API.isMuted();
    soundBtn.classList.toggle('muted', isMuted);
    soundBtn.querySelector('.sound-on').classList.toggle('hidden', isMuted);
    soundBtn.querySelector('.sound-off').classList.toggle('hidden', !isMuted);
  };
  if (soundBtn) {
    syncSoundBtn();
    soundBtn.addEventListener('click', () => {
      if (window.SOUND_API) window.SOUND_API.toggleMute();
      syncSoundBtn();
    });
  }

  $('#btn-theme').addEventListener('click', () => {
    const h = document.documentElement;
    h.setAttribute('data-theme', h.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  });

  $('#btn-reset').addEventListener('click', () => {
    state = createInitialState();
    saveState();
    closeDrawer();
    setBubble('.solutions', 'Новый цикл запущен. Выбери фабрику и формат первого дропа.', '', true);
    renderHUD();
    setSpeed(1);
    playSfx('reset');
  });

  renderHUD();
  if (state.gameOver) {
    setSpeed(0);
    const reason = state.cash < -150000 ? 'Кассовый разрыв: долги превысили -150k ₽.' : 'Комьюнити отвернулось от бренда (Лояльность <= 10%).';
    setBubble('Бренд закрыт', `${reason} Нажмите кнопку сброса вверху, чтобы начать заново.`, '', true);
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
