/* ==========================================================================
   .solutions // BRANCHING STREETWEAR SIMULATOR DATA & CONFIG (v4)
   ========================================================================== */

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
      draftQty: 150,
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
      defaultDays: 45,
      presets: [25, 45, 60, 80]
    },
    dailyCost: {
      base: 3500,
      perDesigner: 2600,
      perMoped: 1200
    },
    limits: {
      bankruptCash: -150000,
      minLoyalty: 10,
      maxDropDays: 35,
      overloadQueue: 80,
      overloadGraceDays: 3,
      overloadFine: 45000,
      overloadLoyaltyLoss: 4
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
      qualityLow: 65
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
    actions: {
      hire: { cost: 120000, burnout: -10, label: 'Нанять дизайнера', desc: 'Ускоряет разработку концептов и лекал' },
      qc: { cost: 90000, quality: 10, label: 'Технолог и контроль качества', desc: 'Качество бренда +10%' },
      rest: { cost: 65000, burnout: -35, minBurnout: 10, label: 'Отпуск для дизайнеров', desc: 'Снимает 35% усталости студии' },
      b2b: { payBase: 180000, payBank: 220000, burnout: 12, cooldownDays: 10, loyaltyPenalty: -6, label: 'Дизайн-контракт ihavefabrics', desc: 'Коммерческий заказ с кулдауном 10 дней' },
      moped: { cost: 75000, hype: 4, label: 'Добавить курьера на мопеде', desc: 'Ускоряет доставку и даёт +4% Хайп' },
      turbo: { cost: 35000, clearQty: 55, loyalty: 4, label: 'Экспресс-разгрузка', desc: 'Мгновенно доставить до 55 заказов' },
      hunt: { cost: 40000, hype: 12, loyalty: 8, label: 'Охота / квест в Telegram', desc: '+12% Хайп, +8% Комьюнити' },
      shield: { cost: 110000, loyalty: 6, label: 'Купить анти-бот защиту', desc: 'Блокирует атаки реселлеров навсегда' },
      collab: { cost: 150000, hype: 15, quality: 4, label: 'Арт-коллаборация', desc: '+15% Хайп, +4% Качество' },
      teaser: { cost: 25000, hype: 10, label: 'Тизер в Telegram', desc: 'Быстрый прогрев аудитории (+10% Хайп)' },
      audit: { cost: 60000, quality: 12, label: 'Аудит фабрики', desc: 'Экстренная проверка лекал и фурнитуры (+12% Качество)' }
    }
  },

  brandStrategies: [
    {
      id: 'underground_cult',
      name: 'Андеграунд-культ',
      desc: 'Закрытое ядро, +12% лояльность от дропов, но слабее массовый спрос (-8%) и ненависть к B2B.',
      demandMult: 0.92,
      priceTolBonus: 0.05,
      loyaltyPerDrop: 3,
      hypePerDrop: 1,
      dnaBias: { underground: 4, craft: 1, avantgarde: 2, media: -2 }
    },
    {
      id: 'archive_luxury',
      name: 'Архивный люкс',
      desc: 'Ставка на крой и высокий чек: +18% порог дорогой цены, требуется качество, -10% спрос на дешёвое.',
      demandMult: 0.95,
      priceTolBonus: 0.18,
      loyaltyPerDrop: 1,
      hypePerDrop: 2,
      dnaBias: { underground: 1, craft: 5, avantgarde: 1, media: 0 }
    },
    {
      id: 'digital_avantgarde',
      name: 'Диджитал-авангард',
      desc: '3D, квесты и вирусность: +4% Хайп за дроп, +10% спрос на «Охоту», но быстрее выгорание.',
      demandMult: 1.04,
      priceTolBonus: 0.08,
      loyaltyPerDrop: 0,
      hypePerDrop: 4,
      dnaBias: { underground: 0, craft: 0, avantgarde: 5, media: 3 }
    },
    {
      id: 'mass_streetwear',
      name: 'Массовый стритвир',
      desc: 'Обороты и масштаб: +18% к спросу, но -3% лояльность при каждом дропе и строгий предел цены.',
      demandMult: 1.18,
      priceTolBonus: -0.08,
      loyaltyPerDrop: -3,
      hypePerDrop: 2,
      dnaBias: { underground: -4, craft: -2, avantgarde: -1, media: 4 }
    }
  ],

  products: [
    { id: 'abc_bomber', name: 'ABC BOMBER', unitCost: 9500, recPrice: 28000 },
    { id: 'vorot_parka', name: 'VOROT PUFFER', unitCost: 11500, recPrice: 32000 },
    { id: 'skeleton_knit', name: 'SKELETON KNIT', unitCost: 5000, recPrice: 16000 },
    { id: 'memo_box', name: 'MEMO-BOX', unitCost: 5800, recPrice: 19000 }
  ],

  dropFormats: [
    { id: 'instock', name: 'Instock', upfrontMult: 1.0, costMult: 1.0, hypeBonus: 2, loyaltyMod: 2, desc: '100% оплата сразу, быстрая отгрузка.' },
    { id: 'preorder', name: 'Предзаказ', upfrontMult: 0.3, costMult: 0.9, hypeBonus: 0, loyaltyMod: -3, desc: '30% на старте, 70% с каждой продажи. Не морозит весь кэш.' },
    { id: 'hunt', name: 'Охота', upfrontMult: 1.0, costMult: 1.08, hypeBonus: 10, loyaltyMod: 5, desc: 'Квест в Telegram: +10% Хайп, защита от ботов.' }
  ],

  factories: [
    { id: 'spb_atelier', name: 'Цех СПб', costMult: 1.25, maxBatch: 250, qualityMod: 8, speed: 1.25, desc: 'Малые тиражи до 250 шт., высокий контроль, дорого.' },
    { id: 'ru_outsource', name: 'Аутсорс РФ', costMult: 1.0, maxBatch: 500, qualityMod: 0, speed: 1.0, desc: 'Универсальная фабрика до 500 шт. Сбалансированная цена.' },
    { id: 'china_oem', name: 'Китай OEM', costMult: 0.72, maxBatch: 500, qualityMod: -8, speed: 0.75, desc: 'Дёшево и сложная фурнитура, но дольше и ниже базовое качество.' }
  ],

  logisticsChannels: [
    { id: 'moped', name: 'Мопеды', costPerOrder: 500, baseCap: 14, perMoped: 18, hypeBonus: 2, loyaltyBonus: 1, desc: 'Фирменная доставка: держит хайп и лояльность, растёт от курьеров.' },
    { id: 'cdek', name: 'ПВЗ / СДЭК', costPerOrder: 300, baseCap: 45, perMoped: 0, hypeBonus: 0, loyaltyBonus: 0, desc: 'Высокая пропускная способность без хайпа, стабильная цена.' },
    { id: 'somewhere', name: '.somewhere', costPerOrder: 120, baseCap: 22, perMoped: 0, hypeBonus: 2, loyaltyBonus: 0, crowdThreshold: 30, desc: 'Самовывоз у точки: дёшево и вирусно, но при очереди >30 падает лояльность.' }
  ],

  stageProposals: {
    0: [
      { id: 'p1', title: 'ihavefabrics: Капсула для IT-форума', desc: 'Коммерческий дизайн-заказ (+220k ₽), но ядро комьюнити ворчит (-5% Комьюнити, +12% Усталость).', cash: 220000, hype: -2, loyalty: -5, burnout: 12, dna: { underground: -6, media: 3 } },
      { id: 'p2', title: 'Закрытый поп-ап в .somewhere', desc: 'Ночная презентация семплов (-50k ₽): +10% Хайп и +8% Комьюнити.', cash: -50000, hype: 10, loyalty: 8, burnout: 6, dna: { underground: 8, avantgarde: 4 } }
    ],
    1: [
      { id: 'p3', title: 'Диджитал-дроп с 3D-художником', desc: 'Визуальный эксперимент (-80k ₽): +14% Хайп, +4% Качество восприятия.', cash: -80000, hype: 14, quality: 4, burnout: 5, dna: { avantgarde: 12, media: 5 }, setFlag: 'digital_3d_collab' },
      { id: 'p4', title: 'Коллаб-кейсы с киберспортом (AMKAL)', desc: 'Массовый вирал (+310k ₽, +14% Хайп), но падает элитарность (-6% Комьюнити).', cash: 310000, hype: 14, loyalty: -6, burnout: 10, dna: { underground: -10, media: 10 } }
    ],
    2: [
      { id: 'p5', title: 'Технологичный проект с Cloud.ru', desc: 'Крупный B2B+арт контракт (+380k ₽, +8% Хайп, +10% Усталость).', cash: 380000, hype: 8, burnout: 10, dna: { underground: -6, avantgarde: 4 } },
      { id: 'p6', title: 'Архивная выставка «Богема → .solutions»', desc: 'Имиджевая ретроспектива (-120k ₽): +15% Комьюнити, +10% Качество.', cash: -120000, loyalty: 15, quality: 10, hype: 8, dna: { craft: 12, underground: 6 } }
    ]
  },

  semanticEvents: [
    {
      id: 'ev_manifesto',
      condition: (s, p) => p >= 0.08 && s.day >= 3,
      tag: 'Манифест',
      title: '{nickname}, какой тон задаёт .solutions на старте?',
      desc: 'Первые подписчики в Telegram спрашивают, чем бренд отличается от десятков локальных марок.',
      choices: [
        {
          title: '«Только свой код и нулевая попса»',
          hint: 'Андеграунд +10, Комьюнити +6%, Хайп +3%',
          fx: { loyalty: 6, hype: 3, dna: { underground: 10, avantgarde: 4 } },
          setFlag: 'manifesto_cult'
        },
        {
          title: '«Инженерный дизайн для большого города»',
          hint: 'Крафт +8, Качество +5%, Бюджет -30k ₽ на съёмку',
          fx: { cash: -30000, quality: 5, hype: 5, dna: { craft: 8, media: 4 } },
          setFlag: 'manifesto_tech'
        }
      ]
    },
    {
      id: 'ev_leak',
      condition: (s, p) => p >= 0.18 && (s.dropsCount >= 1 || s.crafting),
      tag: 'Утечка',
      title: 'В Telegram слили сэмплы следующего дропа',
      desc: 'Кто-то сфотографировал образец на примерке. Аудитория активно обсуждает силуэт.',
      choices: [
        {
          title: 'Иронично подтвердить и назвать это «офисным прототипом»',
          hint: 'Хайп +8%, Комьюнити +4%, +10% к спросу на дропы (МЕМ_ОФИСА)',
          fx: { hype: 8, loyalty: 4, dna: { media: 8, underground: 3 } },
          setFlag: 'office_meme'
        },
        {
          title: 'Потребовать от цеха строгий NDA и сменить лекала (-80k ₽)',
          hint: 'Качество +6%, Бюджет -80k ₽, Хайп -3%, защита качества цеха',
          fx: { cash: -80000, quality: 6, hype: -3, dna: { craft: 8 } },
          setFlag: 'strict_nda'
        }
      ]
    },
    {
      id: 'ev_china_audit',
      condition: (s, p) => s.factoryId === 'china_oem' && s.dropsCount >= 1 && p >= 0.24,
      tag: 'Шэньчжэнь',
      title: 'Фабрика в Китае предлагает удешевить фурнитуру на 25%',
      desc: 'Можно сэкономить на замках YKK и ткани, но риск брака вырастет.',
      choices: [
        {
          title: 'Согласиться ради маржи (+110k ₽ кэшбэк)',
          hint: 'Бюджет +110k ₽, Качество -9%, Крафт -10',
          fx: { cash: 110000, quality: -9, dna: { craft: -10 } }
        },
        {
          title: 'Доплатить за японскую фурнитуру (-60k ₽)',
          hint: 'Качество +8%, Крафт +10, Комьюнити +4%',
          fx: { cash: -60000, quality: 8, loyalty: 4, dna: { craft: 10 } }
        }
      ]
    },
    {
      id: 'ev_spb_craft',
      condition: (s, p) => s.factoryId === 'spb_atelier' && s.dropsCount >= 1 && p >= 0.24,
      tag: 'Цех СПб',
      title: 'Старый закройщик в Питере предлагает ручную пронумерованную серию',
      desc: 'Трудоёмко, но коллекционеры ценят номерные бирки.',
      choices: [
        {
          title: 'Внедрить номерные бирки (-45k ₽)',
          hint: 'Качество +7%, Комьюнити +6%, Крафт +10',
          fx: { cash: -45000, quality: 7, loyalty: 6, dna: { craft: 10, underground: 4 } }
        },
        {
          title: 'Не усложнять поток — важнее скорость',
          hint: 'Усталость -5%, Хайп +3%',
          fx: { burnout: -5, hype: 3 }
        }
      ]
    },
    {
      id: 'ev_b2b',
      condition: (s, p) => s.dropsCount >= 1 && p >= 0.34,
      tag: 'Развилка',
      title: 'Крупный финтех-банк просит сшить им мерч-капсулу',
      desc: 'Платят щедро (+280k ₽), но этот выбор определит, кто вы для сцены, {nickname}: бизнес или андеграунд.',
      choices: [
        {
          title: 'Взять контракт (+280k ₽, Усталость +15%, Комьюнити -8%)',
          hint: 'Откроет ветку корпоративных заказов, но вызовет скепсис фанатов',
          fx: { cash: 280000, burnout: 15, loyalty: -8, dna: { underground: -15, media: 6 } },
          setFlag: 'took_bank_b2b'
        },
        {
          title: 'Отказать публично: «Мы не шьём для банков»',
          hint: 'Комьюнити +10%, Хайп +6%, Качество +4%. Откроет путь к арт-институциям',
          fx: { loyalty: 10, hype: 6, quality: 4, dna: { underground: 15, craft: 6 } },
          setFlag: 'refused_bank'
        }
      ]
    },
    {
      id: 'ev_copycat',
      condition: (s, p) => s.hype >= 58 && s.dropsCount >= 2 && p >= 0.42,
      tag: 'Плагиат',
      title: 'Маркетплейс-бренд скопировал ваш силуэт один в один',
      desc: 'Подделки продаются в 4 раза дешевле. Как реагирует .solutions?',
      choices: [
        {
          title: 'Выпустить ироничный дисс-принт «ORIGINAL ERROR» (-35k ₽)',
          hint: 'Хайп +10%, Комьюнити +7%, Авангард +8',
          fx: { cash: -35000, hype: 10, loyalty: 7, dna: { avantgarde: 8, media: 6 } }
        },
        {
          title: 'Подать досудебную претензию с юристами (-90k ₽)',
          hint: 'Качество восприятия +6%, Комьюнити +3%, Бюджет -90k ₽',
          fx: { cash: -90000, quality: 6, loyalty: 3, dna: { craft: 5 } }
        }
      ]
    },
    {
      id: 'ev_resell_boom',
      condition: (s, p) => s.loyalty >= 70 && s.hype >= 62 && s.dropsCount >= 2 && p >= 0.48,
      tag: 'Вторичка',
      title: 'На Grailed и Авито ваши вещи уходят в 2.5 раза дороже ритейла',
      desc: 'Спекулянты греют рынок. Подписчики злятся, но бренд становится статусом.',
      choices: [
        {
          title: 'Сделать закрытый дроп только для холдеров старых заказов (-50k ₽)',
          hint: 'Комьюнити +12%, Андеграунд +10',
          fx: { cash: -50000, loyalty: 12, dna: { underground: 10, craft: 4 } }
        },
        {
          title: 'Поддержать ажиотаж и выпустить архивную капсулу дороже',
          hint: 'Хайп +10%, Комьюнити -4%, Медиа +8',
          fx: { hype: 10, loyalty: -4, dna: { media: 8, craft: 5 } }
        }
      ]
    },
    {
      id: 'ev_garage_museum',
      condition: (s, p) => s.flags.includes('refused_bank') && p >= 0.54,
      tag: 'Музей «Гараж»',
      title: 'После отказа банку вас заметил Музей «Гараж»',
      desc: 'Кураторы предлагают сделать лимитированную капсулу арт-объектов и униформы.',
      choices: [
        {
          title: 'Согласиться на музейную капсулу (-70k ₽ на материалы)',
          hint: 'Качество +12%, Комьюнити +12%, Хайп +10%',
          fx: { cash: -70000, quality: 12, loyalty: 12, hype: 10, dna: { craft: 12, avantgarde: 10, underground: 6 } },
          setFlag: 'museum_collab'
        },
        {
          title: 'Сфокусироваться на уличной анонимности без институций',
          hint: 'Комьюнити +6%, Хайп +5%. Независимость сохранена',
          fx: { loyalty: 6, hype: 5, dna: { underground: 12 } }
        }
      ]
    },
    {
      id: 'ev_underground_clash',
      condition: (s, p) => s.flags.includes('took_bank_b2b') && p >= 0.54,
      tag: 'Реакция сцены',
      title: 'Старые фанаты обвиняют .solutions в «продаже корпорациям»',
      desc: 'После банковского мерча в Telegram-чатах пошла волна критики.',
      choices: [
        {
          title: 'Сделать бесплатный закрытый квест с подарками (-90k ₽)',
          hint: 'Комьюнити +14%, Хайп +6%, Бюджет -90k ₽',
          fx: { cash: -90000, loyalty: 14, hype: 6, dna: { underground: 8 } }
        },
        {
          title: 'Ответить жёстко: деньги идут на качество и масштаб',
          hint: 'Бюджет +150k ₽ (доп. B2B), Комьюнити -8%, Качество +6%',
          fx: { cash: 150000, loyalty: -8, quality: 6, dna: { underground: -8, media: 6 } }
        }
      ]
    },
    {
      id: 'ev_deadline_pressure',
      condition: (s, p) => p >= 0.72 && s.stageIdx < 3,
      tag: 'Дедлайн',
      title: 'До обещанного срока ({targetDays} дн.) остаётся совсем немного, {nickname}',
      desc: 'Команда чувствует давление календаря. Нужно решить, как дожимать финал сезона.',
      choices: [
        {
          title: 'Мобилизовать студию в авральный режим (+15% Хайп, +18% Усталость)',
          hint: 'Рывок на финишной прямой, но риск выгорания',
          fx: { hype: 15, burnout: 18, dna: { media: 6 } }
        },
        {
          title: 'Сбросить лишний хайп и сфокусироваться на качестве (+10% Качество, -5% Хайп)',
          hint: 'Спокойная доводка продукта без истерики',
          fx: { quality: 10, hype: -5, burnout: -6, dna: { craft: 8 } }
        }
      ]
    },
    {
      id: 'ev_forbes',
      condition: (s, p) => s.stageIdx >= 2 && (p >= 0.64 || s.dropsCount >= 5),
      tag: 'Forbes и ТОП50',
      title: 'Номинация в рейтинг Forbes «30 до 30» и «ТОП50»',
      desc: 'Медиа хотят вывести {nickname} и бренд в мейнстрим. Как вы используете момент?',
      choices: [
        {
          title: 'Выйти в мейнстрим и поднять чек (+250k ₽ от спонсоров)',
          hint: 'Бюджет +250k ₽, Хайп +12%, Комьюнити -5%. +15% к спросу на дропы',
          fx: { cash: 250000, hype: 12, loyalty: -5, dna: { media: 15, underground: -10 } },
          setFlag: 'mainstream_icon'
        },
        {
          title: 'Отправить на премию курьера на мопеде вместо себя',
          hint: 'Хайп +16%, Комьюнити +12%. Культ и фантом-статус',
          fx: { hype: 16, loyalty: 12, dna: { underground: 12, avantgarde: 10 } },
          setFlag: 'cult_phantom'
        }
      ]
    },
    {
      id: 'ev_queue',
      repeatable: true,
      cooldownRatio: 0.24,
      condition: (s) => s.deliveryQueue >= 60,
      tag: 'Логистика',
      title: 'Задержки доставки и толпа у .somewhere',
      desc: 'В очереди скопилось больше 60 заказов. Покупатели требуют трек-номера.',
      choices: [
        {
          title: 'Нанять экстренных курьеров (-95k ₽) и вложить стикер-пак',
          hint: 'Очередь -50 шт., Комьюнити +8%, Бюджет -95k ₽',
          fx: { cash: -95000, clearQueue: 50, loyalty: 8 }
        },
        {
          title: 'Игнорировать и списать на «эксклюзивность ожидания»',
          hint: 'Комьюнити -12%, Хайп -4%. Опасный выбор',
          fx: { loyalty: -12, hype: -4 }
        }
      ]
    },
    {
      id: 'ev_defect',
      repeatable: true,
      cooldownRatio: 0.24,
      condition: (s) => s.quality < 66,
      tag: 'Контроль качества',
      title: 'Жалобы на кривую строчку и молнии с фабрики',
      desc: 'Качество упало ниже 66%. Покупатели выкладывают фото брака в чаты.',
      choices: [
        {
          title: 'Отозвать партию и перешить за свой счёт (-160k ₽)',
          hint: 'Качество +14%, Комьюнити +10%, Бюджет -160k ₽',
          fx: { cash: -160000, quality: 14, loyalty: 10 }
        },
        {
          title: 'Назвать это «намеренной деконструкцией»',
          hint: 'Провальная отмазка: Комьюнити -14%, Качество -5%',
          fx: { loyalty: -14, quality: -5 }
        }
      ]
    },
    {
      id: 'ev_burnout_crisis',
      repeatable: true,
      cooldownRatio: 0.25,
      condition: (s) => s.burnout >= 78,
      tag: 'Выгорание',
      title: 'Студия на пределе: дизайнеры срывают правки',
      desc: 'Усталость команды достигла 78%+. Без перезагрузки пострадает и скорость, и пошив.',
      choices: [
        {
          title: 'Устроить выездную перезагрузку команды (-75k ₽)',
          hint: 'Усталость -28%, Комьюнити +4%, Крафт +4',
          fx: { cash: -75000, burnout: -28, loyalty: 4, dna: { craft: 4 } }
        },
        {
          title: 'Дожать смену на кофе и энергетиках',
          hint: 'Хайп +4%, но Качество -7%, Усталость +6%',
          fx: { hype: 4, quality: -7, burnout: 6 }
        }
      ]
    },
    {
      id: 'ev_hype_plateau',
      repeatable: true,
      cooldownRatio: 0.26,
      condition: (s, p) => s.hype < 36 && s.dropsCount >= 1 && p >= 0.20,
      tag: 'Охлаждение',
      title: 'Лента остыла: аудитория почти не обсуждает .solutions',
      desc: 'Хайп опустился ниже 36%. Нужен осознанный импульс, чтобы вернуть внимание сцены.',
      choices: [
        {
          title: 'Запустить ночную расклейку постеров по городу (-45k ₽)',
          hint: 'Хайп +14%, Андеграунд +8, Бюджет -45k ₽',
          fx: { cash: -45000, hype: 14, dna: { underground: 8 } }
        },
        {
          title: 'Выложить честный бэкстейдж-разбор тканей',
          hint: 'Качество +5%, Комьюнити +6%, Хайп +6%',
          fx: { quality: 5, loyalty: 6, hype: 6, dna: { craft: 6 } }
        }
      ]
    },
    {
      id: 'ev_cash_crunch',
      repeatable: true,
      cooldownRatio: 0.28,
      condition: (s, p) => s.cash < 240000 && p >= 0.16 && !s.activeDrop,
      tag: 'Кассовый разрыв',
      title: 'На счету меньше 240k ₽ — цех просит предоплату заранее',
      desc: 'Оборотных средств впритык. Нужно честно решить, как закрыть кассовый разрыв.',
      choices: [
        {
          title: 'Открыть закрытый предзаказ для своих (+180k ₽, Комьюнити -4%)',
          hint: 'Срочный кэш +180k ₽ ценой нагрузки на доверие и усталость +8%',
          fx: { cash: 180000, loyalty: -4, burnout: 8 }
        },
        {
          title: 'Продать часть архивных сэмплов коллекционерам (+110k ₽)',
          hint: 'Бюджет +110k ₽, Хайп -4%, Андеграунд +4',
          fx: { cash: 110000, hype: -4, dna: { underground: 4 } }
        }
      ]
    }
  ],

  endings: [
    {
      id: 'bankrupt_shadow',
      code: 'END-10 // КРАХ',
      title: 'Кассовый разрыв',
      rank: 'LIQUIDATED',
      stamp: 'BANKRUPT',
      desc: 'Долги перед цехами и логистикой перевесили выручку. Бренд закрыт, лекала ушли в архив.',
      theme: { bg: '#1b1414', card: '#241a1a', ink: '#f2e8e8', muted: '#a88c8c', accent: '#e05252', foil: '#7a2222' },
      priority: 100,
      match: (s) => s.gameOver && s.cash < -150000
    },
    {
      id: 'community_exile',
      code: 'END-09 // БОЙКОТ',
      title: 'Изгнанник комьюнити',
      rank: 'EXILED FOUNDER',
      stamp: 'CANCELLED',
      desc: 'Оверпрайсы, боты или продажа корпорациям отвернули ядро аудитории. Сцена закрыла двери.',
      theme: { bg: '#19141c', card: '#221b26', ink: '#f0ebf5', muted: '#a392ad', accent: '#c95bd6', foil: '#5d2366' },
      priority: 95,
      match: (s) => s.gameOver && s.loyalty <= 10
    },
    {
      id: 'burnout_collapse',
      code: 'END-08 // ДЕДЛАЙН / ВЫГОРАНИЕ',
      title: 'Выжженный архив',
      rank: 'OVERLOADED',
      stamp: 'TIME / BURNOUT',
      desc: 'Сезон не уложился в дедлайн или команда выгорела на финишной прямой.',
      theme: { bg: '#1c1813', card: '#262018', ink: '#f5efe6', muted: '#b09e88', accent: '#e88b38', foil: '#734114' },
      priority: 85,
      match: (s) => s.burnout >= 85 || (s.gameOver && !s.won)
    },
    {
      id: 'speedrun_legend',
      code: 'END-07 // СПИДРАН',
      title: 'Молниеносный прорыв',
      rank: 'BLITZ ARCHITECT',
      stamp: 'AHEAD OF TIME',
      desc: 'Все 4 этапа пройдены с огромным запасом по времени — индустрия не успела моргнуть.',
      theme: { bg: '#101b1e', card: '#162428', ink: '#e6f6f8', muted: '#85adb5', accent: '#39d0e0', foil: '#145863' },
      priority: 80,
      match: (s) => s.won && s.profile && s.day <= Math.floor(s.profile.targetDays * 0.72) && s.profile.difficulty !== 'indie'
    },
    {
      id: 'cult_icon',
      code: 'END-01 // КУЛЬТ',
      title: 'Абсолютный культ .somewhere',
      rank: 'CULT PHANTOM',
      stamp: 'PURE CULT',
      desc: 'Отказ банкам, коллаб с «Гаражом» и верность ядра сделали .solutions неприкасаемым культом.',
      theme: { bg: '#121214', card: '#f2f2f1', ink: '#111111', muted: '#5a5a5d', accent: '#111111', foil: '#8c8b8c' },
      priority: 75,
      match: (s) => s.won && s.flags.includes('refused_bank') && (s.flags.includes('museum_collab') || s.flags.includes('cult_phantom')) && s.loyalty >= 78
    },
    {
      id: 'forbes_empire',
      code: 'END-02 // ИМПЕРИЯ',
      title: 'Империя Forbes «30 до 30»',
      rank: 'MEDIA CEO',
      stamp: 'FORBES 30',
      desc: 'Выход в мейнстрим, миллионные обороты и тотальное доминирование в медиаповестке.',
      theme: { bg: '#1a1811', card: '#f5f1e4', ink: '#1c1910', muted: '#6b634b', accent: '#b58d28', foil: '#d9b54a' },
      priority: 70,
      match: (s) => s.won && s.flags.includes('mainstream_icon') && s.cash >= 4500000
    },
    {
      id: 'double_agent',
      code: 'END-03 // ДВОЙНАЯ ИГРА',
      title: 'Двойной агент сцены',
      rank: 'SHADOW BROKER',
      stamp: 'DUAL AGENT',
      desc: 'Корпоративные бюджеты и уличный фантом-статус одновременно. Никто не понял, как вы это провернули.',
      theme: { bg: '#14151a', card: '#1e2029', ink: '#f2f3f7', muted: '#8c91a6', accent: '#7c8cff', foil: '#39427a' },
      priority: 65,
      match: (s) => s.won && s.flags.includes('took_bank_b2b') && s.flags.includes('cult_phantom')
    },
    {
      id: 'archive_architect',
      code: 'END-04 // ЛЮКС',
      title: 'Архитектор люкса',
      rank: 'ATELIER MASTER',
      stamp: 'ARCHIVE QUALITY',
      desc: 'Безупречное качество кроя, малые тиражи и высокий чек без единого провала.',
      theme: { bg: '#18191b', card: '#e8e8e6', ink: '#18191b', muted: '#63656b', accent: '#3d5a80', foil: '#98c1d9' },
      priority: 60,
      match: (s) => s.won && s.quality >= 86 && (s.brand?.strategyId === 'archive_luxury' || s.brand?.dna?.craft >= 65)
    },
    {
      id: 'digital_avantgarde',
      code: 'END-05 // АВАНГАРД',
      title: 'Диджитал-авангард',
      rank: '3D VISIONARY',
      stamp: 'AVANT-GARDE',
      desc: '3D-эксперименты, квесты в Telegram и смелые силуэты превратили бренд в арт-лабораторию.',
      theme: { bg: '#111915', card: '#17241e', ink: '#e7f7ee', muted: '#81ab95', accent: '#35d488', foil: '#1b6e46' },
      priority: 55,
      match: (s) => s.won && (s.flags.includes('digital_3d_collab') || s.brand?.strategyId === 'digital_avantgarde' || s.brand?.dna?.avantgarde >= 65)
    },
    {
      id: 'factory_mogul',
      code: 'END-06 // МАГНАТ',
      title: 'Магнат цехов',
      rank: 'INDUSTRY MOGUL',
      stamp: 'B2B TITAN',
      desc: 'Сбалансированная машина производства: контракты ihavefabrics, отлаженные фабрики и стабильный кэш.',
      theme: { bg: '#161618', card: '#222226', ink: '#f2f2f4', muted: '#94949e', accent: '#c9a265', foil: '#6e5732' },
      priority: 10,
      match: () => true
    }
  ],

  achievements: [
    { id: 'ach_first_soldout', title: 'Первый солдаут', desc: 'Продать 100% тиража дропа без остатка.', reward: '+3% Хайп', fx: { hype: 3 } },
    { id: 'ach_bot_hunter', title: 'Охотник на ботов', desc: 'Отбить атаку ботов-реселлеров вручную.', reward: '+3% Комьюнити', fx: { loyalty: 3 } },
    { id: 'ach_cult_price', title: 'Архивный люкс', desc: 'Успешно продать дорогой дроп как люкс или культ.', reward: '+4% Хайп', fx: { hype: 4 } },
    { id: 'ach_multi_factory', title: 'Без своей фабрики', desc: 'Отшить дропы минимум на 2 разных фабриках.', reward: '+50k ₽ грант', fx: { cash: 50000 } },
    { id: 'ach_moped_cult', title: 'Мопедный культ', desc: 'Доставить 250+ заказов фирменными мопедами.', reward: '+5% Хайп', fx: { hype: 5 } },
    { id: 'ach_forbes', title: 'Номинант Forbes и ТОП50', desc: 'Пройти медиа-кульминацию бренда.', reward: 'Статус индустрии', fx: {} },
    { id: 'ach_clean_rep', title: 'Чистая репутация', desc: 'Удержать Качество ≥85% и Комьюнити ≥85%.', reward: '+100k ₽', fx: { cash: 100000 } },
    { id: 'ach_icon', title: 'Икона .somewhere', desc: 'Пройти все 4 этапа развития .solutions.', reward: 'Легенда сцены', fx: {} }
  ]
};
