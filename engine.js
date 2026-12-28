/* ==========================================================================
   .solutions // BRANCHING STREETWEAR SIMULATOR (AUTOSAVE + EXCEPTIONS)
   ========================================================================== */

(() => {
  const DATA = window.SOLUTIONS_DATA;
  const CFG = DATA.config;
  const STORAGE_KEY = 'solutions_sim_v4';
  const PROFILE_KEY = 'solutions_founder_profile_v1';
  const ONBOARD_KEY = 'solutions_sim_onboard_v1';
  const STORY_MEMORY_KEY = 'solutions_story_memory_v1';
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

  const STAGES = DATA.stages.map((st) => ({
    name: st.name,
    goals: st.goals.map((g) => ({
      label: g.label,
      check: DATA.stageChecks[g.check] || (() => false)
    }))
  }));

  function createEmptyStory(startCash = 1500000) {
    return {
      actions: {},
      formats: {},
      products: {},
      factories: {},
      logisticsDays: {},
      logisticsSwitches: 0,
      factorySwitches: 0,
      strategySwitches: 0,
      lastStrategyFrom: null,
      lastFactoryFrom: null,
      lastLogisticsFrom: null,
      drops: {
        cultPrices: 0,
        dumpings: 0,
        belowCost: 0,
        repeats: 0,
        soldOuts: 0,
        unsoldDrops: 0,
        unsoldUnits: 0,
        doubleDropDays: 0,
        maxQty: 0,
        minQty: 9999
      },
      proposals: {
        accepted: [],
        declined: [],
        corpAccepted: 0,
        artAccepted: 0
      },
      cashPeak: startCash,
      cashMin: startCash,
      lowCashDays: 0,
      overloadEvents: 0,
      beatsSinceEvent: 0,
      beatsSinceDialogue: 0,
      totalSemanticBeats: 0,
      lastDialogueBeat: 0,
      lastEventBeat: 0,
      lastDialogueByIdBeat: {},
      pendingThreads: [],
      resolvedThreads: [],
      lastDomain: null,
      domainHistory: [],
      arcLog: [],
      recentDialogueChars: [],
      lastDialogueById: {},
      characterRipples: [],
      consequenceOverlayCount: 0,
      consequenceDomains: [],
      restIdleTicks: 0,
      logisticsDeliveryTicks: 0,
      coldHypeIdleTicks: 0,
      proactiveCommentCharge: 0,
      showcaseFullNotices: 0,
      overloadPenaltyCount: 0,
      unlocks: { products: [], formats: [], factories: [], logistics: [] }
    };
  }

  function ensureStory(s = state) {
    if (!s) return createEmptyStory();
    if (!s.story || typeof s.story !== 'object') {
      s.story = createEmptyStory(s.cash || 1500000);
    }
    const st = s.story;
    if (!st.actions) st.actions = {};
    if (!st.formats) st.formats = {};
    if (!st.products) st.products = {};
    if (!st.factories) st.factories = {};
    if (!st.logisticsDays) st.logisticsDays = {};
    if (!st.drops) st.drops = createEmptyStory().drops;
    if (!st.proposals) st.proposals = createEmptyStory().proposals;
    if (!Array.isArray(st.proposals.accepted)) st.proposals.accepted = [];
    if (!Array.isArray(st.proposals.declined)) st.proposals.declined = [];
    if (!Array.isArray(st.domainHistory)) st.domainHistory = [];
    if (!Array.isArray(st.arcLog)) st.arcLog = [];
    if (!Array.isArray(st.recentDialogueChars)) st.recentDialogueChars = [];
    if (!st.lastDialogueById || typeof st.lastDialogueById !== 'object') st.lastDialogueById = {};
    if (!st.lastDialogueByIdBeat || typeof st.lastDialogueByIdBeat !== 'object') st.lastDialogueByIdBeat = {};
    if (!Array.isArray(st.pendingThreads)) st.pendingThreads = [];
    if (!Array.isArray(st.resolvedThreads)) st.resolvedThreads = [];
    if (!Array.isArray(st.characterRipples)) st.characterRipples = [];
    if (typeof st.consequenceOverlayCount !== 'number') st.consequenceOverlayCount = 0;
    if (!Array.isArray(st.consequenceDomains)) st.consequenceDomains = [];
    if (typeof st.beatsSinceEvent !== 'number') st.beatsSinceEvent = 0;
    if (typeof st.beatsSinceDialogue !== 'number') st.beatsSinceDialogue = 0;
    if (typeof st.totalSemanticBeats !== 'number') st.totalSemanticBeats = 0;
    if (typeof st.lastDialogueBeat !== 'number') st.lastDialogueBeat = 0;
    if (typeof st.lastEventBeat !== 'number') st.lastEventBeat = 0;
    if (typeof st.cashPeak !== 'number') st.cashPeak = s.cash || 0;
    if (typeof st.cashMin !== 'number') st.cashMin = s.cash || 0;
    if (typeof st.restIdleTicks !== 'number') st.restIdleTicks = 0;
    if (typeof st.logisticsDeliveryTicks !== 'number') st.logisticsDeliveryTicks = 0;
    if (typeof st.coldHypeIdleTicks !== 'number') st.coldHypeIdleTicks = 0;
    if (typeof st.proactiveCommentCharge !== 'number') st.proactiveCommentCharge = 0;
    if (typeof st.showcaseFullNotices !== 'number') st.showcaseFullNotices = 0;
    if (typeof st.overloadPenaltyCount !== 'number') st.overloadPenaltyCount = 0;
    if (!st.unlocks || typeof st.unlocks !== 'object') {
      st.unlocks = { products: [], formats: [], factories: [], logistics: [] };
    }
    ['products', 'formats', 'factories', 'logistics'].forEach((k) => {
      if (!Array.isArray(st.unlocks[k])) st.unlocks[k] = [];
    });
    return st;
  }

  const RARITY_LABELS = {
    simple: 'простое',
    hidden: 'скрытое',
    rare: 'редкое',
    complex: 'сложное',
    good: 'свой',
    mystic: 'мистическое'
  };

  function getRarityBadge(item) {
    if (!item || !item.rarity || item.rarity === 'common') return '';
    const lbl = RARITY_LABELS[item.rarity] || item.rarity;
    const tone = item.rarity === 'mystic' ? 'fx-branch' : (item.rarity === 'rare' || item.rarity === 'good') ? 'fx-good' : '';
    return ` <span class="rarity-tag ${tone}" style="font-size:10px;opacity:.85;">· ${lbl}</span>`;
  }

  function isEntityUnlocked(kind, item, s = state) {
    if (!item) return false;
    if (!item.hidden) return true;
    // Сущности с dialogueOnly НЕ показываются в списках секций «Дропы / Студия / Доставка»
    if (item.dialogueOnly) return false;
    const st = ensureStory(s);
    if (st.unlocks && Array.isArray(st.unlocks[kind]) && st.unlocks[kind].includes(item.id)) return true;
    const flags = Array.isArray(s.flags) ? s.flags : [];
    if (item.unlockFlag && flags.includes(item.unlockFlag)) return true;
    if (Array.isArray(item.unlockAnyFlags) && item.unlockAnyFlags.some((fl) => flags.includes(fl))) return true;
    return false;
  }

  function getUnlockedList(kind, list, s = state) {
    return (list || []).filter((item) => isEntityUnlocked(kind, item, s));
  }

  function unlockEntity(kind, id, note = '') {
    const map = {
      products: DATA.products,
      formats: DATA.dropFormats,
      factories: DATA.factories,
      logistics: DATA.logisticsChannels
    };
    const labelMap = {
      products: 'ДРОПЫ',
      formats: 'ФОРМАТ',
      factories: 'ЦЕХ',
      logistics: 'ДОСТАВКА'
    };
    const item = (map[kind] || []).find((x) => x.id === id);
    if (!item) return false;
    const st = ensureStory(state);
    if (!st.unlocks[kind].includes(id)) {
      st.unlocks[kind].push(id);
      const rTxt = item.rarity && RARITY_LABELS[item.rarity] ? ` (${RARITY_LABELS[item.rarity]})` : '';
      addNews(`ОТКРЫТО · ${labelMap[kind]}`, `${item.name}${rTxt}${note ? ` — ${note}` : ''}`);
      spawnFX(`Открыто: ${item.name}`, 'fx-good');
      playSfx('award');
      return true;
    }
    return false;
  }

  function tryDequeueCraft(dropsFull) {
    if (state.crafting || state.craftTarget || dropsFull) return false;
    if (!Array.isArray(state.craftQueue) || state.craftQueue.length === 0) return false;
    const nextTarget = state.craftQueue.shift();
    state.crafting = true;
    state.craftProgress = 0;
    state.craftTarget = nextTarget;
    addNews('Цех', `Из очереди взят в пошив: ${nextTarget.name} (${nextTarget.total} шт., ${nextTarget.format?.name || 'Instock'}).`);
    playSfx('craftStart');
    return true;
  }

  // Долгосрочная семантическая память между прохождениями (0% рандома, 0% хардкода).
  // Хранит только историю показанных сцен, персонажей, событий, тем и предложений.
  let _storyMemoryCache = null;
  function loadStoryMemory() {
    if (_storyMemoryCache) return _storyMemoryCache;
    const empty = { runIndex: 1, dialogues: {}, chars: {}, events: {}, proposals: {}, domains: {} };
    try {
      const raw = localStorage.getItem(STORY_MEMORY_KEY);
      if (!raw) { _storyMemoryCache = empty; return _storyMemoryCache; }
      const p = JSON.parse(raw);
      _storyMemoryCache = {
        runIndex: typeof p.runIndex === 'number' && p.runIndex >= 1 ? p.runIndex : 1,
        dialogues: p.dialogues && typeof p.dialogues === 'object' ? p.dialogues : {},
        chars: p.chars && typeof p.chars === 'object' ? p.chars : {},
        events: p.events && typeof p.events === 'object' ? p.events : {},
        proposals: p.proposals && typeof p.proposals === 'object' ? p.proposals : {},
        domains: p.domains && typeof p.domains === 'object' ? p.domains : {}
      };
    } catch (_) {
      _storyMemoryCache = empty;
    }
    return _storyMemoryCache;
  }

  function saveStoryMemory() {
    try {
      localStorage.setItem(STORY_MEMORY_KEY, JSON.stringify(loadStoryMemory()));
    } catch (_) {}
  }

  function bumpStoryMemoryEntry(bucket, key) {
    if (!key) return;
    const mem = loadStoryMemory();
    if (!mem[bucket]) mem[bucket] = {};
    const cur = mem[bucket][key] || { count: 0, lastRun: 0 };
    mem[bucket][key] = { count: cur.count + 1, lastRun: mem.runIndex };
    saveStoryMemory();
  }

  function advanceStoryRunIndex() {
    const mem = loadStoryMemory();
    mem.runIndex = (mem.runIndex || 0) + 1;
    saveStoryMemory();
  }

  // Семантическая новизна: возвращает поправку к весу кандидата.
  // Ничего не блокирует навсегда: сцены из прошлого забега мягко уступают свежим релевантным веткам.
  function semanticNoveltyDelta(bucket, key, freshBonus = 10, lastRunPenalty = 16) {
    const mem = loadStoryMemory();
    const rec = (mem[bucket] && mem[bucket][key]) || null;
    if (!rec || !rec.count) return freshBonus;
    const runsAgo = Math.max(0, (mem.runIndex || 1) - (rec.lastRun || 0));
    const recencyPen = runsAgo === 0 ? lastRunPenalty : runsAgo === 1 ? Math.round(lastRunPenalty * 0.72) : runsAgo === 2 ? Math.round(lastRunPenalty * 0.38) : 0;
    const freqPen = Math.min(12, Math.max(0, rec.count - 1) * 3);
    return -(recencyPen + freqPen);
  }

  function semanticLastRun(bucket, key) {
    const mem = loadStoryMemory();
    const rec = (mem[bucket] && mem[bucket][key]) || null;
    return rec ? (rec.lastRun || 0) : 0;
  }

  function semanticSeenCount(bucket, key) {
    const mem = loadStoryMemory();
    const rec = (mem[bucket] && mem[bucket][key]) || null;
    return rec ? (rec.count || 0) : 0;
  }

  // Семантический профиль персонажей: какие оси ДНК и сигналы состояния естественно притягивают каждого героя.
  const CHAR_SEMANTIC_AFFINITY = {
    factory_boss:    { axes: { craft: 1.0, underground: 0.3 }, signal: (s) => (s.quality < 72 ? 12 : 0) + ((__st(s).factorySwitches || 0) >= 1 ? 6 : 0) + (s.factoryId === 'ru_outsource' || s.factoryId === 'spb_atelier' ? 4 : 0) },
    reseller_broker: { axes: { media: 0.7, underground: 0.5 }, signal: (s) => (s.hype >= 58 ? 8 : 0) + (s.cash < 620000 ? 8 : 0) + ((__drops(s).unsoldDrops || 0) >= 1 ? 7 : 0) },
    zine_editor:     { axes: { media: 1.0, underground: 0.6 }, signal: (s) => (s.hype >= 50 ? 6 : 0) + ((s.flags || []).includes('took_bank_b2b') || (s.flags || []).includes('refused_bank') ? 9 : 0) },
    lead_designer:   { axes: { craft: 0.8, avantgarde: 0.6 },  signal: (s) => (s.burnout >= 50 ? 12 : 0) + (s.designers >= 2 ? 7 : 0) },
    angel_shark:     { axes: { media: 0.8 },                   signal: (s) => (s.cash < 460000 ? 12 : s.cash >= 1800000 ? 9 : 0) + ((s.flags || []).includes('invested') ? 6 : 0) },
    community_voice: { axes: { underground: 1.0 },             signal: (s) => (s.loyalty < 64 ? 10 : 0) + (s.deliveryQueue >= 22 ? 8 : 0) + (__fmt(s, 'preorder') >= 1 ? 5 : 0) },
    courier_captain: { axes: { underground: 0.6, craft: 0.3 }, signal: (s) => (s.deliveryQueue >= 22 ? 11 : 0) + (s.mopeds >= 2 ? 7 : 0) },
    copycat_rival:   { axes: { avantgarde: 0.7, media: 0.6 },  signal: (s) => (s.hype >= 56 ? 8 : 0) + ((s.flags || []).includes('patterns_stolen') || (s.flags || []).includes('leaked_chat') ? 12 : 0) },
    shenzhen_agent:  { axes: { avantgarde: 0.6, craft: 0.5 },  signal: (s) => (s.factoryId === 'china_oem' ? 14 : 0) + (__fac(s, 'china_oem') >= 1 ? 8 : 0) + ((s.flags || []).includes('china_ykk_paid') || (s.flags || []).includes('china_cheap_zip') ? 8 : 0) },
    gallery_curator: { axes: { avantgarde: 1.0, craft: 0.7 },  signal: (s) => (s.quality >= 75 ? 9 : 0) + ((__drops(s).cultPrices || 0) >= 1 ? 9 : 0) + ((s.flags || []).includes('museum_collab') || (s.flags || []).includes('atelier_signed') ? 8 : 0) }
  };

  function calcCharSemanticResonance(charId, s = state) {
    const prof = CHAR_SEMANTIC_AFFINITY[charId];
    if (!prof) return 0;
    const dna = (s && s.brand && s.brand.dna) || { underground: 50, craft: 50, avantgarde: 50, media: 50 };
    let dnaScore = 0;
    for (const [axis, w] of Object.entries(prof.axes || {})) {
      dnaScore += ((dna[axis] || 50) - 50) * 0.32 * w;
    }
    let sigScore = 0;
    try { sigScore = prof.signal ? prof.signal(s) : 0; } catch (_) {}
    return Math.round(dnaScore + sigScore);
  }

  function createEmptyCharacters() {
    const out = {};
    const defs = (DATA && DATA.characters) || {};
    Object.keys(defs).forEach((id) => {
      out[id] = {
        met: false,
        trust: 0,
        respect: 0,
        leverage: 0,
        friction: 0,
        tension: 0,
        arc: 0,
        revealStage: 0,
        severed: false,
        betrayed: false,
        exposed: false,
        promisesKept: 0,
        promisesBroken: 0,
        moneyPaid: 0,
        moneyDenied: 0,
        lastDay: 0,
        lastInteractionBeat: 0,
        talkedCount: 0,
        refusedCount: 0,
        lastOutcome: null,
        lastSummary: '',
        revealed: [],
        memory: []
      };
    });
    return out;
  }

  function getCharacterIdFromDlg(dlgDef) {
    if (!dlgDef) return null;
    if (dlgDef.charId && DATA.characters && DATA.characters[dlgDef.charId]) return dlgDef.charId;
    const raw = String(dlgDef.id || '').replace(/^dlg_/, '').replace(/_act[23]$/, '').replace(/_echo$/, '');
    if (DATA.characters && DATA.characters[raw]) return raw;
    return null;
  }

  // Живая сеть связей: решения с одним человеком откликаются в отношении других персонажей
  const CHARACTER_RIPPLE_MAP = {
    factory_boss: {
      good: [{ id: 'lead_designer', dTrust: 1, dTension: 0, note: 'оценил уважение к цеху' }],
      bad: [
        { id: 'lead_designer', dTrust: -1, dTension: 1, note: 'напрягся из-за ссоры с Buzzer' },
        { id: 'shenzhen_agent', dTrust: 1, dTension: 0, note: 'ждёт, что ты уйдёшь на южный канал' }
      ]
    },
    reseller_broker: {
      good: [{ id: 'community_voice', dTrust: -1, dTension: 1, note: 'косо смотрит на твои сделки с Slackjaw' }],
      bad: [
        { id: 'community_voice', dTrust: 1, dTension: -1, note: 'увидел, что ты не прогнулся под Slackjaw' },
        { id: 'courier_captain', dTrust: 1, dTension: 0, note: 'уважает жёсткий отпор перекупам' }
      ]
    },
    zine_editor: {
      good: [{ id: 'gallery_curator', dTrust: 1, dTension: -1, note: 'заметила честную прессу о бренде' }],
      bad: [{ id: 'copycat_rival', dTrust: 0, dTension: 1, note: 'потирает руки после жёсткой колонки' }]
    },
    lead_designer: {
      good: [{ id: 'factory_boss', dTrust: 1, dTension: 0, note: 'рад, что студия бережёт конструкторов' }],
      bad: [{ id: 'community_voice', dTrust: -1, dTension: 1, note: 'в чате поползли слухи о выгорании команды' }]
    },
    angel_shark: {
      good: [
        { id: 'zine_editor', dTrust: -1, dTension: 1, note: 'подозревает продажу контроля фонду' },
        { id: 'community_voice', dTrust: -1, dTension: 1, note: 'фанаты боятся корпоративного разворота' }
      ],
      bad: [{ id: 'zine_editor', dTrust: 1, dTension: 0, note: 'уважает отказ от кабальных денег' }]
    },
    community_voice: {
      good: [{ id: 'courier_captain', dTrust: 1, dTension: 0, note: 'слышит тёплый отклик от покупателей' }],
      bad: [{ id: 'zine_editor', dTrust: -1, dTension: 1, note: 'фиксирует охлаждение фанатского ядра' }]
    },
    courier_captain: {
      good: [{ id: 'community_voice', dTrust: 1, dTension: -1, note: 'люди хвалят ночную доставку' }],
      bad: [{ id: 'community_voice', dTrust: -1, dTension: 1, note: 'в чате жалуются на сорванную линию' }]
    },
    copycat_rival: {
      good: [{ id: 'lead_designer', dTrust: 1, dTension: -1, note: 'спокойнее, когда конфликт за крой закрыт' }],
      bad: [{ id: 'zine_editor', dTrust: 0, dTension: 1, note: 'следит за войной за товарный знак' }]
    },
    shenzhen_agent: {
      good: [{ id: 'factory_boss', dTrust: -1, dTension: 1, note: 'видит, что ты всё глубже уходишь в Китай' }],
      bad: [{ id: 'factory_boss', dTrust: 1, dTension: 0, note: 'рад возвращению фокуса на свой цех' }]
    },
    gallery_curator: {
      good: [
        { id: 'zine_editor', dTrust: 1, dTension: -1, note: 'готова писать про культурный выход' },
        { id: 'copycat_rival', dTrust: -1, dTension: 1, note: 'злится, что его не пускают в этот круг' }
      ],
      bad: [{ id: 'community_voice', dTrust: 1, dTension: 0, note: 'двор рад, что бренд не пошёл в позу' }]
    }
  };

  function applyCharacterRipples(sourceCharId, tone, sourceName = '') {
    const table = CHARACTER_RIPPLE_MAP[sourceCharId];
    if (!table) return;
    const list = table[tone === 'good' ? 'good' : tone === 'bad' ? 'bad' : ''] || [];
    if (!list.length) return;
    const chars = ensureCharacters(state);
    const st = ensureStory(state);
    const cDefs = DATA.characters || {};
    for (const r of list) {
      const target = chars[r.id];
      const tDef = cDefs[r.id];
      if (!target || !tDef || !target.met) continue;
      target.trust = Math.max(-10, Math.min(10, target.trust + (r.dTrust || 0)));
      target.respect = Math.max(-10, Math.min(10, (target.respect || 0) + (r.dRespect || 0)));
      target.friction = Math.max(0, Math.min(10, (target.friction || 0) + (r.dTension || 0)));
      target.tension = Math.max(0, Math.min(10, (target.tension || 0) + (r.dTension || 0)));
      if (r.dLeverage) target.leverage = Math.max(0, Math.min(10, (target.leverage || 0) + r.dLeverage));
      if (target.beliefs) {
        target.beliefs.warmth = Math.max(-10, Math.min(10, target.beliefs.warmth + (r.dTrust || 0) * 0.5));
        target.beliefs.integrity = Math.max(-10, Math.min(10, target.beliefs.integrity + (r.dTrust || 0) * 0.35));
        target.beliefs.respect = Math.max(-10, Math.min(10, target.beliefs.respect + (r.dRespect || 0) * 0.55));
        target.beliefs.resentment = Math.max(0, Math.min(10, target.beliefs.resentment + (r.dTension || 0) * 0.55));
        if (r.dLeverage) target.beliefs.leverage = Math.max(0, Math.min(10, target.beliefs.leverage + r.dLeverage * 0.55));
      }
      const line = `${r.note}`;
      target.memory.unshift(line);
      if (target.memory.length > 6) target.memory.length = 6;
      st.characterRipples.unshift({
        day: state.day,
        from: sourceName || (cDefs[sourceCharId]?.name || sourceCharId),
        to: tDef.name,
        dTrust: r.dTrust || 0,
        note: r.note
      });
      if (st.characterRipples.length > 16) st.characterRipples.length = 16;
    }
  }

  function ensureCharacters(s = state) {
    if (!s) return createEmptyCharacters();
    if (!s.characters || typeof s.characters !== 'object') {
      s.characters = createEmptyCharacters();
    }
    const defs = (DATA && DATA.characters) || {};
    Object.keys(defs).forEach((id) => {
      if (!s.characters[id] || typeof s.characters[id] !== 'object') {
        s.characters[id] = {
          met: false, trust: 0, respect: 0, leverage: 0, friction: 0, tension: 0, arc: 0,
          revealStage: 0, severed: false, betrayed: false, exposed: false,
          promisesKept: 0, promisesBroken: 0, moneyPaid: 0, moneyDenied: 0,
          lastDay: 0, lastInteractionBeat: 0, lastOutcome: null, lastSummary: '',
          revealed: [], memory: []
        };
      }
      const c = s.characters[id];
      if (!Array.isArray(c.revealed)) c.revealed = [];
      if (!Array.isArray(c.memory)) c.memory = [];
      if (typeof c.trust !== 'number') c.trust = 0;
      if (typeof c.tension !== 'number') c.tension = 0;
      if (typeof c.respect !== 'number') c.respect = Math.round(c.trust * 0.7);
      if (typeof c.friction !== 'number') c.friction = Math.max(0, Math.min(10, c.tension));
      if (typeof c.leverage !== 'number') c.leverage = 0;
      if (typeof c.arc !== 'number') c.arc = 0;
      if (typeof c.revealStage !== 'number') c.revealStage = c.revealed.length;
      if (typeof c.severed !== 'boolean') c.severed = c.trust <= -5;
      if (typeof c.betrayed !== 'boolean') c.betrayed = false;
      if (typeof c.exposed !== 'boolean') c.exposed = false;
      if (typeof c.promisesKept !== 'number') c.promisesKept = 0;
      if (typeof c.promisesBroken !== 'number') c.promisesBroken = 0;
      if (typeof c.moneyPaid !== 'number') c.moneyPaid = 0;
      if (typeof c.moneyDenied !== 'number') c.moneyDenied = 0;
      if (typeof c.lastDay !== 'number') c.lastDay = 0;
      if (typeof c.lastInteractionBeat !== 'number') c.lastInteractionBeat = 0;
      if (typeof c.talkedCount !== 'number') c.talkedCount = c.met ? Math.max(1, c.arc || 1) : 0;
      if (typeof c.refusedCount !== 'number') c.refusedCount = 0;
      if (typeof c.lastSummary !== 'string') c.lastSummary = '';
    });
    // Миграция старых сейвов: восстановить встречи только по реально завершённым беседам или явным флагам
    const seen = new Set(s.seenDialogues || []);
    const flags = new Set(s.flags || []);
    Object.entries(defs).forEach(([id, def]) => {
      const c = s.characters[id];
      const hasFlag = (def.flags?.ally && flags.has(def.flags.ally)) || (def.flags?.rival && flags.has(def.flags.rival));
      if (!c.met && (seen.has(`dlg_${id}`) || hasFlag)) {
        c.met = true;
        c.talkedCount = Math.max(c.talkedCount || 0, 1);
        if (c.arc < 1) c.arc = 1;
        if (def.flags?.ally && flags.has(def.flags.ally) && c.trust === 0) { c.trust = 3; c.respect = Math.max(c.respect, 2); }
        if (def.flags?.rival && flags.has(def.flags.rival) && c.trust === 0) { c.trust = -3; c.friction = Math.max(c.friction, 4); }
        if (def.secrets?.base && !c.revealed.includes(def.secrets.base)) c.revealed.push(def.secrets.base);
      }
      if (window.SOLUTIONS_SEMANTICS && typeof window.SOLUTIONS_SEMANTICS.ensureSemanticState === 'function') {
        window.SOLUTIONS_SEMANTICS.ensureSemanticState(c, id);
      }
    });
    return s.characters;
  }

  function computeCharacterStance(charId, c, s = state) {
    if (!c || !c.met) return { id: 'unknown', label: 'Незнакомы', visibleLabel: 'Незнакомы', hint: '', cls: '' };
    if (window.SOLUTIONS_SEMANTICS && typeof window.SOLUTIONS_SEMANTICS.resolveCharacterAttractor === 'function' && charId && window.SOLUTIONS_SEMANTICS.CHARACTER_SEMANTICS[charId]) {
      return window.SOLUTIONS_SEMANTICS.resolveCharacterAttractor(charId, c, s);
    }
    const cDef = (DATA && DATA.characters && charId && DATA.characters[charId]) || {};
    const nature = cDef.nature || 'craft_partner';
    const trust = c.trust || 0;
    const respect = typeof c.respect === 'number' ? c.respect : Math.round(trust * 0.7);
    const leverage = c.leverage || 0;
    const friction = typeof c.friction === 'number' ? c.friction : (c.tension || 0);
    const broken = c.promisesBroken || 0;
    const kept = c.promisesKept || 0;
    const cashLow = Boolean(s && (s.cash || 0) < 600000);
    const qualityLow = Boolean(s && (s.quality || 0) < 70);
    const canExploit = nature === 'predator' || nature === 'opportunist' || nature === 'broker_pragmatic';
    const canMentor = nature === 'mentor_loyal' || nature === 'idealist' || nature === 'patron_gatekeeper';
    const isTraitorRisk = c.betrayed || (
      (nature === 'opportunist' || nature === 'predator' || nature === 'rival_mirror' || nature === 'broker_pragmatic') &&
      friction >= 5 && (leverage >= 3 || broken >= 1 || cashLow)
    ) || (nature === 'craft_partner' && friction >= 6 && trust <= -2);

    if (c.severed || (trust <= -5 && friction >= 4)) {
      return { id: 'severed', label: 'Разрыв', visibleLabel: 'Разрыв', cls: 'fx-bad' };
    }
    if (isTraitorRisk && (c.betrayed || trust <= -2)) {
      return {
        id: 'traitor',
        label: 'Предатель',
        visibleLabel: c.exposed || c.betrayed ? 'Предатель' : 'Ведёт двойную игру',
        cls: 'fx-bad'
      };
    }
    if (canExploit && leverage >= 3 && (trust < 3 || cashLow || (c.moneyPaid || 0) > (c.moneyDenied || 0) + 1)) {
      return {
        id: 'using_you',
        label: 'Использует тебя',
        visibleLabel: c.exposed || (c.revealed || []).length >= 2 ? 'Использует тебя' : 'Улыбается с расчётом',
        cls: 'fx-bad'
      };
    }
    if (trust >= 5 && respect >= 3 && friction <= 3) {
      return { id: 'friend', label: 'Свой человек', visibleLabel: 'Свой человек', cls: 'fx-good' };
    }
    if (canMentor && respect >= 2 && trust >= 2 && friction <= 4 && !qualityLow) {
      return { id: 'mentor', label: 'Наставник', visibleLabel: 'Наставник', cls: 'fx-good' };
    }
    if (respect >= 2 && trust <= 0 && (nature === 'rival_mirror' || friction >= 3)) {
      return { id: 'rival', label: 'Соперник', visibleLabel: 'Соперник', cls: '' };
    }
    if (trust >= 2 && respect >= 1 && friction <= 4) {
      return { id: 'ally', label: 'Союзник', visibleLabel: 'Союзник', cls: 'fx-good' };
    }
    if (friction >= 4 || broken > kept || trust <= -2) {
      return { id: 'wary', label: 'Настороже', visibleLabel: 'Настороже', cls: 'fx-bad' };
    }
    if (respect >= 1 && Math.abs(trust) <= 1) {
      return { id: 'partner', label: 'Рабочий расчёт', visibleLabel: 'Рабочий расчёт', cls: '' };
    }
    return { id: 'wary', label: 'Присматривается', visibleLabel: 'Присматривается', cls: '' };
  }

  function isRunLocked(s = state) {
    return Boolean(
      s.gameOver
      || s.seasonEnded
      || (s.activeEvent && s.activeEvent.id === 'ev_season_finale')
    );
  }

  function getCharacterBond(c, charId = null) {
    const base = computeCharacterStance(charId, c, state);
    const SEM = window.SOLUTIONS_SEMANTICS;
    if (SEM && typeof SEM.resolveSemanticStanceLabel === 'function') {
      return SEM.resolveSemanticStanceLabel(charId, c, state, base);
    }
    return base;
  }

  function getAdaptiveCharacterRole(charId, c, fallbackRole = '') {
    const SEM = window.SOLUTIONS_SEMANTICS;
    if (SEM && typeof SEM.resolveSemanticRole === 'function') {
      return SEM.resolveSemanticRole(charId, c, state, fallbackRole);
    }
    return fallbackRole;
  }

  function revealNextCharacterLayer(c, cDef, preferredText = null, forceEvenSevered = false) {
    if (!c || !cDef) return null;
    if (c.severed && !forceEvenSevered) return null;
    if (!Array.isArray(c.revealed)) c.revealed = [];
    if (preferredText && !c.revealed.includes(preferredText)) {
      c.revealed.push(preferredText);
      c.revealStage = Math.max(c.revealStage || 0, c.revealed.length);
      return preferredText;
    }
    const secrets = cDef.secrets || {};
    const ordered = [];
    if (secrets.base) ordered.push(secrets.base);
    if (c.trust >= 1 && secrets.good) ordered.push(secrets.good);
    else if ((c.trust <= -1 || c.tension >= 4 || c.lastOutcome === 'bad' || c.lastOutcome === 'refused') && secrets.bad) ordered.push(secrets.bad);
    if ((c.arc >= 2 || c.promisesKept >= 1 || Math.abs(c.trust) >= 3) && secrets.deep) ordered.push(secrets.deep);
    if (c.arc >= 3 && c.trust >= 2 && secrets.finale) ordered.push(secrets.finale);

    for (const line of ordered) {
      if (!c.revealed.includes(line)) {
        c.revealed.push(line);
        c.revealStage = Math.max(c.revealStage || 0, c.revealed.length);
        return line;
      }
    }
    return null;
  }

  function captureThreadSnapshot(s = state) {
    return {
      dropsCount: s.dropsCount || 0,
      quality: s.quality || 0,
      cash: s.cash || 0,
      hype: s.hype || 0,
      loyalty: s.loyalty || 0,
      burnout: s.burnout || 0,
      designers: s.designers || 1,
      mopeds: s.mopeds || 1,
      deliveryQueue: s.deliveryQueue || 0,
      factoryId: s.factoryId || 'ru_outsource',
      logisticsId: s.logisticsId || 'moped',
      factorySwitches: (__st(s).factorySwitches || 0),
      logisticsSwitches: (__st(s).logisticsSwitches || 0),
      corpAccepted: (__props(s).corpAccepted || 0),
      audits: __act(s, 'audit'),
      marketing: __act(s, 'marketing'),
      rests: __act(s, 'rest')
    };
  }

  function enqueueStoryThread(payload, fallbackCharId = null) {
    if (!payload || !payload.id) return false;
    const st = ensureStory(state);
    const exists = st.pendingThreads.some((t) => t.id === payload.id)
      || st.resolvedThreads.some((t) => t.id === payload.id);
    if (exists) return false;
    const thr = {
      id: payload.id,
      charId: payload.charId || fallbackCharId || null,
      title: payload.title || 'Незакрытый разговор',
      kind: payload.kind || 'promise',
      summary: payload.summary || '',
      resolverId: payload.resolverId || null,
      minBeatsAfter: typeof payload.minBeatsAfter === 'number' ? payload.minBeatsAfter : 3,
      createdBeat: st.totalSemanticBeats || 0,
      createdDay: state.day,
      snap: captureThreadSnapshot(state),
      meta: payload.meta ? { ...payload.meta } : {}
    };
    st.pendingThreads.push(thr);
    if (thr.charId) {
      const c = ensureCharacters(state)[thr.charId];
      if (c) {
        c.memory.unshift(`В процессе: ${thr.title}`);
        if (c.memory.length > 6) c.memory.length = 6;
      }
    }
    return true;
  }

  function evaluateStoryThreads() {
    if (state.gameOver) return false;
    const st = ensureStory(state);
    if (!st.pendingThreads.length) return false;
    const resolvers = (DATA && DATA.threadResolvers) || {};
    const chars = ensureCharacters(state);
    const cDefs = (DATA && DATA.characters) || {};

    let triggeredAny = false;
    const keep = [];

    for (const thr of st.pendingThreads) {
      const beatsElapsed = (st.totalSemanticBeats || 0) - (thr.createdBeat || 0);
      const resDef = thr.resolverId ? resolvers[thr.resolverId] : null;
      if (!resDef) {
        if (typeof console !== 'undefined' && console.warn) {
          console.warn('[story] missing threadResolver:', thr.resolverId, thr.id);
        }
        continue;
      }
      let ready = false;
      try {
        ready = beatsElapsed >= (thr.minBeatsAfter || 2) && Boolean(resDef.ready(state, thr, chars));
      } catch (_) {
        ready = false;
      }
      if (!ready || triggeredAny) {
        keep.push(thr);
        continue;
      }

      // Развязка отложенной нити!
      let out = null;
      try {
        out = resDef.resolve(state, thr, chars);
      } catch (_) {
        out = null;
      }
      if (!out) {
        keep.push(thr);
        continue;
      }

      triggeredAny = true;
      st.resolvedThreads.unshift({
        id: thr.id,
        charId: thr.charId,
        title: thr.title,
        day: state.day,
        beat: st.totalSemanticBeats || 0,
        tone: out.tone || 'mixed',
        summary: out.summary || thr.title
      });
      if (st.resolvedThreads.length > 24) st.resolvedThreads.length = 24;

      applyStoryFx(out.fx, out.setFlag, out.clearFlag);

      if (thr.charId && chars[thr.charId]) {
        const c = chars[thr.charId];
        const cDef = cDefs[thr.charId] || {};
        c.met = true;
        c.lastDay = state.day;
        c.lastInteractionBeat = st.totalSemanticBeats || 0;
        const dt = out.trustDelta || 0;
        const dn = out.tensionDelta || 0;
        const dr = typeof out.respectDelta === 'number' ? out.respectDelta : (dt > 0 ? 1 : dt < 0 ? -1 : 0);
        const dl = out.leverageDelta || 0;
        const df = typeof out.frictionDelta === 'number' ? out.frictionDelta : dn;
        c.trust = Math.max(-10, Math.min(10, c.trust + dt));
        c.respect = Math.max(-10, Math.min(10, (c.respect || 0) + dr));
        c.leverage = Math.max(0, Math.min(10, (c.leverage || 0) + dl));
        c.friction = Math.max(0, Math.min(10, (c.friction || 0) + df));
        c.tension = Math.max(0, Math.min(10, c.tension + dn));
        if (c.beliefs) {
          c.beliefs.warmth = Math.max(-10, Math.min(10, c.beliefs.warmth + dt * 0.65));
          c.beliefs.integrity = Math.max(-10, Math.min(10, c.beliefs.integrity + dt * 0.5));
          c.beliefs.respect = Math.max(-10, Math.min(10, c.beliefs.respect + dr * 0.7));
          c.beliefs.leverage = Math.max(0, Math.min(10, c.beliefs.leverage + dl * 0.7));
          c.beliefs.resentment = Math.max(0, Math.min(10, c.beliefs.resentment + df * 0.65));
        }
        if (out.betrayed) c.betrayed = true;
        if (out.exposed) c.exposed = true;
        if (out.promiseResult === 'kept') c.promisesKept = (c.promisesKept || 0) + 1;
        if (out.promiseResult === 'broken') c.promisesBroken = (c.promisesBroken || 0) + 1;
        if (c.trust <= -5 || (c.friction >= 8 && c.trust <= -2)) c.severed = true;
        else if (c.severed && c.trust >= -1 && c.friction <= 5) c.severed = false;
        c.lastOutcome = out.tone || 'mixed';
        c.lastSummary = out.summary || thr.title;
        c.memory.unshift(out.summary || thr.title);
        if (c.memory.length > 6) c.memory.length = 6;
        revealNextCharacterLayer(c, cDef, out.reveal || null, Boolean(out.revealEvenSevered));
        if (out.tone === 'good' || out.tone === 'bad') {
          applyCharacterRipples(thr.charId, out.tone, cDef.name || thr.charId);
        }
      }

      if (out.followUpThread) {
        enqueueStoryThread(out.followUpThread, thr.charId);
      }

      const whoName = (thr.charId && cDefs[thr.charId]?.name) || 'Контакт';
      const newsText = out.summary ? `${whoName}: ${out.summary}` : `${whoName}: закрыт вопрос «${thr.title}».`;
      addNews(out.newsTag || 'ОТКЛИК', newsText);
      recordArcBeat('thread', `${whoName} · ${thr.title}`, thr.summary || 'Отложенная договорённость', out.summary || 'Развязка', 'Отклик');

      if (!state.activeEvent && !state.activeDialogue && state.botAttackTicks === 0) {
        const bubbleText = out.speech || out.summary || newsText;
        const lockMs = Math.max(6800, Math.min(11500, String(bubbleText).length * 55));
        const dayHint = typeof thr.createdDay === 'number' && thr.createdDay < state.day
          ? `день ${thr.createdDay}`
          : '';
        const originStatus = thr.title
          ? (dayHint ? `Отклик (${dayHint}) · ${thr.title}` : `Отклик · ${thr.title}`)
          : (dayHint ? `Отклик (${dayHint})` : 'Отклик');
        const originPrefix = (thr.title && dayHint)
          ? `Помнишь разговор (${dayHint}: «${thr.title}»)? `
          : (thr.title ? `Помнишь «${thr.title}»? ` : '');
        const outcomeWithContext = out.summary && out.speech && out.summary !== out.speech
          ? `${originPrefix}${out.summary}`
          : (originPrefix ? `${originPrefix}${out.summary || ''}` : '');
        setBubble(whoName, bubbleText, '', true, originStatus, {
          outcomeText: outcomeWithContext,
          outcomeTone: out.tone || 'mixed',
          lockReadMs: lockMs,
          accentColor: (thr.charId && cDefs[thr.charId]?.accent) || ''
        });
        playSfx(out.tone === 'bad' ? 'fail' : 'event');
      }
      addSemanticBeat(1);
    }

    st.pendingThreads = keep;
    if (triggeredAny) {
      renderHUD();
      syncDrawerInPlace();
      saveState();
    }
    return triggeredAny;
  }

  function applyDialogueOutcomeToCharacter(def, dlg, res, fin, refused = false) {
    const charId = getCharacterIdFromDlg(def);
    if (!charId) return;
    const chars = ensureCharacters(state);
    const st = ensureStory(state);
    const c = chars[charId];
    const cDef = (DATA.characters || {})[charId] || {};
    c.lastDay = state.day;
    c.lastInteractionBeat = st.totalSemanticBeats || 0;
    const actNum = def.act || 1;
    if (refused) {
      c.refusedCount = (c.refusedCount || 0) + 1;
      const refTrust = (def.refuse && typeof def.refuse.trustDelta === 'number') ? def.refuse.trustDelta : -1;
      const refTension = (def.refuse && typeof def.refuse.tensionDelta === 'number') ? def.refuse.tensionDelta : 1;
      const refRespect = (def.refuse && typeof def.refuse.respectDelta === 'number')
        ? def.refuse.respectDelta
        : (c.met || refTrust < 0 ? -1 : 0);
      c.trust = Math.max(-10, Math.min(10, c.trust + refTrust));
      c.respect = Math.max(-10, Math.min(10, (c.respect || 0) + refRespect));
      c.friction = Math.max(0, Math.min(10, (c.friction || 0) + (c.met ? Math.max(1, refTension) : Math.max(0, refTension))));
      c.tension = Math.max(0, Math.min(10, c.tension + refTension));
      if (c.beliefs) {
        c.beliefs.warmth = Math.max(-10, Math.min(10, c.beliefs.warmth + refTrust * 0.6));
        if (refRespect !== 0) c.beliefs.respect = Math.max(-10, Math.min(10, c.beliefs.respect + refRespect * 0.6));
        c.beliefs.resentment = Math.max(0, Math.min(10, c.beliefs.resentment + (c.met ? Math.max(1, refTension) : Math.max(0, refTension)) * 0.6));
      }
      c.lastOutcome = 'refused';
      c.lastSummary = (c.talkedCount || 0) === 0 ? 'Ты отложил первую встречу' : 'Ты отложил разговор';
      c.memory.unshift(c.lastSummary);
    } else {
      c.met = true;
      c.talkedCount = (c.talkedCount || 0) + 1;
      if (actNum > c.arc) c.arc = actNum;
      const m = (dlg && dlg.meter) || {};
      const tone = (res && res.tone) || 'mixed';
      const d1 = (res && res.char1Delta) || null;
      const dTrust = d1 && typeof d1.trust === 'number'
        ? d1.trust
        : (typeof res?.trustDelta === 'number')
        ? res.trustDelta
        : tone === 'good' ? Math.max(1, Math.min(2, m.trust || 1))
        : tone === 'bad' ? Math.min(-1, Math.max(-3, m.trust || -1))
        : (m.trust >= 2 ? 1 : m.trust <= -2 ? -1 : 0);
      const dRespect = d1 && typeof d1.respect === 'number'
        ? d1.respect
        : (typeof res?.respectDelta === 'number')
        ? res.respectDelta
        : (tone === 'good' ? 1 : tone === 'bad' ? -1 : (m.leverage >= 2 ? 1 : 0));
      const dLeverage = d1 && typeof d1.leverage === 'number'
        ? d1.leverage
        : (typeof res?.leverageDelta === 'number')
        ? res.leverageDelta
        : (m.leverage > 0 ? 1 : 0);
      const dTension = d1 && typeof d1.tension === 'number'
        ? d1.tension
        : (typeof res?.tensionDelta === 'number')
        ? res.tensionDelta
        : tone === 'bad' ? 2 : tone === 'good' ? -1 : (m.tension >= 2 ? 1 : 0);
      const dFriction = d1 && typeof d1.friction === 'number'
        ? d1.friction
        : (typeof res?.frictionDelta === 'number') ? res.frictionDelta : dTension;

      c.trust = Math.max(-10, Math.min(10, c.trust + dTrust));
      c.respect = Math.max(-10, Math.min(10, (c.respect || 0) + dRespect));
      c.leverage = Math.max(0, Math.min(10, (c.leverage || 0) + dLeverage));
      c.friction = Math.max(0, Math.min(10, (c.friction || 0) + dFriction));
      c.tension = Math.max(0, Math.min(10, c.tension + dTension));
      if (c.beliefs) {
        c.beliefs.warmth = Math.max(-10, Math.min(10, c.beliefs.warmth + dTrust * 0.6));
        c.beliefs.integrity = Math.max(-10, Math.min(10, c.beliefs.integrity + dTrust * 0.5));
        c.beliefs.respect = Math.max(-10, Math.min(10, c.beliefs.respect + dRespect * 0.7));
        c.beliefs.leverage = Math.max(0, Math.min(10, c.beliefs.leverage + dLeverage * 0.7));
        c.beliefs.resentment = Math.max(0, Math.min(10, c.beliefs.resentment + dFriction * 0.65));
      }
      if (fin && fin.fx && fin.fx.cash < 0) c.moneyPaid = (c.moneyPaid || 0) + 1;
      if (res && res.moneyDenied) c.moneyDenied = (c.moneyDenied || 0) + 1;
      if (res && res.betrayed) c.betrayed = true;
      if (res && res.exposed) c.exposed = true;
      c.lastOutcome = tone;
      const note = (res && res.char1Note) || (fin && fin.label ? fin.label : (res && res.summary ? res.summary : 'разговор'));
      c.lastSummary = (res && res.summary) || note;
      c.memory.unshift(note);
    }
    if (c.trust <= -5 || (c.friction >= 8 && c.trust <= -2)) c.severed = true;
    else if (c.severed && c.trust >= -1 && c.friction <= 5) c.severed = false;
    if (c.memory.length > 6) c.memory.length = 6;

    // Постепенное раскрытие: максимум 1 новый слой за разговор (и только если связь не оборвана)
    const preferredReveal = def.revealText || (def.revealKey && cDef.secrets && cDef.secrets[def.revealKey]) || null;
    if (!refused && !def.deferReveal) {
      revealNextCharacterLayer(c, cDef, preferredReveal, false);
    } else if (refused && c.met && c.revealStage === 0) {
      revealNextCharacterLayer(c, cDef, null, true);
    }

    // Если это сцена-перекрёсток с участием второго персонажа — обновляем и его (только если беседа состоялась)
    if (!refused && def.charId2 && chars[def.charId2]) {
      const c2 = chars[def.charId2];
      const c2Def = (DATA.characters || {})[def.charId2] || {};
      c2.met = true;
      c2.talkedCount = (c2.talkedCount || 0) + 1;
      c2.lastDay = state.day;
      c2.lastInteractionBeat = st.totalSemanticBeats || 0;
      const d2 = (res && res.char2Delta) || (res && res.tone === 'good' ? { trust: 1, respect: 0, tension: 0 } : res && res.tone === 'bad' ? { trust: -1, respect: 0, tension: 2, friction: 2 } : { trust: 0, tension: 0 });
      const d2Friction = typeof d2.friction === 'number' ? d2.friction : (d2.tension || 0);
      c2.trust = Math.max(-10, Math.min(10, c2.trust + (d2.trust || 0)));
      c2.respect = Math.max(-10, Math.min(10, (c2.respect || 0) + (d2.respect || 0)));
      c2.leverage = Math.max(0, Math.min(10, (c2.leverage || 0) + (d2.leverage || 0)));
      c2.friction = Math.max(0, Math.min(10, (c2.friction || 0) + d2Friction));
      c2.tension = Math.max(0, Math.min(10, c2.tension + (d2.tension || 0)));
      if (c2.beliefs) {
        c2.beliefs.warmth = Math.max(-10, Math.min(10, c2.beliefs.warmth + (d2.trust || 0) * 0.7));
        c2.beliefs.integrity = Math.max(-10, Math.min(10, c2.beliefs.integrity + (d2.trust || 0) * 0.55));
        c2.beliefs.respect = Math.max(-10, Math.min(10, c2.beliefs.respect + (d2.respect || 0) * 0.75));
        c2.beliefs.leverage = Math.max(0, Math.min(10, c2.beliefs.leverage + (d2.leverage || 0) * 0.7));
        c2.beliefs.resentment = Math.max(0, Math.min(10, c2.beliefs.resentment + d2Friction * 0.7));
      }
      if (d2.betrayed) c2.betrayed = true;
      if (d2.exposed) c2.exposed = true;
      if (c2.trust <= -5 || (c2.friction >= 8 && c2.trust <= -2)) c2.severed = true;
      else if (c2.severed && c2.trust >= -1 && c2.friction <= 5) c2.severed = false;
      const note2 = (res && res.char2Note) || (fin && fin.label ? `перекрёсток: ${fin.label}` : 'перекрёсток');
      c2.lastSummary = note2;
      c2.memory.unshift(note2);
      if (c2.memory.length > 6) c2.memory.length = 6;
      if (!refused) revealNextCharacterLayer(c2, c2Def, null, false);
    }

    // Семантическая интерпретация поступка: каждый герой переводит смысл через СВОЮ линзу мировоззрения
    const SEM = window.SOLUTIONS_SEMANTICS;
    if (SEM && typeof SEM.inferActsFromChoice === 'function' && typeof SEM.registerSemanticAct === 'function') {
      const inferredActs = SEM.inferActsFromChoice(def, dlg, res, fin, refused);
      const excludeCharIds = (!refused && def.charId2) ? [def.charId2] : [];
      const skipSocial = Boolean((res && res.quiet) || (refused && !c.met));
      inferredActs.forEach((actId) => {
        SEM.registerSemanticAct(state, actId, {
          summary: (res && res.summary) || (fin && fin.label) || '',
          excludeCharIds,
          skipSocial,
          preserveDirectStats: true
        }, charId);
      });
    }

    // Динамические реакции реальных партнёров (без хардкода: обновляются только живые связи)
    if (!refused && res && Array.isArray(res.partnerDeltas)) {
      for (const pd of res.partnerDeltas) {
        if (!pd || !pd.id || !chars[pd.id]) continue;
        const pc = chars[pd.id];
        if (pd.requireMet !== false && !pc.met) continue;
        const dt = pd.trust || 0;
        const dr = pd.respect || 0;
        const df = typeof pd.friction === 'number' ? pd.friction : (pd.tension || 0);
        const dl = pd.leverage || 0;
        pc.trust = Math.max(-10, Math.min(10, pc.trust + dt));
        pc.respect = Math.max(-10, Math.min(10, (pc.respect || 0) + dr));
        pc.friction = Math.max(0, Math.min(10, (pc.friction || 0) + df));
        pc.tension = Math.max(0, Math.min(10, (pc.tension || 0) + (pd.tension ?? df)));
        if (dl) pc.leverage = Math.max(0, Math.min(10, (pc.leverage || 0) + dl));
        if (pc.beliefs) {
          pc.beliefs.warmth = Math.max(-10, Math.min(10, pc.beliefs.warmth + dt * 0.6));
          pc.beliefs.integrity = Math.max(-10, Math.min(10, pc.beliefs.integrity + dt * 0.5));
          pc.beliefs.respect = Math.max(-10, Math.min(10, pc.beliefs.respect + dr * 0.7));
          pc.beliefs.resentment = Math.max(0, Math.min(10, pc.beliefs.resentment + df * 0.65));
          if (dl) pc.beliefs.leverage = Math.max(0, Math.min(10, pc.beliefs.leverage + dl * 0.7));
        }
        if (pd.note) {
          pc.memory.unshift(pd.note);
          if (pc.memory.length > 6) pc.memory.length = 6;
        }
        if (pc.trust <= -5 || (pc.friction >= 8 && pc.trust <= -2)) pc.severed = true;
        else if (pc.severed && pc.trust >= -1 && pc.friction <= 5) pc.severed = false;
      }
    }

    // Социальный отклик: о твоих выборах узнают и другие персонажи (только если это не тихий сговор и не отказ от первой встречи)
    if (!(res && res.quiet) && !(res && res.noRipple) && !(refused && !c.met)) {
      const rippleTone = refused ? 'bad' : ((res && res.rippleTone) || (res && res.tone) || 'mixed');
      if (rippleTone === 'good' || rippleTone === 'bad') {
        applyCharacterRipples(charId, rippleTone, cDef.name || def.npc);
      }
    }
  }

  function getActiveDecisionModifiers(s = state) {
    const f = new Set(s.flags || []);
    const out = [];
    if (f.has('factory_ally')) out.push({ label: 'Союз с Buzzer', fx: '+3% качество · −4% расходы · дешевле аудит', tone: 'good' });
    if (f.has('factory_sabotage')) out.push({ label: 'Подстава цеха', fx: '−4% качество', tone: 'bad' });
    if (f.has('buzzer_legacy')) out.push({ label: 'Рулон Buzzer', fx: '+3% качество на всех партиях', tone: 'good' });
    if (f.has('buzzer_split')) out.push({ label: 'Разрыв с Buzzer', fx: '−3% качество (Аутсорс)', tone: 'bad' });
    if (f.has('broker_informant')) out.push({ label: 'Наводка Slackjaw', fx: 'слабее атаки ботов · реже набеги', tone: 'good' });
    if (f.has('leaked_chat')) out.push({ label: 'Слитая переписка', fx: '−6% спрос · чаще набеги ботов', tone: 'bad' });
    if (f.has('slackjaw_truce')) out.push({ label: 'Перемирие со вторичкой', fx: '+4% спрос · +комьюнити', tone: 'good' });
    if (f.has('slackjaw_enemy')) out.push({ label: 'Война с ресейлом', fx: 'боты атакуют чаще', tone: 'bad' });
    if (f.has('editor_ally')) out.push({ label: 'Колонки Billie', fx: '+8% спрос', tone: 'good' });
    if (f.has('billie_manifesto')) out.push({ label: 'Большой очерк Billie', fx: '+6% спрос · дороже культ', tone: 'good' });
    if (f.has('critical_article')) out.push({ label: 'Разгромная колонка', fx: '−7% спрос', tone: 'bad' });
    if (f.has('designer_loyal')) out.push({ label: 'Верность Piero', fx: '+2% качество · −15% выгорание · −3% расходы', tone: 'good' });
    if (f.has('patterns_stolen')) out.push({ label: 'Уведённые лекала', fx: '−3% качество · +12% выгорание', tone: 'bad' });
    if (f.has('piero_partner')) out.push({ label: 'Piero — соавтор', fx: '+3% качество · +4% спрос', tone: 'good' });
    if (f.has('piero_burnout_scar')) out.push({ label: 'Шрам выгорания', fx: '+15% выгорание команды', tone: 'bad' });
    if (f.has('shark_trap')) out.push({ label: 'Кабальная оговорка Pendleton', fx: '+12% дневные расходы', tone: 'bad' });
    if (f.has('metrics_leaked')) out.push({ label: 'Утечка цифр', fx: '−18% оплата B2B-заказов', tone: 'bad' });
    if (f.has('community_ambassador')) out.push({ label: 'Голос двора (Samuel)', fx: '+9% спрос', tone: 'good' });
    if (f.has('samuel_council')) out.push({ label: 'Совет двора', fx: '+5% спрос · тише хейт', tone: 'good' });
    if (f.has('community_boycott')) out.push({ label: 'Тихий бойкот чата', fx: '−10% спрос', tone: 'bad' });
    if (f.has('courier_alliance')) out.push({ label: 'Братство мопедов', fx: '+25% доставка · −5% расходы', tone: 'good' });
    if (f.has('daud_fleet')) out.push({ label: 'Линия Daud', fx: '+15% доставка', tone: 'good' });
    if (f.has('courier_strike')) out.push({ label: 'Забастовка курьеров', fx: '−25% доставка', tone: 'bad' });
    if (f.has('rival_outplayed')) out.push({ label: 'Сорванный клон', fx: '+5% спрос', tone: 'good' });
    if (f.has('trademark_dispute')) out.push({ label: 'Спор за знак', fx: '−6% спрос', tone: 'bad' });
    if (f.has('shenzhen_direct')) out.push({ label: 'Прямой канал Sokolova', fx: '+3% качество в Китае', tone: 'good' });
    if (f.has('sokolov_corridor')) out.push({ label: 'Коридор Sokolova', fx: '+15% доставка в Китае', tone: 'good' });
    if (f.has('customs_hold')) out.push({ label: 'Таможенный стоп', fx: '−15% доставка и −2% кач. в Китае', tone: 'bad' });
    if (f.has('gallery_patron')) out.push({ label: 'Покровительство Delilah', fx: '+7% спрос · +2% качество', tone: 'good' });
    if (f.has('delilah_archive')) out.push({ label: 'Вещь в архиве Delilah', fx: '+5% спрос · культ-эффект', tone: 'good' });
    if (f.has('gallery_snub')) out.push({ label: 'Отказ галереи', fx: '−5% спрос', tone: 'bad' });
    if (f.has('esports_wave')) out.push({ label: 'Киберспорт-волна', fx: '+6% спрос', tone: 'good' });
    if (f.has('preorder_diary')) out.push({ label: 'Дневник пошива', fx: '+8% спрос на предзаказе', tone: 'good' });
    if (f.has('signature_uniform')) out.push({ label: 'Фирменный силуэт', fx: '+5% спрос', tone: 'good' });
    if (f.has('tech_speaker')) out.push({ label: 'Спикер тех-прессы', fx: '+5% спрос', tone: 'good' });
    if (f.has('upcycle_line')) out.push({ label: 'Апсайкл-капсула', fx: '+4% спрос', tone: 'good' });
    if (f.has('havelock_reconciled')) out.push({ label: 'Мир с Havelock', fx: '+3% качество · спор закрыт', tone: 'good' });
    if (f.has('pendleton_neutralized')) out.push({ label: 'Pendleton закрыт', fx: '−3% дневные расходы', tone: 'good' });
    if (f.has('sample_archive_sold')) out.push({ label: 'Распроданный архив', fx: '+4% спрос на культ', tone: 'good' });
    // Последствия финалов арок (Акт 3) и перекрёстков
    if (f.has('buzzer_master_line')) out.push({ label: 'Авторская линия Buzzer', fx: '+5% качество · −3% расходы', tone: 'good' });
    if (f.has('buzzer_blacklisted')) out.push({ label: 'Чёрный список цехов', fx: '−5% качество в РФ', tone: 'bad' });
    if (f.has('slackjaw_insider')) out.push({ label: 'Инсайдер вторички', fx: '+5% спрос · тише боты', tone: 'good' });
    if (f.has('slackjaw_syndicate')) out.push({ label: 'Синдикат против нас', fx: 'чаще и злее боты', tone: 'bad' });
    if (f.has('billie_book_chapter')) out.push({ label: 'Глава книги Billie', fx: '+10% спрос · статус сцены', tone: 'good' });
    if (f.has('billie_expose')) out.push({ label: 'Расследование Billie', fx: '−9% спрос', tone: 'bad' });
    if (f.has('piero_colead')) out.push({ label: 'Piero — совладелец идеи', fx: '+4% качество · −18% выгорание', tone: 'good' });
    if (f.has('piero_departed')) out.push({ label: 'Уход Piero', fx: '−4% качество · +18% выгорание', tone: 'bad' });
    if (f.has('pendleton_partner')) out.push({ label: 'Инвест-плечо Pendleton', fx: '+8% спрос · +7% расходы', tone: 'good' });
    if (f.has('pendleton_burned')) out.push({ label: 'Холодная война с фондом', fx: '+6% расходы · −10% B2B', tone: 'bad' });
    if (f.has('samuel_zine_press')) out.push({ label: 'Фанатский зин Samuel', fx: '+10% спрос · тёплый чат', tone: 'good' });
    if (f.has('samuel_schism')) out.push({ label: 'Раскол фан-базы', fx: '−9% спрос', tone: 'bad' });
    if (f.has('daud_night_guild')) out.push({ label: 'Ночная гильдия Daud', fx: '+25% доставка · −4% расходы', tone: 'good' });
    if (f.has('daud_exodus')) out.push({ label: 'Уход курьеров', fx: '−20% доставка', tone: 'bad' });
    if (f.has('havelock_merged')) out.push({ label: 'Альянс с Havelock', fx: '+6% спрос · +3% качество', tone: 'good' });
    if (f.has('havelock_court_war')) out.push({ label: 'Судебная война с Havelock', fx: '−7% спрос · +5% расходы', tone: 'bad' });
    if (f.has('sokolov_co_brand')) out.push({ label: 'Капсула с Sokolova', fx: '+5% качество в Китае · +6% спрос', tone: 'good' });
    if (f.has('sokolov_embargo')) out.push({ label: 'Эмбарго южного канала', fx: '−20% доставка в Китае', tone: 'bad' });
    if (f.has('delilah_biennale')) out.push({ label: 'Биеннале Delilah', fx: '+9% спрос · +4% качество', tone: 'good' });
    if (f.has('delilah_exile')) out.push({ label: 'Изгнание из арт-круга', fx: '−6% спрос', tone: 'bad' });
    if (f.has('cross_supply_ru')) out.push({ label: 'Ставка на свой цех', fx: '+4% качество в РФ', tone: 'good' });
    if (f.has('cross_supply_cn')) out.push({ label: 'Ставка на Шэньчжэнь', fx: '+20% доставка в Китае', tone: 'good' });
    if (f.has('cross_press_shield')) out.push({ label: 'Щит независимой прессы', fx: '+7% спрос · −2% расходы', tone: 'good' });
    if (f.has('cross_capital_pact')) out.push({ label: 'Пакт с капиталом', fx: '+5% спрос · +5% расходы', tone: 'good' });
    // Последствия «ложек дёгтя» и критических выборов
    if (f.has('copycat_war')) out.push({ label: 'Война с копиями', fx: '−6% спрос · +6% расходы', tone: 'bad' });
    if (f.has('complacency_trap')) out.push({ label: 'Кабальный эксклюзив', fx: '+10% дневные расходы', tone: 'bad' });
    if (f.has('silent_defect')) out.push({ label: 'Тихий брак в тираже', fx: '−5% качество · −5% спрос', tone: 'bad' });
    if (f.has('gray_contractor')) out.push({ label: 'Серый подрядчик', fx: '−6% качество · +выгорание', tone: 'bad' });
    if (f.has('cult_gatekept')) out.push({ label: 'Закрытый клуб', fx: '−8% спрос · культ ядра', tone: 'bad' });
    if (f.has('cross_street_union')) out.push({ label: 'Уличный союз', fx: '+8% спрос · +12% доставка', tone: 'good' });
    if (f.has('cross_salon_myth')) out.push({ label: 'Миф ночного салона', fx: '+9% спрос на культ', tone: 'good' });
    // Системные компромиссные ветки (плюсы, реально работающие в экономике и сюжете)
    if (f.has('partners_shielded')) out.push({ label: 'Защита партнёров', fx: '−5% расходы · +12% B2B · +2% качество', tone: 'good' });
    if (f.has('rush_discipline')) out.push({ label: 'Жёсткий темп выпуска', fx: '−4% расходы · быстрее выпуск цеха', tone: 'good' });
    if (f.has('logistics_outsourced')) out.push({ label: 'Аутсорс-доставка', fx: '−8% дневные расходы · меньше перегруз', tone: 'good' });
    if (f.has('founder_veto')) out.push({ label: 'Финансовое вето', fx: '−5% дневные расходы · тише перегрев рынка', tone: 'good' });
    if (f.has('private_kitchen')) out.push({ label: 'Закрытая кухня (NDA)', fx: '+5% спрос на культ · тише боты', tone: 'good' });
    if (f.has('trademark_locked')) out.push({ label: 'Защита знака', fx: '+6% культ-спрос · закрыт дренаж копий', tone: 'good' });
    if (f.has('clean_market_rep')) out.push({ label: 'Чистый рынок', fx: '+5% спрос на архив/культ · выше уважение сцены', tone: 'good' });
    if (f.has('ops_focus_discipline')) out.push({ label: 'Фокус на заказах', fx: '−4% расходы · ниже операционный стресс', tone: 'good' });
    const sat = Math.max(0, Math.min(100, s.saturation || 0));
    if (sat >= 20) {
      const satPct = Math.round(((sat - 10) / 90) * (CFG.economy.saturationPenaltyMax || 0.42) * 100);
      out.push({ label: `Перегрев рынка (${sat}%)`, fx: `−${satPct}% спрос · остывает в паузах`, tone: 'bad' });
    }
    return out;
  }

  function recordArcBeat(domain, title, cause, choice, tag = '') {
    const st = ensureStory(state);
    st.arcLog.unshift({
      day: state.day,
      domain: domain || 'general',
      title: String(title || ''),
      cause: String(cause || ''),
      choice: String(choice || ''),
      tag: String(tag || '')
    });
    if (st.arcLog.length > 24) st.arcLog.length = 24;
  }

  function addSemanticBeat(weight = 1) {
    const st = ensureStory(state);
    st.beatsSinceEvent = (st.beatsSinceEvent || 0) + weight;
    st.beatsSinceDialogue = (st.beatsSinceDialogue || 0) + weight;
    st.totalSemanticBeats = (st.totalSemanticBeats || 0) + weight;
  }

  // Непрерывный семантический движок предложений:
  // НИКАКОГО календаря и НИКАКОЙ привязки к этапам или дням.
  // Оффер приходит только тогда, когда бренд реально заслужил его своими действиями.
  function evaluateSemanticProposals() {
    if (state.gameOver) return;
    const MAX_OPEN = 3;
    const open = (state.proposals || []).filter((p) => !p.locked && !(p.blockedByB2b && b2bBlocked(state)));
    if (open.length >= MAX_OPEN) return;

    const st = ensureStory(state);

    const pool = Array.isArray(DATA.proposalPool) ? DATA.proposalPool : [];
    const existingIds = new Set([
      ...(state.proposals || []).map((p) => p.id),
      ...(st.proposals.accepted || []),
      ...(st.proposals.declined || [])
    ]);

    const eligible = [];
    for (const p of pool) {
      if (existingIds.has(p.id)) continue;
      if (p.blockedByB2b && b2bBlocked(state)) continue;
      let ok = false;
      try { ok = Boolean(p.condition(state)); } catch (_) { ok = false; }
      if (!ok) continue;
      let rel = 50;
      try { rel = typeof p.relevance === 'function' ? p.relevance(state) : (p.relevance || 50); } catch (_) { rel = 50; }
      const causeText = typeof p.cause === 'function' ? p.cause(state) : (p.cause || '');
      eligible.push({ ...p, cause: causeText, _rel: rel });
    }
    if (!eligible.length) return;

    eligible.sort((a, b) => {
      const sa = a._rel + semanticNoveltyDelta('proposals', a.id, 8, 12);
      const sb = b._rel + semanticNoveltyDelta('proposals', b.id, 8, 12);
      if (sb !== sa) return sb - sa;
      const lrA = semanticLastRun('proposals', a.id);
      const lrB = semanticLastRun('proposals', b.id);
      if (lrA !== lrB) return lrA - lrB;
      return semanticSeenCount('proposals', a.id) - semanticSeenCount('proposals', b.id);
    });
    const best = { ...eligible[0] };
    for (const k of ['cash', 'hype', 'quality', 'loyalty', 'burnout', 'clearQueue']) {
      if (typeof best[k] === 'function') best[k] = best[k](state);
    }
    delete best._rel;
    delete best.condition;
    delete best.relevance;
    bumpStoryMemoryEntry('proposals', best.id);
    state.proposals.push(best);
    state.hubDirty = true;
    addNews('Предложение', `Новое предложение: «${best.title}».`);
  }

  function createInitialState(profileOverride = null) {
    const init = CFG.initial;
    const profile = profileOverride || {
      nickname: 'ANON',
      surname: '',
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
      dropsSold: 0,
      dropsCompleted: 0,
      b2bCount: 0,
      b2bCooldownUntilDay: 0,
      lastBotAttackDay: 0,
      stageIdx: 0,
      won: false,
      passportShown: false,
      seasonEnded: false,
      overtimeDays: 0,
      lastChanceUsed: false,
      deadlineWarned3d: false,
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
      craftQueue: [],
      activeDrops: [],
      dropSeq: 0,
      botAttackTicks: 0,
      botTargetId: null,
      botShield: false,
      deliveryQueue: 0,
      overloadDays: 0,
      saturation: 0,
      lastDropLaunchDay: 0,
      lastMascotHypeDay: 0,
      flags: [],
      achievements: [],
      actionCooldowns: {},
      strategyCooldownUntilDay: 0,
      sys: {
        overpriceFails: 0,
        qualityStreak: 0,
        factoriesUsed: [],
        mopedDelivered: 0,
        botsBanned: 0,
        proposalsAccepted: 0
      },
      seenEvents: [],
      lastEventDay: 0,
      lastEventById: {},
      seenDialogues: [],
      lastDialogueDay: 0,
      activeDialogue: null,
      characters: createEmptyCharacters(),
      lastMascotCraftDay: 0,
      unlockedProposalStages: [0],
      activeDrawer: null,
      hubFilter: 'all',
      hubDirty: false,
      story: createEmptyStory(diff.startCash),
      proposals: [],
      expiredProposals: 0,
      news: [{ day: 1, tag: 'СТАРТ', text: `Операционный цикл .solutions запущен (${profile.nickname}${profile.surname ? ` ${profile.surname}` : ''} · ${diff.name} · цель ${profile.targetDays} дн.).` }],
      activeEvent: null,
      gameOver: false,
      deathCause: null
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

  // Динамический семантический слой последствий:
  // без рандома и статичных таблиц — реальные живые отношения, выполненные/сорванные обещания,
  // рычаги и трение непрерывно влияют на экономику, качество, спрос, доставку, выгорание и ботов.
  function computeLiveWorldEffects(s = state) {
    const out = {
      qualityMod: 0,
      demandMult: 1,
      dailyCostMult: 1,
      logisticsMult: 1,
      burnoutMult: 1,
      botCdMod: 0,
      parts: []
    };
    if (!s || !s.characters) return out;
    const chars = s.characters;
    const num = (v) => (typeof v === 'number' && !Number.isNaN(v) ? v : 0);
    const bondScore = (c) => {
      if (!c || (c.talkedCount || 0) < 1) return 0;
      const t = num(c.trust);
      const r = typeof c.respect === 'number' ? c.respect : Math.round(t * 0.7);
      const f = typeof c.friction === 'number' ? c.friction : num(c.tension);
      const p = (c.promisesKept || 0) - (c.promisesBroken || 0);
      return Math.max(-10, Math.min(10, t * 0.55 + r * 0.35 - f * 0.3 + p * 0.8 - (c.betrayed ? 3 : 0)));
    };
    const clampVal = (x, lo, hi) => Math.max(lo, Math.min(hi, x));

    // Buzzer: качество и переделки в цехах РФ
    const buz = chars.factory_boss;
    if (buz && (buz.talkedCount || 0) >= 1) {
      const b = bondScore(buz);
      const inRf = s.factoryId === 'ru_outsource' || s.factoryId === 'spb_atelier';
      if (inRf) {
        out.qualityMod += clampVal(Math.round(b * 0.6), -5, 5);
        out.dailyCostMult *= clampVal(1 - b * 0.008, 0.94, 1.07);
      } else if (b > 2) {
        // Если ты бросил свой цех на юг при сильном союзе — потеря качества на стороне
        out.qualityMod -= 1;
      }
    }

    // Piero: качество кроя и скорость выгорания студии
    const pie = chars.lead_designer;
    if (pie && (pie.talkedCount || 0) >= 1) {
      const b = bondScore(pie);
      out.qualityMod += clampVal(Math.round(b * 0.4), -4, 4);
      const fatigueAmp = (s.burnout || 0) >= 60 ? 1.25 : 1;
      out.burnoutMult *= clampVal(1 - (b * 0.025 * fatigueAmp), 0.78, 1.25);
    }

    // Sokolova: качество фурнитуры и пропускная способность в Китае
    const sok = chars.shenzhen_agent;
    if (sok && (sok.talkedCount || 0) >= 1 && s.factoryId === 'china_oem') {
      const b = bondScore(sok);
      const lev = num(sok.leverage);
      // Если у неё много рычагов и низкое доверие — подмешивает фурнитуру и тянет сроки
      const skimPenalty = (lev >= 2 && num(sok.trust) <= 0) ? Math.min(4, lev) : 0;
      out.qualityMod += clampVal(Math.round(b * 0.5) - skimPenalty, -5, 5);
      out.logisticsMult *= clampVal(1 + b * 0.022, 0.80, 1.20);
    }

    // Daud: пропускная способность доставки и операционный стресс
    const dau = chars.courier_captain;
    if (dau && (dau.talkedCount || 0) >= 1) {
      const b = bondScore(dau);
      if (s.logisticsId === 'moped') {
        out.logisticsMult *= clampVal(1 + b * 0.03, 0.78, 1.25);
      } else if (b <= -2) {
        out.logisticsMult *= 0.94;
      }
      if ((s.deliveryQueue || 0) >= 18) {
        out.burnoutMult *= clampVal(1 - b * 0.015, 0.88, 1.12);
      }
    }

    // Pendleton: давление на постоянные расходы, когда кэш тонкий или он держит рычаги
    const pen = chars.angel_shark;
    if (pen && (pen.talkedCount || 0) >= 1) {
      const lev = num(pen.leverage);
      const f = typeof pen.friction === 'number' ? pen.friction : num(pen.tension);
      const cashTight = (s.cash || 0) < 700000 ? 1.5 : 1;
      if (lev >= 2 || pen.betrayed) {
        out.dailyCostMult *= clampVal(1 + (lev * 0.012 + (pen.betrayed ? 0.04 : 0)) * cashTight, 1.0, 1.14);
      } else if (num(pen.respect) >= 3 && f <= 2) {
        out.dailyCostMult *= 0.97;
      }
    }

    // Billie: влияние прессы на живой спрос
    const bil = chars.zine_editor;
    if (bil && (bil.talkedCount || 0) >= 1) {
      const b = bondScore(bil);
      const dm = clampVal(1 + b * 0.012, 0.89, 1.11);
      out.demandMult *= dm;
      if (Math.abs(dm - 1) >= 0.03) out.parts.push(dm > 1 ? 'репутация в медиа' : 'критика в медиа');
    }

    // Samuel: сила фанатского ядра
    const sam = chars.community_voice;
    if (sam && (sam.talkedCount || 0) >= 1) {
      const b = bondScore(sam);
      const dm = clampVal(1 + b * 0.013, 0.88, 1.12);
      out.demandMult *= dm;
      if (Math.abs(dm - 1) >= 0.03) out.parts.push(dm > 1 ? 'поддержка чата' : 'охлаждение чата');
    }

    // Havelock: давление копий или сила союза
    const hav = chars.copycat_rival;
    if (hav && (hav.talkedCount || 0) >= 1) {
      const b = bondScore(hav);
      if (hav.betrayed || b <= -3) {
        out.demandMult *= 0.94;
        out.parts.push('давление клона');
      } else if (b >= 3) {
        out.demandMult *= 1.05;
        out.parts.push('чистый рынок');
      }
    }

    // Delilah: влияние на культурный спрос и качество
    const del = chars.gallery_curator;
    if (del && (del.talkedCount || 0) >= 1) {
      const b = bondScore(del);
      if (b >= 2) {
        out.demandMult *= clampVal(1 + b * 0.009, 1, 1.08);
        out.qualityMod += 1;
      } else if (b <= -3) {
        out.demandMult *= 0.95;
      }
    }

    // Slackjaw: частота атак ботов и чистота вторички
    const sla = chars.reseller_broker;
    if (sla && (sla.talkedCount || 0) >= 1) {
      const b = bondScore(sla);
      out.botCdMod += clampVal(Math.round(b * 0.7), -4, 5);
      if (sla.betrayed || (num(sla.leverage) >= 3 && num(sla.trust) < 0)) {
        out.demandMult *= 0.96;
        out.parts.push('слив на вторичке');
      }
    }

    // Последствия критических «ложек дёгтя»
    const rawFlags = s.flags || [];
    if (rawFlags.includes('copycat_war')) { out.demandMult *= 0.94; out.parts.push('война с копиями'); }
    if (rawFlags.includes('silent_defect')) { out.qualityMod -= 5; out.demandMult *= 0.95; out.parts.push('тихий брак'); }
    if (rawFlags.includes('gray_contractor')) { out.qualityMod -= 6; out.burnoutMult *= 1.1; out.parts.push('серый цех'); }
    if (rawFlags.includes('cult_gatekept')) { out.demandMult *= 0.92; out.parts.push('закрытый вход'); }

    // Системные плюсы компромиссных веток и защищённых партнёров
    if (rawFlags.includes('partners_shielded')) { out.qualityMod += 2; out.parts.push('надёжные партнёры'); }
    if (rawFlags.includes('trademark_locked')) { out.demandMult *= 1.03; out.parts.push('защищённый знак'); }
    if (rawFlags.includes('ops_focus_discipline')) { out.burnoutMult *= 0.88; }

    out.dailyCostMult = clampVal(out.dailyCostMult, 0.85, 1.28);
    out.logisticsMult = clampVal(out.logisticsMult, 0.70, 1.35);
    out.burnoutMult = clampVal(out.burnoutMult, 0.72, 1.35);
    out.demandMult = clampVal(out.demandMult, 0.78, 1.28);
    return out;
  }

  function calcDailyCost(s = state) {
    const diff = getDifficulty(s);
    const dc = CFG.dailyCost;
    const flags = s.flags || [];
    const activeCount = Array.isArray(s.activeDrops) ? s.activeDrops.length : 0;
    const scaleOverhead = activeCount * (dc.perActiveDrop || 0) + (s.dropsCompleted || 0) * (dc.perCompletedDrop || 0);
    let raw = dc.base + s.designers * dc.perDesigner + s.mopeds * dc.perMoped + scaleOverhead;
    if (flags.includes('invested')) raw *= dc.investorMult;
    if (flags.includes('shark_trap')) raw *= 1.12;
    if (flags.includes('courier_alliance')) raw *= 0.95;
    if (flags.includes('factory_ally')) raw *= 0.96;
    if (flags.includes('designer_loyal')) raw *= 0.97;
    if (flags.includes('pendleton_neutralized')) raw *= 0.97;
    if (flags.includes('buzzer_master_line')) raw *= 0.97;
    if (flags.includes('daud_night_guild')) raw *= 0.96;
    if (flags.includes('cross_press_shield')) raw *= 0.98;
    if (flags.includes('partners_shielded')) raw *= 0.95;
    if (flags.includes('rush_discipline')) raw *= 0.96;
    if (flags.includes('logistics_outsourced')) raw *= 0.92;
    if (flags.includes('founder_veto')) raw *= 0.95;
    if (flags.includes('ops_focus_discipline')) raw *= 0.96;
    if (flags.includes('pendleton_partner')) raw *= 1.07;
    if (flags.includes('pendleton_burned')) raw *= 1.06;
    if (flags.includes('copycat_war')) raw *= 1.06;
    if (flags.includes('complacency_trap')) raw *= 1.10;
    if (flags.includes('havelock_court_war')) raw *= 1.05;
    if (flags.includes('cross_capital_pact')) raw *= 1.05;
    raw *= computeLiveWorldEffects(s).dailyCostMult;
    return Math.round(raw * diff.dailyCostMult);
  }

  function getLogisticsCapacity(s = state) {
    const logis = DATA.logisticsChannels.find((l) => l.id === s.logisticsId) || DATA.logisticsChannels[0];
    const flags = s.flags || [];
    let cap = logis.baseCap + s.mopeds * logis.perMoped;
    if (flags.includes('courier_alliance')) cap *= 1.25;
    if (flags.includes('daud_fleet')) cap *= 1.15;
    if (flags.includes('daud_night_guild')) cap *= 1.25;
    if (flags.includes('cross_street_union')) cap *= 1.12;
    if (flags.includes('courier_strike')) cap *= 0.75;
    if (flags.includes('daud_exodus')) cap *= 0.80;
    if (s.factoryId === 'china_oem' && flags.includes('customs_hold')) cap *= 0.85;
    if (s.factoryId === 'china_oem' && flags.includes('sokolov_corridor')) cap *= 1.15;
    if (s.factoryId === 'china_oem' && flags.includes('cross_supply_cn')) cap *= 1.20;
    if (s.factoryId === 'china_oem' && flags.includes('sokolov_embargo')) cap *= 0.80;
    cap *= computeLiveWorldEffects(s).logisticsMult;
    return Math.max(4, Math.round(cap));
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

  function hideModalSmooth(modal, onDone) {
    if (!modal || modal.classList.contains('hidden')) {
      if (onDone) onDone();
      return;
    }
    if (modal._hideTimer) {
      clearTimeout(modal._hideTimer);
      modal._hideTimer = 0;
    }
    if (modal.classList.contains('is-leaving')) return;
    modal.classList.add('is-leaving');
    modal._hideTimer = setTimeout(() => {
      modal._hideTimer = 0;
      modal.classList.remove('is-leaving');
      modal.classList.add('hidden');
      if (onDone) onDone();
    }, 220);
  }

  const TOUR_STEPS = [
    {
      target: '.side-col .pulse',
      sub: 'Пульс бренда · 1 из 8',
      title: 'Бюджет и пульс бренда',
      text: 'Здесь бюджет, хайп, качество, комьюнити и усталость студии, а ниже — цели текущего этапа. Если усталость перевалит за 75%, пошив замедлится вдвое.',
      emoji: 'tour_got_it'
    },
    {
      target: '[data-panel="drops"]',
      sub: 'Дропы · 2 из 8',
      title: 'Запуск вещей и тиражей',
      text: 'Выбирай айтем, формат релиза, тираж и цену. Чем ближе цена к рекомендованной, тем выше спрос. После заказа дроп уходит в отшив.',
      emoji: 'tour_thinking'
    },
    {
      target: '[data-panel="team"]',
      sub: 'Студия · 3 из 8',
      title: 'Дизайнеры, фабрика и отдых',
      text: 'Нанимай дизайнеров для ускорения пошива и открытия новых этапов. Когда команда устаёт — устраивай отдых, чтобы не сгореть.',
      emoji: 'tour_sleeping'
    },
    {
      target: '[data-panel="logistics"]',
      sub: 'Доставка · 4 из 8',
      title: 'Мопеды и очередь заказов',
      text: 'Когда дроп в продаже, заказы падают в очередь. Если накопится больше 80 — начнутся возвраты. Докупай курьеров, чтобы успевать.',
      emoji: 'tour_got_it'
    },
    {
      target: '[data-panel="community"]',
      sub: 'Бренд · 5 из 8',
      title: 'ДНК марки и Telegram',
      text: 'Настраивай позиционирование, веди канал бренда и усиливай связь с аудиторией. Сильный ДНК поднимает комьюнити и спрос на дропы.',
      emoji: 'tour_butterflies'
    },
    {
      target: '[data-panel="hub"]',
      sub: 'Сводка · 6 из 8',
      title: 'Сделки, угрозы и новости рынка',
      text: 'Сюда приходят контракты, кризисы, атаки ботов и инфоповоды. Реагируй вовремя, чтобы забирать выгодные предложения и гасить риски.',
      emoji: 'tour_nerd'
    },
    {
      target: '[data-panel="awards"]',
      sub: 'Награды · 7 из 8',
      title: 'Достижения и статусы',
      text: 'Собирай ачивки за солдауты, качество, рекордный хайп и хитрые решения — каждая награда открывает стикеры и повышает статус марки.',
      emoji: 'tour_cool'
    },
    {
      target: '#stage-tracker',
      sub: 'Этапы · 8 из 8',
      title: 'Путь к финальному паспорту',
      text: 'Выполняй условия этапов, переживи сезон и собери анимированный паспорт .solutions. Включай 2x вверху, когда захочешь ускорить время.',
      emoji: 'tour_zipped'
    }
  ];

  const isMobilePerfEnv = (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) || window.innerWidth <= 768;
  const lottieRenderer = () => 'svg';

  let tourActive = false;
  let tourIdx = 0;
  let tourUpdateTimer = null;
  let tourEmojiAnim = null;
  let tourEmojiKey = null;
  const tourEmojiCache = {};

  async function mountTourEmoji(key) {
    const box = $('#ob-tour-emoji');
    if (!box || !window.lottie) return;
    if (tourEmojiKey === key && tourEmojiAnim) {
      try { tourEmojiAnim.goToAndPlay(0, true); } catch (_) {}
      return;
    }
    tourEmojiKey = key;
    if (tourEmojiAnim) {
      try { tourEmojiAnim.destroy(); } catch (_) {}
      tourEmojiAnim = null;
    }
    box.innerHTML = '';
    try {
      if (!tourEmojiCache[key]) {
        const res = await fetch(`assets/lottie/${key}.json`);
        if (!res.ok) return;
        tourEmojiCache[key] = await res.json();
      }
      if (!tourActive || tourEmojiKey !== key) return;
      tourEmojiAnim = window.lottie.loadAnimation({
        container: box,
        renderer: lottieRenderer(),
        loop: true,
        autoplay: true,
        animationData: tourEmojiCache[key]
      });
    } catch (_) {}
  }

  function getTourSpotRect(targetEl) {
    if (!targetEl) return null;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const r = targetEl.getBoundingClientRect();
    if (r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw) return null;
    const pad = 8;
    const left = Math.max(6, r.left - pad);
    const top = Math.max(6, r.top - pad);
    const right = Math.min(vw - 6, r.right + pad);
    const bottom = Math.min(vh - 6, r.bottom + pad);
    return { left, top, right, bottom, width: right - left, height: bottom - top };
  }

  function updateTourSpotlight(targetEl, bottomLimit) {
    const spot = $('#ob-tour-spotlight');
    if (!spot) return null;
    const rect = getTourSpotRect(targetEl);
    if (!rect) {
      spot.style.opacity = '0';
      return null;
    }
    let bottom = rect.bottom;
    if (bottomLimit != null) {
      bottom = Math.min(bottom, Math.max(rect.top + 24, bottomLimit));
    }
    spot.style.left = `${rect.left}px`;
    spot.style.top = `${rect.top}px`;
    spot.style.width = `${rect.width}px`;
    spot.style.height = `${Math.max(24, bottom - rect.top)}px`;
    spot.style.opacity = '1';
    return { left: rect.left, top: rect.top, right: rect.right, bottom: rect.top + Math.max(24, bottom - rect.top), width: rect.width, height: Math.max(24, bottom - rect.top) };
  }

  function placeTourCard(spotRect) {
    const card = $('#ob-tour-card');
    if (!card) return { clear: true, top: 0, left: 0 };
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const cw = card.offsetWidth || 360;
    const ch = card.offsetHeight || 240;
    const gap = 14;
    const m = vw <= 680 ? 10 : 12;
    const minTop = vw <= 680 ? m : 56;
    const maxTop = Math.max(minTop, vh - ch - m - 8);
    const maxLeft = Math.max(m, vw - cw - m);
    const clampL = (v) => Math.min(Math.max(m, v), maxLeft);
    const clampT = (v) => Math.min(Math.max(minTop, v), maxTop);
    const hits = (l, t) => !!spotRect &&
      l < spotRect.right + gap && l + cw > spotRect.left - gap &&
      t < spotRect.bottom + gap && t + ch > spotRect.top - gap;

    const cands = [];
    if (spotRect) {
      const cx = (spotRect.left + spotRect.right) / 2;
      const cy = (spotRect.top + spotRect.bottom) / 2;
      const preferLeft = cx > vw / 2;
      const sides = preferLeft ? ['L', 'R'] : ['R', 'L'];
      for (const s of sides) {
        cands.push(s === 'L'
          ? { l: spotRect.left - gap - cw, t: cy - ch / 2 }
          : { l: spotRect.right + gap, t: cy - ch / 2 });
      }
      cands.push({ l: cx - cw / 2, t: spotRect.bottom + gap });
      cands.push({ l: cx - cw / 2, t: spotRect.top - gap - ch });
    }
    cands.push({ l: (vw - cw) / 2, t: (vh - ch) / 2 });
    cands.push({ l: (vw - cw) / 2, t: vh - ch - m });

    for (const c of cands) {
      const l = clampL(c.l);
      const t = clampT(c.t);
      if (!hits(l, t)) {
        const rl = Math.round(l);
        const rt = Math.round(t);
        card.style.left = `${rl}px`;
        card.style.top = `${rt}px`;
        return { clear: true, top: rt, left: rl };
      }
    }
    const rl = Math.round(clampL((vw - cw) / 2));
    const rt = Math.round(clampT(vh - ch - m));
    card.style.left = `${rl}px`;
    card.style.top = `${rt}px`;
    return { clear: false, top: rt, left: rl };
  }

  function layoutTour(targetEl) {
    const card = $('#ob-tour-card');
    if (!card) return;
    const rect = updateTourSpotlight(targetEl);
    const placed = placeTourCard(rect);
    if (!placed.clear && rect) {
      updateTourSpotlight(targetEl, placed.top - 10);
    }
  }

  let tourScrollRaf = 0;
  function syncTourLayoutOnScroll() {
    if (!tourActive || tourScrollRaf) return;
    tourScrollRaf = requestAnimationFrame(() => {
      tourScrollRaf = 0;
      if (!tourActive) return;
      const step = TOUR_STEPS[tourIdx];
      const targetEl = step ? document.querySelector(step.target) : null;
      if (targetEl) layoutTour(targetEl);
    });
  }

  function positionTourStep(step) {
    const targetEl = document.querySelector(step.target);
    const vw = window.innerWidth;

    if (vw <= 680 && targetEl) {
      targetEl.scrollIntoView({ block: 'center', behavior: 'instant' });
      layoutTour(targetEl);
      requestAnimationFrame(() => {
        if (tourActive && TOUR_STEPS[tourIdx] === step) layoutTour(targetEl);
      });
      return;
    }
    layoutTour(targetEl);
  }

  function renderTourStep(idx, animateBody) {
    const overlay = $('#ob-tour-overlay');
    const card = $('#ob-tour-card');
    const badgeEl = $('#ob-tour-badge');
    const subEl = $('#ob-tour-sub');
    const titleEl = $('#ob-tour-title');
    const textEl = $('#ob-tour-text');
    const prevBtn = $('#ob-tour-prev');
    const nextBtn = $('#ob-tour-next');
    const progressEl = $('#ob-tour-progress');
    if (!overlay || !card || !badgeEl || !subEl || !titleEl || !textEl || !prevBtn || !nextBtn) return;

    tourIdx = Math.max(0, Math.min(TOUR_STEPS.length - 1, idx));
    const step = TOUR_STEPS[tourIdx];

    badgeEl.textContent = `Раздел ${tourIdx + 1}/${TOUR_STEPS.length}`;
    subEl.textContent = step.sub;
    titleEl.textContent = step.title;
    textEl.textContent = step.text;

    if (progressEl) {
      progressEl.querySelectorAll('span').forEach((sp, i) => {
        sp.classList.toggle('is-done', i < tourIdx);
        sp.classList.toggle('is-active', i === tourIdx);
      });
    }

    prevBtn.classList.toggle('hidden', tourIdx === 0);
    nextBtn.textContent = tourIdx === TOUR_STEPS.length - 1 ? 'Поехали! ✓' : 'Дальше →';

    if (animateBody) {
      clearTimeout(tourUpdateTimer);
      card.classList.remove('is-updating');
      void card.offsetWidth;
      card.classList.add('is-updating');
      tourUpdateTimer = setTimeout(() => card.classList.remove('is-updating'), 260);
    }

    mountTourEmoji(step.emoji);
    positionTourStep(step);
  }

  function startTour() {
    const overlay = $('#ob-tour-overlay');
    if (!overlay) return;
    switchDockTab('game');
    closeDrawer();
    setSpeed(0);
    tourActive = true;
    overlay.classList.remove('is-leaving', 'hidden');
    renderTourStep(0, false);
  }

  function closeTour() {
    const overlay = $('#ob-tour-overlay');
    tourActive = false;
    onboardState.skipped = true;
    onboardState.briefSeen = true;
    saveOnboard(onboardState);
    if (overlay && !overlay.classList.contains('hidden')) {
      overlay.classList.add('is-leaving');
      setTimeout(() => {
        overlay.classList.remove('is-leaving');
        overlay.classList.add('hidden');
        if (tourEmojiAnim) {
          try { tourEmojiAnim.destroy(); } catch (_) {}
          tourEmojiAnim = null;
          tourEmojiKey = null;
        }
      }, 220);
    }
    setSpeed(1);
  }

  if ($('#ob-tour-next')) {
    $('#ob-tour-next').addEventListener('click', () => {
      playSfx('action');
      if (tourIdx < TOUR_STEPS.length - 1) {
        renderTourStep(tourIdx + 1, true);
      } else {
        closeTour();
      }
    });
  }

  if ($('#ob-tour-prev')) {
    $('#ob-tour-prev').addEventListener('click', () => {
      playSfx('action');
      if (tourIdx > 0) renderTourStep(tourIdx - 1, true);
    });
  }

  if ($('#ob-tour-close')) {
    $('#ob-tour-close').addEventListener('click', () => {
      playSfx('drawerClose');
      closeTour();
    });
  }

  window.addEventListener('resize', () => {
    if (tourActive) positionTourStep(TOUR_STEPS[tourIdx]);
  });
  window.addEventListener('scroll', syncTourLayoutOnScroll, { passive: true });
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', syncTourLayoutOnScroll);
    window.visualViewport.addEventListener('scroll', syncTourLayoutOnScroll);
  }

  window.addEventListener('keydown', (e) => {
    if (!tourActive) return;
    if (e.key === 'Escape') {
      playSfx('drawerClose');
      closeTour();
    } else if (e.key === 'ArrowRight') {
      if (tourIdx < TOUR_STEPS.length - 1) {
        playSfx('action');
        renderTourStep(tourIdx + 1, true);
      }
    } else if (e.key === 'ArrowLeft') {
      if (tourIdx > 0) {
        playSfx('action');
        renderTourStep(tourIdx - 1, true);
      }
    }
  });

  let onboardStickerAnim = null;
  let onboardStickerJson = null;
  async function mountOnboardSticker() {
    const box = $('#ob-ask-sticker');
    if (!box || !window.lottie) return;
    if (onboardStickerAnim) {
      try { onboardStickerAnim.destroy(); } catch (_) {}
      onboardStickerAnim = null;
    }
    box.innerHTML = '';
    try {
      if (!onboardStickerJson) {
        const res = await fetch('assets/lottie/onboarding.json');
        if (!res.ok) return;
        onboardStickerJson = await res.json();
      }
      onboardStickerAnim = window.lottie.loadAnimation({
        container: box,
        renderer: lottieRenderer(),
        loop: true,
        autoplay: true,
        animationData: onboardStickerJson
      });
    } catch (_) {}
  }

  if ($('#ob-ask-yes')) {
    $('#ob-ask-yes').addEventListener('click', () => {
      onboardState.done = [];
      onboardState.skipped = false;
      onboardState.activeId = null;
      saveOnboard(onboardState);
      playSfx('action');
      hideModalSmooth($('#ob-ask-modal'), () => {
        startTour();
      });
    });
  }

  function replayMainStageEntrance() {
    const stage = $('.main-stage');
    if (!stage) return;
    stage.classList.remove('is-stagger');
    void stage.offsetWidth;
    stage.classList.add('is-stagger');
  }

  function dismissAskModal() {
    onboardState.skipped = true;
    saveOnboard(onboardState);
    playSfx('drawerClose');
    hideModalSmooth($('#ob-ask-modal'), () => {
      setSpeed(1);
      replayMainStageEntrance();
    });
  }

  if ($('#ob-ask-no')) {
    $('#ob-ask-no').addEventListener('click', dismissAskModal);
  }
  if ($('#ob-ask-close')) {
    $('#ob-ask-close').addEventListener('click', dismissAskModal);
  }

  function evaluateOnboarding() {}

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
      if (!parsed || typeof parsed.day !== 'number') return null;
      // Миграция старых сейвов: единичный activeDrop → массив activeDrops
      if (parsed.activeDrop && !Array.isArray(parsed.activeDrops)) {
        parsed.activeDrops = parsed.activeDrop.left > 0 ? [parsed.activeDrop] : [];
        delete parsed.activeDrop;
      }
      if (!Array.isArray(parsed.activeDrops)) parsed.activeDrops = [];
      if (!Array.isArray(parsed.craftQueue)) parsed.craftQueue = [];
      if (!Array.isArray(parsed.unlockedProposalStages)) parsed.unlockedProposalStages = [0];
      if (!Array.isArray(parsed.seenEvents)) parsed.seenEvents = [];
      if (!Array.isArray(parsed.news)) parsed.news = [];
      if (!Array.isArray(parsed.proposals)) parsed.proposals = [];
      const allProps = [
        ...Object.values(DATA.stageProposals || {}).flat(),
        ...(Array.isArray(DATA.proposalPool) ? DATA.proposalPool : [])
      ];
      parsed.proposals.forEach((p) => {
        if (p && typeof p === 'object') {
          const def = allProps.find((x) => x.id === p.id);
          if (def) {
            if (def.blockedByB2b) p.blockedByB2b = true;
            if (def.corpDeal) p.corpDeal = true;
            if (def.artDeal) p.artDeal = true;
          }
        }
      });
      if (typeof parsed.expiredProposals !== 'number') parsed.expiredProposals = 0;
      if (typeof parsed.lastEventById !== 'object' || parsed.lastEventById === null) parsed.lastEventById = {};
      if (!Array.isArray(parsed.seenDialogues)) parsed.seenDialogues = [];
      if (typeof parsed.lastDialogueDay !== 'number') parsed.lastDialogueDay = 0;
      if (parsed.activeDialogue && typeof parsed.activeDialogue !== 'object') parsed.activeDialogue = null;
      if (typeof parsed.actionCooldowns !== 'object' || parsed.actionCooldowns === null) parsed.actionCooldowns = {};
      if (parsed.deathCause === 'deadline') parsed.deathCause = 'season_end';
      if (typeof parsed.seasonEnded !== 'boolean') parsed.seasonEnded = parsed.deathCause === 'season_end';
      if (parsed.deathCause === 'season_end') parsed.seasonEnded = true;
      ensureStory(parsed);
      ensureCharacters(parsed);
      return parsed;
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

  const VISIBLE_FLAGS = DATA.visibleFlags || {};
  const DNA_AXES = DATA.dnaAxes || ['underground', 'craft', 'avantgarde', 'media'];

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
    showAwardToast(ach);
    playSfx('achievement');
    if (window.MASCOT_API && window.MASCOT_API.react) window.MASCOT_API.react('achievement');
  }

  function checkAchievements() {
    if (!state.sys) state.sys = { overpriceFails: 0, qualityStreak: 0, factoriesUsed: [], mopedDelivered: 0, botsBanned: 0, proposalsAccepted: 0 };
    const f = state.flags || [];
    // Лимитированная
    if (f.includes('cult_phantom')) unlockAchievement('ach_phantom_award');
    if (f.includes('invested_buyout')) unlockAchievement('ach_investor_buyout');
    if (state.won) unlockAchievement('ach_icon');
    // Топ
    if (f.includes('museum_collab')) unlockAchievement('ach_museum_garage');
    const targetDays = state.profile?.targetDays || CFG.deadlines.defaultDays;
    if (state.won && state.day * 3 <= targetDays * 2) unlockAchievement('ach_speedrun_season');
    if (f.includes('mainstream_icon') || f.includes('cult_phantom')) unlockAchievement('ach_forbes');
    if (f.includes('atelier_signed')) unlockAchievement('ach_atelier_artist');
    // Хорошая
    if (state.quality >= 85 && state.loyalty >= 85) unlockAchievement('ach_clean_rep');
    if (state.hype >= 95) unlockAchievement('ach_hype_95');
    if (f.includes('manifesto_kept')) unlockAchievement('ach_manifesto_kept');
    // Средняя
    if (state.cash >= 5000000) unlockAchievement('ach_cash_millionaire');
    if ((state.sys.qualityStreak || 0) >= 3) unlockAchievement('ach_quality_streak');
    if (state.sys.mopedDelivered >= 250) unlockAchievement('ach_moped_cult');
    if ((state.sys.proposalsAccepted || 0) >= 3) unlockAchievement('ach_proposals_3');
    if (f.includes('street_legend')) unlockAchievement('ach_street_legend');
    if (f.includes('upcycle_line')) unlockAchievement('ach_upcycle_master');
    if (f.includes('china_tech_fabric')) unlockAchievement('ach_china_membrane');
    if (f.includes('courier_uniform')) unlockAchievement('ach_courier_crew');
    if (f.includes('factory_ally') || f.includes('editor_ally') || f.includes('designer_loyal') || f.includes('community_ambassador') || f.includes('courier_alliance') || f.includes('broker_informant') || f.includes('rival_outplayed') || f.includes('shenzhen_direct') || f.includes('gallery_patron')) {
      unlockAchievement('ach_dialogue_ally');
    }
    if (f.includes('factory_sabotage') || f.includes('leaked_chat') || f.includes('critical_article') || f.includes('patterns_stolen') || f.includes('shark_trap') || f.includes('metrics_leaked') || f.includes('community_boycott') || f.includes('courier_strike') || f.includes('trademark_dispute') || f.includes('customs_hold') || f.includes('gallery_snub')) {
      unlockAchievement('ach_dialogue_scar');
    }
    if (f.includes('gallery_patron')) unlockAchievement('ach_gallery_patron');
  }

  function effectiveBurnoutDelta(delta) {
    if (!delta) return 0;
    const diff = getDifficulty(state);
    const flags = state.flags || [];
    let mult = delta > 0 ? (diff.burnoutMult || 1) : 1;
    if (delta > 0 && flags.includes('designer_loyal')) mult *= 0.85;
    if (delta > 0 && flags.includes('patterns_stolen')) mult *= 1.12;
    if (delta > 0 && flags.includes('piero_colead')) mult *= 0.82;
    if (delta > 0 && flags.includes('piero_burnout_scar')) mult *= 1.15;
    if (delta > 0 && flags.includes('piero_departed')) mult *= 1.18;
    if (delta > 0) mult *= computeLiveWorldEffects(state).burnoutMult;
    return Math.round(delta * mult);
  }

  function addBurnout(delta) {
    if (!delta) return;
    state.burnout = clamp(state.burnout + effectiveBurnoutDelta(delta));
  }

  // Системная убывающая отдача наверху и усиленная цена ошибок на пике:
  // удержать статы на 85–100% требует постоянной работы, а не пары удачных кнопок.
  function applyScaledStat(key, delta) {
    if (!delta || (key !== 'hype' && key !== 'quality' && key !== 'loyalty')) return 0;
    const cur = typeof state[key] === 'number' ? state[key] : 0;
    let eff = delta;
    if (delta > 0) {
      const mult = cur < 65 ? 1.0 : cur < 80 ? 0.7 : cur < 90 ? 0.45 : 0.25;
      eff = Math.max(cur < 100 ? 1 : 0, Math.round(delta * mult));
    } else {
      const diffId = getDifficulty(state).id;
      const peakMult = cur >= 80 ? (diffId === 'hardcore' ? 1.4 : diffId === 'standard' ? 1.25 : 1.15) : 1.0;
      eff = -Math.max(1, Math.round(Math.abs(delta) * peakMult));
    }
    const next = clamp(cur + eff);
    state[key] = next;
    return next - cur;
  }

  function calcEffectiveQuality(s, factoryId) {
    const facId = factoryId || s.factoryId;
    const fac = getFactoryById(facId);
    const flags = s.flags || [];
    let q = clamp(s.quality + fac.qualityMod + (flags.includes('strict_nda') ? 3 : 0));
    if (flags.includes('manifesto_tech')) q = clamp(q + 2);
    if (flags.includes('atelier_signed')) q = clamp(q + 2);
    if (flags.includes('factory_ally')) q = clamp(q + 3);
    if (flags.includes('buzzer_legacy')) q = clamp(q + 3);
    if (flags.includes('buzzer_master_line')) q = clamp(q + 5);
    if (flags.includes('factory_sabotage')) q = clamp(q - 4);
    if (flags.includes('buzzer_split') && facId === 'ru_outsource') q = clamp(q - 3);
    if (flags.includes('buzzer_blacklisted') && (facId === 'ru_outsource' || facId === 'spb_atelier')) q = clamp(q - 5);
    if (flags.includes('cross_supply_ru') && (facId === 'ru_outsource' || facId === 'spb_atelier')) q = clamp(q + 4);
    if (flags.includes('designer_loyal')) q = clamp(q + 2);
    if (flags.includes('patterns_stolen')) q = clamp(q - 3);
    if (flags.includes('piero_partner')) q = clamp(q + 3);
    if (flags.includes('piero_colead')) q = clamp(q + 4);
    if (flags.includes('piero_departed')) q = clamp(q - 4);
    if (flags.includes('havelock_reconciled')) q = clamp(q + 3);
    if (flags.includes('havelock_merged')) q = clamp(q + 3);
    if (flags.includes('gallery_patron')) q = clamp(q + 2);
    if (flags.includes('delilah_biennale')) q = clamp(q + 4);
    if (facId === 'china_oem' && flags.includes('china_burned')) q = clamp(q - 4);
    if (facId === 'china_oem' && flags.includes('shenzhen_direct')) q = clamp(q + 3);
    if (facId === 'china_oem' && flags.includes('sokolov_co_brand')) q = clamp(q + 5);
    if (facId === 'china_oem' && flags.includes('customs_hold')) q = clamp(q - 2);
    q = clamp(q + computeLiveWorldEffects(s).qualityMod);
    return q;
  }

  function computeDropDraft(s, prod, fmt, fac, rawQty, rawPrice) {
    const pr = CFG.pricing;
    const logis = DATA.logisticsChannels.find((l) => l.id === s.logisticsId) || DATA.logisticsChannels[0];
    const effQuality = calcEffectiveQuality(s, fac.id);
    const qty = Math.max(20, Math.min(Math.round(rawQty), fac.maxBatch));
    const price = Math.max(pr.min, Math.min(pr.max, Math.round(rawPrice)));
    const unitCost = Math.round(prod.unitCost * fac.costMult * fmt.costMult);
    const totalCost = unitCost * qty;
    const launchFee = fmt.launchFee || 0;
    const upfrontCost = Math.round(totalCost * fmt.upfrontMult) + launchFee;
    const remainingUnitCost = fmt.upfrontMult < 1 ? Math.round(unitCost * (1 - fmt.upfrontMult)) : 0;

    const isHighPrice = price > prod.recPrice * (pr.highMult + getBrandStrategy(s).priceTolBonus);
    const isDumping = price < prod.recPrice * pr.dumpingMult;
    const isBelowCost = price <= unitCost + logis.costPerOrder;
    const isArchiveLuxury = isHighPrice && qty <= pr.archiveMaxQty && effQuality >= pr.archiveMinQual && s.hype >= pr.archiveMinHype;
    const cultRelief = (getBrandStrategy(s).cultLoyaltyRelief || 0) + (s.flags.includes('manifesto_cult') ? 5 : 0) + (s.flags.includes('press_shadow') ? 3 : 0);
    const isCultException = isHighPrice && ((s.loyalty >= pr.cultMinLoyalty - cultRelief && s.hype >= pr.cultMinHype) || s.flags.includes('cult_phantom') || s.flags.includes('museum_collab'));
    const isCultPrice = isArchiveLuxury || isCultException;
    const isBadOverprice = isHighPrice && !isCultPrice;
    const isRepeat = s.lastProdId === prod.id;
    return { qty, price, effQuality, unitCost, totalCost, launchFee, upfrontCost, remainingUnitCost, isCultPrice, isBadOverprice, isDumping, isBelowCost, isRepeat };
  }

  function enqueueOrStartDrop(spec) {
    if (!spec) return null;
    if (!Array.isArray(state.craftQueue)) state.craftQueue = [];
    const prodId = spec.prodId === 'current' ? (state.selectedProdId || DATA.products[0].id) : (spec.prodId || state.selectedProdId || DATA.products[0].id);
    const prod = getProductById(prodId);
    const fmtId = spec.formatId || 'instock';
    const fmt = DATA.dropFormats.find((f) => f.id === fmtId) || DATA.dropFormats[0];
    const fac = spec.factoryId ? getFactoryById(spec.factoryId) : getFactory();

    let qty = Number(spec.qty) || 60;
    if (spec.useUnsoldQty) {
      const unsold = ensureStory(state).drops.unsoldUnits || 0;
      qty = Math.max(25, Math.min(fac.maxBatch, Math.round(unsold || 40)));
    }
    const price = spec.price != null
      ? Number(spec.price)
      : Math.round((prod.recPrice * (spec.priceMult || 1)) / 1000) * 1000;

    const d = computeDropDraft(state, prod, fmt, fac, qty, price);
    const displayName = spec.name || prod.name;
    const target = {
      id: prod.id,
      prodId: prod.id,
      formatId: fmt.id,
      name: displayName,
      total: d.qty,
      price: d.price,
      recPrice: prod.recPrice,
      remainingUnitCost: d.remainingUnitCost,
      format: fmt,
      factoryId: fac.id,
      effQuality: d.effQuality,
      isCultPrice: spec.forceCult ? true : d.isCultPrice,
      isBadOverprice: spec.forceCult ? false : d.isBadOverprice,
      isDumping: spec.allowAccessible ? false : d.isDumping,
      isRepeat: spec.ignoreRepeat ? false : d.isRepeat,
      isBelowCost: d.isBelowCost,
      fromStory: true
    };

    if (!state.crafting && !state.craftTarget) {
      state.crafting = true;
      state.craftProgress = 0;
      state.craftTarget = target;
      addNews('Производство', `Запущен отшив из события: ${displayName} (${target.total} шт., ${fmt.name}, ${fac.name}).`);
      playSfx('craftStart');
    } else {
      state.craftQueue.push(target);
      addNews('Цех (очередь)', `«${displayName}» (${target.total} шт., ${fmt.name}) поставлен в очередь пошива (#${state.craftQueue.length}).`);
    }
    if (state.activeDrawer === 'drops') renderDrawer();
    return target;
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

  function getFactoryById(id) {
    return DATA.factories.find((f) => f.id === id) || DATA.factories[1];
  }

  function getProductById(id) {
    return DATA.products.find((p) => p.id === id) || DATA.products[0];
  }

  function activeDrops() {
    return Array.isArray(state.activeDrops) ? state.activeDrops : [];
  }

  function primaryDrop() {
    return activeDrops()[0] || null;
  }

  // ── SEMANTIC DEMAND MODEL ─────────────────────────────────────────────
  // Единый источник правды для прогноза (UI) и симуляции (tick).
  // drop: { prodId, price, recPrice, effQuality, isCultPrice, isBadOverprice,
  //         isDumping, isRepeat, formatId }
  function productFit(s, prod) {
    const bias = prod?.bias || {};
    const dna = s.brand?.dna || {};
    let num = 0;
    let den = 0;
    DNA_AXES.forEach((k) => {
      const b = bias[k] || 0;
      if (!b) return;
      num += b * (dna[k] || 50);
      den += Math.abs(b) * 100;
    });
    if (den === 0) return { mult: 1, fit: 0.5 };
    const fit = num / den;
    return { mult: 0.88 + fit * 0.24, fit };
  }

  function computeDailyDemand(s, drop) {
    const e = CFG.economy;
    const factors = [];
    const rawRatio = drop.recPrice / Math.max(1, drop.price);
    const priceFactor = Math.max(e.priceFactorMin, Math.min(e.priceFactorMax, rawRatio));
    if (Math.abs(priceFactor - 1) > 0.01) {
      factors.push({ label: priceFactor > 1 ? 'Цена ниже рынка' : 'Цена выше рынка', tag: 'цена', mult: priceFactor });
    }
    if (drop.isRepeat) factors.push({ label: 'Повтор силуэта подряд', tag: 'повтор', mult: e.repeatMult });
    if (drop.isCultPrice) factors.push({ label: 'Культ/люкс-цена', tag: 'культ-цена', mult: e.cultPriceMult });
    else if (drop.isBadOverprice) factors.push({ label: 'Оверпрайс', tag: 'оверпрайс', mult: e.overpriceMult });
    const qualityMult = e.qualityBase + (drop.effQuality / 100) * e.qualityScale;
    if (Math.abs(qualityMult - 1) > 0.01) {
      factors.push({ label: `Качество дропа ${drop.effQuality}%`, tag: 'качество', mult: qualityMult });
    }
    let hiddenRepMult = 1;
    if (s.sys && s.sys.qualityStreak >= e.hiddenQualityStreak) {
      hiddenRepMult *= e.hiddenStreakMult;
      factors.push({ label: 'Серия качественных дропов', tag: 'серия', mult: e.hiddenStreakMult });
    }
    if (s.sys && s.sys.overpriceFails >= e.hiddenOverpriceFails) {
      hiddenRepMult *= e.hiddenOverpriceMult;
      factors.push({ label: 'Шлейф оверпрайсов', tag: 'шлейф', mult: e.hiddenOverpriceMult });
    }
    let branchMult = 1;
    const branchParts = [];
    if (s.flags.includes('office_meme')) { branchMult *= 1.1; branchParts.push('офисный мем'); }
    if (s.flags.includes('mainstream_icon')) { branchMult *= 1.15; branchParts.push('мейнстрим'); }
    if (s.flags.includes('refused_bank') && drop.formatId === 'hunt') { branchMult *= 1.08; branchParts.push('независимость+охота'); }
    if (s.flags.includes('press_cover')) { branchMult *= 1.06; branchParts.push('обложка прессы'); }
    if (s.flags.includes('digital_3d_collab') && (drop.formatId === 'hunt' || drop.prodId === 'memo_box')) { branchMult *= 1.08; branchParts.push('3D-коллаб'); }
    if (s.flags.includes('atelier_signed') && drop.prodId === 'vorot_parka') { branchMult *= 1.08; branchParts.push('ателье-роспись'); }
    if (s.flags.includes('retail_sellout')) { branchMult *= 1.12; branchParts.push('сеть MATCHBOX'); }
    if (s.flags.includes('manifesto_kept')) { branchMult *= 1.07; branchParts.push('верность коду'); }
    if (s.flags.includes('invested_buyout')) { branchMult *= 1.08; branchParts.push('суверенитет'); }
    if (s.flags.includes('editor_ally')) { branchMult *= 1.08; branchParts.push('редакция Billie'); }
    if (s.flags.includes('billie_manifesto')) { branchMult *= 1.06; branchParts.push('очерк Billie'); }
    if (s.flags.includes('critical_article')) { branchMult *= 0.93; branchParts.push('критика медиа'); }
    if (s.flags.includes('community_ambassador')) { branchMult *= 1.09; branchParts.push('голос двора'); }
    if (s.flags.includes('samuel_council')) { branchMult *= 1.05; branchParts.push('совет двора'); }
    if (s.flags.includes('community_boycott')) { branchMult *= 0.90; branchParts.push('бойкот чата'); }
    if (s.flags.includes('gallery_patron')) { branchMult *= drop.isCultPrice ? 1.12 : 1.07; branchParts.push('галерея Delilah'); }
    if (s.flags.includes('delilah_archive')) { branchMult *= 1.05; branchParts.push('архив Delilah'); }
    if (s.flags.includes('gallery_snub')) { branchMult *= 0.95; branchParts.push('отказ галереи'); }
    if (s.flags.includes('rival_outplayed')) { branchMult *= 1.05; branchParts.push('чистый силуэт'); }
    if (s.flags.includes('trademark_dispute')) { branchMult *= 0.94; branchParts.push('спор за знак'); }
    if (s.flags.includes('slackjaw_truce')) { branchMult *= 1.04; branchParts.push('перемирие ресейла'); }
    if (s.flags.includes('leaked_chat')) { branchMult *= 0.94; branchParts.push('слив переписки'); }
    if (s.flags.includes('piero_partner')) { branchMult *= 1.04; branchParts.push('соавторство Piero'); }
    if (s.flags.includes('esports_wave')) { branchMult *= 1.06; branchParts.push('киберспорт'); }
    if (s.flags.includes('preorder_diary') && drop.formatId === 'preorder') { branchMult *= 1.08; branchParts.push('дневник пошива'); }
    if (s.flags.includes('signature_uniform')) { branchMult *= 1.05; branchParts.push('фирменный силуэт'); }
    if (s.flags.includes('tech_speaker')) { branchMult *= 1.05; branchParts.push('тех-пресса'); }
    if (s.flags.includes('upcycle_line')) { branchMult *= 1.04; branchParts.push('апсайкл'); }
    if (s.flags.includes('sample_archive_sold') && drop.isCultPrice) { branchMult *= 1.04; branchParts.push('архивный статус'); }
    if (s.flags.includes('slackjaw_insider')) { branchMult *= 1.05; branchParts.push('инсайд вторички'); }
    if (s.flags.includes('billie_book_chapter')) { branchMult *= 1.10; branchParts.push('книга Billie'); }
    if (s.flags.includes('billie_expose')) { branchMult *= 0.91; branchParts.push('расследование Billie'); }
    if (s.flags.includes('pendleton_partner')) { branchMult *= 1.08; branchParts.push('плечо фонда'); }
    if (s.flags.includes('samuel_zine_press')) { branchMult *= 1.10; branchParts.push('зин Samuel'); }
    if (s.flags.includes('samuel_schism')) { branchMult *= 0.91; branchParts.push('раскол фан-базы'); }
    if (s.flags.includes('havelock_merged')) { branchMult *= 1.06; branchParts.push('альянс с Havelock'); }
    if (s.flags.includes('havelock_court_war')) { branchMult *= 0.93; branchParts.push('суд с Havelock'); }
    if (s.flags.includes('sokolov_co_brand')) { branchMult *= 1.06; branchParts.push('капсула Sokolova'); }
    if (s.flags.includes('delilah_biennale')) { branchMult *= 1.09; branchParts.push('биеннале Delilah'); }
    if (s.flags.includes('delilah_exile')) { branchMult *= 0.94; branchParts.push('отказ арт-круга'); }
    if (s.flags.includes('cross_press_shield')) { branchMult *= 1.07; branchParts.push('щит прессы'); }
    if (s.flags.includes('cross_capital_pact')) { branchMult *= 1.05; branchParts.push('пакт с капиталом'); }
    if (s.flags.includes('cross_street_union')) { branchMult *= 1.08; branchParts.push('уличный союз'); }
    if (s.flags.includes('cross_salon_myth') && drop.isCultPrice) { branchMult *= 1.09; branchParts.push('миф салона'); }
    if (s.flags.includes('private_kitchen') && drop.isCultPrice) { branchMult *= 1.05; branchParts.push('закрытый NDA'); }
    if (s.flags.includes('trademark_locked') && drop.isCultPrice) { branchMult *= 1.06; branchParts.push('защищённый знак'); }
    if (s.flags.includes('clean_market_rep') && drop.isCultPrice) { branchMult *= 1.05; branchParts.push('чистый рынок'); }
    if (s.flags.includes('slackjaw_syndicate')) { branchMult *= 0.92; branchParts.push('давление синдиката'); }
    const liveFx = computeLiveWorldEffects(s);
    if (Math.abs(liveFx.demandMult - 1) > 0.005) {
      branchMult *= liveFx.demandMult;
      liveFx.parts.forEach((p) => branchParts.push(p));
    }
    if (branchParts.length) factors.push({ label: branchParts.join(', '), tag: 'ветки', mult: branchMult });
    // Перегрев рынка (насыщение от частых и крупных дропов)
    const sat = Math.max(0, Math.min(100, s.saturation || 0));
    const satPenMax = e.saturationPenaltyMax || 0.35;
    const satMult = sat > 10 ? (1 - ((sat - 10) / 90) * satPenMax) : 1;
    if (satMult < 0.99) {
      factors.push({ label: `Перегрев рынка (${sat}%)`, tag: 'насыщение', mult: satMult });
    }
    const strat = getBrandStrategy(s);
    if (Math.abs(strat.demandMult - 1) > 0.01) {
      factors.push({ label: `Стратегия «${strat.name}»`, tag: 'стратегия', mult: strat.demandMult });
    }
    const prod = getProductById(drop.prodId);
    const fit = productFit(s, prod);
    if (Math.abs(fit.mult - 1) > 0.01) {
      factors.push({ label: `Силуэт под ДНК аудитории`, tag: 'силуэт', mult: fit.mult });
    }
    const diff = getDifficulty(s);
    if (Math.abs(diff.demandMult - 1) > 0.01) {
      factors.push({ label: `Сложность «${diff.name}»`, tag: 'сложность', mult: diff.demandMult });
    }
    const base = e.demandBase + s.hype * e.hypeCoeff + s.loyalty * e.loyaltyCoeff;
    let mult = priceFactor * (drop.isRepeat ? e.repeatMult : 1)
      * (drop.isCultPrice ? e.cultPriceMult : (drop.isBadOverprice ? e.overpriceMult : 1))
      * qualityMult * hiddenRepMult * branchMult * satMult * strat.demandMult * fit.mult * diff.demandMult;
    const perDay = Math.max(e.minDailyDemand, Math.round(base * mult));
    return { perDay, base, factors };
  }

  function estimateDrop(s, draft) {
    // draft: { prodId, qty, price, formatId, effQuality, isCultPrice, isBadOverprice, isDumping, isRepeat }
    const drop = { ...draft, recPrice: getProductById(draft.prodId).recPrice };
    const dem = computeDailyDemand(s, drop);
    const fmt = DATA.dropFormats.find((f) => f.id === draft.formatId) || DATA.dropFormats[0];
    const prod = getProductById(draft.prodId);
    const fac = getFactory();
    const unitCost = Math.round(prod.unitCost * fac.costMult * fmt.costMult);
    const remPerUnit = fmt.upfrontMult < 1 ? Math.round(unitCost * (1 - fmt.upfrontMult)) : 0;
    const logis = getLogistics();
    const daysToSell = dem.perDay > 0 ? Math.ceil(draft.qty / dem.perDay) : CFG.limits.maxDropDays;
    const netPerUnit = draft.price - remPerUnit - logis.costPerOrder;
    return {
      perDay: dem.perDay,
      daysToSell,
      netPerUnit,
      estRevenue: draft.qty * (draft.price - remPerUnit),
      estDelivery: draft.qty * logis.costPerOrder,
      factors: dem.factors,
      base: dem.base
    };
  }

  function b2bBlocked(s = state) {
    const act = CFG.actions.b2b;
    return act.blockedFlag && (s.flags || []).includes(act.blockedFlag);
  }

  function addNews(tag, text) {
    state.news.unshift({ day: state.day, tag, text });
    if (state.news.length > 35) state.news.pop();
    state.hubDirty = true;
  }

  let lastFxPopAt = -Infinity;
  let lastFxPopSoftAt = -Infinity;

  function spawnFX(text, forcedTone = '', opts = {}) {
    const layer = $('#fx-layer');
    if (!layer) return;
    const now = performance.now();
    const soft = !!opts.soft;
    const force = !!opts.force;
    // Рутинные попы не должны сыпаться подряд и не перекрывают Lottie-праздник
    if (!force && soft && (now - lastFxPopSoftAt < 4500 || arenaFxAnim)) return;
    if (!force && now - lastFxPopAt < (soft ? 1600 : 350)) return;
    if (!force && arenaFxAnim) return;
    lastFxPopAt = now;
    if (soft) lastFxPopSoftAt = now;
    const pops = layer.querySelectorAll('.fx-pop');
    for (let i = 0; i <= pops.length - 4; i++) {
      pops[i].remove();
    }
    const el = document.createElement('div');
    el.className = 'fx-pop';
    el.textContent = text;
    const tone = forcedTone || deltaClassForText(text);
    if (tone) el.classList.add(tone);
    const slot = fxSeq % 5;
    fxSeq += 1;
    el.style.left = `${22 + slot * 13}%`;
    el.style.top = `${32 + (slot % 3) * 10}%`;
    layer.appendChild(el);
    setTimeout(() => el.remove(), 1300);
  }

  let arenaFxAnim = null;
  let arenaFxTimer = null;
  let arenaFxCleanupTimer = null;
  let lastArenaLottieEndedAt = -Infinity;
  let lastArenaIntent = '';
  let lastArenaIntentAt = -Infinity;
  let activeArenaPriority = 0;
  const lastLottiePlayedAt = {};

  function lottieSourceOpts(name) {
    const bundled = window.LOTTIE_DATA && window.LOTTIE_DATA[name];
    if (bundled) {
      return { animationData: JSON.parse(JSON.stringify(bundled)) };
    }
    return { path: `assets/lottie/${name}.json` };
  }

  const STICKER_SEMANTICS = {
    cult:        { priority: 4, cooldownMs: 0,     dedupMs: 0 },
    stage:       { priority: 3, cooldownMs: 4000,  dedupMs: 5000 },
    achievement: { priority: 2, cooldownMs: 6000,  dedupMs: 8000 },
    drop:        { priority: 1, cooldownMs: 12000, dedupMs: 20000 }
  };

  // Минимальный интервал между появлениями одной и той же анимации,
  // даже если её вызвали разные события (clap = и этап, и награда)
  const NAME_MIN_GAP_MS = {
    clap: 12000,
    celebrate: 20000
  };

  function arenaFxHost() {
    return $('#fx-mascot') || $('#fx-layer');
  }

  function clearArenaLottie(updateEndedAt = false) {
    if (arenaFxTimer) {
      clearTimeout(arenaFxTimer);
      arenaFxTimer = null;
    }
    if (arenaFxCleanupTimer) {
      clearTimeout(arenaFxCleanupTimer);
      arenaFxCleanupTimer = null;
    }
    if (arenaFxAnim) {
      try { arenaFxAnim.destroy(); } catch (_) {}
      arenaFxAnim = null;
    }
    const fx = arenaFxHost();
    const scope = (fx && fx.closest('.mascot-arena')) || fx;
    if (scope) {
      scope.querySelectorAll('.fx-celebrate').forEach((node) => node.remove());
    }
    activeArenaPriority = 0;
    if (updateEndedAt) {
      lastArenaLottieEndedAt = performance.now();
    }
  }

  function playArenaLottie(name = 'celebrate', durationMs = 3600, intent = 'drop') {
    const fx = arenaFxHost();
    if (!fx || !window.lottie || !name) return;

    const now = performance.now();
    const sem = STICKER_SEMANTICS[intent] || { priority: 1, cooldownMs: 3000, dedupMs: 4500 };

    // Semantic deduplication: avoid repeating the same intent back-to-back
    if (sem.dedupMs > 0 && intent === lastArenaIntent && now - lastArenaIntentAt < sem.dedupMs) return;

    // Одна и та же анимация не должна мигать подряд — минимум интервал по имени,
    // независимо от intent (stage/achievement оба играют 'clap')
    const nameGapMs = NAME_MIN_GAP_MS[name] || 0;
    if (nameGapMs > 0 && now - (lastLottiePlayedAt[name] || -Infinity) < nameGapMs) return;

    // If a sticker is currently active, only interrupt if the new intent has strictly higher semantic priority
    if (arenaFxAnim && sem.priority <= activeArenaPriority) return;

    // Breathing room after the previous sticker finished (unless high-priority milestone)
    if (!arenaFxAnim && sem.priority < 3 && now - lastArenaLottieEndedAt < sem.cooldownMs) return;

    clearArenaLottie(false);

    const el = document.createElement('div');
    el.className = 'fx-celebrate';
    fx.appendChild(el);
    requestAnimationFrame(() => {
      if (el.isConnected) el.classList.add('is-visible');
    });

    try {
      arenaFxAnim = window.lottie.loadAnimation({
        container: el,
        renderer: lottieRenderer(),
        loop: false,
        autoplay: true,
        ...lottieSourceOpts(name)
      });
    } catch (_) {
      clearArenaLottie(false);
      return;
    }

    activeArenaPriority = sem.priority;
    lastArenaIntent = intent;
    lastArenaIntentAt = now;
    lastLottiePlayedAt[name] = now;

    const safeDuration = Math.max(600, durationMs);
    arenaFxTimer = setTimeout(() => {
      el.classList.remove('is-visible');
      arenaFxTimer = null;
      arenaFxCleanupTimer = setTimeout(() => {
        clearArenaLottie(true);
      }, 560);
    }, safeDuration);
  }

  let bubbleHeightTimer = 0;
  let bubbleLockUntil = 0;
  function setBubble(tag, text, actionsHtml = '', force = false, statusText = '', opts = null) {
    // Не перезаписывать активную кнопку бана ботов, сюжетного события или беседы без force
    if (!force && (state.botAttackTicks > 0 || state.activeEvent || state.activeDialogue)) return;
    // Защита времени чтения: не перебивать свежий сюжетный итог/реплику фоновыми комментариями
    if (!force && Date.now() < bubbleLockUntil) return;
    if (opts && opts.lockReadMs) {
      bubbleLockUntil = Math.max(bubbleLockUntil, Date.now() + opts.lockReadMs);
    } else if (opts && opts.outcomeText) {
      const readMs = Math.min(10000, Math.max(5400, String(opts.outcomeText).length * 48));
      bubbleLockUntil = Math.max(bubbleLockUntil, Date.now() + readMs);
    } else if (force && actionsHtml) {
      const readMs = Math.min(8500, Math.max(4600, String(text).length * 40));
      bubbleLockUntil = Math.max(bubbleLockUntil, Date.now() + readMs);
    } else if (force && String(text || '').trim().length > 0) {
      const readMs = Math.min(8500, Math.max(4200, String(text).length * 48));
      bubbleLockUntil = Math.max(bubbleLockUntil, Date.now() + readMs);
    } else if (!force && String(text || '').trim().length > 0 && tag !== '.solutions') {
      const readMs = Math.min(5200, Math.max(3000, String(text).length * 36));
      bubbleLockUntil = Math.max(bubbleLockUntil, Date.now() + readMs);
    }
    const bubble = $('#speech-bubble');
    const prevH = bubble ? bubble.getBoundingClientRect().height : 0;
    if (bubble) {
      clearTimeout(bubbleHeightTimer);
      bubble.style.height = '';
      bubble.style.overflow = '';
      bubble.classList.remove('bubble-pop');
      bubble.offsetHeight;
      bubble.classList.add('bubble-pop');
    }
    if (window.MASCOT_API && window.MASCOT_API.react) window.MASCOT_API.react('speech');
    const tagEl = $('#bubble-tag');
    if (tagEl) {
      tagEl.textContent = tag;
      tagEl.classList.remove('speaker-accent');
      if (opts && opts.accentColor) {
        tagEl.classList.add('speaker-accent');
        tagEl.style.setProperty('--speaker-accent', opts.accentColor);
      } else {
        tagEl.style.removeProperty('--speaker-accent');
      }
    }
    const statusEl = $('#bubble-status');
    if (statusEl) statusEl.textContent = statusText || '';
    const bubbleTextEl = $('#bubble-text');
    if (bubbleTextEl) {
      bubbleTextEl.innerHTML = colorizeDeltas(String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'));
    }
    const outEl = $('#bubble-outcome');
    if (outEl) {
      if (opts && opts.outcomeText) {
        outEl.innerHTML = colorizeDeltas(String(opts.outcomeText).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'));
        outEl.className = `bubble-outcome${opts.outcomeTone === 'good' ? ' tone-good' : opts.outcomeTone === 'bad' ? ' tone-bad' : ''}`;
      } else {
        outEl.innerHTML = '';
        outEl.className = 'bubble-outcome hidden';
      }
    }
    const actEl = $('#bubble-actions');
    if (actionsHtml) {
      actEl.innerHTML = actionsHtml;
      actEl.classList.remove('hidden');
    } else {
      actEl.innerHTML = '';
      actEl.classList.add('hidden');
    }
    if (bubble && prevH > 0) {
      const targetH = bubble.scrollHeight;
      if (Math.abs(targetH - prevH) > 2) {
        bubble.style.overflow = 'hidden';
        bubble.style.height = `${prevH}px`;
        bubble.offsetHeight;
        bubble.style.height = `${targetH}px`;
        bubbleHeightTimer = setTimeout(() => {
          bubble.style.height = '';
          bubble.style.overflow = '';
        }, 380);
      }
    }
  }

  function launchDropFromCraft() {
    const target = state.craftTarget;
    state.crafting = false;
    state.craftProgress = 0;

    state.dropSeq = (state.dropSeq || 0) + 1;
    const drop = {
      ...target,
      uid: `${state.day}-${state.dropSeq}`,
      daysActive: 0,
      left: target.total
    };
    state.activeDrops.push(drop);
    state.lastProdId = drop.id;
    state.craftTarget = null;
    state.dropsCount += 1;
    // Структурная механика: перегрев рынка (насыщение) от частоты и объёма запусков
    const diffSat = getDifficulty(state);
    const daysSinceDrop = state.lastDropLaunchDay ? Math.max(0, state.day - state.lastDropLaunchDay) : 14;
    const freqHeat = daysSinceDrop <= 3 ? 22 : daysSinceDrop <= 6 ? 14 : daysSinceDrop <= 10 ? 7 : 2;
    const qtyHeat = Math.round(drop.total / 18);
    const vetoMit = (state.flags || []).includes('founder_veto') ? 0.78 : 1;
    const repeatHeat = drop.isRepeat ? 12 : 0;
    const cultCool = drop.isCultPrice ? -5 : 0;
    const rawSatGain = Math.round((freqHeat + qtyHeat + repeatHeat + cultCool) * (diffSat.saturationGainMult || 1) * vetoMit);
    state.saturation = clamp((state.saturation || 0) + Math.max(0, rawSatGain));
    state.lastDropLaunchDay = state.day;
    if (state.saturation >= 55) {
      addNews('Рынок', `Перегрев аудитории вырос до ${state.saturation}% — спрос на новые дропы остывает, нужна пауза или культовый релиз.`);
    }
    const stFirst = ensureStory(state);
    if (!stFirst.firstDropName && drop.name) {
      stFirst.firstDropName = drop.name;
    }

    applyScaledStat('hype', target.format.hypeBonus);
    applyScaledStat('loyalty', target.format.loyaltyMod);

    const strat = getBrandStrategy(state);
    if (strat.loyaltyPerDrop) applyScaledStat('loyalty', strat.loyaltyPerDrop);
    if (strat.hypePerDrop) applyScaledStat('hype', strat.hypePerDrop);
    shiftDNA(strat.dnaBias);
    if (drop.isCultPrice) shiftDNA({ craft: 5, underground: 3 });
    if (drop.format.id === 'hunt') shiftDNA({ underground: 4, avantgarde: 3 });

    // Скрытые системные флаги и износ качества от дешёвого цеха / выгорания
    if (!state.sys) state.sys = { overpriceFails: 0, qualityStreak: 0, factoriesUsed: [], mopedDelivered: 0, botsBanned: 0, proposalsAccepted: 0 };
    const dropFactoryId = drop.factoryId || state.factoryId;
    if (!state.sys.factoriesUsed.includes(dropFactoryId)) state.sys.factoriesUsed.push(dropFactoryId);
    if (target.effQuality >= 80) state.sys.qualityStreak += 1;
    else state.sys.qualityStreak = 0;

    // Семантическая телеметрия дропа
    const st = ensureStory(state);
    const fmtId = drop.format?.id || drop.formatId || 'instock';
    st.formats[fmtId] = (st.formats[fmtId] || 0) + 1;
    st.products[drop.id] = (st.products[drop.id] || 0) + 1;
    st.factories[dropFactoryId] = (st.factories[dropFactoryId] || 0) + 1;
    if (drop.isCultPrice) st.drops.cultPrices = (st.drops.cultPrices || 0) + 1;
    if (drop.isDumping) st.drops.dumpings = (st.drops.dumpings || 0) + 1;
    if (drop.isBelowCost) st.drops.belowCost = (st.drops.belowCost || 0) + 1;
    if (drop.isRepeat) st.drops.repeats = (st.drops.repeats || 0) + 1;
    if (drop.total > (st.drops.maxQty || 0)) st.drops.maxQty = drop.total;
    if (drop.total < (st.drops.minQty || 9999)) st.drops.minQty = drop.total;
    addSemanticBeat(2);

    const dropFac = getFactoryById(dropFactoryId);
    if (dropFactoryId === 'china_oem') {
      let qLoss = state.flags.includes('strict_nda') ? 1 : 4;
      if (state.flags.includes('china_burned')) qLoss += 3;
      state.quality = clamp(state.quality - qLoss);
      if (qLoss > 1) addNews('Цех', `${dropFac.name} снизил среднее качество бренда (-${qLoss}% Качество).`);
    }
    if (state.burnout >= CFG.threats.burnout) {
      state.quality = clamp(state.quality - 4);
      addNews('Студия', 'Выгорание команды привело к ошибкам в лекалах (-4% Качество).');
    }
    // Продукт с характером: солдаут доминирующей оси даёт свой бонус
    const prod = getProductById(drop.id);
    const bias = prod.bias || {};
    let topAxis = null;
    let topVal = -1;
    DNA_AXES.forEach((k) => { if ((bias[k] || 0) > topVal) { topVal = bias[k] || 0; topAxis = k; } });
    const soldoutAxisFx = {
      underground: { loyalty: 4 },
      craft: { quality: 3 },
      avantgarde: { hype: 4 },
      media: { hype: 3, loyalty: 2 }
    };
    const axisFx = topAxis ? soldoutAxisFx[topAxis] : null;

    if (drop.isBelowCost) {
      applyScaledStat('loyalty', -4);
      addNews('Провал', `Цена на ${drop.name} не покрывает издержки — покупатели считывают это как демпинг (−4% Комьюнити).`);
    }

    if (drop.isCultPrice) {
      applyScaledStat('hype', 6);
      applyScaledStat('loyalty', 3);
      unlockAchievement('ach_cult_price');
      addNews('Культ', `Дорогая цена на ${drop.name} сработала! Аудитория сметает редкий релиз.`);
      setBubble('Архив и культ', `Высокая цена на ${drop.name} оправдана статусом и дефицитом!`);
    } else if (drop.isBadOverprice) {
      state.sys.overpriceFails += 1;
      applyScaledStat('loyalty', -12);
      applyScaledStat('hype', -10);
      addNews('Провал', `Аудитория возмущена оверпрайсом на ${drop.name}!`);
      setBubble('Провал', `Цена на ${drop.name} не оправдана. Комьюнити хейтит дроп.`);
      if (window.MASCOT_API && window.MASCOT_API.react) window.MASCOT_API.react('overpriceFail');
    } else if (drop.isDumping) {
      applyScaledStat('hype', -6);
      addNews('Демпинг', `Слишком низкая цена на ${drop.name} снизила статус бренда (−6% Хайп).`);
      setBubble('Дроп в эфире', `Релиз ${drop.name} открыт, но демпинг цены ударил по престижу.`);
    } else {
      addNews('Релиз', `Дроп ${drop.name} (${drop.format.name}, ${dropFac.name}) вышел в продажу! В продаже: ${activeDrops().length}.`);
      setBubble('Дроп в эфире', `Релиз ${drop.name} открыт! Формат: ${drop.format.name}.`);
    }
    if (axisFx) {
      if (axisFx.hype) applyScaledStat('hype', axisFx.hype);
      if (axisFx.loyalty) applyScaledStat('loyalty', axisFx.loyalty);
      if (axisFx.quality) applyScaledStat('quality', axisFx.quality);
      const bonusLabel = topAxis === 'underground' ? '+комьюнити' : topAxis === 'craft' ? '+качество' : topAxis === 'media' ? '+хайп и комьюнити' : '+хайп';
      const titleLabel = drop.name === prod.name ? drop.name : `${drop.name} (${prod.name})`;
      addNews('Характер вещи', `${titleLabel} зашла своей аудитории: ${bonusLabel}.`);
    }
    spawnFX('DROP LIVE!');
    if (drop.isBadOverprice) {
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
    state.botTargetId = null;
    if (state.sys) state.sys.botsBanned += 1;
    const brokerBonus = (state.flags || []).includes('broker_informant') ? 2 : 0;
    state.loyalty = clamp(state.loyalty + CFG.bots.banLoyalty + brokerBonus);
    state.hype = clamp(state.hype + CFG.bots.banHype);
    addNews('Защита', brokerBonus ? 'Боты заблокированы по наводке Slackjaw (+доп. доверие сцены).' : 'Боты-реселлеры заблокированы вручную.');
    setBubble('Защита', 'Боты заблокированы, заказы достались живым людям.', '', true);
    spawnFX('Бот забанен');
    playSfx('banBots');
    if (window.MASCOT_API && window.MASCOT_API.react) window.MASCOT_API.react('banBots');
  }

  let drawerToastTimer = 0;
  function showDrawerFeedback(text) {
    const body = $('#drawer-body');
    if (!body || !state.activeDrawer) return;
    const old = body.querySelector('.drawer-fx-toast');
    if (old) old.remove();
    const toast = document.createElement('div');
    toast.className = 'drawer-fx-toast';
    toast.textContent = text;
    body.prepend(toast);
    clearTimeout(drawerToastTimer);
    drawerToastTimer = setTimeout(() => {
      if (toast.parentNode) toast.remove();
    }, 1800);
  }

  function performAction(actionId) {
    if (isRunLocked()) return false;
    const act = CFG.actions[actionId];
    if (!act) return false;
    if (act.cooldownDays) {
      const until = (state.actionCooldowns && state.actionCooldowns[actionId]) || 0;
      if (state.day < until) return false;
    }
    const cost = act.cost || 0;
    if (cost > 0 && state.cash < cost) {
      spawnFX('МАЛО БЮДЖЕТА');
      return false;
    }

    if (actionId === 'hire') {
      state.cash -= act.cost;
      state.designers += 1;
      addBurnout(act.burnout);
      addNews('Студия', `Нанят новый дизайнер (в команде ${state.designers}).`);
      setBubble('Студия', `Взяли ещё одного дизайнера (${state.designers}). Лекала пойдут быстрее.`);
      spawnFX('+1 дизайнер', '', { soft: true });
      playSfx('action');
    } else if (actionId === 'rest') {
      if (state.burnout < act.minBurnout) return false;
      state.cash -= act.cost;
      addBurnout(act.burnout);
      addNews('Студия', 'Дизайнеры перезагрузились. Усталость снижена.');
      setBubble('Студия', `Усталость упала до ${state.burnout}%. Готовы к новым дропам.`);
      spawnFX(`${act.burnout}% усталость`, '', { soft: true });
      playSfx('rest');
    } else if (actionId === 'b2b') {
      if (state.crafting || state.day < state.b2bCooldownUntilDay) return false;
      if (b2bBlocked(state)) {
        spawnFX('ЧЁРНЫЙ СПИСОК');
        addNews('ihavefabrics', act.blockedNote + '.');
        return false;
      }
      const b2bBasePay = state.flags.includes('took_bank_b2b') ? act.payBank : act.payBase;
      const b2bLeaked = state.flags.includes('metrics_leaked') ? 0.82 : 1;
      const b2bShield = state.flags.includes('partners_shielded') ? 1.12 : 1;
      const b2bPay = Math.round(b2bBasePay * b2bLeaked * b2bShield);
      const b2bShort = fmtShort(b2bPay);
      state.cash += b2bPay;
      addBurnout(act.burnout);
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
      const gH = applyScaledStat('hype', act.hype);
      addNews('Логистика', `На линию вышел ещё один мопед (всего ${state.mopeds}).`);
      setBubble('Логистика', `Выпустили на линию ещё один мопед (${state.mopeds}).`);
      spawnFX(`+1 мопед${gH ? ` · +${gH}% хайп` : ''}`, '', { soft: true });
      playSfx('turbo');
    } else if (actionId === 'turbo') {
      if (state.deliveryQueue <= 0) return false;
      state.cash -= act.cost;
      const sent = Math.min(state.deliveryQueue, act.clearQty);
      state.deliveryQueue -= sent;
      state.overloadDays = 0;
      applyScaledStat('loyalty', act.loyalty);
      addNews('Логистика', `Экспресс-разгрузка: доставлено ${sent} заказов.`);
      setBubble('Логистика', `Срочно развезли ${sent} коробок. Очередь разгружена.`);
      spawnFX(`Очередь −${sent} шт.`, 'fx-good', { soft: true });
      playSfx('turbo');
    } else if (actionId === 'hunt') {
      state.cash -= act.cost;
      const rawH = act.hype + (state.flags.includes('press_cover') ? 3 : 0);
      const hypeFx = applyScaledStat('hype', rawH);
      applyScaledStat('loyalty', act.loyalty);
      addNews('Telegram', `Проведена уличная охота по координатам из канала (+${hypeFx}% Хайп).`);
      setBubble('Telegram', 'Скинули координаты в канал. Живой ажиотаж!');
      spawnFX(`+${hypeFx}% хайп`, '', { soft: true });
      playSfx('action');
    } else if (actionId === 'shield') {
      if (state.botShield) return false;
      state.cash -= act.cost;
      state.botShield = true;
      state.botAttackTicks = 0;
      state.botTargetId = null;
      applyScaledStat('loyalty', act.loyalty);
      addNews('Защита', 'Установлена постоянная защита от ботов-реселлеров.');
      setBubble('Защита', 'Боты больше не смогут скупать наши дропы.');
      spawnFX('Щит активен');
      playSfx('banBots');
    } else if (actionId === 'collab') {
      state.cash -= act.cost;
      const rawH = act.hype + (state.flags.includes('press_cover') ? 3 : 0);
      const hypeFx = applyScaledStat('hype', rawH);
      applyScaledStat('quality', act.quality);
      addNews('Коллаб', `Запущена арт-коллаборация (+${hypeFx}% Хайп).`);
      setBubble('Коллаб', 'Запустили совместный арт-проект. Охваты выросли!');
      spawnFX(`+${hypeFx}% хайп`, '', { soft: true });
      playSfx('action');
    } else if (actionId === 'teaser') {
      state.cash -= act.cost;
      const rawH = act.hype + (state.flags.includes('press_cover') ? 3 : 0);
      const hypeFx = applyScaledStat('hype', rawH);
      addNews('Медиа', `Выпущен загадочный тизер в Telegram (+${hypeFx}% Хайп).`);
      spawnFX(`+${hypeFx}% хайп`, '', { soft: true });
      playSfx('action');
    } else if (actionId === 'audit') {
      const hasFactoryAlly = state.flags.includes('factory_ally');
      const refund = hasFactoryAlly ? Math.round(act.cost * 0.35) : 0;
      state.cash -= (act.cost - refund);
      const rawQ = act.quality + (hasFactoryAlly ? 2 : 0);
      const qGain = applyScaledStat('quality', rawQ);
      addNews('Цех', hasFactoryAlly ? `Buzzer провёл проверку по-свойски (+${qGain}% качество, экономия ${fmtShort(refund)}).` : 'Проведена внеплановая проверка лекал и фурнитуры на фабрике.');
      spawnFX(`+${qGain}% качество`, '', { soft: true });
      playSfx('action');
    }
    if (act.cooldownDays) {
      if (!state.actionCooldowns) state.actionCooldowns = {};
      state.actionCooldowns[actionId] = state.day + act.cooldownDays;
    }
    const stAct = ensureStory(state);
    stAct.actions[actionId] = (stAct.actions[actionId] || 0) + 1;
    addSemanticBeat(1);
    if (state.activeDrawer) {
      setTimeout(() => showDrawerFeedback(`✓ ${act.label}`), 0);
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
        btn: `Отпуск студии (<span class="fx-bad">${fmtShort(acts.rest.cost)}</span>)`,
        canAfford: state.cash >= acts.rest.cost,
        action: () => performAction('rest')
      });
    }
    if (state.deliveryQueue > th.queue) {
      list.push({
        id: 't_queue',
        title: `Коллапс доставки (${state.deliveryQueue} шт.)`,
        desc: `После ${CFG.limits.overloadGraceDays} дней задержки начнутся возвраты (-${fmtShort(CFG.limits.overloadFine)}/день) и падение комьюнити.`,
        btn: `Экспресс-вывоз (<span class="fx-bad">${fmtShort(acts.turbo.cost)}</span>)`,
        canAfford: state.cash >= acts.turbo.cost,
        action: () => performAction('turbo')
      });
    }
    if (state.hype < th.hypeLow) {
      list.push({
        id: 't_hype',
        title: `Опасное падение интереса (Хайп < ${th.hypeLow}%)`,
        desc: 'Аудитория забывает о бренде. Следующий дроп может не окупиться.',
        btn: `Тизер в Telegram (<span class="fx-bad">${fmtShort(acts.teaser.cost)}</span>)`,
        canAfford: state.cash >= acts.teaser.cost,
        action: () => performAction('teaser')
      });
    }
    if (state.quality < th.qualityLow) {
      list.push({
        id: 't_qc',
        title: `Критический уровень брака на фабрике (< ${th.qualityLow}%)`,
        desc: 'Покупатели недовольны пошивом. Необходим аудит производства.',
        btn: `Аудит фабрики (<span class="fx-bad">${fmtShort(acts.audit.cost)}</span>)`,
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
      return `<div class="st-row ${ok ? 'done' : ''}"><span>${g.label}</span><span>${ok ? 'Готово' : 'В процессе'}</span></div>`;
    }).join('');

    if (doneCount === st.goals.length && !state.won) {
      if (state.stageIdx < STAGES.length - 1) {
        // Переход на следующий этап — только если ещё не перешли на этот
        const nextIdx = state.stageIdx + 1;
        if (state._lastAdvancedToStage !== nextIdx) {
          state._lastAdvancedToStage = nextIdx;
          state.stageIdx = nextIdx;
          const nextSt = STAGES[state.stageIdx];
          addNews('Этап', `Новый уровень: ${nextSt.name}.`);
          setBubble('Новый этап', `Мы вышли на «${nextSt.name}».`);
          spawnFX('Новый этап!');
          playSfx('stageUp');
          playArenaLottie('clap', 3400, 'stage');
        }
      } else if (!state.won) {
        state.won = true;
        const f = state.flags || [];
        const hasBank = f.includes('took_bank_b2b');
        const hasRefused = f.includes('refused_bank');
        const hasMuseum = f.includes('museum_collab');
        const hasForbes = f.includes('mainstream_icon');
        const hasPhantom = f.includes('cult_phantom');
        const hasInvested = f.includes('invested');
        const hasRetail = f.includes('retail_sellout');
        const hasAtelier = f.includes('atelier_signed');
        const has3d = f.includes('digital_3d_collab');

        let styleSummary = 'Путь: Сбалансированный независимый бренд';
        if (hasBank && hasForbes) styleSummary = 'Путь: Крупный коммерческий дизайн-дом';
        else if (hasBank && hasPhantom) styleSummary = 'Путь: Двойная игра — корпорации и уличный фантом';
        else if (hasRefused && hasMuseum && hasPhantom && !hasRetail && !hasInvested) styleSummary = 'Путь: Абсолютный культ андеграунда и «Гаража»';
        else if (hasRefused && hasRetail) styleSummary = 'Путь: От андеграунда до федеральной сети';
        else if (hasRefused && hasForbes) styleSummary = 'Путь: Независимый прорыв в Forbes';
        else if (hasInvested && hasForbes) styleSummary = 'Путь: Венчурная медиа-империя';
        else if (hasAtelier) styleSummary = 'Путь: Авторское люкс-ателье';
        else if (has3d) styleSummary = 'Путь: Диджитал-авангард';
        else if (hasRefused || hasPhantom) styleSummary = 'Путь: Культ андеграунда и .somewhere';
        else if (hasBank) styleSummary = 'Путь: Коммерческий дизайн-дом ihavefabrics';

        addNews('Финал', `Все этапы пройдены! ${styleSummary}.`);
        if (state.activeEvent) {
          state._pendingWinBubble = styleSummary;
        } else {
          setBubble(
            'Культовый статус',
            `Все 4 этапа пройдены! (${styleSummary}). Зафиксируйте финал и получите паспорт .solutions или продолжайте игру.`,
            `<button class="btn-mini" id="bubble-passport-btn">Получить паспорт</button>`,
            true
          );
          const ppBtn = $('#bubble-passport-btn');
          if (ppBtn) ppBtn.addEventListener('click', () => openSeasonMirrorModal({ openPassportAfter: true }));
        }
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
    const overtime = state.overtimeDays || 0;
    const effectiveLimit = targetDays + overtime;
    $('#hud-day').textContent = overtime > 0
      ? `День ${String(state.day).padStart(2, '0')} / ${effectiveLimit} (+${overtime})`
      : `День ${String(state.day).padStart(2, '0')} / ${targetDays}`;
    setStatText('#hud-cash', fmtMoney(state.cash));
    setStatText('#hud-hype', `${state.hype}%`);
    setStatText('#hud-quality', `${state.quality}%`);
    setStatText('#hud-loyalty', `${state.loyalty}%`);
    setStatText('#hud-burnout', `${state.burnout}%`);

    const drops = activeDrops();
    const pd = primaryDrop();
    const qLen = Array.isArray(state.craftQueue) ? state.craftQueue.length : 0;
    $('#sub-drops').textContent = drops.length
      ? `В продаже: ${drops.map((d) => d.name).join(' + ')}${qLen ? ` · очередь ${qLen}` : ''}`
      : (state.crafting ? `Производство ${Math.round(state.craftProgress)}%${qLen ? ` (+${qLen})` : ''}` : `Дропов: ${state.dropsCount}${qLen ? ` · очередь ${qLen}` : ''}`);
    $('#sub-team').textContent = `${fac.name} · Дизайнеры: ${state.designers}`;
    $('#sub-logistics').textContent = `${logis.name} · Очередь: ${state.deliveryQueue}`;
    $('#sub-community').textContent = `${getBrandStrategy(state).name} · ${state.loyalty}%`;

    const threats = getActiveThreats();
    const threatsSig = threats.map((t) => `${t.id}:${t.title}:${t.canAfford ? 1 : 0}`).join('|');
    if (threatsSig !== lastThreatsSig) {
      lastThreatsSig = threatsSig;
      state.hubDirty = true;
    }
    const threatsCount = threats.length;
    const activeProposals = state.proposals.filter((p) => !p.locked && !(p.blockedByB2b && b2bBlocked(state))).length;
    $('#sub-hub').textContent = threatsCount > 0
      ? `Угроз: ${threatsCount} · Предложений: ${activeProposals}`
      : `Предложений: ${activeProposals}`;

    const pct = state.crafting ? Math.round(state.craftProgress) : (drops.length ? 100 : 0);
    const burnoutBar = $('#burnout-bar');
    let workPct = 0;
    let workTone = '';
    if (!state.gameOver) {
      if (drops.length) {
        const totalItems = drops.reduce((sum, d) => sum + Math.max(1, Number(d.total) || 1), 0);
        const leftItems = drops.reduce((sum, d) => sum + Math.max(0, Number(d.left) || 0), 0);
        workPct = Math.max(0, Math.min(100, Math.round(((totalItems - leftItems) / totalItems) * 100)));
        workTone = state.botAttackTicks > 0 ? 'is-alert' : 'is-sale';
      } else if (state.crafting) {
        workPct = Math.max(0, Math.min(100, Math.round(state.craftProgress)));
      }
    }
    if (burnoutBar) {
      burnoutBar.style.width = `${workPct}%`;
      burnoutBar.className = 'progress-fill burnout-fill' + (workTone ? ` ${workTone}` : '');
    }

    let mascotMood = 'idle';
    if (state.gameOver) mascotMood = 'gameover';
    else if (state.botAttackTicks > 0) mascotMood = 'alert';
    else if (state.burnout >= CFG.threats.burnout) mascotMood = 'burnout';
    else if (state.crafting) mascotMood = 'craft';
    else if (drops.length) mascotMood = 'drop';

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

    const loadBox = $('#studio-load-emoji');
    if (loadBox) {
      const showLoad = Boolean(state.crafting && !state.gameOver && state.botAttackTicks <= 0 && state.burnout < CFG.threats.burnout && !drops.length);
      loadBox.classList.toggle('hidden', !showLoad);
      if (showLoad && !loadBox.dataset.mounted && window.lottie) {
        loadBox.dataset.mounted = '1';
        (async () => {
          try {
            if (!tourEmojiCache.tour_load) {
              const res = await fetch('assets/lottie/tour_load.json');
              if (res.ok) tourEmojiCache.tour_load = await res.json();
            }
            if (tourEmojiCache.tour_load) {
              window.lottie.loadAnimation({
                container: loadBox,
                renderer: lottieRenderer(),
                loop: true,
                autoplay: true,
                animationData: tourEmojiCache.tour_load
              });
            }
          } catch (_) {}
        })();
      }
    }

    if (state.gameOver) {
      $('#char-status-text').textContent = 'Бренд закрыт · Сброс вверху';
    } else if (state.botAttackTicks > 0) {
      $('#char-status-text').textContent = 'Тревога: боты на сайте';
    } else if (state.burnout >= CFG.threats.burnout) {
      $('#char-status-text').textContent = `Выгорание студии (${state.burnout}%)`;
    } else if (drops.length) {
      $('#char-status-text').textContent = drops.map((d) => `${d.name}: ${d.left}/${d.total}`).join(' · ');
    } else if (state.crafting) {
      $('#char-status-text').textContent = `Цех (${fac.name}): ${pct}%`;
    } else {
      $('#char-status-text').textContent = 'Ожидает задачу · Клик по маскоту — вдохновение';
    }

    const achCount = (state.achievements || []).length;
    if ($('#sub-awards')) $('#sub-awards').textContent = `Открыто: ${achCount} / ${DATA.achievements.length}`;
  }

  let drawerPointerActive = false;
  const drawerBodyEl = $('#drawer-body');
  if (drawerBodyEl) {
    drawerBodyEl.addEventListener('pointerdown', () => { drawerPointerActive = true; });
    const releaseDrawerPointer = () => {
      if (!drawerPointerActive) return;
      drawerPointerActive = false;
      setTimeout(() => {
        if (!drawerPointerActive && state.activeDrawer === 'hub' && state.hubDirty) {
          state.hubDirty = false;
          renderHubDrawer($('#drawer-body'));
        }
      }, 0);
    };
    window.addEventListener('pointerup', releaseDrawerPointer);
    window.addEventListener('pointercancel', releaseDrawerPointer);
    window.addEventListener('blur', releaseDrawerPointer);
  }

  function syncDrawerInPlace() {
    if (!state.activeDrawer) return;
    const fac = getFactory();
    const fmt = getFormat();

    if (state.activeDrawer === 'drops') {
      const btn = $('#d-launch');
      if (!btn) return;
      const prod = DATA.products.find((p) => p.id === state.selectedProdId);
      const draftQtyClamped = Math.min(state.draftQty, fac.maxBatch);
      const unitCost = Math.round(prod.unitCost * fac.costMult * fmt.costMult);
      const upfrontCost = Math.round(unitCost * draftQtyClamped * fmt.upfrontMult) + (fmt.launchFee || 0);
      const dropsFull = activeDrops().length >= CFG.limits.maxActiveDrops;
      const locked = isRunLocked();
      btn.disabled = locked || state.crafting || dropsFull || state.cash < upfrontCost;
      btn.innerHTML = locked
        ? 'Сезон закрыт'
        : dropsFull
        ? 'Витрина заполнена (2 дропа)'
        : state.crafting
          ? `Отшив (${Math.round(state.craftProgress)}%)`
          : `Заказать отшив (<span class="fx-bad">${fmtShort(upfrontCost)}</span>)`;
    } else if (state.activeDrawer === 'hub' && state.hubDirty) {
      state.hubDirty = false;
      renderHubDrawer($('#drawer-body'));
    } else if (state.activeDrawer === 'team') {
      const acts = CFG.actions;
      const locked = isRunLocked();
      if ($('#d-hire')) $('#d-hire').disabled = locked || state.cash < acts.hire.cost;
      if ($('#d-audit')) {
        const auditCd = Math.max(0, ((state.actionCooldowns && state.actionCooldowns.audit) || 0) - state.day);
        $('#d-audit').disabled = locked || state.cash < acts.audit.cost || auditCd > 0;
        const auditLabel = $('#d-audit').querySelector('span:first-child');
        if (auditLabel) {
          auditLabel.innerHTML = auditCd > 0
            ? `${acts.audit.label} (кулдаун ${auditCd} дн.)`
            : `${acts.audit.label} (<span class="fx-bad">${fmtShort(acts.audit.cost)}</span>)`;
        }
      }
      if ($('#d-rest')) {
        const restCd = Math.max(0, ((state.actionCooldowns && state.actionCooldowns.rest) || 0) - state.day);
        $('#d-rest').disabled = locked || state.cash < acts.rest.cost || state.burnout < acts.rest.minBurnout || restCd > 0;
        const restLabel = $('#d-rest').querySelector('span:first-child');
        if (restLabel) {
          restLabel.innerHTML = restCd > 0
            ? `${acts.rest.label} (кулдаун ${restCd} дн.)`
            : `${acts.rest.label} (<span class="fx-bad">${fmtShort(acts.rest.cost)}</span>)`;
        }
      }
      const b2b = $('#d-b2b');
      if (b2b) {
        const cd = Math.max(0, state.b2bCooldownUntilDay - state.day);
        const blocked = b2bBlocked(state);
        b2b.disabled = locked || state.crafting || cd > 0 || blocked;
        const labelEl = b2b.querySelector('span:first-child');
        if (labelEl) {
          labelEl.textContent = blocked
            ? 'ihavefabrics: чёрный список'
            : cd > 0
              ? `Контракт ihavefabrics (ждать ${cd} дн.)`
              : acts.b2b.label;
        }
      }
    } else if (state.activeDrawer === 'logistics') {
      const acts = CFG.actions;
      const locked = isRunLocked();
      if ($('#d-moped')) $('#d-moped').disabled = locked || state.cash < acts.moped.cost;
      if ($('#d-turbo')) $('#d-turbo').disabled = locked || state.deliveryQueue === 0 || state.cash < acts.turbo.cost;
    } else if (state.activeDrawer === 'community') {
      const acts = CFG.actions;
      const locked = isRunLocked();
      const cds = state.actionCooldowns || {};
      const huntCd = Math.max(0, (cds.hunt || 0) - state.day);
      const collabCd = Math.max(0, (cds.collab || 0) - state.day);
      if ($('#d-hunt')) {
        $('#d-hunt').disabled = locked || state.cash < acts.hunt.cost || huntCd > 0;
        const huntLabel = $('#d-hunt').querySelector('span:first-child');
        if (huntLabel) {
          huntLabel.innerHTML = `${acts.hunt.label} (<span class="fx-bad">${fmtShort(acts.hunt.cost)}</span>)${huntCd > 0 ? ` · кулдаун ${huntCd} дн.` : ''}`;
        }
      }
      if ($('#d-shield')) $('#d-shield').disabled = locked || state.botShield || state.cash < acts.shield.cost;
      if ($('#d-collab')) {
        $('#d-collab').disabled = locked || state.cash < acts.collab.cost || collabCd > 0;
        const collabLabel = $('#d-collab').querySelector('span:first-child');
        if (collabLabel) {
          collabLabel.innerHTML = `${acts.collab.label} (<span class="fx-bad">${fmtShort(acts.collab.cost)}</span>)${collabCd > 0 ? ` · кулдаун ${collabCd} дн.` : ''}`;
        }
      }
    } else if (state.activeDrawer === 'hub' && state.hubDirty && !drawerPointerActive) {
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
  let drawerHeroEl = null;
  let drawerHeroTab = null;

  function mountDrawerHero(tab) {
    const body = $('#drawer-body');
    const cfg = DRAWER_HERO_CFG[tab];
    if (!body || !cfg) return;
    if (drawerHeroEl && drawerHeroTab === tab) {
      if (drawerHeroEl.parentNode !== body || body.firstElementChild !== drawerHeroEl) {
        body.prepend(drawerHeroEl);
      }
      return;
    }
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
    drawerHeroEl = hero;
    drawerHeroTab = tab;
    body.prepend(hero);
    if (window.lottie) {
      const animBox = hero.querySelector('.drawer-hero-anim');
      requestAnimationFrame(() => {
        if (state.activeDrawer !== tab || !animBox.isConnected) return;
        if (drawerHeroAnim) {
          drawerHeroAnim.destroy();
          drawerHeroAnim = null;
        }
        drawerHeroAnim = window.lottie.loadAnimation({
          container: animBox,
          renderer: lottieRenderer(),
          loop: true,
          autoplay: true,
          ...lottieSourceOpts(cfg.lottie)
        });
        drawerHeroAnim.setSpeed(0.9);
        drawerHeroAnim.addEventListener('DOMLoaded', () => {
          requestAnimationFrame(() => animBox.classList.add('is-ready'));
        });
        requestAnimationFrame(() => animBox.classList.add('is-ready'));
      });
    }
  }

  let drawerStaggerTimer = null;

  function triggerDrawerWidgetAnim() {
    const body = $('#drawer-body');
    if (!body) return;
    if (drawerStaggerTimer) {
      clearTimeout(drawerStaggerTimer);
      drawerStaggerTimer = null;
    }
    body.classList.remove('is-stagger');
    void body.offsetWidth;
    body.classList.add('is-stagger');
    drawerStaggerTimer = setTimeout(() => {
      body.classList.remove('is-stagger');
      drawerStaggerTimer = null;
    }, 700);
  }

  function openDrawer(tab) {
    if (state.activeDrawer === tab) {
      closeDrawer();
      return;
    }
    state.activeDrawer = tab;
    if (CFG.pacing?.pauseOnDrawer) pauseForUi('drawer');
    document.querySelectorAll('.menu-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.panel === tab);
    });
    $('#drawer-panel').classList.remove('hidden');
    const bd = $('#drawer-backdrop');
    if (bd) bd.classList.add('visible');
    renderDrawer();
    triggerDrawerWidgetAnim();
    playSfx('drawerOpen');
    evaluateOnboarding();
  }

  function closeDrawer() {
    if (!state.activeDrawer) return;
    state.activeDrawer = null;
    if (drawerStaggerTimer) {
      clearTimeout(drawerStaggerTimer);
      drawerStaggerTimer = null;
    }
    if (drawerHeroAnim) {
      drawerHeroAnim.destroy();
      drawerHeroAnim = null;
    }
    drawerHeroEl = null;
    drawerHeroTab = null;
    const body = $('#drawer-body');
    if (body) body.classList.remove('is-stagger');
    document.querySelectorAll('.menu-btn').forEach((b) => b.classList.remove('active'));
    $('#drawer-panel').classList.add('hidden');
    const bd = $('#drawer-backdrop');
    if (bd) bd.classList.remove('visible');
    playSfx('drawerClose');
    if (CFG.pacing?.pauseOnDrawer) resumeFromUi('drawer');
    evaluateOnboarding();
  }

  function renderDrawer() {
    if (!state.activeDrawer) return;
    const body = $('#drawer-body');
    const fac = getFactory();
    const fmt = getFormat();

    if (state.activeDrawer === 'drops') {
      $('#drawer-title').textContent = 'Дропы и продукт';
      const prod = getProductById(state.selectedProdId);
      const draftQtyClamped = Math.min(state.draftQty, fac.maxBatch);
      const effQuality = calcEffectiveQuality(state, state.factoryId);

      const drops = activeDrops();
      const dropsFull = drops.length >= CFG.limits.maxActiveDrops;
      const craftQ = Array.isArray(state.craftQueue) ? state.craftQueue : [];

      const calcDropMetrics = () => {
        const d = computeDropDraft(state, prod, fmt, fac, state.draftQty, state.draftPrice);
        const disabled = isRunLocked() || state.crafting || dropsFull || state.cash < d.upfrontCost;
        const pr = CFG.pricing;
        const logis = getLogistics();

        const forecast = estimateDrop(state, {
          prodId: prod.id,
          qty: d.qty,
          price: d.price,
          formatId: fmt.id,
          effQuality: d.effQuality,
          isCultPrice: d.isCultPrice,
          isBadOverprice: d.isBadOverprice,
          isDumping: d.isDumping,
          isRepeat: d.isRepeat
        });

        let statusNote = '';
        if (d.isCultPrice && !(d.price > prod.recPrice * (pr.highMult + getBrandStrategy(state).priceTolBonus) && d.qty <= pr.archiveMaxQty && d.effQuality >= pr.archiveMinQual && state.hype >= pr.archiveMinHype)) {
          statusNote = `${uiIcon('star')}Исключение культа: комьюнити и статус заставляют аудиторию скупать даже дорогой дроп.`;
        } else if (d.isCultPrice) {
          statusNote = `${uiIcon('spark')}Архивный люкс: малый тираж, качество и хайп оправдывают высокую цену.`;
        } else if (d.isBadOverprice) {
          statusNote = `${uiIcon('warn')}Риск оверпрайса: нужен тираж ≤${pr.archiveMaxQty} и качество ${pr.archiveMinQual}%+ (либо культовый статус ${pr.cultMinLoyalty}%+ комьюнити).`;
        }
        if (d.isDumping) {
          statusNote += (statusNote ? '<br>' : '') + `${uiIcon('warn')}Демпинг цены: слишком дёшево для бренда (<span class="fx-bad">-4% Хайп</span> при запуске).`;
        }
        if (d.isBelowCost) {
          statusNote += (statusNote ? '<br>' : '') + `${uiIcon('warn')}Работа в минус: цена не покрывает себестоимость (${fmtMoney(d.unitCost)}) и доставку (${fmtMoney(logis.costPerOrder)}). При запуске <span class="fx-bad">-3% Комьюнити</span>.`;
        }
        if (d.isRepeat) {
          const repPct = Math.round((1 - CFG.economy.repeatMult) * 100);
          statusNote += (statusNote ? '<br>' : '') + `${uiIcon('warn')}Повтор силуэта подряд (-${repPct}% спроса).`;
        }
        if (d.remainingUnitCost > 0) {
          const remPct = Math.round((1 - fmt.upfrontMult) * 100);
          statusNote += (statusNote ? '<br>' : '') + `Предзаказ: с каждой продажи фабрике уйдёт ${fmtMoney(d.remainingUnitCost)}/шт. (${remPct}% себестоимости).`;
        }
        return { qty: d.qty, unitCost: d.unitCost, launchFee: d.launchFee, upfrontCost: d.upfrontCost, remainingUnitCost: d.remainingUnitCost, isCultPrice: d.isCultPrice, isBadOverprice: d.isBadOverprice, isDumping: d.isDumping, isBelowCost: d.isBelowCost, isRepeat: d.isRepeat, disabled, statusNote, forecast };
      };

      const m = calcDropMetrics();
      const activeListHtml = drops.length
        ? `<div class="hub-card"><div class="hub-meta"><span>В продаже сейчас</span><span>${drops.length}/${CFG.limits.maxActiveDrops}</span></div>${drops.map((d) => `<div class="hub-desc"><strong>${d.name}</strong> — ${d.left}/${d.total} шт., ~${Math.max(1, Math.ceil(d.left / Math.max(1, computeDailyDemand(state, d).perDay)))} дн. до распродажи</div>`).join('')}</div>`
        : '';
      const craftNowHtml = (state.crafting && state.craftTarget)
        ? `<div class="hub-card"><div class="hub-meta"><span>В цеху сейчас</span><span>${Math.round(state.craftProgress)}%</span></div><div class="hub-desc"><strong>${state.craftTarget.name}</strong> — ${state.craftTarget.total} шт. (${state.craftTarget.format?.name || 'Instock'}) · ${getFactoryById(state.craftTarget.factoryId).name}</div>${craftQ.length ? `<div class="hub-desc muted" style="font-size:11px;">В очереди пошива: ${craftQ.map((q) => `${q.name} (${q.total} шт.)`).join(', ')}</div>` : ''}</div>`
        : (craftQ.length ? `<div class="hub-card"><div class="hub-meta"><span>Очередь цеха</span><span>${craftQ.length}</span></div><div class="hub-desc">${craftQ.map((q) => `<strong>${q.name}</strong> (${q.total} шт., ${q.format?.name || 'Instock'})`).join(' · ')}</div></div>` : '');

      body.innerHTML = `
        ${activeListHtml}
        ${craftNowHtml}
        <div class="hub-desc"><strong>${prod.name}</strong> — ${prod.note || ''}</div>
        <div class="pill-list">
          ${getUnlockedList('products', DATA.products).map((p) => `
            <button class="opt-pill ${p.id === state.selectedProdId ? 'active' : ''}" data-pid="${p.id}">${p.name}${getRarityBadge(p)}</button>
          `).join('')}
        </div>
        <div class="pill-list">
          ${getUnlockedList('formats', DATA.dropFormats).map((f) => `
            <button class="opt-pill ${f.id === state.selectedFormatId ? 'active' : ''}" data-fmt="${f.id}">${f.name}${getRarityBadge(f)}</button>
          `).join('')}
        </div>
        <div class="hub-desc">${fmt.desc} · Цех: <strong>${fac.name}</strong> (эфф. кач. ${effQuality}%) · запуск ${fmtMoney(fmt.launchFee || 0)}</div>
        <div class="range-row">
          <span class="muted">Тираж: <strong id="d-qty-val">${m.qty} шт.</strong></span>
          <input id="d-qty" type="range" min="50" max="${fac.maxBatch}" step="50" value="${state.draftQty}" />
        </div>
        <div class="range-row">
          <span class="muted">Цена: <strong id="d-price-val">${fmtMoney(state.draftPrice)}</strong> (рек. ${fmtShort(prod.recPrice)})</span>
          <input id="d-price" type="range" min="${CFG.pricing.min}" max="${CFG.pricing.max}" step="${CFG.pricing.step}" value="${state.draftPrice}" />
        </div>
        <div class="hub-card" id="d-forecast">
          <div class="hub-meta"><span>Прогноз спроса</span><span>~${m.forecast.perDay} шт/день</span></div>
          <div class="hub-desc">≈ <strong>${m.forecast.daysToSell} дн.</strong> до распродажи · нетто <strong class="${m.forecast.netPerUnit >= 0 ? 'fx-good' : 'fx-bad'}">${fmtMoney(m.forecast.netPerUnit)}</strong>/шт · ~<span class="fx-good">${fmtShort(m.forecast.estRevenue)}</span></div>
        </div>
        <div id="d-note" class="hub-desc ${m.statusNote ? '' : 'hidden'}" style="color:var(--text); border-left:2px solid var(--accent); padding-left:8px;">${m.statusNote}</div>
        <button id="d-launch" class="btn-primary full-w" ${m.disabled ? 'disabled' : ''}>
          ${dropsFull ? `Витрина заполнена (${drops.length}/${CFG.limits.maxActiveDrops})` : state.crafting ? `Отшив (${Math.round(state.craftProgress)}%)` : `Заказать отшив (<span class="fx-bad">${fmtShort(m.upfrontCost)}</span>)`}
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
        const fc = $('#d-forecast');
        if (fc) {
          const forecastEl = fc.querySelector('.hub-meta span:last-child');
          if (forecastEl) forecastEl.textContent = `~${cur.forecast.perDay} шт/день`;
          const forecastDesc = fc.querySelector('.hub-desc');
          if (forecastDesc) {
            forecastDesc.innerHTML = `≈ <strong>${cur.forecast.daysToSell} дн.</strong> до распродажи · нетто <strong class="${cur.forecast.netPerUnit >= 0 ? 'fx-good' : 'fx-bad'}">${fmtMoney(cur.forecast.netPerUnit)}</strong>/шт · ~<span class="fx-good">${fmtShort(cur.forecast.estRevenue)}</span>`;
          }
        }
        const btn = $('#d-launch');
        btn.disabled = cur.disabled;
        btn.innerHTML = dropsFull
          ? `Витрина заполнена (${drops.length}/${CFG.limits.maxActiveDrops})`
          : state.crafting
            ? `Отшив (${Math.round(state.craftProgress)}%)`
            : `Заказать отшив (<span class="fx-bad">${fmtShort(cur.upfrontCost)}</span>)`;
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
        if (isRunLocked()) return;
        const cur = calcDropMetrics();
        if (cur.disabled) return;
        state.cash -= cur.upfrontCost;
        state.crafting = true;
        state.craftProgress = 0;
        addBurnout(7);

        state.craftTarget = {
          id: prod.id,
          prodId: prod.id,
          formatId: fmt.id,
          name: prod.name,
          total: cur.qty,
          price: state.draftPrice,
          recPrice: prod.recPrice,
          remainingUnitCost: cur.remainingUnitCost,
          format: fmt,
          factoryId: state.factoryId,
          effQuality,
          isCultPrice: cur.isCultPrice,
          isBadOverprice: cur.isBadOverprice,
          isDumping: cur.isDumping,
          isRepeat: cur.isRepeat,
          isBelowCost: state.draftPrice <= cur.unitCost + getLogistics().costPerOrder
        };

        addNews('Производство', `Лекала переданы в ${fac.name}: ${prod.name} (${cur.qty} шт., ${fmt.name}).`);
        setBubble('Производство', `Дизайнеры сдали лекала. ${fac.name} начал отшив ${prod.name}.`);
        spawnFX(`-${fmtShort(cur.upfrontCost)}`);
        playSfx('craftStart');
        if (uiPauseReasons.size > 0) {
          if (!uiPauseSavedSpeed) uiPauseSavedSpeed = 1;
        } else if (state.speed === 0) {
          setSpeed(1);
        }
        renderHUD();
        renderDrawer();
        evaluateOnboarding();
      });
    }

    if (state.activeDrawer === 'team') {
      $('#drawer-title').textContent = 'Студия и фабрика';
      const acts = CFG.actions;
      const cd = Math.max(0, state.b2bCooldownUntilDay - state.day);
      const b2bBlockedNow = b2bBlocked(state);
      const restCd = Math.max(0, ((state.actionCooldowns && state.actionCooldowns.rest) || 0) - state.day);
      const auditCd = Math.max(0, ((state.actionCooldowns && state.actionCooldowns.audit) || 0) - state.day);
      const b2bPay = state.flags.includes('took_bank_b2b') ? acts.b2b.payBank : acts.b2b.payBase;
      const b2bShort = fmtShort(b2bPay);
      body.innerHTML = `
        <div class="mini-dash">
          <div class="mini-dash-row">
            <span class="mini-dash-title">Нагрузка студии</span>
            <span class="mini-dash-val ${state.burnout >= 70 ? 'fx-bad' : state.burnout >= 45 ? 'fx-branch' : 'fx-good'}">${state.burnout}% усталость · ${state.designers} диз.</span>
          </div>
          <div class="mini-bar"><span style="width:${clamp(state.burnout)}%; background:${state.burnout >= 70 ? 'var(--bad)' : state.burnout >= 45 ? '#e0a958' : 'var(--good)'}"></span></div>
          <div class="mini-dash-meta">
            <span>Качество цеха: <strong>${calcEffectiveQuality(state, state.factoryId)}%</strong></span>
            <span>Партия до <strong>${fac.maxBatch} шт.</strong></span>
          </div>
        </div>
        <div class="hub-desc"><strong>Фабрика (кто шьёт тираж):</strong> <span class="muted">цех фиксируется за дропом в момент заказа</span></div>
        <div class="pill-list">
          ${getUnlockedList('factories', DATA.factories).map((f) => `
            <button class="opt-pill ${f.id === state.factoryId ? 'active' : ''}" data-fac="${f.id}" ${state.gameOver ? 'disabled' : ''}>${f.name}${getRarityBadge(f)}</button>
          `).join('')}
        </div>
        <div class="hub-desc">${fac.desc}${state.factoryId === 'china_oem' && state.flags.includes('china_burned') ? ' <span class="fx-bad">(−4% качества после скандала с фурнитурой)</span>' : ''}</div>
        <button id="d-hire" class="act-btn" ${isRunLocked() || state.cash < acts.hire.cost ? 'disabled' : ''}>
          <span>${acts.hire.label} (<span class="fx-bad">${fmtShort(acts.hire.cost)}</span>)</span>
          <span class="muted">${acts.hire.desc}</span>
        </button>
        <button id="d-rest" class="act-btn" ${isRunLocked() || state.cash < acts.rest.cost || state.burnout < acts.rest.minBurnout || restCd > 0 ? 'disabled' : ''}>
          <span>${restCd > 0 ? `${acts.rest.label} (кулдаун ${restCd} дн.)` : `${acts.rest.label} (<span class="fx-bad">${fmtShort(acts.rest.cost)}</span>)`}</span>
          <span class="muted">${acts.rest.desc}</span>
        </button>
        <button id="d-audit" class="act-btn" ${isRunLocked() || state.cash < acts.audit.cost || auditCd > 0 ? 'disabled' : ''}>
          <span>${auditCd > 0 ? `${acts.audit.label} (кулдаун ${auditCd} дн.)` : `${acts.audit.label} (<span class="fx-bad">${fmtShort(acts.audit.cost)}</span>)`}</span>
          <span class="muted">${acts.audit.desc}</span>
        </button>
        <button id="d-b2b" class="act-btn" ${isRunLocked() || state.crafting || cd > 0 || b2bBlockedNow ? 'disabled' : ''}>
          <span>${b2bBlockedNow ? 'ihavefabrics: чёрный список' : cd > 0 ? `Контракт ihavefabrics (ждать ${cd} дн.)` : `${acts.b2b.label}${state.crafting ? ' · цех занят' : ''}`}</span>
          <span class="muted">${b2bBlockedNow ? acts.b2b.blockedNote : `+<span class="fx-good">${b2bShort}</span>, <span class="fx-bad">+${acts.b2b.burnout}% Усталость</span>, кулдаун ${acts.b2b.cooldownDays} дней`}</span>
        </button>
      `;

      body.querySelectorAll('[data-fac]').forEach((b) => {
        b.addEventListener('click', () => {
          if (isRunLocked()) return;
          const prevFac = state.factoryId;
          if (prevFac !== b.dataset.fac) {
            const st = ensureStory(state);
            st.factorySwitches = (st.factorySwitches || 0) + 1;
            st.lastFactoryFrom = prevFac;
            addSemanticBeat(1);
          }
          state.factoryId = b.dataset.fac;
          state.draftQty = Math.min(state.draftQty, getFactory().maxBatch);
          addNews('Цех', `Подрядчик для следующих дропов: ${getFactory().name}.`);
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
      bindTeamAct('#d-rest', 'rest');
      bindTeamAct('#d-audit', 'audit');
      bindTeamAct('#d-b2b', 'b2b');
    }

    if (state.activeDrawer === 'logistics') {
      $('#drawer-title').textContent = 'Доставка и каналы';
      const acts = CFG.actions;
      const logis = getLogistics();
      body.innerHTML = `
        <div class="hub-desc"><strong>Канал доставки:</strong></div>
        <div class="pill-list">
          ${getUnlockedList('logistics', DATA.logisticsChannels).map((c) => `
            <button class="opt-pill ${c.id === state.logisticsId ? 'active' : ''}" data-log="${c.id}" ${state.gameOver ? 'disabled' : ''}>${c.name}${getRarityBadge(c)}</button>
          `).join('')}
        </div>
        <div class="hub-desc">${logis.desc} (${logis.costPerOrder} ₽/шт.)</div>
        <button id="d-moped" class="act-btn" ${isRunLocked() || state.cash < acts.moped.cost ? 'disabled' : ''}>
          <span>${acts.moped.label} (<span class="fx-bad">${fmtShort(acts.moped.cost)}</span>)</span>
          <span class="muted">${acts.moped.desc}</span>
        </button>
        <button id="d-turbo" class="act-btn" ${isRunLocked() || state.deliveryQueue === 0 || state.cash < acts.turbo.cost ? 'disabled' : ''}>
          <span>${acts.turbo.label} (<span class="fx-bad">${fmtShort(acts.turbo.cost)}</span>)</span>
          <span class="muted">${acts.turbo.desc}</span>
        </button>
      `;

      body.querySelectorAll('[data-log]').forEach((b) => {
        b.addEventListener('click', () => {
          if (isRunLocked()) return;
          const prevLog = state.logisticsId;
          if (prevLog !== b.dataset.log) {
            const st = ensureStory(state);
            st.logisticsSwitches = (st.logisticsSwitches || 0) + 1;
            st.lastLogisticsFrom = prevLog;
            addSemanticBeat(1);
          }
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
      if (!state._previewStrategyId || !DATA.brandStrategies.some((s) => s.id === state._previewStrategyId)) {
        state._previewStrategyId = strat.id;
      }
      const previewStrat = DATA.brandStrategies.find((s) => s.id === state._previewStrategyId) || strat;
      const isCurrentPreview = previewStrat.id === strat.id;
      const dna = state.brand?.dna || { underground: 50, craft: 50, avantgarde: 50, media: 50 };
      const sw = CFG.strategySwitch;
      const stratCd = Math.max(0, (state.strategyCooldownUntilDay || 0) - state.day);
      const canConfirmSwitch = !isCurrentPreview && !state.gameOver && state.cash >= sw.cost && stratCd <= 0;
      const dnaLabels = DNA_AXES.map((k) => ({ k, label: (DATA.dnaLabels && DATA.dnaLabels[k]) || k }));
      const stratBadges = [];
      if (previewStrat.priceTolBonus) stratBadges.push(`<span class="strat-chip ${previewStrat.priceTolBonus > 0 ? 'good' : 'bad'}">Цена ${previewStrat.priceTolBonus > 0 ? '+' : ''}${Math.round(previewStrat.priceTolBonus * 100)}%</span>`);
      if (previewStrat.demandMult && previewStrat.demandMult !== 1) stratBadges.push(`<span class="strat-chip ${previewStrat.demandMult > 1 ? 'good' : 'bad'}">Спрос ${previewStrat.demandMult > 1 ? '+' : ''}${Math.round((previewStrat.demandMult - 1) * 100)}%</span>`);
      if (previewStrat.burnoutMult && previewStrat.burnoutMult !== 1) stratBadges.push(`<span class="strat-chip ${previewStrat.burnoutMult < 1 ? 'good' : 'bad'}">Усталость ${previewStrat.burnoutMult > 1 ? '+' : ''}${Math.round((previewStrat.burnoutMult - 1) * 100)}%</span>`);
      if (previewStrat.hypeBonus) stratBadges.push(`<span class="strat-chip ${previewStrat.hypeBonus > 0 ? 'good' : 'bad'}">Хайп ${previewStrat.hypeBonus > 0 ? '+' : ''}${previewStrat.hypeBonus}%/дроп</span>`);
      if (previewStrat.qualityBonus) stratBadges.push(`<span class="strat-chip ${previewStrat.qualityBonus > 0 ? 'good' : 'bad'}">Качество ${previewStrat.qualityBonus > 0 ? '+' : ''}${previewStrat.qualityBonus}%</span>`);
      if (previewStrat.loyaltyBonus) stratBadges.push(`<span class="strat-chip ${previewStrat.loyaltyBonus > 0 ? 'good' : 'bad'}">Комьюнити ${previewStrat.loyaltyBonus > 0 ? '+' : ''}${previewStrat.loyaltyBonus}%</span>`);
      body.innerHTML = `
        <div class="hub-desc"><strong>Позиционирование бренда:</strong> <span class="muted">нажмите на курс, чтобы сравнить — смена подтверждается отдельно</span></div>
        <div class="pill-list">
          ${DATA.brandStrategies.map((s) => `
            <button class="opt-pill ${s.id === previewStrat.id ? 'active' : ''} ${s.id === strat.id ? 'is-current' : ''}" data-strat-preview="${s.id}">${s.name}${s.id === strat.id ? ' · сейчас' : ''}</button>
          `).join('')}
        </div>
        <div class="strat-preview-card ${isCurrentPreview ? 'is-current' : 'is-pending'}">
          <div class="hub-meta">
            <span>${previewStrat.name}</span>
            <span class="${isCurrentPreview ? 'fx-good' : 'fx-branch'}">${isCurrentPreview ? 'Текущий курс' : 'Предпросмотр'}</span>
          </div>
          <div class="hub-desc">${previewStrat.desc}</div>
          ${stratBadges.length ? `<div class="strat-chips">${stratBadges.join('')}</div>` : ''}
          ${isCurrentPreview
            ? `<div class="hub-desc muted" style="font-size:11px;">Этот курс уже активен. Выберите другой вариант выше, чтобы изучить условия смены.</div>`
            : `
              <div class="strat-cost-row">
                <span class="fx-bad">${fmtMoney(-sw.cost)}</span>
                <span class="fx-bad">−${sw.loyaltyHit}% Комьюнити</span>
                <span class="fx-bad">−${sw.hypeHit}% Хайп</span>
                <span class="muted">кулдаун ${sw.cooldownDays} дн.</span>
              </div>
              <button id="d-strat-confirm" class="btn-mini strat-confirm-btn" ${canConfirmSwitch ? '' : 'disabled'}>${stratCd > 0 ? `Кулдаун ${stratCd} дн.` : state.cash < sw.cost ? 'Недостаточно бюджета' : `Переключить на «${previewStrat.name}»`}</button>
            `}
        </div>
        <div class="dna-card">
          <div class="hub-meta"><span>ДНК бренда</span><span>${state.profile?.nickname || 'ANON'}${state.profile?.surname ? ` ${state.profile.surname}` : ''}</span></div>
          ${dnaLabels.map((d) => `
            <div class="dna-row">
              <span class="muted">${d.label}</span>
              <div class="dna-track"><div class="dna-fill" style="width:${dna[d.k]}%"></div></div>
              <strong>${dna[d.k]}%</strong>
            </div>
          `).join('')}
        </div>
        <button id="d-hunt" class="act-btn" ${isRunLocked() || state.cash < acts.hunt.cost || state.day < ((state.actionCooldowns && state.actionCooldowns.hunt) || 0) ? 'disabled' : ''}>
          <span>${acts.hunt.label} (<span class="fx-bad">${fmtShort(acts.hunt.cost)}</span>)${state.day < ((state.actionCooldowns && state.actionCooldowns.hunt) || 0) ? ` · кулдаун ${((state.actionCooldowns && state.actionCooldowns.hunt) || 0) - state.day} дн.` : ''}</span>
          <span class="muted">${acts.hunt.desc}</span>
        </button>
        <button id="d-shield" class="act-btn" ${isRunLocked() || state.botShield || state.cash < acts.shield.cost ? 'disabled' : ''}>
          <span>${state.botShield ? 'Анти-бот защита активна' : `${acts.shield.label} (<span class="fx-bad">${fmtShort(acts.shield.cost)}</span>)`}</span>
          <span class="muted">${acts.shield.desc}</span>
        </button>
        <button id="d-collab" class="act-btn" ${isRunLocked() || state.cash < acts.collab.cost || state.day < ((state.actionCooldowns && state.actionCooldowns.collab) || 0) ? 'disabled' : ''}>
          <span>${acts.collab.label} (<span class="fx-bad">${fmtShort(acts.collab.cost)}</span>)${state.day < ((state.actionCooldowns && state.actionCooldowns.collab) || 0) ? ` · кулдаун ${((state.actionCooldowns && state.actionCooldowns.collab) || 0) - state.day} дн.` : ''}</span>
          <span class="muted">${acts.collab.desc}</span>
        </button>
      `;

      body.querySelectorAll('[data-strat-preview]').forEach((b) => {
        b.addEventListener('click', () => {
          state._previewStrategyId = b.dataset.stratPreview;
          renderDrawer();
        });
      });

      const confirmStratBtn = $('#d-strat-confirm');
      if (confirmStratBtn) {
        confirmStratBtn.addEventListener('click', () => {
          if (isRunLocked()) return;
          const newId = state._previewStrategyId;
          if (!newId) return;
          if (!state.brand) state.brand = { strategyId: newId, dna: { underground: 50, craft: 50, avantgarde: 50, media: 50 } };
          if (state.brand.strategyId === newId) return;
          if (state.cash < sw.cost || state.day < (state.strategyCooldownUntilDay || 0)) return;
          const prevStrat = state.brand.strategyId;
          state.cash -= sw.cost;
          state.strategyCooldownUntilDay = state.day + sw.cooldownDays;
          state.brand.strategyId = newId;
          const stStrat = ensureStory(state);
          stStrat.strategySwitches = (stStrat.strategySwitches || 0) + 1;
          stStrat.lastStrategyFrom = prevStrat;
          addSemanticBeat(2);
          state.loyalty = clamp(state.loyalty - sw.loyaltyHit);
          state.hype = clamp(state.hype - sw.hypeHit);
          const ns = getBrandStrategy(state);
          addNews('Бренд', `Ребрендинг: курс перестроен на «${ns.name}» (-${sw.loyaltyHit}% Комьюнити, кулдаун ${sw.cooldownDays} дн.).`);
          setBubble('Стратегия бренда', `Курс перестроен: ${ns.name}. Аудитория в шоке — комьюнити просело.`, '', false, '', { lockReadMs: 4500 });
          renderHUD();
          renderDrawer();
        });
      }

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

      const sortedAchievements = [...DATA.achievements].sort((a, b) => {
        const aOk = unlocked.includes(a.id) ? 0 : 1;
        const bOk = unlocked.includes(b.id) ? 0 : 1;
        return aOk - bOk;
      });

      body.innerHTML = `
        ${(state.won || state.gameOver) ? `<button id="d-open-passport" class="btn-primary full-w" style="margin-bottom:10px;">Открыть паспорт .solutions</button>` : ''}
        <div class="hub-card">
          <div class="hub-meta"><span>Статусы бренда</span><span>${visTags.length} активно</span></div>
          <div class="flags-strip" style="border-top:none; padding-top:2px;">
            ${visTags.length ? visTags.join('') : '<span class="muted">Статусы появятся по ходу решений в событиях.</span>'}
          </div>
        </div>
        ${sortedAchievements.map((a) => {
        const ok = unlocked.includes(a.id);
        return `
            <div class="hub-card ${ok ? 'urgent' : ''}">
              <div class="hub-meta">
                <span>${ok ? 'Получено' : 'Закрыто'}</span>
                <span>${colorizeDeltas(a.reward)}</span>
              </div>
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
    const prevScrollTop = body.scrollTop;
    $('#drawer-title').textContent = 'Сводка и угрозы';
    if (state.hubFilter === 'news') state.hubFilter = 'all';
    const filters = [
      { id: 'all', label: 'Все' },
      { id: 'threats', label: 'Угрозы' },
      { id: 'proposals', label: 'Предложения' },
      { id: 'story', label: 'Сюжет' },
      { id: 'help', label: 'Помощь' }
    ];

    const threats = getActiveThreats();
    let cardsHtml = '';

    // Компактный графический дашборд пульса бренда в стиле .solutions
    if (state.hubFilter === 'all') {
      const mList = [
        { label: 'Хайп', val: state.hype, color: 'var(--accent)' },
        { label: 'Качество', val: state.quality, color: 'var(--good)' },
        { label: 'Комьюнити', val: state.loyalty, color: '#8ab4f8' },
        { label: 'Усталость', val: state.burnout, color: state.burnout >= 70 ? 'var(--bad)' : state.burnout >= 45 ? '#e0a958' : 'var(--muted)' }
      ];
      const qCap = getLogisticsCapacity();
      const qRatio = Math.min(100, Math.round(((state.deliveryQueue || 0) / Math.max(1, qCap * 3)) * 100));
      cardsHtml += `
        <div class="mini-dash hub-dash">
          <div class="mini-dash-row">
            <span class="mini-dash-title">Пульс .solutions</span>
            <span class="mini-dash-val">${fmtShort(state.cash)} · Д${state.day}</span>
          </div>
          <div class="mini-dash-grid">
            ${mList.map((m) => `
              <div class="mini-metric">
                <div class="mini-metric-top"><span>${m.label}</span><strong>${m.val}%</strong></div>
                <div class="mini-bar"><span style="width:${clamp(m.val)}%; background:${m.color}"></span></div>
              </div>
            `).join('')}
          </div>
          <div class="mini-dash-meta">
            <span>Очередь: <strong>${state.deliveryQueue || 0}</strong> (${qRatio}% от порога)</span>
            <span>Угроз: <strong class="${threats.length ? 'fx-bad' : 'fx-good'}">${threats.length}</strong></span>
          </div>
        </div>
      `;
    }

    if (state.hubFilter === 'all' || state.hubFilter === 'threats') {
      if (threats.length === 0 && state.hubFilter === 'threats') {
        cardsHtml += `<div class="hub-card"><div class="hub-title">Угроз нет</div><div class="hub-desc">Все системы бренда работают стабильно.</div></div>`;
      } else {
        cardsHtml += threats.map((t) => `
          <div class="hub-card urgent">
            <div class="hub-meta"><span>Угроза</span><span>Требует реакции</span></div>
            <div class="hub-title">${t.title}</div>
            <div class="hub-desc">${colorizeDeltas(t.desc)}</div>
            <div class="hub-actions"><button class="btn-mini" data-threat="${t.id}" ${isRunLocked() || !t.canAfford ? 'disabled' : ''}>${t.btn}</button></div>
          </div>
        `).join('');
      }
    }

    const activeProposals = state.proposals.filter((p) => !p.locked && !(p.blockedByB2b && b2bBlocked(state)));
    if (state.hubFilter === 'all' || state.hubFilter === 'proposals') {
      if (activeProposals.length === 0 && state.hubFilter === 'proposals') {
        cardsHtml += `<div class="hub-card"><div class="hub-title">Пока нет предложений</div><div class="hub-desc">Предложения приходят по мере развития бренда: от дропов, бюджета, доставки и репутации.</div></div>`;
      } else if (activeProposals.length > 0) {
        cardsHtml += activeProposals.map((p) => {
          const cantAfford = (p.cash || 0) < 0 && state.cash < Math.abs(p.cash);
          const isDisabled = isRunLocked() || cantAfford;
          const okLabel = cantAfford ? 'Мало бюджета' : 'Принять';
          return `
          <div class="hub-card">
            <div class="hub-meta"><span>Предложение</span><span class="${(p.cash ?? 0) >= 0 ? 'fx-good' : 'fx-bad'}">${(p.cash ?? 0) >= 0 ? (p.cash ? `+${fmtShort(p.cash)}` : '—') : fmtShort(p.cash)}</span></div>
            <div class="hub-title">${p.title}</div>
            <div class="hub-desc">${colorizeDeltas(p.desc)}</div>
            ${p.cause ? `<div class="hub-desc muted" style="font-size:11px;">Откуда: ${p.cause}</div>` : ''}
            ${fxLabel(p, { skipCash: true }) ? `<div class="hub-desc">${fxLabel(p, { skipCash: true })}</div>` : ''}
            <div class="hub-actions">
              <button class="btn-mini" data-prop-ok="${p.id}" ${isDisabled ? 'disabled' : ''}>${okLabel}</button>
              <button class="opt-pill" data-prop-no="${p.id}" ${state.gameOver ? 'disabled' : ''}>Отклонить</button>
            </div>
          </div>
        `;
        }).join('');
      }
    }

    const stArch = ensureStory(state);
    const topFmt = Object.entries(stArch.formats || {}).sort((a, b) => b[1] - a[1])[0];
    const topFac = Object.entries(stArch.factories || {}).sort((a, b) => b[1] - a[1])[0];
    const topLog = Object.entries(stArch.logisticsDays || {}).sort((a, b) => b[1] - a[1])[0];
    const dnaObj = state.brand?.dna || { underground: 50, craft: 50, avantgarde: 50, media: 50 };
    const topDna = Object.entries(dnaObj).sort((a, b) => b[1] - a[1])[0];
    const fSet = new Set(state.flags || []);
    let archetype = 'Независимый конструктор';
    if (fSet.has('refused_bank') && fSet.has('museum_collab')) archetype = 'Хранитель чистого культа';
    else if (fSet.has('street_legend') && (fSet.has('somewhere_salon') || state.mopeds >= 3)) archetype = 'Ночная легенда улиц';
    else if (fSet.has('ar_showroom') || fSet.has('digital_3d_collab')) archetype = 'Цифровой авангардист';
    else if ((stArch.proposals.corpAccepted || 0) >= 2 && (state.b2bCount || 0) >= 1) archetype = 'Коммерческое дизайн-бюро';
    else if (fSet.has('collector_certs') || fSet.has('fabric_vault') || fSet.has('china_tech_fabric')) archetype = 'Дом чистого ремесла';
    else if (fSet.has('mainstream_icon') || fSet.has('fashion_week')) archetype = 'Медиа-магнат сцены';
    else if (topDna && topDna[0] === 'underground' && topDna[1] >= 58) archetype = 'Закрытый андеграунд';
    else if (topDna && topDna[0] === 'craft' && topDna[1] >= 58) archetype = 'Мастерская лекал';
    else if (topDna && topDna[0] === 'avantgarde' && topDna[1] >= 58) archetype = 'Арт-лаборатория';
    else if (topDna && topDna[0] === 'media' && topDna[1] >= 58) archetype = 'Вирусный медиа-бренд';

    if (state.hubFilter === 'story') {
      const stStory = stArch;
      const fmtName = topFmt ? ((DATA.dropFormats.find((x) => x.id === topFmt[0]) || {}).name || topFmt[0]) : '—';
      const facName = topFac ? ((DATA.factories.find((x) => x.id === topFac[0]) || {}).name || topFac[0]) : getFactory().name;
      const logName = topLog ? ((DATA.logisticsChannels.find((x) => x.id === topLog[0]) || {}).name || topLog[0]) : getLogistics().name;
      const dnaName = topDna ? ((DATA.dnaLabels && DATA.dnaLabels[topDna[0]]) || topDna[0]) : '—';
      const openThreads = [];
      if (fSet.has('refused_bank') && !fSet.has('museum_collab')) openThreads.push('Отказ ihavefabrics ждёт ответа сцены');
      if (fSet.has('took_bank_b2b')) openThreads.push('Контракт ihavefabrics влияет на комьюнити');
      if (fSet.has('invested')) openThreads.push('Венчурная доля давит на курс и расходы');
      if (fSet.has('china_ykk_paid') && !fSet.has('china_tech_fabric')) openThreads.push('Шэньчжэнь оценил стандарт YKK');
      if (stStory.factorySwitches >= 1) openThreads.push(`Смен цеха: ${stStory.factorySwitches}`);
      if (stStory.logisticsSwitches >= 1) openThreads.push(`Смен доставки: ${stStory.logisticsSwitches}`);
      const activeMods = getActiveDecisionModifiers(state);
      const charsState = ensureCharacters(state);
      const charDefs = (DATA && DATA.characters) || {};
      const metChars = Object.entries(charDefs)
        .map(([id, def]) => ({ id, def, st: charsState[id] }))
        .filter((x) => x.st && x.st.met)
        .sort((a, b) => (b.st.lastDay || 0) - (a.st.lastDay || 0));

      const seasonQ = resolveSeasonQuestion(state);
      cardsHtml += `
        <div class="season-question-card">
          <div class="season-question-kicker">Вопрос сезона</div>
          <div class="season-question-text">${seasonQ}</div>
        </div>
        <div class="hub-card">
          <div class="hub-meta"><span>Путь бренда</span><span>${dnaName}</span></div>
          <div class="hub-title">${archetype}</div>
          <div class="hub-desc">Формат: <strong>${fmtName}</strong> · Цех: <strong>${facName}</strong> · Доставка: <strong>${logName}</strong></div>
          ${openThreads.length ? `<div class="hub-desc muted" style="font-size:11px;">${openThreads.join(' · ')}</div>` : ''}
          <div class="hub-actions"><button type="button" class="btn-mini" id="hub-open-mirror">Зеркало сезона</button></div>
        </div>
      `;
      if (activeMods.length > 0) {
        cardsHtml += `
          <div class="hub-card">
            <div class="hub-meta"><span>Влияние решений</span><span>${activeMods.length}</span></div>
            <div class="hub-title">Активные последствия</div>
            ${activeMods.map((m) => `<div class="hub-desc" style="font-size:12px;">• <strong>${m.label}:</strong> <span class="${m.tone === 'good' ? 'fx-good' : 'fx-bad'}">${m.fx}</span></div>`).join('')}
          </div>
        `;
      }
      if (Array.isArray(stStory.pendingThreads) && stStory.pendingThreads.length > 0) {
        const cDefsThr = (DATA && DATA.characters) || {};
        cardsHtml += `
          <div class="hub-card">
            <div class="hub-meta"><span>Подвешенные нити</span><span>${stStory.pendingThreads.length}</span></div>
            <div class="hub-title">Незакрытые договорённости</div>
            ${stStory.pendingThreads.slice(0, 6).map((t) => {
              const who = (t.charId && cDefsThr[t.charId]?.name) || 'Контакт';
              return `<div class="hub-desc" style="font-size:12px;">• <strong>${who}:</strong> ${t.title}${t.summary ? `<div class="muted" style="font-size:11px;">${t.summary}</div>` : ''}</div>`;
            }).join('')}
          </div>
        `;
      }
      if (metChars.length > 0) {
        cardsHtml += metChars.map(({ id, def, st }) => {
          const bond = getCharacterBond(st, id);
          const trustSign = st.trust > 0 ? `+${st.trust}` : `${st.trust}`;
          const respectSign = (st.respect || 0) > 0 ? `+${st.respect || 0}` : `${st.respect || 0}`;
          const lastNote = st.lastSummary || (st.memory && st.memory[0]) || '';
          const revealedHtml = (st.revealed || []).slice(-2).map((r) => `<div class="hub-desc muted" style="font-size:11px;font-style:italic;">«${r}»</div>`).join('');
          const promiseMeta = ((st.promisesKept || 0) + (st.promisesBroken || 0)) > 0
            ? ` · Слово: ${st.promisesKept || 0}/${(st.promisesKept || 0) + (st.promisesBroken || 0)}`
            : '';
          const roleLine = getAdaptiveCharacterRole(id, st, def.shortRole || def.role);
          const SEM = window.SOLUTIONS_SEMANTICS;
          const perc = (SEM && typeof SEM.getCharacterPerceptionSummary === 'function')
            ? SEM.getCharacterPerceptionSummary(id, st, state)
            : null;
          const imageLine = perc && perc.imageOfYou
            ? `<div class="hub-desc" style="font-size:11px;opacity:0.9;">Видит тебя как: <em>${perc.imageOfYou}</em></div>`
            : '';
          const episodesHtml = (st.episodes && st.episodes.length > 0)
            ? st.episodes.slice(0, 2).map((ep) => `<div class="hub-desc muted" style="font-size:10.5px;">${ep.positive ? '•' : '◦'} ${ep.interpretation}</div>`).join('')
            : '';
          const contrHtml = perc && perc.contradiction
            ? `<div class="hub-desc fx-bad" style="font-size:10.5px;">Расхождение: ${perc.contradiction.label}</div>`
            : '';
          return `
            <div class="hub-card">
              <div class="hub-meta"><span>${roleLine}${promiseMeta}</span><span class="${bond.cls}">${bond.visibleLabel}</span></div>
              <div class="hub-title">${def.name}</div>
              ${imageLine}
              ${episodesHtml}
              ${contrHtml}
              <div class="hub-desc muted" style="font-size:10.5px;">Доверие ${trustSign} · Уважение ${respectSign} · Рычаги ${st.leverage || 0} · Трение ${st.friction || 0}</div>
              ${lastNote ? `<div class="hub-desc" style="font-size:11.5px;">${lastNote}</div>` : ''}
              ${revealedHtml}
            </div>
          `;
        }).join('');
      } else {
        cardsHtml += `<div class="hub-card"><div class="hub-title">Люди .solutions</div><div class="hub-desc">Персонажи появятся здесь после первых встреч и разговоров. Их доверие и память реально влияют на игру.</div></div>`;
      }
      if (Array.isArray(stStory.characterRipples) && stStory.characterRipples.length > 0) {
        cardsHtml += `
          <div class="hub-card">
            <div class="hub-meta"><span>Эхо решений</span><span>${stStory.characterRipples.length}</span></div>
            <div class="hub-title">Как мир отреагировал</div>
            ${stStory.characterRipples.slice(0, 5).map((r) => `<div class="hub-desc" style="font-size:11px;">• День ${String(r.day).padStart(2, '0')} · <strong>${r.from} → ${r.to}:</strong> ${r.note} <span class="${r.dTrust > 0 ? 'fx-good' : r.dTrust < 0 ? 'fx-bad' : 'muted'}">(${r.dTrust > 0 ? `+${r.dTrust}` : r.dTrust})</span></div>`).join('')}
          </div>
        `;
      }
      if (stStory.arcLog.length === 0) {
        cardsHtml += `<div class="hub-card"><div class="hub-title">История пока пуста</div><div class="hub-desc">Запускайте дропы, выбирайте цех и доставку, отвечайте на события — здесь соберётся ваша история.</div></div>`;
      } else {
        cardsHtml += stStory.arcLog.slice(0, 12).map((b) => `
          <div class="hub-card">
            <div class="hub-meta"><span>${b.tag || b.domain}</span><span>День ${String(b.day).padStart(2, '0')}</span></div>
            <div class="hub-title">${b.title}</div>
            ${b.choice ? `<div class="hub-desc">→ ${b.choice}</div>` : ''}
          </div>
        `).join('');
      }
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
        if (!p || p.locked) return;
        if (p.blockedByB2b && b2bBlocked(state)) {
          spawnFX('ЧЁРНЫЙ СПИСОК');
          return;
        }
        if ((p.cash || 0) < 0 && state.cash < Math.abs(p.cash)) {
          spawnFX('МАЛО БЮДЖЕТА');
          return;
        }
        applyStoryFx(p, p.setFlag, p.clearFlag);
        if (p.corpDeal && state.flags.includes('refused_bank')) {
          addNews('Реакция сцены', `После громкого отказа корпорациям .solutions принял сделку «${p.title}» — в чатах спорят о смене курса.`);
        }
        if (state.sys) state.sys.proposalsAccepted = (state.sys.proposalsAccepted || 0) + 1;
        const stProp = ensureStory(state);
        if (!stProp.proposals.accepted.includes(p.id)) stProp.proposals.accepted.push(p.id);
        if (p.corpDeal) stProp.proposals.corpAccepted = (stProp.proposals.corpAccepted || 0) + 1;
        if (p.artDeal) stProp.proposals.artAccepted = (stProp.proposals.artAccepted || 0) + 1;
        recordArcBeat('proposals', p.title, p.cause || 'Предложение этапа', 'Принято', 'Сделка');
        addSemanticBeat(2);
        state.proposals = state.proposals
          .filter((x) => x.id !== p.id)
          .map((x) => (p.group && x.group === p.group && !x.locked ? { ...x, locked: true, lockedBy: p.title } : x));
        addNews('СДЕЛКА', `Принято предложение: ${p.title}.`);
        spawnFX('СДЕЛКА ПРИНЯТА');
        playSfx('action');
        renderHUD();
        renderHubDrawer(body);
        saveState();
      });
    });

    body.querySelectorAll('[data-prop-no]').forEach((b) => {
      b.addEventListener('click', () => {
        if (state.gameOver) return;
        const pr = state.proposals.find((x) => x.id === b.dataset.propNo);
        if (!pr || pr.locked) return;
        const stPropNo = ensureStory(state);
        if (!stPropNo.proposals.declined.includes(pr.id)) stPropNo.proposals.declined.push(pr.id);
        recordArcBeat('proposals', pr.title, pr.cause || 'Предложение этапа', 'Отклонено', 'Отказ');
        addSemanticBeat(1);
        state.proposals = state.proposals.filter((x) => x.id !== pr.id);
        playSfx('reject');
        renderHUD();
        renderHubDrawer(body);
        saveState();
      });
    });

    const mirrorBtn = body.querySelector('#hub-open-mirror');
    if (mirrorBtn) {
      mirrorBtn.addEventListener('click', () => {
        playSfx('action');
        openSeasonMirrorModal({ openPassportAfter: true });
      });
    }

    mountDrawerHero('hub');
    body.scrollTop = prevScrollTop;
  }

  // Семантический дирижёр событий: НОЛЬ рандома, НОЛЬ статического конвейера.
  // Каждое допустимое событие оценивается по прямой причинности, актуальности
  // состояния, соответствию ДНК бренда и ротации доменов.
  function inferEventDomain(ev) {
    if (ev.domain) return ev.domain;
    const id = String(ev.id || '');
    if (ev.repeatable && (ev.priority || 0) >= 88) return 'crisis';
    if (/bank|garage|underground_clash|retail|forbes|proposal/.test(id)) return 'proposals';
    if (/china|spb|factory|burnout|studio|atelier/.test(id)) return 'studio';
    if (/queue|moped|cdek|somewhere|turbo/.test(id)) return 'delivery';
    if (/cash|investor|budget|margin|wealth/.test(id)) return 'budget';
    if (/press|zine|fashion_week/.test(id)) return 'media';
    if (/manifesto|rebrand|dna/.test(id)) return 'strategy';
    if (/leak|copycat|resell|drop|preorder|hunt|bomber|parka|knit|unsold|cult/.test(id)) return 'drops';
    return 'community';
  }

  function resolveEventCause(ev, s = state) {
    if (!ev) return '';
    if (s && s._activeEventCause && s.activeEvent && s.activeEvent.id === ev.id) {
      return String(s._activeEventCause);
    }
    let src = ev.cause;
    if (!src && ev.id && DATA && Array.isArray(DATA.semanticEvents)) {
      const liveDef = DATA.semanticEvents.find((e) => e.id === ev.id);
      if (liveDef) src = liveDef.cause;
    }
    if (!src) return '';
    try {
      return typeof src === 'function' ? src(s) : String(src);
    } catch (_) {
      return '';
    }
  }

  function scoreEvent(ev, s = state) {
    const st = ensureStory(s);
    const domain = inferEventDomain(ev);
    let score = ev.priority || 50;

    // 1. Кризисы всегда в приоритете, когда реально горит
    if (ev.repeatable && (ev.priority || 0) >= 88) return score + 100;

    // 2. Прямые причинно-следственные эхо решений/действий получают сильный вес
    if (ev.causal) score += 9;

    // 3. Соответствие текущему ДНК бренда (семантическая резонансность)
    const dna = s.brand?.dna || { underground: 50, craft: 50, avantgarde: 50, media: 50 };
    if (domain === 'media' && dna.media >= 58) score += Math.round((dna.media - 50) * 0.25);
    if (domain === 'studio' && dna.craft >= 58) score += Math.round((dna.craft - 50) * 0.22);
    if (domain === 'delivery' && (s.deliveryQueue >= 20 || s.mopeds >= 3 || s.logisticsId === 'somewhere')) score += 6;
    if (domain === 'budget' && (s.cash < 500000 || s.cash >= 2200000)) score += 6;
    if (domain === 'drops' && s.dropsCount >= 1) score += 4;
    if (domain === 'strategy' && (st.strategySwitches || 0) >= 1) score += 7;

    // 4. Ротация доменов внутри забега + межпрохожденческая новизна (без рандома)
    const recent = st.domainHistory || [];
    if (st.lastDomain && st.lastDomain === domain) score -= 14;
    else if (recent.slice(-2).includes(domain)) score -= 7;
    else score += 4;
    if (!ev.repeatable) {
      score += semanticNoveltyDelta('events', ev.id, 10, 18);
    }
    score += Math.round(semanticNoveltyDelta('domains', domain, 4, 6) * 0.6);

    return score;
  }

  function semanticGates() {
    const seen = new Set(state.seenEvents || []);
    const lastById = state.lastEventById || {};
    const candidates = [];
    for (const ev of DATA.semanticEvents) {
      if (!ev.repeatable && seen.has(ev.id)) continue;
      if (ev.repeatable) {
        const lastAt = lastById[ev.id];
        const cd = ev.cooldownDays || 6;
        if (typeof lastAt === 'number' && (state.day - lastAt) < cd) continue;
      }
      let ok = true;
      try { ok = ev.condition(state); } catch (e) { ok = false; }
      if (ok) candidates.push({ ev, score: scoreEvent(ev, state) });
    }
    if (!candidates.length) return [];
    // Чисто детерминированный семантический порядок: кризисы -> новизна+резонанс -> давно не виденные
    candidates.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      const lrA = semanticLastRun('events', a.ev.id);
      const lrB = semanticLastRun('events', b.ev.id);
      if (lrA !== lrB) return lrA - lrB;
      return semanticSeenCount('events', a.ev.id) - semanticSeenCount('events', b.ev.id);
    });
    return candidates.map((c) => c.ev);
  }

  function finalizeGameOver({ catastrophic, won, deathCause, autoOpenPassport = false }) {
    const lim = CFG.limits;
    state.gameOver = true;
    state.seasonEnded = !catastrophic;
    state.deathCause = deathCause || (catastrophic
      ? (state.cash < lim.bankruptCash ? 'bankrupt' : state.loyalty <= lim.minLoyalty ? 'exile' : 'burnout')
      : 'season_end');

    if (state.proposals.length) {
      const expiredCount = state.proposals.length;
      state.expiredProposals = (state.expiredProposals || 0) + expiredCount;
      state.proposals = [];
      addNews(catastrophic ? 'Аннулировано' : 'Архив офферов', catastrophic ? `Бренд закрыт: ${expiredCount} открытых предложений аннулированы.` : `Срок сезона истёк: ${expiredCount} открытых предложений ушли в архив без ответа.`);
    }
    setSpeed(0);
    closeDrawer();
    playSfx(catastrophic ? 'gameOver' : 'achievement');
    const reason = catastrophic
      ? state.deathCause === 'bankrupt'
        ? `Кассовый разрыв: долги превысили ${fmtShort(lim.bankruptCash)}.`
        : state.deathCause === 'exile'
          ? `Комьюнити отвернулось от бренда (Комьюнити <= ${lim.minLoyalty}%).`
          : `Выгорание достигло предела (${state.burnout}%) — студия встала.`
      : won
        ? 'Сезон завершён: все этапы пройдены.'
        : 'Сезон завершён: бренд уходит в архив.';
    addNews(catastrophic ? 'Крах' : 'Сезон', reason);
    setBubble(catastrophic ? 'Бренд закрыт' : 'Сезон закрыт', `${reason} Откройте паспорт или начните новый цикл.`, `<button class="btn-mini" id="bubble-gameover-pp">Открыть паспорт</button>`, true);
    const goBtn = $('#bubble-gameover-pp');
    if (goBtn) goBtn.addEventListener('click', () => openSeasonMirrorModal({ openPassportAfter: true }));
    if (autoOpenPassport && !state.passportShown) {
      state.passportShown = true;
      setTimeout(() => openSeasonMirrorModal({ openPassportAfter: true }), 650);
    }
  }

  function tick() {
    if (state.speed === 0 || isRunLocked() || state.activeEvent || state.activeDialogue) return;
    const preTargetDays = state.profile?.targetDays || CFG.deadlines.defaultDays;
    const preEffectiveLimit = preTargetDays + (state.overtimeDays || 0);
    if (state.day < preEffectiveLimit) {
      state.day += 1;
    }

    const dailyCost = calcDailyCost(state);
    state.cash -= dailyCost;

    // Ежедневная семантическая телеметрия состояния (бюджет, доставка, витрина)
    const stTick = ensureStory(state);
    if (state.cash > (stTick.cashPeak ?? -Infinity)) stTick.cashPeak = state.cash;
    if (state.cash < (stTick.cashMin ?? Infinity)) stTick.cashMin = state.cash;
    if (state.cash < 500000) stTick.lowCashDays = (stTick.lowCashDays || 0) + 1;
    stTick.logisticsDays[state.logisticsId] = (stTick.logisticsDays[state.logisticsId] || 0) + 1;
    if (activeDrops().length >= 2) stTick.drops.doubleDropDays = (stTick.drops.doubleDropDays || 0) + 1;

    const dropsNow = activeDrops();
    const craftingBusy = !!(state.crafting && state.craftTarget);
    const dropsFull = dropsNow.length >= CFG.limits.maxActiveDrops;

    const dropEndedThisTick = { value: false };
    tryDequeueCraft(dropsFull);

    let craftingNow = !!(state.crafting && state.craftTarget);

    // Отдых: выгорание спадает по накопленным тикам тишины студии (без day % N)
    if (!craftingNow && dropsNow.length === 0) {
      stTick.restIdleTicks = (stTick.restIdleTicks || 0) + 1;
      if (stTick.restIdleTicks >= 2) {
        stTick.restIdleTicks = 0;
        state.burnout = clamp(state.burnout - 2);
      }
    } else {
      stTick.restIdleTicks = 0;
    }

    let dropEndedFlag = false;

    // Структурная механика: операционный стресс студии при параллельном пошиве, продажах и очереди
    const diffStrainCfg = getDifficulty(state);
    let strainDelta = 0;
    if (craftingNow && dropsNow.length > 0) strainDelta += (diffStrainCfg.strainPerTick || 0.5);
    if (state.deliveryQueue >= Math.round((diffStrainCfg.overloadThreshold || 50) * 0.72)) strainDelta += (diffStrainCfg.strainPerTick || 0.5);
    if (state.cash < 280000) strainDelta += 0.4;
    if ((state.flags || []).includes('ops_focus_discipline')) strainDelta *= 0.65;
    if (strainDelta > 0) {
      stTick.strainAccum = (stTick.strainAccum || 0) + strainDelta;
      if (stTick.strainAccum >= 1) {
        const bAdd = Math.floor(stTick.strainAccum);
        stTick.strainAccum -= bAdd;
        addBurnout(bAdd);
      }
    }

    // Охлаждение перегрева рынка (быстрее, если нет активных дропов)
    if ((state.saturation || 0) > 0) {
      const coolBase = diffStrainCfg.saturationDecay || 3;
      const coolAmt = dropsNow.length === 0 ? coolBase * 2 : (dropsNow.length === 1 ? Math.max(1, coolBase - 1) : 0);
      if (coolAmt > 0) state.saturation = clamp((state.saturation || 0) - coolAmt);
    }

    // Тихое падение лояльности при очереди, близкой к лимиту
    const nearLimit = Math.round((diffStrainCfg.overloadThreshold || 50) * 0.82);
    if (state.deliveryQueue >= nearLimit && state.deliveryQueue <= (diffStrainCfg.overloadThreshold || 50)) {
      stTick.nearQueueTicks = (stTick.nearQueueTicks || 0) + 1;
      if (stTick.nearQueueTicks >= 3) {
        stTick.nearQueueTicks = 0;
        state.loyalty = clamp(state.loyalty - 1);
      }
    } else {
      stTick.nearQueueTicks = 0;
    }

    // Производство идёт параллельно с продажами, но только если есть место на витрине
    if (craftingNow) {
      const fac = getFactoryById(state.craftTarget.factoryId || state.factoryId);
      const diffCfg = getDifficulty(state);
      const burnoutLimit = diffCfg.burnoutSlowThreshold || CFG.threats.burnout;
      const burnoutMult = state.burnout >= burnoutLimit ? 0.5 : 1;
      const rushSpeedMult = (state.flags || []).includes('rush_discipline') ? 1.18 : 1;
      const cr = CFG.craft;
      const qtyFactor = cr.qtyBase / (cr.qtyConst + state.craftTarget.total * cr.qtyRate);
      state.craftProgress += (cr.base + state.designers * cr.perDesigner) * fac.speed * burnoutMult * rushSpeedMult * qtyFactor;
      // Кидальщик «Серый лофт»: исчезает с предоплатой после старта партии
      if (fac.scammer && state.craftProgress >= 55 && !state.flags.includes('scam_vanished')) {
        const lostBatch = state.craftTarget.name || 'партия';
        state.flags.push('scam_vanished');
        if (stTick.unlocks && Array.isArray(stTick.unlocks.factories)) {
          stTick.unlocks.factories = stTick.unlocks.factories.filter((id) => id !== fac.id);
        }
        state.crafting = false;
        state.craftProgress = 0;
        state.craftTarget = null;
        state.factoryId = 'ru_outsource';
        state.cash -= 85000;
        state.quality = clamp(state.quality - 6);
        addNews('КИДОК', `«${fac.name}» перестал выходить на связь и унёс предоплату за «${lostBatch}» (−85k ₽, −6% Качество). Вы переведены на «Аутсорс РФ».`);
        setBubble('Серый лофт', `Подрядчик исчез вместе с предоплатой за ${lostBatch}. Заказ сброшен, цех возвращён на «Аутсорс РФ» — дальше выбирай из проверенных.`, '', true);
        playSfx('fail');
        if (state.activeDrawer === 'team' || state.activeDrawer === 'drops') renderDrawer();
      } else if (state.craftProgress >= 100) {
        if (dropsFull) {
          state.craftProgress = 99.9;
          stTick.showcaseFullNotices = (stTick.showcaseFullNotices || 0) + 1;
          if (stTick.showcaseFullNotices === 1 || stTick.showcaseFullNotices >= 4) {
            stTick.showcaseFullNotices = 1;
            addNews('Цех', `Витрина заполнена (${CFG.limits.maxActiveDrops}/${CFG.limits.maxActiveDrops}) — ${state.craftTarget.name} ждёт места.`);
          }
        } else {
          stTick.showcaseFullNotices = 0;
          launchDropFromCraft();
        }
      }
    }

    // Если цех освободился и на витрине есть место — запускаем следующий дроп из очереди
    tryDequeueCraft(activeDrops().length >= CFG.limits.maxActiveDrops);
    craftingNow = !!(state.crafting && state.craftTarget);

    // Продажи по каждому активному дропу (до 2 одновременно)
    const botTargetDrop = (state.botTargetId && dropsNow.find((d) => d.uid === state.botTargetId)) || primaryDrop();
    for (const drop of dropsNow) {
      drop.daysActive += 1;
      const m = computeDailyDemand(state, drop);
      const demand = Math.max(CFG.economy.minDailyDemand, Math.round(m.perDay));
      const sold = Math.min(drop.left, demand);
      const remPerUnit = drop.remainingUnitCost || 0;
      if (sold > 0) {
        const netRev = sold * (drop.price - remPerUnit);
        drop.left -= sold;
        state.cash += netRev;
        state.deliveryQueue += sold;
        state.dropsSold = (state.dropsSold || 0) + sold;
        spawnFX(`${netRev >= 0 ? '+' : ''}${fmtShort(netRev)}`, '', { soft: true });
        if (window.MASCOT_API && window.MASCOT_API.react) window.MASCOT_API.react('sale');
        // Структурная механика сложности: возвраты при низком качестве партии
        const qFloor = getDifficulty(state).qualityFloorForReturns || 0;
        const dropQ = typeof drop.effQuality === 'number' ? drop.effQuality : state.quality;
        if (qFloor > 0 && dropQ < qFloor) {
          stTick.qualityReturnTicks = (stTick.qualityReturnTicks || 0) + 1;
          if (stTick.qualityReturnTicks >= 3) {
            stTick.qualityReturnTicks = 0;
            const refund = Math.round(drop.price * Math.max(1, Math.floor(sold * 0.3)));
            state.cash -= refund;
            const lLoss = Math.abs(applyScaledStat('loyalty', -3));
            addNews('ВОЗВРАТ БРАКА', `Качество «${drop.name}» (${dropQ}%) ниже планки (${qFloor}%) — возвраты −${fmtShort(refund)}, −${lLoss}% Комьюнити.`);
          }
        } else {
          stTick.qualityReturnTicks = 0;
        }
      }

      // Боты бьют по зафиксированной цели (только если в дропе реально остался товар)
      if (state.botAttackTicks > 0 && drop === botTargetDrop) {
        if (drop.left <= 0) {
          state.botAttackTicks = 0;
          state.botTargetId = null;
        } else {
          state.botAttackTicks -= 1;
          if (state.botAttackTicks === 0) {
            const hasBrokerInfo = (state.flags || []).includes('broker_informant');
            const snipeCap = hasBrokerInfo ? Math.max(2, Math.round(CFG.bots.snipeMax * 0.55)) : CFG.bots.snipeMax;
            const sniped = Math.min(drop.left, snipeCap);
            if (sniped > 0) {
              drop.left -= sniped;
              state.cash += sniped * (drop.price - remPerUnit);
              state.deliveryQueue += sniped;
              state.dropsSold = (state.dropsSold || 0) + sniped;
              state.botTargetId = null;
              state.loyalty = clamp(state.loyalty + CFG.bots.loyaltyPenalty);
              state.hype = clamp(state.hype + CFG.bots.hypePenalty);
              addNews('Инцидент', `Боты скупили ${sniped} шт. дропа ${drop.name}${hasBrokerInfo ? ' (потери снижены благодаря наводке Slackjaw)' : ''}. Комьюнити в ярости (${CFG.bots.loyaltyPenalty}%).`);
              setBubble('Тревога', 'Боты-реселлеры скупили часть дропа. Комьюнити упало.', '', true);
            } else {
              state.botTargetId = null;
            }
          }
        }
      }

      if (drop.left <= 0) {
        const soldOutHype = Math.max(CFG.economy.soldOutHypeBase, Math.min(10, Math.round(drop.total / CFG.economy.soldOutHypeDiv)));
        const actualHypeGain = applyScaledStat('hype', soldOutHype);
        state.dropsCompleted = (state.dropsCompleted || 0) + 1;
        ensureStory(state).drops.soldOuts = (ensureStory(state).drops.soldOuts || 0) + 1;
        addSemanticBeat(2);
        const hypeNote = actualHypeGain > 0 ? `+${actualHypeGain}% Хайп` : 'Хайп на максимуме 100%';
        addNews('Sold Out', `Полный солдаут ${drop.name} (${hypeNote}, дропов завершено: ${state.dropsCompleted})!`);
        setBubble('Sold Out', `Полный солдаут ${drop.name}! ${actualHypeGain > 0 ? `Хайп вырос на +${actualHypeGain}%.` : 'Хайп уже на максимуме — репутация закреплена.'}`, '', false, '', { lockReadMs: 4200 });
        playSfx('soldOut');
        if (state.dropsCompleted === 1 || state.dropsCompleted % 5 === 0) {
          playArenaLottie('drop', 2800, 'drop');
        }
        if (window.MASCOT_API && window.MASCOT_API.react) window.MASCOT_API.react('dropLaunch');
        dropEndedFlag = true;
      } else if (drop.daysActive >= CFG.limits.maxDropDays) {
        const unsold = drop.left;
        const stUns = ensureStory(state);
        stUns.drops.unsoldDrops = (stUns.drops.unsoldDrops || 0) + 1;
        stUns.drops.unsoldUnits = (stUns.drops.unsoldUnits || 0) + unsold;
        addSemanticBeat(2);
        const unsoldRatio = drop.total > 0 ? unsold / drop.total : 0.5;
        const hLoss = Math.abs(applyScaledStat('hype', -Math.max(3, Math.round(unsoldRatio * 9))));
        const lLoss = Math.abs(applyScaledStat('loyalty', -Math.max(2, Math.round(unsoldRatio * 7))));
        addNews('Неликвид', `Дроп ${drop.name} закрыт по сроку: ${unsold} шт. списано в архив (−${hLoss}% Хайп, −${lLoss}% Комьюнити).`);
        setBubble('Неликвид', `Срок дропа ${drop.name} вышел. ${unsold} шт. остались нераспроданными.`, '', true);
        playSfx('fail');
        if (window.MASCOT_API && window.MASCOT_API.react) window.MASCOT_API.react('unsold');
        dropEndedFlag = true;
      }
    }
    dropEndedThisTick.value = dropEndedFlag;

    // Чистим завершённые дропы; сбрасываем ботов только если не осталось их цели
    if (dropEndedThisTick.value) {
      const prevVictimUid = state.botTargetId || (primaryDrop() && primaryDrop().uid);
      state.activeDrops = (state.activeDrops || []).filter((d) => d.left > 0 && d.daysActive < CFG.limits.maxDropDays);
      const stillAlive = state.activeDrops.some((d) => d.uid === prevVictimUid);
      if (!state.activeDrops.length || !stillAlive) {
        state.botAttackTicks = 0;
        state.botTargetId = null;
      }
      if (state.activeDrawer === 'drops') renderDrawer();
    }

    // Атака ботов: цель — самый ликвидный живой дроп
    const botVictim = primaryDrop();
    const botCdMod = ((state.flags || []).includes('broker_informant') ? 4 : 0)
      + ((state.flags || []).includes('leaked_chat') ? -2 : 0)
      + ((state.flags || []).includes('slackjaw_insider') ? 3 : 0)
      + ((state.flags || []).includes('private_kitchen') ? 2 : 0)
      + ((state.flags || []).includes('slackjaw_enemy') ? -3 : 0)
      + ((state.flags || []).includes('slackjaw_syndicate') ? -4 : 0)
      + computeLiveWorldEffects(state).botCdMod;
    const botCdDays = Math.max(3, CFG.bots.cooldownDays + botCdMod);
    if (
      botVictim &&
      state.botAttackTicks === 0 &&
      !state.botShield &&
      !['hunt', 'midnight_drop', 'private_list'].includes(botVictim.format && botVictim.format.id) &&
      state.hype >= (getDifficulty(state).botMinHype || CFG.bots.minHype) &&
      botVictim.left > CFG.bots.minLeft &&
      botVictim.daysActive >= 1 &&
      (state.day - (state.lastBotAttackDay || 0)) >= botCdDays
    ) {
      state.botAttackTicks = getDifficulty(state).botAttackTicks || CFG.bots.attackTicks;
      state.botTargetId = botVictim.uid;
      state.lastBotAttackDay = state.day;
      if (CFG.pacing?.botAttackAutoSlow && state.speed > 1) {
        setSpeed(1);
      }
      playSfx('botAttack');
      if (window.MASCOT_API && window.MASCOT_API.react) window.MASCOT_API.react('botAttack');
      addNews('Угроза', `Высокий хайп без защиты привлёк ботов-реселлеров — цель: ${botVictim.name}!`);
      setBubble(
        'Атака ботов',
        `Боты скупают ${botVictim.name}! Заблокируй их за ${state.botAttackTicks} тика.`,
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

    if (state.deliveryQueue > 0) {
      const logis = getLogistics();
      const cap = getLogisticsCapacity(state);
      const delivered = Math.min(state.deliveryQueue, cap);
      state.deliveryQueue -= delivered;
      state.cash -= delivered * logis.costPerOrder;
      if (logis.id === 'moped' && state.sys) state.sys.mopedDelivered += delivered;
      if (delivered > 0) {
        stTick.logisticsDeliveryTicks = (stTick.logisticsDeliveryTicks || 0) + 1;
        if (stTick.logisticsDeliveryTicks >= 5) {
          stTick.logisticsDeliveryTicks = 0;
          if (logis.hypeBonus > 0) applyScaledStat('hype', Math.ceil(logis.hypeBonus / 2));
          if (logis.loyaltyBonus > 0) applyScaledStat('loyalty', logis.loyaltyBonus);
        }
      }
      if (logis.crowdThreshold && state.deliveryQueue > logis.crowdThreshold) {
        state.loyalty = clamp(state.loyalty - 1);
      }
    }

    const lim = CFG.limits;
    const diffLim = getDifficulty(state);
    const overloadLimit = diffLim.overloadThreshold || lim.overloadQueue;
    const overloadGrace = diffLim.overloadGraceDays || lim.overloadGraceDays;
    if (state.deliveryQueue > overloadLimit) {
      state.overloadDays += 1;
      if (state.overloadDays >= overloadGrace) {
        state.cash -= lim.overloadFine;
        state.loyalty = clamp(state.loyalty - lim.overloadLoyaltyLoss);
        stTick.overloadPenaltyCount = (stTick.overloadPenaltyCount || 0) + 1;
        if (stTick.overloadPenaltyCount === 1 || stTick.overloadPenaltyCount % 3 === 0) {
          addNews('ВОЗВРАТЫ', `Очередь ${state.deliveryQueue}/${overloadLimit} шт.: покупатели оформляют возвраты (-${fmtShort(lim.overloadFine)}).`);
        }
      }
    } else {
      if (state.overloadDays >= overloadGrace && (stTick.overloadPenaltyCount || 0) > 0) {
        addNews('Доставка', `Завал на линии разобран (в очереди ${state.deliveryQueue} шт.). Возвраты остановлены.`);
      }
      state.overloadDays = 0;
      stTick.overloadPenaltyCount = 0;
    }

    // Естественное остывание хайпа, износ качества и рост ожиданий аудитории:
    // даже при активной игре удержать статы у потолка требует постоянных усилий.
    const dropsLive = activeDrops().length;
    const diffEq = getDifficulty(state);
    const hypeBaseEq = diffEq.id === 'hardcore' ? 38 : diffEq.id === 'standard' ? 42 : 48;
    const daysSinceLaunch = state.lastDropLaunchDay ? Math.max(0, state.day - state.lastDropLaunchDay) : 6;
    if (state.hype > hypeBaseEq) {
      stTick.hypeDriftTicks = (stTick.hypeDriftTicks || 0) + 1;
      const hypeReq = diffEq.id === 'hardcore' ? 2 : diffEq.id === 'standard' ? 3 : 4;
      if (stTick.hypeDriftTicks >= hypeReq) {
        stTick.hypeDriftTicks = 0;
        const dropAmt = (state.hype >= 82 && daysSinceLaunch >= 6) ? -2 : -1;
        state.hype = clamp(state.hype + dropAmt);
      }
    } else {
      stTick.hypeDriftTicks = 0;
    }

    if ((craftingNow || dropsLive > 0) && state.quality > 68) {
      stTick.qualityWearTicks = (stTick.qualityWearTicks || 0) + 1;
      const qWearReq = (state.factoryId === 'china_oem' || state.burnout >= 50) ? 3 : 4;
      if (stTick.qualityWearTicks >= qWearReq) {
        stTick.qualityWearTicks = 0;
        state.quality = clamp(state.quality - 1);
      }
    } else {
      stTick.qualityWearTicks = 0;
    }

    if (state.loyalty >= 74 && (state.deliveryQueue > 0 || (state.saturation || 0) >= 35 || daysSinceLaunch >= 7)) {
      stTick.loyaltyDriftTicks = (stTick.loyaltyDriftTicks || 0) + 1;
      const lDriftReq = diffEq.id === 'hardcore' ? 2 : 3;
      if (stTick.loyaltyDriftTicks >= lDriftReq) {
        stTick.loyaltyDriftTicks = 0;
        state.loyalty = clamp(state.loyalty - 1);
      }
    } else {
      stTick.loyaltyDriftTicks = 0;
    }

    // Давление синдиката Slackjaw работает даже при включённом анти-бот щите (серый рынок и сливы)
    if ((state.flags || []).includes('slackjaw_syndicate') && dropsLive > 0 && state.botShield) {
      stTick.syndicateTicks = (stTick.syndicateTicks || 0) + 1;
      if (stTick.syndicateTicks >= 3) {
        stTick.syndicateTicks = 0;
        state.hype = clamp(state.hype - 2);
        state.loyalty = clamp(state.loyalty - 1);
        addNews('Синдикат', 'Люди Slackjaw шумят на вторичке в обход анти-бот щита (−2% Хайп, −1% Комьюнити).');
      }
    }

    // Угасание хайпа: по накопленным тикам полного простоя (ускоряется на высокой сложности)
    const hypeDecayReq = diffLim.hypeDecayTicks || 5;
    if (dropsLive === 0 && !craftingNow && state.deliveryQueue === 0) {
      stTick.coldHypeIdleTicks = (stTick.coldHypeIdleTicks || 0) + 1;
      if (stTick.coldHypeIdleTicks >= hypeDecayReq) {
        stTick.coldHypeIdleTicks = 0;
        state.hype = clamp(state.hype - 1);
      }
    } else {
      stTick.coldHypeIdleTicks = 0;
    }

    stTick.proactiveCommentCharge = (stTick.proactiveCommentCharge || 0) + 1;
    if (stTick.proactiveCommentCharge >= 4) {
      stTick.proactiveCommentCharge = 0;
      maybeProactiveRoast();
    }

    // Непрерывная оценка семантических предложений (без календаря и этапов)
    evaluateSemanticProposals();

    // Проверка отложенных договорённостей и последствий прошлых бесед (100% по условиям мира, без дат)
    const threadFiredThisTick = evaluateStoryThreads();

    // Дирижёр событий и живых бесед: 100% семантически, по импульсам действий студии и состоянию мира.
    const stNow = ensureStory(state);
    const dlgBeatReq = (state.dropsCount || 0) >= 2 ? 3 : 2;
    const evBeatReq = 2;
    const beatsSinceDlg = stNow.beatsSinceDialogue || 0;
    const beatsSinceEv = stNow.beatsSinceEvent || 0;
    const hasPendingThread = (stNow.pendingThreads || []).length > 0;

    // Импульс жизни студии: растёт от реальной активности (пошив, активный дроп, очередь, боты, команда)
    if (craftingNow || dropsNow.length > 0 || state.deliveryQueue > 0 || state.designers >= 2 || hasPendingThread) {
      addSemanticBeat(1);
    }

    const lastStage = STAGES[STAGES.length - 1];
    const finalStageDone = state.stageIdx >= STAGES.length - 1
      && lastStage.goals.every((g) => g.check(state));
    const won = state.won || finalStageDone;
    const burnoutDead = state.burnout >= lim.maxBurnout;
    const baseTargetDays = state.profile?.targetDays || CFG.deadlines.defaultDays;
    const effectiveLimit = baseTargetDays + (state.overtimeDays || 0);
    const seasonReached = state.day >= effectiveLimit;
    const catastrophic = state.cash < lim.bankruptCash || state.loyalty <= lim.minLoyalty || burnoutDead;

    const canTriggerStory = !dropEndedThisTick.value
      && !threadFiredThisTick
      && !state.activeEvent
      && !state.activeDialogue
      && state.botAttackTicks === 0
      && !catastrophic
      && !seasonReached;

    const urgentDialogue = state.quality < 62 || state.burnout >= 74 || state.cash < 340000 || state.deliveryQueue >= 45 || state.loyalty < 42;
    let triggeredDialogue = false;
    if (canTriggerStory && (
      (urgentDialogue && beatsSinceDlg >= 1) ||
      (beatsSinceDlg >= dlgBeatReq)
    )) {
      const dlgDef = pickSemanticDialogue(state);
      if (dlgDef) {
        startDialogue(dlgDef, false);
        triggeredDialogue = true;
      }
    }

    if (canTriggerStory && !triggeredDialogue) {
      const candidates = semanticGates();
      const topEv = candidates[0];
      if (topEv) {
        const isUrgent = Boolean(topEv.repeatable && (topEv.priority || 0) >= 88);
        const isCausalEcho = Boolean(topEv.causal && beatsSinceEv >= 1);
        const isEarnedBeat = beatsSinceEv >= evBeatReq;
        if (isUrgent || isCausalEcho || isEarnedBeat) {
          triggerSemanticEvent(topEv);
        }
      }
    }

    if (!catastrophic && !seasonReached && state.day === effectiveLimit - 3 && !state.deadlineWarned3d && !state.activeEvent && !state.activeDialogue) {
      state.deadlineWarned3d = true;
      setBubble('Финишная прямая', 'До конца сезона осталось 3 дня — успейте завершить активные дропы и цели этапа.', '', true);
    }

    if (catastrophic) {
      if (!state.lastChanceUsed && !state.activeEvent && !state.activeDialogue) {
        state.lastChanceUsed = true;
        const rescueId = state.cash < lim.bankruptCash
          ? 'ev_rescue_bankrupt'
          : burnoutDead
            ? 'ev_rescue_burnout'
            : 'ev_rescue_exile';
        const rescueEv = DATA.semanticEvents.find((e) => e.id === rescueId);
        if (rescueEv) {
          triggerSemanticEvent(rescueEv);
          renderHUD();
          syncDrawerInPlace();
          evaluateOnboarding();
          saveState();
          return;
        }
      }
      finalizeGameOver({ catastrophic: true, won });
    } else if (seasonReached && !state.activeEvent && !state.activeDialogue) {
      const finaleEv = DATA.semanticEvents.find((e) => e.id === 'ev_season_finale');
      if (finaleEv) {
        triggerSemanticEvent(finaleEv);
        renderHUD();
        syncDrawerInPlace();
        evaluateOnboarding();
        saveState();
        return;
      } else {
        finalizeGameOver({ catastrophic: false, won, autoOpenPassport: false });
      }
    }

    renderHUD();
    syncDrawerInPlace();
    evaluateOnboarding();
    saveState();
  }

  function formatEventText(str) {
    const raw = typeof str === 'function' ? str(state) : str;
    const nick = state.profile?.nickname || 'ANON';
    const surname = (state.profile?.surname || '').trim();
    const td = state.profile?.targetDays || CFG.deadlines.defaultDays;
    const effLim = td + (state.overtimeDays || 0);
    return String(raw || '')
      .replace(/\{nickname\}/g, nick)
      .replace(/\{targetDays\}/g, String(td))
      .replace(/\{effectiveLimit\}/g, String(effLim))
      .replace(/\{day\}/g, String(state.day || 1));
  }

  // Полярность дельты зависит от метрики, а не от знака числа:
  // «+усталость» — плохо, «−усталость» — хорошо; «+хайп» — хорошо, «−хайп» — плохо.
  function deltaContextPolarity(context) {
    const s = String(context || '').toLowerCase();
    if (/(устал|выгоран|burnout|очеред|queue|штраф|fine|долг|debt|брак|списан|неликвид|убыт|потер|риск|оверпрайс|демпинг)/.test(s)) return -1;
    if (/(хайп|hype|качеств|quality|лояльн|комьюнити|loyalty|спрос|demand|выручк|прибыл|доход|продаж|заказ|доставлен|отгруз|солдаут|охват|подписчик|награда|грант|прогресс|вдохновлен|дизайнер|мопед|курьер)/.test(s)) return 1;
    return 0;
  }

  function classForDelta(sign, context, isMoney = false) {
    if (isMoney) return sign === '+' ? 'fx-good' : 'fx-bad';
    const positive = sign === '+';
    const pol = deltaContextPolarity(context);
    const good = pol === 0 ? positive : (pol === 1 ? positive : !positive);
    return good ? 'fx-good' : 'fx-bad';
  }

  function deltaClassForText(text) {
    const m = String(text).match(/([+\-−])\s?\d[\d\s\u00A0]*(?:[.,]\d+)?\s?(?:k ₽|M ₽|₽|%|шт\.?|дней|дня|день|дн\.?|дизайнер[а-яёА-ЯЁ]*|мопед[а-яёА-ЯЁ]*|курьер[а-яёА-ЯЁ]*)?/);
    if (!m) return '';
    const after = String(text).slice(m.index + m[0].length, m.index + m[0].length + 60);
    return classForDelta(m[1], after, m[0].includes('₽'));
  }

  // Человекочитаемая подпись последствий выбора — единый формат из fx,
  // чтобы числа в тексте и механике не расходились. Краска — по смыслу метрики.
  function fxLabel(fx, opts = {}) {
    if (!fx) return '';
    const parts = [];
    const push = (metric, val, text) => {
      const cls = val === 0 ? '' : classForDelta(val > 0 ? '+' : '-', metric);
      parts.push(`<span class="${cls}">${text}</span>`);
    };
    if (!opts.skipCash && fx.cash) push('деньги', fx.cash, `${fx.cash > 0 ? '+' : ''}${fmtMoney(fx.cash)}`);
    if (fx.hype) push('хайп', fx.hype, `${fx.hype > 0 ? '+' : ''}${fx.hype}% Хайп`);
    if (fx.quality) push('качество', fx.quality, `${fx.quality > 0 ? '+' : ''}${fx.quality}% Качество`);
    if (fx.loyalty) push('комьюнити', fx.loyalty, `${fx.loyalty > 0 ? '+' : ''}${fx.loyalty}% Комьюнити`);
    if (fx.burnout) {
      const effB = effectiveBurnoutDelta(fx.burnout);
      if (effB) push('усталость', effB, `${effB > 0 ? '+' : ''}${effB}% Усталость`);
    }
    if (fx.saturation) push('перегрев рынка', -fx.saturation, `перегрев ${fx.saturation > 0 ? '+' : ''}${fx.saturation}%`);
    if (fx.craftBoost) push('пошив', fx.craftBoost, `пошив +${fx.craftBoost}%`);
    if (fx.clearQueue) {
      const effQ = Math.min(fx.clearQueue, Math.max(0, state.deliveryQueue || 0));
      if (effQ > 0) push('очередь', -effQ, `очередь −${effQ}`);
    }
    if (fx.addDesigners) push('дизайнер', fx.addDesigners, `+${fx.addDesigners} дизайнер`);
    if (fx.addMopeds) push('мопед', fx.addMopeds, `+${fx.addMopeds} мопед`);
    if (fx.botShield) parts.push(`<span class="fx-good">анти-бот щит</span>`);
    if (fx.setFactoryId) {
      const fObj = getFactoryById(fx.setFactoryId);
      if (fObj) parts.push(`<span class="fx-branch">цех → ${fObj.name}</span>`);
    }
    if (fx.setLogisticsId) {
      const lObj = DATA.logisticsChannels.find((l) => l.id === fx.setLogisticsId);
      if (lObj) parts.push(`<span class="fx-branch">доставка → ${lObj.name}</span>`);
    }
    if (fx.setStrategyId) {
      const sObj = DATA.brandStrategies.find((b) => b.id === fx.setStrategyId);
      if (sObj) parts.push(`<span class="fx-branch">курс → ${sObj.name}</span>`);
    }
    if (fx.b2bDelta) parts.push(`<span class="fx-branch">B2B +${fx.b2bDelta}</span>`);
    if (fx.spawnDrop) {
      const sd = fx.spawnDrop;
      const qtyTxt = sd.useUnsoldQty ? 'из остатков' : `${sd.qty || 60} шт.`;
      parts.push(`<span class="fx-good">дроп в цех (${qtyTxt})</span>`);
    }
    if (fx.consumeUnsold) parts.push(`<span class="fx-good">склад очищен</span>`);
    if (fx.unlocks && typeof fx.unlocks === 'object') {
      const names = [];
      const map = { products: DATA.products, formats: DATA.dropFormats, factories: DATA.factories, logistics: DATA.logisticsChannels };
      Object.entries(fx.unlocks).forEach(([kind, val]) => {
        const ids = Array.isArray(val) ? val : [val];
        ids.forEach((id) => {
          const found = (map[kind] || []).find((x) => x.id === id);
          if (found) names.push(found.name);
        });
      });
      if (names.length) parts.push(`<span class="fx-branch">открыто: ${names.join(', ')}</span>`);
    }
    return parts.join(' · ');
  }

  // Раскрашивает знаковые числа внутри HTML-текста по смыслу следующей метрики:
  // «+усталость» красным, «−усталость» зелёным; «+хайп» зелёным, «−хайп» красным.
  // Применять только к строкам без SVG-разметки.
  function colorizeDeltas(text) {
    // Разбиваем по HTML-тегам, чтобы не ломать разметку и не оборачивать <span> дважды.
    const raw = String(text);
    const re = /([+\-−])\s?(\d(?:[\d\s\u00A0]*\d)?(?:[.,]\d+)?)(\s*)(k ₽|M ₽|₽|%|шт\.?|дней|дня|день|дн\.?|дизайнер[а-яёА-ЯЁ]*|мопед[а-яёА-ЯЁ]*|курьер[а-яёА-ЯЁ]*)?/g;
    let inFxSpan = 0;
    return raw.split(/(<[^>]+>)/g).map((chunk) => {
      if (chunk.startsWith('<')) {
        if (/^<span\s+class="fx-(?:good|bad|branch)"/.test(chunk)) inFxSpan += 1;
        else if (chunk === '</span>' && inFxSpan > 0) inFxSpan -= 1;
        return chunk;
      }
      if (inFxSpan > 0) return chunk;
      return chunk.replace(re, (m, sign, num, sp, unit, offset, str) => {
        // Не подсвечивать диапазоны и дефисы внутри обычных слов/дат (например, "30-летний" или "2026-12")
        const prev = offset > 0 ? str[offset - 1] : '';
        if (prev && /[а-яёА-ЯЁa-zA-Z0-9]/.test(prev) && (sign === '-' || sign === '−')) return m;
        const after = str.slice(offset + m.length, offset + m.length + 60);
        const cls = classForDelta(sign, after, String(unit || '').includes('₽'));
        const gap = unit ? (unit === '%' ? '' : (sp ? sp : ' ')) : '';
        return `<span class="${cls}">${sign}${num}${unit ? gap + unit : ''}</span>`;
      });
    }).join('');
  }

  function applyStoryFx(rawFx, setFlag = null, clearFlag = null) {
    const fx = typeof rawFx === 'function' ? rawFx(state) : rawFx;
    if (fx) {
      if (fx.cash) state.cash += fx.cash;
      if (fx.hype) applyScaledStat('hype', fx.hype);
      if (fx.quality) applyScaledStat('quality', fx.quality);
      if (fx.loyalty) applyScaledStat('loyalty', fx.loyalty);
      if (fx.burnout) addBurnout(fx.burnout);
      if (fx.saturation) state.saturation = clamp((state.saturation || 0) + fx.saturation);
      if (fx.craftBoost && state.crafting && state.craftTarget) {
        state.craftProgress = Math.min(99, state.craftProgress + fx.craftBoost);
      }
      if (fx.clearQueue) state.deliveryQueue = Math.max(0, state.deliveryQueue - fx.clearQueue);
      if (fx.addDesigners) {
        state.designers = Math.max(1, state.designers + fx.addDesigners);
        addNews('Студия', `Команда пополнена: теперь дизайнеров ${state.designers}.`);
      }
      if (fx.addMopeds) {
        state.mopeds = Math.max(1, state.mopeds + fx.addMopeds);
        addNews('Логистика', `Парк доставки пополнен: теперь мопедов ${state.mopeds}.`);
      }
      if (fx.b2bDelta) {
        state.b2bCount = Math.max(0, (state.b2bCount || 0) + fx.b2bDelta);
      }
      if (fx.botShield && !state.botShield) {
        state.botShield = true;
        state.botAttackTicks = 0;
        state.botTargetId = null;
        addNews('Защита', 'Установлена защита от ботов-реселлеров.');
      }
      if (fx.setFactoryId) {
        const facObj = DATA.factories.find((f) => f.id === fx.setFactoryId);
        const scamBlocked = facObj && facObj.scammer && state.flags.includes('scam_vanished');
        if (facObj && !scamBlocked && state.factoryId !== facObj.id) {
          const stF = ensureStory(state);
          if (facObj.hidden && !facObj.dialogueOnly) unlockEntity('factories', facObj.id, 'доступ открыт по ходу сезона');
          stF.factorySwitches = (stF.factorySwitches || 0) + 1;
          stF.lastFactoryFrom = state.factoryId;
          state.factoryId = facObj.id;
          state.draftQty = Math.min(state.draftQty, facObj.maxBatch);
          addNews('Цех', `Подрядчик переключён на «${facObj.name}».`);
        }
      }
      if (fx.setLogisticsId) {
        const logObj = DATA.logisticsChannels.find((l) => l.id === fx.setLogisticsId);
        if (logObj && state.logisticsId !== logObj.id) {
          const stL = ensureStory(state);
          if (logObj.hidden && !logObj.dialogueOnly) unlockEntity('logistics', logObj.id, 'канал открыт по ходу сезона');
          stL.logisticsSwitches = (stL.logisticsSwitches || 0) + 1;
          stL.lastLogisticsFrom = state.logisticsId;
          state.logisticsId = logObj.id;
          addNews('Логистика', `Канал доставки переключён на «${logObj.name}».`);
        }
      }
      if (fx.unlocks && typeof fx.unlocks === 'object') {
        ['products', 'formats', 'factories', 'logistics'].forEach((kind) => {
          const ids = Array.isArray(fx.unlocks[kind]) ? fx.unlocks[kind] : (fx.unlocks[kind] ? [fx.unlocks[kind]] : []);
          ids.forEach((id) => unlockEntity(kind, id, fx.unlockNote || 'открыто по сюжету'));
        });
      }
      if (fx.setStrategyId) {
        const stratObj = DATA.brandStrategies.find((b) => b.id === fx.setStrategyId);
        if (stratObj) {
          if (!state.brand) state.brand = { strategyId: CFG.initial.brandStrategyId, dna: { underground: 50, craft: 50, avantgarde: 50, media: 50 } };
          if (state.brand.strategyId !== stratObj.id) {
            const stS = ensureStory(state);
            stS.strategySwitches = (stS.strategySwitches || 0) + 1;
            stS.lastStrategyFrom = state.brand.strategyId;
            state.brand.strategyId = stratObj.id;
            addNews('Бренд', `Позиционирование переключено на «${stratObj.name}».`);
          }
        }
      }
      if (fx.recordAction && CFG.actions[fx.recordAction]) {
        const actId = fx.recordAction;
        const stA = ensureStory(state);
        stA.actions[actId] = (stA.actions[actId] || 0) + 1;
        const cdDays = CFG.actions[actId].cooldownDays;
        if (cdDays) {
          if (!state.actionCooldowns) state.actionCooldowns = {};
          state.actionCooldowns[actId] = Math.max(state.actionCooldowns[actId] || 0, state.day + cdDays);
        }
      }
      if (fx.overtimeDays) {
        state.overtimeDays = (state.overtimeDays || 0) + fx.overtimeDays;
        state.deadlineWarned3d = false;
        addNews('Овертайм', `Сезон продлён ещё на ${fx.overtimeDays} дн. на завершение дел.`);
      }
      if (fx.dna) shiftDNA(fx.dna);
      if (fx.spawnDrop) {
        enqueueOrStartDrop(fx.spawnDrop);
      }
      if (fx.consumeUnsold) {
        const stU = ensureStory(state);
        stU.drops.unsoldDrops = 0;
        stU.drops.unsoldUnits = 0;
        addNews('Склад', 'Непроданные остатки полностью разобраны и выведены со склада.');
      }
      if (fx.refreshCraftQuality && state.crafting && state.craftTarget) {
        state.craftTarget.effQuality = calcEffectiveQuality(state, state.craftTarget.factoryId || state.factoryId);
        addNews('Цех', `Качество текущей партии «${state.craftTarget.name}» обновлено до ${state.craftTarget.effQuality}%.`);
      }
    }
    const setList = Array.isArray(setFlag) ? setFlag.filter(Boolean) : (setFlag ? [setFlag] : []);
    const clearList = Array.isArray(clearFlag) ? clearFlag.filter(Boolean) : (clearFlag ? [clearFlag] : []);
    const charDefs = (DATA && DATA.characters) || {};

    for (const sf of setList) {
      const isNewFlag = !state.flags.includes(sf);
      if (isNewFlag) state.flags.push(sf);
      // Семантическое открытие скрытых дропов, форматов, цехов и доставок по флагу
      const checkUnlock = (kind, list) => {
        (list || []).forEach((item) => {
          if (!item || !item.hidden || item.dialogueOnly) return;
          const matchSingle = item.unlockFlag === sf;
          const matchAny = Array.isArray(item.unlockAnyFlags) && item.unlockAnyFlags.includes(sf);
          if (matchSingle || matchAny) unlockEntity(kind, item.id, 'доступ открылся по ходу сезона');
        });
      };
      checkUnlock('products', DATA.products);
      checkUnlock('formats', DATA.dropFormats);
      checkUnlock('factories', DATA.factories);
      checkUnlock('logistics', DATA.logisticsChannels);
      // Единый источник истины: ally и rival флаги одного персонажа взаимоисключаемы
      Object.values(charDefs).forEach((cd) => {
        if (!cd || !cd.flags) return;
        if (cd.flags.ally === sf && cd.flags.rival && !setList.includes(cd.flags.rival)) {
          state.flags = state.flags.filter((fl) => fl !== cd.flags.rival);
        } else if (cd.flags.rival === sf && cd.flags.ally && !setList.includes(cd.flags.ally)) {
          state.flags = state.flags.filter((fl) => fl !== cd.flags.ally);
        }
      });
      if (sf === 'invested_buyout' && !setList.includes('invested')) {
        state.flags = state.flags.filter((fl) => fl !== 'invested');
      }
      const exclusivePairs = [
        ['manifesto_cult', 'manifesto_tech'],
        ['took_bank_b2b', 'refused_bank'],
        ['press_cover', 'press_shadow'],
        ['mainstream_icon', 'cult_phantom']
      ];
      for (const [a, b] of exclusivePairs) {
        if (sf === a && !setList.includes(b)) state.flags = state.flags.filter((fl) => fl !== b);
        else if (sf === b && !setList.includes(a)) state.flags = state.flags.filter((fl) => fl !== a);
      }
      // Семантический отклик бренда на новый значимый флаг (не дублируем при повторном выставлении)
      if (isNewFlag && window.SOLUTIONS_SEMANTICS && typeof window.SOLUTIONS_SEMANTICS.inferActsFromFx === 'function') {
        const fxActs = window.SOLUTIONS_SEMANTICS.inferActsFromFx(null, sf);
        fxActs.forEach((actId) => window.SOLUTIONS_SEMANTICS.registerSemanticAct(state, actId, { summary: '' }, null));
      }
    }
    if (fx && window.SOLUTIONS_SEMANTICS && typeof window.SOLUTIONS_SEMANTICS.inferActsFromFx === 'function') {
      const fxActs = window.SOLUTIONS_SEMANTICS.inferActsFromFx(fx, null);
      fxActs.forEach((actId) => window.SOLUTIONS_SEMANTICS.registerSemanticAct(state, actId, { summary: '' }, null));
    }
    for (const cf of clearList) {
      const hadInvested = cf === 'invested' && state.flags.includes('invested');
      state.flags = state.flags.filter((fl) => fl !== cf);
      if (cf === 'invested' && hadInvested) {
        addNews('Свобода', 'Доля фонда выкуплена — бренд снова полностью независим и без дивидендной нагрузки.');
      }
    }
    if (setList.includes('refused_bank') && Array.isArray(state.proposals)) {
      const hadB2bProp = state.proposals.some((p) => p.blockedByB2b);
      if (hadB2bProp) {
        state.proposals = state.proposals.filter((p) => !p.blockedByB2b);
        state.hubDirty = true;
        addNews('ihavefabrics', 'После публичного отказа ihavefabrics отозвала коммерческое предложение.');
      }
    }
    if (setList.includes('china_burned') && state.factoryId === 'china_oem') {
      const ruOut = DATA.factories.find((f) => f.id === 'ru_outsource');
      const stF = ensureStory(state);
      stF.factorySwitches = (stF.factorySwitches || 0) + 1;
      stF.lastFactoryFrom = state.factoryId;
      state.factoryId = 'ru_outsource';
      if (ruOut && typeof ruOut.maxBatch === 'number') {
        state.draftQty = Math.min(state.draftQty, ruOut.maxBatch);
      }
      addNews('Цех', 'Контракт с Шэньчжэнем разорван — производство переведено в Аутсорс РФ.');
    }
  }

  let consequenceTimer = 0;
  let consequenceTextTimer = 0;
  let consequenceFadeTimer = 0;
  let consequenceEndTimer = 0;
  let consequenceActive = false;

  function clearPageSelection() {
    try {
      const sel = window.getSelection && window.getSelection();
      if (sel && sel.rangeCount > 0) sel.removeAllRanges();
    } catch (_) { /* noop */ }
  }

  function showConsequenceOverlay() {
    const ov = $('#consequence-overlay');
    if (!ov || consequenceActive) return;
    consequenceActive = true;
    clearTimeout(consequenceTimer);
    clearTimeout(consequenceTextTimer);
    clearTimeout(consequenceFadeTimer);
    clearTimeout(consequenceEndTimer);
    clearPageSelection();

    // Без возможности скипнуть: клик не закрывает, тап не выделяет экран синим
    ov.onclick = null;
    ov.onselectstart = (e) => { e.preventDefault(); return false; };
    ov.classList.remove('hidden', 'is-open', 'is-text-visible', 'is-text-leaving', 'is-leaving');

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        ov.classList.add('is-open');
      });
    });

    // Фаза 2: проявление текста (быстро и чётко)
    consequenceTextTimer = setTimeout(() => {
      ov.classList.add('is-text-visible');
      playSfx('fail');
    }, 340);

    // Фаза 3 и 4: быстрый, весомый уход (всего ~2.75с, не затянуто)
    consequenceTimer = setTimeout(() => {
      ov.classList.remove('is-text-visible');
      ov.classList.add('is-text-leaving');
      consequenceFadeTimer = setTimeout(() => {
        ov.classList.remove('is-open');
        ov.classList.add('is-leaving');
        consequenceEndTimer = setTimeout(() => {
          ov.classList.add('hidden');
          ov.classList.remove('is-text-leaving', 'is-leaving');
          ov.onselectstart = null;
          consequenceActive = false;
          clearPageSelection();
        }, 440);
      }, 280);
    }, 2050);
  }

  // Семантический оценщик необратимости выбора: 1–2 раза максимум за игру,
  // БЕЗ рандома, БЕЗ привязки к времени и БЕЗ хардкода конкретных событий.
  function maybeShowConsequenceOverlay(ctx = {}) {
    const st = ensureStory(state);
    if (!Array.isArray(st.consequenceDomains)) st.consequenceDomains = [];
    const shown = st.consequenceOverlayCount || 0;
    const MAX_CONSEQUENCE_CUTSCENES = 2;
    if (shown >= MAX_CONSEQUENCE_CUTSCENES) return false;

    const domainKey = String(ctx.charId || ctx.domain || 'brand');
    // Не повторяем катсцену дважды подряд для одного и того же персонажа/сферы
    if (st.consequenceDomains.includes(domainKey)) return false;

    const flagsBefore = ctx.flagsBefore instanceof Set ? ctx.flagsBefore : new Set();
    const setList = ctx.setFlag
      ? (Array.isArray(ctx.setFlag) ? ctx.setFlag : [ctx.setFlag])
      : [];
    const newPermanentFlags = setList.filter((f) => f && !flagsBefore.has(f));

    const fx = ctx.fx && typeof ctx.fx === 'object' ? ctx.fx : {};
    let gravity = 0;

    // 1. Новые необратимые флаги / шрамы / союзы / разрывы
    if (newPermanentFlags.length > 0) gravity += 2;
    if (newPermanentFlags.length >= 2) gravity += 1;

    // 2. Реальный сдвиг отношений между состояниями (незнакомец -> союзник, союзник -> враг, разрыв)
    if (ctx.bondChanged) gravity += 3;
    if (ctx.severed || ctx.betrayed) gravity += 4;

    // 3. Масштаб структурного удара по бренду
    const cashAbs = Math.abs(fx.cash || 0);
    const statWeight = (cashAbs >= 120000 ? 2 : cashAbs >= 60000 ? 1 : 0)
      + (Math.abs(fx.loyalty || 0) >= 8 ? 2 : Math.abs(fx.loyalty || 0) >= 5 ? 1 : 0)
      + (Math.abs(fx.quality || 0) >= 8 ? 2 : Math.abs(fx.quality || 0) >= 5 ? 1 : 0)
      + (Math.abs(fx.hype || 0) >= 10 ? 1 : 0)
      + (Math.abs(fx.burnout || 0) >= 10 ? 1 : 0);
    gravity += Math.min(4, statWeight);

    // 4. Сюжетный вес (финальный акт, перекрёсток, отложенная нить с последствиями)
    if (ctx.isAct3 || ctx.isCross) gravity += 2;
    if (ctx.hasThread) gravity += 1;

    const flagged = Boolean(ctx.flagged);
    const threshold = shown === 0
      ? (flagged ? 4 : 7)
      : (flagged ? 6 : 8);

    if (gravity < threshold) return false;

    st.consequenceOverlayCount = shown + 1;
    st.consequenceDomains.push(domainKey);
    showConsequenceOverlay();
    return true;
  }

  function triggerSemanticEvent(ev, isRestore = false) {
    if (!ev) return;
    if (isRunLocked() && ev.id !== 'ev_season_finale') return;
    if (!isRestore) {
      state._prevSpeed = state.speed;
    }
    const evTitle = formatEventText(ev.title);
    const evDesc = formatEventText(ev.desc);
    const evCause = resolveEventCause(ev, state);
    const evDomain = inferEventDomain(ev);
    const resolvedChoices = (ev.choices || []).map((c) => ({
      ...c,
      fx: typeof c.fx === 'function' ? c.fx(state) : c.fx
    }));
    if (!isRestore) {
      if (!ev.repeatable && !state.seenEvents.includes(ev.id)) state.seenEvents.push(ev.id);
      state.lastEventDay = state.day;
      if (!state.lastEventById) state.lastEventById = {};
      state.lastEventById[ev.id] = state.day;
      const stEv = ensureStory(state);
      stEv.beatsSinceEvent = 0;
      stEv.lastDomain = evDomain;
      stEv.domainHistory.push(evDomain);
      if (stEv.domainHistory.length > 8) stEv.domainHistory.shift();
      bumpStoryMemoryEntry('events', ev.id);
      bumpStoryMemoryEntry('domains', evDomain);
      state._activeEventCause = evCause || '';
      addNews('СОБЫТИЕ', evCause ? `${evTitle} (${evCause})` : evTitle);
      playSfx('event');
    }
    state.activeEvent = { ...ev, choices: resolvedChoices };
    setSpeed(0);
    setBubble(
      ev.tag,
      `${evTitle}. ${evDesc}`,
      resolvedChoices.map((c, i) => {
        const cantAfford = c.fx && c.fx.cash < 0 && (state.cash + c.fx.cash) < CFG.limits.bankruptCash;
        const label = c.fxLabel ? colorizeDeltas(c.fxLabel) : (c.fx ? fxLabel(c.fx, { setFlag: c.setFlag, clearFlag: c.clearFlag }) : '');
        return `<button class="btn-mini" data-bev="${i}" ${cantAfford ? 'disabled title="Недостаточно бюджета"' : ''}>${c.title}${label ? ` <span class="muted">(${label})</span>` : ''}</button>`;
      }).join(''),
      true
    );

    $('#bubble-actions').querySelectorAll('[data-bev]').forEach((b) => {
      b.addEventListener('click', () => {
        if (state.gameOver || state.seasonEnded) return;
        const ch = resolvedChoices[Number(b.dataset.bev)];
        const flagsBefore = new Set(state.flags || []);
        applyStoryFx(ch.fx, ch.setFlag, ch.clearFlag);
        state.activeEvent = null;
        state._activeEventCause = '';
        recordArcBeat(evDomain, evTitle, evCause || ev.tag, ch.title, ev.tag);
        if (ch.endGame) {
          closeDrawer();
          const lastStage = STAGES[STAGES.length - 1];
          const wonNow = state.won || (state.stageIdx >= STAGES.length - 1 && lastStage.goals.every((g) => g.check(state)));
          finalizeGameOver({
            catastrophic: Boolean(ch.endGame.catastrophic),
            won: wonNow,
            deathCause: ch.endGame.cause,
            autoOpenPassport: false
          });
          renderHUD();
          syncDrawerInPlace();
          saveState();
          if (ch.endGame.openPassport) {
            state.passportShown = true;
            openSeasonMirrorModal({ openPassportAfter: true });
          }
          return;
        }
        playSfx('action');
        maybeShowConsequenceOverlay({
          flagged: Boolean(ch.consequence),
          domain: evDomain,
          fx: ch.fx,
          setFlag: ch.setFlag,
          flagsBefore,
          text: ch.consequenceText || evTitle
        });
        if (state._pendingWinBubble) {
          const winSummary = state._pendingWinBubble;
          state._pendingWinBubble = null;
          setBubble(
            'Культовый статус',
            `Все 4 этапа пройдены! (${winSummary}). Зафиксируйте финал и получите паспорт .solutions или продолжайте игру.`,
            `<button class="btn-mini" id="bubble-passport-btn">Получить паспорт</button>`,
            true
          );
          const ppBtn = $('#bubble-passport-btn');
          if (ppBtn) ppBtn.addEventListener('click', () => openSeasonMirrorModal({ openPassportAfter: true }));
        } else {
          setBubble('.solutions', `Принято: «${ch.title}».`, '', true);
        }
        setSpeed(state._prevSpeed || 1);
        renderHUD();
        syncDrawerInPlace();
        saveState();
      });
    });
  }

  // ── MULTI-TURN SEMANTIC DIALOGUE ENGINE ("БЕСЕДА") ─────────────────────
  function splitSpeechTwoParts(raw) {
    const text = formatEventText(raw || '').trim();
    if (!text) return [''];
    if (text.includes('||')) {
      const chunks = text.split('||').map((x) => x.trim()).filter(Boolean);
      if (chunks.length >= 2) return [chunks[0], chunks.slice(1).join(' ')];
      return chunks;
    }
    if (text.length <= 135) return [text];
    const sentences = text.match(/[^.!?…]+[.!?…]+(?:\s|$)/g);
    if (!sentences || sentences.length < 2) return [text];
    const mid = text.length / 2;
    let bestIdx = 1;
    let bestDiff = Infinity;
    let acc = 0;
    for (let i = 0; i < sentences.length - 1; i++) {
      acc += sentences[i].length;
      const diff = Math.abs(acc - mid);
      if (diff < bestDiff) {
        bestDiff = diff;
        bestIdx = i + 1;
      }
    }
    const p1 = sentences.slice(0, bestIdx).join('').trim();
    const p2 = sentences.slice(bestIdx).join('').trim();
    return p1 && p2 ? [p1, p2] : [text];
  }

  function pickSemanticDialogue(s = state) {
    const pool = Array.isArray(DATA.dialogues) ? DATA.dialogues : [];
    const seen = new Set(s.seenDialogues || []);
    const st = ensureStory(s);
    const chars = ensureCharacters(s);
    const lastByIdBeat = st.lastDialogueByIdBeat || {};
    const recentChars = st.recentDialogueChars || [];
    const totalBeats = st.totalSemanticBeats || 0;
    const totalCast = Object.keys(DATA.characters || {}).length || 10;
    const metCount = Object.values(chars).filter((c) => c && c.met).length;
    const unmetCount = Math.max(0, totalCast - metCount);
    const baseTargetDays = s.profile?.targetDays || CFG.deadlines.defaultDays;
    const effectiveLimit = baseTargetDays + (s.overtimeDays || 0);
    const daysLeft = Math.max(0, effectiveLimit - (s.day || 1));

    // Честная математика темпа из реальной механики (без случайных процентов):
    // 1. Как часто вообще возможен новый диалог (точно как в tick())
    const dlgBeatReq = (s.dropsCount || 0) >= 2 ? 3 : 2;
    // 2. Реальный максимум minBeatsAfter у отложенных нитей в data.js (= 3)
    const maxThreadWait = 3;
    // 3. Минимум дней, чтобы после 1-го акта успеть получить отклик и дойти до 2-го акта
    const minContinuationDays = dlgBeatReq + maxThreadWait;
    // 4. Для уже отложенного знакомства нужен запас на повторный вход + продолжение
    const minRefusedRetryDays = dlgBeatReq * 2 + maxThreadWait;
    // 5. Сколько вообще слотов диалогов осталось до конца сезона
    const remainingSlots = Math.floor(daysLeft / dlgBeatReq);
    // 6. Сколько уже знакомых, не разорвавших связь героев ещё ждут свой Акт 2 или Акт 3
    let openFollowups = 0;
    for (const [cidCheck, cVal] of Object.entries(chars)) {
      if (!cVal || !cVal.met || cVal.severed || (cVal.talkedCount || 0) < 1) continue;
      const hasUnseenHigher = pool.some((pd) => (pd.act || 1) >= 2 && !pd.cross && !pd.repeatable && !seen.has(pd.id) && getCharacterIdFromDlg(pd) === cidCheck);
      if (hasUnseenHigher) openFollowups += 1;
    }
    const slotSurplus = remainingSlots - openFollowups;
    const isFinalWindow = daysLeft < dlgBeatReq;
    const pendingByChar = new Set((st.pendingThreads || []).map((t) => t.charId).filter(Boolean));
    const resolvedByChar = {};
    (st.resolvedThreads || []).forEach((t) => {
      if (t.charId) resolvedByChar[t.charId] = (resolvedByChar[t.charId] || 0) + 1;
    });

    const fresh = [];
    const echoes = [];

    for (const d of pool) {
      const cid = getCharacterIdFromDlg(d);
      const cState = cid ? chars[cid] : null;
      const actNum = d.act || 1;
      const isAct1Intro = actNum === 1 && !d.cross && !d.repeatable;

      // Семантическое закрытие знакомств по реальному бюджету времени и слотов:
      // - не начинаем новый 1-й акт, если физически не успеваем дойти даже до 2-го акта
      // - не отнимаем последние слоты у уже начатых сюжетных веток (Акт 2/3)
      if (isAct1Intro && (!cState || (cState.talkedCount || 0) === 0)) {
        if (metCount > 0 && (daysLeft < minContinuationDays || slotSurplus <= 0)) continue;
        if ((cState?.refusedCount || 0) > 0 && daysLeft < minRefusedRetryDays) continue;
      }
      // Когда до финала меньше одного полного цикла диалога — только развязки (Акт 3) и перекрёстки знакомых
      if (isFinalWindow && actNum < 3 && !d.cross) continue;

      if (d.repeatable) {
        const lastBeat = lastByIdBeat[d.id];
        const cdBeats = d.cooldownBeats || 10;
        if (typeof lastBeat === 'number' && (totalBeats - lastBeat) < cdBeats) continue;
      } else if (seen.has(d.id)) {
        continue;
      }

      // Жёсткая причинность: нельзя говорить о "прошлом разговоре", если его не было!
      if (cid && (actNum >= 2 || d.repeatable || d.cross)) {
        if (!cState || (cState.talkedCount || 0) < 1) continue;
      }
      if (d.charId2 && (!chars[d.charId2] || (chars[d.charId2].talkedCount || 0) < 1)) continue;
      if (cid && actNum >= 3 && (cState?.talkedCount || 0) < 2) continue;
      // Нельзя прыгать в Акт 2/3, пока не разрешилась отложенная договорённость из предыдущей беседы!
      if (cid && actNum >= 2 && pendingByChar.has(cid)) continue;
      // Если первую встречу только что отложили — дадим остыть несколько тактов, но не пропускаем знакомство навсегда
      if (actNum === 1 && !d.cross && !d.repeatable && cid && cState && (cState.talkedCount || 0) === 0 && (cState.refusedCount || 0) > 0) {
        const lastTry = lastByIdBeat[d.id];
        if (typeof lastTry === 'number' && (totalBeats - lastTry) < 6) continue;
      }

      // Если связи оборваны — тёплые сюжетные акты 2/3, перекрёстки и повторяемые отклики закрыты, если сцена не помечена allowSevered
      if (cState && cState.severed && (actNum >= 2 || d.repeatable || d.cross) && !d.allowSevered) continue;
      if (d.charId2 && chars[d.charId2]?.severed && !d.allowSevered) continue;

      let ok = false;
      try { ok = Boolean(d.condition(s)); } catch (_) { ok = false; }
      if (!ok) continue;

      // 1. Базовый приоритет + живой семантический резонанс персонажа с текущим ДНК, студией, дропами и действиями
      let score = typeof d.relevance === 'function'
        ? (() => { try { return d.relevance(s); } catch (_) { return d.priority || 65; } })()
        : (d.priority || 65);
      if (cid) score += calcCharSemanticResonance(cid, s);
      if (d.charId2) score += Math.round(calcCharSemanticResonance(d.charId2, s) * 0.6);

      // 2. Внутрипрохожденческая справедливость: не даём одному герою забирать эфир подряд
      if (cid && recentChars.length) {
        if (recentChars[0] === cid) score -= 34;
        else if (recentChars[1] === cid) score -= 18;
        else if (recentChars[2] === cid) score -= 8;
      }
      if (d.charId2 && recentChars[0] === d.charId2) score -= 12;

      // 3. Баланс состава по реальному запасу слотов (без произвольных процентов)
      if (cid && cState && !cState.met && actNum === 1) {
        const roomRatio = unmetCount > 0 ? Math.min(1, Math.max(0, slotSurplus / unmetCount)) : 0;
        score += Math.round((14 + Math.min(12, unmetCount * 1.6)) * roomRatio);
      }
      if (slotSurplus <= unmetCount && actNum >= 2 && cid && cState && cState.met) {
        const urgency = slotSurplus <= 2 ? 1 : 0;
        score += actNum === 3 ? (12 + urgency * 4) : (8 + urgency * 2);
      }
      // Если по персонажу уже закрылась отложенная нить — он естественным образом тянется к продолжению
      if (cid && resolvedByChar[cid] && actNum >= 2) {
        score += 10 + Math.min(6, resolvedByChar[cid] * 3);
      }
      // Если по персонажу висит незакрытая договорённость — держим лёгкое напряжение, но не спамим его
      if (cid && pendingByChar.has(cid) && actNum === 1) {
        score -= 8;
      }
      if (actNum === 2 && !d.cross && metCount < 4 && slotSurplus > 0) {
        score -= 10;
      }
      if (actNum === 3 && !d.cross && metCount < 5 && slotSurplus > 0) {
        score -= 8;
      }

      // 4. Семантическое напряжение перекрёстка: если двое героев разошлись по доверию — сцена острее и важнее
      if (d.cross && cid && d.charId2 && chars[cid] && chars[d.charId2]) {
        const diff = Math.abs((chars[cid].trust || 0) - (chars[d.charId2].trust || 0));
        score += 8 + Math.min(12, diff * 2);
      }

      // 5. Естественная тяга к тем, с кем давно не пересекались по ритму событий (БЕЗ календаря!)
      if (cid && cState && cState.met) {
        const beatsGap = Math.max(0, totalBeats - (cState.lastInteractionBeat || 0));
        score += Math.min(10, Math.floor(beatsGap / 2));
      }

      // 6. Реакция на текущую работу студии (дизайнеры, пошив, активные дропы, логистика)
      if (cid === 'lead_designer' && s.designers >= 2) score += 4;
      if (cid === 'courier_captain' && s.deliveryQueue >= 15) score += 5;
      if (cid === 'factory_boss' && (s.crafting || (__st(s).factorySwitches || 0) >= 1)) score += 4;
      if (cid === 'shenzhen_agent' && s.factoryId === 'china_oem') score += 6;
      if (cid === 'reseller_broker' && s.botAttackTicks > 0) score += 6;

      // 7. Межпрохожденческая семантическая новизна (0% рандома):
      if (!d.repeatable) {
        score += semanticNoveltyDelta('dialogues', d.id, 14, 22);
      } else {
        score += semanticNoveltyDelta('dialogues', d.id, 8, 16);
      }
      if (cid) {
        score += semanticNoveltyDelta('chars', cid, 8, 12);
      }

      const tieMeta = {
        lastRunDlg: semanticLastRun('dialogues', d.id),
        seenDlg: semanticSeenCount('dialogues', d.id),
        lastRunChar: cid ? semanticLastRun('chars', cid) : 0,
        seenChar: cid ? semanticSeenCount('chars', cid) : 0,
        arc: cState ? (cState.arc || 0) : 0,
        lastBeat: cState ? (cState.lastInteractionBeat || 0) : 0
      };

      if (d.repeatable) echoes.push({ d, score, tieMeta });
      else fresh.push({ d, score, tieMeta });
    }

    const pickBest = (arr) => {
      if (!arr.length) return null;
      arr.sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        if (a.tieMeta.lastRunDlg !== b.tieMeta.lastRunDlg) return a.tieMeta.lastRunDlg - b.tieMeta.lastRunDlg;
        if (a.tieMeta.seenDlg !== b.tieMeta.seenDlg) return a.tieMeta.seenDlg - b.tieMeta.seenDlg;
        if (a.tieMeta.lastRunChar !== b.tieMeta.lastRunChar) return a.tieMeta.lastRunChar - b.tieMeta.lastRunChar;
        if (a.tieMeta.seenChar !== b.tieMeta.seenChar) return a.tieMeta.seenChar - b.tieMeta.seenChar;
        if (a.tieMeta.lastBeat !== b.tieMeta.lastBeat) return a.tieMeta.lastBeat - b.tieMeta.lastBeat;
        return a.tieMeta.arc - b.tieMeta.arc;
      });
      return arr[0].d;
    };

    return pickBest(fresh) || pickBest(echoes);
  }

  function startDialogue(dlgDef, isRestore = false) {
    if (!dlgDef) return;
    if (!isRestore) {
      state._prevSpeed = state.speed || 1;
      if (!Array.isArray(state.seenDialogues)) state.seenDialogues = [];
      const isAct1Intro = (dlgDef.act || 1) === 1 && !dlgDef.cross && !dlgDef.repeatable;
      if (!dlgDef.repeatable && !isAct1Intro && !state.seenDialogues.includes(dlgDef.id)) state.seenDialogues.push(dlgDef.id);
      const stDlg = ensureStory(state);
      stDlg.lastDialogueById[dlgDef.id] = state.day;
      stDlg.lastDialogueByIdBeat[dlgDef.id] = stDlg.totalSemanticBeats || 0;
      stDlg.lastDialogueBeat = stDlg.totalSemanticBeats || 0;
      const cidDlg = getCharacterIdFromDlg(dlgDef);
      bumpStoryMemoryEntry('dialogues', dlgDef.id);
      if (cidDlg) {
        bumpStoryMemoryEntry('chars', cidDlg);
        stDlg.recentDialogueChars = [cidDlg, ...(stDlg.recentDialogueChars || []).filter((x) => x !== cidDlg)].slice(0, 4);
      }
      if (dlgDef.charId2) {
        bumpStoryMemoryEntry('chars', dlgDef.charId2);
      }
      state.lastDialogueDay = state.day;
      stDlg.beatsSinceDialogue = 0;
      const initMeter = typeof dlgDef.initMeter === 'function' ? dlgDef.initMeter(state) : { trust: 0, tension: 0, leverage: 0, greed: 0 };
      const causeText = typeof dlgDef.cause === 'function' ? dlgDef.cause(state) : (dlgDef.cause || '');
      state.activeDialogue = {
        id: dlgDef.id,
        phase: 'invite',
        nodeId: 'start',
        partIdx: 0,
        cause: causeText,
        meter: { ...initMeter },
        tags: [],
        history: [],
        resolved: null
      };
      addNews('ВСТРЕЧА', `${dlgDef.npc} зовёт на беседу (${dlgDef.location}).`);
      playSfx('event');
    }
    setSpeed(0);
    renderDialogueInBubble();
    saveState();
  }

  function resolveDialogueLines(obj, fallbackNpcId) {
    const rawLines = typeof obj?.lines === 'function' ? obj.lines(state, state.activeDialogue) : obj?.lines;
    if (Array.isArray(rawLines) && rawLines.length) {
      return rawLines
        .filter((x) => x && x.text)
        .map((x) => ({ speaker: x.speaker || fallbackNpcId, text: formatEventText(x.text) }));
    }
    const rawText = typeof obj?.npcText === 'function'
      ? obj.npcText(state, state.activeDialogue)
      : (obj?.npcText || obj?.speech || '');
    return splitSpeechTwoParts(formatEventText(rawText)).map((text) => ({ speaker: fallbackNpcId, text }));
  }

  function renderDialogueInBubble() {
    const dlg = state.activeDialogue;
    if (!dlg) return;
    const def = (DATA.dialogues || []).find((x) => x.id === dlg.id);
    if (!def) {
      state.activeDialogue = null;
      setSpeed(state._prevSpeed || 1);
      return;
    }

    const cDefs = (DATA && DATA.characters) || {};
    const charIdForTag = getCharacterIdFromDlg(def);
    const primaryDef = (charIdForTag && cDefs[charIdForTag]) || {};
    const charObj = charIdForTag ? ensureCharacters(state)[charIdForTag] : null;
    const bond = charObj && charObj.met ? getCharacterBond(charObj, charIdForTag) : null;
    const roleShort = getAdaptiveCharacterRole(charIdForTag, charObj, primaryDef.shortRole || '');

    const makeSpeakerMeta = (speakerId, fallbackName) => {
      const sDef = (speakerId && cDefs[speakerId]) || {};
      const sObj = speakerId ? ensureCharacters(state)[speakerId] : null;
      const name = sDef.name || fallbackName || def.npc;
      const accent = sDef.accent || primaryDef.accent || '';
      const sRole = getAdaptiveCharacterRole(speakerId, sObj, sDef.shortRole || '');
      return { name, accent, role: sRole };
    };

    if (dlg.phase === 'invite') {
      const actionsHtml = `
        <button type="button" class="btn-mini" id="dlg-accept-btn">Поговорить</button>
        <button type="button" class="btn-mini" id="dlg-refuse-btn">Отложить</button>
      `;
      const sp = makeSpeakerMeta(charIdForTag, def.npc);
      const statusParts = [];
      if (def.cross) statusParts.push('Конфликт');
      else if (bond) statusParts.push(bond.visibleLabel);
      else statusParts.push('Первая встреча');
      if (roleShort && !def.cross) statusParts.push(roleShort);

      const inviteRaw = formatEventText(def.inviteText);
      const memoryHint = (!def.cross && charObj && charObj.met && Array.isArray(charObj.episodes) && charObj.episodes.length > 0 && window.SOLUTIONS_SEMANTICS && typeof window.SOLUTIONS_SEMANTICS.composeSemanticEcho === 'function')
        ? window.SOLUTIONS_SEMANTICS.composeSemanticEcho(charIdForTag, charObj, state)
        : '';

      setBubble(
        def.cross ? def.npc : sp.name,
        inviteRaw,
        actionsHtml,
        true,
        statusParts.join(' · '),
        {
          outcomeText: memoryHint || '',
          outcomeTone: memoryHint ? 'mixed' : '',
          accentColor: def.cross ? '' : sp.accent
        }
      );

      const accBtn = $('#dlg-accept-btn');
      if (accBtn) accBtn.addEventListener('click', () => {
        playSfx('action');
        dlg.phase = 'turn';
        dlg.nodeId = 'start';
        dlg.partIdx = 0;
        renderDialogueInBubble();
        saveState();
      });

      const refBtn = $('#dlg-refuse-btn');
      if (refBtn) refBtn.addEventListener('click', () => {
        const ref = def.refuse || {};
        applyStoryFx(ref.fx, ref.setFlag, ref.clearFlag);
        applyDialogueOutcomeToCharacter(def, dlg, { tone: 'bad', summary: ref.summary }, null, true);
        const sum = ref.summary || `Вы отложили разговор (${def.npc}).`;
        addNews('ВСТРЕЧА', sum);
        recordArcBeat('dialogue', `${def.npc}`, '', 'Отложено', 'Беседа');
        state.activeDialogue = null;
        setBubble(def.npc, ref.speech || 'Понял. Вернёмся к этому, когда освободишься.', '', true, roleShort || '', { outcomeText: sum, outcomeTone: 'bad', accentColor: sp.accent });
        playSfx('reject');
        setSpeed(state._prevSpeed || 1);
        renderHUD();
        syncDrawerInPlace();
        saveState();
      });
      return;
    }

    if (dlg.phase === 'turn') {
      const node = def.turns && def.turns[dlg.nodeId];
      if (!node) {
        dlg.phase = 'resolve';
        dlg.partIdx = 0;
        dlg.resolved = def.resolve(state, dlg);
        renderDialogueInBubble();
        saveState();
        return;
      }
      const lineList = resolveDialogueLines(node, charIdForTag);
      const curPartIdx = Math.min(dlg.partIdx || 0, lineList.length - 1);
      const curLine = lineList[curPartIdx] || { speaker: charIdForTag, text: '' };
      const sp = makeSpeakerMeta(curLine.speaker, def.npc);
      const turnNum = Math.floor((dlg.history || []).length / 2) + 1;
      const statusParts = [];
      if (def.cross && sp.role) statusParts.push(sp.role);
      else if (bond) statusParts.push(bond.visibleLabel);
      else if (roleShort) statusParts.push(roleShort);
      statusParts.push(lineList.length > 1 ? `Шаг ${turnNum} · ${curPartIdx + 1}/${lineList.length}` : `Шаг ${turnNum}`);

      if (lineList.length > 1 && curPartIdx < lineList.length - 1) {
        setBubble(
          sp.name,
          curLine.text,
          `<button type="button" class="btn-mini" id="dlg-next-part">Дальше →</button>`,
          true,
          statusParts.join(' · '),
          { accentColor: sp.accent }
        );
        const nextBtn = $('#dlg-next-part');
        if (nextBtn) nextBtn.addEventListener('click', () => {
          playSfx('action');
          dlg.partIdx = curPartIdx + 1;
          renderDialogueInBubble();
          saveState();
        });
        return;
      }

      const actionsHtml = node.choices.map((c, idx) => {
        const lbl = typeof c.label === 'function' ? c.label(state, dlg) : c.label;
        return `<button type="button" class="btn-mini" data-dlg-opt="${idx}">${lbl}</button>`;
      }).join('');
      setBubble(sp.name, curLine.text, actionsHtml, true, statusParts.join(' · '), { accentColor: sp.accent });

      $('#bubble-actions').querySelectorAll('[data-dlg-opt]').forEach((btn) => {
        btn.addEventListener('click', () => {
          playSfx('action');
          const ch = node.choices[Number(btn.dataset.dlgOpt)];
          const chLabel = typeof ch.label === 'function' ? ch.label(state, dlg) : ch.label;
          dlg.history.push({ who: 'npc', text: lineList.map((l) => l.text).join(' ') });
          dlg.history.push({ who: 'me', text: chLabel });
          if (ch.delta) {
            Object.entries(ch.delta).forEach(([k, v]) => {
              dlg.meter[k] = (dlg.meter[k] || 0) + v;
            });
          }
          if (ch.tag) dlg.tags.push(ch.tag);
          if (ch.enqueueThread) {
            const tPay = typeof ch.enqueueThread === 'function' ? ch.enqueueThread(state, dlg) : ch.enqueueThread;
            if (tPay) enqueueStoryThread(tPay, getCharacterIdFromDlg(def));
          }

          if (ch.next === '__resolve__' || !def.turns[ch.next]) {
            dlg.phase = 'resolve';
            dlg.partIdx = 0;
            dlg.resolved = def.resolve(state, dlg);
          } else {
            dlg.nodeId = ch.next;
            dlg.partIdx = 0;
          }
          renderDialogueInBubble();
          saveState();
        });
      });
      return;
    }

    if (dlg.phase === 'resolve') {
      const res = dlg.resolved || def.resolve(state, dlg);
      dlg.resolved = res;
      const lineList = resolveDialogueLines(res, charIdForTag);
      const curPartIdx = Math.min(dlg.partIdx || 0, lineList.length - 1);
      const curLine = lineList[curPartIdx] || { speaker: charIdForTag, text: '' };
      const sp = makeSpeakerMeta(curLine.speaker, def.npc);
      const statusTxt = lineList.length > 1 ? `Итог · ${curPartIdx + 1}/${lineList.length}` : 'Итог';

      if (lineList.length > 1 && curPartIdx < lineList.length - 1) {
        setBubble(
          sp.name,
          curLine.text,
          `<button type="button" class="btn-mini" id="dlg-next-part">Дальше →</button>`,
          true,
          statusTxt,
          { accentColor: sp.accent }
        );
        const nextBtn = $('#dlg-next-part');
        if (nextBtn) nextBtn.addEventListener('click', () => {
          playSfx('action');
          dlg.partIdx = curPartIdx + 1;
          renderDialogueInBubble();
          saveState();
        });
        return;
      }

      const actionsHtml = (res.choices || []).map((c, idx) => {
        const cantAfford = c.fx && c.fx.cash < 0 && (state.cash + c.fx.cash) < CFG.limits.bankruptCash;
        const lbl = typeof c.label === 'function' ? c.label(state, dlg) : c.label;
        return `<button type="button" class="btn-mini" data-dlg-fin="${idx}" ${cantAfford ? 'disabled title="Недостаточно бюджета"' : ''}>${lbl}${cantAfford ? ' <span class="muted">(нет бюджета)</span>' : ''}</button>`;
      }).join('');

      setBubble(
        sp.name,
        curLine.text,
        actionsHtml,
        true,
        statusTxt,
        {
          outcomeText: res.summary || '',
          outcomeTone: res.tone || 'mixed',
          accentColor: sp.accent
        }
      );

      $('#bubble-actions').querySelectorAll('[data-dlg-fin]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const fin = res.choices[Number(btn.dataset.dlgFin)];
          const finLabel = typeof fin.label === 'function' ? fin.label(state, dlg) : fin.label;
          if (!def.repeatable && Array.isArray(state.seenDialogues) && !state.seenDialogues.includes(def.id)) {
            state.seenDialogues.push(def.id);
          }
          const flagsBeforeDlg = new Set(state.flags || []);
          const bondBeforeId = charObj && charObj.met ? getCharacterBond(charObj, charIdForTag).id : 'unknown';
          const prevSevered = Boolean(charObj && charObj.severed);
          applyStoryFx(fin.fx, fin.setFlag, fin.clearFlag);
          let hasDlgThread = false;
          if (fin.enqueueThread) {
            const tPay = typeof fin.enqueueThread === 'function' ? fin.enqueueThread(state, dlg, res) : fin.enqueueThread;
            if (tPay) hasDlgThread = Boolean(enqueueStoryThread(tPay, getCharacterIdFromDlg(def)));
          }
          const summaryText = fin.summary || res.summary || '';
          applyDialogueOutcomeToCharacter(def, dlg, { ...res, summary: summaryText }, { ...fin, label: finLabel }, false);
          const replyCharId = fin.replySpeaker || curLine.speaker || charIdForTag;
          const replyCharObj = replyCharId ? ensureCharacters(state)[replyCharId] : null;
          const updatedBond = replyCharObj && replyCharObj.met ? getCharacterBond(replyCharObj, replyCharId) : null;
          const dlgConsequenceCtx = {
            flagged: Boolean(fin.consequence),
            charId: replyCharId || charIdForTag,
            domain: 'dialogue',
            fx: fin.fx,
            setFlag: fin.setFlag,
            flagsBefore: flagsBeforeDlg,
            bondChanged: Boolean(updatedBond && bondBeforeId !== 'unknown' && updatedBond.id !== bondBeforeId),
            severed: Boolean(replyCharObj && replyCharObj.severed && !prevSevered),
            betrayed: Boolean(replyCharObj && replyCharObj.betrayed),
            isAct3: (def.act || 1) >= 3,
            isCross: Boolean(def.cross),
            hasThread: hasDlgThread,
            text: fin.consequenceText || summaryText
          };
          const sumClean = String(summaryText).trim().replace(new RegExp(`^${def.npc.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*[:—-]?\\s*`, 'i'), '');
          const logText = `${sumClean} Выбор: ${finLabel}`;
          addNews('ИТОГ БЕСЕДЫ', `${def.npc}: ${logText}`);
          recordArcBeat('dialogue', `${def.npc}: ${summaryText}`, '', finLabel, def.cross ? 'Конфликт' : 'Беседа');

          const tail = fin.deferredNote ? ` ${fin.deferredNote}` : '';
          const finalText = `${summaryText}${tail}`.trim();
          const closingSpeech = fin.reply ? formatEventText(fin.reply) : (curLine.text || finalText);
          const replySp = makeSpeakerMeta(replyCharId, sp.name);

          // Если у выбора есть сцена сопровождения (followupLines) — продолжаем беседу!
          if (Array.isArray(fin.followupLines) && fin.followupLines.length > 0) {
            dlg.phase = 'followup';
            dlg.partIdx = 0;
            dlg.followupLines = fin.followupLines;
            dlg.followupMeta = {
              speakerName: replySp.name,
              roleLabel: updatedBond ? updatedBond.visibleLabel : (replySp.role || 'Итог беседы'),
              accent: replySp.accent,
              finalText,
              tone: fin.tone || res.tone || 'mixed',
              consequence: Boolean(fin.consequence),
              consequenceText: fin.consequenceText || summaryText,
              consequenceCtx: dlgConsequenceCtx
            };
            playSfx((fin.tone || res.tone) === 'bad' ? 'fail' : 'action');
            renderDialogueInBubble();
            renderHUD();
            syncDrawerInPlace();
            saveState();
            return;
          }

          state.activeDialogue = null;
          maybeShowConsequenceOverlay(dlgConsequenceCtx);
          setBubble(
            replySp.name,
            closingSpeech,
            '',
            true,
            updatedBond ? updatedBond.visibleLabel : (replySp.role || 'Итог беседы'),
            {
              outcomeText: closingSpeech !== finalText ? finalText : '',
              outcomeTone: fin.tone || res.tone || 'mixed',
              lockReadMs: Math.max(6000, Math.min(10500, (closingSpeech.length + finalText.length) * 42)),
              accentColor: replySp.accent
            }
          );
          playSfx((fin.tone || res.tone) === 'bad' ? 'fail' : 'action');
          setSpeed(state._prevSpeed || 1);
          renderHUD();
          syncDrawerInPlace();
          saveState();
        });
      });
      return;
    }

    if (dlg.phase === 'followup') {
      const fLines = Array.isArray(dlg.followupLines) ? dlg.followupLines : [];
      const meta = dlg.followupMeta || {};
      const idx = Math.min(dlg.partIdx || 0, Math.max(0, fLines.length - 1));
      const cur = fLines[idx] || { speaker: charIdForTag, text: meta.finalText || '' };
      const spF = makeSpeakerMeta(cur.speaker || charIdForTag, meta.speakerName || def.npc);
      const isLast = idx >= fLines.length - 1;
      const stepLabel = fLines.length > 1 ? `Сцена · ${idx + 1}/${fLines.length}` : 'Сцена';
      setBubble(
        spF.name,
        formatEventText(cur.text),
        `<button type="button" class="btn-mini" id="dlg-followup-next">${isLast ? 'Завершить' : 'Дальше →'}</button>`,
        true,
        stepLabel,
        {
          outcomeText: isLast ? (meta.finalText || '') : '',
          outcomeTone: isLast ? (meta.tone || 'good') : '',
          accentColor: spF.accent
        }
      );
      const fBtn = $('#dlg-followup-next');
      if (fBtn) fBtn.addEventListener('click', () => {
        playSfx('action');
        if (!isLast) {
          dlg.partIdx = idx + 1;
          renderDialogueInBubble();
          saveState();
          return;
        }
        state.activeDialogue = null;
        if (meta.consequenceCtx) {
          maybeShowConsequenceOverlay(meta.consequenceCtx);
        } else if (meta.consequence) {
          maybeShowConsequenceOverlay({
            flagged: true,
            charId: charIdForTag,
            domain: 'dialogue',
            text: meta.consequenceText || meta.finalText || ''
          });
        }
        setSpeed(state._prevSpeed || 1);
        renderHUD();
        syncDrawerInPlace();
        saveState();
      });
    }
  }

  const MASCOT_TAP_PHRASES = [
    'СВЕТ В ЦЕХУ',
    'КРОЙ ИДЁТ',
    'ЧИСТЫЙ СИЛУЭТ',
    'АРХИВ ЖИВ',
    'ШЬЁМ ТИРАЖ',
    'ДЕРЖИМ РИТМ'
  ];
  let mascotTapSeq = 0;

  $('#character-wrap').addEventListener('click', () => {
    if (state.gameOver) return;
    if (window.MASCOT_API && window.MASCOT_API.wasRecentDrag && window.MASCOT_API.wasRecentDrag()) return;
    if (state.crafting && state.craftTarget && (state.lastMascotCraftDay || 0) < state.day) {
      state.lastMascotCraftDay = state.day;
      state.craftProgress = Math.min(100, state.craftProgress + 3);
      spawnFX('+3% ПОШИВ', '', { force: true });
      if (state.craftProgress >= 100) {
        launchDropFromCraft();
      }
    } else if (!state.crafting && state.lastMascotHypeDay < state.day) {
      state.lastMascotHypeDay = state.day;
      state.hype = clamp(state.hype + 1);
      spawnFX('+1% ВДОХНОВЕНИЕ', '', { force: true });
    } else {
      const phrase = MASCOT_TAP_PHRASES[mascotTapSeq % MASCOT_TAP_PHRASES.length];
      mascotTapSeq += 1;
      spawnFX(phrase, '', { force: true });
    }
    if (window.MASCOT_API && window.MASCOT_API.react) window.MASCOT_API.react('speech');
    renderHUD();
    syncDrawerInPlace();
    evaluateOnboarding();
    saveState();
  });

  let lastCommentAt = 0;
  let lastRuleKey = '';

  function buildSemanticRemark(kind) {
    const fac = getFactory();
    const logis = getLogistics();
    const dailyCost = calcDailyCost(state);
    const cap = getLogisticsCapacity(state);
    const cashDays = dailyCost > 0 ? Math.max(0, Math.floor(state.cash / dailyCost)) : 99;
    const isPoke = kind === 'angry_poke' || kind === 'roast_poke';
    const isAuto = kind === 'tick_auto' || kind === 'bored_auto' || kind === 'sad_auto' || kind === 'goofy_auto';
    const pd = primaryDrop();

    const issues = [];

    if (state.botAttackTicks > 0) {
      const dName = pd ? `«${pd.name}»` : 'дроп';
      issues.push({
        key: 'bot_attack',
        sev: 100,
        text: `На ${dName} зашли боты-перекупы — осталось ${state.botAttackTicks} тик(а). Нажми «Забанить ботов», чтобы спасти тираж и комьюнити.`
      });
    }

    if (state.cash < 140000 || cashDays <= 6) {
      issues.push({
        key: 'low_cash',
        sev: 90,
        text: pd
          ? `В кассе ${fmtShort(state.cash)} — при расходе ${fmtShort(dailyCost)}/день запаса хватит на ${cashDays} дн. Вся ставка сейчас на продажи «${pd.name}».`
          : `Бюджет просел до ${fmtShort(state.cash)} (расход ${fmtShort(dailyCost)}/день). Запусти новый дроп во вкладке «Дропы» или возьми заказ в «Сводке».`
      });
    }

    if (state.burnout >= CFG.threats.burnout) {
      issues.push({
        key: 'burnout',
        sev: 82,
        text: `Усталость команды достигла ${state.burnout}% (${fac.name}, ${state.designers} чел.). Открой «Студию» и дай команде передышку, иначе упадёт качество.`
      });
    }

    const overPriced = activeDrops().find((d) => d.isBadOverprice);
    if (overPriced) {
      issues.push({
        key: 'overprice',
        sev: 78,
        text: `Ценник ${fmtMoney(overPriced.price)} на «${overPriced.name}» оказался слишком высоким — покупатели обходят дроп стороной.`
      });
    }

    if (state.deliveryQueue >= Math.max(25, cap * 2)) {
      issues.push({
        key: 'delivery_backlog',
        sev: 72,
        text: `В очереди «${logis.name}» скопилось ${state.deliveryQueue} посылок (мощность ${cap}/день). Открой «Доставку» и разгрузи заказы, пока не просело комьюнити.`
      });
    }

    if (state.loyalty <= 40 || state.quality <= 48) {
      issues.push({
        key: 'reputation_low',
        sev: 68,
        text: `Репутация бренда в зоне риска: комьюнити ${state.loyalty}%, качество ${state.quality}%. Сфокусируйся на чистом пошиве и аккуратных релизах.`
      });
    }

    // Честная память о «ложках дёгтя» и цене успеха прямо в моменте
    const curFlags = state.flags || [];
    if (curFlags.includes('silent_defect') || curFlags.includes('gray_contractor')) {
      issues.push({
        key: 'scar_quality',
        sev: 54,
        text: 'Последствия срезанного угла всё ещё висят над качеством студии. Покупатели замечают мелочи — держи приёмку жёстче.'
      });
    } else if (curFlags.includes('complacency_trap') || curFlags.includes('copycat_war')) {
      issues.push({
        key: 'scar_cost',
        sev: 52,
        text: 'Старый конфликт или кабальный договор до сих пор тянет расходы вверх — расслабляться рано.'
      });
    } else if (state.hype >= 80 && (state.dropsCompleted || 0) >= 1) {
      issues.push({
        key: 'price_of_hype',
        sev: 42,
        text: `Хайп ${state.hype}% — тебя уже видят все, включая поддельщиков и перекупов. Вопрос не в росте, а в том, чем ты готов за него заплатить.`
      });
    } else if (state.cash >= 2200000 && state.burnout < 35) {
      issues.push({
        key: 'price_of_wealth',
        sev: 40,
        text: `В кассе ${fmtShort(state.cash)}. Когда денег много, главная опасность — расслабиться и подписать лишнее.`
      });
    } else if (state.loyalty >= 82) {
      issues.push({
        key: 'price_of_cult',
        sev: 38,
        text: `Комьюнити ${state.loyalty}% — ядро любит тебя так сильно, что уже ревнует к каждому новому покупателю.`
      });
    }

    if (state.hype >= CFG.bots.minHype && !state.botShield) {
      issues.push({
        key: 'no_shield',
        sev: 60,
        text: `Хайп уже ${state.hype}%, а защиты от ботов нет. Зайди в «Бренд» и включи анти-бота до следующего релиза.`
      });
    }

    if (!state.crafting && activeDrops().length === 0 && state.day >= 3) {
      issues.push({
        key: 'idle',
        sev: 55,
        text: `День ${state.day}: в цеху тишина, а аренда и команда забирают ${fmtShort(dailyCost)}/день. Открой «Дропы», чтобы запустить новый пошив.`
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

    let key = chosen ? chosen.key : 'healthy';
    let text = '';

    if (chosen) {
      text = chosen.text;
    } else if (state.crafting && isPoke) {
      key = 'crafting_poke';
      const pName = state.craftTarget?.name || 'новый дроп';
      text = `В цеху кипит работа: «${pName}» готов на ${Math.round(state.craftProgress)}%. Скоро выходим на витрину.`;
    } else if (pd) {
      key = 'active_drop';
      text = isPoke
        ? `«${pd.name}» сейчас в эфире: осталось ${pd.left} из ${pd.total} шт., в очереди доставки ${state.deliveryQueue}.`
        : `Дроп «${pd.name}» уверенно расходится (${pd.left} шт. осталось), заказы уходят курьерам.`;
    } else {
      const td = state.profile?.targetDays || CFG.deadlines.defaultDays;
      text = isPoke
        ? `День ${state.day} из ${td}. В кассе ${fmtShort(state.cash)}, хайп ${state.hype}%, комьюнити ${state.loyalty}%. Всё под контролем.`
        : `Спокойная смена, день ${state.day}. Можно спокойно подготовить следующий дроп или проверить цели этапа.`;
    }

    lastRuleKey = key;
    return text;
  }

  function maybeProactiveRoast() {
    const now = performance.now();
    if (now - lastCommentAt < 9000 || Date.now() < bubbleLockUntil || state.gameOver || state.activeEvent || state.activeDialogue) return;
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

  const uiPauseReasons = new Set();
  let uiPauseSavedSpeed = 0;

  function pauseForUi(reason) {
    if (!reason) return;
    if (uiPauseReasons.size === 0 && state.speed > 0 && !state.gameOver && !state.activeEvent && !state.activeDialogue) {
      uiPauseSavedSpeed = state.speed;
      setSpeed(0);
    }
    uiPauseReasons.add(reason);
  }

  function resumeFromUi(reason) {
    if (!reason) return;
    uiPauseReasons.delete(reason);
    if (uiPauseReasons.size === 0 && uiPauseSavedSpeed > 0) {
      const restore = uiPauseSavedSpeed;
      uiPauseSavedSpeed = 0;
      if (!state.gameOver && !state.activeEvent && !state.activeDialogue && state.speed === 0) {
        setSpeed(restore);
      }
    }
  }

  function setSpeed(s) {
    if (s > 0 && (state.activeEvent || state.activeDialogue)) {
      const actEl = $('#bubble-actions');
      const hasVisibleActions = actEl && !actEl.classList.contains('hidden') && actEl.querySelectorAll('button').length > 0;
      if (!hasVisibleActions) {
        if (state.activeDialogue) {
          const liveDlg = (DATA.dialogues || []).find((d) => d.id === state.activeDialogue.id);
          if (liveDlg) renderDialogueInBubble();
          else state.activeDialogue = null;
        } else if (state.activeEvent) {
          const liveEv = DATA.semanticEvents.find((e) => e.id === state.activeEvent.id);
          if (liveEv) triggerSemanticEvent(liveEv, true);
          else state.activeEvent = null;
        }
      }
    }
    if (s > 0 && (isRunLocked() || state.activeEvent || state.activeDialogue)) {
      if (state.activeEvent || state.activeDialogue) spawnFX('СНАЧАЛА ВЫБОР');
      s = 0;
    }
    state.speed = s;
    [0, 1, 2].forEach((n) => $(`#spd-${n}`).classList.toggle('active', n === s));
    if (timer) clearInterval(timer);
    const tickMap = CFG.pacing?.tickMs || { 1: 3800, 2: 1850 };
    if (s > 0) timer = setInterval(tick, tickMap[s] || 3800);
  }

  $('#spd-0').addEventListener('click', () => { uiPauseSavedSpeed = 0; playSfx('speed', { speed: 0 }); setSpeed(0); });
  $('#spd-1').addEventListener('click', () => { uiPauseSavedSpeed = 0; playSfx('speed', { speed: 1 }); setSpeed(1); });
  $('#spd-2').addEventListener('click', () => { uiPauseSavedSpeed = 0; playSfx('speed', { speed: 2 }); setSpeed(2); evaluateOnboarding(); });

  const soundBtn = $('#btn-sound');
  const audioPopover = $('#audio-popover');
  const sfxToggleBtn = $('#btn-sfx-toggle');
  const sfxStateEl = $('#sfx-state');
  const bgmMuteBtn = $('#btn-bgm-mute');
  const bgmStateEl = $('#bgm-state');
  const bgmVolLabel = $('#bgm-vol-label');
  const bgmDownBtn = $('#btn-bgm-down');
  const bgmUpBtn = $('#btn-bgm-up');
  const bgmTrackEl = $('#bgm-track');
  const bgmPrevBtn = $('#btn-bgm-prev');
  const bgmNextBtn = $('#btn-bgm-next');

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
    if (bgmTrackEl && window.SOUND_API.getBgmTrack) {
      const t = window.SOUND_API.getBgmTrack();
      bgmTrackEl.textContent = `${t.name} · ${t.index + 1}/${t.count}`;
    }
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
  if (bgmPrevBtn) {
    bgmPrevBtn.addEventListener('click', () => {
      if (!window.SOUND_API) return;
      window.SOUND_API.stepBgmTrack(-1);
      syncBgmBtn();
    });
  }
  if (bgmNextBtn) {
    bgmNextBtn.addEventListener('click', () => {
      if (!window.SOUND_API) return;
      window.SOUND_API.stepBgmTrack(1);
      syncBgmBtn();
    });
  }

  document.documentElement.setAttribute('data-theme', 'dark');

  // ── ENDINGS + DYNAMIC .SOLUTIONS PASSPORT ─────────────────────────────
  function resolveEnding(s = state) {
    const sorted = [...DATA.endings].sort((a, b) => b.priority - a.priority);
    return sorted.find((e) => e.match(s)) || DATA.endings.find((e) => e.id === 'season_archive') || DATA.endings[DATA.endings.length - 1];
  }

  function passportClamp(v, min = 0, max = 100) {
    return Math.max(min, Math.min(max, v));
  }

  function passportEvaluation(s = state, ending = null) {
    const G = CFG.passportScore || {};
    const W = G.weights || { stage: 22, brand: 26, economy: 22, operations: 18, narrative: 12 };
    const bands = G.thresholds || [
      { grade: 'S+', min: 93 }, { grade: 'S', min: 85 }, { grade: 'A', min: 71 },
      { grade: 'B', min: 57 }, { grade: 'C', min: 43 }, { grade: 'D', min: 27 }, { grade: 'F', min: 0 }
    ];
    const lim = CFG.limits;
    const diff = getDifficulty(s);
    const targetDays = s.profile?.targetDays || CFG.deadlines.defaultDays;
    const sys = s.sys || {};
    const dropsCompleted = s.dropsCompleted || 0;
    const dropsSold = s.dropsSold || 0;
    const seasonDone = s.seasonEnded || s.deathCause === 'season_end' || s.deathCause === 'deadline' || (s.gameOver && s.day >= targetDays);

    let stageScore = 0;
    if (s.won) {
      stageScore = 100;
    } else {
      const idx = Math.min(Math.max(s.stageIdx || 0, 0), STAGES.length - 1);
      const st = STAGES[idx];
      const done = st ? st.goals.filter((g) => g.check(s)).length : 0;
      const frac = st && st.goals.length ? done / st.goals.length : 0;
      stageScore = passportClamp(((idx + frac) / STAGES.length) * 100);
    }

    const loyaltyPenaltyBelow = G.loyaltyPenaltyBelow ?? 45;
    const brandScore = passportClamp(
      s.hype * 0.3 + s.quality * 0.3 + s.loyalty * 0.4 -
      (s.loyalty < loyaltyPenaltyBelow ? (loyaltyPenaltyBelow - s.loyalty) * (G.loyaltyPenaltyPerPoint ?? 0.9) : 0)
    );
    const cappedBrand = (s.loyalty <= lim.minLoyalty || s.deathCause === 'exile') ? Math.min(brandScore, 26) : brandScore;

    const insolvent = s.cash < lim.bankruptCash || s.deathCause === 'bankrupt';
    const cashTerm = insolvent ? 0 : passportClamp((G.cashBase ?? 40) + (s.cash - diff.startCash) / (G.cashPerPoint ?? 100000), 0, 100);
    const throughput = insolvent ? 0 : passportClamp(
      dropsCompleted * (G.throughputDrop ?? 10) +
      dropsSold / (G.throughputSoldDiv ?? 24) +
      (s.b2bCount || 0) * (G.throughputB2B ?? 8) +
      (sys.proposalsAccepted || 0) * (G.throughputProposal ?? 6),
      0,
      100
    );
    const economyScore = insolvent ? 0 : passportClamp(cashTerm * (G.cashTermWeight ?? 0.55) + throughput * (G.throughputWeight ?? 0.45));

    let opsScore = 100;
    const burnoutPenaltyStart = G.burnoutPenaltyStart ?? 70;
    if (s.burnout > burnoutPenaltyStart) opsScore -= Math.min(42, (s.burnout - burnoutPenaltyStart) * (G.burnoutPenaltyPerPoint ?? 1.1));
    if (s.deliveryQueue > 0) opsScore -= Math.min(G.queuePenaltyCap ?? 26, s.deliveryQueue / (G.queuePenaltyDiv ?? 5));
    if (s.overloadDays > 0) opsScore -= Math.min(G.overloadPenaltyCap ?? 30, s.overloadDays * (G.overloadPenalty ?? 6));
    opsScore -= Math.min(G.overpricePenaltyCap ?? 30, (sys.overpriceFails || 0) * (G.overpricePenalty ?? 9));
    const qualityLow = G.qualityLow ?? 64;
    if (s.quality < qualityLow) opsScore -= Math.min(G.qualityPenaltyCap ?? 28, (qualityLow - s.quality) * (G.qualityPenaltyPerPoint ?? 0.7));
    opsScore += Math.min(G.qualityStreakBonusCap ?? 12, (sys.qualityStreak || 0) * (G.qualityStreakBonus ?? 4));
    if ((sys.factoriesUsed || []).length >= 2) opsScore += G.multiFactoryBonus ?? 8;
    opsScore += Math.min(G.mopedBonusCap ?? 10, (sys.mopedDelivered || 0) / (G.mopedBonusDiv ?? 45));
    if (s.botShield) opsScore += G.shieldBonus ?? 6;
    opsScore = passportClamp(opsScore);
    if (s.burnout >= lim.maxBurnout || s.deathCause === 'burnout') opsScore = Math.min(opsScore, 28);
    if (s.loyalty <= lim.minLoyalty || s.deathCause === 'exile') opsScore = Math.min(opsScore, 55);
    if (insolvent) opsScore = Math.min(opsScore, 40);

    const dna = s.brand?.dna || {};
    const dnaVals = DATA.dnaAxes.map((k) => dna[k] || 50);
    const dnaSpread = Math.max(...dnaVals) - Math.min(...dnaVals);
    const arcDepth = Math.min(18, ((s.story && Array.isArray(s.story.arcLog)) ? s.story.arcLog.length : 0) * 2);
    const narrativeScore = passportClamp(
      (G.narrativeBase ?? 34) +
      ((s.flags || []).length * (G.narrativePerFlag ?? 6)) +
      arcDepth +
      (s.won ? (G.narrativeWonBonus ?? 18) : 0) +
      (dnaSpread * (G.narrativeDnaSpread ?? 0.35)) +
      (seasonDone && !s.won ? (G.narrativeSeasonBonus ?? 4) : 0)
    );

    const parts = { stage: stageScore, brand: cappedBrand, economy: economyScore, operations: opsScore, narrative: narrativeScore };
    const score = passportClamp(
      (stageScore * W.stage + cappedBrand * W.brand + economyScore * W.economy + opsScore * W.operations + narrativeScore * W.narrative) / 100,
      0,
      100
    );
    let grade = bands.length ? bands[bands.length - 1].grade : 'F';
    for (const band of bands) {
      if (score >= band.min) {
        grade = band.grade;
        break;
      }
    }
    const cap = G.badEndingGradeCap || 'C';
    if (ending && ending.tier === 'bad' && cap) {
      const order = ['F', 'D', 'C', 'B', 'A', 'S', 'S+'];
      if (order.indexOf(grade) > order.indexOf(cap)) grade = cap;
    }
    const labels = { stage: 'этапы', brand: 'бренд', economy: 'экономика', operations: 'операции', narrative: 'нарратив' };
    const strong = Object.entries(parts).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([k, v]) => `${labels[k]} ${Math.round(v)}`).join(' · ');
    const weak = Object.entries(parts).sort((a, b) => a[1] - b[1]).slice(0, 2).map(([k, v]) => `${labels[k]} ${Math.round(v)}`).join(' · ');
    return { score: Math.round(score * 10) / 10, grade, parts, summary: `Баланс сезона ${Math.round(score)}/100: сильные — ${strong}; просели — ${weak}.` };
  }

  function calcPassportGrade(s, ending) {
    return passportEvaluation(s, ending).grade;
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
    '₽': [[[1,14],[1,0],[6,0],[9,2],[9,5],[6,7],[1,7]], [[0,10],[7,10]]],
    ',': [[[4,12],[5.2,12],[4.2,15]]],
    '!': [[[4.5,0],[4.5,9]], [[4,12.5],[5.2,12.5],[5.2,13.8],[4,13.8],[4,12.5]]],
    '?': [[[1,3],[3,0],[7,0],[9,3],[9,5],[4.5,8],[4.5,10]], [[4,12.5],[5.2,12.5],[5.2,13.8],[4,13.8],[4,12.5]]],
    '_': [[[0,14],[9,14]]],
    "'": [[[4.5,0],[4.5,4]]],
    '«': [[[4,4],[1,7],[4,10]], [[8,4],[5,7],[8,10]]],
    '»': [[[1,4],[4,7],[1,10]], [[5,4],[8,7],[5,10]]]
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
      const hideLayers = new Set(['R  Outlines', 'Shape Layer 3', 'Shape Layer 4']);
      const surname = String(payload.surname || '').trim();
      const hasSurname = surname.length > 0;
      const firstName = String(payload.nick || 'ANON').trim() || 'ANON';
      const ceoY = hasSurname ? 50 : 40;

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
          if (!hasSurname) {
            layer.hd = true;
            return layer;
          }
          const surnameScale = Math.min(0.95, 165 / Math.max(1, surname.length * 12.2));
          return makeLottieVectorTextLayer(layer, surname, surnameScale, inkRgb, 1.85, { align: 'left', x: -58, y: -15, tStart: 70, tEnd: 106 });
        }
        if (layer.nm === 'NAME Outlines') {
          const nameY = hasSurname ? 18 : 2;
          const nameScale = Math.min(hasSurname ? 0.95 : 1.05, 165 / Math.max(1, firstName.length * 12.2));
          return makeLottieVectorTextLayer(layer, firstName, nameScale, inkRgb, 1.85, { align: 'left', x: -58, y: nameY, tStart: hasSurname ? 78 : 70, tEnd: hasSurname ? 114 : 106 });
        }
        if (layer.nm === 'Shape Layer 5') {
          layer.ks.p = { a: 0, k: [-47, ceoY + 2, 0] };
          const strokeItem = (layer.shapes?.[0]?.it || []).find((it) => it.ty === 'st');
          if (strokeItem && strokeItem.c) strokeItem.c = { a: 0, k: [...inkRgb, 1] };
          return layer;
        }
        if (layer.nm === 'CEO Outlines') {
          refLayer = layer;
          const ceoText = `CEO · ${payload.grade}`;
          const ceoScale = Math.min(0.72, 130 / Math.max(1, ceoText.length * 12.2));
          return makeLottieVectorTextLayer(layer, ceoText, ceoScale, inkRgb, 1.5, { align: 'left', x: -24, y: ceoY, tStart: 86, tEnd: 122 });
        }
        return layer;
      });

      if (refLayer) {
        const statsY = hasSurname ? 74 : 66;
        const statsText = `${payload.shortDays} · ${payload.cashText} · H${payload.hype} Q${payload.quality} C${payload.loyalty}`;
        const statsScale = Math.min(0.38, 165 / Math.max(1, statsText.length * 12.2));
        const statsLayer = makeLottieVectorTextLayer(
          refLayer,
          statsText,
          statsScale,
          mutedRgb,
          1.0,
          { align: 'left', x: -58, y: statsY, tStart: 94, tEnd: 130 }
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
    const surname = String(payload.surname || '').trim();
    const fullName = surname ? `${surname} ${payload.nick}` : payload.nick;
    const sigHtml = payload.signature
      ? `<img class="pp-fb-sig" src="${payload.signature}" alt="Подпись" />`
      : `<span>${fullName}</span>`;
    box.innerHTML = `
      <div class="pp-fallback-card">
        <div class="pp-fb-top">
          <span>.SOLUTIONS PASSPORT · ${payload.serial}</span>
          <span class="pp-fb-grade">CEO · ${payload.grade}</span>
        </div>
        <div>
          <div class="pp-fb-title">${fullName}</div>
          <div class="pp-fb-sub">${payload.endingTitle} · ${payload.daysText}</div>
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
        renderer: lottieRenderer(),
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

  function resolveSeasonQuestion(s = state) {
    const list = (DATA && DATA.seasonQuestions) || [];
    for (const q of list) {
      try {
        if (q && typeof q.match === 'function' && q.match(s)) return q.text;
      } catch (_) {}
    }
    return 'Что для тебя сейчас важнее — масштаб, скорость или верность первой идее?';
  }

  function buildSeasonMirror(s = state) {
    const f = new Set(s.flags || []);
    const st = ensureStory(s);
    const epilogues = (DATA && DATA.seasonEpilogues) || [];
    const ep = epilogues.find((x) => {
      try { return typeof x.match === 'function' && x.match(s); } catch (_) { return false; }
    }) || {
      kicker: 'Зеркало сезона',
      title: 'Твой сезон .solutions',
      thesis: 'Настоящее решение — это то, чем ты готов заплатить за верность себе, когда ставки выросли.'
    };

    const facts = [];
    // 1. Люди и отношения
    const chars = ensureCharacters(s);
    const cDefs = (DATA && DATA.characters) || {};
    const metEntries = Object.entries(chars)
      .filter(([id, c]) => c && c.met && cDefs[id])
      .map(([id, c]) => ({
        id,
        name: cDefs[id].name || id,
        trust: Number(c.trust) || 0,
        respect: Number(c.respect) || 0,
        tension: Number(c.tension || c.friction) || 0,
        talked: Number(c.talkedCount) || 0,
        betrayed: Boolean(c.betrayed),
        score: Math.abs(Number(c.trust) || 0) * 2 + Math.abs(Number(c.respect) || 0) + (Number(c.talkedCount) || 0)
      }))
      .sort((a, b) => b.score - a.score);

    const bestAlly = [...metEntries].sort((a, b) => (b.trust + b.respect) - (a.trust + a.respect))[0];
    const hardestRival = [...metEntries].sort((a, b) => (a.trust - a.tension) - (b.trust - b.tension))[0];
    if (bestAlly && (bestAlly.trust + bestAlly.respect) >= 1) {
      facts.push({
        label: 'Кто остался рядом',
        text: `${bestAlly.name} прошёл этот сезон на твоей стороне (доверие ${bestAlly.trust >= 0 ? '+' : ''}${bestAlly.trust}).`
      });
    } else if (hardestRival && (hardestRival.betrayed || hardestRival.trust < 0 || hardestRival.tension >= 2)) {
      facts.push({
        label: 'Цена дистанции',
        text: `С ${hardestRival.name} разговор так и остался напряжённым — отношения пришлось принести в жертву темпу.`
      });
    } else {
      facts.push({
        label: 'Люди вокруг',
        text: metEntries.length
          ? `Ты встретил ${metEntries.length} ключевых людей сцены, но держал всех на рабочей дистанции.`
          : 'Ты почти никого не подпустил близко — сезон прошёл в одиночной обороне.'
      });
    }

    // 2. Компромиссы / «ложки дёгтя» и крупные повороты сезона
    const scars = [];
    if (f.has('silent_defect')) scars.push('партия со смещённой биркой молча');
    if (f.has('gray_contractor')) scars.push('серый подрядчик ради скорости');
    if (f.has('complacency_trap')) scars.push('эксклюзив, подписанный не читая');
    if (f.has('copycat_war')) scars.push('публичная война с копиями');
    if (f.has('cult_gatekept')) scars.push('закрытый вход для новых людей');
    if (f.has('shark_trap')) scars.push('кабальная оговорка с фондом');
    if (f.has('took_bank_b2b')) scars.push('крупный контракт с ihavefabrics');
    if (f.has('invested')) scars.push('венчурная доля в бренде');
    if (f.has('retail_sellout')) scars.push('выход в массовый ритейл');
    if (f.has('piero_departed')) scars.push('уход Piero из студии');
    if (f.has('buzzer_split')) scars.push('разрыв с Buzzer');
    if (f.has('samuel_schism')) scars.push('раскол фан-чата Samuel');
    if (f.has('billie_expose')) scars.push('расследование Billie');
    if (f.has('havelock_court_war')) scars.push('судебная война с Havelock');
    if (f.has('delilah_exile')) scars.push('разрыв с галереей Delilah');

    const proudMarks = [];
    if (f.has('refused_bank')) proudMarks.push('отказ от ihavefabrics');
    if (f.has('buzzer_legacy') || f.has('buzzer_master_line')) proudMarks.push('союз с цехом Buzzer');
    if (f.has('piero_partner') || f.has('piero_colead')) proudMarks.push('партнёрство с Piero');
    if (f.has('museum_collab') || f.has('delilah_biennale')) proudMarks.push('признание арт-среды');
    if (f.has('atelier_signed')) proudMarks.push('собственное ателье');

    if (scars.length) {
      facts.push({
        label: 'Компромиссы и цена сезона',
        text: `Когда давление выросло, ты выбрал: ${scars.join(', ')}.`
      });
    } else if (proudMarks.length) {
      facts.push({
        label: 'На чём ты удержался',
        text: `Ты прошёл сезон без «тихих» компромиссов. Опоры бренда: ${proudMarks.join(', ')}.`
      });
    } else if ((s.dropsCompleted || 0) >= 1) {
      facts.push({
        label: 'Выдержанный курс',
        text: 'Ты ни разу не срезал угол ради быстрой выгоды — ни один «тихий брак» или серый обход не вошёл в историю бренда.'
      });
    }

    // 3. Реальный результат и ДНК
    const dna = s.brand?.dna || { underground: 50, craft: 50, avantgarde: 50, media: 50 };
    const topDnaEntry = Object.entries(dna).sort((a, b) => b[1] - a[1])[0];
    const dnaLabel = topDnaEntry ? ((DATA.dnaLabels && DATA.dnaLabels[topDnaEntry[0]]) || topDnaEntry[0]) : 'Баланс';
    facts.push({
      label: 'Что на самом деле построило бренд',
      text: `${dnaLabel} (${topDnaEntry ? topDnaEntry[1] : 50}%) · завершено дропов: ${s.dropsCompleted || 0} · касса: ${fmtShort(s.cash)} · усталость: ${s.burnout || 0}%.`
    });

    // 4. «Эпилог одной вещью» — уникальный голос каждого ключевого NPC
    const lastProdObj = s.lastProdId && Array.isArray(DATA.products) ? DATA.products.find((p) => p.id === s.lastProdId) : null;
    const firstItem = st.firstDropName || (lastProdObj && lastProdObj.name) || (s.activeDrops && s.activeDrops[0]?.name) || '';
    const hasCompleted = (s.dropsCompleted || 0) >= 1;
    const epSpeaker = bestAlly || metEntries[0] || { id: 'community_voice', name: 'Samuel', trust: 0 };
    const clean = scars.length === 0;
    const voiceByChar = {
      factory_boss: () => hasCompleted && firstItem
        ? (clean
          ? `«Я вывернул твой первый ${firstItem} наизнанку — каждый шов на месте. За такие партии не стыдно ни передо мной, ни перед дочерью».`
          : `«Помню, как мы кроили ${firstItem}. Ткань тогда была честнее, чем некоторые решения в конце сезона. Ремесло такое не забывает».`)
        : '«Стол раскроя чистый, только лекала лежат в папке. Жаль, что мы не успели дошить первую настоящую вещь».',
      community_voice: () => hasCompleted && firstItem
        ? (clean
          ? `«Я всё ещё ношу ${firstItem} из самого начала — и в чате до сих пор никто не спросил, не продался ли бренд».`
          : `«Я всё ещё держу ${firstItem} в шкафу. В ней чувствуется, с чего всё начиналось — но под конец в чате уже спорили, та ли это марка».`)
        : '«В чате всё ещё закреплён первый тизер. Люди ждали, когда идея станет вещью — и эта пауза запомнится».',
      lead_designer: () => hasCompleted && firstItem
        ? (clean
          ? `«Я достал ночной скетчбук, с которого родился ${firstItem}. Ты дал мне не просто срок — ты дал право не халтурить».`
          : `«В черновиках до сих пор лежит первый эскиз ${firstItem}. В какой-то момент мы перестали спорить о форме и начали считать только скорость».`)
        : '«На стене студии всё ещё висит первый мудборд. Мы успели придумать характер, но не успели его прожить».',
      gallery_curator: () => hasCompleted && firstItem
        ? (clean
          ? `«${firstItem} висит в закрытом архиве зала. В ней нет позы — только точная форма и выдержка».`
          : `«Я оставила ${firstItem} как пример того, как легко сильная вещь теряет тишину, когда вокруг становится слишком шумно».`)
        : '«Пустой зал всё ещё ждёт вашу первую завершённую работу. Иногда замысел сильнее спешки».',
      courier_captain: () => hasCompleted && firstItem
        ? `«Коробку с первым ${firstItem} я вёз сам в ночную смену. ${clean ? 'С тех пор ребята возят ваш бренд без лишних слов.' : 'Тогда все верили, что вы строите всерьёз — не растеряй это.'}»`
        : '«Термосумки так и простояли у входа. Когда пойдёт первая настоящая партия — маякни, выедем».',
      zine_editor: () => hasCompleted && firstItem
        ? (clean
          ? `«В моей черновой главе стоит ${firstItem}: редкий случай, когда за заголовком реально оказалась ткань, а не воздух».`
          : `«Я открыла старую заметку про ${firstItem}. Хорошее начало — но финал сезона задал слишком много неудобных вопросов».`)
        : '«Черновик колонки так и остался открытым. Я всё ещё не поняла, о чём на самом деле было .solutions».',
      angel_shark: () => hasCompleted && firstItem
        ? `«Первая партия ${firstItem} показала цифры, но цифры — лишь тень. ${clean ? 'Похоже, ты действительно умеешь держать курс без чужого поводка.' : 'Компромиссы в конце всегда видны в выписке — раньше, чем в чате.'}»`
        : '«В моей таблице осталась пустая строка. Иногда не войти в игру дешевле, чем войти без запаса».',
      reseller_broker: () => hasCompleted && firstItem
        ? `«${firstItem} до сих пор всплывает на вторичке. ${clean ? 'И люди его не сливают — держат для себя.' : 'Но после твоих манёвров спрос стал нервным, как на спекуляцию.'}»`
        : '«На вторичке пусто — перекупать было нечего. Для кого-то это даже плюс».',
      copycat_rival: () => hasCompleted && firstItem
        ? `«Когда появился ${firstItem}, я сразу понял, что этот силуэт будут повторять. ${clean ? 'Но оригинал так и остался недосягаемым.' : 'Только в конце ты сам начал спорить с копиями вместо того, чтобы уйти вперёд.'}»`
        : '«Копировать пока нечего — но если дойдёшь до релиза, посмотрим, выдержит ли твой крой рынок».',
      china_agent: () => hasCompleted && firstItem
        ? `«В Шэньчжэне ещё помнят спецификацию ${firstItem}. ${clean ? 'Белый стандарт всегда дороже в моменте — и дешевле в долгую.' : 'Когда режешь углы на партии, это всегда слышно по фурнитуре.'}»`
        : '«Линия так и ждала первый подтверждённый заказ. Смены не терпят долгих пауз».'
    };
    const epText = (voiceByChar[epSpeaker.id] || voiceByChar.community_voice)();

    return {
      kicker: ep.kicker,
      title: ep.title,
      thesis: ep.thesis,
      facts,
      epilogueWho: `${epSpeaker.name} · эпилог одной вещью`,
      epilogueText: epText
    };
  }

  function openSeasonMirrorModal({ openPassportAfter = false } = {}) {
    openPassportModal();
    return;
    const modal = $('#mirror-modal');
    if (!modal) {
      if (openPassportAfter) openPassportModal();
      return;
    }
    const m = buildSeasonMirror(state);
    const kEl = $('#mirror-kicker');
    const tEl = $('#mirror-title');
    const thEl = $('#mirror-thesis');
    const fEl = $('#mirror-facts');
    const eEl = $('#mirror-epilogue');
    if (kEl) kEl.textContent = m.kicker;
    if (tEl) tEl.textContent = m.title;
    if (thEl) thEl.textContent = m.thesis;
    if (fEl) {
      fEl.innerHTML = m.facts.map((item) => `
        <div class="mirror-fact">
          <span class="mirror-fact-label">${item.label}</span>
          <span>${item.text}</span>
        </div>
      `).join('');
    }
    if (eEl) {
      eEl.innerHTML = `
        <div class="mirror-epilogue-who">${m.epilogueWho}</div>
        <div class="mirror-epilogue-text">${m.epilogueText}</div>
      `;
    }
    modal.classList.remove('hidden');
    const ppBtn = $('#mirror-passport-btn');
    const clBtn = $('#mirror-close-btn');
    if (ppBtn) {
      ppBtn.onclick = () => {
        modal.classList.add('hidden');
        openPassportModal();
      };
    }
    if (clBtn) {
      clBtn.onclick = () => {
        modal.classList.add('hidden');
      };
    }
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
    const surname = (state.profile?.surname || '').trim();
    const targetDays = state.profile?.targetDays || CFG.deadlines.defaultDays;
    const timeStatus = state.day <= targetDays
      ? 'В СРОК'
      : (state.overtimeDays || 0) > 0
        ? `ОВЕРТАЙМ +${state.day - targetDays}`
        : `ПРОСРОЧКА +${state.day - targetDays}`;

    const t = ending.theme;
    modal.style.setProperty('--pp-bg', t.bg);
    modal.style.setProperty('--pp-card', t.card);
    modal.style.setProperty('--pp-ink', t.ink);
    modal.style.setProperty('--pp-muted', t.muted);
    modal.style.setProperty('--pp-accent', t.accent);
    modal.style.setProperty('--pp-foil', t.foil);
    modal.style.setProperty('--pp-foil-glow', `${t.accent}26`);

    const contBtn = $('#pp-continue');
    if (contBtn) contBtn.style.display = isRunLocked() ? 'none' : 'inline-flex';
    closePassportExportPreview();
    modal.classList.remove('hidden');
    const effectiveLimit = targetDays + (state.overtimeDays || 0);
    mountPassportLottie(t, {
      theme: t,
      serial,
      nick,
      surname,
      diffName: diff.name,
      endingTitle: ending.title,
      rank: ending.rank,
      grade,
      stamp: ending.stamp,
      daysText: (state.overtimeDays || 0) > 0
        ? `${state.day}/${effectiveLimit} дн. (${timeStatus})`
        : `${state.day}/${targetDays} дн. (${timeStatus})`,
      shortDays: (state.overtimeDays || 0) > 0
        ? `${state.day}/${effectiveLimit} ДН`
        : `${state.day}/${targetDays} ДН`,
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

  function isCapacitorNative() {
    const cap = window.Capacitor;
    if (!cap) return false;
    if (typeof cap.isNativePlatform === 'function') return Boolean(cap.isNativePlatform());
    return Boolean(cap.isNative);
  }

  async function openExternalUrl(rawUrl) {
    if (!rawUrl || typeof rawUrl !== 'string') return;
    const url = rawUrl.trim();
    if (url.startsWith('mailto:') || url.startsWith('tel:')) {
      window.location.href = url;
      return;
    }
    try {
      const browserPlugin = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Browser;
      if (browserPlugin && typeof browserPlugin.open === 'function') {
        await browserPlugin.open({ url });
        return;
      }
    } catch (_) {}
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  function blobToBase64(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const res = String(reader.result || '');
        const comma = res.indexOf(',');
        if (comma >= 0) resolve(res.slice(comma + 1));
        else reject(new Error('base64 encode failed'));
      };
      reader.onerror = () => reject(reader.error || new Error('FileReader error'));
      reader.readAsDataURL(blob);
    });
  }

  async function shareBlobViaCapacitor(blob, filename, title) {
    const fs = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Filesystem;
    const share = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Share;
    if (!fs || !share || typeof fs.writeFile !== 'function' || typeof share.share !== 'function') {
      return false;
    }
    try {
      const data = await blobToBase64(blob);
      const written = await fs.writeFile({
        path: filename,
        data,
        directory: 'CACHE'
      });
      const fileUri = written && written.uri ? written.uri : null;
      if (!fileUri) return false;
      await share.share({
        title: title || '.solutions',
        files: [fileUri]
      });
      return true;
    } catch (err) {
      if (err && /cancel/i.test(String(err.message || ''))) return true;
      return false;
    }
  }

  async function deliverExportBlob({ blob, filename, mimeType, shareTitle, showPreview, getActiveBlobUrl }) {
    if (isCapacitorNative()) {
      const sharedNatively = await shareBlobViaCapacitor(blob, filename, shareTitle);
      if (sharedNatively) return;
    }

    const file = typeof File !== 'undefined' ? new File([blob], filename, { type: mimeType }) : null;
    const mobile = isMobileDevice();

    if (mobile && file && navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: shareTitle });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
        // NotAllowedError (expired user gesture after async render) or WebView restriction -> show preview
      }
    }

    if (mobile && showPreview && showPreview(blob, filename, mimeType)) {
      const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
      const activeUrl = getActiveBlobUrl ? getActiveBlobUrl() : null;
      if (!isIOS && !isCapacitorNative() && activeUrl) {
        triggerDomDownload(activeUrl, filename);
      }
      return;
    }

    const url = URL.createObjectURL(blob);
    triggerDomDownload(url, filename);
    setTimeout(() => URL.revokeObjectURL(url), 60000);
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
  let activeExportBlob = null;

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
    activeExportBlob = null;
  }

  function showPassportExportPreview(blob, filename, mimeType) {
    closePassportExportPreview();
    const preview = $('#pp-export-preview');
    const img = $('#pp-export-img');
    const link = $('#pp-export-link');
    const shareBtn = $('#pp-export-share');
    const hint = $('#pp-export-hint');
    if (!preview || !img) return false;

    const blobUrl = URL.createObjectURL(blob);
    activeExportBlobUrl = blobUrl;
    activeExportBlob = blob;
    activeExportFile = typeof File !== 'undefined' ? new File([blob], filename, { type: mimeType }) : null;

    img.src = blobUrl;
    if (link) {
      if (isCapacitorNative()) {
        link.classList.add('hidden');
      } else {
        link.classList.remove('hidden');
        link.href = blobUrl;
        link.download = filename;
      }
    }
    if (shareBtn) {
      const canNativeShare = isCapacitorNative() && Boolean(window.Capacitor?.Plugins?.Share && window.Capacitor?.Plugins?.Filesystem);
      const canWebShare = Boolean(activeExportFile && navigator.share && navigator.canShare && navigator.canShare({ files: [activeExportFile] }));
      shareBtn.classList.toggle('hidden', !(canNativeShare || canWebShare));
    }
    if (hint && isCapacitorNative()) {
      hint.textContent = 'Нажмите «Поделиться / Сохранить», чтобы сохранить файл в галерею или отправить';
    }
    preview.classList.remove('hidden');
    return true;
  }

  async function deliverPassportBlob(blob, filename, mimeType) {
    return deliverExportBlob({
      blob,
      filename,
      mimeType,
      shareTitle: 'Паспорт .solutions',
      showPreview: showPassportExportPreview,
      getActiveBlobUrl: () => activeExportBlobUrl
    });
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
      const c = await svgToCanvasFrame(svg, 4096, null);
      const blob = await canvasToPngBlob(c);
      await deliverPassportBlob(blob, filename, 'image/png');
    } catch (_) {
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = prevText; }
    }
  }

  function encodeGif89a(frames, width, height, delayCs = 8) {
    // Adaptive 256-color palette via median-cut, sampled from all frames
    const totalPx = frames.length * width * height;
    const stride = Math.max(1, Math.ceil(totalPx / 160000));
    const samp = [];
    frames.forEach((rgba) => {
      for (let i = 0; i < rgba.length; i += 4 * stride) {
        samp.push(rgba[i], rgba[i + 1], rgba[i + 2]);
      }
    });
    const n = Math.floor(samp.length / 3);
    const palette = new Uint8Array(256 * 3);
    let usedColors = 0;
    if (n > 1) {
      const channelRange = (box) => {
        const mn = [255, 255, 255];
        const mx = [0, 0, 0];
        for (let i = 0; i < box.length; i += 1) {
          const o = box[i] * 3;
          for (let c = 0; c < 3; c += 1) {
            const v = samp[o + c];
            if (v < mn[c]) mn[c] = v;
            if (v > mx[c]) mx[c] = v;
          }
        }
        return [mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]];
      };
      const all = new Uint32Array(n);
      for (let i = 0; i < n; i += 1) all[i] = i;
      const boxes = [all];
      while (boxes.length < 256) {
        let best = -1;
        let bestVol = 0;
        let bestCh = 0;
        let bestLen = 1;
        for (let i = 0; i < boxes.length; i += 1) {
          const box = boxes[i];
          if (box.length < 2) continue;
          const r = channelRange(box);
          const vol = r[0] * r[1] * r[2];
          if (vol > bestVol || (vol === bestVol && box.length > bestLen)) {
            best = i;
            bestVol = vol;
            bestLen = box.length;
            bestCh = r.indexOf(Math.max(r[0], r[1], r[2]));
          }
        }
        if (best < 0 || bestVol === 0) break;
        const box = boxes[best];
        const sorted = Array.from(box).sort((a, b) => samp[a * 3 + bestCh] - samp[b * 3 + bestCh]);
        const half = sorted.length >> 1;
        boxes.splice(best, 1,
          Uint32Array.from(sorted.slice(0, half)),
          Uint32Array.from(sorted.slice(half)));
      }
      let pc = 0;
      boxes.forEach((box) => {
        if (pc >= 256) return;
        let sr = 0;
        let sg = 0;
        let sb = 0;
        for (let i = 0; i < box.length; i += 1) {
          const o = box[i] * 3;
          sr += samp[o];
          sg += samp[o + 1];
          sb += samp[o + 2];
        }
        const m = box.length || 1;
        palette[pc * 3] = Math.round(sr / m);
        palette[pc * 3 + 1] = Math.round(sg / m);
        palette[pc * 3 + 2] = Math.round(sb / m);
        pc += 1;
      });
      usedColors = pc;
    }
    for (let i = usedColors; i < 256; i += 1) {
      palette[i * 3] = palette[i * 3 + 1] = palette[i * 3 + 2] = 128;
    }

    const colorCache = new Map();
    const nearestIndex = (r, g, b) => {
      const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
      if (colorCache.has(key)) return colorCache.get(key);
      let bi = 0;
      let bd = Infinity;
      for (let i = 0; i < 256; i += 1) {
        const dr = r - palette[i * 3];
        const dg = g - palette[i * 3 + 1];
        const db = b - palette[i * 3 + 2];
        const d = dr * dr + dg * dg + db * db;
        if (d < bd) { bd = d; bi = i; }
      }
      colorCache.set(key, bi);
      return bi;
    };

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
        indexed[i] = nearestIndex(rgba[i * 4], rgba[i * 4 + 1], rgba[i * 4 + 2]);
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
    let loadAnim = null;
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = '<span id="pp-gif-load-icon" style="display:inline-block;width:20px;height:20px;vertical-align:middle;margin-right:6px;"></span>Рендер GIF...';
      const iconBox = $('#pp-gif-load-icon');
      if (iconBox && window.lottie) {
        try {
          if (!tourEmojiCache.tour_load) {
            const res = await fetch('assets/lottie/tour_load.json');
            if (res.ok) tourEmojiCache.tour_load = await res.json();
          }
          if (tourEmojiCache.tour_load) {
            loadAnim = window.lottie.loadAnimation({
              container: iconBox,
              renderer: lottieRenderer(),
              loop: true,
              autoplay: true,
              animationData: tourEmojiCache.tour_load
            });
          }
        } catch (_) {}
      }
    }
    try {
      const size = 1080;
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
      if (loadAnim) { try { loadAnim.destroy(); } catch (_) {} }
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
      if (isCapacitorNative() && activeExportBlob && activeExportFile) {
        const ok = await shareBlobViaCapacitor(activeExportBlob, activeExportFile.name, 'Паспорт .solutions');
        if (ok) return;
      }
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

  // ── AWARD TOAST NOTIFICATIONS ────────────────────────────────────────────
  const awardToastQueue = [];
  let awardToastShowing = false;

  function showAwardToast(ach) {
    if (!ach) return;
    awardToastQueue.push(ach);
    if (!awardToastShowing) processAwardToastQueue();
  }

  function processAwardToastQueue() {
    const host = $('#award-toast-host');
    if (!host || awardToastQueue.length === 0) {
      awardToastShowing = false;
      return;
    }
    awardToastShowing = true;
    const ach = awardToastQueue.shift();
    const toast = document.createElement('div');
    toast.className = 'award-toast';
    toast.innerHTML = `
      <div class="award-toast-body">
        <span class="award-toast-kicker">Награда${ach.reward ? ` · ${ach.reward}` : ''}</span>
        <span class="award-toast-title">${ach.title}</span>
      </div>
      <div class="award-toast-actions">
        <button type="button" class="award-toast-close" data-aw-close aria-label="Закрыть">✕</button>
      </div>
    `;
    host.appendChild(toast);

    let closed = false;
    const closeToast = () => {
      if (closed) return;
      closed = true;
      toast.classList.add('leaving');
      setTimeout(() => {
        toast.remove();
        processAwardToastQueue();
      }, 250);
    };

    const timer = setTimeout(closeToast, 5400);
    toast.querySelector('[data-aw-close]').addEventListener('click', () => {
      clearTimeout(timer);
      closeToast();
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

  let switchDockTab = () => {};

  function openSetupModal() {
    const modal = $('#setup-modal');
    if (!modal) return;
    switchDockTab('game');
    closeDrawer();
    setSpeed(0);
    initSignaturePad();

    const saved = loadProfile() || (state.profile && state.profile.started ? state.profile : null);
    if (saved) {
      if ($('#setup-nick')) $('#setup-nick').value = saved.nickname || '';
      if ($('#setup-surname')) $('#setup-surname').value = saved.surname || '';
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
      const surname = ($('#setup-surname')?.value || '').trim();
      const targetDays = Number($('#setup-days').value) || CFG.deadlines.defaultDays;
      const sigCanvas = $('#setup-sig-canvas');
      const signature = (sigCanvas && setupSigDirty) ? sigCanvas.toDataURL('image/png') : '';

      const profile = {
        nickname: nick,
        surname,
        difficulty: setupDiffId,
        targetDays,
        signature,
        signatureStrokes: setupSigDirty ? setupSigStrokes : [],
        started: true
      };
      saveProfile(profile);
      advanceStoryRunIndex();
      state = createInitialState(profile);
      saveState();
      $('#setup-modal').classList.add('hidden');
      switchDockTab('game');
      closeDrawer();
      window.scrollTo({ top: 0, behavior: 'auto' });
      setBubble('.solutions', `Контракт подписан, ${nick}. Цель: ${targetDays} дн. Выбирай первый дроп.`, '', true);
      renderHUD();
      replayMainStageEntrance();
      playSfx('reset');
      const askModal = $('#ob-ask-modal');
      if (askModal) {
        setSpeed(0);
        askModal.classList.remove('hidden');
        mountOnboardSticker();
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
    const catastrophic = state.deathCause === 'bankrupt' || (!state.deathCause && state.cash < CFG.limits.bankruptCash);
    const seasonEnd = state.deathCause === 'season_end' || state.deathCause === 'deadline';
    const reason = catastrophic
      ? `Кассовый разрыв: долги превысили ${fmtShort(CFG.limits.bankruptCash)}.`
      : seasonEnd
        ? (state.won ? 'Сезон завершён: все этапы пройдены.' : 'Сезон завершён: бренд уходит в архив.')
        : state.deathCause === 'burnout'
          ? `Выгорание достигло предела (${state.burnout}%) — студия встала.`
          : `Комьюнити отвернулось от бренда (Комьюнити <= ${CFG.limits.minLoyalty}%).`;
    setBubble(seasonEnd ? 'Сезон закрыт' : 'Бренд закрыт', `${reason} Нажмите кнопку сброса вверху, чтобы начать заново.`, `<button class="btn-mini" id="bubble-gameover-pp">Открыть паспорт</button>`, true);
    const goBtn = $('#bubble-gameover-pp');
    if (goBtn) goBtn.addEventListener('click', () => openSeasonMirrorModal({ openPassportAfter: true }));
  } else if (state.activeDialogue) {
    const liveDlg = (DATA.dialogues || []).find((d) => d.id === state.activeDialogue.id);
    if (liveDlg) {
      startDialogue(liveDlg, true);
    } else {
      state.activeDialogue = null;
      setSpeed(state.speed || 1);
    }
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
    if (header) new ResizeObserver(sync).observe(header);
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
      if (!el || (!el.contains(e.target) && e.target !== el)) return;
      e.preventDefault();
      vel += e.deltaY * 0.52;
      vel = Math.max(-38, Math.min(38, vel));
      if (!rafId) rafId = requestAnimationFrame(step);
    }, { passive: false });
  })();

  // ── Bottom Pill Dock & Full-Window Tabs ("На чай" / "Связаться") ──────
  (function initBottomDockTabs() {
    const dock = $('#bottom-dock');
    const winTea = $('#tab-window-tea');
    const winContact = $('#tab-window-contact');
    if (!dock || !winTea || !winContact) return;

    const windows = { tea: winTea, contact: winContact };
    const lottieSpecs = {
      tea: { host: $('#tea-lottie'), wrap: $('#tea-lottie-wrap'), dockHost: $('#dock-lottie-tea'), name: 'tea' },
      contact: { host: $('#contact-lottie'), wrap: $('#contact-lottie-wrap'), dockHost: $('#dock-lottie-contact'), name: 'contact' }
    };
    const lottieAnims = { tea: null, contact: null };
    let activeTab = 'game';
    let toastTimer = 0;
    switchDockTab = switchTab;

    const dockLottieAnims = {};
    const isMobilePerf = (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) || window.innerWidth <= 768;

    if (window.lottie) {
      Object.entries(lottieSpecs).forEach(([tabId, spec]) => {
        if (!spec.dockHost) return;
        spec.dockHost.innerHTML = '';
        dockLottieAnims[tabId] = window.lottie.loadAnimation({
          container: spec.dockHost,
          renderer: lottieRenderer(),
          loop: !isMobilePerf,
          autoplay: !isMobilePerf,
          ...lottieSourceOpts(spec.name)
        });
      });
    }

    // Конфиг реальных ссылок: заполните свои данные здесь или через window.SOLUTIONS_LINKS
    const channels = Object.assign({
      tea: [
        {
          id: 'gift',
          title: 'Подарок в Telegram',
          sub: '@k2rzen',
          url: 'https://t.me/k2rzen',
          external: true,
          widget: true
        }
      ],
      contact: [
        {
          id: 'telegram',
          title: 'Telegram',
          sub: '@k2rzen',
          url: 'https://t.me/k2rzen',
          external: true,
          widget: true
        },
        {
          id: 'instagram',
          title: 'Instagram',
          sub: '@ky2renzzz',
          url: 'https://www.instagram.com/ky2renzzz?lqvp=bjcxMWtibDhzdDF1',
          external: true,
          widget: true
        },
        {
          id: 'email',
          title: 'Email',
          sub: 'radkkoag@gmail.com',
          url: 'mailto:radkkoag@gmail.com',
          external: false,
          widget: true
        }
      ]
    }, window.SOLUTIONS_LINKS || {});

    const CHANNEL_ICONS = {
      gift: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="8" width="18" height="4" rx="1.5" stroke="currentColor" stroke-width="1.8"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" stroke="currentColor" stroke-width="1.8"/><path d="M12 8v13" stroke="currentColor" stroke-width="1.8"/><path d="M12 8c-1.5-2.5-4.5-2.5-4.5-.5S10.5 8 12 8zm0 0c1.5-2.5 4.5-2.5 4.5-.5S13.5 8 12 8z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
      telegram: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20.665 3.717l-17.73 6.837c-1.21.486-1.203 1.161-.222 1.462l4.552 1.42 10.532-6.645c.498-.303.953-.14.579.192l-8.533 7.701h-.002l.002.001-.314 4.692c.46 0 .663-.211.921-.46l2.211-2.15 4.599 3.397c.848.467 1.457.227 1.668-.785l3.019-14.228c.309-1.239-.473-1.8-1.282-1.434z" fill="currentColor"/></svg>',
      instagram: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="1.8"/><circle cx="17.2" cy="6.8" r="1.2" fill="currentColor"/></svg>',
      email: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3" stroke="currentColor" stroke-width="1.8"/><path d="M4.5 7l7.5 5.5L19.5 7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    };

    function showTabToast(text) {
      let toast = document.querySelector('.tab-toast');
      if (!toast) {
        toast = document.createElement('div');
        toast.className = 'tab-toast';
        document.body.appendChild(toast);
      }
      toast.textContent = text;
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        if (toast && toast.parentNode) toast.parentNode.removeChild(toast);
      }, 1900);
    }

    async function copyText(text, okMsg = 'Скопировано') {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text);
          showTabToast(okMsg);
          return;
        }
      } catch (_) {}
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        showTabToast(okMsg);
      } catch (_) {
        showTabToast('Не удалось скопировать');
      }
      document.body.removeChild(ta);
    }

    function renderChannelCards(container, items, emptyTitle, emptySub) {
      if (!container) return;
      container.innerHTML = '';
      if (!Array.isArray(items) || items.length === 0) {
        const card = document.createElement('div');
        card.className = 'tab-card';
        const info = document.createElement('div');
        info.className = 'tab-card-info';
        const title = document.createElement('div');
        title.className = 'tab-card-title';
        title.textContent = emptyTitle;
        const sub = document.createElement('div');
        sub.className = 'tab-card-sub muted';
        sub.textContent = emptySub;
        info.appendChild(title);
        info.appendChild(sub);
        card.appendChild(info);
        container.appendChild(card);
        return;
      }

      items.forEach((item) => {
        if (item.widget && item.url) {
          const widget = document.createElement('a');
          widget.className = 'tab-glass-row tab-widget-link';
          widget.href = item.url;
          if (item.external !== false) {
            widget.target = '_blank';
            widget.rel = 'noopener noreferrer';
          }
          widget.addEventListener('click', (e) => {
            playSfx('click');
            if (isCapacitorNative() && item.external !== false) {
              e.preventDefault();
              openExternalUrl(item.url);
            }
          });

          const info = document.createElement('span');
          info.className = 'tab-row-left';
          const title = document.createElement('span');
          title.className = 'tab-row-title';
          title.textContent = item.title || '';
          info.appendChild(title);
          if (item.sub) {
            const sub = document.createElement('span');
            sub.className = 'tab-row-sub muted';
            sub.textContent = item.sub;
            info.appendChild(sub);
          }

          const chevron = document.createElement('span');
          chevron.className = 'tab-row-chevron';
          chevron.setAttribute('aria-hidden', 'true');
          chevron.textContent = '›';

          widget.appendChild(info);
          widget.appendChild(chevron);
          container.appendChild(widget);
          return;
        }

        const card = document.createElement('div');
        card.className = 'tab-card';

        const info = document.createElement('div');
        info.className = 'tab-card-info';
        const title = document.createElement('div');
        title.className = 'tab-card-title';
        title.textContent = item.title || '';
        const sub = document.createElement('div');
        sub.className = 'tab-card-sub muted';
        sub.textContent = item.sub || '';
        info.appendChild(title);
        if (item.sub) info.appendChild(sub);
        card.appendChild(info);

        const actions = document.createElement('div');
        actions.className = 'tab-card-actions';
        if (item.copy) {
          const copyBtn = document.createElement('button');
          copyBtn.type = 'button';
          copyBtn.className = 'opt-pill tab-card-btn';
          copyBtn.textContent = 'Копировать';
          copyBtn.addEventListener('click', () => {
            playSfx('click');
            copyText(item.copy);
          });
          actions.appendChild(copyBtn);
        }
        if (item.url) {
          const link = document.createElement('a');
          link.className = 'btn-primary tab-card-btn';
          link.href = item.url;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          link.textContent = item.btnLabel || 'Открыть ↗';
          link.addEventListener('click', (e) => {
            playSfx('click');
            if (isCapacitorNative() && item.external !== false) {
              e.preventDefault();
              openExternalUrl(item.url);
            }
          });
          actions.appendChild(link);
        }
        card.appendChild(actions);
        container.appendChild(card);
      });
    }

    renderChannelCards(
      $('#tea-cards'),
      channels.tea,
      'Прямые реквизиты пока не добавлены',
      'Когда автор добавит ссылку (Boosty, Tribute, СБП или кошелёк), она появится здесь без посредников.'
    );
    renderChannelCards(
      $('#contact-cards'),
      channels.contact,
      'Прямые контакты пока не добавлены',
      'Когда автор укажет Telegram или почту в конфиге, здесь появится прямая кнопка связи.'
    );

    function ensureLottie(tabId) {
      const spec = lottieSpecs[tabId];
      if (!spec || !spec.host || !window.lottie) return;
      requestAnimationFrame(() => {
        if (activeTab !== tabId) return;
        if (!lottieAnims[tabId]) {
          spec.host.innerHTML = '';
          lottieAnims[tabId] = window.lottie.loadAnimation({
            container: spec.host,
            renderer: lottieRenderer(),
            loop: true,
            autoplay: true,
            ...lottieSourceOpts(spec.name)
          });
        } else {
          lottieAnims[tabId].goToAndPlay(0, true);
        }
      });
    }

    function syncDockButtons(tabId) {
      dock.querySelectorAll('.dock-tab').forEach((btn) => {
        const isCurrent = btn.dataset.tab === tabId;
        btn.classList.toggle('is-active', isCurrent);
        btn.setAttribute('aria-pressed', isCurrent ? 'true' : 'false');
      });
    }

    function switchTab(nextTab) {
      if (nextTab === activeTab) {
        if (nextTab !== 'game') switchTab('game');
        return;
      }

      const prevTab = activeTab;
      activeTab = nextTab;
      syncDockButtons(nextTab);

      if (prevTab !== 'game' && windows[prevTab]) {
        if (lottieAnims[prevTab]) lottieAnims[prevTab].pause();
        if (nextTab === 'game') {
          playSfx('drawerClose');
          hideModalSmooth(windows[prevTab]);
          if (CFG.pacing?.pauseOnTab) resumeFromUi('tab');
          const stage = $('.main-stage');
          if (stage) {
            stage.classList.remove('is-tab-return');
            void stage.offsetWidth;
            stage.classList.add('is-tab-return');
          }
        } else {
          if (windows[prevTab]._hideTimer) {
            clearTimeout(windows[prevTab]._hideTimer);
            windows[prevTab]._hideTimer = 0;
          }
          windows[prevTab].classList.remove('is-leaving', 'is-tab-switch');
          windows[prevTab].classList.add('hidden');
        }
      }

      if (nextTab !== 'game' && windows[nextTab]) {
        if (CFG.pacing?.pauseOnTab) pauseForUi('tab');
        if (dockLottieAnims[nextTab] && isMobilePerf) {
          dockLottieAnims[nextTab].goToAndPlay(0, true);
        }
        if (state.activeDrawer) closeDrawer();
        const win = windows[nextTab];
        if (win._hideTimer) {
          clearTimeout(win._hideTimer);
          win._hideTimer = 0;
        }
        win.classList.remove('is-leaving', 'is-tab-switch', 'hidden');
        if (prevTab !== 'game') {
          void win.offsetWidth;
          win.classList.add('is-tab-switch');
        }
        win.scrollTop = 0;
        playSfx('drawerOpen');
        ensureLottie(nextTab);
      }
    }

    dock.addEventListener('click', (e) => {
      const btn = e.target.closest('.dock-tab');
      if (!btn) return;
      switchTab(btn.dataset.tab || 'game');
    });

    Object.entries(windows).forEach(([tabId, win]) => {
      win.addEventListener('click', (e) => {
        if (e.target.closest('[data-close-tab]')) {
          switchTab('game');
        }
      });
      const spec = lottieSpecs[tabId];
      if (spec && spec.wrap) {
        spec.wrap.addEventListener('click', () => {
          playSfx('click');
          ensureLottie(tabId);
        });
      }
    });

    const PUBLIC_GAME_URL = 'https://ky2renzzz.github.io/solutions-sim/';
    const shareBtn = $('#btn-share-game');
    if (shareBtn) {
      shareBtn.addEventListener('click', () => {
        playSfx('click');
        const isLocalWebView = isCapacitorNative() || window.location.protocol === 'file:' || window.location.hostname === 'localhost';
        copyText(isLocalWebView ? PUBLIC_GAME_URL : window.location.href, 'Ссылка на игру скопирована');
      });
    }

    const diagBtn = $('#btn-copy-diag');
    if (diagBtn) {
      diagBtn.addEventListener('click', () => {
        playSfx('click');
        const theme = document.documentElement.getAttribute('data-theme') || 'dark';
        const diff = (state.difficulty || 'normal').toUpperCase();
        const report = [
          `.solutions // баг-репорт`,
          `День: ${state.day || 1}`,
          `Сложность: ${diff}`,
          `Тема: ${theme}`,
          `Экран: ${window.innerWidth}x${window.innerHeight}`
        ].join('\n');
        copyText(report, 'Отчёт скопирован');
      });
    }

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && activeTab !== 'game') {
        e.stopImmediatePropagation();
        switchTab('game');
      }
    }, true);
  })();

  // ── Capacitor Android Native Lifecycle, StatusBar & Hardware Back Button ──
  (function initCapacitorPlatform() {
    let simPausedForBg = false;

    function handleBgTransition(isBg) {
      if (isBg) {
        saveState();
        if (timer) {
          clearInterval(timer);
          timer = null;
          simPausedForBg = true;
        }
      } else if (simPausedForBg) {
        simPausedForBg = false;
        const setupOpen = $('#setup-modal') && !$('#setup-modal').classList.contains('hidden');
        const askOpen = $('#ob-ask-modal') && !$('#ob-ask-modal').classList.contains('hidden');
        if (!setupOpen && !askOpen && !tourActive && !isRunLocked() && !state.activeEvent && !state.activeDialogue && state.speed > 0) {
          setSpeed(state.speed);
        }
      }
    }

    document.addEventListener('visibilitychange', () => {
      handleBgTransition(document.hidden);
    });
    window.addEventListener('pagehide', () => {
      handleBgTransition(true);
    });

    if (!isCapacitorNative()) return;

    try {
      const statusBar = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.StatusBar;
      if (statusBar) {
        if (typeof statusBar.setOverlaysWebView === 'function') {
          statusBar.setOverlaysWebView({ overlay: false }).catch(() => {});
        }
        if (typeof statusBar.setStyle === 'function') {
          statusBar.setStyle({ style: 'DARK' }).catch(() => {});
        }
        if (typeof statusBar.setBackgroundColor === 'function') {
          statusBar.setBackgroundColor({ color: '#09090b' }).catch(() => {});
        }
      }
    } catch (_) {}

    try {
      const appPlugin = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
      if (!appPlugin || typeof appPlugin.addListener !== 'function') return;

      appPlugin.addListener('appStateChange', (appState) => {
        if (appState && typeof appState.isActive === 'boolean') {
          handleBgTransition(!appState.isActive);
        }
      });

      appPlugin.addListener('backButton', () => {
        if (typeof window.SOLUTIONS_CLOSE_APK_UPDATE === 'function' && window.SOLUTIONS_CLOSE_APK_UPDATE()) {
          return;
        }

        const dlModal = $('#download-modal');
        if (dlModal && !dlModal.classList.contains('hidden')) {
          const dlClose = $('#dl-close');
          if (dlClose) dlClose.click();
          return;
        }

        const ppModal = $('#passport-modal');
        if (ppModal && !ppModal.classList.contains('hidden')) {
          const ppPreview = $('#pp-export-preview');
          if (ppPreview && !ppPreview.classList.contains('hidden')) {
            closePassportExportPreview();
            return;
          }
          if (!isRunLocked()) {
            closePassportExportPreview();
            ppModal.classList.add('hidden');
            setSpeed(1);
            return;
          }
        }

        if (tourActive) {
          playSfx('drawerClose');
          closeTour();
          return;
        }

        const obAsk = $('#ob-ask-modal');
        if (obAsk && !obAsk.classList.contains('hidden')) {
          dismissAskModal();
          return;
        }

        const setupModal = $('#setup-modal');
        if (setupModal && !setupModal.classList.contains('hidden')) {
          if (state.profile && state.profile.started) {
            setupModal.classList.add('hidden');
            if (!state.gameOver && !state.activeEvent && !state.activeDialogue) setSpeed(state.speed || 1);
            return;
          }
          if (typeof appPlugin.minimizeApp === 'function') {
            appPlugin.minimizeApp().catch(() => {});
          }
          return;
        }

        const audioPop = $('#audio-popover');
        if (audioPop && !audioPop.classList.contains('hidden')) {
          audioPop.classList.add('hidden');
          const sBtn = $('#btn-sound');
          if (sBtn) sBtn.setAttribute('aria-expanded', 'false');
          return;
        }

        if (state.activeDrawer) {
          closeDrawer();
          return;
        }

        const dockTea = $('#tab-window-tea');
        const dockContact = $('#tab-window-contact');
        if ((dockTea && !dockTea.classList.contains('hidden')) || (dockContact && !dockContact.classList.contains('hidden'))) {
          switchDockTab('game');
          return;
        }

        if (typeof appPlugin.minimizeApp === 'function') {
          appPlugin.minimizeApp().catch(() => {});
        }
      });
    } catch (_) {}
  })();
})();
