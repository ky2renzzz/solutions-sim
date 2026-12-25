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
      attackTicks: 6,
      cooldownDays: 6,
      snipeMax: 20,
      loyaltyPenalty: -9,
      hypePenalty: -4,
      banLoyalty: 5,
      banHype: 3
    },
    pacing: {
      tickMs: { 1: 3800, 2: 1850 },
      pauseOnDrawer: true,
      pauseOnTab: true,
      botAttackAutoSlow: true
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
    tax_clean: 'Белый контур учёта',
    // Флаги живых бесед
    factory_ally: 'Союз с технологом',
    factory_sabotage: 'Подстава цеха',
    broker_informant: 'Информатор против ботов',
    leaked_chat: 'Слитая переписка',
    editor_ally: 'Союз с редакцией',
    critical_article: 'Разгромная колонка',
    designer_loyal: 'Верный напарник',
    patterns_stolen: 'Уведённые лекала',
    shark_trap: 'Кабальная оговорка',
    metrics_leaked: 'Утечка цифр',
    community_ambassador: 'Голос двора',
    community_boycott: 'Тихий бойкот',
    courier_strike: 'Забастовка линии',
    courier_alliance: 'Братство мопедов',
    trademark_dispute: 'Спор за товарный знак',
    rival_outplayed: 'Сорванный клон',
    shenzhen_direct: 'Прямой канал Шэньчжэня',
    customs_hold: 'Таможенный стоп',
    gallery_patron: 'Покровительство галереи',
    gallery_snub: 'Публичный отказ куратора'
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
      cause: 'Нужны деньги в кассу или уже есть первый дроп',
      title: 'Заказ от ihavefabrics: мерч для IT-форума',
      desc: 'Быстрые деньги на счёт, но старые покупатели не любят рекламу корпораций.',
      cash: 220000, hype: -2, loyalty: -5, burnout: 12, dna: { media: 6, underground: -6 }, setFlag: 'ihavefabrics_prop'
    },
    {
      id: 'p2', artDeal: true,
      condition: (s) => s.logisticsId === 'somewhere' || __dna(s, 'underground') >= 54 || s.dropsCount >= 1,
      relevance: (s) => 58 + (__dna(s, 'underground') - 50) * 0.7 + (s.logisticsId === 'somewhere' ? 12 : 0),
      cause: 'Подписчики хотят живую встречу',
      title: 'Ночная примерка в .somewhere',
      desc: 'Показать новые вещи своим до релиза. Укрепит доверие и интерес.',
      cash: -50000, hype: 10, loyalty: 8, burnout: 6, dna: { underground: 8, avantgarde: 4 }
    },
    {
      id: 'p3', artDeal: true,
      condition: (s) => s.hype >= 52 || __dna(s, 'avantgarde') >= 54 || s.brand?.strategyId === 'digital_avantgarde',
      relevance: (s) => 57 + (__dna(s, 'avantgarde') - 50) * 0.9 + (s.hype >= 60 ? 8 : 0),
      cause: 'О бренде много говорят в сети',
      title: 'Совместный 3D-дроп с художником',
      desc: 'Сделать необычную цифровую рекламу и квест вместо обычных фото.',
      cash: -80000, hype: 14, quality: 4, burnout: 5, dna: { avantgarde: 12, media: 5 }, setFlag: 'digital_3d_collab',
      spawnDrop: { prodId: 'memo_box', formatId: 'hunt', qty: 60, name: '3D COLLAB DROP' }
    },
    {
      id: 'p4', corpDeal: true,
      condition: (s) => s.hype >= 56 || __dna(s, 'media') >= 55 || (s.dropsSold || 0) >= 80,
      relevance: (s) => 55 + (__dna(s, 'media') - 50) * 0.9 + (s.cash < 800000 ? 10 : 0),
      cause: 'Большие охваты в Telegram',
      title: 'Мерч для киберспорт-команды AMKAL',
      desc: 'Хороший заработок и новая публика, но старые фанаты могут обидеться.',
      cash: 310000, hype: 14, loyalty: -6, burnout: 10, dna: { media: 10, underground: -10 }
    },
    {
      id: 'p5', corpDeal: true,
      condition: (s) => (s.designers >= 2 && s.dropsCount >= 2) || (s.b2bCount || 0) >= 1,
      relevance: (s) => 54 + s.designers * 5 + (s.b2bCount || 0) * 8,
      cause: 'Команда выросла и тянет крупные заказы',
      title: 'Большой заказ одежды для Cloud.ru',
      desc: 'Крупная выплата в кассу и известность, но дизайнеры сильно устанут.',
      cash: 380000, hype: 8, burnout: 10, dna: { avantgarde: 4, underground: -6 }
    },
    {
      id: 'p6', artDeal: true,
      condition: (s) => s.dropsCount >= 3 && (s.quality >= 78 || __dna(s, 'craft') >= 58),
      relevance: (s) => 58 + (s.quality - 70) * 0.8 + (__dna(s, 'craft') - 50) * 0.7,
      cause: 'Хорошее качество пошива и история релизов',
      title: 'Выставка первых вещей «Богема → .solutions»',
      desc: 'Показать путь бренда вживую. Дорого, зато сильно растёт уважение.',
      cash: -120000, loyalty: 15, quality: 10, hype: 8, dna: { craft: 12, underground: 6 }
    },
    {
      id: 'p7', corpDeal: true,
      condition: (s) => (s.dropsSold || 0) >= 220 || (s.dropsCount >= 4 && s.hype >= 65),
      relevance: (s) => 56 + ((s.dropsSold || 0) >= 350 ? 12 : 0) + (__dna(s, 'media') - 50) * 0.6,
      cause: 'Вещи стабильно раскупают',
      title: 'Полки в сети магазинов MATCHBOX (40 точек)',
      desc: 'Много денег и продаж по стране, но бренд потеряет статус «только для своих».',
      cash: 450000, hype: 10, loyalty: -10, burnout: 8, dna: { media: 12, underground: -8 }, setFlag: 'retail_sellout'
    },
    {
      id: 'p8', artDeal: true,
      condition: (s) => s.dropsCount >= 4 && s.loyalty >= 72 && s.quality >= 78,
      relevance: (s) => 56 + (s.loyalty - 70) * 0.8 + (__dna(s, 'craft') - 50) * 0.6,
      cause: 'Сильная репутация и доверие покупателей',
      title: 'Обучать молодых дизайнеров на курсе',
      desc: 'Денег не принесёт, но укрепит имя бренда и качество вещей.',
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
      cash: 145000, hype: 8, quality: 6, burnout: 6, dna: { craft: 9, avantgarde: 8 },
      consumeUnsold: true,
      spawnDrop: { prodId: 'current', formatId: 'hunt', useUnsoldQty: true, factoryId: 'spb_atelier', forceCult: true, name: 'UPCYCLE ARCHIVE' }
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
    },
    {
      id: 'pp_switch_spb_atelier', artDeal: true,
      condition: (s) => s.factoryId !== 'spb_atelier' && (s.quality >= 72 || __dna(s, 'craft') >= 54 || s.dropsCount >= 2),
      relevance: (s) => 60 + (__dna(s, 'craft') - 50) * 0.8 + (s.quality < 74 ? 10 : 0),
      cause: (s) => `Текущий цех (${s.factoryId}) уступает по контролю`,
      title: 'Перевести пошив в Цех СПб',
      desc: 'Питерское ателье готово взять ваши лекала: выше качество вещей и быстрый контроль малых серий.',
      cash: -45000, quality: 6, dna: { craft: 8 }, setFactoryId: 'spb_atelier'
    },
    {
      id: 'pp_switch_china_oem', corpDeal: true,
      condition: (s) => s.factoryId !== 'china_oem' && !__hasFlag(s, 'china_burned') && (s.dropsCount >= 1 || s.cash < 900000),
      relevance: (s) => 56 + (s.cash < 750000 ? 16 : 0),
      cause: 'Поиск более дешёвой себестоимости',
      title: 'Перенести пошив на фабрику Китай OEM',
      desc: 'Снизит себестоимость тиража (-28%) и вернёт оборотку, но потребует внимания к фурнитуре.',
      cash: 75000, quality: -3, dna: { media: 4, craft: -3 }, setFactoryId: 'china_oem'
    },
    {
      id: 'pp_hire_designer_now', artDeal: true,
      condition: (s) => s.dropsCount >= 1 && s.designers < 3 && (s.burnout >= 35 || s.crafting),
      relevance: (s) => 64 + Math.max(0, s.burnout - 35) * 0.6,
      cause: (s) => `В студии ${s.designers} дизайнер(а), усталость ${s.burnout}%`,
      title: 'Взять в студию ещё одного дизайнера',
      desc: 'Ускорит разработку лекал и сразу снимет часть нагрузки с команды.',
      cash: () => -__solutionsCfg().actions.hire.cost,
      burnout: () => __solutionsCfg().actions.hire.burnout,
      addDesigners: 1, recordAction: 'hire', dna: { craft: 4 }
    },
    {
      id: 'pp_factory_audit_now', artDeal: true,
      condition: (s) => s.dropsCount >= 1 && s.quality < 80,
      relevance: (s) => 66 + (80 - s.quality) * 1.1,
      cause: (s) => `Качество просело до ${s.quality}%`,
      title: 'Провести срочный аудит фабрики',
      desc: 'Технолог проверит строчки, фурнитуру и обновит качество текущей партии в цеху.',
      cash: () => -__solutionsCfg().actions.audit.cost,
      quality: () => __solutionsCfg().actions.audit.quality,
      refreshCraftQuality: true, recordAction: 'audit', dna: { craft: 6 }
    },
    {
      id: 'pp_switch_cdek_now',
      condition: (s) => s.logisticsId !== 'cdek' && (s.deliveryQueue >= 20 || (s.dropsSold || 0) >= 80),
      relevance: (s) => 63 + Math.min(25, s.deliveryQueue * 0.5),
      cause: (s) => `В очереди доставки ${s.deliveryQueue} посылок`,
      title: 'Переключить доставку на ПВЗ / СДЭК',
      desc: 'Высокая пропускная способность разгрузит очередь без найма новых курьеров.',
      cash: -25000, clearQueue: 20, setLogisticsId: 'cdek'
    },
    {
      id: 'pp_switch_somewhere_now', artDeal: true,
      condition: (s) => s.logisticsId !== 'somewhere' && (__dna(s, 'underground') >= 54 || s.loyalty >= 68),
      relevance: (s) => 58 + (__dna(s, 'underground') - 50) * 0.8,
      cause: 'Высокая лояльность ядра аудитории',
      title: 'Открыть самовывоз на точке .somewhere',
      desc: 'Живая выдача посылок у точки: дешевле доставка и больше уличного хайпа.',
      cash: -30000, hype: 6, loyalty: 4, dna: { underground: 6 }, setLogisticsId: 'somewhere'
    },
    {
      id: 'pp_bot_shield_now',
      condition: (s) => !s.botShield && s.hype >= 60,
      relevance: (s) => 68 + (s.hype - 60) * 0.8,
      cause: (s) => `Высокий хайп (${s.hype}%) привлекает ботов`,
      title: 'Подключить анти-бот щит на сайт',
      desc: 'Навсегда защитит дропы от скриптов-перекупщиков и укрепит доверие комьюнити.',
      cash: () => -__solutionsCfg().actions.shield.cost,
      loyalty: () => __solutionsCfg().actions.shield.loyalty,
      botShield: true, recordAction: 'shield'
    },
    {
      id: 'pp_strategy_pivot_craft', artDeal: true,
      condition: (s) => s.brand?.strategyId !== 'archive_luxury' && __dna(s, 'craft') >= 62 && s.dropsCount >= 2,
      relevance: (s) => 60 + (__dna(s, 'craft') - 60) * 1.1,
      cause: (s) => `ДНК «Крафт и люкс» вырос до ${__dna(s, 'craft')}%`,
      title: 'Перестроить курс на «Архивный люкс»',
      desc: 'Официально закрепить высокий чек и статус ремесленного ателье без штрафа за резкий ребрендинг.',
      cash: -60000, quality: 4, setStrategyId: 'archive_luxury', dna: { craft: 5 }
    },
    {
      id: 'pp_strategy_pivot_media', corpDeal: true,
      condition: (s) => s.brand?.strategyId !== 'mass_streetwear' && __dna(s, 'media') >= 62 && s.dropsCount >= 2,
      relevance: (s) => 60 + (__dna(s, 'media') - 60) * 1.1,
      cause: (s) => `ДНК «Медиа-шум» вырос до ${__dna(s, 'media')}%`,
      title: 'Перестроить курс на «Массовый стритвир»',
      desc: 'Открыть +18% спроса под охваты и тиражи без лишней потери лояльности.',
      cash: -60000, hype: 5, setStrategyId: 'mass_streetwear', dna: { media: 5 }
    }
  ],

  semanticEvents: [
    {
      id: 'ev_manifesto',
      domain: 'manifesto',
      cause: 'Первые шаги бренда',
      priority: 55,
      condition: (s) => (s.dropsCount >= 1 || s.crafting || s.hype >= 45 || s.loyalty >= 68) && !s.flags.includes('manifesto_cult') && !s.flags.includes('manifesto_tech'),
      tag: 'Стиль бренда',
      title: 'Каким все увидят .solutions?',
      desc: 'Новые подписчики спрашивают, про что ваш бренд. Выберите направление на старт.',
      choices: [
        {
          title: 'Закрытый бренд для своих, без лишней рекламы',
          fx: { loyalty: 6, hype: 3, dna: { underground: 10, avantgarde: 4 } },
          setFlag: 'manifesto_cult'
        },
        {
          title: 'Ставка на удобный крой, материалы и технологии',
          fx: { cash: -30000, quality: 5, hype: 5, dna: { craft: 8, media: 4 } },
          setFlag: 'manifesto_tech'
        }
      ]
    },
    {
      id: 'ev_leak',
      domain: 'drops',
      cause: 'Фото вещей утекли до старта',
      priority: 58,
      condition: (s) => s.dropsCount >= 1 || s.crafting,
      tag: 'Утечка',
      title: 'Кто-то слил фото ваших новых вещей в Telegram',
      desc: 'Образец сфотографировали на примерке, и снимки уже обсуждают в чатах.',
      choices: [
        {
          title: 'Поддержать шуткой: «Да, это наш ночной секрет»',
          fx: { hype: 8, loyalty: 4, dna: { media: 8, underground: 3 } },
          setFlag: 'office_meme'
        },
        {
          title: 'Удалить посты, запретить съёмку в цеху и поменять крой',
          fx: { cash: -80000, quality: 6, hype: -3, dna: { craft: 8 } },
          setFlag: 'strict_nda'
        }
      ]
    },
    {
      id: 'ev_china_audit',
      domain: 'studio',
      cause: 'Выбрана фабрика Китай OEM',
      priority: 60,
      condition: (s) => s.factoryId === 'china_oem' && s.dropsCount >= 1 && !s.flags.includes('china_burned'),
      tag: 'Шэньчжэнь',
      title: 'Фабрика в Китае предлагает дешёвые молнии вместо нормальных',
      desc: 'Можно сразу сэкономить и забрать деньги в кассу, но вещи станут хуже. Или доплатить за качественные молнии YKK.',
      choices: [
        {
          title: 'Сэкономить на молниях и забрать деньги сейчас',
          fx: { cash: 110000, quality: -9, dna: { craft: -10 } },
          setFlag: 'china_cheap_zip'
        },
        {
          title: 'Доплатить за качественные молнии YKK',
          fx: { cash: -60000, quality: 8, loyalty: 4, dna: { craft: 10 } },
          setFlag: 'china_ykk_paid'
        }
      ]
    },
    {
      id: 'ev_spb_craft',
      domain: 'studio',
      cause: 'Пошив через Цех СПб',
      priority: 60,
      condition: (s) => s.factoryId === 'spb_atelier' && s.dropsCount >= 1,
      tag: 'Цех СПб',
      title: 'Закройщик в Питере предлагает ставить номер на каждой вещи',
      desc: 'Покупатели любят пронумерованные редкие вещи, но на это уйдёт больше денег и времени.',
      choices: [
        {
          title: 'Сделать номерную серию',
          fx: { cash: -45000, quality: 7, loyalty: 6, dna: { craft: 10, underground: 4 } }
        },
        {
          title: 'Отказаться — сейчас важнее не тормозить пошив',
          fx: { burnout: -5, hype: 3 }
        }
      ]
    },
    {
      id: 'ev_bank_capsule',
      domain: 'proposals',
      cause: 'Первый выход бренда на рынок',
      priority: 60,
      condition: (s) => s.dropsCount >= 1 && !s.flags.includes('took_bank_b2b') && !s.flags.includes('refused_bank'),
      tag: 'Выбор пути',
      title: 'Компания ihavefabrics просит сшить мерч для их форума',
      desc: 'Заказ принесёт хорошие деньги, но многие фанаты не любят корпоративную рекламу. Отказ закроет будущие сделки с ihavefabrics.',
      choices: [
        {
          title: 'Взять заказ ради денег в кассу',
          fx: { cash: 280000, burnout: 15, loyalty: -8, b2bDelta: 1, dna: { media: 6, underground: -15 } },
          setFlag: 'took_bank_b2b'
        },
        {
          title: 'Публично отказать: «Мы не шьём мерч для корпораций»',
          fx: { loyalty: 10, hype: 6, quality: 4, dna: { underground: 15, craft: 6 } },
          setFlag: 'refused_bank'
        }
      ]
    },
    {
      id: 'ev_copycat',
      domain: 'drops',
      cause: (s) => `Хайп вырос до ${s.hype}%`,
      priority: 57,
      condition: (s) => s.hype >= 58 && s.dropsCount >= 2,
      tag: 'Плагиат',
      title: 'На маркетплейсах начали продавать точные копии ваших вещей',
      desc: 'Подделки стоят в 4 раза дешевле. Как ответить на это?',
      choices: [
        {
          title: 'Выпустить вещь с насмешкой над подделками',
          fx: { cash: -35000, hype: 10, loyalty: 7, dna: { avantgarde: 8, media: 6 }, spawnDrop: { prodId: 'current', formatId: 'instock', qty: 60, name: 'COPYCAT DROP' } }
        },
        {
          title: 'Нанять юристов и подать жалобу на продавцов',
          fx: { cash: -90000, quality: 6, loyalty: 3, dna: { craft: 5 } }
        }
      ]
    },
    {
      id: 'ev_resell_boom',
      domain: 'community',
      cause: (s) => `Высокий спрос и лояльность ${s.loyalty}%`,
      priority: 56,
      condition: (s) => s.loyalty >= 70 && s.hype >= 62 && s.dropsCount >= 2,
      tag: 'Перекупы',
      title: 'Ваши вещи перепродают на Авито в 2.5 раза дороже',
      desc: 'Постоянные покупатели злятся, что не успевают купить по обычной цене, зато о бренде говорят все.',
      choices: [
        {
          title: 'Сделать закрытую продажу только для старых покупателей',
          fx: { cash: -50000, loyalty: 12, dna: { underground: 10, craft: 4 }, spawnDrop: { prodId: 'current', formatId: 'hunt', qty: 50, name: 'PRIVATE ARCHIVE' } }
        },
        {
          title: 'Поддержать ажиотаж и выпустить дорогую редкую серию',
          fx: { hype: 10, loyalty: -4, dna: { media: 8, craft: 5 }, spawnDrop: { prodId: 'current', formatId: 'hunt', qty: 50, priceMult: 1.4, forceCult: true, name: 'RARE RESELL DROP' } }
        }
      ]
    },
    {
      id: 'ev_garage_museum',
      domain: 'proposals',
      cause: 'После отказа ihavefabrics',
      causal: true,
      priority: 66,
      condition: (s) => s.flags.includes('refused_bank'),
      tag: 'Музей «Гараж»',
      title: 'Вас заметил Музей «Гараж» и зовёт сделать совместную серию',
      desc: 'Кураторы оценили вашу независимость и предлагают сделать форму и арт-объекты для музея.',
      choices: [
        {
          title: 'Согласиться и сделать серию для музея',
          fx: { cash: -70000, quality: 12, loyalty: 12, hype: 10, dna: { craft: 12, avantgarde: 10, underground: 6 }, spawnDrop: { prodId: 'vorot_parka', formatId: 'hunt', qty: 50, factoryId: 'spb_atelier', forceCult: true, name: 'GARAGE EDITION' } },
          setFlag: 'museum_collab'
        },
        {
          title: 'Отказаться и остаться полностью уличным брендом',
          fx: { loyalty: 6, hype: 5, dna: { underground: 12 } }
        }
      ]
    },
    {
      id: 'ev_underground_clash',
      domain: 'proposals',
      cause: 'После заказа для ihavefabrics',
      causal: true,
      priority: 66,
      condition: (s) => s.flags.includes('took_bank_b2b'),
      tag: 'Недовольство фанатов',
      title: 'Старые фанаты критикуют вас за работу на корпорацию',
      desc: 'После заказа для ihavefabrics в чатах пишут, что бренд продался.',
      choices: [
        {
          title: 'Устроить бесплатный квест с подарками для своих',
          fx: { cash: -90000, loyalty: 14, hype: 6, dna: { underground: 8 } }
        },
        {
          title: 'Ответить прямо: деньги нужны на качество и рост',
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
      tag: 'Премия Forbes',
      title: 'Вас номинировали в рейтинг Forbes «30 до 30»',
      desc: 'Большие медиа зовут на сцену. Выйти лично за деньгами и связями или устроить дерзкую шутку с курьером?',
      choices: [
        {
          title: 'Прийти на премию лично и забрать контракты',
          fx: { cash: 250000, hype: 12, loyalty: -5, dna: { media: 15, underground: -10 } },
          setFlag: 'mainstream_icon'
        },
        {
          title: 'Отправить за наградой курьера на мопеде вместо себя',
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
          fx: { cash: 220000, loyalty: -10, quality: -6, burnout: 8, dna: { media: 8, underground: -10 }, spawnDrop: { prodId: 'current', formatId: 'instock', qty: 200, name: 'COMMERCIAL DROP' } }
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
          fx: { cash: -60000, loyalty: 8, quality: 6, hype: 4, dna: { craft: 6, underground: 6 }, spawnDrop: { prodId: 'current', formatId: 'hunt', qty: 60, name: 'MANIFESTO CAPSULE' } },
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
      desc: 'После обложки в журнале организаторы дают вам место на показе. Сделать громкое шоу или спокойный показ для магазинов?',
      choices: [
        {
          title: 'Устроить громкое шоу ради внимания в медиа',
          fx: { cash: -140000, hype: 15, burnout: 10, dna: { avantgarde: 10, media: 10 } },
          setFlag: 'fashion_week'
        },
        {
          title: 'Сделать спокойный закрытый показ для закупщиков',
          fx: { cash: 180000, quality: 6, loyalty: -3, dna: { craft: 6, media: 4 } },
          setFlag: 'fashion_week'
        }
      ]
    },
    {
      id: 'ev_retail_backlash',
      domain: 'proposals',
      cause: 'Полки в MATCHBOX',
      causal: true,
      priority: 65,
      condition: (s) => s.flags.includes('retail_sellout') && (s.flags.includes('refused_bank') || (s.brand?.dna?.underground || 0) >= 60),
      tag: 'Недовольство фанатов',
      title: 'Покупатели злятся, что вещи .solutions встали на полки MATCHBOX',
      desc: 'Вы обещали быть независимым брендом, а теперь вещи продаются в обычной сети. Забрать остатки из магазинов или оставить всё ради денег?',
      choices: [
        {
          title: 'Выкупить вещи с полок обратно и закрыть сеть',
          fx: { cash: -150000, loyalty: 12, hype: 4, dna: { underground: 10 } },
          clearFlag: 'retail_sellout'
        },
        {
          title: 'Оставить полки в магазинах — бренду нужны продажи',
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
      tag: 'Лишние деньги',
      title: 'На счету больше 2.2M ₽ — куда вложить свободные деньги?',
      desc: 'Можно открыть свой красивый магазин-шоурум для всех или тихо закупить редкие ткани в запас.',
      choices: [
        {
          title: 'Открыть свой шоурум для гостей',
          fx: { cash: -240000, hype: 11, loyalty: 8, dna: { media: 8, avantgarde: 6 } },
          setFlag: 'showroom_flagship'
        },
        {
          title: 'Закупить редкие ткани в запас на склад',
          fx: { cash: -180000, quality: 10, burnout: -6, dna: { craft: 11, underground: 5 } },
          setFlag: 'fabric_vault'
        }
      ]
    },
    {
      id: 'ev_cash_recovery',
      domain: 'budget',
      cause: 'Выход из просадки кассы',
      priority: 62,
      causal: true,
      condition: (s) => ((__st(s).lowCashDays || 0) >= 2 || (__st(s).cashMin || 9999999) < 400000) && s.cash >= 1200000,
      tag: 'Деньги вернулись',
      title: 'Вы вытянули бюджет после тяжёлого минуса',
      desc: 'Недавно денег не хватало даже на аренду, а теперь в кассе снова больше 1.2M ₽. Рассказать честно покупателям или просто сохранить запас?',
      choices: [
        {
          title: 'Написать честный пост и поблагодарить покупателей',
          fx: { loyalty: 11, hype: 7, dna: { underground: 8, media: 4 } }
        },
        {
          title: 'Не рассказывать про проблемы и спокойно работать дальше',
          fx: { quality: 5, burnout: -8, dna: { craft: 6 } }
        }
      ]
    },
    {
      id: 'ev_margin_trap',
      domain: 'budget',
      cause: 'Частые дешёвые дропы',
      priority: 61,
      causal: true,
      condition: (s) => (__drops(s).belowCost || 0) >= 1 || (__drops(s).dumpings || 0) >= 2,
      tag: 'Слишком дёшево',
      title: 'Покупатели привыкли ждать скидок и не берут по обычной цене',
      desc: 'После дешёвых релизов в чатах пишут, что проще подождать следующей распродажи.',
      choices: [
        {
          title: 'Объявить твёрдо: «Дешёвых скидок больше не будет»',
          fx: { hype: 5, loyalty: 6, quality: 5, dna: { craft: 8, underground: 6 } }
        },
        {
          title: 'Делать ставку на недорогие массовые вещи',
          fx: { cash: 95000, hype: 6, loyalty: -6, dna: { media: 9, underground: -8 } }
        }
      ]
    },
    // ── ГЛУБОКИЕ СЕМАНТИЧЕСКИЕ ВЕТКИ: ДРОПЫ И ПРОДУКТЫ ──
    {
      id: 'ev_preorder_fatigue',
      domain: 'drops',
      cause: (s) => `${__fmt(s, 'preorder')} дропа по предзаказу`,
      priority: 63,
      causal: true,
      condition: (s) => __fmt(s, 'preorder') >= 2,
      tag: 'Долгий предзаказ',
      title: 'Люди в чатах устали ждать, пока сошьют предзаказы',
      desc: 'Покупатели нервничают из-за ожидания. Показать им видео из цеха или положить подарок в посылки?',
      choices: [
        {
          title: 'Снимать и выкладывать видео, как идут дела в цеху',
          fx: { loyalty: 9, hype: 4, burnout: 5, dna: { craft: 6, underground: 5 } },
          setFlag: 'preorder_diary'
        },
        {
          title: 'Положить в каждую посылку небольшой подарок за ожидание',
          fx: { cash: -55000, loyalty: 11, hype: 5, dna: { underground: 6 } }
        }
      ]
    },
    {
      id: 'ev_hunt_police',
      domain: 'drops',
      cause: 'Уличные квесты',
      priority: 63,
      causal: true,
      condition: (s) => __fmt(s, 'hunt') >= 2 || __act(s, 'hunt') >= 2,
      tag: 'Толпа на улице',
      title: 'Ваш ночной квест собрал слишком большую толпу на районе',
      desc: 'Люди бегали по адресам из Telegram, и об этом уже пишут городские паблики.',
      choices: [
        {
          title: 'Уйти в подполье: давать адреса только проверенным в закрытом чате',
          fx: { loyalty: 10, hype: 6, dna: { underground: 12, avantgarde: 5 } },
          setFlag: 'street_legend'
        },
        {
          title: 'Согласовать место заранее и позвать фотографов',
          fx: { cash: -60000, hype: 14, loyalty: -3, dna: { media: 10, underground: -4 } }
        }
      ]
    },
    {
      id: 'ev_repeat_signature',
      domain: 'drops',
      cause: 'Одна и та же вещь два раза подряд',
      priority: 60,
      causal: true,
      condition: (s) => (__drops(s).repeats || 0) >= 1,
      tag: 'Повтор вещи',
      title: 'Подписчики спорят: вы нашли свой стиль или просто повторяетесь?',
      desc: 'Одни любят знакомый фасон, другие требуют придумать что-то совсем новое.',
      choices: [
        {
          title: 'Сделать эту модель постоянной классикой бренда',
          fx: { loyalty: 8, quality: 5, dna: { underground: 8, craft: 6 } },
          setFlag: 'signature_uniform'
        },
        {
          title: 'Пообещать, что следующая вещь будет совсем другой',
          fx: { hype: 10, burnout: 6, dna: { avantgarde: 10, media: 4 } }
        }
      ]
    },
    {
      id: 'ev_cult_frenzy',
      domain: 'drops',
      cause: 'Успех дорогого дропа',
      priority: 62,
      causal: true,
      condition: (s) => (__drops(s).cultPrices || 0) >= 1,
      tag: 'Дорогая серия',
      title: 'Дорогие вещи раскупили сразу — теперь просят номерные паспорта к ним',
      desc: 'Покупатели хотят официальное подтверждение подлинности, чтобы вещь ценилась как коллекционная.',
      choices: [
        {
          title: 'Делать металлические карточки с номером для каждой вещи',
          fx: { cash: -75000, quality: 9, loyalty: 8, dna: { craft: 12, underground: 4 } },
          setFlag: 'collector_certs'
        },
        {
          title: 'Отказаться и выпустить простую недорогую серию для всех',
          fx: { hype: 8, loyalty: 6, dna: { media: 6, underground: -3 }, spawnDrop: { prodId: 'abc_bomber', formatId: 'instock', qty: 140, priceMult: 0.72, allowAccessible: true, name: 'OPEN ACCESS DROP' } }
        }
      ]
    },
    {
      id: 'ev_unsold_warehouse',
      domain: 'drops',
      cause: (s) => `Осталось непроданным ${__drops(s).unsoldUnits || 0} шт.`,
      priority: 65,
      causal: true,
      condition: (s) => (__drops(s).unsoldDrops || 0) >= 1,
      tag: 'Остатки на складе',
      title: 'Коробки с непроданными вещами занимают половину студии',
      desc: 'Остатки портят настроение команде. Перешить их в новые уникальные вещи или распродать со скидкой?',
      choices: [
        {
          title: 'Распороть остатки и сшить из них редкие штучные вещи',
          fx: { cash: -45000, quality: 8, loyalty: 8, hype: 6, dna: { craft: 9, avantgarde: 9 }, consumeUnsold: true, spawnDrop: { prodId: 'current', formatId: 'hunt', useUnsoldQty: true, factoryId: 'spb_atelier', forceCult: true, name: 'UPCYCLE 1-OF-1' } },
          setFlag: 'upcycle_line'
        },
        {
          title: 'Тихо распродать остатки своим за наличные',
          fx: { cash: 135000, hype: -4, loyalty: -3, dna: { media: 4 }, consumeUnsold: true }
        }
      ]
    },
    {
      id: 'ev_double_drop_chaos',
      domain: 'drops',
      cause: 'Два дропа в продаже сразу',
      priority: 59,
      causal: true,
      condition: (s) => (__drops(s).doubleDropDays || 0) >= 2,
      tag: 'Путаница на витрине',
      title: 'Два дропа одновременно путают покупателей',
      desc: 'В чатах не понимают, какой релиз сейчас главный. Обыграть это как задумку или навести порядок?',
      choices: [
        {
          title: 'Назвать это двойным экспериментом «A/B Тест»',
          fx: { hype: 10, burnout: 6, dna: { avantgarde: 9, media: 5 } }
        },
        {
          title: 'Вложиться в рекламу и чётко разделить оба релиза',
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
          fx: { cash: 190000, hype: 10, loyalty: -7, dna: { media: 10, underground: -8 }, spawnDrop: { prodId: 'abc_bomber', formatId: 'instock', qty: 150, name: 'AMKAL WAVE DROP' } },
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
          fx: { cash: -75000, loyalty: 13, hype: 8, dna: { underground: 10, avantgarde: 6 }, spawnDrop: { prodId: 'current', formatId: 'hunt', qty: 70, name: 'NO SPONSORS DROP' } },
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
      id: 'ev_studio_reorg',
      domain: 'studio',
      cause: (s) => `Усталость ${s.burnout}%, дизайнеров: ${s.designers}`,
      priority: 62,
      causal: true,
      condition: (s) => s.dropsCount >= 1 && (s.burnout >= 50 || (s.designers === 1 && s.crafting)),
      tag: 'Студия',
      title: 'Команда просит усилить студию или сбавить темп',
      desc: 'Можно прямо сейчас взять ещё одного дизайнера, отправить студию в отпуск или перенести отшив на более быстрый цех.',
      choices: [
        {
          title: 'Нанять ещё одного дизайнера в студию',
          fx: () => ({ cash: -__solutionsCfg().actions.hire.cost, burnout: __solutionsCfg().actions.hire.burnout, addDesigners: 1, recordAction: 'hire', dna: { craft: 4 } })
        },
        {
          title: 'Устроить отпуск для дизайнеров прямо сейчас',
          fx: () => ({ cash: -__solutionsCfg().actions.rest.cost, burnout: __solutionsCfg().actions.rest.burnout, recordAction: 'rest', loyalty: 3 })
        },
        {
          title: 'Переключить цех на «Цех СПб» (быстрее и качественнее)',
          fx: { cash: -45000, quality: 5, setFactoryId: 'spb_atelier', dna: { craft: 6 } }
        }
      ]
    },
    {
      id: 'ev_quality_crossroads',
      domain: 'studio',
      cause: (s) => `Качество бренда ${s.quality}%`,
      priority: 64,
      causal: true,
      condition: (s) => s.dropsCount >= 1 && s.quality < 76 && s.factoryId !== 'spb_atelier',
      tag: 'Качество и цех',
      title: 'Пошив буксует: пора проверить фабрику или сменить подрядчика',
      desc: 'Лекала и фурнитура требуют вмешательства. Можно провести аудит на месте или сразу уйти в «Цех СПб».',
      choices: [
        {
          title: 'Провести срочный аудит текущей фабрики',
          fx: () => ({ cash: -__solutionsCfg().actions.audit.cost, quality: __solutionsCfg().actions.audit.quality, refreshCraftQuality: true, recordAction: 'audit', dna: { craft: 6 } })
        },
        {
          title: 'Сменить фабрику на «Цех СПб» прямо сейчас',
          fx: { cash: -65000, quality: 8, setFactoryId: 'spb_atelier', refreshCraftQuality: true, dna: { craft: 8 } }
        }
      ]
    },
    {
      id: 'ev_logistics_switch_offer',
      domain: 'delivery',
      cause: (s) => `Очередь доставки выросла до ${s.deliveryQueue} шт.`,
      priority: 63,
      causal: true,
      condition: (s) => s.deliveryQueue >= 28 && s.logisticsId !== 'cdek',
      tag: 'Логистика',
      title: 'Курьеры не успевают за заказами — пора перестроить доставку',
      desc: 'Посылки копятся на складе. Можно переключить канал на СДЭК, докупить мопед или запустить экспресс-разгрузку.',
      choices: [
        {
          title: 'Переключить канал доставки на «ПВЗ / СДЭК»',
          fx: { cash: -25000, clearQueue: 22, setLogisticsId: 'cdek' }
        },
        {
          title: 'Добавить ещё один мопед на линию',
          fx: () => ({ cash: -__solutionsCfg().actions.moped.cost, hype: __solutionsCfg().actions.moped.hype, addMopeds: 1, recordAction: 'moped', clearQueue: 15 })
        },
        {
          title: 'Запустить экспресс-разгрузку очереди',
          fx: () => ({ cash: -__solutionsCfg().actions.turbo.cost, clearQueue: __solutionsCfg().actions.turbo.clearQty, loyalty: __solutionsCfg().actions.turbo.loyalty, recordAction: 'turbo' })
        }
      ]
    },
    {
      id: 'ev_strategy_dna_shift',
      domain: 'strategy',
      cause: 'ДНК бренда перерос стартовый курс',
      priority: 60,
      causal: true,
      condition: (s) => s.dropsCount >= 2 && s.brand?.strategyId === 'underground_cult' && (__dna(s, 'media') >= 60 || __dna(s, 'craft') >= 62),
      tag: 'Курс бренда',
      title: 'Характер .solutions изменился — пора пересмотреть стратегию',
      desc: 'Ваши последние дропы и решения тянут бренд в новую сторону. Можно переключить стратегию прямо сейчас или укрепить старую.',
      choices: [
        {
          title: 'Перестроить курс на «Архивный люкс»',
          fx: { cash: -60000, quality: 5, setStrategyId: 'archive_luxury', dna: { craft: 6 } }
        },
        {
          title: 'Переключить курс на «Диджитал-авангард»',
          fx: { cash: -60000, hype: 6, setStrategyId: 'digital_avantgarde', dna: { avantgarde: 6 } }
        },
        {
          title: 'Остаться в «Андеграунд-культе» и укрепить ядро',
          fx: { loyalty: 6, dna: { underground: 6 } }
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
          fx: { cash: -60000, quality: 10, loyalty: 11, hype: 6, addDesigners: 1, dna: { craft: 11, underground: 7 }, spawnDrop: { prodId: 'vorot_parka', formatId: 'instock', qty: 60, name: 'MENTEE CAPSULE' } },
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
          fx: { cash: -160000, quality: 14, loyalty: 10, refreshCraftQuality: true }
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
          fx: { cash: 180000, loyalty: -4, burnout: 8, spawnDrop: { prodId: 'current', formatId: 'preorder', qty: 80, name: 'BRIDGE PREORDER' } }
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
    { id: 'ach_courier_crew', title: 'Банда на мопедах', desc: 'Одеть курьеров в фирменную униформу при парке 3+ мопедов.', reward: '+5% Хайп', fx: { hype: 5 }, rank: 'good' },
    { id: 'ach_dialogue_ally', title: 'Свой человек', desc: 'Превратить напряжённую беседу в прочный союз без потерь.', reward: '+5% Комьюнити', fx: { loyalty: 5 }, rank: 'good' },
    { id: 'ach_dialogue_scar', title: 'Холодный удар', desc: 'Пережить предательство или подставу после живой встречи и не закрыться.', reward: '+4% Хайп', fx: { hype: 4 }, rank: 'medium' },
    { id: 'ach_gallery_patron', title: 'Музейный уровень', desc: 'Получить покровительство куратора галереи в честной беседе.', reward: '+5% Качество', fx: { quality: 5 }, rank: 'top' }
  ],

  // ── МНОГОШАГОВЫЕ СЕМАНТИЧЕСКИЕ БЕСЕДЫ ("ВСТРЕЧИ") ─────────────────────
  // Без календаря и без рандома: каждый диалог открывается по реальному состоянию,
  // а исход зависит и от ваших реплик в разговоре, и от истории бренда.
  dialogues: [
    {
      id: 'dlg_factory_boss',
      npc: 'Даня',
      role: 'Технолог цеха · Цех на окраине',
      location: 'Курилка у раскройного стола',
      priority: 72,
      condition: (s) => s.dropsCount >= 1 && (s.quality < 74 || (__st(s).factorySwitches || 0) >= 1 || __act(s, 'audit') >= 1),
      cause: (s) => s.quality < 70 ? `Качество просело до ${s.quality}%` : 'Разговор о работе цеха и лекалах',
      inviteText: 'Даня пишет в мессенджер: «{nickname}, зайди в цех после смены. Есть разговор про партию и условия — по телефону такое не решают».',
      refuse: {
        summary: 'Вы не поехали в цех. Даня воспринял это как безразличие к ремеслу.',
        fx: { quality: -4, loyalty: -2, dna: { craft: -5 } }
      },
      initMeter: (s) => ({
        trust: (s.quality >= 74 ? 1 : -1) + (__act(s, 'audit') >= 1 ? 1 : 0) - ((__st(s).factorySwitches || 0) >= 1 ? 1 : 0),
        tension: s.burnout >= 65 ? 2 : 1,
        leverage: s.cash >= 1500000 ? 1 : 0,
        greed: 0
      }),
      turns: {
        start: {
          npcText: (s) => `Слушай, давай без лишних реверансов. ${s.quality < 70 ? 'Последняя партия поехала по швам — ты это и сам видишь.' : 'Я вижу, как вы скачете по объёмам и требованиям.'} || У моих швей на столе сейчас три других бренда с предоплатой. Мне нужно понять: ты со мной строишь качество или просто ищешь, где подешевле?`,
          choices: [
            {
              label: 'Признать брак и вместе поправить лекала',
              delta: { trust: 2, tension: -1 },
              tag: 'respect_craft',
              next: 't2_craft'
            },
            {
              label: 'Надавить на сроки и пригрозить штрафом',
              delta: { trust: -2, tension: 2, leverage: 1, greed: 1 },
              tag: 'pressure',
              next: 't2_pressure'
            }
          ]
        },
        t2_craft: {
          npcText: () => 'Хорошо, что не прячешься за отговорками. Но у меня на руках остаток рулона плотного футера — его просит один крупный маркетплейс. || Если отдам его вам, я сам влечу на неустойку перед ними. Что предложишь, чтобы мы оба не сели в лужу?',
          choices: [
            {
              label: 'Оплатить половину его неустойки и закрепить долгую серию',
              delta: { trust: 2, leverage: 1 },
              tag: 'share_risk',
              next: '__resolve__'
            },
            {
              label: 'Попросить отдать ткань «по-братски» в долг до следующего дропа',
              delta: { trust: -1, greed: 2, tension: 1 },
              tag: 'ask_favor',
              next: '__resolve__'
            }
          ]
        },
        t2_pressure: {
          npcText: () => 'Давить на меня решил? Я двадцать лет закройным столом живу, и пугать меня неустойками — плохая идея. || У меня прямо сейчас лежит заказ с предоплатой вперёд. Если ты такой резкий — давай решим прямо здесь, как дальше работаем.',
          choices: [
            {
              label: 'Сбавить тон: извиниться и выслушать его реальные условия',
              delta: { trust: 1, tension: -1 },
              tag: 'deescalate',
              next: '__resolve__'
            },
            {
              label: 'Дожать ультиматум: либо всё по-твоему, либо меняешь цех завтра',
              delta: { trust: -2, tension: 2, leverage: 1 },
              tag: 'ultimatum',
              next: '__resolve__'
            }
          ]
        }
      },
      resolve: (s, dlg) => {
        const m = dlg.meter;
        const tags = dlg.tags || [];
        if (tags.includes('ultimatum') && (m.leverage >= 2 || s.cash >= 1600000 || s.hype >= 68)) {
          return {
            tone: 'good',
            speech: 'Ладно, {nickname}, вижу — ты не блефуешь и реально можешь забрать заказы хоть завтра. || Мне невыгодно терять такого клиента: я сам снимаю чужую бронь и отдаю приоритет вам без лишних разговоров.',
            summary: 'Сила сработала: жёсткий ультиматум заставил технолога уступить и дать приоритет.',
            choices: [
              {
                label: 'Дожать приоритет в этом цеху и выбить строгий контроль',
                fx: { quality: 10, loyalty: 4, dna: { craft: 7, underground: 4 } },
                setFlag: 'factory_ally'
              },
              {
                label: 'Всё равно показательно перевести отшив в «Цех СПб»',
                fx: { cash: -45000, quality: 8, setFactoryId: 'spb_atelier', dna: { craft: 8 } }
              }
            ]
          };
        }
        if (m.trust >= 2 && s.cash >= 180000) {
          return {
            tone: 'good',
            speech: 'Ладно, {nickname}, вижу — с тобой можно делать вещи, а не просто гнать тираж. || Я снимаю тот заказ и отдаю этот рулон вам. Будем шить в приоритете.',
            summary: 'Помощь и союз: Даня снял чужой заказ и открыл доступ к лучшей ткани.',
            choices: [
              {
                label: 'Закрепить союз предоплатой за рулон',
                fx: { cash: -75000, quality: 12, loyalty: 5, dna: { craft: 10 } },
                setFlag: 'factory_ally'
              },
              {
                label: 'Договориться на лимитную серию без аванса, но с долей от прибыли',
                fx: { quality: 9, hype: 6, dna: { craft: 8, underground: 4 } },
                setFlag: 'factory_ally'
              }
            ]
          };
        }
        if (m.greed >= 2 && m.trust <= 0) {
          return {
            tone: 'bad',
            speech: 'Значит, «по-братски» и на халяву? Хорошо, я услышал, чего стоит твоё слово. || Через день выяснилось, что Даня отшил по твоим лекалам партию для чужого бренда и списал брак на твой счёт.',
            summary: 'Подстава: технолог слил лекала конкуренту и повесил брак на .solutions.',
            choices: [
              {
                label: 'Экстренно перебить партию и сменить цех',
                fx: { cash: -130000, quality: -5, loyalty: 3, setFactoryId: s.factoryId === 'spb_atelier' ? 'ru_outsource' : 'spb_atelier', dna: { craft: 4 } },
                setFlag: 'factory_sabotage'
              },
              {
                label: 'Вынести историю в Telegram и предупредить всю сцену',
                fx: { hype: 9, quality: -8, loyalty: -4, dna: { media: 7 } },
                setFlag: 'factory_sabotage'
              }
            ]
          };
        }
        if (m.tension >= 3 && m.trust < 0) {
          return {
            tone: 'bad',
            speech: 'Всё, разговор окончен. Я устал тащить чужие амбиции на голом энтузиазме. || Даня разочаровался в подходе студии и ушёл к конкурентам, оставив цех без главного закройщика.',
            summary: 'Разочарование: технолог ушёл, а качество и темп просели.',
            choices: [
              {
                label: 'Доплатить старым мастерам за удержание смены',
                fx: { cash: -95000, burnout: 10, quality: -4 }
              },
              {
                label: 'Принять удар и перестроиться на тихую работу',
                fx: { quality: -9, burnout: 6, loyalty: -3 }
              }
            ]
          };
        }
        return {
          tone: 'mixed',
          speech: 'Договорились на сухих рабочих условиях — без дружбы, но и без ножа в спину. || Бартер простой: вы не срываете авансы, я держу базовую строчку.',
          summary: 'Деловой компромисс: цех работает строго по прайсу без бонусов и подстав.',
          choices: [
            {
              label: 'Принять строгий рабочий график',
              fx: { quality: 4, burnout: -4, dna: { craft: 4 } }
            },
            {
              label: 'Заказать проверку первых десяти вещей из новой смены',
              fx: { cash: -35000, quality: 7 }
            }
          ]
        };
      }
    },
    {
      id: 'dlg_reseller_broker',
      npc: 'Влад «Опт»',
      role: 'Серый байер и куратор ресейла',
      location: 'Ночная кофейня у ТТК',
      priority: 73,
      condition: (s) => s.hype >= 58 || (__drops(s).unsoldDrops || 0) >= 1 || s.cash < 650000,
      cause: (s) => s.cash < 650000 ? 'Видит просадку кассы и предлагает обход' : 'Интерес к твоим дропам на вторичном рынке',
      inviteText: 'Влад «Опт» кидает геометку: «{nickname}, есть тема по твоим вещам и деньгам. Без свидетелей, на полчаса».',
      refuse: {
        summary: 'Вы проигнорировали встречу с реселлером. Влад запомнил это.',
        fx: { loyalty: 4, hype: -2, dna: { underground: 4 } }
      },
      initMeter: (s) => ({
        trust: 0,
        tension: s.botShield ? 1 : 0,
        leverage: (s.cash >= 1400000 ? 1 : -1) + (s.loyalty >= 75 ? 1 : 0),
        greed: (__props(s).corpAccepted || 0) >= 1 ? 1 : 0
      }),
      turns: {
        start: {
          npcText: (s) => `Смотри расклад, я говорю прямо. ${s.cash < 700000 ? 'У тебя касса сейчас дышит тяжело — я это вижу по задержкам.' : 'Твои вещи на вторичке забирают с руками.'} || Я могу забирать треть твоего следующего тиража до релиза живым кэшем. Никто не узнает, если сам не сболтнёшь. Интересно?`,
          choices: [
            {
              label: 'Запросить цену и посмотреть, что он предложит',
              delta: { trust: 1, greed: 1 },
              tag: 'probe',
              next: 't2_probe'
            },
            {
              label: 'Отказать в продаже и вытянуть инфу про ботов',
              delta: { leverage: 2, tension: 1 },
              tag: 'flip',
              next: 't2_flip'
            }
          ]
        },
        t2_probe: {
          npcText: () => 'Детали простые: предоплата 50% сегодня на руки, остальное после отгрузки. Взамен скидываешь мне список размеров и дату за сутки до Telegram. || Ну и заодно скажи честно — у тебя сейчас есть реальные проблемы с поставками, на которые мне стоит рассчитывать?',
          choices: [
            {
              label: 'Раскрыть реальное положение дел и согласиться на долю',
              delta: { trust: 1, greed: 2, tension: -1 },
              tag: 'confess_deal',
              next: '__resolve__'
            },
            {
              label: 'Задрать цену вдвое и пригрозить сливом его контактов',
              delta: { trust: -2, tension: 3, leverage: 1 },
              tag: 'extort',
              next: '__resolve__'
            }
          ]
        },
        t2_flip: {
          npcText: () => 'Хитро зашёл... Значит, сам покупать не даёшь, а софт перекупов хочешь вычислить? || Мне боты самому мешают, когда ломают цену. Могу сдать две сетки, которые пасут твои релизы, но просто так я палить людей не буду.',
          choices: [
            {
              label: 'Пообещать ему честный доступ в открытый лист по полной цене',
              delta: { trust: 2, leverage: 1 },
              tag: 'clean_trade',
              next: '__resolve__'
            },
            {
              label: 'Попытаться записать разговор и забрать данные силой',
              delta: { trust: -3, tension: 3 },
              tag: 'betray_attempt',
              next: '__resolve__'
            }
          ]
        }
      },
      resolve: (s, dlg) => {
        const m = dlg.meter;
        const tags = dlg.tags || [];
        if (tags.includes('clean_trade') && m.trust >= 2) {
          return {
            tone: 'good',
            speech: 'Ладно, такой бартер мне даже удобнее. Без серой грязи, просто по-честному. || Держи базу адресов этих перекупов — теперь на сайте сможешь прикрыть им кислород.',
            summary: 'Неожиданный союз: Влад стал информатором против ботов.',
            choices: [
              {
                label: 'Внедрить фильтры по его наводке',
                fx: { cash: -40000, loyalty: 11, hype: 6, dna: { underground: 6 } },
                setFlag: 'broker_informant'
              },
              {
                label: 'Выкупить его старую базу клиентов под официальный лист',
                fx: { cash: -80000, hype: 10, loyalty: 7, dna: { media: 5 } },
                setFlag: 'broker_informant'
              }
            ]
          };
        }
        if (tags.includes('confess_deal') && m.leverage >= 1) {
          return {
            tone: 'good',
            speech: 'Ладно, понял — с тобой не поиграешь втёмную. || Влад принял твои жёсткие рамки: отдал контакты ботоводов и отступные вперед, лишь бы не попасть в чёрный список .solutions.',
            summary: 'Жёсткий перехват: ваша позиция сработала, Влад сдал сетку ботов.',
            choices: [
              {
                label: 'Забрать отступные и закрыть ему доступ к новым дропам',
                fx: { cash: 95000, loyalty: 7, hype: 4, dna: { underground: 6 } },
                setFlag: 'broker_informant'
              },
              {
                label: 'Поставить анти-бот фильтры по его базе',
                fx: { loyalty: 10, hype: 6, botShield: s.cash >= 110000 ? true : false, cash: s.cash >= 110000 ? -60000 : 0, dna: { underground: 8 } },
                setFlag: 'broker_informant'
              }
            ]
          };
        }
        if (m.tension >= 3 && (m.leverage >= 2 || s.botShield || s.loyalty >= 75)) {
          return {
            tone: 'good',
            speech: 'Стой, остынь. Я не собираюсь воевать с брендом, у которого вся сцена за спиной. || Влад отступил и пообещал не трогать твои релизы на вторичке.',
            summary: 'Давление сработало: байер отступил перед вашим авторитетом и защитой.',
            choices: [
              {
                label: 'Закрепить запрет на перекуп и забрать его базу',
                fx: { loyalty: 9, hype: 6, dna: { underground: 7 } },
                setFlag: 'broker_informant'
              },
              {
                label: 'Выставить его переписку как предупреждение другим перекупам',
                fx: { hype: 10, loyalty: 5, dna: { media: 6, underground: 5 } }
              }
            ]
          };
        }
        if (tags.includes('confess_deal') && m.leverage < 1) {
          return {
            tone: 'bad',
            speech: 'Спасибо за откровенность, {nickname}. Ты сам рассказал мне больше, чем нужно. || На следующее утро Влад предал договорённость и выложил скрины вашей встречи в каналы: «Бренд сам продаёт тираж перекупам».',
            summary: 'Предательство: Влад слил переписку в паблики и сорвал репутацию.',
            choices: [
              {
                label: 'Выйти с честным признанием и отменить серую бронь',
                fx: { cash: -50000, loyalty: -9, hype: 5, dna: { underground: -4 } },
                setFlag: 'leaked_chat'
              },
              {
                label: 'Объявить всё фейком и ударить скидочным дропом',
                fx: { cash: 140000, loyalty: -14, hype: -6, dna: { media: 6, underground: -10 } },
                setFlag: 'leaked_chat'
              }
            ]
          };
        }
        if (m.tension >= 3) {
          return {
            tone: 'bad',
            speech: 'Ты зря решил, что можешь меня прогнуть. || Встреча провалилась со скандалом: Влад хлопнул дверью, а ночью по городу пошли слухи, что .solutions срывает поставки.',
            summary: 'Провал переговоров: срыв сделки и чёрный пиар в чатах.',
            choices: [
              {
                label: 'Запустить быстрый тизер реального цеха, чтобы погасить слух',
                fx: { cash: -45000, hype: -4, quality: 5 }
              },
              {
                label: 'Проигнорировать грязь и закрыть комментарии на день',
                fx: { hype: -8, loyalty: -5 }
              }
            ]
          };
        }
        return {
          tone: 'mixed',
          speech: 'Хорошо, забираю остатки по тихому чеку и не лезу в твои новые релизы. || Деньги у тебя, коробки у меня — и расходимся краями.',
          summary: 'Серая сделка: быстрый кэш в обмен на скрытую уступку реселлеру.',
          choices: [
            {
              label: 'Забрать деньги и закрыть глаза на вторичку',
              fx: { cash: 210000, loyalty: -6, hype: 3, dna: { media: 4, underground: -6 } }
            },
            {
              label: 'Отдать только бракованные сэмплы с пометкой «archive»',
              fx: { cash: 110000, loyalty: 3, quality: 3 }
            }
          ]
        };
      }
    },
    {
      id: 'dlg_zine_editor',
      npc: 'Лера',
      role: 'Редактор независимого медиа',
      location: 'Маленький бар в переулке',
      priority: 70,
      condition: (s) => s.dropsCount >= 2 && (s.hype >= 52 || __hasFlag(s, 'took_bank_b2b') || __hasFlag(s, 'refused_bank')),
      cause: 'Хочет понять, настоящий ли ты бренд или просто хайп',
      inviteText: 'Лера присылает сообщение: «{nickname}, давно смотрю за .solutions. Давай поговорим без диктофона под запись? Мне важно понять, куда вы идёте».',
      refuse: {
        summary: 'Вы отказались от встречи с Лерой. Она сделала выводы без вас.',
        fx: { hype: -4, loyalty: -3 }
      },
      initMeter: (s) => ({
        trust: (__hasFlag(s, 'refused_bank') ? 2 : 0) - (__hasFlag(s, 'took_bank_b2b') ? 1 : 0) - ((__props(s).corpAccepted || 0) >= 1 ? 1 : 0),
        tension: 0,
        leverage: 0,
        honesty: 0
      }),
      turns: {
        start: {
          npcText: (s) => `Знаешь, вокруг вас сейчас много шума. ${__hasFlag(s, 'took_bank_b2b') ? 'Люди до сих пор помнят тот корпоративный контракт — спрашивают, не продался ли ты.' : 'Многие считают вас последним честным брендом на районе.'} || Скажи не для прессы: ты делаешь .solutions ради вещи и смысла или это просто красивый трамплин к деньгам?`,
          choices: [
            {
              label: 'Ответить честно — про ошибки, усталость и поиск себя',
              delta: { trust: 2, honesty: 2 },
              tag: 'honest',
              next: 't2_honest'
            },
            {
              label: 'Рассказать красивую историю про большой бизнес',
              delta: { trust: -2, tension: 2 },
              tag: 'pr_mask',
              next: 't2_mask'
            }
          ]
        },
        t2_honest: {
          npcText: () => 'Редко кто так прямо говорит. Большинство сейчас читают заученные лозунги. || У меня на следующей неделе закрывается номер про новую сцену. Я могу либо просто поставить туда вас, либо вообще пойти работать к вам над визуалом и текстом.',
          choices: [
            {
              label: 'Попросить её не писать рекламу, а помочь с живым манифестом бренда',
              delta: { trust: 2, honesty: 1 },
              tag: 'invite_ally',
              next: '__resolve__'
            },
            {
              label: 'Сказать, что сейчас важнее громкий охват в её журнале',
              delta: { trust: 0, tension: 1 },
              tag: 'want_promo',
              next: '__resolve__'
            }
          ]
        },
        t2_mask: {
          npcText: () => 'Вот сейчас я слышу не дизайнера, а пресс-релиз. || Честно? Мне скучно писать про очередную «успешную историю». Либо покажи, что за этим стоит живой человек, либо я так и напишу: глянцевая пустышка.',
          choices: [
            {
              label: 'Снять маску: признать, что устал и боишься сгореть',
              delta: { trust: 2, honesty: 1, tension: -1 },
              tag: 'drop_mask',
              next: '__resolve__'
            },
            {
              label: 'Огрызнуться: пусть пишет что хочет, цифры говорят сами за себя',
              delta: { trust: -2, tension: 2 },
              tag: 'clash',
              next: '__resolve__'
            }
          ]
        }
      },
      resolve: (s, dlg) => {
        const m = dlg.meter;
        const tags = dlg.tags || [];
        if (tags.includes('invite_ally') && m.trust >= 3) {
          return {
            tone: 'good',
            speech: 'Знаешь... я давно хотела поучаствовать в чём-то живом, а не просто оценивать чужое со стороны. || Я в деле. Приведу своего фотографа и пересоберу вам голос бренда.',
            summary: 'Неожиданный союз: Лера присоединилась к визуальной и текстовой части .solutions.',
            choices: [
              {
                label: 'Вместе запустить честный лукбук с бэкстейджем',
                fx: { cash: -45000, loyalty: 13, hype: 10, quality: 5, dna: { underground: 10, craft: 6 } },
                setFlag: 'editor_ally'
              },
              {
                label: 'Поручить ей секретный печатный самиздат для покупателей',
                fx: { cash: -35000, loyalty: 14, quality: 6, dna: { underground: 12 } },
                setFlag: 'editor_ally'
              }
            ]
          };
        }
        if (tags.includes('clash') && (s.hype >= 72 || s.loyalty >= 75)) {
          return {
            tone: 'good',
            speech: 'Ну что ж, спорить с цифрами и твоей аудиторией бессмысленно — ты держишь сцену крепко. || Вместо разгрома Лера признала силу .solutions и выпустила острый, но уважительный разбор.',
            summary: 'Отпор сработал: вы не прогнулись под прессом и перевернули повестку в свою пользу.',
            choices: [
              {
                label: 'Закрепить победу открытым ответом в Telegram',
                fx: { hype: 11, loyalty: 8, dna: { underground: 6, media: 6 } }
              },
              {
                label: 'Оставить её с фактами и вернуться в цех',
                fx: { quality: 5, loyalty: 7, dna: { craft: 6 } }
              }
            ]
          };
        }
        if (m.trust <= -2 || tags.includes('clash')) {
          return {
            tone: 'bad',
            speech: 'Понятно. Значит, я всё увидела правильно с первого вопроса. || Через два дня вышла жёсткая колонка Леры: она разочаровалась в .solutions и написала, что за стилем больше нет живой идеи.',
            summary: 'Разочарование и скандал: разгромная статья ударила по ядру аудитории.',
            choices: [
              {
                label: 'Промолчать и доказать всё качеством следующего дропа',
                fx: { hype: -5, loyalty: -8, quality: 6, dna: { craft: 6 } },
                setFlag: 'critical_article'
              },
              {
                label: 'Раздуть публичный спор ради охвата',
                fx: { hype: 11, loyalty: -12, dna: { media: 10, underground: -8 } },
                setFlag: 'critical_article'
              }
            ]
          };
        }
        if (tags.includes('drop_mask')) {
          return {
            tone: 'mixed',
            speech: 'Вот теперь я верю, что ты живой. Без глянца и понтов. || Я не буду делать из этого сладкую сказку — напишу честный портрет без прикрас.',
            summary: 'Перемирие: честный разговор спас репутацию и привёл нового зрителя.',
            choices: [
              {
                label: 'Согласиться на честный материал без правок',
                fx: { loyalty: 9, hype: 7, burnout: -6, dna: { underground: 6, media: 4 } }
              },
              {
                label: 'Попросить не публиковать пока — просто остаться на связи',
                fx: { loyalty: 6, burnout: -8, dna: { underground: 8 } }
              }
            ]
          };
        }
        return {
          tone: 'mixed',
          speech: 'Интервью вышло скомканным — ты вроде ничего плохого не сказал, но и искры не случилось. || Материал прошёл тихо: ни триумфа, ни катастрофы.',
          summary: 'Провал по эмоциям: встреча не дала ни прорыва, ни нового союзника.',
          choices: [
            {
              label: 'Закрыть тему и вернуться к работе над вещами',
              fx: { hype: -2, quality: 3 }
            },
            {
              label: 'Докинуть платный промо-пост поверх скучного материала',
              fx: { cash: -40000, hype: 8, loyalty: -3, dna: { media: 5 } }
            }
          ]
        };
      }
    },
    {
      id: 'dlg_lead_designer',
      npc: 'Артём',
      role: 'Старший дизайнер студии',
      location: 'Студия, 2 часа ночи',
      priority: 74,
      condition: (s) => s.designers >= 2 && (s.burnout >= 52 || s.dropsCount >= 3),
      cause: (s) => s.burnout >= 65 ? `Усталость команды ${s.burnout}%` : 'Накопившееся напряжение в студии',
      inviteText: 'Артём задерживается после смены: «{nickname}, не уходи пока. Надо поговорить один на один, иначе я завтра просто не выйду».',
      refuse: {
        summary: 'Вы отмахнулись от разговора с Артёмом. Он ушёл хлопнув дверью.',
        fx: { burnout: 10, quality: -6, loyalty: -4 }
      },
      initMeter: (s) => ({
        trust: (s.burnout < 60 ? 1 : -1) + (__act(s, 'rest') >= 1 ? 1 : 0),
        tension: s.burnout >= 70 ? 2 : 1,
        leverage: 0,
        honesty: 0
      }),
      turns: {
        start: {
          npcText: (s) => `Я уже не вывожу этот темп, честно. ${s.burnout >= 70 ? 'Мы горим — правки летят ночью, руки трясутся.' : 'Я рисую лекала, а все лавры и решения забираешь ты.'} || Мне вчера написали из другого бренда и позвали на ставку вдвое спокойнее. Скажи, зачем мне оставаться здесь?`,
          choices: [
            {
              label: 'Признать его вклад, дать передышку и долю авторитета в студии',
              delta: { trust: 2, tension: -1, honesty: 1 },
              tag: 'support',
              next: 't2_support'
            },
            {
              label: 'Жёстко напомнить, что студию поднял ты и без него всё не встанет',
              delta: { trust: -2, tension: 2 },
              tag: 'ego',
              next: 't2_ego'
            }
          ]
        },
        t2_support: {
          npcText: () => 'Слышать это от тебя сейчас важно. Я ведь тоже вложил сюда кусок жизни. || Слушай, у меня в столе лежит личный скетчбук с курткой, которую я берег для себя. Если мы не сдохнем в следующем месяце — можем отдать её в .solutions.',
          choices: [
            {
              label: 'Устроить команде выходной прямо сейчас и дать Артёму вести новый дроп',
              delta: { trust: 2, tension: -1 },
              tag: 'empower',
              next: '__resolve__'
            },
            {
              label: 'Попросить сначала дожать текущий план, а потом уже отдыхать',
              delta: { trust: -1, tension: 2 },
              tag: 'delay_rest',
              next: '__resolve__'
            }
          ]
        },
        t2_ego: {
          npcText: () => 'Вот как... Значит, я просто винтик за зарплату? || Ну хорошо. Только учти: половина черновиков следующего силуэта лежит у меня на личном ноуте, а не на студийном диске.',
          choices: [
            {
              label: 'Остановиться и честно предложить перемирие на равных',
              delta: { trust: 1, tension: -1 },
              tag: 'truce',
              next: '__resolve__'
            },
            {
              label: 'Потребовать сдать диск и уйти прямо сейчас',
              delta: { trust: -3, tension: 3 },
              tag: 'fire',
              next: '__resolve__'
            }
          ]
        }
      },
      resolve: (s, dlg) => {
        const m = dlg.meter;
        const tags = dlg.tags || [];
        if (tags.includes('empower') && m.trust >= 2) {
          return {
            tone: 'good',
            speech: 'Договорились, {nickname}. Вот теперь я снова хочу гореть за этот бренд. || Держи мой личный скетчбук — из него выйдет лучший силуэт сезона.',
            summary: 'Помощь и прорыв: Артём остался верным партнёром и принес сильный концепт.',
            choices: [
              {
                label: 'Запустить его концепт и разгрузить студию',
                fx: { cash: -55000, burnout: -22, quality: 11, hype: 7, dna: { craft: 10, avantgarde: 6 } },
                setFlag: 'designer_loyal'
              },
              {
                label: 'Сделать его со-автором на бирке следующего релиза',
                fx: { burnout: -16, loyalty: 10, quality: 9, dna: { craft: 9, underground: 6 } },
                setFlag: 'designer_loyal'
              }
            ]
          };
        }
        if (tags.includes('fire') && (s.designers >= 2 || s.cash >= 1400000 || s.flags.includes('strict_nda'))) {
          return {
            tone: 'mixed',
            speech: 'Хорошо, я сдаю рабочий диск. Спорить тут не о чем. || Жёсткое увольнение прошло без утечки лекал: вы сразу закрыли позицию новым человеком и навели дисциплину в студии.',
            summary: 'Дисциплина сработала: вы уволили старшего дизайнера без слива черновиков и наняли замену.',
            choices: [
              {
                label: 'Сразу взять замену в штат и пересобрать график',
                fx: { cash: -85000, burnout: -6, quality: 5, addDesigners: 1, recordAction: 'hire', dna: { craft: 5 } }
              },
              {
                label: 'Оставить темп на текущей команде и сэкономить бюджет',
                fx: { burnout: 6, quality: 3, loyalty: 4, dna: { underground: 5 } }
              }
            ]
          };
        }
        if (tags.includes('fire') || m.trust <= -2) {
          return {
            tone: 'bad',
            speech: 'Забирай свой пропуск. || Ночью выяснилось, что Артём забрал с собой черновики лекал и на следующий день уже рисовал похожий крой конкурентам.',
            summary: 'Предательство и потеря: дизайнер ушёл и увёл черновики.',
            choices: [
              {
                label: 'Нанять нового человека и переделать лекала с нуля',
                fx: { cash: -110000, burnout: 14, quality: -6, addDesigners: 1, recordAction: 'hire' },
                setFlag: 'patterns_stolen'
              },
              {
                label: 'Сменить силуэт и выпустить дерзкий пост без его имени',
                fx: { hype: 8, quality: -9, loyalty: -4, burnout: 10 },
                setFlag: 'patterns_stolen'
              }
            ]
          };
        }
        if (m.tension >= 3) {
          return {
            tone: 'bad',
            speech: 'Я больше не могу обещать, что завтра вытяну смену. Я просто выгорел. || Артём ушёл в долгий отпуск без даты возврата — студия просела по темпу.',
            summary: 'Разочарование: старший дизайнер перегорел и заморозил участие.',
            choices: [
              {
                label: 'Отпустить его с премией, чтобы расстаться чисто',
                fx: { cash: -60000, burnout: 8, loyalty: 4 }
              },
              {
                label: 'Закрыть дыру переработками оставшихся ребят',
                fx: { burnout: 18, quality: -5 }
              }
            ]
          };
        }
        return {
          tone: 'mixed',
          speech: 'Ладно, давай попробуем договориться по-человечески. Без резких движений. || Я остаюсь, но от лишних ночных смен отказываюсь сразу.',
          summary: 'Хрупкое перемирие: студия продолжает работу без громкого скандала.',
          choices: [
            {
              label: 'Согласиться на спокойный ритм',
              fx: { burnout: -10, quality: 4 }
            },
            {
              label: 'Усилить студию новым стажёром в помощь',
              fx: { cash: -45000, burnout: -14, quality: 5 }
            }
          ]
        };
      }
    },
    {
      id: 'dlg_angel_shark',
      npc: 'Кирилл',
      role: 'Партнёр частного инвест-клуба',
      location: 'Закрытый кабинет в Сити',
      priority: 71,
      condition: (s) => s.cash >= 1900000 || __hasFlag(s, 'invested') || s.cash < 380000,
      cause: (s) => s.cash < 380000 ? 'Предлагает быстрые деньги при просадке кассы' : 'Заинтересовался ростом оборотов .solutions',
      inviteText: 'Приходит короткое приглашение от Кирилла: «{nickname}, видел ваши цифры. Приезжайте на кофе в Сити — есть разговор про деньги и масштаб».',
      refuse: {
        summary: 'Вы отказались от встречи с инвестором. Свобода осталась при вас.',
        fx: { loyalty: 4, dna: { underground: 5 } }
      },
      initMeter: (s) => ({
        trust: (s.cash >= 1600000 ? 1 : -1) + (s.quality >= 78 ? 1 : 0),
        tension: 0,
        leverage: s.cash >= 1800000 ? 2 : -1,
        greed: 0
      }),
      turns: {
        start: {
          npcText: (s) => `${s.cash < 450000 ? 'Я знаю, что у вас сейчас кассовый зажим — время работает против вас.' : 'Цифры у вас живые, но без крупного плеча вы упрётесь в потолок.'} || Я могу дать 450k ₽ под оборотку уже сегодня. Вопрос простой: что вы готовы отдать взамен — голос в бренде или строгий процент?`,
          choices: [
            {
              label: 'Внимательно проверить условия и предложить прозрачный возвратный займ без доли',
              delta: { trust: 1, leverage: 2 },
              tag: 'read_terms',
              next: 't2_terms'
            },
            {
              label: 'Согласиться поскорее забрать деньги на его стандартных бумагах',
              delta: { greed: 2, leverage: -2 },
              tag: 'rush_money',
              next: 't2_rush'
            }
          ]
        },
        t2_terms: {
          npcText: () => 'Умно. Нечасто молодые марки читают сноски на третьей странице. || Ладно, мне тоже не нужен дохлый актив с бунтующей аудиторией. Но если я даю деньги без доли — мне нужен залог на твои будущие поп-апы или доступ к твоим цифрам продаж.',
          choices: [
            {
              label: 'Показать реальные цифры и поставить жёсткий потолок обязательств',
              delta: { trust: 2, leverage: 1 },
              tag: 'transparent',
              next: '__resolve__'
            },
            {
              label: 'Попытаться блефануть и приукрасить метрики ради лучших условий',
              delta: { trust: -3, tension: 2 },
              tag: 'bluff',
              next: '__resolve__'
            }
          ]
        },
        t2_rush: {
          npcText: () => 'Отлично, люблю тех, кто не тормозит бюрократией. || Вот две бумаги. В первой — перевод денег. Во второй мелким шрифтом право вето на твои цены и выбор фабрик на случай просадки. Подписываем?',
          choices: [
            {
              label: 'Подмахнуть договор, лишь бы быстрее забрать кэш',
              delta: { greed: 2, leverage: -2 },
              tag: 'sign_blind',
              next: '__resolve__'
            },
            {
              label: 'В последний момент остановить ручку и отказаться от кабалы',
              delta: { tension: 2, leverage: 1 },
              tag: 'abort_sign',
              next: '__resolve__'
            }
          ]
        }
      },
      resolve: (s, dlg) => {
        const m = dlg.meter;
        const tags = dlg.tags || [];
        if (tags.includes('sign_blind')) {
          return {
            tone: 'bad',
            speech: 'Приятно иметь дело с такими сговорчивыми людьми, {nickname}. || Через неделю юристы Кирилла подставили студию под жёсткий штраф: оговорка о праве вето сработала в момент первого же спора.',
            summary: 'Подстава в договоре: деньги пришли, но с кабальной оговоркой и скандалом.',
            choices: [
              {
                label: 'Принять условия, забрать кэш и терпеть контроль',
                fx: { cash: 320000, loyalty: -12, burnout: 12, dna: { underground: -10, media: 6 } },
                setFlag: 'shark_trap'
              },
              {
                label: 'Срочно выкупить бумагу через юристов и потерять деньги',
                fx: { cash: -140000, loyalty: 4, burnout: 10 },
                setFlag: 'shark_trap'
              }
            ]
          };
        }
        if (tags.includes('bluff') && (m.leverage >= 2 || s.hype >= 70 || s.cash >= 1500000)) {
          return {
            tone: 'good',
            speech: 'Ладно, вижу — с пустыми руками вы бы так уверенно не торговались. || Блеф сработал: Кирилл побоялся упустить горячий бренд и предложил чистые деньги без входа в долю.',
            summary: 'Блеф сработал: инвестор поверил в ваши альтернативы и уступил условия.',
            choices: [
              {
                label: 'Забрать 260k ₽ без передачи доли и пойти дальше',
                fx: { cash: 260000, hype: 5, loyalty: 4, dna: { media: 6, underground: 4 } }
              },
              {
                label: 'Отказаться в последний момент и поднять цену бренда в чатах',
                fx: { hype: 12, loyalty: 8, dna: { underground: 8 } }
              }
            ]
          };
        }
        if (tags.includes('bluff')) {
          return {
            tone: 'bad',
            speech: 'Ты правда думал, что я не проверю отгрузку и чеки до встречи? || Встреча провалилась: Кирилл выпроводил вас и на злобу слил конкурентам реальный масштаб вашей студии.',
            summary: 'Провал и предательство: блеф вскрылся, а данные утекли на рынок.',
            choices: [
              {
                label: 'Перекрыть утечку новым честным релизом',
                fx: { cash: -50000, hype: -5, loyalty: 4 },
                setFlag: 'metrics_leaked'
              },
              {
                label: 'Перейти в глухую оборону и сменить планы',
                fx: { hype: -8, burnout: 8, quality: 4 },
                setFlag: 'metrics_leaked'
              }
            ]
          };
        }
        if (tags.includes('transparent') && m.trust >= 2 && m.leverage >= 1) {
          return {
            tone: 'good',
            speech: 'Знаешь, я давно не видел такой трезвой головы в стритвире. || Держи честный бридж-транш без входа в долю — вернёшь с продаж, а пока развивай бренд спокойно.',
            summary: 'Помощь на чистых условиях: инвестор дал честный кэш без захвата бренда.',
            choices: [
              {
                label: 'Взять 300k ₽ на развитие цеха и тканей',
                fx: { cash: 300000, quality: 6, dna: { craft: 6 } }
              },
              {
                label: 'Взять вместо денег его закрытый слот в шоуруме',
                fx: { hype: 13, loyalty: 7, dna: { media: 7, avantgarde: 5 } }
              }
            ]
          };
        }
        return {
          tone: 'mixed',
          speech: 'Ты упёрся в самый последний момент — и, честно говоря, это вызывает уважение, пусть сделки и не вышло. || Уходим без контракта, но без вражды.',
          summary: 'Сделка не состоялась: вы сохранили свободу, но остались без чужих денег.',
          choices: [
            {
              label: 'Вернуться в студию с гордостью',
              fx: { loyalty: 7, hype: 3, dna: { underground: 7 } }
            },
            {
              label: 'Выпустить дерзкий пост «Не продались за кофе»',
              fx: { hype: 10, loyalty: 6, dna: { underground: 8, media: 4 } }
            }
          ]
        };
      }
    },
    {
      id: 'dlg_community_voice',
      npc: 'Саша «Архив»',
      role: 'Лидер фанатского чата .solutions',
      location: 'Двор у точки .somewhere',
      priority: 72,
      condition: (s) => s.dropsCount >= 2 && (s.deliveryQueue >= 24 || __fmt(s, 'preorder') >= 1 || s.loyalty < 62),
      cause: (s) => s.deliveryQueue >= 24 ? 'Очереди и ожидание посылок в чате' : 'Напряжение в комьюнити бренда',
      inviteText: 'Саша из старого чата пишет: «{nickname}, в беседе уже кипит. Выйди поговорить лично у точки, пока люди не начали массово отписываться».',
      refuse: {
        summary: 'Вы не вышли к своим. В чатах пошла волна обиды и бойкота.',
        fx: { loyalty: -11, hype: -5 }
      },
      initMeter: (s) => ({
        trust: (s.loyalty >= 65 ? 1 : -1) - (s.deliveryQueue >= 40 ? 1 : 0),
        tension: s.deliveryQueue >= 35 ? 2 : 1,
        leverage: 0,
        honesty: 0
      }),
      turns: {
        start: {
          npcText: (s) => `Слушай, люди реально злятся. ${s.deliveryQueue >= 24 ? `Посылки висят (${s.deliveryQueue} шт.), а в чате тишина.` : 'Пошли разговоры, что бренд зазнался и забыл своих.'} || Я ещё держу ребят от массовых возвратов, но мне нужно понимать: ты правда с нами или мы просто покупатели?`,
          choices: [
            {
              label: 'Без оправданий рассказать про реальную загрузку и попросить помощи с порядком',
              delta: { trust: 2, honesty: 2, tension: -1 },
              tag: 'open_up',
              next: 't2_open'
            },
            {
              label: 'Отшутиться сверху вниз: «Кто хотел, тот дождётся — бренд эксклюзивный»',
              delta: { trust: -3, tension: 2 },
              tag: 'arrogant',
              next: 't2_arrogant'
            }
          ]
        },
        t2_open: {
          npcText: () => 'Окей, вот это уже по-человечески. В чате бесит именно неизвестность, а не задержка сама по себе. || Кстати... у меня тут с собой старый пропуск и один вопрос: ты доверяешь, если я сама помогу развести пару коробок по району?',
          choices: [
            {
              label: 'Проверить её контакты и доверить часть локальной выдачи',
              delta: { trust: 2 },
              tag: 'verify_help',
              next: '__resolve__'
            },
            {
              label: 'Пустить её прямо на склад с редкими сэмплами без проверки',
              delta: { trust: -1, leverage: -2 },
              tag: 'blind_trust',
              next: '__resolve__'
            }
          ]
        },
        t2_arrogant: {
          npcText: () => '«Эксклюзивный»... Ясно. Ты даже не слышишь, что у людей деньги заморожены. || Если ты сейчас не сделаешь шаг навстречу, я не буду больше гасить этот пожар в чате.',
          choices: [
            {
              label: 'Извиниться на месте и пообещать подарок каждому, кто ждёт',
              delta: { trust: 1, tension: -1 },
              tag: 'apologize',
              next: '__resolve__'
            },
            {
              label: 'Сказать, что недовольные могут уйти — останутся «настоящие»',
              delta: { trust: -3, tension: 3 },
              tag: 'dismiss',
              next: '__resolve__'
            }
          ]
        }
      },
      resolve: (s, dlg) => {
        const m = dlg.meter;
        const tags = dlg.tags || [];
        if (tags.includes('blind_trust') && s.hype >= 60) {
          return {
            tone: 'bad',
            speech: 'Спасибо за доверие, {nickname}... || К вечеру выяснилось, что вместе с «Сашей» на склад зашёл её знакомый перекуп: пропали два редких сэмпла и слились на Авито до релиза.',
            summary: 'Подстава: наивность стоила украденных сэмплов и шума на вторичке.',
            choices: [
              {
                label: 'Признать прокол перед чатом и ужесточить доступ',
                fx: { cash: -40000, loyalty: 4, hype: 5, quality: -3 }
              },
              {
                label: 'Объявить сэмплы «недействительными» и заблокировать перекупа',
                fx: { loyalty: -4, hype: 8, dna: { underground: 5 } }
              }
            ]
          };
        }
        if (tags.includes('verify_help') && m.trust >= 2) {
          return {
            tone: 'good',
            speech: 'Вот так всё и должно работать. Я уже написала в чат — народ выдохнул. || Часть заказов я раскидала с ребятами по району, очередь заметно спала.',
            summary: 'Помощь комьюнити: Саша погасила бунт и помогла разгрузить доставку.',
            choices: [
              {
                label: 'Сделать её официальным амбассадором двора',
                fx: { clearQueue: 25, loyalty: 14, hype: 6, dna: { underground: 10 } },
                setFlag: 'community_ambassador'
              },
              {
                label: 'Отблагодарить редкой вещью из архива и закрыть очередь',
                fx: { clearQueue: 30, loyalty: 11, quality: 3, dna: { underground: 7 } },
                setFlag: 'community_ambassador'
              }
            ]
          };
        }
        if (tags.includes('dismiss') && s.loyalty >= 75 && s.deliveryQueue < 30) {
          return {
            tone: 'good',
            speech: 'Ладно, по трекам реально всё чисто — зря я подняла шум раньше времени. || Твёрдая позиция сработала: вы показали факты без суеты, и чат сам успокоился.',
            summary: 'Твёрдость сработала: факты погасили панику без лишних скидок и уступок.',
            choices: [
              {
                label: 'Закрепить открытый трекинг заказов',
                fx: { loyalty: 8, hype: 4, dna: { craft: 5, underground: 4 } }
              },
              {
                label: 'Показать тизер следующего релиза, чтобы переключить внимание',
                fx: { hype: 9, loyalty: 4, dna: { media: 5 } }
              }
            ]
          };
        }
        if (tags.includes('dismiss') || m.tension >= 3) {
          return {
            tone: 'bad',
            speech: 'Хорошо. Значит, услышимся уже в открытом чате, но без меня на твоей стороне. || Саша разочаровалась окончательно и запустила тихий бойкот — часть ядра демонстративно отписалась.',
            summary: 'Разочарование и бойкот: потеряна поддержка ядра комьюнити.',
            choices: [
              {
                label: 'Срочно сделать закрытый жест и вернуть часть людей',
                fx: { cash: -75000, loyalty: -5, hype: -3 },
                setFlag: 'community_boycott'
              },
              {
                label: 'Принять потерю и искать новую аудиторию',
                fx: { loyalty: -14, hype: 4, dna: { media: 6, underground: -10 } },
                setFlag: 'community_boycott'
              }
            ]
          };
        }
        return {
          tone: 'mixed',
          speech: 'Ладно, люди хотя бы услышали человеческий ответ, а не отписку бота. || Пожар притушен, но долги по доставке всё равно нужно закрыть.',
          summary: 'Хрупкое согласие: конфликт заморожен ценой обещания.',
          choices: [
            {
              label: 'Оплатить доп-упаковку, чтобы сдержать слово',
              fx: { cash: -35000, clearQueue: 18, loyalty: 7 }
            },
            {
              label: 'Подарить скидку на будущий дроп тем, кто ждал',
              fx: { loyalty: 6, hype: 4 }
            }
          ]
        };
      }
    },
    {
      id: 'dlg_courier_captain',
      npc: '«Борода»',
      role: 'Старший курьер на мопеде',
      location: 'Ночная заправка на Садовом',
      priority: 71,
      condition: (s) => (s.mopeds >= 2 || s.deliveryQueue >= 30) && s.dropsCount >= 1,
      cause: (s) => s.deliveryQueue >= 30 ? 'Перегруз на маршрутах доставки' : 'Разговор о флоте мопедов и конкурентах',
      inviteText: 'Старший курьер «Борода» маякует после смены: «{nickname}, подъезжай на заправку. Ребята на линии волнуются, плюс конкуренты тут мутят кое-что».',
      refuse: {
        summary: 'Вы проигнорировали курьеров. На следующий день темп доставки просел.',
        fx: { loyalty: -5, burnout: 6 }
      },
      initMeter: (s) => ({
        trust: (s.mopeds >= 2 ? 1 : 0) + (__act(s, 'turbo') >= 1 ? 1 : 0),
        tension: s.deliveryQueue >= 50 ? 2 : 1,
        leverage: 0,
        greed: 0
      }),
      turns: {
        start: {
          npcText: (s) => `Смотри, {nickname}. ${s.deliveryQueue >= 40 ? 'Мы возим до двух ночи, коробки уже не помещаются в кофры.' : 'Мопеды стали заметны в городе, и к ребятам уже подходят конкуренты.'} || Прямо сейчас двоим нашим предложили перейти на чужой бренд за двойную ставку. Как разрулим?`,
          choices: [
            {
              label: 'Поддержать ребят, выслушать про конкурентов и перестроить маршруты',
              delta: { trust: 2, tension: -1 },
              tag: 'listen',
              next: 't2_listen'
            },
            {
              label: 'Приказать гнать быстрее в аврале: «Не нравится — найдём других»',
              delta: { trust: -3, tension: 3 },
              tag: 'push_hard',
              next: 't2_push'
            }
          ]
        },
        t2_listen: {
          npcText: () => 'Ценю, что не кидаешься приказами. || Конкуренты хотят перехватить наших прямо перед вашим следующим дропом, чтобы у вас встала отгрузка. Можем не просто удержаться, а сдать их точку доставки в ответ.',
          choices: [
            {
              label: 'Укрепить своих ребят и выстроить собственное братство мопедов',
              delta: { trust: 2 },
              tag: 'brotherhood',
              next: '__resolve__'
            },
            {
              label: 'Попросить ребят рискнуть и пойти на перехват чужой линии',
              delta: { trust: -1, tension: 2 },
              tag: 'risky_raid',
              next: '__resolve__'
            }
          ]
        },
        t2_push: {
          npcText: () => '«Найдём других»?.. На улице дождь и лёд, а ты гонишь людей без передышки. || Предупреждаю честно: если сейчас пойдём в аврал, либо ребята встанут, либо кто-то уронит коробки на дороге.',
          choices: [
            {
              label: 'Одуматься и дать сменный график с премией за ночные',
              delta: { trust: 2, tension: -1 },
              tag: 'save_line',
              next: '__resolve__'
            },
            {
              label: 'Настоять на своём: «У нас релиз горит, едем сейчас»',
              delta: { trust: -2, tension: 3 },
              tag: 'force_ice',
              next: '__resolve__'
            }
          ]
        }
      },
      resolve: (s, dlg) => {
        const m = dlg.meter;
        const tags = dlg.tags || [];
        if (tags.includes('force_ice')) {
          return {
            tone: 'bad',
            speech: 'Я предупреждал, {nickname}. || На мокром повороте один из мопедов улетел в бордюр — партия повреждена, а остальная смена разозлилась и встала в забастовку.',
            summary: 'Провал и забастовка: аврал привёл к аварии и остановке курьеров.',
            choices: [
              {
                label: 'Оплатить ремонт, лечение и извиниться перед клиентами',
                fx: { cash: -120000, loyalty: -6, quality: -4, burnout: 10 },
                setFlag: 'courier_strike'
              },
              {
                label: 'Перекинуть всё на СДЭК и разругаться со сменой',
                fx: { cash: -70000, loyalty: -11, hype: -5, setLogisticsId: 'cdek' },
                setFlag: 'courier_strike'
              }
            ]
          };
        }
        if ((tags.includes('brotherhood') || tags.includes('save_line')) && m.trust >= 2) {
          return {
            tone: 'good',
            speech: 'Вот теперь по-нашему. Никто никуда не уходит — наоборот, пацаны позвали ещё одного знакомого с руками. || Очередь развезём чисто, а конкуренты остались с носом.',
            summary: 'Союз и срыв чужой схемы: курьеры остались верны .solutions и разгрузили линию.',
            choices: [
              {
                label: 'Выдать ребятам премии и фирменные патчи',
                fx: { cash: -45000, clearQueue: 35, loyalty: 9, hype: 7, addMopeds: 1, dna: { underground: 7, media: 4 } },
                setFlag: 'courier_alliance'
              },
              {
                label: 'Ввести быстрый ночной маршрут без доплаты за скорость',
                fx: { clearQueue: 28, loyalty: 8, hype: 5, dna: { underground: 6 } },
                setFlag: 'courier_alliance'
              }
            ]
          };
        }
        return {
          tone: 'mixed',
          speech: 'Перемудрили мы с этим рейдом, чуть не нарвались на конфликт на ровном месте. || Никого не потеряли, но в следующий раз лучше не лезть в чужие разборки.',
          summary: 'Нейтральный исход: курьеры остались, но осадок от риска остался.',
          choices: [
            {
              label: 'Успокоить смену и закрыть часть очереди',
              fx: { cash: -25000, clearQueue: 15, loyalty: 4 }
            },
            {
              label: 'Сделать ставку на тихий развоз без шума',
              fx: { clearQueue: 10, burnout: -5 }
            }
          ]
        };
      }
    },
    {
      id: 'dlg_copycat_rival',
      npc: 'Егор «Копия»',
      role: 'Бывший однокурсник · создатель клон-марки',
      location: 'Коворкинг на Бауманской',
      priority: 72,
      condition: (s) => (s.hype >= 66 && s.dropsCount >= 3) || __hasFlag(s, 'leaked_chat') || __hasFlag(s, 'patterns_stolen') || __hasFlag(s, 'office_meme'),
      relevance: (s) => 68 + (s.hype >= 72 ? 8 : 0) + (__hasFlag(s, 'patterns_stolen') ? 14 : 0) + (__hasFlag(s, 'leaked_chat') ? 10 : 0),
      cause: (s) => __hasFlag(s, 'patterns_stolen')
        ? 'На рынке всплыли твои уведённые лекала'
        : __hasFlag(s, 'leaked_chat')
          ? 'Решил ударить по бренду после утечки переписки'
          : `Вокруг хайпа ${s.hype}% появился подражатель`,
      inviteText: 'Пишет Егор, с которым вы когда-то сидели на одной паре: «{nickname}, видел твой шум. Я тоже запускаю марку — хочу обсудить одно пересечение, пока не поссорились».',
      refuse: {
        summary: 'Вы не пошли на встречу с Егором. Через три дня его клон-вещи вышли в рекламу без предупреждения.',
        fx: { hype: -5, loyalty: -4, dna: { media: -3 } }
      },
      initMeter: (s) => ({
        trust: (__hasFlag(s, 'patterns_stolen') || __hasFlag(s, 'leaked_chat')) ? -1 : 0,
        tension: s.hype >= 75 ? 2 : 1,
        leverage: (s.loyalty >= 75 ? 1 : 0) + (s.cash >= 1600000 ? 1 : -1) + (__hasFlag(s, 'strict_nda') ? 1 : 0),
        greed: 0
      }),
      turns: {
        start: {
          npcText: (s) => `Слушай, без обид, но рынок общий. ${__hasFlag(s, 'patterns_stolen') ? 'Мне принесли очень знакомые лекала — я просто довёл их до тиража быстрее.' : 'Твои силуэты сейчас в тренде, а я могу шить их втрое дешевле на маркетплейсах.'} || Я могу либо выпустить всё под твоим прикрытием как «доступную линейку», либо залить рынок под своим именем завтра. Что скажешь?`,
          choices: [
            {
              label: 'Запросить его бирки и поставщика — проверить, не блефует ли он с запуском',
              delta: { leverage: 2, tension: 1 },
              tag: 'inspect_rival',
              next: 't2_inspect'
            },
            {
              label: 'Сразу пригрозить судом и выдать дату своего следующего релиза, чтобы он отступил',
              delta: { trust: -2, tension: 2, leverage: -1 },
              tag: 'threaten_leak',
              next: 't2_threaten'
            }
          ]
        },
        t2_inspect: {
          npcText: () => 'Да пожалуйста, вот фото сэмпла. Но у меня уже отшито сорок коробок и настроена реклама по твоим тегам. || Если хочешь, чтобы я не ломал твой чек — выкупай мою партию по себестоимости или уступай свою под-аудиторию.',
          choices: [
            {
              label: 'Разглядеть на фото чужой брак швов и поймать его на блефе при свидетелях',
              delta: { leverage: 2, trust: -1 },
              tag: 'catch_bluff',
              next: '__resolve__'
            },
            {
              label: 'Предложить тихо выкупить его партию и переделать в архивный апсайкл',
              delta: { trust: 1, tension: -1 },
              tag: 'buyout_stock',
              next: '__resolve__'
            }
          ]
        },
        t2_threaten: {
          npcText: () => 'Судом? Смешно — у нас в стране на фасон патент не повесишь, зато я теперь знаю дату твоего следующего релиза. || Но ладно, если доплатишь за тишину или отдашь часть дистрибуции, я приторможу на месяц.',
          choices: [
            {
              label: 'Отказать и публично высмеять его копию в своём канале прямо со встречи',
              delta: { tension: 2, leverage: 1 },
              tag: 'public_roast',
              next: '__resolve__'
            },
            {
              label: 'Попытаться договориться на процент с его маркетплейса',
              delta: { greed: 2, trust: -2 },
              tag: 'share_cut',
              next: '__resolve__'
            }
          ]
        }
      },
      resolve: (s, dlg) => {
        const m = dlg.meter;
        const tags = dlg.tags || [];
        if (tags.includes('catch_bluff') && m.leverage >= 2 && s.loyalty >= 65) {
          return {
            tone: 'good',
            speech: 'Чёрт... ты и это заметил? || Пока Егор оправдывался за кривые бирки и фейковый тираж, ты снял это на заметку — его попытка скопировать .solutions провалилась ещё до старта.',
            summary: 'Контр-победа: вы вскрыли фейк подражателя и укрепили авторитет оригинала.',
            choices: [
              {
                label: 'Выложить честный разбор отличий оригинала',
                fx: { hype: 11, loyalty: 9, quality: 4, dna: { craft: 8, underground: 5 } },
                setFlag: 'rival_outplayed'
              },
              {
                label: 'Потребовать от него публичных извинений в чатах',
                fx: { hype: 9, loyalty: 11, dna: { underground: 8 } },
                setFlag: 'rival_outplayed'
              }
            ]
          };
        }
        if (tags.includes('threaten_leak') && m.leverage >= 1 && !tags.includes('share_cut')) {
          return {
            tone: 'good',
            speech: 'Стоп, не выкладывай это в паблики... Я сверну партию до релиза. || Угроза сработала: Егор понял, что после такого слива с ним не будет работать ни один цех, и сам снял копию с запуска.',
            summary: 'Угроза сработала: подражатель испугался разоблачения и отменил свой дроп.',
            choices: [
              {
                label: 'Зафиксировать победу публичным постом об оригинале',
                fx: { hype: 11, loyalty: 9, dna: { underground: 7, media: 5 } },
                setFlag: 'rival_outplayed'
              },
              {
                label: 'Забрать его готовые заготовки по себестоимости в перешив',
                fx: { cash: -45000, quality: 7, hype: 6, dna: { craft: 7 } },
                setFlag: 'rival_outplayed'
              }
            ]
          };
        }
        if (tags.includes('threaten_leak') && (tags.includes('share_cut') || m.leverage < 0)) {
          return {
            tone: 'bad',
            speech: 'Спасибо за дату релиза, {nickname}. || На следующее утро Егор подставил бренд: зарегистрировал похожее кодовое имя раньше тебя и пустил дешёвый дроп ровно за день до твоего выхода.',
            summary: 'Подстава: Егор использовал твои слова и перехватил повестку перед релизом.',
            choices: [
              {
                label: 'Нанять юристов и судиться за имя и бирки',
                fx: { cash: -135000, hype: -4, loyalty: 4, burnout: 10 },
                setFlag: 'trademark_dispute'
              },
              {
                label: 'Сменить график, сглотнуть удар и переделать подачу',
                fx: { hype: -10, loyalty: -7, burnout: 8 },
                setFlag: 'trademark_dispute'
              }
            ]
          };
        }
        if (tags.includes('buyout_stock') && s.cash >= 160000) {
          return {
            tone: 'mixed',
            speech: 'Ну раз берёшь весь тираж — мне без разницы, кому отгружать. || Ты забрал коробки Егора до попадания на рынок, но касса заметно похудела.',
            summary: 'Выкуп копий: рынок зачищен до релиза, вещи перешиты под ваш стандарт.',
            choices: [
              {
                label: 'Выкупить и перешить в лимитную деконструкцию',
                fx: { cash: -125000, quality: 7, hype: 6, dna: { avantgarde: 8, craft: 5 } }
              },
              {
                label: 'Уничтожить фейки как перформанс-жест',
                fx: { cash: -115000, hype: 12, loyalty: 6, dna: { underground: 7, avantgarde: 6 } }
              }
            ]
          };
        }
        return {
          tone: 'bad',
          speech: 'Значит, будем воевать на одной полке. Посмотрим, кто быстрее заберёт покупателя. || Егор ушёл разочарованным и озлобленным — теперь в рекламе крутятся дешёвые похожие куртки.',
          summary: 'Провал переговоров: копия вышла на рынок и тянет внимание на себя.',
          choices: [
            {
              label: 'Уйти в ещё более сложный крой, который нельзя скопировать дёшево',
              fx: { cash: -55000, quality: 8, hype: -4, dna: { craft: 8 } }
            },
            {
              label: 'Ответить жёстким мемом и не тратить бюджет',
              fx: { hype: 4, loyalty: -4, dna: { media: 5 } }
            }
          ]
        };
      }
    },
    {
      id: 'dlg_shenzhen_agent',
      npc: 'Мэй Лин',
      role: 'Агент производств и логистики · Шэньчжэнь',
      location: 'Видеозвонок из грузового хаба, 01:40',
      priority: 73,
      condition: (s) => s.factoryId === 'china_oem' || __fac(s, 'china_oem') >= 1 || __hasFlag(s, 'china_ykk_paid') || __hasFlag(s, 'china_cheap_zip') || (__drops(s).belowCost || 0) >= 1 || (__st(s).factorySwitches || 0) >= 2,
      relevance: (s) => 66 + (s.factoryId === 'china_oem' ? 14 : 0) + (__hasFlag(s, 'china_ykk_paid') ? 10 : 0) + ((__drops(s).belowCost || 0) >= 1 ? 8 : 0),
      cause: (s) => s.factoryId === 'china_oem'
        ? 'Прямая работа с фабриками Китая'
        : (__drops(s).belowCost || 0) >= 1
          ? 'Поиск способа удешевить себестоимость'
          : 'Частые смены подрядчиков привлекли брокера',
      inviteText: 'Мэй Лин выходит на ночной видеозвонок с терминала: «{nickname}, вижу ваши запросы по фабрикам и марже. Есть окно на прямую отгрузку — поговорим сейчас, пока слот не ушёл».',
      refuse: {
        summary: 'Вы сбросили звонок из Шэньчжэня. Прямой канал закрылся на сезон.',
        fx: { quality: -3, cash: -20000 }
      },
      initMeter: (s) => ({
        trust: (__hasFlag(s, 'china_ykk_paid') ? 2 : 0) - (__hasFlag(s, 'china_cheap_zip') ? 1 : 0) - (__hasFlag(s, 'china_burned') ? 2 : 0),
        tension: 0,
        leverage: s.cash >= 1400000 ? 1 : -1,
        greed: (__drops(s).belowCost || 0) >= 1 ? 2 : 0
      }),
      turns: {
        start: {
          npcText: (s) => `Буду говорить цифрами, время дорогое. ${__hasFlag(s, 'china_ykk_paid') ? 'Вы прошлый раз не пожалели денег на настоящую фурнитуру — технолог это запомнил.' : 'У вас сейчас проседает маржа, и обычный посредник съедает лишние 25%.'} || У меня есть два канала: белый прямой цех с тестом каждого рулона или быстрое «серое карго» почти без таможни. Что смотрим?`,
          choices: [
            {
              label: 'Выбрать белый канал и попросить видео-проверку образца ткани в реальном времени',
              delta: { trust: 2, leverage: 1 },
              tag: 'white_audit',
              next: 't2_white'
            },
            {
              label: 'Выбрать дешёвое «серое карго», чтобы срочно вытащить деньги в кассу',
              delta: { greed: 2, trust: -1, leverage: -1 },
              tag: 'grey_cargo',
              next: 't2_grey'
            }
          ]
        },
        t2_white: {
          npcText: () => 'Смотрите камеру... вот ваш рулон. Правда, если присмотреться к кромке — фабрика подложила партию чуть тоньше заявленного веса, хотя по бумагам всё чисто. || Вы заметили, или подписываем инвойс как есть?',
          choices: [
            {
              label: 'Сразу ткнуть в кромку на камере и потребовать замену рулона до оплаты',
              delta: { trust: 2, leverage: 2 },
              tag: 'spot_swap',
              next: '__resolve__'
            },
            {
              label: 'Махнуть рукой и сбавить тон, лишь бы не задерживать отгрузку',
              delta: { trust: -1, leverage: -1 },
              tag: 'ignore_swap',
              next: '__resolve__'
            }
          ]
        },
        t2_grey: {
          npcText: () => 'Быстрое карго — это всегда риск на посту, особенно в конце месяца. || Чтобы пройти без задержек, нужна либо полная предоплата наличными вперёд без гарантий, либо страховой депозит.',
          choices: [
            {
              label: 'Рискнуть без страховки ради максимальной экономии',
              delta: { greed: 2, tension: 2 },
              tag: 'no_insurance',
              next: '__resolve__'
            },
            {
              label: 'Остановиться, отказаться от серой схемы и разойтись честно',
              delta: { trust: 1, tension: 1 },
              tag: 'walk_grey',
              next: '__resolve__'
            }
          ]
        }
      },
      resolve: (s, dlg) => {
        const m = dlg.meter;
        const tags = dlg.tags || [];
        if (tags.includes('spot_swap') && m.trust >= 2) {
          return {
            tone: 'good',
            speech: 'Острый глаз, {nickname}. Редко кто с первой секунды видит плотность на камере. || Я сменила рулон на эталонный и отдаю вам прямой контакт без наценки посредника.',
            summary: 'Разоблачение и союз: вы поймали подмену ткани и получили прямой канал.',
            choices: [
              {
                label: 'Зафиксировать прямой контракт на следующий отшив',
                fx: { cash: -65000, quality: 13, loyalty: 5, dna: { craft: 11 } },
                setFlag: 'shenzhen_direct'
              },
              {
                label: 'Взять сразу компенсацию кэшем и тестовый сэмпл',
                fx: { cash: 95000, quality: 8, dna: { craft: 7 } },
                setFlag: 'shenzhen_direct'
              }
            ]
          };
        }
        if (tags.includes('no_insurance')) {
          return {
            tone: 'bad',
            speech: 'Извини, {nickname}, груз встал на досмотре. || По документам там «образцы без цены», и брокер умыл руки — партия застряла, а покупатели ждут.',
            summary: 'Провал и подстава карго: груз арестован на проверке, деньги сгорели.',
            choices: [
              {
                label: 'Доплатить за официальную растаможку и спасти вещи',
                fx: { cash: -145000, burnout: 12, quality: 2, loyalty: -3 },
                setFlag: 'customs_hold'
              },
              {
                label: 'Бросить груз на границе и срочно шить замену дома',
                fx: { cash: -85000, quality: -8, loyalty: -9, hype: -4, setFactoryId: 'ru_outsource' },
                setFlag: 'customs_hold'
              }
            ]
          };
        }
        if (tags.includes('ignore_swap') || m.trust < 0) {
          return {
            tone: 'bad',
            speech: 'Вы сами согласились на более тонкую ткань — потом претензий не принимаю. || Мэй Лин разочаровалась в вашей небрежности к стандарту и закрыла прямой слот.',
            summary: 'Разочарование и брак: слабая ткань ударила по качеству, канал закрыт.',
            choices: [
              {
                label: 'Списать партию в дешёвую базу',
                fx: { cash: 60000, quality: -10, loyalty: -6 }
              },
              {
                label: 'Перешить дома, потеряв время и деньги',
                fx: { cash: -75000, burnout: 10, quality: 3 }
              }
            ]
          };
        }
        return {
          tone: 'mixed',
          speech: 'Хорошо, что вовремя остановились и не полезли в серую схему без страховки. || Прямого контракта не вышло, но хотя бы не потеряли деньги на посту.',
          summary: 'Осторожный выход: избежали риска на таможне, оставшись при своих.',
          choices: [
            {
              label: 'Вернуться к локальному пошиву и не рисковать',
              fx: { quality: 5, burnout: -5, dna: { craft: 5 } }
            },
            {
              label: 'Потратить сэкономленное время на аудит текущей фабрики',
              fx: { cash: -30000, quality: 8 }
            }
          ]
        };
      }
    },
    {
      id: 'dlg_gallery_curator',
      npc: 'Вера',
      role: 'Куратор закрытой арт-галереи',
      location: 'Пустой выставочный зал перед монтажом',
      priority: 74,
      condition: (s) => (((__dna(s, 'craft') >= 64 || __dna(s, 'avantgarde') >= 64 || __dna(s, 'underground') >= 66) && s.quality >= 76) || __hasFlag(s, 'museum_collab') || __hasFlag(s, 'atelier_signed') || __accepted(s, 'p6') || (__drops(s).cultPrices || 0) >= 1),
      relevance: (s) => 67 + (__dna(s, 'craft') - 50) * 0.4 + (__dna(s, 'avantgarde') - 50) * 0.4 + (__hasFlag(s, 'museum_collab') ? 10 : 0),
      cause: (s) => __hasFlag(s, 'museum_collab')
        ? 'Отклик арт-сцены после капсулы в «Гараже»'
        : 'Высокий крафт и художественный код .solutions',
      inviteText: 'Приходит письмо на плотной бумаге от куратора Веры: «{nickname}, собираю выставку про новый уличный язык. Зайдите в зал до открытия — нужно поговорить лично».',
      refuse: {
        summary: 'Вы отказались от встречи с куратором. Слот в галерее ушёл другому художнику.',
        fx: { hype: -3, dna: { avantgarde: -5 } }
      },
      initMeter: (s) => ({
        trust: (s.quality >= 82 ? 1 : 0) + (__hasFlag(s, 'refused_bank') ? 1 : 0) - ((__props(s).corpAccepted || 0) >= 1 || __hasFlag(s, 'took_bank_b2b') || __hasFlag(s, 'retail_sellout') ? 1 : 0),
        tension: 0,
        honesty: 0,
        hasCorpSin: (__props(s).corpAccepted || 0) >= 1 || __hasFlag(s, 'took_bank_b2b') || __hasFlag(s, 'retail_sellout') ? 1 : 0
      }),
      turns: {
        start: {
          npcText: (s) => `Знаешь, почему я позвала именно сюда, где ещё пахнет краской и пустыми стенами? || Мне нужно понять до анонса: ${(s.flags.includes('took_bank_b2b') || s.flags.includes('retail_sellout') || (__props(s).corpAccepted || 0) >= 1) ? 'я видела ваши коммерческие коллабы — как это вообще уживается с образом независимой марки?' : 'ваша репутация в крафте сейчас сильная, но не сломается ли она от одного лишнего слова?'}`,
          choices: [
            {
              label: 'Ответить честно — рассказать про цену каждого решения',
              delta: { trust: 2, honesty: 2 },
              tag: 'raw_honesty',
              next: 't2_honest'
            },
            {
              label: 'Уйти от прямого ответа и говорить про «чистое искусство»',
              delta: { trust: -2, tension: 2 },
              tag: 'pretend_pure',
              next: 't2_pretend'
            }
          ]
        },
        t2_honest: {
          npcText: (s) => `${(__props(s).corpAccepted || 0) >= 1 || __hasFlag(s, 'took_bank_b2b') ? 'Знаешь, в этом признании больше честности, чем у половины «неподкупных» снобов.' : 'Мне нравится, что ты не прячешься за туманными терминами.'} || У нас осталась одна центральная витрина. Можем сделать либо строгий музейный объект, либо злую сатиру про деньги и улицу.`,
          choices: [
            {
              label: 'Поставить в витрину реальную вещь с биркой себестоимости и шрамами цеха',
              delta: { trust: 2, honesty: 2 },
              tag: 'raw_art',
              next: '__resolve__'
            },
            {
              label: 'Попросить просто выделить стену под рекламный лукбук бренда',
              delta: { trust: -2, tension: 2 },
              tag: 'ad_wall',
              next: '__resolve__'
            }
          ]
        },
        t2_pretend: {
          npcText: () => '«Искусство вне денег»... Удобная поза. || Проблема в том, что я знаю половину московских байеров и пиарщиков — мне приносят все ваши отчёты. Ты уверен, что хочешь продолжать этот спектакль?',
          choices: [
            {
              label: 'Прекратить спектакль и честно признать свои мотивы',
              delta: { trust: 1, honesty: 1, tension: -1 },
              tag: 'drop_pose',
              next: '__resolve__'
            },
            {
              label: 'До конца давить загадочность и настаивать на своём мифе',
              delta: { trust: -3, tension: 3 },
              tag: 'keep_lie',
              next: '__resolve__'
            }
          ]
        }
      },
      resolve: (s, dlg) => {
        const m = dlg.meter;
        const tags = dlg.tags || [];
        if (tags.includes('raw_art') && m.trust >= 3) {
          return {
            tone: 'good',
            speech: 'Это первый раз за год, когда одежда в галерее звучит как высказывание, а не как витрина магазина. || Галерея берёт твой проект под покровительство и выделяет бюджет на инсталляцию.',
            summary: 'Покровительство галереи: Вера отдала главный зал и грант .solutions.',
            choices: [
              {
                label: 'Взять грант и сделать капсулу-инсталляцию',
                fx: { cash: 180000, quality: 10, loyalty: 11, hype: 10, dna: { craft: 10, avantgarde: 12 } },
                setFlag: 'gallery_patron'
              },
              {
                label: 'Отказаться от гранта и потребовать только свободу показа',
                fx: { loyalty: 14, hype: 12, quality: 8, dna: { underground: 10, avantgarde: 12 } },
                setFlag: 'gallery_patron'
              }
            ]
          };
        }
        if ((tags.includes('keep_lie') && m.hasCorpSin) || m.trust <= -3) {
          return {
            tone: 'bad',
            speech: 'Мне жаль, но враньё на стену я вешать не буду. || За день до открытия Вера публично сняла имя .solutions из афиши — выяснилось, что красивая легенда расходилась с твоими сделками.',
            summary: 'Публичный провал и отказ: куратор сняла бренд с выставки перед открытием.',
            choices: [
              {
                label: 'Принять удар молча и уйти работать в цех',
                fx: { hype: -8, loyalty: -9, quality: 4, dna: { avantgarde: -6 } },
                setFlag: 'gallery_snub'
              },
              {
                label: 'Устроить свою уличную выставку прямо напротив входа в галерею',
                fx: { cash: -65000, hype: 13, loyalty: 4, burnout: 10, dna: { underground: 9, avantgarde: 6 } },
                setFlag: 'gallery_snub'
              }
            ]
          };
        }
        if (tags.includes('drop_pose') || (m.honesty >= 1 && m.trust >= 0)) {
          return {
            tone: 'mixed',
            speech: 'Хорошо, что вовремя снял маску — без неё разговаривать гораздо проще. || Большой инсталляции не будет, но одну работу в общий каталог я возьму.',
            summary: 'Честный компромисс: место в каталоге выставки без громкого статуса.',
            choices: [
              {
                label: 'Передать одну знаковую вещь и сосредоточиться на дропах',
                fx: { quality: 6, loyalty: 6, hype: 5, dna: { craft: 6, avantgarde: 4 } }
              },
              {
                label: 'Доплатить за печать качественного каталога со своей вещью',
                fx: { cash: -50000, quality: 8, loyalty: 8, dna: { craft: 8 } }
              }
            ]
          };
        }
        return {
          tone: 'bad',
          speech: 'Ты пришёл в галерею с рекламным буклетом — у нас так не работает. || Вера вежливо, но холодно закрыла встречу: вы разошлись с ощущением чужих миров.',
          summary: 'Разочарование: галерея отказала из-за слишком коммерческого подхода.',
          choices: [
            {
              label: 'Признать, что арт-тусовка не твоя дорога, и уйти в продажи',
              fx: { cash: 60000, hype: -3, loyalty: -3, dna: { media: 6, avantgarde: -5 } }
            },
            {
              label: 'Переосмыслить подачу и сделать более глубокий следующий дроп',
              fx: { quality: 6, burnout: 6, dna: { craft: 6 } }
            }
          ]
        };
      }
    }
  ]
};
