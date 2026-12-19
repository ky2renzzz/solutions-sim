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
    cult_phantom: 'Фантом премии'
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

  stageProposals: {
    0: [
      {
        id: 'p1', group: 's0', blockedByB2b: true, corpDeal: true,
        title: 'ihavefabrics: капсула для IT-форума',
        desc: 'Коммерческий дизайн-заказ. Деньги сейчас — или чистота тона потом.',
        cash: 220000, hype: -2, loyalty: -5, burnout: 12, dna: { media: 6, underground: -6 }, setFlag: 'ihavefabrics_prop'
      },
      {
        id: 'p2', group: 's0',
        title: 'Закрытый поп-ап в .somewhere',
        desc: 'Ночная презентация семплов для своих. Дорого по нервам, но сцена запомнит.',
        cash: -50000, hype: 10, loyalty: 8, burnout: 6, dna: { underground: 8, avantgarde: 4 }
      }
    ],
    1: [
      {
        id: 'p3', group: 's1',
        title: 'Диджитал-дроп с 3D-художником',
        desc: 'Визуальный эксперимент: NFT-эстетика, рендеры, квест-механика.',
        cash: -80000, hype: 14, quality: 4, burnout: 5, dna: { avantgarde: 12, media: 5 }, setFlag: 'digital_3d_collab'
      },
      {
        id: 'p4', group: 's1', corpDeal: true,
        title: 'Коллаб-кейсы с киберспортом (AMKAL)',
        desc: 'Массовый вирал и чек, но ядро сцены посчитает это предательством тона.',
        cash: 310000, hype: 14, loyalty: -6, burnout: 10, dna: { media: 10, underground: -10 }
      }
    ],
    2: [
      {
        id: 'p5', group: 's2', corpDeal: true,
        title: 'Технологичный проект с Cloud.ru',
        desc: 'Крупный B2B+арт контракт: деньги и медийность за счёт усталости команды.',
        cash: 380000, hype: 8, burnout: 10, dna: { avantgarde: 4, underground: -6 }
      },
      {
        id: 'p6', group: 's2',
        title: 'Архивная выставка «Богема → .solutions»',
        desc: 'Имиджевая ретроспектива: медленно, дорого, но крафт-репутация растёт.',
        cash: -120000, loyalty: 15, quality: 10, hype: 8, dna: { craft: 12, underground: 6 }
      }
    ],
    3: [
      {
        id: 'p7', group: 's3', corpDeal: true,
        title: 'Ритейл-сеть MATCHBOX: эксклюзив в 40 магазинах',
        desc: 'Масштаб и обороты. Комьюнити увидит вас на полке рядом с масс-маркетом.',
        cash: 450000, hype: 10, loyalty: -10, burnout: 8, dna: { media: 12, underground: -8 }, setFlag: 'retail_sellout'
      },
      {
        id: 'p8', group: 's3',
        title: 'Кураторская программа в школе дизайна',
        desc: 'Вы ведёте воркшопы для молодых дизайнеров. Денег нет — приходит наследие.',
        cash: -160000, loyalty: 10, quality: 6, hype: 4, dna: { craft: 10, underground: 4 }
      }
    ]
  },

  semanticEvents: [
    {
      id: 'ev_manifesto',
      priority: 55,
      condition: (s) => s.day >= 3 && s.stageIdx === 0 && !s.flags.includes('manifesto_cult') && !s.flags.includes('manifesto_tech'),
      tag: 'Манифест',
      title: '{nickname}, каким все увидят .solutions на старте?',
      desc: 'Первые подписчики в Telegram спрашивают, в чём ваш стиль. Выберите курс — он задаст характер бренда на весь сезон.',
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
      priority: 62,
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
      priority: 63,
      condition: (s) => s.stageIdx >= 2 && (s.dropsCount >= 5 || s.hype >= 75),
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
      priority: 57,
      condition: (s) => s.cash >= 3000000 && s.stageIdx >= 1 && !s.flags.includes('invested'),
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
      priority: 63,
      condition: (s) => s.flags.includes('invested') && s.stageIdx >= 2,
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
      priority: 53,
      condition: (s) => (s.flags.includes('manifesto_cult') || s.flags.includes('manifesto_tech')) && s.stageIdx >= 2 && s.dropsCount >= 4 && !s.flags.includes('manifesto_kept') && !s.flags.includes('manifesto_pivoted'),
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
      priority: 61,
      condition: (s) => s.flags.includes('press_shadow') && s.stageIdx >= 2 && !s.flags.includes('zine_archive'),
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
      priority: 61,
      condition: (s) => s.flags.includes('press_cover') && s.stageIdx >= 2 && !s.flags.includes('fashion_week'),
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
    {
      id: 'ev_deadline_warning',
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
          title: 'Взять овертайм (+15 дней)',
          fx: { overtimeDays: 15 },
          fxLabel: '+15 дн. на доработку'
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
    { id: 'ach_museum_garage', title: 'Капсула «Гаража»', desc: 'Отказать корпорациям и выпустить лимитную капсулу с Музеем «Гараж».', reward: '+6% Качество', fx: { quality: 6 }, rank: 'top' },
    { id: 'ach_investor_buyout', title: 'Выкуп свободы', desc: 'Выкупить долю венчурного фонда обратно и вернуть 100% независимость.', reward: '+6% Комьюнити', fx: { loyalty: 6 }, rank: 'limited' },
    { id: 'ach_speedrun_season', title: 'Спринт сезона', desc: 'Пройти все 4 этапа и победить, уложившись в две трети дедлайна.', reward: 'Статус легенды', fx: {}, rank: 'top' },
    { id: 'ach_clean_rep', title: 'Чистая репутация', desc: 'Удержать Качество ≥85% и Комьюнити ≥85%.', reward: '+100k ₽', fx: { cash: 100000 }, rank: 'good' },
    { id: 'ach_icon', title: 'Икона .somewhere', desc: 'Пройти все 4 этапа развития .solutions.', reward: 'Легенда сцены', fx: {}, rank: 'limited' },
    { id: 'ach_forbes', title: 'Номинант Forbes', desc: 'Пройти медиа-кульминацию бренда в Forbes и ТОП50.', reward: 'Статус индустрии', fx: {}, rank: 'top' },
    { id: 'ach_atelier_artist', title: 'Ателье-подпись', desc: 'Пригласить художника для ручной росписи лимитированной партии.', reward: '+4% Качество', fx: { quality: 4 }, rank: 'top' },
    { id: 'ach_cash_millionaire', title: 'Кэш-резерв 5M', desc: 'Накопить 5 000 000 ₽ на счёте бренда.', reward: '+5% Хайп', fx: { hype: 5 }, rank: 'medium' },
    { id: 'ach_hype_95', title: 'Абсолютный шум', desc: 'Разогнать Хайп до 95% и выше.', reward: '+4% Комьюнити', fx: { loyalty: 4 }, rank: 'good' },
    { id: 'ach_moped_cult', title: 'Мопедный культ', desc: 'Доставить 250+ заказов фирменными мопедами.', reward: '+5% Хайп', fx: { hype: 5 }, rank: 'medium' },
    { id: 'ach_refused_bank', title: 'Чистый тон', desc: 'Публично отказать ihavefabrics и сохранить независимость бренда.', reward: '+4% Комьюнити', fx: { loyalty: 4 }, rank: 'good' },
    { id: 'ach_press_shadow', title: 'Тень сцены', desc: 'Отказаться от глянца и остаться в андеграунде.', reward: '+4% Хайп', fx: { hype: 4 }, rank: 'good' },
    { id: 'ach_quality_streak', title: 'Трижды безупречно', desc: 'Выпустить 3 дропа подряд с качеством ≥80%.', reward: '+5% Качество', fx: { quality: 5 }, rank: 'medium' },
    { id: 'ach_bot_hunter', title: 'Охотник на ботов', desc: 'Успешно остановить атаку ботов-перекупщиков.', reward: '+40k ₽', fx: { cash: 40000 }, rank: 'good' },
    { id: 'ach_cult_price', title: 'Культ-прайс', desc: 'Продать лимитный дроп по высокой цене без потери доверия.', reward: '+4% Хайп', fx: { hype: 4 }, rank: 'good' },
    { id: 'ach_multi_factory', title: 'Гибкий цех', desc: 'Поработать минимум с двумя разными фабриками.', reward: '+3% Качество', fx: { quality: 3 }, rank: 'medium' },
    { id: 'ach_press_cover', title: 'Обложка прессы', desc: 'Выйти на обложку крупного издания и дать интервью.', reward: '+5% Хайп', fx: { hype: 5 }, rank: 'medium' },
    { id: 'ach_spb_craft', title: 'Питерский крой', desc: 'Отшить партию в малом цеху Санкт-Петербурга.', reward: '+3% Качество', fx: { quality: 3 }, rank: 'medium' },
    { id: 'ach_office_meme', title: 'Офисный прототип', desc: 'Обыграть утечку сэмплов с иронией и поднять охваты.', reward: '+3% Хайп', fx: { hype: 3 }, rank: 'medium' },
    { id: 'ach_strict_nda', title: 'Закрытый цех', desc: 'Ввести строгий NDA и сменить лекала после утечки.', reward: '+3% Качество', fx: { quality: 3 }, rank: 'medium' },
    { id: 'ach_proposals_3', title: 'Мастер сделок', desc: 'Принять минимум 3 партнёрских предложения из «Сводки».', reward: '+60k ₽', fx: { cash: 60000 }, rank: 'medium' },
    { id: 'ach_manifesto_kept', title: 'Верность коду', desc: 'Подтвердить стартовый манифест бренда на позднем этапе.', reward: '+4% Комьюнити', fx: { loyalty: 4 }, rank: 'good' },
    { id: 'ach_retail_sellout', title: 'На полках страны', desc: 'Вывести вещи .solutions в федеральную сеть MATCHBOX.', reward: '+5% Хайп', fx: { hype: 5 }, rank: 'medium' },
    { id: 'ach_overtime_win', title: 'Дожали сезон', desc: 'Закрыть все 4 этапа в овертайме после основного дедлайна.', reward: '+50k ₽', fx: { cash: 50000 }, rank: 'medium' },
    { id: 'ach_bank_b2b', title: 'Корпоративный чек', desc: 'Взять первый крупный корпоративный контракт ihavefabrics.', reward: '+30k ₽', fx: { cash: 30000 }, rank: 'weak_mid' },
    { id: 'ach_china_burned', title: 'Урок Шэньчжэня', desc: 'Разорвать контракт с фабрикой в Китае из-за брака.', reward: '+3% Качество', fx: { quality: 3 }, rank: 'weak_mid' },
    { id: 'ach_invested', title: 'Венчурное топливо', desc: 'Привлечь инвестиции фонда в развитие .solutions.', reward: '+3% Хайп', fx: { hype: 3 }, rank: 'weak_mid' },
    { id: 'ach_overprice_lesson', title: 'Урок ценообразования', desc: 'Столкнуться с бойкотом цены и скорректировать стратегию.', reward: '+2% Комьюнити', fx: { loyalty: 2 }, rank: 'weak_mid' },
    { id: 'ach_stage_2', title: 'Выход в Telegram', desc: 'Перейти на 2-й этап развития бренда.', reward: '+35k ₽', fx: { cash: 35000 }, rank: 'weak_mid' },
    { id: 'ach_first_manifesto', title: 'Голос бренда', desc: 'Выбрать стартовый манифест .solutions.', reward: '+2% Хайп', fx: { hype: 2 }, rank: 'easy' },
    { id: 'ach_first_craft', title: 'Первый раскрой', desc: 'Запустить пошив первого дропа в цеху.', reward: '+20k ₽', fx: { cash: 20000 }, rank: 'easy' },
    { id: 'ach_first_soldout', title: 'Первый солдаут', desc: 'Распродать первый тираж до последней единицы.', reward: '+3% Хайп', fx: { hype: 3 }, rank: 'easy' },
    { id: 'ach_bot_shield', title: 'Анти-бот щит', desc: 'Подключить постоянную защиту витрины от ботов.', reward: '+2% Комьюнити', fx: { loyalty: 2 }, rank: 'easy' }
  ]
};
