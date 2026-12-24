/* ==========================================================================
   .solutions // BRANCHING STREETWEAR SIMULATOR DATA & CONFIG (v5 — semantic)
   ========================================================================== */

function __solutionsCfg() {
  return (typeof window !== 'undefined' && window.SOLUTIONS_DATA && window.SOLUTIONS_DATA.config) || {};
}

function __solutionsLimit(key, fallback) {
  const lim = __solutionsCfg().limits || {};
  return lim[key] === undefined ? fallback : lim[key];
}

function __solutionsSeasonEnded(s) {
  if (!s) return false;
  const td = s.profile?.targetDays || __solutionsCfg().deadlines?.defaultDays || 60;
  return Boolean(s.seasonEnded || s.deathCause === 'season_end' || s.deathCause === 'deadline' || (s.gameOver && s.day >= td));
}

function __st(s) {
  return (s && s.story) || {};
}
function __act(s, id) { return ((__st(s).actions || {})[id]) || 0; }
function __fmt(s, id) { return ((__st(s).formats || {})[id]) || 0; }
function __prod(s, id) { return ((__st(s).products || {})[id]) || 0; }
function __fac(s, id) { return ((__st(s).factories || {})[id]) || 0; }
function __logDays(s, id) { return ((__st(s).logisticsDays || {})[id]) || 0; }
function __drops(s) { return (__st(s).drops) || {}; }
function __props(s) { return (__st(s).proposals) || { accepted: [], declined: [], corpAccepted: 0, artAccepted: 0 }; }
function __accepted(s, id) { return (__props(s).accepted || []).includes(id); }
function __declined(s, id) { return (__props(s).declined || []).includes(id); }
function __hasFlag(s, f) { return Boolean(s && Array.isArray(s.flags) && s.flags.includes(f)); }
function __dna(s, axis) { return (s && s.brand && s.brand.dna && typeof s.brand.dna[axis] === 'number') ? s.brand.dna[axis] : 50; }

