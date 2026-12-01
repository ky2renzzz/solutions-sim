/* ==========================================================================
   .solutions // BRANCHING STREETWEAR SIMULATOR DATA & CONFIG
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
      draftQty: 150,
      draftPrice: 28000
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
      { id: 'p1', title: 'ihavefabrics: Капсула для IT-форума', desc: 'Коммерческий дизайн-заказ (+220k ₽), но ядро комьюнити ворчит (-5% Комьюнити, +12% Усталость).', cash: 220000, hype: -2, loyalty: -5, burnout: 12 },
      { id: 'p2', title: 'Закрытый поп-ап в .somewhere', desc: 'Ночная презентация семплов (-50k ₽): +10% Хайп и +8% Комьюнити.', cash: -50000, hype: 10, loyalty: 8, burnout: 6 }
    ],
    1: [
      { id: 'p3', title: 'Диджитал-дроп с 3D-художником', desc: 'Визуальный эксперимент (-80k ₽): +14% Хайп, +4% Качество восприятия.', cash: -80000, hype: 14, quality: 4, burnout: 5 },
      { id: 'p4', title: 'Коллаб-кейсы с киберспортом (AMKAL)', desc: 'Массовый вирал (+310k ₽, +14% Хайп), но падает элитарность (-6% Комьюнити).', cash: 310000, hype: 14, loyalty: -6, burnout: 10 }
    ],
    2: [
      { id: 'p5', title: 'Технологичный проект с Cloud.ru', desc: 'Крупный B2B+арт контракт (+380k ₽, +8% Хайп, +10% Усталость).', cash: 380000, hype: 8, burnout: 10 },
      { id: 'p6', title: 'Архивная выставка «Богема → .solutions»', desc: 'Имиджевая ретроспектива (-120k ₽): +15% Комьюнити, +10% Качество.', cash: -120000, loyalty: 15, quality: 10, hype: 8 }
    ]
  },

  semanticEvents: [
    {
      id: 'ev_leak',
      condition: (s) => s.day >= 8,
      tag: 'Утечка',
      title: 'В Telegram слили сэмплы следующего дропа',
      desc: 'Кто-то сфотографировал образец на примерке. Аудитория активно обсуждает силуэт.',
      choices: [
        {
          title: 'Иронично подтвердить и назвать это «офисным прототипом»',
          hint: 'Хайп +8%, Комьюнити +4%, +10% к спросу на дропы (МЕМ_ОФИСА)',
          fx: { hype: 8, loyalty: 4 },
          setFlag: 'office_meme'
        },
        {
          title: 'Потребовать от цеха строгий NDA и сменить лекала (-80k ₽)',
          hint: 'Качество +6%, Бюджет -80k ₽, Хайп -3%, защита качества цеха',
          fx: { cash: -80000, quality: 6, hype: -3 },
          setFlag: 'strict_nda'
        }
      ]
    },
    {
      id: 'ev_b2b',
      condition: (s) => s.dropsCount >= 1 && s.day >= 14,
      tag: 'Развилка',
      title: 'Крупный финтех-банк просит сшить им мерч-капсулу',
      desc: 'Платят щедро (+280k ₽), но этот выбор определит, кто вы для сцены: бизнес или андеграунд.',
      choices: [
        {
          title: 'Взять контракт (+280k ₽, Усталость +15%, Комьюнити -8%)',
          hint: 'Откроет ветку корпоративных заказов, но вызовет скепсис фанатов',
          fx: { cash: 280000, burnout: 15, loyalty: -8 },
          setFlag: 'took_bank_b2b'
        },
        {
          title: 'Отказать публично: «Мы не шьём для банков»',
          hint: 'Комьюнити +10%, Хайп +6%, Качество +4%. Откроет путь к арт-институциям',
          fx: { loyalty: 10, hype: 6, quality: 4 },
          setFlag: 'refused_bank'
        }
      ]
    },
    {
      id: 'ev_garage_museum',
      condition: (s) => s.flags.includes('refused_bank') && s.day >= 22,
      tag: 'Музей «Гараж»',
      title: 'После отказа банку вас заметил Музей «Гараж»',
      desc: 'Кураторы предлагают сделать лимитированную капсулу арт-объектов и униформы.',
      choices: [
        {
          title: 'Согласиться на музейную капсулу (-70k ₽ на материалы)',
          hint: 'Качество +12%, Комьюнити +12%, Хайп +10%',
          fx: { cash: -70000, quality: 12, loyalty: 12, hype: 10 },
          setFlag: 'museum_collab'
        },
        {
          title: 'Сфокусироваться на уличной анонимности без институций',
          hint: 'Комьюнити +6%, Хайп +5%. Независимость сохранена',
          fx: { loyalty: 6, hype: 5 }
        }
      ]
    },
    {
      id: 'ev_underground_clash',
      condition: (s) => s.flags.includes('took_bank_b2b') && s.day >= 22,
      tag: 'Реакция сцены',
      title: 'Старые фанаты обвиняют .solutions в «продаже корпорациям»',
      desc: 'После банковского мерча в Telegram-чатах пошла волна критики.',
      choices: [
        {
          title: 'Сделать бесплатный закрытый квест с подарками (-90k ₽)',
          hint: 'Комьюнити +14%, Хайп +6%, Бюджет -90k ₽',
          fx: { cash: -90000, loyalty: 14, hype: 6 }
        },
        {
          title: 'Ответить жёстко: деньги идут на качество и масштаб',
          hint: 'Бюджет +150k ₽ (доп. B2B), Комьюнити -8%, Качество +6%',
          fx: { cash: 150000, loyalty: -8, quality: 6 }
        }
      ]
    },
    {
      id: 'ev_forbes',
      condition: (s) => s.stageIdx >= 2 && (s.day >= 26 || s.dropsCount >= 5),
      tag: 'Forbes и ТОП50',
      title: 'Номинация в рейтинг Forbes «30 до 30» и «ТОП50»',
      desc: 'Медиа хотят вывести бренд в мейнстрим. Как вы используете момент?',
      choices: [
        {
          title: 'Выйти в мейнстрим и поднять чек (+250k ₽ от спонсоров)',
          hint: 'Бюджет +250k ₽, Хайп +12%, Комьюнити -5%. +15% к спросу на дропы',
          fx: { cash: 250000, hype: 12, loyalty: -5 },
          setFlag: 'mainstream_icon'
        },
        {
          title: 'Отправить на премию курьера на мопеде вместо себя',
          hint: 'Хайп +16%, Комьюнити +12%. Культ и фантом-статус',
          fx: { hype: 16, loyalty: 12 },
          setFlag: 'cult_phantom'
        }
      ]
    },
    {
      id: 'ev_queue',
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