window.SOLUTIONS_DATA = {
  config: {
    initial: {
      cash: 1500000,
      hype: 40,
      quality: 72,
      loyalty: 65,
      burnout: 10,
      designers: 1,
      mopeds: 1,
      factoryId: 'ru_outsource',
      logisticsId: 'moped',
      selectedProdId: 'abc_bomber',
      selectedFormatId: 'instock',
      brandStrategyId: 'underground_cult',
      draftQty: 120,
      draftPrice: 28000
    },
    difficulties: [
      {
        id: 'indie',
        name: 'Андеграунд',
        desc: 'Стартовый кэш 1.80M ₽, мягкие расходы (-15%), лояльная сцена.',
        startCash: 1800000,
        startLoyalty: 72,
        dailyCostMult: 0.85,
        demandMult: 1.12,
        burnoutMult: 0.85,
        botMinHype: 74,
        scoreMult: 0.9
      },
      {
        id: 'standard',
        name: 'Индустрия',
        desc: 'Стартовый кэш 1.50M ₽, честный баланс рынка, ботов и дедлайнов.',
        startCash: 1500000,
        startLoyalty: 65,
        dailyCostMult: 1.0,
        demandMult: 1.0,
        burnoutMult: 1.0,
        botMinHype: 68,
        scoreMult: 1.15
      },
      {
        id: 'hardcore',
        name: 'Выживание',
        desc: 'Кэш 1.15M ₽, расходы +25%, жёсткий спрос и быстрое выгорание.',
        startCash: 1150000,
        startLoyalty: 58,
        dailyCostMult: 1.25,
        demandMult: 0.88,
        burnoutMult: 1.25,
        botMinHype: 60,
        scoreMult: 1.5
      }
    ],
    deadlines: {
      min: 25,
      max: 90,
      step: 5,
      defaultDays: 60,
      presets: [25, 45, 60, 80]
    },
    dailyCost: {
      base: 3500,
      perDesigner: 2600,
      perMoped: 1200,
      investorMult: 1.08
    },
    limits: {
      bankruptCash: -150000,
      minLoyalty: 10,
      maxDropDays: 35,
      maxActiveDrops: 2,
      overloadQueue: 80,
      overloadGraceDays: 3,
      overloadFine: 45000,
      overloadLoyaltyLoss: 4,
      maxBurnout: 92
    },
    pricing: {
      min: 8000,
      max: 52000,
      step: 1000,
      highMult: 1.3,
      dumpingMult: 0.65,
      archiveMaxQty: 150,
      archiveMinQual: 75,
      archiveMinHype: 55,
      cultMinLoyalty: 82,
      cultMinHype: 75
    },
    threats: {
      burnout: 75,
      queue: 80,
      hypeLow: 35,
      qualityLow: 65,
      cashLow: 200000
    },
    bots: {
      minHype: 68,
      minLeft: 20,
      attackTicks: 4,
      cooldownDays: 6,
      snipeMax: 20,
      loyaltyPenalty: -9,
      hypePenalty: -4,
      banLoyalty: 5,
      banHype: 3
    },
    craft: {
      base: 8,
      perDesigner: 4,
      qtyBase: 120,
      qtyConst: 70,
      qtyRate: 0.28
    },
    economy: {
      demandBase: 5,
      hypeCoeff: 0.16,
      loyaltyCoeff: 0.09,
      priceFactorMin: 0.45,
      priceFactorMax: 1.55,
      qualityBase: 0.6,
      qualityScale: 0.6,
      cultPriceMult: 1.25,
      overpriceMult: 0.25,
      repeatMult: 0.65,
      hiddenQualityStreak: 3,
      hiddenStreakMult: 1.15,
      hiddenOverpriceFails: 2,
      hiddenOverpriceMult: 0.85,
      minDailyDemand: 2,
      soldOutHypeBase: 3,
      soldOutHypeDiv: 25
    },
    passportScore: {
      weights: { stage: 22, brand: 26, economy: 22, operations: 18, narrative: 12 },
      thresholds: [
        { grade: 'S+', min: 93 },
        { grade: 'S', min: 85 },
        { grade: 'A', min: 71 },
        { grade: 'B', min: 57 },
        { grade: 'C', min: 43 },
        { grade: 'D', min: 27 },
        { grade: 'F', min: 0 }
      ],
      loyaltyPenaltyBelow: 45,
      loyaltyPenaltyPerPoint: 0.9,
      cashBase: 40,
      cashPerPoint: 100000,
      cashTermWeight: 0.55,
      throughputWeight: 0.45,
      throughputDrop: 10,
      throughputSoldDiv: 24,
      throughputB2B: 8,
      throughputProposal: 6,
      burnoutPenaltyStart: 70,
      burnoutPenaltyPerPoint: 1.1,
      queuePenaltyDiv: 5,
      queuePenaltyCap: 26,
      overloadPenalty: 6,
      overloadPenaltyCap: 30,
      overpricePenalty: 9,
      overpricePenaltyCap: 30,
      qualityLow: 64,
      qualityPenaltyPerPoint: 0.7,
      qualityPenaltyCap: 28,
      qualityStreakBonus: 4,
      qualityStreakBonusCap: 12,
      multiFactoryBonus: 8,
      mopedBonusDiv: 45,
      mopedBonusCap: 10,
      shieldBonus: 6,
      narrativeBase: 34,
      narrativePerFlag: 7,
      narrativeWonBonus: 18,
      narrativeSeasonBonus: 4,
      narrativeDnaSpread: 0.35,
      badEndingGradeCap: 'C'
    },
    strategySwitch: {
      cost: 150000,
      cooldownDays: 10,
      loyaltyHit: 8,
      hypeHit: 4
    },
    actions: {
      hire: { cost: 120000, burnout: -10, label: 'Нанять дизайнера', desc: 'Ускоряет разработку концептов и лекал' },
      rest: { cost: 65000, burnout: -35, minBurnout: 10, cooldownDays: 4, label: 'Отпуск для дизайнеров', desc: 'Снимает 35% усталости студии (кулдаун 4 дня)' },
      b2b: { payBase: 180000, payBank: 220000, burnout: 12, cooldownDays: 10, loyaltyPenalty: -6, blockedFlag: 'refused_bank', blockedNote: 'ihavefabrics внесли .solutions в чёрный список после публичного отказа', label: 'Дизайн-контракт ihavefabrics', desc: 'Коммерческий заказ с кулдауном 10 дней' },
      moped: { cost: 75000, hype: 4, label: 'Добавить курьера на мопеде', desc: 'Ускоряет доставку и даёт +4% Хайп' },
      turbo: { cost: 35000, clearQty: 55, loyalty: 4, label: 'Экспресс-разгрузка', desc: 'Мгновенно доставить до 55 заказов' },
      hunt: { cost: 40000, hype: 12, loyalty: 8, cooldownDays: 6, label: 'Охота / квест в Telegram', desc: '+12% Хайп, +8% Комьюнити (кулдаун 6 дней)' },
      shield: { cost: 110000, loyalty: 6, label: 'Купить анти-бот защиту', desc: 'Блокирует атаки реселлеров навсегда' },
      collab: { cost: 150000, hype: 15, quality: 4, cooldownDays: 8, label: 'Арт-коллаборация', desc: '+15% Хайп, +4% Качество (кулдаун 8 дней)' },
      teaser: { cost: 25000, hype: 10, cooldownDays: 5, label: 'Тизер в Telegram', desc: 'Быстрый прогрев аудитории (+10% Хайп, кулдаун 5 дней)' },
      audit: { cost: 60000, quality: 12, cooldownDays: 6, label: 'Аудит фабрики', desc: 'Экстренная проверка лекал и фурнитуры (+12% Качество, кулдаун 6 дней)' }
    }
  },

  dnaAxes: ['underground', 'craft', 'avantgarde', 'media'],

  dnaLabels: {
    underground: 'Андеграунд',
    craft: 'Крафт и люкс',
    avantgarde: 'Авангард',
    media: 'Медиа-шум'
  },

  visibleFlags: {
    manifesto_cult: 'Тон: чистый культ',
    manifesto_tech: 'Тон: инженерия',
    manifesto_kept: 'Верность манифесту',
    manifesto_pivoted: 'Смена курса',
    office_meme: 'Офисный клерк',
    strict_nda: 'Закрытый цех',
    ihavefabrics_prop: 'Сделка ihavefabrics',
    took_bank_b2b: 'Корпоративный контракт',
    refused_bank: 'Независимый',
    press_cover: 'Обложка прессы',
    press_shadow: 'Тень сцены',
    zine_archive: 'Архивный зин',
    fashion_week: 'Показ Недели моды',
    atelier_signed: 'Ателье-подпись',
    digital_3d_collab: '3D-коллаб',
    china_ykk_paid: 'Фурнитура YKK',
    china_cheap_zip: 'Экономия в цеху',
    china_burned: 'Шрам Шэньчжэня',
    invested: 'Венчурный кэш',
    invested_buyout: 'Выкуп доли',
    retail_sellout: 'Массовый ритейл',
    museum_collab: 'Музей «Гараж»',
    mainstream_icon: 'Forbes 30 до 30',
    cult_phantom: 'Фантом премии',
    // Расширенные семантические флаги
    showroom_flagship: 'Флагманский шоурум',
    fabric_vault: 'Фонд тканей',
    collector_certs: 'Номерные сертификаты',
    signature_uniform: 'Фирменный силуэт',
    upcycle_line: 'Апсайкл-капсула',
    preorder_diary: 'Честный дневник пошива',
    street_legend: 'Городская легенда',
    creative_director: 'Креативный директор',
    ru_priority_slot: 'Свой слот в РФ',
    china_tech_fabric: 'Секретная ткань OEM',
    studio_culture: 'Культура студии',
    somewhere_salon: 'Ночной салон',
    courier_uniform: 'Форма курьеров',
    cdek_personal: 'Личный курьер-замена',
    otc_crackdown: 'Война с ресейлом',
    ar_showroom: 'AR-шоурум',
    esports_wave: 'Киберспорт-волна',
    tech_speaker: 'Спикер тех-прессы',
    sample_archive_sold: 'Распроданный архив',
    corp_label: 'Ярлык «мерч-студия»',
    corp_rebelled: 'Анти-корп реванш',
    rebrand_healed: 'Пережитый ребрендинг',
    memo_viral: 'Мем-вселенная MEMO-BOX',
    open_qa: 'Открытый контроль качества',
    school_mentee: 'Выпускник-наследник',
    tax_clean: 'Белый контур учёта'
  },

  brandStrategies: [
    {
      id: 'underground_cult',
      name: 'Андеграунд-культ',
      desc: 'Закрытое ядро: +лояльность от дропов, слабее массовый спрос, культ-цена доступнее. Смена позиции стоит 150k ₽ и бьёт по лояльности.',
      demandMult: 0.92,
      priceTolBonus: 0.05,
      loyaltyPerDrop: 3,
      hypePerDrop: 1,
      cultLoyaltyRelief: 5,
      dnaBias: { underground: 4, craft: 1, avantgarde: 2, media: -2 }
    },
    {
      id: 'archive_luxury',
      name: 'Архивный люкс',
      desc: 'Ставка на крой и высокий чек: большой запас цены, нужен quality, -10% спрос на дешёвое.',
      demandMult: 0.95,
      priceTolBonus: 0.18,
      loyaltyPerDrop: 1,
      hypePerDrop: 2,
      cultLoyaltyRelief: 0,
      dnaBias: { underground: 1, craft: 5, avantgarde: 1, media: 0 }
    },
    {
      id: 'digital_avantgarde',
      name: 'Диджитал-авангард',
      desc: '3D, квесты и вирусность: +4% Хайп за дроп, охота-формат сильнее, но выгорание растёт быстрее.',
      demandMult: 1.04,
      priceTolBonus: 0.08,
      loyaltyPerDrop: 0,
      hypePerDrop: 4,
      cultLoyaltyRelief: 0,
      dnaBias: { underground: 0, craft: 0, avantgarde: 5, media: 3 }
    },
    {
      id: 'mass_streetwear',
      name: 'Массовый стритвир',
      desc: 'Обороты и масштаб: +18% спроса, -3% лояльности за дроп, строгий предел цены. Комьюнити платит за это вниманием.',
      demandMult: 1.18,
      priceTolBonus: -0.08,
      loyaltyPerDrop: -3,
      hypePerDrop: 2,
      cultLoyaltyRelief: 0,
      dnaBias: { underground: -4, craft: -2, avantgarde: -1, media: 4 }
    }
  ],

  products: [
    {
      id: 'abc_bomber',
      name: 'ABC BOMBER',
      unitCost: 9500,
      recPrice: 28000,
      bias: { media: 3, avantgarde: 1 },
      note: 'Бомбер для ленты: продаётся хайпом и охватами, дёшево в производстве.'
    },
    {
      id: 'vorot_parka',
      name: 'VOROT PUFFER',
      unitCost: 11500,
      recPrice: 34000,
      bias: { craft: 3, underground: 1 },
      note: 'Пуховик-люкс: держит высокий чек, требует качества и терпеливой аудитории.'
    },
    {
      id: 'skeleton_knit',
      name: 'SKELETON KNIT',
      unitCost: 5000,
      recPrice: 17000,
      bias: { underground: 3, craft: 1 },
      note: 'Вязка для своих: дёшево, укрепляет комьюнити, культ-цена работает лучше всего.'
    },
    {
      id: 'memo_box',
      name: 'MEMO-BOX',
      unitCost: 5800,
      recPrice: 20000,
      bias: { media: 2, avantgarde: 2 },
      note: 'Мемо-бокс-медиа: виральный формат, хорошо заходит в охоту и квесты.'
    }
  ],

  dropFormats: [
    {
      id: 'instock',
      name: 'Instock',
      upfrontMult: 1.0,
      costMult: 1.0,
      hypeBonus: 2,
      loyaltyMod: 2,
      launchFee: 40000,
      desc: '100% оплата сразу, быстрая отгрузка, нет риска недопродажи.'
    },
    {
      id: 'preorder',
      name: 'Предзаказ',
      upfrontMult: 0.3,
      costMult: 0.9,
      hypeBonus: 0,
      loyaltyMod: -3,
      launchFee: 30000,
      desc: '30% на старте, 70% себестоимости с каждой продажи. Не морозит кэш, но обидно за неликвид.'
    },
    {
      id: 'hunt',
      name: 'Охота',
      upfrontMult: 1.0,
      costMult: 1.08,
      hypeBonus: 10,
      loyaltyMod: 5,
      launchFee: 90000,
      desc: 'Квест в Telegram: +10% Хайп, +5% Комьюнити, иммунитет к ботам. Дорогое промо.'
    }
  ],

  factories: [
    { id: 'spb_atelier', name: 'Цех СПб', costMult: 1.25, maxBatch: 250, qualityMod: 8, speed: 1.25, chinaBurnExtra: 0, desc: 'Малые тиражи до 250 шт., высокий контроль, дорого. Идеален для люкса и малых дропов.' },
    { id: 'ru_outsource', name: 'Аутсорс РФ', costMult: 1.0, maxBatch: 500, qualityMod: 0, speed: 1.0, chinaBurnExtra: 0, desc: 'Универсальная фабрика до 500 шт. Сбалансированная цена и скорость.' },
    { id: 'china_oem', name: 'Китай OEM', costMult: 0.72, maxBatch: 500, qualityMod: -8, speed: 0.75, chinaBurnExtra: -4, desc: 'Дёшево и сложная фурнитура, но дольше и ниже качество. После скандала — ещё хуже.' }
  ],

  logisticsChannels: [
    { id: 'moped', name: 'Мопеды', costPerOrder: 500, baseCap: 14, perMoped: 18, hypeBonus: 2, loyaltyBonus: 1, desc: 'Фирменная доставка: держит хайп и лояльность, растёт от курьеров.' },
    { id: 'cdek', name: 'ПВЗ / СДЭК', costPerOrder: 300, baseCap: 45, perMoped: 0, hypeBonus: 0, loyaltyBonus: 0, desc: 'Высокая пропускная способность без хайпа, стабильная цена.' },
    { id: 'somewhere', name: '.somewhere', costPerOrder: 120, baseCap: 22, perMoped: 0, hypeBonus: 2, loyaltyBonus: 0, crowdThreshold: 30, desc: 'Самовывоз у точки: дёшево и вирусно, но при очереди >30 падает лояльность.' }
  ],

  stages: [
    {
      name: 'Этап 01 — Независимый старт',
      goals: [
        { label: 'Запустить первый дроп', check: 'drops1' },
        { label: 'Собрать команду (2+ дизайнера)', check: 'designers2' },
        { label: 'Разогреть сцену (55% Хайпа)', check: 'hype55' }
      ]
    },
    {
      name: 'Этап 02 — Культ Telegram',
      goals: [
        { label: 'Выпустить 3 дропа', check: 'drops3' },
        { label: 'Укрепить комьюнити (75%+)', check: 'loyalty75' },
        { label: 'Обеспечить доставку (2+ мопеда или СДЭК)', check: 'logistics' }
      ]
    },
    {
      name: 'Этап 03 — Индустрия и коллабы',
      goals: [
        { label: 'Накопить 2.50M ₽ бюджета', check: 'cash2500k' },
        { label: 'Поднять качество до 85%+', check: 'quality85' },
        { label: 'Выпустить 5 дропов', check: 'drops5' }
      ]
    },
    {
      name: 'Этап 04 — Икона .somewhere',
      goals: [
        { label: 'Капитал 5.00M ₽', check: 'cash5000k' },
        { label: 'Хайп 90%+', check: 'hype90' },
        { label: 'Выпустить 8 дропов', check: 'drops8' }
      ]
    }
  ],

  stageChecks: {
    drops1: (s) => s.dropsCount >= 1,
    designers2: (s) => s.designers >= 2,
    hype55: (s) => s.hype >= 55,
    drops3: (s) => s.dropsCount >= 3,
    loyalty75: (s) => s.loyalty >= 75,
    logistics: (s) => s.mopeds >= 2 || s.logisticsId === 'cdek',
    cash2500k: (s) => s.cash >= 2500000,
    quality85: (s) => s.quality >= 85,
    drops5: (s) => s.dropsCount >= 5,
    cash5000k: (s) => s.cash >= 5000000,
    hype90: (s) => s.hype >= 90,
    drops8: (s) => s.dropsCount >= 8
  },

  // Все предложения больше НЕ привязаны к календарю или номеру этапа.
  // Оставлено пустым для совместимости с загрузкой старых сохранений.
  stageProposals: { 0: [], 1: [], 2: [], 3: [] },

  // Единый семантический пул предложений (24 оффера):
  // каждый появляется только когда бренд реально заработал его действиями,
  // деньгами, доставкой, фабрикой, дропами или репутацией.
  proposalPool: [
    {
      id: 'p1', blockedByB2b: true, corpDeal: true,
      condition: (s) => !__hasFlag(s, 'refused_bank') && (s.dropsCount >= 1 || s.cash < 1100000 || (s.b2bCount || 0) >= 1),
      relevance: (s) => 56 + (s.cash < 700000 ? 18 : 0) + (s.b2bCount || 0) * 6,
      cause: 'Нужна оборотка или есть первый релиз',
      title: 'ihavefabrics: капсула для IT-форума',
      desc: 'Быстрые деньги в кассу, но ядро сцены не любит корпоративный мерч.',
      cash: 220000, hype: -2, loyalty: -5, burnout: 12, dna: { media: 6, underground: -6 }, setFlag: 'ihavefabrics_prop'
    },
    {
      id: 'p2', artDeal: true,
      condition: (s) => s.logisticsId === 'somewhere' || __dna(s, 'underground') >= 54 || s.dropsCount >= 1,
      relevance: (s) => 58 + (__dna(s, 'underground') - 50) * 0.7 + (s.logisticsId === 'somewhere' ? 12 : 0),
      cause: 'Интерес локальной сцены',
      title: 'Закрытый поп-ап в .somewhere',
      desc: 'Ночная презентация семплов для своих. Укрепит лояльность и хайп.',
      cash: -50000, hype: 10, loyalty: 8, burnout: 6, dna: { underground: 8, avantgarde: 4 }
    },
    {
      id: 'p3', artDeal: true,
      condition: (s) => s.hype >= 52 || __dna(s, 'avantgarde') >= 54 || s.brand?.strategyId === 'digital_avantgarde',
      relevance: (s) => 57 + (__dna(s, 'avantgarde') - 50) * 0.9 + (s.hype >= 60 ? 8 : 0),
      cause: 'Рост визуального хайпа',
      title: 'Диджитал-дроп с 3D-художником',
      desc: 'Рендеры, цифровой образ и квест-механика вместо обычного лукбука.',
      cash: -80000, hype: 14, quality: 4, burnout: 5, dna: { avantgarde: 12, media: 5 }, setFlag: 'digital_3d_collab'
    },
    {
      id: 'p4', corpDeal: true,
      condition: (s) => s.hype >= 56 || __dna(s, 'media') >= 55 || (s.dropsSold || 0) >= 80,
      relevance: (s) => 55 + (__dna(s, 'media') - 50) * 0.9 + (s.cash < 800000 ? 10 : 0),
      cause: 'Высокие охваты в ленте',
      title: 'Коллаб с киберспортом (AMKAL)',
      desc: 'Большой чек и вирусный охват, но старое комьюнити остынет.',
      cash: 310000, hype: 14, loyalty: -6, burnout: 10, dna: { media: 10, underground: -10 }
    },
    {
      id: 'p5', corpDeal: true,
      condition: (s) => (s.designers >= 2 && s.dropsCount >= 2) || (s.b2bCount || 0) >= 1,
      relevance: (s) => 54 + s.designers * 5 + (s.b2bCount || 0) * 8,
      cause: 'Студия выросла до крупных заказов',
      title: 'Технологичный проект с Cloud.ru',
      desc: 'Крупный B2B-контракт: сильный плюс в кассу и хайп, но команда устанет.',
      cash: 380000, hype: 8, burnout: 10, dna: { avantgarde: 4, underground: -6 }
    },
    {
      id: 'p6', artDeal: true,
      condition: (s) => s.dropsCount >= 3 && (s.quality >= 78 || __dna(s, 'craft') >= 58),
      relevance: (s) => 58 + (s.quality - 70) * 0.8 + (__dna(s, 'craft') - 50) * 0.7,
      cause: 'Высокое качество кроя и архив релизов',
      title: 'Архивная выставка «Богема → .solutions»',
      desc: 'Имиджевая ретроспектива. Дорого, зато сильно поднимает репутацию и качество.',
      cash: -120000, loyalty: 15, quality: 10, hype: 8, dna: { craft: 12, underground: 6 }
    },
    {
      id: 'p7', corpDeal: true,
      condition: (s) => (s.dropsSold || 0) >= 220 || (s.dropsCount >= 4 && s.hype >= 65),
      relevance: (s) => 56 + ((s.dropsSold || 0) >= 350 ? 12 : 0) + (__dna(s, 'media') - 50) * 0.6,
      cause: 'Стабильные объёмы продаж',
      title: 'Ритейл-сеть MATCHBOX (40 магазинов)',
      desc: 'Крупный чек и полки по всей стране — рядом с масс-маркетом.',
      cash: 450000, hype: 10, loyalty: -10, burnout: 8, dna: { media: 12, underground: -8 }, setFlag: 'retail_sellout'
    },
    {
      id: 'p8', artDeal: true,
      condition: (s) => s.dropsCount >= 4 && s.loyalty >= 72 && s.quality >= 78,
      relevance: (s) => 56 + (s.loyalty - 70) * 0.8 + (__dna(s, 'craft') - 50) * 0.6,
      cause: 'Авторитет на сцене и доверие ядра',
      title: 'Кураторство в школе дизайна',
      desc: 'Воркшопы для молодых дизайнеров. Без выручки, но даёт наследие.',
      cash: -160000, loyalty: 10, quality: 6, hype: 4, dna: { craft: 10, underground: 4 }
    },
    {
      id: 'pp_somewhere_market', artDeal: true,
      condition: (s) => s.logisticsId === 'somewhere' && (s.dropsCount >= 1 || s.deliveryQueue >= 10),
      relevance: (s) => 58 + (__dna(s, 'underground') - 50) * 0.5 + (s.deliveryQueue >= 15 ? 8 : 0),
      cause: 'Самовывоз у точки .somewhere',
      title: 'Ночной маркет у .somewhere',
      desc: 'Диджеи и стрит-фуд превращают выдачу заказов в событие района.',
      cash: -65000, hype: 11, loyalty: 9, burnout: 5, dna: { underground: 9, media: 3 }
    },
    {
      id: 'pp_moped_collab', corpDeal: false,
      condition: (s) => s.mopeds >= 2 && s.logisticsId === 'moped',
      relevance: (s) => 54 + s.mopeds * 10 + (__act(s, 'moped')) * 4,
      cause: (s) => `На линии ${s.mopeds} мопеда`,
      title: 'Коллаб с кофейней: «Курьерский маршрут»',
      desc: 'Мопеды .solutions развозят мерч вместе с фильтр-кофе.',
      cash: 120000, hype: 9, loyalty: 5, burnout: 4, dna: { media: 6, underground: 4 }
    },
    {
      id: 'pp_cdek_hub', corpDeal: true,
      condition: (s) => s.logisticsId === 'cdek' && (s.dropsSold || 0) >= 60,
      relevance: (s) => 52 + ((s.dropsSold || 0) >= 150 ? 14 : 0),
      cause: 'Большой поток через СДЭК',
      title: 'Брендированные постаматы в 5 городах',
      desc: 'Витринные экраны на постаматах дадут охваты по всей стране.',
      cash: -90000, hype: 10, loyalty: -2, dna: { media: 8, underground: -4 }
    },
    {
      id: 'pp_spb_archive', artDeal: true,
      condition: (s) => s.factoryId === 'spb_atelier' && s.dropsCount >= 1,
      relevance: (s) => 60 + __fac(s, 'spb_atelier') * 12 + (__dna(s, 'craft') - 50) * 0.6,
      cause: 'Работа с Цехом СПб',
      title: 'Номерная серия для коллекционеров СПб',
      desc: '30 эталонных образцов на историческом оборудовании.',
      cash: -110000, quality: 10, loyalty: 9, hype: 5, dna: { craft: 12, underground: 5 }
    },
    {
      id: 'pp_china_jv', corpDeal: true,
      condition: (s) => s.factoryId === 'china_oem' && !__hasFlag(s, 'china_burned') && s.dropsCount >= 1,
      relevance: (s) => 56 + __fac(s, 'china_oem') * 10 + (__hasFlag(s, 'china_ykk_paid') ? 14 : 0),
      cause: 'Контакты в Шэньчжэне',
      title: 'Собственная фурнитура в Шэньчжэне',
      desc: 'Кастомные пуллеры с логотипом .solutions и лучшее качество сборки.',
      cash: -130000, quality: 9, hype: 4, dna: { craft: 8, avantgarde: 4 }
    },
    {
      id: 'pp_bridge_syndicate', corpDeal: true,
      condition: (s) => s.cash < 550000 || (__st(s).lowCashDays || 0) >= 2,
      relevance: (s) => 78 + (s.cash < 300000 ? 22 : 0),
      cause: 'Просадка бюджета студии',
      title: 'Выкуп предпродажи синдикатом байеров',
      desc: 'Быстрые деньги в кассу за ранний доступ к следующему дропу.',
      cash: 260000, loyalty: -9, hype: 3, burnout: 4, dna: { media: 6, underground: -8 }
    },
    {
      id: 'pp_indie_collective', artDeal: true,
      condition: (s) => __hasFlag(s, 'refused_bank') || __declined(s, 'p1') || __declined(s, 'p4'),
      relevance: (s) => 66 + (__props(s).declined.length * 6),
      cause: 'Отказ от корпоративных сделок',
      title: 'Альянс трёх независимых брендов',
      desc: 'Общий дроп и обмен лекалами без спонсоров.',
      cash: -70000, loyalty: 13, quality: 5, hype: 8, dna: { underground: 12, craft: 5 }
    },
    {
      id: 'pp_hunt_city_quest', artDeal: true,
      condition: (s) => __fmt(s, 'hunt') >= 1 || __act(s, 'hunt') >= 1,
      relevance: (s) => 58 + (__fmt(s, 'hunt') + __act(s, 'hunt')) * 9,
      cause: 'Опыт формата «Охота»',
      title: 'Городской квест с NFC-метками',
      desc: 'Фанаты ищут секретные точки по всему городу всю ночь.',
      cash: -85000, hype: 15, loyalty: 8, burnout: 7, dna: { avantgarde: 10, underground: 6 }
    },
    {
      id: 'pp_preorder_escrow',
      condition: (s) => __fmt(s, 'preorder') >= 2,
      relevance: (s) => 60 + __fmt(s, 'preorder') * 8,
      cause: 'Частые предзаказы',
      title: 'Трекер пошива в Telegram',
      desc: 'Прозрачные статусы для покупателей — снимает тревогу ожидания.',
      cash: -55000, loyalty: 10, quality: 4, dna: { craft: 6, media: 4 }
    },
    {
      id: 'pp_upcycle_workshop', artDeal: true,
      condition: (s) => (__drops(s).unsoldDrops || 0) >= 1,
      relevance: (s) => 70 + (__drops(s).unsoldDrops || 0) * 12,
      cause: 'Нераспроданные остатки на складе',
      title: 'Перешив остатков в апсайкл-вещи',
      desc: 'Неликвид превращается в редкие 1-of-1 позиции с высокой маржой.',
      cash: 145000, hype: 8, quality: 6, burnout: 6, dna: { craft: 9, avantgarde: 8 }
    },
    {
      id: 'pp_ar_tryon', artDeal: true,
      condition: (s) => __accepted(s, 'p3') || __hasFlag(s, 'digital_3d_collab') || s.brand?.strategyId === 'digital_avantgarde',
      relevance: (s) => 68 + (__dna(s, 'avantgarde') - 50) * 0.6,
      cause: 'Ставка на 3D и диджитал',
      title: 'AR-примерка в Telegram-боте',
      desc: 'Покупатели примеряют вещи через камеру перед дропом.',
      cash: -105000, hype: 14, loyalty: 6, dna: { avantgarde: 12, media: 7 }, setFlag: 'ar_showroom'
    },
    {
      id: 'pp_corp_merch_retainer', corpDeal: true,
      condition: (s) => (__props(s).corpAccepted || 0) >= 1 && !__hasFlag(s, 'refused_bank'),
      relevance: (s) => 62 + (__props(s).corpAccepted || 0) * 12,
      cause: 'Опыт коммерческих контрактов',
      title: 'Ретейнер на форму для стартапов',
      desc: 'Стабильные крупные выплаты в обмен на часть независимости.',
      cash: 420000, loyalty: -10, burnout: 9, dna: { media: 8, underground: -12 }
    },
    {
      id: 'pp_collector_auction', artDeal: true,
      condition: (s) => __hasFlag(s, 'collector_certs') || (__drops(s).cultPrices || 0) >= 1,
      relevance: (s) => 64 + (__drops(s).cultPrices || 0) * 10 + (__dna(s, 'craft') - 50) * 0.5,
      cause: 'Спрос коллекционеров',
      title: 'Закрытый аукцион архива',
      desc: '10 номерных вещей уходят на торги в частной галерее.',
      cash: 230000, hype: 10, quality: 5, dna: { craft: 10, avantgarde: 6 }
    },
    {
      id: 'pp_night_radio', artDeal: true,
      condition: (s) => __dna(s, 'underground') >= 55 || __hasFlag(s, 'street_legend'),
      relevance: (s) => 56 + (__dna(s, 'underground') - 50) * 0.9,
      cause: 'Андеграунд-тон бренда',
      title: 'Ночной эфир на интернет-радио',
      desc: 'Тихая волна новых ценителей вместо прямой рекламы.',
      cash: -40000, loyalty: 9, hype: 8, dna: { underground: 10, avantgarde: 5 }
    },
    {
      id: 'pp_ru_capsule', artDeal: true,
      condition: (s) => __hasFlag(s, 'ru_priority_slot') || __fac(s, 'ru_outsource') >= 2,
      relevance: (s) => 56 + __fac(s, 'ru_outsource') * 8,
      cause: 'Партнёрство с Аутсорс РФ',
      title: 'Экспериментальная линия с технологом РФ',
      desc: 'Новый плотный хлопок и сложные швы без переплаты за ателье.',
      cash: -75000, quality: 10, burnout: -5, dna: { craft: 9 }
    },
    {
      id: 'pp_b2b_pivot_agency', corpDeal: true,
      condition: (s) => s.b2bCount >= 2 || __hasFlag(s, 'corp_label'),
      relevance: (s) => 62 + (s.b2bCount || 0) * 11,
      cause: 'Серия коммерческих B2B-заказов',
      title: 'Дизайн-бюро под брендом .solutions',
      desc: 'Крупный квартальный контракт, но усталость и критика вырастут.',
      cash: 480000, loyalty: -12, burnout: 14, dna: { media: 10, underground: -14 }
    }
  ],

  semanticEvents: [
    {
      id: 'ev_manifesto',
      domain: 'manifesto',
      cause: 'Первые шаги бренда',
      priority: 55,
      condition: (s) => (s.dropsCount >= 1 || s.crafting || s.hype >= 45 || s.loyalty >= 68) && !s.flags.includes('manifesto_cult') && !s.flags.includes('manifesto_tech'),
      tag: 'Манифест',
      title: 'Каким все увидят .solutions?',
      desc: 'Подписчики спрашивают, в чём ваш стиль. Выбор задаст характер бренда.',
      choices: [
        {
          title: 'Закрытый андеграунд: «Для своих, без лишнего шума»',
          fx: { loyalty: 6, hype: 3, dna: { underground: 10, avantgarde: 4 } },
          setFlag: 'manifesto_cult'
        },
        {
          title: 'Городской техвир: «Функция, крой и технологии»',
          fx: { cash: -30000, quality: 5, hype: 5, dna: { craft: 8, media: 4 } },
          setFlag: 'manifesto_tech'
        }
      ]
    },
    {
      id: 'ev_leak',
      domain: 'drops',
      cause: 'Утечка образца после старта производства',
      priority: 58,
      condition: (s) => s.dropsCount >= 1 || s.crafting,
      tag: 'Утечка',
      title: 'В Telegram-каналах всплыли фото сэмплов до релиза',
      desc: 'Кто-то сфотографировал образец прямо на примерке, и по чатам пошёл шум. Подхватить волну или закрыть утечку?',
      choices: [
        {
          title: 'Обыграть с иронией: «Да, это секретный сэмпл из ночного цеха»',
          fx: { hype: 8, loyalty: 4, dna: { media: 8, underground: 3 } },
          setFlag: 'office_meme'
        },
        {
          title: 'Удалить слив, ввести строгий NDA и сменить лекала',
          fx: { cash: -80000, quality: 6, hype: -3, dna: { craft: 8 } },
          setFlag: 'strict_nda'
        }
      ]
    },
    {
      id: 'ev_china_audit',
      domain: 'studio',
      cause: 'Выбор фабрики Китай OEM',
      priority: 60,
      condition: (s) => s.factoryId === 'china_oem' && s.dropsCount >= 1 && !s.flags.includes('china_burned'),
      tag: 'Шэньчжэнь',
      title: 'Фабрика в Шэньчжэне предлагает сэкономить на молниях и ткани',
      desc: 'Можно срезать себестоимость и сразу забрать +110k ₽ в кассу, но пострадает качество. Или доплатить за оригинальную фурнитуру YKK.',
      choices: [
        {
          title: 'Сэкономить на фурнитуре и забрать прибыль сейчас',
          fx: { cash: 110000, quality: -9, dna: { craft: -10 } },
          setFlag: 'china_cheap_zip'
        },
        {
          title: 'Доплатить за японскую фурнитуру YKK и сохранить уровень',
          fx: { cash: -60000, quality: 8, loyalty: 4, dna: { craft: 10 } },
          setFlag: 'china_ykk_paid'
        }
      ]
    },
    {
      id: 'ev_spb_craft',
      domain: 'studio',
      cause: 'Работа через питерский Цех СПб',
      priority: 60,
      condition: (s) => s.factoryId === 'spb_atelier' && s.dropsCount >= 1,
      tag: 'Цех СПб',
      title: 'Старый закройщик в Питере предлагает ручную пронумерованную серию',
      desc: 'Трудоёмко, но коллекционеры ценят номерные бирки. Можно усложнить поток или сохранить скорость.',
      choices: [
        {
          title: 'Внедрить номерные бирки',
          fx: { cash: -45000, quality: 7, loyalty: 6, dna: { craft: 10, underground: 4 } }
        },
        {
          title: 'Не усложнять поток — важнее скорость',
          fx: { burnout: -5, hype: 3 }
        }
      ]
    },
    {
      id: 'ev_bank_capsule',
      domain: 'proposals',
      cause: 'Первый выход бренда в публичное поле',
      priority: 60,
      condition: (s) => s.dropsCount >= 1 && !s.flags.includes('took_bank_b2b') && !s.flags.includes('refused_bank'),
      tag: 'Развилка',
      title: 'ihavefabrics просит сшить эксклюзивную капсулу к форуму',
      desc: 'Контракт принесёт +280k ₽, но сцена не любит корпоративные заказы. Публичный отказ навсегда закроет сделки с ihavefabrics, зато укрепит уважение в комьюнити.',
      choices: [
        {
          title: 'Взять заказ ради денег в кассу (+280k ₽)',
          fx: { cash: 280000, burnout: 15, loyalty: -8, dna: { media: 6, underground: -15 } },
          setFlag: 'took_bank_b2b'
        },
        {
          title: 'Отказать публично: «.solutions не шьёт для корпораций»',
          fx: { loyalty: 10, hype: 6, quality: 4, dna: { underground: 15, craft: 6 } },
          setFlag: 'refused_bank'
        }
      ]
    },
    {
      id: 'ev_copycat',
      domain: 'drops',
      cause: (s) => `Рост хайпа до ${s.hype}% после ${s.dropsCount} дропов`,
      priority: 57,
      condition: (s) => s.hype >= 58 && s.dropsCount >= 2,
      tag: 'Плагиат',
      title: 'Маркетплейс-бренд скопировал ваш силуэт один в один',
      desc: 'Подделки продаются в 4 раза дешевле. Как реагирует .solutions?',
      choices: [
        {
          title: 'Выпустить ироничный дисс-принт «ORIGINAL ERROR»',
          fx: { cash: -35000, hype: 10, loyalty: 7, dna: { avantgarde: 8, media: 6 } }
        },
        {
          title: 'Подать досудебную претензию с юристами',
          fx: { cash: -90000, quality: 6, loyalty: 3, dna: { craft: 5 } }
        }
      ]
    },
    {
      id: 'ev_resell_boom',
      domain: 'community',
      cause: (s) => `Ажиотаж: лояльность ${s.loyalty}% и хайп ${s.hype}%`,
      priority: 56,
      condition: (s) => s.loyalty >= 70 && s.hype >= 62 && s.dropsCount >= 2,
      tag: 'Вторичка',
      title: 'На Авито и ресейле ваши вещи продают в 2.5 раза дороже',
      desc: 'Перекупы разгоняют цены на вторичке — постоянные покупатели недовольны, зато о бренде говорят все.',
      choices: [
        {
          title: 'Сделать закрытый релиз только для старых покупателей',
          fx: { cash: -50000, loyalty: 12, dna: { underground: 10, craft: 4 } }
        },
        {
          title: 'Поддержать ажиотаж и выпустить дорогую архивную серию',
          fx: { hype: 10, loyalty: -4, dna: { media: 8, craft: 5 } }
        }
      ]
    },
    {
      id: 'ev_garage_museum',
      domain: 'proposals',
      cause: 'Эхо: публичный отказ корпорации ihavefabrics',
      causal: true,
      priority: 66,
      condition: (s) => s.flags.includes('refused_bank'),
      tag: 'Музей «Гараж»',
      title: 'После отказа ihavefabrics вас заметил Музей «Гараж»',
      desc: 'Кураторы предлагают сделать лимитированную капсулу арт-объектов и униформы. Независимый выбор окупился — институция или уличная анонимность?',
      choices: [
        {
          title: 'Согласиться на музейную капсулу',
          fx: { cash: -70000, quality: 12, loyalty: 12, hype: 10, dna: { craft: 12, avantgarde: 10, underground: 6 } },
          setFlag: 'museum_collab'
        },
        {
          title: 'Сфокусироваться на уличной анонимности без институций',
          fx: { loyalty: 6, hype: 5, dna: { underground: 12 } }
        }
      ]
    },
    {
      id: 'ev_underground_clash',
      domain: 'proposals',
      cause: 'Эхо: контракт с ihavefabrics',
      causal: true,
      priority: 66,
      condition: (s) => s.flags.includes('took_bank_b2b'),
      tag: 'Реакция сцены',
      title: 'Старые фанаты критикуют .solutions за «продажу корпорациям»',
      desc: 'После корпоративного мерча для ihavefabrics в Telegram-чатах пошла волна недовольства.',
      choices: [
        {
          title: 'Сделать бесплатный закрытый квест с подарками',
          fx: { cash: -90000, loyalty: 14, hype: 6, dna: { underground: 8 } }
        },
        {
          title: 'Ответить жёстко: деньги идут на качество и масштаб',
          fx: { cash: 150000, loyalty: -8, quality: 6, dna: { media: 6, underground: -8 } }
        }
      ]
    },
    {
      id: 'ev_forbes',
      domain: 'media',
      cause: (s) => `Хайп ${s.hype}% и ${s.dropsCount} дропа`,
      priority: 63,
      condition: (s) => (s.dropsCount >= 4 && s.hype >= 75) || ((s.dropsSold || 0) >= 350 && s.hype >= 72),
      tag: 'Forbes и ТОП50',
      title: 'Номинация в рейтинг Forbes «30 до 30» и «ТОП50»',
      desc: 'Медиа хотят вывести {nickname} на большую сцену. Пойти за охватом и деньгами или устроить легендарный перформанс с курьером?',
      choices: [
        {
          title: 'Выйти на сцену лично — забрать охваты и контракты',
          fx: { cash: 250000, hype: 12, loyalty: -5, dna: { media: 15, underground: -10 } },
          setFlag: 'mainstream_icon'
        },
        {
          title: 'Отправить за статуэткой курьера на мопеде вместо себя',
          fx: { hype: 16, loyalty: 12, dna: { underground: 12, avantgarde: 10 } },
          setFlag: 'cult_phantom'
        }
      ]
    },
    {
      id: 'ev_press',
      domain: 'media',
      cause: (s) => `Медийный пик: хайп ${s.hype}%`,
      priority: 54,
      condition: (s) => s.hype >= 70 && !s.flags.includes('mainstream_icon') && !s.flags.includes('cult_phantom') && !s.flags.includes('press_cover') && !s.flags.includes('press_shadow'),
      tag: 'Пресса',
      title: 'Крупный журнал зовёт сняться для обложки',
      desc: 'Интервью принесёт большой шум и новых зрителей, а отказ сделает бренд ещё более закрытым и загадочным.',
      choices: [
        {
          title: 'Согласиться на съёмку и большое интервью',
          fx: { cash: -40000, hype: 12, loyalty: -3, dna: { media: 10, underground: -4 } },
          setFlag: 'press_cover'
        },
        {
          title: 'Отказаться: «Остаёмся в тени, без глянца»',
          fx: { loyalty: 8, hype: 6, dna: { underground: 10, media: -3 } },
          setFlag: 'press_shadow'
        }
      ]
    },
    {
      id: 'ev_collab_artist',
      domain: 'studio',
      cause: (s) => `Уровень крафта: качество ${s.quality}%`,
      priority: 55,
      condition: (s) => s.dropsCount >= 2 && (s.quality >= 78 || (s.brand?.dna?.craft || 0) >= 62),
      tag: 'Ателье',
      title: 'Молодой художник предлагает расписать партию вручную',
      desc: 'Авторские принты на ткани — крафт-жест, который ценят коллекционеры. Дорого и медленно.',
      choices: [
        {
          title: 'Подписать художника в ателье',
          fx: { cash: -120000, quality: 10, hype: 6, dna: { craft: 10, avantgarde: 6 } },
          setFlag: 'atelier_signed'
        },
        {
          title: 'Вежливо отказать — фокус на тиражах',
          fx: { hype: 4, dna: { media: 4 } }
        }
      ]
    },
    {
      id: 'ev_factory_strike',
      domain: 'studio',
      cause: 'Серия партий через Китай OEM без доплаты за YKK',
      causal: true,
      priority: 61,
      condition: (s) => s.factoryId === 'china_oem' && s.dropsCount >= 3 && !s.flags.includes('china_burned') && !s.flags.includes('china_ykk_paid'),
      tag: 'Шэньчжэнь',
      title: 'Партия пришла с браком фурнитуры — скандал в чатах',
      desc: 'Покупатели выложили фото перекошенных молний. Признать и отозвать — или списать на «деконструкцию».',
      choices: [
        {
          title: 'Отозвать партию и разорвать контракт с цехом',
          fx: { cash: -140000, quality: 8, loyalty: 4, dna: { craft: 6 } },
          setFlag: 'china_burned'
        },
        {
          title: 'Списать на «деконструкцию» и молчать',
          fx: { loyalty: -10, quality: -4, hype: -5 }
        }
      ]
    },
    {
      id: 'ev_investor',
      domain: 'budget',
      cause: (s) => `Касса ${Math.round(s.cash / 1000)}k ₽`,
      priority: 57,
      condition: (s) => s.cash >= 3000000 && s.dropsCount >= 1 && !s.flags.includes('invested'),
      tag: 'Инвестор',
      title: 'Фонд предлагает 600k ₽ за 12% «голоса в стратегии»',
      desc: 'Деньги ускорят рост, но ежемесячные «дивиденды» будут есть кассу всегда. Свобода или топливо?',
      choices: [
        {
          title: 'Взять инвестиции',
          fx: { cash: 600000, loyalty: -12, burnout: 8, dna: { media: 8, underground: -8 } },
          setFlag: 'invested'
        },
        {
          title: 'Отказаться: бренд растёт на своё',
          fx: { quality: 4, hype: 3, dna: { underground: 6, craft: 4 } }
        }
      ]
    },
    {
      id: 'ev_investor_pressure',
      domain: 'budget',
      cause: 'Доля фонда в бренде',
      causal: true,
      priority: 63,
      condition: (s) => s.flags.includes('invested') && s.dropsCount >= 3,
      tag: 'Давление фонда',
      title: 'Инвесторы требуют массовый тираж и рост маржи',
      desc: 'Партнёры из фонда недовольны камерным форматом и давят на расширение. Уступить условиям капитала или выкупить долю обратно?',
      choices: [
        {
          title: 'Уступить фонду: выпустить коммерческий тираж',
          fx: { cash: 220000, loyalty: -10, quality: -6, burnout: 8, dna: { media: 8, underground: -10 } }
        },
        {
          title: 'Выкупить 12% доли обратно и вернуть полную свободу',
          fx: { cash: -720000, loyalty: 10, quality: 6, dna: { underground: 10, craft: 6 } },
          clearFlag: 'invested',
          setFlag: 'invested_buyout'
        }
      ]
    },
    {
      id: 'ev_manifesto_echo',
      domain: 'strategy',
      cause: 'Стартовый манифест бренда',
      causal: true,
      priority: 53,
      condition: (s) => (s.flags.includes('manifesto_cult') || s.flags.includes('manifesto_tech')) && s.dropsCount >= 4 && !s.flags.includes('manifesto_kept') && !s.flags.includes('manifesto_pivoted'),
      tag: 'Код бренда',
      title: 'Сцена сверяет .solutions с вашим стартовым манифестом',
      desc: 'Подписчики вспоминают первые обещания бренда. Подтвердить изначальный курс лимитной серией или переключиться на широкую волну?',
      choices: [
        {
          title: 'Подтвердить стартовый курс капсулой для ядра',
          fx: { cash: -60000, loyalty: 8, quality: 6, hype: 4, dna: { craft: 6, underground: 6 } },
          setFlag: 'manifesto_kept'
        },
        {
          title: 'Обновить курс и поймать новую аудиторию',
          fx: { hype: 12, loyalty: -6, dna: { media: 8, underground: -6 } },
          setFlag: 'manifesto_pivoted'
        }
      ]
    },
    {
      id: 'ev_underground_zine',
      domain: 'media',
      cause: 'Отказ от обложки',
      causal: true,
      priority: 61,
      condition: (s) => s.flags.includes('press_shadow') && s.dropsCount >= 2 && !s.flags.includes('zine_archive'),
      tag: 'Самиздат',
      title: 'Независимый печатный зин просит архивные лекала для номера',
      desc: 'Редакция без рекламы и тиражом 300 экземпляров хочет задокументировать историю .solutions на бумаге.',
      choices: [
        {
          title: 'Передать эскизы и анонимный манифест',
          fx: { cash: -40000, loyalty: 10, quality: 5, hype: 6, dna: { underground: 10, craft: 6 } },
          setFlag: 'zine_archive'
        },
        {
          title: 'Сохранить полную секретность без публикаций',
          fx: { loyalty: 4, dna: { underground: 6 } }
        }
      ]
    },
    {
      id: 'ev_fashion_week',
      domain: 'media',
      cause: 'Обложка в журнале',
      causal: true,
      priority: 61,
      condition: (s) => s.flags.includes('press_cover') && (s.dropsCount >= 2 || s.hype >= 75) && !s.flags.includes('fashion_week'),
      tag: 'Подиум',
      title: 'Приглашение на закрытый показ Недели моды',
      desc: 'После обложки в прессе организаторы дают слот в расписании. Громкий арт-перформанс или строгий шоурум для байеров?',
      choices: [
        {
          title: 'Устроить перформанс-показ и собрать весь медиа-шум',
          fx: { cash: -140000, hype: 15, burnout: 10, dna: { avantgarde: 10, media: 10 } },
          setFlag: 'fashion_week'
        },
        {
          title: 'Открыть камерный шоурум для байеров и прессы',
          fx: { cash: 180000, quality: 6, loyalty: -3, dna: { craft: 6, media: 4 } },
          setFlag: 'fashion_week'
        }
      ]
    },
    {
      id: 'ev_retail_backlash',
      domain: 'proposals',
      cause: 'Эхо: полки MATCHBOX при андеграунд-имидже',
      causal: true,
      priority: 65,
      condition: (s) => s.flags.includes('retail_sellout') && (s.flags.includes('refused_bank') || (s.brand?.dna?.underground || 0) >= 60),
      tag: 'Конфликт курса',
      title: 'Ядро комьюнити возмущено полками .solutions в сети MATCHBOX',
      desc: 'После обещаний независимости вещи бренда появились рядом с масс-маркетом. Вернуть эксклюзивность или защитить масштаб?',
      choices: [
        {
          title: 'Выкупить остатки с полок и закрыть серию как архив',
          fx: { cash: -150000, loyalty: 12, hype: 4, dna: { underground: 10 } },
          clearFlag: 'retail_sellout'
        },
        {
          title: 'Оставить полки в сети — бренду нужен масштаб',
          fx: { cash: 160000, loyalty: -10, hype: 6, dna: { media: 8, underground: -10 } }
        }
      ]
    },
    // ── ГЛУБОКИЕ СЕМАНТИЧЕСКИЕ ВЕТКИ: БЮДЖЕТ ──
    {
      id: 'ev_wealth_ambition',
      domain: 'budget',
      cause: (s) => `Касса ${Math.round(s.cash / 1000)}k ₽`,
      priority: 59,
      condition: (s) => s.cash >= 2200000 && s.dropsCount >= 1 && !__hasFlag(s, 'showroom_flagship') && !__hasFlag(s, 'fabric_vault'),
      tag: 'Капитал',
      title: 'На счету больше 2.2M ₽ — как распорядиться запасом?',
      desc: 'Свободный капитал даёт выбор: вложиться в видимый флагманский шоурум или собрать тихий фонд редких тканей на чёрный день.',
      choices: [
        {
          title: 'Открыть камерный флагманский шоурум',
          fx: { cash: -240000, hype: 11, loyalty: 8, dna: { media: 8, avantgarde: 6 } },
          setFlag: 'showroom_flagship'
        },
        {
          title: 'Сформировать закрытый склад редких тканей',
          fx: { cash: -180000, quality: 10, burnout: -6, dna: { craft: 11, underground: 5 } },
          setFlag: 'fabric_vault'
        }
      ]
    },
    {
      id: 'ev_cash_recovery',
      domain: 'budget',
      cause: 'Выход из просадки кассы выше 1.2M ₽',
      priority: 62,
      causal: true,
      condition: (s) => ((__st(s).lowCashDays || 0) >= 2 || (__st(s).cashMin || 9999999) < 400000) && s.cash >= 1200000,
      tag: 'Разворот кассы',
      title: 'Бренд вытянул кассу после жёсткой просадки',
      desc: 'Недавно денег едва хватало на аренду, а теперь на счету снова свыше 1.2M ₽. Рассказать сцене честно о пути или держать тихий резерв?',
      choices: [
        {
          title: 'Честный пост о выживании и благодарность своим',
          fx: { loyalty: 11, hype: 7, dna: { underground: 8, media: 4 } }
        },
        {
          title: 'Запереть подушку и не раздувать ожидания',
          fx: { quality: 5, burnout: -8, dna: { craft: 6 } }
        }
      ]
    },
    {
      id: 'ev_margin_trap',
      domain: 'budget',
      cause: 'Продажи ниже себестоимости или частый демпинг',
      priority: 61,
      causal: true,
      condition: (s) => (__drops(s).belowCost || 0) >= 1 || (__drops(s).dumpings || 0) >= 2,
      tag: 'Ценовой шум',
      title: 'Сцена привыкает ждать .solutions со скидками',
      desc: 'После дешёвых релизов покупатели начали писать, что «нет смысла брать по полной цене». Как вернуть уважение к чеку?',
      choices: [
        {
          title: 'Жёсткий манифест: «Скидок больше не будет никогда»',
          fx: { hype: 5, loyalty: 6, quality: 5, dna: { craft: 8, underground: 6 } }
        },
        {
          title: 'Сыграть на масштабе и доступной базе',
          fx: { cash: 95000, hype: 6, loyalty: -6, dna: { media: 9, underground: -8 } }
        }
      ]
    },
    // ── ГЛУБОКИЕ СЕМАНТИЧЕСКИЕ ВЕТКИ: ДРОПЫ И ПРОДУКТЫ ──
    {
      id: 'ev_preorder_fatigue',
      domain: 'drops',
      cause: (s) => `${__fmt(s, 'preorder')} дропа через Предзаказ`,
      priority: 63,
      causal: true,
      condition: (s) => __fmt(s, 'preorder') >= 2,
      tag: 'Предзаказы',
      title: 'В чатах устали ждать отшива предзаказов',
      desc: 'Модель предзаказа бережёт кэш, но аудитория начинает нервничать из-за сроков. Открыть дневник пошива или вложить бонус в каждую посылку?',
      choices: [
        {
          title: 'Вести честный видео-дневник прямо из цеха',
          fx: { loyalty: 9, hype: 4, burnout: 5, dna: { craft: 6, underground: 5 } },
          setFlag: 'preorder_diary'
        },
        {
          title: 'Вложить всем редкий патч-извинение',
          fx: { cash: -55000, loyalty: 11, hype: 5, dna: { underground: 6 } }
        }
      ]
    },
    {
      id: 'ev_hunt_police',
      domain: 'drops',
      cause: (s) => `Активные квесты и «Охота» (${__fmt(s, 'hunt') + __act(s, 'hunt')})`,
      priority: 63,
      causal: true,
      condition: (s) => __fmt(s, 'hunt') >= 2 || __act(s, 'hunt') >= 2,
      tag: 'Городской шум',
      title: 'Очередная уличная охота собрала толпу и вопросы от района',
      desc: 'Люди бегали по координатам из Telegram в полночь — об этом уже пишут городские паблики. Уйти в ещё более хитрый шифр или легализовать формат?',
      choices: [
        {
          title: 'Спрятать координаты глубже: только для старых чатов',
          fx: { loyalty: 10, hype: 6, dna: { underground: 12, avantgarde: 5 } },
          setFlag: 'street_legend'
        },
        {
          title: 'Согласовать площадку и позвать фотографов прессы',
          fx: { cash: -60000, hype: 14, loyalty: -3, dna: { media: 10, underground: -4 } }
        }
      ]
    },
    {
      id: 'ev_repeat_signature',
      domain: 'drops',
      cause: 'Повтор силуэта в двух дропах подряд',
      priority: 60,
      causal: true,
      condition: (s) => (__drops(s).repeats || 0) >= 1,
      tag: 'Силуэт',
      title: 'Подписчики спорят: фирменный силуэт или застой?',
      desc: 'Часть аудитории любит постоянство кроя, другая просит полностью новый эксперимент.',
      choices: [
        {
          title: 'Закрепить вещь как «вечную униформу» бренда',
          fx: { loyalty: 8, quality: 5, dna: { underground: 8, craft: 6 } },
          setFlag: 'signature_uniform'
        },
        {
          title: 'Публично пообещать радикально новый крой',
          fx: { hype: 10, burnout: 6, dna: { avantgarde: 10, media: 4 } }
        }
      ]
    },
    {
      id: 'ev_cult_frenzy',
      domain: 'drops',
      cause: (s) => `Успех высокой цены (${__drops(s).cultPrices || 1} культ-дроп)`,
      priority: 62,
      causal: true,
      condition: (s) => (__drops(s).cultPrices || 0) >= 1,
      tag: 'Коллекционеры',
      title: 'Дорогая капсула ушла моментально — требуют сертификаты',
      desc: 'Покупатели культ-релизов просят официальную архивную верификацию, чтобы вещи стали объектами коллекции.',
      choices: [
        {
          title: 'Ввести металлические номерные сертификаты',
          fx: { cash: -75000, quality: 9, loyalty: 8, dna: { craft: 12, underground: 4 } },
          setFlag: 'collector_certs'
        },
        {
          title: 'Наоборот, выпустить честный базовый тираж для всех',
          fx: { hype: 8, loyalty: 6, dna: { media: 6, underground: -3 } }
        }
      ]
    },
    {
      id: 'ev_unsold_warehouse',
      domain: 'drops',
      cause: (s) => `Неликвид: списано ${__drops(s).unsoldUnits || 0} шт.`,
      priority: 65,
      causal: true,
      condition: (s) => (__drops(s).unsoldDrops || 0) >= 1,
      tag: 'Склад',
      title: 'Коробки с остатками дропа занимают полстудии',
      desc: 'Нераспроданный тираж давит на атмосферу и напоминает об ошибке с ценой или объёмом. Слить тихо на сэмпл-сейле или перешить в апсайкл?',
      choices: [
        {
          title: 'Распороть и перешить в лимитную апсайкл-капсулу',
          fx: { cash: -45000, quality: 8, loyalty: 8, hype: 6, dna: { craft: 9, avantgarde: 9 } },
          setFlag: 'upcycle_line'
        },
        {
          title: 'Устроить закрытый сэмпл-сейл за кэш',
          fx: { cash: 135000, hype: -4, loyalty: -3, dna: { media: 4 } }
        }
      ]
    },
    {
      id: 'ev_double_drop_chaos',
      domain: 'drops',
      cause: 'Два одновременных дропа на витрине',
      priority: 59,
      causal: true,
      condition: (s) => (__drops(s).doubleDropDays || 0) >= 2,
      tag: 'Перегруз витрины',
      title: 'Два дропа одновременно разрывают внимание аудитории',
      desc: 'В чатах путаются, какой релиз главный. Превратить это в хаотичный арт-концепт или навести строгий порядок?',
      choices: [
        {
          title: 'Свести всё в двойную концепцию «A/B Тест»',
          fx: { hype: 10, burnout: 6, dna: { avantgarde: 9, media: 5 } }
        },
        {
          title: 'Усилить продюсирование и развести кампании',
          fx: { cash: -65000, loyalty: 7, burnout: -8, dna: { craft: 6 } }
        }
      ]
    },
    {
      id: 'ev_bomber_icon',
      domain: 'drops',
      cause: 'Ставка на силуэт ABC BOMBER',
      priority: 56,
      condition: (s) => __prod(s, 'abc_bomber') >= 2,
      tag: 'ABC BOMBER',
      title: 'В бомберах .solutions начали узнавать своих в метро',
      desc: 'ABC BOMBER стал визитной карточкой бренда. Укрепить его как медиа-символ или усложнить крой до тяжелого люкса?',
      choices: [
        {
          title: 'Снять короткий уличный клип только с бомберами',
          fx: { cash: -40000, hype: 12, dna: { media: 9, avantgarde: 4 } }
        },
        {
          title: 'Пересобрать посадку и ткань для следующей версии',
          fx: { cash: -55000, quality: 8, loyalty: 5, dna: { craft: 9 } }
        }
      ]
    },
    {
      id: 'ev_parka_craft',
      domain: 'drops',
      cause: 'Ставка на пуховик VOROT PUFFER',
      priority: 56,
      condition: (s) => __prod(s, 'vorot_parka') >= 2,
      tag: 'VOROT PUFFER',
      title: 'Зимний дроп VOROT PUFFER сравнивают с европейским архивом',
      desc: 'Покупатели хвалят тепло и объём, но ждут проверки морозами. Записать честный краш-тест или выпустить тихую капсулу аксессуаров?',
      choices: [
        {
          title: 'Сделать честный краш-тест на улице в мороз',
          fx: { hype: 9, loyalty: 8, dna: { craft: 7, media: 5 } }
        },
        {
          title: 'Доработать штормовую фурнитуру в цеху',
          fx: { cash: -50000, quality: 9, dna: { craft: 10 } }
        }
      ]
    },
    {
      id: 'ev_knit_community',
      domain: 'drops',
      cause: 'Ставка на вязку SKELETON KNIT',
      priority: 56,
      condition: (s) => __prod(s, 'skeleton_knit') >= 2,
      tag: 'SKELETON KNIT',
      title: 'Фанаты собирают неформальные встречи в свитерах SKELETON KNIT',
      desc: 'Вязка для своих породила настоящее комьюнити. Поддержать встречи подарками или оставить это полностью органическим?',
      choices: [
        {
          title: 'Передать на встречу архивные нашивки и чай',
          fx: { cash: -30000, loyalty: 12, dna: { underground: 10, craft: 4 } }
        },
        {
          title: 'Не вмешиваться — пусть живёт само',
          fx: { loyalty: 6, hype: 5, dna: { underground: 8 } }
        }
      ]
    },
    // ── ГЛУБОКИЕ СЕМАНТИЧЕСКИЕ ВЕТКИ: СТУДИЯ И ФАБРИКИ ──
    {
      id: 'ev_studio_politics',
      domain: 'studio',
      cause: (s) => `Команда выросла до ${s.designers} дизайнеров`,
      priority: 62,
      causal: true,
      condition: (s) => s.designers >= 3 && !__hasFlag(s, 'creative_director'),
      tag: 'Внутри студии',
      title: 'Старший дизайнер просит статус креативного директора',
      desc: 'Студия перестала быть «гаражом на двоих». Дать свободу на под-линию или оставить жёсткое авторское управление за {nickname}?',
      choices: [
        {
          title: 'Назначить креативным директором и разгрузить себя',
          fx: { cash: -70000, burnout: -18, quality: 6, dna: { craft: 6, avantgarde: 5 } },
          setFlag: 'creative_director'
        },
        {
          title: 'Сохранить единый голос бренда за основателем',
          fx: { hype: 5, burnout: 8, loyalty: 5, dna: { underground: 6 } }
        }
      ]
    },
    {
      id: 'ev_ru_outsource_pivot',
      domain: 'studio',
      cause: 'Серия отшивов на Аутсорс РФ',
      priority: 58,
      condition: (s) => s.factoryId === 'ru_outsource' && __fac(s, 'ru_outsource') >= 2 && !__hasFlag(s, 'ru_priority_slot'),
      tag: 'Аутсорс РФ',
      title: 'Директор фабрики предлагает закрытый приоритетный слот',
      desc: 'После нескольких успешных партий цех готов шить ваши дропы без очереди — взамен на предоплату сезона.',
      choices: [
        {
          title: 'Выкупить приоритетный слот на сезон',
          fx: { cash: -95000, quality: 9, burnout: -10, dna: { craft: 8 } },
          setFlag: 'ru_priority_slot'
        },
        {
          title: 'Оставаться гибкими и не привязываться',
          fx: { cash: 40000, hype: 2 }
        }
      ]
    },
    {
      id: 'ev_factory_switch_drama',
      domain: 'studio',
      cause: 'Смена подрядчика/фабрики',
      priority: 60,
      causal: true,
      condition: (s) => (__st(s).factorySwitches || 0) >= 1 && s.dropsCount >= 1,
      tag: 'Разрыв с цехом',
      title: 'Прошлый цех обижен уходом и предлагает вернуть условия',
      desc: 'После смены фабрики старые подрядчики проснулись: зовут обратно со скидкой, но могут затянуть с возвратом лекал.',
      choices: [
        {
          title: 'Забрать лекала официально и закрыть вопрос',
          fx: { cash: -40000, quality: 6, dna: { craft: 6 } }
        },
        {
          title: 'Оставить их как запасной вариант без ссоры',
          fx: { hype: 3, loyalty: 4 }
        }
      ]
    },
    {
      id: 'ev_rest_culture',
      domain: 'studio',
      cause: (s) => `Забота о команде: ${__act(s, 'rest')} отпуска`,
      priority: 57,
      condition: (s) => __act(s, 'rest') >= 2 && !__hasFlag(s, 'studio_culture'),
      tag: 'Культура',
      title: 'В индустрии заговорили о здоровой атмосфере в .solutions',
      desc: 'Молодые дизайнеры сами присылают портфолио, потому что команда не выгорает дотла.',
      choices: [
        {
          title: 'Превратить это в принцип и открыть стажировку',
          fx: { cash: -45000, quality: 8, burnout: -12, loyalty: 6, dna: { craft: 8, underground: 4 } },
          setFlag: 'studio_culture'
        },
        {
          title: 'Оставить это внутри студии без лишнего пиара',
          fx: { burnout: -10, quality: 4 }
        }
      ]
    },
    {
      id: 'ev_china_joint_venture',
      domain: 'studio',
      cause: 'Ставка на качество YKK в Шэньчжэне',
      priority: 64,
      causal: true,
      condition: (s) => s.factoryId === 'china_oem' && __hasFlag(s, 'china_ykk_paid') && !__hasFlag(s, 'china_tech_fabric'),
      tag: 'Шэньчжэнь',
      title: 'Китайский технолог впечатлён вашими требованиями к YKK',
      desc: 'Фабрика открывает доступ к закрытому стоку мембранной ткани, которую обычно отдают только японским брендам.',
      choices: [
        {
          title: 'Выкупить рулон секретной мембраны',
          fx: { cash: -85000, quality: 12, hype: 6, dna: { craft: 11, avantgarde: 6 } },
          setFlag: 'china_tech_fabric'
        },
        {
          title: 'Отказаться и не морозить оборотку',
          fx: { cash: 50000 }
        }
      ]
    },
    // ── ГЛУБОКИЕ СЕМАНТИЧЕСКИЕ ВЕТКИ: ДОСТАВКА ──
    {
      id: 'ev_somewhere_neighbors',
      domain: 'delivery',
      cause: 'Очереди у точки .somewhere',
      priority: 62,
      causal: true,
      condition: (s) => s.logisticsId === 'somewhere' && (s.deliveryQueue >= 15 || (s.dropsSold || 0) >= 60) && !__hasFlag(s, 'somewhere_salon'),
      tag: '.somewhere',
      title: 'Соседи жалуются на ночные очереди у точки .somewhere',
      desc: 'У двери собираются фанаты, играет музыка и горят экраны телефонов. Закрыть выдачу по тайм-слотам или устроить настоящий салон с правилами?',
      choices: [
        {
          title: 'Сделать закрытый ночной салон с записью по времени',
          fx: { cash: -45000, loyalty: 11, hype: 7, dna: { underground: 10, craft: 4 } },
          setFlag: 'somewhere_salon'
        },
        {
          title: 'Ускорить выдачу молча, чтобы не привлекать внимание',
          fx: { loyalty: -4, burnout: -6 }
        }
      ]
    },
    {
      id: 'ev_cdek_lost_parcel',
      domain: 'delivery',
      cause: 'Поток посылок через СДЭК',
      priority: 61,
      causal: true,
      condition: (s) => s.logisticsId === 'cdek' && ((s.dropsSold || 0) >= 50 || s.deliveryQueue >= 20) && !__hasFlag(s, 'cdek_personal'),
      tag: 'СДЭК',
      title: 'На сортировке ПВЗ потеряли 6 редких посылок',
      desc: 'Клиенты ждут в чате. Можно лично отвезти замены из архива или публично переложить вину на службу доставки.',
      choices: [
        {
          title: 'Отвезти замены из архива лично и с подарком',
          fx: { cash: -55000, loyalty: 13, hype: 5, dna: { craft: 6, underground: 6 } },
          setFlag: 'cdek_personal'
        },
        {
          title: 'Составить претензию и попросить клиентов подождать',
          fx: { loyalty: -9, cash: 25000 }
        }
      ]
    },
    {
      id: 'ev_moped_gang',
      domain: 'delivery',
      cause: (s) => `Парк вырос до ${s.mopeds} мопедов`,
      priority: 62,
      causal: true,
      condition: (s) => s.mopeds >= 3 && !__hasFlag(s, 'courier_uniform'),
      tag: 'Флот мопедов',
      title: 'Ваших курьеров на мопедах снимают в TikTok как банду бренда',
      desc: 'Чёрные мопеды стали живой рекламой города. Одеть их в фирменную униформу или сохранить анонимный стиль?',
      choices: [
        {
          title: 'Сшить фирменную ветрозащитную форму для курьеров',
          fx: { cash: -60000, hype: 12, loyalty: 7, dna: { media: 9, underground: 5 } },
          setFlag: 'courier_uniform'
        },
        {
          title: 'Оставить их без логотипов — только посвящённые поймут',
          fx: { loyalty: 9, hype: 5, dna: { underground: 11 } }
        }
      ]
    },
    {
      id: 'ev_turbo_habit',
      domain: 'delivery',
      cause: (s) => `${__act(s, 'turbo')} экспресс-разгрузки подряд`,
      priority: 58,
      condition: (s) => __act(s, 'turbo') >= 2,
      tag: 'Экспресс-ритм',
      title: 'Покупатели привыкли к молниеносной доставке',
      desc: 'После серии экспресс-разгрузок аудитория теперь ждёт трек-номер в тот же вечер.',
      choices: [
        {
          title: 'Закрепить стандарт «доставка в день релиза»',
          fx: { cash: -50000, hype: 8, loyalty: 8, dna: { media: 6, craft: 4 } }
        },
        {
          title: 'Честно предупредить о реальных сроках упаковки',
          fx: { burnout: -8, loyalty: 4, dna: { underground: 4 } }
        }
      ]
    },
    // ── ГЛУБОКИЕ СЕМАНТИЧЕСКИЕ ВЕТКИ: СТРАТЕГИЯ И БОТЫ ──
    {
      id: 'ev_rebrand_backlash',
      domain: 'strategy',
      cause: 'Смена позиционирования бренда',
      priority: 64,
      causal: true,
      condition: (s) => (__st(s).strategySwitches || 0) >= 1 && !__hasFlag(s, 'rebrand_healed'),
      tag: 'Ребрендинг',
      title: 'Сцена обсуждает смену курса .solutions',
      desc: 'Резкий разворот стратегии не остался незамеченным. Объяснить логику нового этапа или ответить без слов сильной вещью?',
      choices: [
        {
          title: 'Выйти с честным письмом о росте бренда',
          fx: { loyalty: 11, hype: 5, dna: { underground: 5, media: 4 } },
          setFlag: 'rebrand_healed'
        },
        {
          title: 'Молчать и ответить качеством следующего дропа',
          fx: { quality: 8, hype: 6, dna: { craft: 8, avantgarde: 5 } },
          setFlag: 'rebrand_healed'
        }
      ]
    },
    {
      id: 'ev_shield_peace',
      domain: 'community',
      cause: 'Установленная анти-бот защита',
      priority: 58,
      condition: (s) => s.botShield && s.hype >= 68 && !__hasFlag(s, 'otc_crackdown'),
      tag: 'Перекупы',
      title: 'Боты отсечены, но перекупы ушли на серый OTC-рынок',
      desc: 'Скрипты больше не берут сайт, поэтому реселлеры скупают слоты у людей вручную. Объявить войну или игнорировать?',
      choices: [
        {
          title: 'Банить замеченных перекупов по базе заказов',
          fx: { cash: -35000, loyalty: 12, hype: 4, dna: { underground: 10 } },
          setFlag: 'otc_crackdown'
        },
        {
          title: 'Не тратить нервы — вторичка лишь подогревает спрос',
          fx: { hype: 9, loyalty: -5, dna: { media: 7 } }
        }
      ]
    },
    {
      id: 'ev_bot_hero',
      domain: 'community',
      cause: 'Ручная блокировка ботов-реселлеров',
      priority: 59,
      causal: true,
      condition: (s) => (s.sys?.botsBanned || 0) >= 1 && !s.botShield,
      tag: 'Комьюнити',
      title: 'После ручного бана ботов фанаты предложили помощь',
      desc: 'Подписчики оценили, что {nickname} лично защитил тираж, и готовы бесплатно модерировать чаты релиза.',
      choices: [
        {
          title: 'Собрать закрытый совет модераторов из своих',
          fx: { loyalty: 10, burnout: -8, dna: { underground: 9 } }
        },
        {
          title: 'Поблагодарить всех и оставить контроль у команды',
          fx: { loyalty: 5, quality: 4 }
        }
      ]
    },
    // ── ЭХО ПРИНЯТЫХ И ОТКЛОНЁННЫХ ПРЕДЛОЖЕНИЙ ──
    {
      id: 'ev_after_popup_success',
      domain: 'proposals',
      cause: 'Эхо: принятый поп-ап в .somewhere',
      priority: 63,
      causal: true,
      condition: (s) => __accepted(s, 'p2') && s.dropsCount >= 2,
      tag: 'Эхо поп-апа',
      title: 'После ночного поп-апа в .somewhere требуют продолжения',
      desc: 'Тот вечер стал легендарным в чатах. Постоянные гости просят сделать закрытые примерки регулярными.',
      choices: [
        {
          title: 'Устроить серию тайных примерок для своих',
          fx: { cash: -50000, loyalty: 12, hype: 6, dna: { underground: 10, craft: 4 } }
        },
        {
          title: 'Оставить тот вечер единственной легендой',
          fx: { hype: 9, dna: { avantgarde: 6, underground: 5 } }
        }
      ]
    },
    {
      id: 'ev_after_decline_popup',
      domain: 'proposals',
      cause: 'Эхо: отказ от ночного поп-апа в .somewhere',
      priority: 62,
      causal: true,
      condition: (s) => __declined(s, 'p2') && s.dropsCount >= 1,
      tag: 'Тень онлайна',
      title: 'Локальные блоги спрашивают, почему .solutions избегает улицы',
      desc: 'После отказа от поп-апа в .somewhere о бренде говорят как о «чисто экранном проекте». Выйти в люди или защитить онлайн-эстетику?',
      choices: [
        {
          title: 'Сделать тихий вечерний показ без анонсов',
          fx: { cash: -40000, loyalty: 10, hype: 6, dna: { underground: 9 } }
        },
        {
          title: 'Закрепить образ загадочного диджитал-бренда',
          fx: { hype: 8, dna: { avantgarde: 9, media: 4 } }
        }
      ]
    },
    {
      id: 'ev_after_3d_drop',
      domain: 'proposals',
      cause: 'Эхо: диджитал-дроп с 3D-художником',
      priority: 64,
      causal: true,
      condition: (s) => __accepted(s, 'p3') || __hasFlag(s, 'digital_3d_collab'),
      tag: 'Эхо 3D',
      title: '3D-художник предлагает развить визуальную вселенную',
      desc: 'Рендеры прошлого коллаба разошлись по дизайн-каналам. Инвестировать в полноценный виртуальный шоурум?',
      choices: [
        {
          title: 'Запустить интерактивный AR-шоурум',
          fx: { cash: -85000, hype: 14, dna: { avantgarde: 12, media: 6 } },
          setFlag: 'ar_showroom'
        },
        {
          title: 'Ограничиться красивым архивным каталогом',
          fx: { quality: 6, loyalty: 5, dna: { craft: 6 } }
        }
      ]
    },
    {
      id: 'ev_after_esports',
      domain: 'proposals',
      cause: 'Эхо: коллаб с киберспортом (AMKAL)',
      priority: 64,
      causal: true,
      condition: (s) => __accepted(s, 'p4'),
      tag: 'Эхо AMKAL',
      title: 'Волна геймеров заполнила Telegram-канал бренда',
      desc: 'После кейса с киберспортом пришло много новой аудитории. Подстроиться под массовый хайп или мягко отфильтровать ядро?',
      choices: [
        {
          title: 'Поймать волну и сделать яркий мерч-дроп',
          fx: { cash: 190000, hype: 10, loyalty: -7, dna: { media: 10, underground: -8 } },
          setFlag: 'esports_wave'
        },
        {
          title: 'Опубликовать строгий арт-лукбук, чтобы вернуть тон',
          fx: { loyalty: 9, quality: 5, hype: -4, dna: { underground: 8, craft: 5 } }
        }
      ]
    },
    {
      id: 'ev_after_cloud',
      domain: 'proposals',
      cause: 'Эхо: технологичный проект с Cloud.ru',
      priority: 63,
      causal: true,
      condition: (s) => __accepted(s, 'p5'),
      tag: 'Эхо Cloud.ru',
      title: 'Тех-медиа зовут {nickname} выступить про будущее моды',
      desc: 'После контракта с Cloud.ru бренд воспринимают как серьёзного игрока на стыке технологий и одежды.',
      choices: [
        {
          title: 'Выступить со сцены и собрать деловые связи',
          fx: { cash: 140000, hype: 9, loyalty: -3, dna: { media: 8, avantgarde: 5 } },
          setFlag: 'tech_speaker'
        },
        {
          title: 'Отказаться от микрофона и вернуть деньги в цех',
          fx: { quality: 8, loyalty: 6, dna: { craft: 8 } }
        }
      ]
    },
    {
      id: 'ev_after_exhibition',
      domain: 'proposals',
      cause: 'Эхо: архивная выставка «Богема → .solutions»',
      priority: 63,
      causal: true,
      condition: (s) => __accepted(s, 'p6'),
      tag: 'Эхо выставки',
      title: 'Частные коллекционеры хотят выкупить самые первые семплы',
      desc: 'После ретроспективы поступило предложение откупить прототипы первого дня.',
      choices: [
        {
          title: 'Продать часть раннего архива за крупный чек',
          fx: { cash: 240000, hype: 5, loyalty: -4 },
          setFlag: 'sample_archive_sold'
        },
        {
          title: 'Оставить архив нетронутым как память студии',
          fx: { loyalty: 10, quality: 7, dna: { craft: 10, underground: 6 } }
        }
      ]
    },
    {
      id: 'ev_after_corp_pattern',
      domain: 'proposals',
      cause: (s) => `Принято ${__props(s).corpAccepted || 2} корпоративных сделок`,
      priority: 65,
      causal: true,
      condition: (s) => (__props(s).corpAccepted || 0) >= 2 && !__hasFlag(s, 'corp_label') && !__hasFlag(s, 'corp_rebelled'),
      tag: 'Репутация',
      title: 'Соперники по сцене прозвали .solutions «мерч-студией»',
      desc: 'Серия коммерческих контрактов принесла деньги, но андеграунд-тусовка ставит под сомнение независимость бренда.',
      choices: [
        {
          title: 'Принять бизнес-роль и поднять чеки в B2B',
          fx: { cash: 210000, loyalty: -8, dna: { media: 8, underground: -10 } },
          setFlag: 'corp_label'
        },
        {
          title: 'Выпустить дерзкий самокритичный дроп без спонсоров',
          fx: { cash: -75000, loyalty: 13, hype: 8, dna: { underground: 10, avantgarde: 6 } },
          setFlag: 'corp_rebelled'
        }
      ]
    },
    // ── ВНУТРЕННИЙ КОНФЛИКТ ДНК БРЕНДА ──
    {
      id: 'ev_dna_identity_crisis',
      domain: 'strategy',
      cause: 'Конфликт андеграунда и медиа',
      priority: 61,
      condition: (s) => __dna(s, 'underground') >= 60 && __dna(s, 'media') >= 60 && s.dropsCount >= 1,
      tag: 'На лезвии',
      title: '.solutions разрывается между культом и мейнстримом',
      desc: 'О бренде пишут большие каналы, но ядро всё ещё требует камерности. Решите, какая половина сейчас главная.',
      choices: [
        {
          title: 'Сместить баланс в сторону закрытой сцены',
          fx: { loyalty: 10, hype: -4, dna: { underground: 10, media: -8 } }
        },
        {
          title: 'Открыть двери и превратить шум в империю',
          fx: { cash: 130000, hype: 10, loyalty: -6, dna: { media: 10, underground: -8 } }
        }
      ]
    },
    {
      id: 'ev_memo_box',
      domain: 'drops',
      cause: 'Ставка на формат MEMO-BOX',
      priority: 56,
      condition: (s) => __prod(s, 'memo_box') >= 2 && !__hasFlag(s, 'memo_viral'),
      tag: 'MEMO-BOX',
      title: 'Распаковки MEMO-BOX захватили ленту коротких видео',
      desc: 'Коробки стали вирусным объектом — люди снимают анбоксинг чаще, чем сами вещи. Вложиться в арт-упаковку или вернуть фокус на одежду?',
      choices: [
        {
          title: 'Сделать коллекционную упаковку с секретным вложением',
          fx: { cash: -45000, hype: 13, loyalty: 6, dna: { media: 10, avantgarde: 6 } },
          setFlag: 'memo_viral'
        },
        {
          title: 'Упростить коробку и пустить бюджет в ткани',
          fx: { quality: 9, loyalty: 5, dna: { craft: 9 } },
          setFlag: 'memo_viral'
        }
      ]
    },
    {
      id: 'ev_audit_transparency',
      domain: 'studio',
      cause: (s) => `Проведено ${__act(s, 'audit')} аудита фабрики`,
      priority: 58,
      causal: true,
      condition: (s) => __act(s, 'audit') >= 2 && !__hasFlag(s, 'open_qa'),
      tag: 'Контроль качества',
      title: 'Ваши регулярные аудиты фабрики стали темой в проф-чатах',
      desc: 'Подписчики хотят увидеть, как вы реально проверяете швы и фурнитуру. Выложить честный отчёт или держать стандарты закрытыми?',
      choices: [
        {
          title: 'Опубликовать открытый разбор брака и стандартов',
          fx: { loyalty: 11, quality: 7, hype: 5, dna: { craft: 9, underground: 5 } },
          setFlag: 'open_qa'
        },
        {
          title: 'Держать внутренние чек-листы в секрете',
          fx: { quality: 6, burnout: -6, dna: { craft: 5 } },
          setFlag: 'open_qa'
        }
      ]
    },
    {
      id: 'ev_logistics_switch_shock',
      domain: 'delivery',
      cause: 'Смена канала доставки по ходу сезона',
      priority: 57,
      causal: true,
      condition: (s) => (__st(s).logisticsSwitches || 0) >= 1 && s.dropsCount >= 2,
      tag: 'Перестройка доставки',
      title: 'Постоянные покупатели заметили смену формата доставки',
      desc: 'Часть клиентов скучает по прошлому опыту получения посылок. Объяснить выгоду нового канала или добавить фирменный жест?',
      choices: [
        {
          title: 'Вложить открытку с объяснением от основателя',
          fx: { cash: -25000, loyalty: 9, hype: 3, dna: { underground: 6 } }
        },
        {
          title: 'Сфокусироваться на чистой скорости без сантиментов',
          fx: { hype: 5, burnout: -5, dna: { media: 4 } }
        }
      ]
    },
    {
      id: 'ev_tax_inspection',
      domain: 'budget',
      cause: 'Крупный оборот и совмещение B2B с розницей',
      priority: 61,
      causal: true,
      condition: (s) => (__st(s).cashPeak || 0) >= 2800000 && (s.b2bCount || 0) >= 1 && !__hasFlag(s, 'tax_clean'),
      tag: 'Финансы',
      title: 'Бухгалтер предупреждает о смешении B2B и розничных потоков',
      desc: 'Рост бренда привлёк внимание к документам. Навести порядок в учёте заранее или рискнуть и отложить ради темпа?',
      choices: [
        {
          title: 'Перестроить учёт и закрыть все риски',
          fx: { cash: -85000, quality: 4, burnout: -8, dna: { craft: 5 } },
          setFlag: 'tax_clean'
        },
        {
          title: 'Отложить бумаги — сейчас важнее рост',
          fx: { cash: 40000, burnout: 10, loyalty: -3 }
        }
      ]
    },
    {
      id: 'ev_after_matchbox_deal',
      domain: 'proposals',
      cause: 'Эхо: сделка с сетью MATCHBOX',
      priority: 62,
      causal: true,
      condition: (s) => __accepted(s, 'p7'),
      tag: 'Эхо ритейла',
      title: 'Региональные магазины MATCHBOX просят вторую полку',
      desc: 'Первая партия в 40 точках разлетелась быстрее плана. Удвоить присутствие в масс-маркете или поставить лимит на бренд?',
      choices: [
        {
          title: 'Расширить контракт и забрать объём',
          fx: { cash: 260000, hype: 8, loyalty: -8, dna: { media: 10, underground: -9 } }
        },
        {
          title: 'Жёстко ограничить тираж для сетей',
          fx: { loyalty: 9, quality: 6, dna: { craft: 7, underground: 6 } }
        }
      ]
    },
    {
      id: 'ev_after_design_school',
      domain: 'proposals',
      cause: 'Эхо: кураторство в школе дизайна',
      priority: 63,
      causal: true,
      condition: (s) => __accepted(s, 'p8') && !__hasFlag(s, 'school_mentee'),
      tag: 'Наследие',
      title: 'Лучший студент курса принёс гениальный скетч куртки',
      desc: 'Ваши воркшопы дали реальный плод: появился талант, который понимает код .solutions с полуслова.',
      choices: [
        {
          title: 'Взять в студию и выпустить капсулу под его именем',
          fx: { cash: -60000, quality: 10, loyalty: 11, hype: 6, dna: { craft: 11, underground: 7 } },
          setFlag: 'school_mentee'
        },
        {
          title: 'Помочь ему запустить собственный мини-бренд',
          fx: { loyalty: 10, hype: 8, dna: { underground: 10, avantgarde: 5 } },
          setFlag: 'school_mentee'
        }
      ]
    },
    {
      id: 'ev_after_decline_esports',
      domain: 'proposals',
      cause: 'Эхо: отказ от киберспорт-коллаба AMKAL',
      priority: 60,
      causal: true,
      condition: (s) => __declined(s, 'p4'),
      tag: 'Верность тону',
      title: 'После отказа AMKAL независимые режиссёры предложили коллаб',
      desc: 'Отказ от лёгких денег киберспорта заметили в арт-среде: ваш вкус снова стоит дороже чеков.',
      choices: [
        {
          title: 'Снять короткометражку-манифест о бренде',
          fx: { cash: -55000, hype: 10, loyalty: 10, dna: { avantgarde: 9, underground: 8 } }
        },
        {
          title: 'Поблагодарить и остаться в тихом режиме',
          fx: { loyalty: 6, burnout: -6, dna: { underground: 6 } }
        }
      ]
    },
    {
      id: 'ev_after_decline_bank_prop',
      domain: 'proposals',
      cause: 'Эхо: отказ от предложения ihavefabrics',
      priority: 59,
      causal: true,
      condition: (s) => __declined(s, 'p1') && !__hasFlag(s, 'refused_bank'),
      tag: 'Независимый жест',
      title: 'Редакторы нишевых каналов заметили ваш тихий отказ B2B',
      desc: 'Даже без громкого скандала комьюнити ценит, что студия не взяла первый попавшийся корпоративный контракт.',
      choices: [
        {
          title: 'Выпустить тихий пост о приоритете качества',
          fx: { loyalty: 8, quality: 5, dna: { underground: 7, craft: 5 } }
        },
        {
          title: 'Ничего не объяснять — говорить только вещами',
          fx: { hype: 5, loyalty: 5, dna: { underground: 6 } }
        }
      ]
    },
    {
      id: 'ev_deadline_warning',
      domain: 'season',
      cause: (s) => `До дедлайна осталось ~${Math.max(1, (s.profile?.targetDays || 60) - s.day)} дн.`,
      priority: 59,
      once: true,
      condition: (s) => s.day >= (s.profile?.targetDays || 60) - 10 && !s.won,
      tag: 'Дедлайн',
      title: 'До конца сезона остаётся около 10 дней, {nickname}',
      desc: 'Команда чувствует давление календаря. Сезон скоро закроется, а паспорт оценивает бренд по видимым и скрытым статам — решите, что добить.',
      choices: [
        {
          title: 'Мобилизовать студию в авральный режим',
          fx: { hype: 15, burnout: 18, dna: { media: 6 } }
        },
        {
          title: 'Сбросить лишний хайп и сфокусироваться на качестве',
          fx: { quality: 10, hype: -5, burnout: -6, dna: { craft: 8 } }
        }
      ]
    },
    {
      id: 'ev_queue',
      domain: 'delivery',
      cause: (s) => `В очереди доставки скопилось ${s.deliveryQueue} шт.`,
      repeatable: true,
      cooldownDays: 5,
      priority: 93,
      condition: (s) => s.deliveryQueue >= 55,
      tag: 'Логистика',
      title: 'Очередь на доставку: больше 55 посылок ждут отправки',
      desc: 'Покупатели в чатах ждут трек-номера. Можно срочно нанять доп-курьеров или попытаться потянуть время.',
      choices: [
        {
          title: 'Оплатить срочную разгрузку и отправить посылки',
          fx: { cash: -70000, clearQueue: 60, loyalty: 10 }
        },
        {
          title: 'Попросить подождать: «Ручная упаковка требует времени»',
          fx: { loyalty: -12, hype: -4 }
        }
      ]
    },
    {
      id: 'ev_defect',
      domain: 'studio',
      cause: (s) => `Качество просело до ${s.quality}%`,
      repeatable: true,
      cooldownDays: 6,
      priority: 90,
      condition: (s) => s.quality < __solutionsCfg().threats.qualityLow,
      tag: 'Контроль качества',
      title: 'Жалобы на кривую строчку и молнии с фабрики',
      desc: 'Качество просело ниже допустимого порога. Покупатели выкладывают фото брака в чаты — репутация горит.',
      choices: [
        {
          title: 'Отозвать партию и перешить за свой счёт',
          fx: { cash: -160000, quality: 14, loyalty: 10 }
        },
        {
          title: 'Назвать это «намеренной деконструкцией»',
          fx: { loyalty: -14, quality: -5 }
        }
      ]
    },
    {
      id: 'ev_burnout_crisis',
      domain: 'studio',
      cause: (s) => `Усталость команды достигла ${s.burnout}%`,
      repeatable: true,
      cooldownDays: 7,
      priority: 91,
      condition: (s) => s.burnout >= __solutionsCfg().threats.burnout,
      tag: 'Выгорание',
      title: 'Студия на пределе: дизайнеры срывают правки',
      desc: 'Усталость команды достигла критической отметки. Без перезагрузки пострадает и скорость, и пошив.',
      choices: [
        {
          title: 'Устроить выездную перезагрузку команды',
          fx: { cash: -75000, burnout: -28, loyalty: 4, dna: { craft: 4 } }
        },
        {
          title: 'Дожать смену на кофе и энергетиках',
          fx: { hype: 4, quality: -7, burnout: 6 }
        }
      ]
    },
    {
      id: 'ev_hype_plateau',
      domain: 'media',
      cause: (s) => `Хайп опустился до ${s.hype}%`,
      repeatable: true,
      cooldownDays: 8,
      priority: 64,
      condition: (s) => s.hype < __solutionsCfg().threats.hypeLow && s.dropsCount >= 1,
      tag: 'Охлаждение',
      title: 'Лента остыла: аудитория почти не обсуждает .solutions',
      desc: 'Хайп опустился ниже критического уровня. Нужен осознанный импульс, чтобы вернуть внимание сцены.',
      choices: [
        {
          title: 'Запустить ночную расклейку постеров по городу',
          fx: { cash: -45000, hype: 14, dna: { underground: 8 } }
        },
        {
          title: 'Выложить честный бэкстейдж-разбор тканей',
          fx: { quality: 5, loyalty: 6, hype: 6, dna: { craft: 6 } }
        }
      ]
    },
    {
      id: 'ev_cash_crunch',
      domain: 'budget',
      cause: (s) => `На счету осталось ${Math.round(s.cash / 1000)}k ₽`,
      repeatable: true,
      cooldownDays: 6,
      priority: 94,
      condition: (s) => s.cash < (__solutionsCfg().threats.cashLow || 200000),
      tag: 'Кассовый разрыв',
      title: 'На счету меньше 200k ₽ — цех просит предоплату заранее',
      desc: 'Оборотных средств впритык. Нужно честно решить, как закрыть кассовый разрыв, пока не стало поздно.',
      choices: [
        {
          title: 'Открыть закрытый предзаказ для своих',
          fx: { cash: 180000, loyalty: -4, burnout: 8 }
        },
        {
          title: 'Продать часть архивных сэмплов коллекционерам',
          fx: { cash: 110000, hype: -4, dna: { underground: 4 } }
        }
      ]
    },
    {
      id: 'ev_season_finale',
      condition: () => false,
      tag: 'Финал сезона',
      title: 'Срок сезона подошёл к концу ({day}/{targetDays} дн.)',
      desc: 'Можно зафиксировать итоги прямо сейчас и получить паспорт .solutions, либо взять овертайм +15 дней, чтобы завершить текущие дропы и цели.',
      choices: [
        {
          title: 'Закрыть сезон и получить паспорт',
          fx: {},
          endGame: { catastrophic: false, cause: 'season_end', openPassport: true }
        },
        {
          title: 'Взять овертайм',
          fx: { overtimeDays: 15 },
          fxLabel: '+15 дней на доработку'
        }
      ]
    },
    {
      id: 'ev_rescue_bankrupt',
      condition: () => false,
      tag: 'Последний шанс',
      title: 'Критический кассовый разрыв: касса на нуле',
      desc: 'Долги превысили порог закрытия. Можно экстренно распродать архивные сэмплы и занять у партнёров, чтобы спасти бренд, или закрыть студию.',
      choices: [
        {
          title: 'Экстренно распродать архив и спасти кассу',
          fx: { cash: 260000, loyalty: -8, hype: -4 }
        },
        {
          title: 'Закрыть бренд и признать кассовый разрыв',
          fx: {},
          endGame: { catastrophic: true, cause: 'bankrupt' }
        }
      ]
    },
    {
      id: 'ev_rescue_burnout',
      condition: () => false,
      tag: 'Последний шанс',
      title: 'Студия на грани остановки: выгорание достигло предела',
      desc: 'Команда больше не тянет темп. Можно уйти на экстренный 2-дневный стоп-кран и сбросить напряжение, либо закрыть сезон прямо сейчас.',
      choices: [
        {
          title: 'Экстренный отпуск цеха (сбросить напряжение)',
          fx: { burnout: -28, hype: -6, loyalty: -3 }
        },
        {
          title: 'Остановить студию и закрыть бренд',
          fx: {},
          endGame: { catastrophic: true, cause: 'burnout' }
        }
      ]
    },
    {
      id: 'ev_rescue_exile',
      condition: () => false,
      tag: 'Последний шанс',
      title: 'Комьюнити на грани бойкота',
      desc: 'Лояльность упала до критической отметки. Можно выйти с честным письмом и закрытым жестом для своих, либо закрыть бренд.',
      choices: [
        {
          title: 'Выйти с честным обращением и вернуть доверие',
          fx: { loyalty: 18, hype: -6, burnout: 6 }
        },
        {
          title: 'Признать поражение и закрыть бренд',
          fx: {},
          endGame: { catastrophic: true, cause: 'exile' }
        }
      ]
    }
  ],

  endings: [
    {
      id: 'bankrupt_shadow',
      code: 'END-12 // КРАХ',
      title: 'Кассовый разрыв',
      rank: 'LIQUIDATED',
      stamp: 'BANKRUPT',
      tier: 'bad',
      priority: 100,
      desc: 'Долги перед цехами и логистикой перевесили выручку. Бренд закрыт, лекала ушли в архив.',
      theme: { bg: '#1b1414', card: '#241a1a', ink: '#f2e8e8', muted: '#a88c8c', accent: '#e05252', foil: '#7a2222' },
      match: (s) => s.deathCause === 'bankrupt' || (!s.won && s.cash < __solutionsLimit('bankruptCash', -150000))
    },
    {
      id: 'community_exile',
      code: 'END-11 // БОЙКОТ',
      title: 'Изгнанник комьюнити',
      rank: 'EXILED FOUNDER',
      stamp: 'CANCELLED',
      tier: 'bad',
      priority: 98,
      desc: 'Оверпрайсы, боты или продажа корпорациям отвернули ядро аудитории. Сцена закрыла двери.',
      theme: { bg: '#19141c', card: '#221b26', ink: '#f0ebf5', muted: '#a392ad', accent: '#c95bd6', foil: '#5d2366' },
      match: (s) => s.deathCause === 'exile' || (!s.won && !s.deathCause && s.loyalty <= __solutionsLimit('minLoyalty', 10))
    },
    {
      id: 'burnout_collapse',
      code: 'END-10 // ПЕРЕГРУЗ',
      title: 'Перегруз студии',
      rank: 'OVERLOADED',
      stamp: 'BURNOUT',
      tier: 'bad',
      priority: 96,
      desc: (s) => s.deathCause === 'burnout' || s.burnout >= 90
        ? `Усталость ${s.burnout}% сломала ритм сезона: команда не восстановилась, а бренд остался без пульса.`
        : 'Сезон оборвался на пике нагрузки: ресурсы кончились раньше, чем бренд собрал финал.',
      theme: { bg: '#1c1813', card: '#262018', ink: '#f5efe6', muted: '#b09e88', accent: '#e88b38', foil: '#734114' },
      match: (s) => s.deathCause === 'burnout' || (!s.won && s.gameOver && !s.deathCause && s.burnout >= 90)
    },
    {
      id: 'season_cult',
      code: 'END-14 // ЖИВОЙ КУЛЬТ',
      title: 'Живой культ без финала',
      rank: 'SCENE STAPLE',
      stamp: 'STILL CULT',
      tier: 'simple',
      priority: 80,
      desc: (s) => {
        const td = s.profile?.targetDays || __solutionsCfg().deadlines?.defaultDays || 60;
        return `Сезон закрыт на ${s.day}-й день при дедлайне ${td}. Этапы закрыты не все, но ядро сцены осталось с вами: лояльность ${s.loyalty}%, хайп ${s.hype}%, завершено дропов ${s.dropsCompleted || 0}.`;
      },
      theme: { bg: '#15131a', card: '#221c2e', ink: '#f3eefc', muted: '#a99ec4', accent: '#9b7bff', foil: '#4c3670' },
      match: (s) => __solutionsSeasonEnded(s) && !s.won && s.loyalty >= 72 && s.hype >= 68 && ((s.brand?.dna?.underground || 0) >= 65 || (s.brand?.dna?.craft || 0) >= 65 || (s.flags || []).includes('refused_bank') || (s.flags || []).includes('museum_collab') || (s.flags || []).includes('cult_phantom') || (s.flags || []).includes('press_shadow'))
    },
    {
      id: 'season_industry',
      code: 'END-15 // ИНДУСТРИЯ',
      title: 'Индустриальный сезон',
      rank: 'OPERATOR',
      stamp: 'BUSINESS FIRST',
      tier: 'simple',
      priority: 78,
      desc: (s) => {
        const td = s.profile?.targetDays || __solutionsCfg().deadlines?.defaultDays || 60;
        return `Сезон закрыт на ${s.day}-й день при дедлайне ${td}. Бренд не дошёл до иконы, но оставил обороты: кэш ${Math.round(s.cash / 1000)}k ₽, завершено дропов ${s.dropsCompleted || 0}, продаж ${s.dropsSold || 0}, B2B ${s.b2bCount || 0}, сделок ${s.sys?.proposalsAccepted || 0}.`;
      },
      theme: { bg: '#12161c', card: '#1d2530', ink: '#eaf2fb', muted: '#8ea3b8', accent: '#63b3ed', foil: '#28537a' },
      match: (s) => __solutionsSeasonEnded(s) && !s.won && (s.cash >= 3500000 || (s.dropsCompleted || 0) >= 6 || (s.b2bCount || 0) >= 2 || (s.sys?.proposalsAccepted || 0) >= 2)
    },
    {
      id: 'season_archive',
      code: 'END-13 // АРХИВ СЕЗОНА',
      title: 'Сезон в архиве',
      rank: 'SEASON ARCHIVE',
      stamp: 'ARCHIVED',
      tier: 'simple',
      priority: 70,
      desc: (s) => {
        const td = s.profile?.targetDays || __solutionsCfg().deadlines?.defaultDays || 60;
        const passed = Math.min(Math.max(s.stageIdx || 0, 0), 3);
        return `Сезон закрыт на ${s.day}-й день при дедлайне ${td}. Пройдено этапов: ${passed}/4, дропов запущено ${s.dropsCount || 0}, завершено ${s.dropsCompleted || 0}, продано ${s.dropsSold || 0}, очередь ${s.deliveryQueue || 0}, усталость ${s.burnout || 0}%, неразобранных офферов ${s.expiredProposals || 0}.`;
      },
      theme: { bg: '#181611', card: '#ece5d8', ink: '#211b14', muted: '#7c7160', accent: '#a8763e', foil: '#c9a265' },
      match: (s) => __solutionsSeasonEnded(s) && !s.won
    },
    {
      id: 'cult_icon',
      code: 'END-02 // КУЛЬТ',
      title: 'Абсолютный культ .somewhere',
      rank: 'CULT PHANTOM',
      stamp: 'PURE CULT',
      tier: 'rare',
      priority: 92,
      desc: 'Отказ банкам, коллаб с «Гаражом», культ-цены и верность ядра — .solutions стал неприкасаемым культом сцены.',
      theme: { bg: '#121214', card: '#f2f2f1', ink: '#111111', muted: '#5a5a5d', accent: '#111111', foil: '#8c8b8c' },
      match: (s) => s.won && s.flags.includes('refused_bank') && s.flags.includes('museum_collab') && !s.flags.includes('retail_sellout') && !s.flags.includes('invested') && s.loyalty >= 80 && s.hype >= 85
    },
    {
      id: 'phantom_legend',
      code: 'END-01 // ПРИЗРАК',
      title: 'Легенда без лица',
      rank: 'GHOST ICON',
      stamp: 'NO FACE',
      tier: 'rare',
      priority: 90,
      desc: (s) => `Ни одного B2B-контракта (${s.b2bCount || 0}), ни одного принятого предложения, публичный отказ от прессы и банков — а бренд выиграл на чистом комьюнити. ${s.profile?.nickname || 'Основатель'} так и не показал лицо.`,
      theme: { bg: '#0e1013', card: '#161a20', ink: '#e8ecf2', muted: '#7d8794', accent: '#9fb4d8', foil: '#3a4a6b' },
      match: (s) => s.won && s.flags.includes('cult_phantom') && (s.b2bCount || 0) === 0 && (s.sys?.proposalsAccepted || 0) === 0 && !s.flags.includes('took_bank_b2b') && !s.flags.includes('press_cover') && s.loyalty >= 80
    },
    {
      id: 'forbes_empire',
      code: 'END-04 // ИМПЕРИЯ',
      title: 'Империя Forbes «30 до 30»',
      rank: 'MEDIA CEO',
      stamp: 'FORBES 30',
      tier: 'good',
      priority: 88,
      desc: 'Выход в мейнстрим, миллионные обороты и тотальное доминирование в медиаповестке.',
      theme: { bg: '#1a1811', card: '#f5f1e4', ink: '#1c1910', muted: '#6b634b', accent: '#b58d28', foil: '#d9b54a' },
      match: (s) => s.won && s.flags.includes('mainstream_icon') && s.cash >= 5000000
    },
    {
      id: 'double_agent',
      code: 'END-05 // ДВОЙНАЯ ИГРА',
      title: 'Двойной агент сцены',
      rank: 'SHADOW BROKER',
      stamp: 'DUAL AGENT',
      tier: 'good',
      priority: 86,
      desc: 'Корпоративные бюджеты и уличный фантом-статус одновременно. Никто не понял, как вы это провернули.',
      theme: { bg: '#14151a', card: '#1e2029', ink: '#f2f3f7', muted: '#8c91a6', accent: '#7c8cff', foil: '#39427a' },
      match: (s) => s.won && s.flags.includes('took_bank_b2b') && s.flags.includes('cult_phantom')
    },
    {
      id: 'venture_empire',
      code: 'END-16 // ВЕНЧУР',
      title: 'Венчурная машина',
      rank: 'VENTURE CEO',
      stamp: 'FUNDED SCALE',
      tier: 'good',
      priority: 87,
      desc: 'Инвестиции фонда, агрессивный рост и выход на миллионные обороты. Бренд вырос в индустриального игрока.',
      theme: { bg: '#131720', card: '#1c2331', ink: '#edf3fc', muted: '#8ca0bd', accent: '#60a5fa', foil: '#2b4d82' },
      match: (s) => s.won && s.flags.includes('invested') && s.cash >= 4000000
    },
    {
      id: 'retail_mogul',
      code: 'END-17 // РИТЕЙЛ',
      title: 'Федеральная витрина',
      rank: 'RETAIL NETWORK',
      stamp: '40 STORES',
      tier: 'good',
      priority: 85,
      desc: 'Вещи .solutions встали на полки 40 магазинов MATCHBOX по всей стране — масштаб победил камерность.',
      theme: { bg: '#1a1518', card: '#261e22', ink: '#f8eff3', muted: '#b59ba6', accent: '#f472b6', foil: '#7c2d56' },
      match: (s) => s.won && s.flags.includes('retail_sellout')
    },
    {
      id: 'independent_rebel',
      code: 'END-18 // СУВЕРЕНИТЕТ',
      title: 'Выкупленная свобода',
      rank: 'SOVEREIGN FOUNDER',
      stamp: 'BOUGHT BACK',
      tier: 'rare',
      priority: 89,
      desc: 'Вы взяли топливо у венчурного фонда, выросли и выкупили долю обратно — финал полностью принадлежит основателю.',
      theme: { bg: '#111917', card: '#182522', ink: '#eaf7f3', muted: '#88afa5', accent: '#34d399', foil: '#17664a' },
      match: (s) => s.won && s.flags.includes('invested_buyout')
    },
    {
      id: 'overtime_clutch',
      code: 'END-19 // ОВЕРТАЙМ',
      title: 'Победа в дополнительное время',
      rank: 'OVERTIME CLUTCH',
      stamp: 'OVERTIME',
      tier: 'simple',
      priority: 56,
      desc: (s) => `Сезон продлён на овертайм и закрыт на ${s.day}-й день — команда дожала все 4 этапа вопреки дедлайну.`,
      theme: { bg: '#1b1712', card: '#272119', ink: '#f6efe4', muted: '#ad9c84', accent: '#f59e0b', foil: '#784c0c' },
      match: (s) => s.won && (s.overtimeDays || 0) > 0
    },
    {
      id: 'speedrun_legend',
      code: 'END-06 // СПИДРАН',
      title: 'Молниеносный прорыв',
      rank: 'BLITZ ARCHITECT',
      stamp: 'AHEAD OF TIME',
      tier: 'good',
      priority: 84,
      desc: 'Все 4 этапа пройдены с огромным запасом по времени — индустрия не успела моргнуть.',
      theme: { bg: '#101b1e', card: '#162428', ink: '#e6f6f8', muted: '#85adb5', accent: '#39d0e0', foil: '#145863' },
      match: (s) => s.won && s.profile && s.day * 5 <= (s.profile.targetDays || 60) * 3
    },
    {
      id: 'archive_architect',
      code: 'END-07 // ЛЮКС',
      title: 'Архитектор люкса',
      rank: 'ATELIER MASTER',
      stamp: 'ARCHIVE QUALITY',
      tier: 'simple',
      priority: 62,
      desc: 'Безупречное качество кроя, малые тиражи и высокий чек. Бренд, который шьют, а не штампуют.',
      theme: { bg: '#18191b', card: '#e8e8e6', ink: '#18191b', muted: '#63656b', accent: '#3d5a80', foil: '#98c1d9' },
      match: (s) => s.won && s.quality >= 85 && (s.brand?.strategyId === 'archive_luxury' || (s.brand?.dna?.craft || 0) >= 70 || s.flags.includes('atelier_signed'))
    },
    {
      id: 'digital_avantgarde',
      code: 'END-08 // АВАНГАРД',
      title: 'Диджитал-авангард',
      rank: '3D VISIONARY',
      stamp: 'AVANT-GARDE',
      tier: 'simple',
      priority: 60,
      desc: '3D-эксперименты, квесты в Telegram и смелые силуэты превратили бренд в арт-лабораторию.',
      theme: { bg: '#111915', card: '#17241e', ink: '#e7f7ee', muted: '#81ab95', accent: '#35d488', foil: '#1b6e46' },
      match: (s) => s.won && (s.flags.includes('digital_3d_collab') || s.brand?.strategyId === 'digital_avantgarde' || (s.brand?.dna?.avantgarde || 0) >= 70)
    },
    {
      id: 'photo_finish',
      code: 'END-09 // ФИНИШ',
      title: 'Финиш на последнем дыхании',
      rank: 'LAST LAP',
      stamp: 'BY A NOSE',
      tier: 'simple',
      priority: 55,
      desc: (s) => `Сезон закрыт на ${s.day}-й день при дедлайне ${s.profile?.targetDays || 60}. Этапы пройдены — но без запаса, без триумфа, впритык.`,
      theme: { bg: '#1d1a16', card: '#e9e2d5', ink: '#221d16', muted: '#7a6f5c', accent: '#a8763e', foil: '#c9a265' },
      match: (s) => s.won && s.day >= (s.profile?.targetDays || 60) * 0.8
    },
    {
      id: 'street_legend_end',
      code: 'END-20 // УЛИЧНАЯ ЛЕГЕНДА',
      title: 'Ночная легенда города',
      rank: 'STREET MYTH',
      stamp: 'SECRET COORDS',
      tier: 'rare',
      priority: 86,
      desc: 'Тайные квесты, ночные очереди у .somewhere и курьеры на мопедах превратили .solutions в городской миф.',
      theme: { bg: '#101216', card: '#1a1e26', ink: '#edf1f7', muted: '#8c97aa', accent: '#6ee7b7', foil: '#206b50' },
      match: (s) => s.won && (__hasFlag(s, 'street_legend') || __hasFlag(s, 'somewhere_salon')) && (__hasFlag(s, 'courier_uniform') || s.mopeds >= 3)
    },
    {
      id: 'digital_ar_end',
      code: 'END-21 // AR-ВСЕЛЕННАЯ',
      title: 'Архитектор цифровой моды',
      rank: 'VIRTUAL ATELIER',
      stamp: 'AR SHOWROOM',
      tier: 'good',
      priority: 81,
      desc: '3D-коллабы, вирусные коробки и AR-примерка стёрли границу между тканью и экраном.',
      theme: { bg: '#0f161b', card: '#16222a', ink: '#e8f5fc', muted: '#84a5ba', accent: '#38bdf8', foil: '#125a7a' },
      match: (s) => s.won && __hasFlag(s, 'ar_showroom')
    },
    {
      id: 'atelier_artisan_end',
      code: 'END-22 // РЕМЕСЛО',
      title: 'Дом чистого ремесла',
      rank: 'MASTER HOUSE',
      stamp: 'PURE CRAFT',
      tier: 'good',
      priority: 79,
      desc: 'Номерные сертификаты, редкий склад тканей, открытый контроль качества и верность лекалам.',
      theme: { bg: '#161412', card: '#f0ebe3', ink: '#1d1915', muted: '#6d6256', accent: '#9a6b3d', foil: '#c7a17a' },
      match: (s) => s.won && (__hasFlag(s, 'collector_certs') || __hasFlag(s, 'china_tech_fabric') || __hasFlag(s, 'fabric_vault')) && s.quality >= 85
    },
    {
      id: 'corporate_studio_end',
      code: 'END-23 // БЮРО',
      title: 'Коммерческое дизайн-бюро',
      rank: 'B2B POWERHOUSE',
      stamp: 'CORP STUDIO',
      tier: 'simple',
      priority: 72,
      desc: 'Вы честно выбрали деньги, контракты и масштаб: .solutions стал стабильной индустриальной студией.',
      theme: { bg: '#13161b', card: '#1d222b', ink: '#eef2f7', muted: '#929eb0', accent: '#94a3b8', foil: '#475569' },
      match: (s) => s.won && (__props(s).corpAccepted || 0) >= 2 && (s.b2bCount || 0) >= 1
    },
    {
      id: 'factory_mogul',
      code: 'END-03 // МАГНАТ',
      title: 'Магнат цехов',
      rank: 'INDUSTRY MOGUL',
      stamp: 'B2B TITAN',
      tier: 'simple',
      priority: 10,
      desc: 'Сбалансированная машина производства: стабильный кэш, отлаженные процессы и бренд, который работает как бизнес.',
      theme: { bg: '#161618', card: '#222226', ink: '#f2f2f4', muted: '#94949e', accent: '#c9a265', foil: '#6e5732' },
      match: (s) => s.won
    }
  ],

  achievementRanks: {
    limited: {
      id: 'limited', label: 'Лимитированная', short: 'ЛИМИТ', order: 0,
      color: '#f5b841', rgb: [0.96, 0.72, 0.25],
      shine: { sweep: [1.0, 0.90, 0.55], glint: [1.0, 0.97, 0.86], sparkle: [1.0, 0.68, 0.32] }
    },
    top: {
      id: 'top', label: 'Топ', short: 'ТОП', order: 1,
      color: '#a78bfa', rgb: [0.65, 0.55, 0.98],
      shine: { sweep: [0.77, 0.71, 0.99], glint: [0.96, 0.95, 1.0], sparkle: [0.91, 0.47, 0.98] }
    },
    good: {
      id: 'good', label: 'Хорошая', short: 'ХОРОШАЯ', order: 2,
      color: '#34d399', rgb: [0.20, 0.83, 0.60],
      shine: { sweep: [0.43, 0.91, 0.72], glint: [0.93, 0.99, 0.96], sparkle: [0.20, 0.83, 0.60] }
    },
    medium: {
      id: 'medium', label: 'Средняя', short: 'СРЕДНЯЯ', order: 3,
      color: '#60a5fa', rgb: [0.38, 0.65, 0.98],
      shine: { sweep: [0.58, 0.77, 0.99], glint: [0.94, 0.97, 1.0], sparkle: [0.22, 0.74, 0.97] }
    },
    weak_mid: {
      id: 'weak_mid', label: 'Средне-слабая', short: 'СРЕДНЕ-СЛАБАЯ', order: 4,
      color: '#9ca3af', rgb: [0.61, 0.64, 0.69],
      shine: { sweep: [0.80, 0.84, 0.88], glint: [0.95, 0.96, 0.98], sparkle: [0.58, 0.64, 0.72] }
    },
    easy: {
      id: 'easy', label: 'Легчайшая', short: 'ЛЕГЧАЙШАЯ', order: 5,
      color: '#cbd5e1', rgb: [0.75, 0.80, 0.86],
      shine: { sweep: [0.93, 0.95, 0.98], glint: [1.0, 1.0, 1.0], sparkle: [0.89, 0.91, 0.94] }
    }
  },

  achievements: [
    { id: 'ach_phantom_award', title: 'Фантом премии', desc: 'Отправить курьера на мопеде на премию Forbes вместо себя.', reward: '+8% Хайп', fx: { hype: 8 }, rank: 'limited' },
    { id: 'ach_investor_buyout', title: 'Выкуп свободы', desc: 'Выкупить долю венчурного фонда обратно и вернуть 100% независимость.', reward: '+6% Комьюнити', fx: { loyalty: 6 }, rank: 'limited' },
    { id: 'ach_icon', title: 'Икона .somewhere', desc: 'Пройти все 4 этапа развития .solutions.', reward: 'Легенда сцены', fx: {}, rank: 'limited' },
    { id: 'ach_museum_garage', title: 'Капсула «Гаража»', desc: 'Отказать корпорациям и выпустить лимитную капсулу с Музеем «Гараж».', reward: '+6% Качество', fx: { quality: 6 }, rank: 'top' },
    { id: 'ach_speedrun_season', title: 'Спринт сезона', desc: 'Пройти все 4 этапа и победить, уложившись в две трети дедлайна.', reward: 'Статус легенды', fx: {}, rank: 'top' },
    { id: 'ach_forbes', title: 'Номинант Forbes', desc: 'Пройти медиа-кульминацию бренда в Forbes и ТОП50.', reward: 'Статус индустрии', fx: {}, rank: 'top' },
    { id: 'ach_atelier_artist', title: 'Ателье-подпись', desc: 'Пригласить художника для ручной росписи лимитированной партии.', reward: '+4% Качество', fx: { quality: 4 }, rank: 'top' },
    { id: 'ach_clean_rep', title: 'Чистая репутация', desc: 'Удержать Качество ≥85% и Комьюнити ≥85%.', reward: '+100k ₽', fx: { cash: 100000 }, rank: 'good' },
    { id: 'ach_hype_95', title: 'Абсолютный шум', desc: 'Разогнать Хайп до 95% и выше.', reward: '+4% Комьюнити', fx: { loyalty: 4 }, rank: 'good' },
    { id: 'ach_cult_price', title: 'Культ-прайс', desc: 'Продать лимитный дроп по высокой цене без потери доверия.', reward: '+4% Хайп', fx: { hype: 4 }, rank: 'good' },
    { id: 'ach_manifesto_kept', title: 'Верность коду', desc: 'Подтвердить стартовый манифест бренда на позднем этапе.', reward: '+4% Комьюнити', fx: { loyalty: 4 }, rank: 'good' },
    { id: 'ach_cash_millionaire', title: 'Кэш-резерв 5M', desc: 'Накопить 5 000 000 ₽ на счёте бренда.', reward: '+5% Хайп', fx: { hype: 5 }, rank: 'medium' },
    { id: 'ach_quality_streak', title: 'Трижды безупречно', desc: 'Выпустить 3 дропа подряд с качеством ≥80%.', reward: '+5% Качество', fx: { quality: 5 }, rank: 'medium' },
    { id: 'ach_moped_cult', title: 'Мопедный культ', desc: 'Доставить 250+ заказов фирменными мопедами.', reward: '+5% Хайп', fx: { hype: 5 }, rank: 'medium' },
    { id: 'ach_proposals_3', title: 'Мастер сделок', desc: 'Принять минимум 3 партнёрских предложения из «Сводки».', reward: '+60k ₽', fx: { cash: 60000 }, rank: 'medium' },
    { id: 'ach_street_legend', title: 'Ночная легенда', desc: 'Увести квесты глубже в подполье и получить статус городской легенды.', reward: '+5% Комьюнити', fx: { loyalty: 5 }, rank: 'top' },
    { id: 'ach_upcycle_master', title: 'Вторая жизнь архива', desc: 'Перешить нераспроданные остатки в апсайкл-капсулу.', reward: '+4% Качество', fx: { quality: 4 }, rank: 'good' },
    { id: 'ach_china_membrane', title: 'Секретный рулон', desc: 'Завоевать доверие фабрики Шэньчжэня через YKK и получить закрытую мембрану.', reward: '+5% Качество', fx: { quality: 5 }, rank: 'top' },
    { id: 'ach_courier_crew', title: 'Банда на мопедах', desc: 'Одеть курьеров в фирменную униформу при парке 3+ мопедов.', reward: '+5% Хайп', fx: { hype: 5 }, rank: 'good' }
  ]
};
