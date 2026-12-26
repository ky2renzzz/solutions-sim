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
function __char(s, id) { return (s && s.characters && s.characters[id]) || { met: false, trust: 0, respect: 0, leverage: 0, friction: 0, tension: 0, arc: 0, lastDay: 0, lastOutcome: null, lastSummary: '', revealed: [], memory: [] }; }
function __charTrust(s, id) { return __char(s, id).trust || 0; }
function __charTalked(s, id) { const c = __char(s, id); return typeof c.talkedCount === 'number' ? c.talkedCount : (c.met ? Math.max(1, c.arc || 1) : 0); }
function __charRespect(s, id) { const c = __char(s, id); return typeof c.respect === 'number' ? c.respect : Math.round((c.trust || 0) * 0.7); }
function __charFriction(s, id) { const c = __char(s, id); return typeof c.friction === 'number' ? c.friction : (c.tension || 0); }
function __charRevealed(s, id, substr) { return (__char(s, id).revealed || []).some((r) => r && r.includes(substr)); }
function __charArc(s, id) { return __char(s, id).arc || 0; }
function __charDaysSince(s, id) {
  const c = __char(s, id);
  return c.lastDay ? (s.day - c.lastDay) : 999;
}
function __charBeatsSince(s, id) {
  const c = __char(s, id);
  if (!c.met) return 999;
  const total = __st(s).totalSemanticBeats || 0;
  return Math.max(0, total - (c.lastInteractionBeat || 0));
}
function __charSevered(s, id) {
  const c = __char(s, id);
  return Boolean(c.severed || (c.trust || 0) <= -5);
}
function __hasPendingThread(s, id) {
  return (__st(s).pendingThreads || []).some((t) => t.id === id);
}
function __hasResolvedThread(s, id) {
  return (__st(s).resolvedThreads || []).some((t) => t.id === id);
}
function __facName(s) {
  const list = __solutionsCfg() && window.SOLUTIONS_DATA ? (window.SOLUTIONS_DATA.factories || []) : [];
  const f = list.find((x) => x.id === (s && s.factoryId));
  return f ? f.name : 'Аутсорс РФ';
}
function __logName(s) {
  const list = window.SOLUTIONS_DATA ? (window.SOLUTIONS_DATA.logisticsChannels || []) : [];
  const l = list.find((x) => x.id === (s && s.logisticsId));
  return l ? l.name : 'Свои мопеды';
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
    gallery_snub: 'Публичный отказ куратора',
    // Флаги глубоких арок и последствий
    buzzer_legacy: 'Рулон Buzzer',
    buzzer_split: 'Разрыв с Buzzer',
    slackjaw_truce: 'Перемирие со вторичкой',
    slackjaw_enemy: 'Кровник ресейла',
    billie_manifesto: 'Большой очерк Billie',
    piero_partner: 'Piero — соавтор',
    piero_burnout_scar: 'Шрам выгорания студии',
    pendleton_neutralized: 'Pendleton закрыт',
    samuel_council: 'Совет двора',
    daud_fleet: 'Своя линия Daud',
    havelock_reconciled: 'Мир с Havelock',
    sokolov_corridor: 'Прямой коридор Sokolov',
    delilah_archive: 'Архив в коллекции Delilah',
    // Финалы арок (Акт 3) и перекрёстки
    buzzer_master_line: 'Авторская линия Buzzer',
    buzzer_blacklisted: 'Чёрный список цехов',
    slackjaw_insider: 'Инсайдер вторички',
    slackjaw_syndicate: 'Синдикат против нас',
    billie_book_chapter: 'Глава книги Billie',
    billie_expose: 'Расследование Billie',
    piero_colead: 'Piero — совладелец идеи',
    piero_departed: 'Уход Piero',
    pendleton_partner: 'Инвест-плечо Pendleton',
    pendleton_burned: 'Холодная война с фондом',
    samuel_zine_press: 'Фанатский зин Samuel',
    samuel_schism: 'Раскол фан-базы',
    daud_night_guild: 'Ночная гильдия Daud',
    daud_exodus: 'Уход курьеров',
    havelock_merged: 'Альянс с Havelock',
    havelock_court_war: 'Судебная война с Havelock',
    sokolov_co_brand: 'Капсула с Sokolov',
    sokolov_embargo: 'Эмбарго южного канала',
    delilah_biennale: 'Биеннале Delilah',
    delilah_exile: 'Изгнание из арт-круга',
    cross_supply_ru: 'Ставка на свой цех',
    cross_supply_cn: 'Ставка на Шэньчжэнь',
    cross_press_shield: 'Щит независимой прессы',
    cross_capital_pact: 'Пакт с капиталом',
    cross_street_union: 'Уличный союз',
    cross_salon_myth: 'Миф ночного салона'
  },

  characters: {
    factory_boss: {
      id: 'factory_boss',
      name: 'Buzzer',
      role: 'Технолог цеха',
      shortRole: 'Технолог цеха',
      nature: 'mentor_loyal',
      accent: '#d97706',
      bio: 'Старик с глубоким голосом и двадцатью годами за раскройным столом. Крепкий чёрный кофе, военные байки, острый язык и доброе сердце за жёсткой бронёй.',
      secrets: {
        base: 'Когда-то шил для первого московского стритвир-лейбла, который закрылся из-за жадности партнёров.',
        good: 'Держит в углу цеха старый рулон плотного японского футера — бережёт его не для денег, а «для вещи, за которую не стыдно».',
        bad: 'После прошлых обманов сразу дублирует лекала в личную тетрадь, чтобы никогда не остаться без страховки.',
        deep: 'Его дочь учится на конструктора в СПб — поэтому он так болезненно реагирует на халтуру и срывы сроков.',
        finale: 'Мечтает однажды закрыть поток и подписать одну честную серию вместе с дочерью и студией, которой верит.'
      },
      flags: { ally: 'factory_ally', rival: 'factory_sabotage' }
    },
    reseller_broker: {
      id: 'reseller_broker',
      name: 'Slackjaw',
      role: 'Серый байер и куратор ресейла',
      shortRole: 'Серый байер',
      nature: 'opportunist',
      accent: '#a855f7',
      bio: 'Живёт на стыке вторички, ботов и ночных чатов. Быстрый, насмешливый, всегда считает свой процент и держит запасной ход.',
      secrets: {
        base: 'Начинал с перепродажи кроссовок у метро в 2016-м и до сих пор считает рынок игрой без правил.',
        good: 'Устал от пустых спекулянтов: уважает тех, кто не ломается под давлением и держит живой диалог.',
        bad: 'Хранит скриншоты всех переговоров за три года — в его мире это единственная реальная валюта.',
        deep: 'Тайно коллекционирует ранние вещи маленьких марок, которые сам когда-то пытался скупать.',
        finale: 'На самом деле хочет выйти из серого оборота и стать легальным архивным куратором — если найдёт бренд без фальши.'
      },
      flags: { ally: 'broker_informant', rival: 'leaked_chat' }
    },
    zine_editor: {
      id: 'zine_editor',
      name: 'Billie',
      role: 'Редактор независимого медиа',
      shortRole: 'Редактор медиа',
      nature: 'idealist',
      accent: '#ec4899',
      bio: 'Острый язык, короткие вопросы и запах типографской краски. Не покупается за баннеры и вскрывает фальшь по фактам.',
      secrets: {
        base: 'Бросила глянцевый холдинг после того, как главред снял интервью с молодым дизайнером ради рекламодателя.',
        good: 'Ищет честную историю сезона, которую можно напечатать без поправки на спонсоров.',
        bad: 'Её раздражает лицемерная риторика: если бренд врёт про «андеграунд», она разбирает это по фактам.',
        deep: 'Ведёт черновик книги про выживание независимых студий — и .solutions уже в её заметках.',
        finale: 'Готова отдать бренду финальную главу своей книги — но только если история не сведена к пресс-релизу.'
      },
      flags: { ally: 'editor_ally', rival: 'critical_article' }
    },
    lead_designer: {
      id: 'lead_designer',
      name: 'Piero',
      role: 'Старший дизайнер студии',
      shortRole: 'Старший дизайнер',
      nature: 'craft_partner',
      accent: '#3b82f6',
      bio: 'Тот, кто переводит твои сумбурные голосовые в живые силуэты. Ранимый, упрямый и одержимый формой.',
      secrets: {
        base: 'До .solutions два года делал скучный корпоративный мерч и чуть не бросил профессию.',
        good: 'Для него эта марка — первый шанс подписать собственное имя под честным силуэтом.',
        bad: 'Когда чувствует, что его используют как «руки без права голоса», замыкается и уводит идеи в стол.',
        deep: 'Ночью рисует отдельный экспериментальный альбом — пока никому не показывал, кроме тебя.',
        finale: 'Он остаётся в индустрии только ради одного ответа: может ли его имя стоять рядом с твоим без тени.'
      },
      flags: { ally: 'designer_loyal', rival: 'patterns_stolen' }
    },
    angel_shark: {
      id: 'angel_shark',
      name: 'Pendleton',
      role: 'Партнёр частного инвест-клуба',
      shortRole: 'Инвест-партнёр',
      nature: 'predator',
      accent: '#64748b',
      bio: 'Ледяная вежливость, ни одной лишней эмоции и безупречные таблицы. Выкупает контроль ровно в момент твоей усталости.',
      secrets: {
        base: 'За пять лет собрал портфель из шести брендов: два выросли, четыре — тихо закрыл и распродал склады.',
        good: 'Признаёт силу тех, кто умеет считать маржу и не блефует без цифр на руках.',
        bad: 'Любит «маленькие оговорки» в контрактах — через месяц они превращаются в поводок.',
        deep: 'Его собственный фонд сейчас под давлением пайщиков: ему срочно нужна витринная история успеха.',
        finale: 'За холодной таблицей он впервые боится проиграть не деньги, а шанс доказать, что умеет строить, а не только резать.'
      },
      flags: { ally: null, rival: 'shark_trap' }
    },
    community_voice: {
      id: 'community_voice',
      name: 'Samuel',
      role: 'Лидер фанатского чата .solutions',
      shortRole: 'Голос чата',
      nature: 'street_guard',
      accent: '#10b981',
      bio: 'Свой человек из двора и ночной типографии. Знает каждую бирку, очередь и жалобу раньше, чем они долетают до тебя.',
      secrets: {
        base: 'Купил самую первую вещь бренда из первой партии и до сих пор носит её как талисман.',
        good: 'Готов бесплатно тушить любой пожар в чате, пока видит, что основатель не прячется от людей.',
        bad: 'Если бренд молчит и тянет с ответами, Samuel сам пишет честный разбор — и ему верят.',
        deep: 'Работает ночным админом в типографии и давно мечтает сделать фанатский зин про .solutions.',
        finale: 'Этот чат для него — не хобби, а единственное место в городе, где его слово реально слышат.'
      },
      flags: { ally: 'community_ambassador', rival: 'community_boycott' }
    },
    courier_captain: {
      id: 'courier_captain',
      name: 'Daud',
      role: 'Старший курьер на мопеде',
      shortRole: 'Старший курьер',
      nature: 'fixer_loyal',
      accent: '#06b6d4',
      bio: 'Держит ночной ритм доставки, когда город встаёт. Быстрый, конкретный и без капли пафоса.',
      secrets: {
        base: 'В прошлом автомеханик. Перебрал половину мопедов в городе своими руками.',
        good: 'Свои заказы возит как личное обещание — особенно если студия не относится к ребятам как к расходнику.',
        bad: 'На дух не переносит, когда за чужие просчёты штрафуют линию доставки.',
        deep: 'Знает в лицо почти каждого постоянного покупателя в центре — и часто передаёт живую обратную связь.',
        finale: 'Он возит вещи не ради процентов, а потому что устал видеть, как хорошие команды сдаются при первом завале.'
      },
      flags: { ally: 'courier_alliance', rival: 'courier_strike' }
    },
    copycat_rival: {
      id: 'copycat_rival',
      name: 'Havelock',
      role: 'Бывший однокурсник · клон-марка',
      shortRole: 'Соперник / клон',
      nature: 'rival_mirror',
      accent: '#ef4444',
      bio: 'Бывший друг с общих ночей на кухне. Теперь копирует быстрее и дешевле, но его задевает, что все говорят о тебе.',
      secrets: {
        base: 'Когда-то вы вместе спорили о крое на кухне до утра — потом Havelock выбрал быстрые деньги.',
        good: 'В глубине души всё ещё уважает твою смелость делать своё, а не повторять тренды.',
        bad: 'Завидует тому, что о тебе говорят всерьёз, а о нём — только как о «дешёвом аналоге».',
        deep: 'Его марка держится на чужих деньгах: один неудачный дроп — и партнёры закроют его кран.',
        finale: 'Он признаёт: его главный страх не банкротство, а то, что через год никто не вспомнит, что он вообще что-то шил.'
      },
      flags: { ally: 'rival_outplayed', rival: 'trademark_dispute' }
    },
    shenzhen_agent: {
      id: 'shenzhen_agent',
      name: 'Sokolov',
      role: 'Агент производств · Шэньчжэнь',
      shortRole: 'Агент · Китай',
      nature: 'broker_pragmatic',
      accent: '#f97316',
      bio: 'Быстрая, жёсткая, между складами и рейсами. Знает разницу между витринным образцом и потоком — и всегда держит второй план.',
      secrets: {
        base: 'Выросла рядом с текстильной фабрикой матери и наизусть знает разницу между шоурум-образцом и потоком.',
        good: 'Когда видит серьёзного заказчика, открывает прямой канал к цехам без посредников.',
        bad: 'Без жёсткого контроля всегда подмешивает более дешёвую фурнитуру в середину партии.',
        deep: 'Сама запускает небольшой архивный проект и ищет в Москве честного партнёра по вкусу.',
        finale: 'Она устала быть «удобным агентом» — ей нужен один бренд, за который можно поставить своё имя в Шэньчжэне.'
      },
      flags: { ally: 'shenzhen_direct', rival: 'customs_hold' }
    },
    gallery_curator: {
      id: 'gallery_curator',
      name: 'Delilah',
      role: 'Куратор закрытой арт-галереи',
      shortRole: 'Куратор галереи',
      nature: 'patron_gatekeeper',
      accent: '#eab308',
      bio: 'Говорит тихо, выбирает слова точно, открывает двери в большой мир — и так же тихо их захлопывает за любую фальшь.',
      secrets: {
        base: 'Десять лет работала в европейских фондах и устала от брендов, которые прикрывают рекламу словом «искусство».',
        good: 'Если вещь действительно цепляет, способна поставить её рядом с лучшими современными художниками.',
        bad: 'Помнит каждое несовпадение слов и сделок: одна фальшь — и двери закрываются надолго.',
        deep: 'Ищет для зимнего биеннале независимый бренд, который не боится показать изнанку своей работы.',
        finale: 'После десяти лет залов она впервые хочет рискнуть карьерой ради живого уличного проекта.'
      },
      flags: { ally: 'gallery_patron', rival: 'gallery_snub' }
    }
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
      condition: (s) => !__hasFlag(s, 'refused_bank') && !__hasFlag(s, 'took_bank_b2b') && !__hasFlag(s, 'ihavefabrics_prop') && (s.dropsCount >= 1 || s.cash < 1100000 || (s.b2bCount || 0) >= 1),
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
      cause: (s) => `Текущий цех (${__facName(s)}) уступает по контролю`,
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
      condition: (s) => s.dropsCount >= 1 && !s.flags.includes('took_bank_b2b') && !s.flags.includes('refused_bank') && !__hasFlag(s, 'ihavefabrics_prop') && !__accepted(s, 'p1') && !__declined(s, 'p1'),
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
          title: 'Перестроить курс на «Массовый стритвир»',
          fx: { cash: -60000, hype: 6, setStrategyId: 'mass_streetwear', dna: { media: 6 } }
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
          fx: { quality: 6, burnout: -6, dna: { craft: 5 } }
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
      condition: (s) => __accepted(s, 'p7') && __hasFlag(s, 'retail_sellout'),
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
    },
    // ── ЭХО БЕСЕД И ПОЗДНИЕ ПРИЧИННО-СЛЕДСТВЕННЫЕ СОБЫТИЯ ──────────────────
    {
      id: 'ev_echo_factory_bond',
      causal: true,
      domain: 'studio',
      priority: 76,
      condition: (s) => (__hasFlag(s, 'factory_ally') || __hasFlag(s, 'factory_sabotage')) && __charTalked(s, 'factory_boss') >= 1 && s.dropsCount >= 2 && __charBeatsSince(s, 'factory_boss') >= 3,
      cause: (s) => __hasFlag(s, 'factory_ally') ? 'Эхо союза с технологом Buzzer' : 'Эхо подставы в цеху',
      tag: 'Эхо цеха',
      title: 'Последствия разговора с Buzzer',
      desc: 'После вашей встречи у раскройного стола цех изменил отношение к бренду: на складе всплыл либо резерв лучшей ткани, либо спорный счёт за «скрытый брак».',
      choices: [
        {
          title: 'Выкупить резервный футер под следующий дроп',
          fx: (s) => __hasFlag(s, 'factory_ally') ? { cash: -60000, quality: 7, dna: { craft: 6 } } : { cash: -95000, quality: 3 }
        },
        {
          title: 'Не тратить бюджет и закрыть партию как есть',
          fx: (s) => __hasFlag(s, 'factory_ally') ? { quality: 3, loyalty: 2 } : { quality: -5, loyalty: -3 }
        }
      ]
    },
    {
      id: 'ev_echo_broker_shadow',
      causal: true,
      domain: 'drops',
      priority: 74,
      condition: (s) => (__hasFlag(s, 'broker_informant') || __hasFlag(s, 'leaked_chat')) && __charTalked(s, 'reseller_broker') >= 1 && s.dropsCount >= 2 && __charBeatsSince(s, 'reseller_broker') >= 3,
      cause: (s) => __hasFlag(s, 'broker_informant') ? 'Наводка Slackjaw' : 'Слитая переписка гуляет по чатам',
      tag: 'Вторичный рынок',
      title: 'Эхо сделки со вторичкой',
      desc: 'На закрытых площадках перекупщиков обсуждают .solutions. Кто-то сливает свежие ссылки на софт ботоводов, кто-то — старые скриншоты твоих переговоров.',
      choices: [
        {
          title: 'Ответить открытым постом и закрытым дропом для своих',
          fx: (s) => __hasFlag(s, 'broker_informant') ? { loyalty: 7, hype: 6, dna: { underground: 5 } } : { loyalty: 4, hype: -2, burnout: 6 }
        },
        {
          title: 'Молча усилить фильтры и сменить механику доступа',
          fx: { cash: -45000, loyalty: 5, quality: 2 }
        }
      ]
    },
    {
      id: 'ev_echo_media_wave',
      causal: true,
      domain: 'media',
      priority: 73,
      condition: (s) => (__hasFlag(s, 'editor_ally') || __hasFlag(s, 'critical_article')) && __charTalked(s, 'zine_editor') >= 1 && s.hype >= 45 && __charBeatsSince(s, 'zine_editor') >= 4,
      cause: (s) => __hasFlag(s, 'editor_ally') ? 'После поддержки Billie' : 'После разгромной колонки Billie',
      tag: 'Пресса',
      title: 'Реакция индустрии на публикацию',
      desc: 'Твоё имя снова всплыло в подборке независимых марок: либо как пример живого ремесла, либо как повод для спора о границах хайпа.',
      choices: [
        {
          title: 'Дать короткий честный комментарий без оправданий',
          fx: (s) => __hasFlag(s, 'editor_ally') ? { hype: 7, loyalty: 6, dna: { media: 4, craft: 4 } } : { loyalty: 6, hype: 2, burnout: 5 }
        },
        {
          title: 'Превратить инфоповод в дерзкий тизер нового дропа',
          fx: { cash: -35000, hype: 9, loyalty: -2, dna: { media: 6 } }
        }
      ]
    },
    {
      id: 'ev_echo_community_pulse',
      causal: true,
      domain: 'community',
      priority: 75,
      condition: (s) => (__hasFlag(s, 'community_ambassador') || __hasFlag(s, 'community_boycott')) && __charTalked(s, 'community_voice') >= 1 && __charBeatsSince(s, 'community_voice') >= 4,
      cause: (s) => __hasFlag(s, 'community_ambassador') ? 'Чат Samuel держит тыл' : 'В чате Samuel растёт тихий бойкот',
      tag: 'Комьюнити',
      title: 'Настроение в фанатском чате',
      desc: 'Старые покупатели собрались в отдельной ветке: они сравнивают первые вещи с текущим сезоном и решают, оставаться ли с .solutions дальше.',
      choices: [
        {
          title: 'Лично выйти в чат и ответить на неудобные вопросы',
          fx: (s) => __hasFlag(s, 'community_ambassador') ? { loyalty: 8, hype: 4, burnout: 5 } : { loyalty: 9, burnout: 10, hype: -2 }
        },
        {
          title: 'Подарить постоянникам закрытый доступ к следующему релизу',
          fx: { cash: -40000, loyalty: 10, dna: { underground: 5 } }
        }
      ]
    },
    {
      id: 'ev_echo_courier_road',
      causal: true,
      domain: 'delivery',
      priority: 72,
      condition: (s) => (__hasFlag(s, 'courier_alliance') || __hasFlag(s, 'courier_strike')) && __charTalked(s, 'courier_captain') >= 1 && (s.deliveryQueue >= 12 || s.dropsCount >= 2) && __charBeatsSince(s, 'courier_captain') >= 3,
      cause: (s) => __hasFlag(s, 'courier_alliance') ? 'Daud держит ночную линию' : 'На линии курьеров нехватка людей',
      tag: 'Доставка',
      title: 'Ночной ритм города',
      desc: 'После разговора на заправке курьеры либо возят коробки впереди графика, либо просят пересмотреть условия за ночные смены.',
      choices: [
        {
          title: 'Выписать ребятам премию за скорость и тёплый кофе',
          fx: { cash: -35000, loyalty: 6, clearQueue: 12, burnout: -3 }
        },
        {
          title: 'Оставить старый тариф и положиться на дисциплину',
          fx: (s) => __hasFlag(s, 'courier_alliance') ? { clearQueue: 6, loyalty: 2 } : { loyalty: -5, burnout: 4 }
        }
      ]
    },
    {
      id: 'ev_echo_shark_audit',
      causal: true,
      domain: 'budget',
      priority: 77,
      condition: (s) => (__hasFlag(s, 'shark_trap') || __hasFlag(s, 'metrics_leaked')) && __charTalked(s, 'angel_shark') >= 1 && __charBeatsSince(s, 'angel_shark') >= 4,
      cause: 'Условия и утечки после встречи с Pendleton',
      tag: 'Финансы',
      title: 'Счёт за разговор в Сити',
      desc: 'Входящее письмо от юристов инвест-клуба: они напоминают об оговорке в документах и просят отчёт по выручке за неделю.',
      choices: [
        {
          title: 'Закрыть спор разовым отступным и снять давление',
          fx: { cash: -140000, burnout: -8, loyalty: 4 },
          clearFlag: ['shark_trap', 'metrics_leaked']
        },
        {
          title: 'Потянуть время и сосредоточиться на обороте дропов',
          fx: { burnout: 10, hype: 3 }
        }
      ]
    },
    {
      id: 'ev_echo_gallery_name',
      causal: true,
      domain: 'media',
      priority: 71,
      condition: (s) => (__hasFlag(s, 'gallery_patron') || __hasFlag(s, 'gallery_snub')) && __charTalked(s, 'gallery_curator') >= 1 && __charBeatsSince(s, 'gallery_curator') >= 4,
      cause: (s) => __hasFlag(s, 'gallery_patron') ? 'Имя .solutions на афише Delilah' : 'После отказа галереи',
      tag: 'Арт-сцена',
      title: 'Запрос от коллекционеров',
      desc: 'Небольшой круг покупателей хочет знать, будет ли продолжение выставочной линии или бренд уходит в чистый стритвир.',
      choices: [
        {
          title: 'Пообещать камерный выпуск без массового тиража',
          fx: { loyalty: 6, quality: 5, dna: { avantgarde: 6, craft: 5 } }
        },
        {
          title: 'Ответить честно: «Мы про улицу, а не про витрину»',
          fx: { hype: 5, loyalty: 4, dna: { underground: 7 } }
        }
      ]
    },
    {
      id: 'ev_midseason_pulse',
      repeatable: true,
      cooldownDays: 9,
      domain: 'community',
      priority: 52,
      condition: (s) => s.dropsCount >= 2 && s.day >= Math.max(8, Math.round((s.profile?.targetDays || __solutionsCfg().deadlines?.defaultDays || 60) * 0.3)),
      cause: 'Естественный пульс сезона',
      tag: 'Жизнь студии',
      title: 'Тихий вечер после отгрузки',
      desc: 'Очередной отрезок сезона позади. В студии спорят: рискнуть на дерзкий эксперимент, подтянуть качество базовых лекал или просто выдохнуть всей командой?',
      choices: [
        {
          title: 'Вложиться в чистый эксперимент и громкий тизер',
          fx: { cash: -45000, hype: 8, burnout: 6, dna: { avantgarde: 5, media: 4 } }
        },
        {
          title: 'Потратить время на разбор швов и фурнитуры',
          fx: { cash: -35000, quality: 7, loyalty: 3, dna: { craft: 5 } }
        },
        {
          title: 'Закрыть студию на вечер и дать всем отдохнуть',
          fx: { burnout: -14, loyalty: 2 }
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
      desc: (s) => (__drops(s).cultPrices || 0) >= 1
        ? 'Отказ банкам, коллаб с «Гаражом», культ-цены и верность ядра — .solutions стал неприкасаемым культом сцены.'
        : 'Отказ банкам, коллаб с «Гаражом» и верность ядра — .solutions стал неприкасаемым культом сцены.',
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
      desc: (s) => {
        const parts = [];
        if (s.flags.includes('press_shadow')) parts.push('отказ от обложки прессы');
        if (s.flags.includes('refused_bank')) parts.push('отказ от банковского контракта');
        const refusals = parts.length ? `, ${parts.join(' и ')}` : '';
        return `Ни одного B2B-контракта (${s.b2bCount || 0}), ни одного принятого предложения${refusals} — а бренд выиграл на чистом комьюнити. ${s.profile?.nickname || 'Основатель'} так и не показал лицо.`;
      },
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
      priority: 83,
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

  // ── ОТЛОЖЕННЫЕ ПОСЛЕДСТВИЯ (НИТИ ДОГОВОРЁННОСТЕЙ) ──────────────────────
  // Резолверы не привязаны к календарю: срабатывают строго по реальному состоянию мира
  // (следующий дроп, смена цеха, скачок выгорания, очередь доставки, действия студии).
  threadResolvers: {
    buzzer_roll_promise: {
      ready: (s, t) => (s.dropsCount > t.snap.dropsCount) || (__st(s).factorySwitches > t.snap.factorySwitches) || (s.quality <= t.snap.quality - 6),
      resolve: (s, t, chars) => {
        const c = chars.factory_boss || {};
        const switched = (__st(s).factorySwitches > t.snap.factorySwitches);
        if (switched && s.factoryId !== 'ru_outsource' && s.factoryId !== 'spb_atelier') {
          return {
            tone: 'bad',
            promiseResult: 'broken',
            trustDelta: -3,
            respectDelta: -2,
            frictionDelta: 3,
            tensionDelta: 2,
            newsTag: 'ЦЕХ',
            summary: 'Buzzer узнал о переезде в Китай и снял бронь на твой рулон.',
            speech: 'Я, дурак старый, держал тебе футер в углу, как патроны на чёрный день — а ты уже на юг чемодан собрал. Всё ясно, командир. Больше не стучись.',
            fx: { quality: -4, dna: { craft: -4 } },
            setFlag: 'factory_sabotage',
            reveal: 'После прошлых обманов сразу дублирует лекала в личную тетрадь, чтобы никогда не остаться без страховки.',
            revealEvenSevered: true
          };
        }
        if (t.meta.branch === 'share_risk' && !c.severed) {
          return {
            tone: 'good',
            promiseResult: 'kept',
            trustDelta: 2,
            respectDelta: 2,
            frictionDelta: -2,
            tensionDelta: -1,
            newsTag: 'ЦЕХ',
            summary: 'Buzzer сдержал слово: партия пошла на плотном футере, брак просел.',
            speech: 'Рулон лёг как по уставу — даже не скрипнул. Я снял чужую бронь и поставил тебе лучшую бригаду. За такое и кофе покрепче не жалко.',
            fx: { quality: 9, loyalty: 4, dna: { craft: 7 } },
            setFlag: 'factory_ally',
            reveal: 'Держит в углу цеха старый рулон плотного японского футера — бережёт его не для денег, а «для вещи, за которую не стыдно».'
          };
        }
        return {
          tone: 'mixed',
          promiseResult: 'broken',
          trustDelta: -1,
          tensionDelta: 1,
          newsTag: 'ЦЕХ',
          summary: 'Buzzer не стал ругаться, но отдал часть ткани другому бренду — швы держат планку без бонуса.',
          speech: 'Ты тянул, я ждал сколько мог. На этот раз без сюрпризов, но в следующий — аванс на стол.',
          fx: { quality: 2, cash: -35000 }
        };
      }
    },
    buzzer_quiet_fix: {
      ready: (s, t) => (__act(s, 'audit') > t.snap.audits) || (s.quality >= t.snap.quality + 6) || (s.dropsCount > t.snap.dropsCount),
      resolve: (s, t, chars) => {
        const improved = (__act(s, 'audit') > t.snap.audits) || (s.quality >= t.snap.quality + 4);
        if (improved && !chars.factory_boss?.severed) {
          return {
            tone: 'good',
            promiseResult: 'kept',
            trustDelta: 2,
            respectDelta: 2,
            frictionDelta: -2,
            tensionDelta: -2,
            newsTag: 'ЦЕХ',
            summary: 'Buzzer оценил, что ты не выносил грязь из цеха, а молча докрутил контроль.',
            speech: 'Без крика в чатах и без поиска крайних — вот это по-мужски, сынок. Я такое запоминаю. Следующий тираж пущу без очереди.',
            fx: { quality: 7, loyalty: 3, dna: { craft: 6, underground: 3 } },
            setFlag: 'factory_ally',
            reveal: 'Когда-то шил для первого московского стритвир-лейбла, который закрылся из-за жадности партнёров.'
          };
        }
        return {
          tone: 'bad',
          trustDelta: -1,
          tensionDelta: 2,
          newsTag: 'ЦЕХ',
          summary: 'Замять вопрос не вышло: всплыл мелкий брак, Buzzer молча списал вину на ваши правки.',
          speech: 'Если молчишь про проблему, она не исчезает. Пришлось перебраковать край партии.',
          fx: { quality: -5, loyalty: -2 }
        };
      }
    },
    buzzer_pressure_echo: {
      ready: (s, t) => (s.dropsCount > t.snap.dropsCount) || (__st(s).factorySwitches > t.snap.factorySwitches) || (s.cash <= t.snap.cash - 180000),
      resolve: (s, t) => {
        const hasPower = s.cash >= 950000 || s.hype >= 60;
        if (hasPower) {
          return {
            tone: 'good',
            trustDelta: 1,
            respectDelta: 2,
            tensionDelta: 1,
            newsTag: 'ЦЕХ',
            summary: 'Жёсткий тон сработал задним числом: Buzzer решил не терять сильный заказ и подтянул сроки.',
            speech: 'Ну и характер у тебя — тогда я огрызнулся, каюсь, но цифры у тебя железные. Перекроил смену под твой дроп. Приезжай, налью дёгтя.',
            fx: { quality: 6, hype: 3, dna: { craft: 5 } },
            setFlag: 'factory_ally'
          };
        }
        return {
          tone: 'bad',
          trustDelta: -2,
          tensionDelta: 2,
          newsTag: 'ЦЕХ',
          summary: 'Давление без запаса прочности обернулось холодным ответом: Buzzer сдвинул твой заказ в конец очереди.',
          speech: 'Пугать меня без козырей не стоит. Сначала доведу тех, кто платит без нервов.',
          fx: { quality: -6, burnout: 6 },
          setFlag: 'factory_sabotage',
          reveal: 'После прошлых обманов сразу дублирует лекала в личную тетрадь, чтобы никогда не остаться без страховки.',
          revealEvenSevered: true
        };
      }
    },
    slackjaw_honesty_leak: {
      ready: (s, t) => (s.dropsCount > t.snap.dropsCount) || (s.botAttackTicks > 0) || (s.hype >= t.snap.hype + 8),
      resolve: (s) => ({
        tone: 'bad',
        trustDelta: -2,
        respectDelta: -1,
        leverageDelta: 2,
        frictionDelta: 3,
        tensionDelta: 2,
        betrayed: true,
        exposed: true,
        newsTag: 'СЛИВ',
        summary: 'Откровенность с Slackjaw вышла боком: часть твоих реальных планов ушла в закрытые перекупские чаты.',
        speech: 'Не обижайся, родной — ты сам всё на стол выложил, а я просто не люблю, когда деньги валяются без дела. На вторичке твоя правда стоит дороже ткани.',
        fx: { hype: 4, loyalty: -6, dna: { media: 4, underground: -4 } },
        setFlag: 'leaked_chat',
        reveal: 'Хранит скриншоты всех переговоров за три года — в его мире это единственная реальная валюта.',
        revealEvenSevered: true
      })
    },
    slackjaw_bluff_deal: {
      ready: (s, t) => (s.dropsCount > t.snap.dropsCount) || (s.botAttackTicks > 0) || (s.deliveryQueue >= 15),
      resolve: (s, t, chars) => {
        if (s.hype >= 52 || s.cash >= 900000 || chars.reseller_broker?.trust >= 0) {
          return {
            tone: 'good',
            promiseResult: 'kept',
            trustDelta: 2,
            respectDelta: 2,
            frictionDelta: -1,
            tensionDelta: -1,
            newsTag: 'ВТОРИЧКА',
            summary: 'Slackjaw поверил в твой блеф и тихо слил расписание чужих ботоводов.',
            speech: 'А ты крепкий орех — не мигнул, пока я давил. Мне надоели трусливые продавцы воздуха, так что держи наводку: боты пойдут на открытие.',
            fx: { loyalty: 5, hype: 4, dna: { underground: 4 } },
            setFlag: 'broker_informant',
            reveal: 'Устал от пустых спекулянтов: уважает тех, кто не ломается под давлением и держит живой диалог.'
          };
        }
        return {
          tone: 'mixed',
          trustDelta: -1,
          tensionDelta: 1,
          newsTag: 'ВТОРИЧКА',
          summary: 'Slackjaw раскусил паузу, но пока не стал вредить — просто поднял планку на вторичке.',
          speech: 'Красиво отмолчался. Посмотрим, что реально останется на складе после следующего дропа.',
          fx: { hype: 3, loyalty: -3 }
        };
      }
    },
    slackjaw_quiet_channel: {
      ready: (s, t) => (s.cash <= 560000) || ((__drops(s).unsoldDrops || 0) >= 1) || (s.dropsCount > t.snap.dropsCount),
      resolve: (s) => {
        if (s.cash <= 650000 || (__drops(s).unsoldDrops || 0) >= 1) {
          return {
            tone: 'mixed',
            trustDelta: 1,
            leverageDelta: 2,
            tensionDelta: 0,
            newsTag: 'ОПТ',
            summary: 'Тихий канал с Slackjaw сработал: часть остатков ушла в серый опт без публичного демпинга.',
            speech: 'Хвосты ушли тихо, витрина чистая. Но запомни: я тебе выручку принёс, теперь мы не совсем чужие — ещё сочтёмся.',
            fx: { cash: 135000, loyalty: -3, dna: { media: 3, underground: -3 } },
            reveal: 'Тайно коллекционирует ранние вещи маленьких марок, которые сам когда-то пытался скупать.'
          };
        }
        return {
          tone: 'good',
          trustDelta: 1,
          tensionDelta: -1,
          newsTag: 'ВТОРИЧКА',
          summary: 'Slackjaw увидел, что тебе не горит сливать остатки, и не полез демпинговать.',
          speech: 'Крепко стоишь. Значит, можно говорить по-взрослому на следующем цикле.',
          fx: { hype: 5, loyalty: 3 }
        };
      }
    },
    billie_pitch_watch: {
      ready: (s, t) => (s.dropsCount > t.snap.dropsCount) || (__props(s).corpAccepted > 0) || (s.quality <= t.snap.quality - 6),
      resolve: (s, t) => {
        const soldOut = __hasFlag(s, 'took_bank_b2b') || __hasFlag(s, 'retail_sellout') || s.quality < 62;
        if (soldOut && t.meta.honestPitch) {
          return {
            tone: 'bad',
            trustDelta: -2,
            respectDelta: -2,
            frictionDelta: 3,
            tensionDelta: 2,
            newsTag: 'ПРЕССА',
            summary: 'Billie сверила твои громкие слова с реальными сделками и выпустила колючую заметку.',
            speech: 'Вот за это я и ушла из глянца: громкие лозунги про свободу, а через поворот — удобный чек. Я написала ровно то, что увидела.',
            fx: { hype: 7, loyalty: -7, dna: { media: 5, underground: -5 } },
            setFlag: 'critical_article',
            reveal: 'Её раздражает лицемерная риторика: если бренд врёт про «андеграунд», она разбирает это по фактам.',
            revealEvenSevered: true
          };
        }
        if (s.quality >= 72 && !soldOut) {
          return {
            tone: 'good',
            promiseResult: 'kept',
            trustDelta: 2,
            tensionDelta: -1,
            newsTag: 'ПРЕССА',
            summary: 'Billie дождалась реального дропа и только потом поставила честную колонку о студии.',
            speech: 'Хорошо, что не стала писать авансом. Вещь сама сказала больше, чем любой пресс-релиз.',
            fx: { hype: 10, loyalty: 5, dna: { media: 6, underground: 4 } },
            setFlag: 'editor_ally',
            reveal: 'Ищет честную историю сезона, которую можно напечатать без поправки на спонсоров.'
          };
        }
        return {
          tone: 'mixed',
          trustDelta: 0,
          tensionDelta: 1,
          newsTag: 'ПРЕССА',
          summary: 'Billie выпустила короткую сдержанную заметку — без восторга, но и без разгрома.',
          speech: 'Пока рано делать манифест. Понаблюдаю за следующим тиражом.',
          fx: { hype: 4 }
        };
      }
    },
    billie_silence_intrigue: {
      ready: (s, t) => (s.dropsCount > t.snap.dropsCount) || (s.hype >= t.snap.hype + 6),
      resolve: (s) => {
        if (s.quality >= 70 || s.hype >= 58) {
          return {
            tone: 'good',
            trustDelta: 2,
            tensionDelta: -1,
            newsTag: 'ПРЕССА',
            summary: 'Недосказанность сработала лучше интервью: Billie сама раскопала историю дропа и зауважала тишину.',
            speech: 'Редкий случай, когда основатель не бежит продавать себя в каждом сообщении. Пишу лонгрид.',
            fx: { hype: 11, loyalty: 4, dna: { underground: 6, media: 5 } },
            setFlag: 'editor_ally',
            reveal: 'Бросила глянцевый холдинг после того, как главред снял интервью с молодым дизайнером ради рекламодателя.'
          };
        }
        return {
          tone: 'mixed',
          trustDelta: 0,
          tensionDelta: 0,
          newsTag: 'ПРЕССА',
          summary: 'Молчание осталось без всплеска: Billie просто поставила марку в лист ожидания.',
          speech: 'Нет повода — нет текста. Когда появится вещь с характером, вернёмся.',
          fx: { dna: { underground: 3 } }
        };
      }
    },
    piero_protected_arc: {
      ready: (s, t) => (s.burnout <= t.snap.burnout - 8) || (s.dropsCount > t.snap.dropsCount) || (__act(s, 'rest') > t.snap.rests),
      resolve: (s, t, chars) => {
        if (!chars.lead_designer?.severed && (s.burnout < 65 || __act(s, 'rest') > t.snap.rests)) {
          return {
            tone: 'good',
            promiseResult: 'kept',
            trustDelta: 2,
            tensionDelta: -2,
            newsTag: 'СТУДИЯ',
            summary: 'Щадящая полуправда сработала: Piero выдохнул и принёс сильный новый силуэт.',
            speech: 'Я потом понял, что ты прикрыл меня от лишнего шума. Вот набросок — давай зашьём в следующую серию.',
            fx: { quality: 8, burnout: -8, dna: { craft: 6, avantgarde: 5 } },
            setFlag: 'designer_loyal',
            reveal: 'Для него эта марка — первый шанс подписать собственное имя под честным силуэтом.'
          };
        }
        return {
          tone: 'mixed',
          trustDelta: -1,
          tensionDelta: 1,
          newsTag: 'СТУДИЯ',
          summary: 'Piero догадался, что ты смягчил углы. Не скандалил, но стал говорить короче.',
          speech: 'Не береги меня как новичка. Если всё горит, лучше не заворачивай это в вату.',
          fx: { burnout: 4, quality: -2 }
        };
      }
    },
    piero_raw_truth_crack: {
      ready: (s, t) => (s.burnout >= 66) || (s.dropsCount > t.snap.dropsCount) || (s.designers > t.snap.designers),
      resolve: (s) => {
        if (s.burnout >= 64) {
          return {
            tone: 'bad',
            trustDelta: -2,
            respectDelta: -1,
            frictionDelta: 3,
            tensionDelta: 2,
            newsTag: 'СТУДИЯ',
            summary: 'Жёсткая правда на фоне усталости дала трещину: Piero начал держать лучшие эскизы в личном столе.',
            speech: 'Я всё слышал в прошлый раз. Хорошо — буду шить ровно по ТЗ, как нанятый станок. А своё оставлю для себя.',
            fx: { quality: -6, burnout: 8, dna: { avantgarde: -4 } },
            setFlag: 'patterns_stolen',
            reveal: 'Когда чувствует, что его используют как «руки без права голоса», замыкается и уводит идеи в стол.',
            revealEvenSevered: true
          };
        }
        return {
          tone: 'good',
          trustDelta: 1,
          tensionDelta: 0,
          newsTag: 'СТУДИЯ',
          summary: 'С холодной головой Piero принял резкую честность и сам вычистил слабые узлы.',
          speech: 'Больно было, но по делу. В этот раз вышло чище.',
          fx: { quality: 6, dna: { craft: 5 } }
        };
      }
    },
    pendleton_cash_test: {
      ready: (s, t) => (s.cash <= t.snap.cash - 220000) || (s.cash >= t.snap.cash + 220000) || (s.dropsCount > t.snap.dropsCount),
      resolve: (s, t) => {
        const strong = s.cash >= t.snap.cash + 120000 || s.cash >= 1350000;
        if (t.meta.bluffed && strong) {
          return {
            tone: 'good',
            trustDelta: 2,
            tensionDelta: -1,
            newsTag: 'КАПИТАЛ',
            summary: 'Спокойный блеф с Pendleton сработал: цифры подтвердили силу, и он убрал жёсткие оговорки.',
            speech: 'Ты не стал плакаться о расходах и закрыл цикл в плюс. Если захочешь масштаб — говорим на равных.',
            fx: { cash: 110000, hype: 3, dna: { media: 4 } },
            reveal: 'Признаёт силу тех, кто умеет считать маржу и не блефует без цифр на руках.'
          };
        }
        if (t.meta.honestDesperation || s.cash < 520000) {
          const leaked = Boolean(t.meta.honestDesperation);
          return {
            tone: 'bad',
            trustDelta: -1,
            leverageDelta: 3,
            frictionDelta: 2,
            tensionDelta: 2,
            exposed: true,
            newsTag: 'КАПИТАЛ',
            summary: leaked
              ? 'Pendleton пустил твоё признание о слабой кассе по рынку: партнёры по B2B начали давить на цену.'
              : 'Pendleton запомнил твою уязвимость: через партнёров пролезли более жёсткие условия и лишние расходы.',
            speech: leaked
              ? 'Искренность украшает человека, но не баланс. Я поделился с коллегами оценкой вашего запаса — теперь все понимают, сколько вы готовы уступить.'
              : 'Искренность украшает человека, но не баланс. Я предупреждал — слабину всегда оценивают в процентах.',
            fx: { cash: -65000, hype: 2 },
            setFlag: leaked ? 'metrics_leaked' : 'shark_trap',
            reveal: 'Любит «маленькие оговорки» в контрактах — через месяц они превращаются в поводок.',
            revealEvenSevered: true
          };
        }
        return {
          tone: 'mixed',
          trustDelta: 0,
          tensionDelta: 0,
          newsTag: 'КАПИТАЛ',
          summary: 'Pendleton изучил движение бюджета и оставил дверь приоткрытой — без скидок, но и без ловушки.',
          speech: 'Неплохой темп. Вернёмся, когда станет ясно, растёте вы или просто крутите кэш.',
          fx: { dna: { media: 2 } }
        };
      }
    },
    samuel_chat_watch: {
      ready: (s, t) => (s.deliveryQueue >= 26) || (s.dropsCount > t.snap.dropsCount) || (s.loyalty <= t.snap.loyalty - 8),
      resolve: (s, t) => {
        const failed = s.deliveryQueue >= 30 || s.quality < 62;
        if (failed) {
          return {
            tone: 'bad',
            promiseResult: t.meta.promised ? 'broken' : undefined,
            trustDelta: -2,
            respectDelta: -1,
            frictionDelta: 3,
            tensionDelta: 2,
            newsTag: 'КОМЬЮНИТИ',
            summary: 'Samuel не стал сглаживать углы в чате: люди сами увидели затор и брак.',
            speech: 'Я прикрывал тебя, сколько мог, но когда посылки висят и в чате тишина — я не буду врать своим. Пришлось написать как есть.',
            fx: { loyalty: -8, hype: -2, dna: { underground: -4 } },
            setFlag: 'community_boycott',
            reveal: 'Если бренд молчит и тянет с ответами, Samuel сам пишет честный разбор — и ему верят.',
            revealEvenSevered: true
          };
        }
        return {
          tone: 'good',
          promiseResult: 'kept',
          trustDelta: 2,
          tensionDelta: -1,
          newsTag: 'КОМЬЮНИТИ',
          summary: 'После спокойного запуска дропа Samuel сам выкатил тёплый разбор в фан-чате.',
          speech: 'Не пришлось даже уговаривать людей — вещь приехала вовремя, остальное чат сделал сам.',
          fx: { loyalty: 8, hype: 6, dna: { underground: 6 } },
          setFlag: 'community_ambassador',
          reveal: 'Готов бесплатно тушить любой пожар в чате, пока видит, что основатель не прячется от людей.'
        };
      }
    },
    daud_night_favor: {
      ready: (s, t) => (s.deliveryQueue === 0 && t.snap.deliveryQueue > 0) || (s.deliveryQueue >= 28) || (s.mopeds > t.snap.mopeds) || (__st(s).logisticsSwitches > t.snap.logisticsSwitches),
      resolve: (s, t) => {
        const switchedAway = __st(s).logisticsSwitches > t.snap.logisticsSwitches && s.logisticsId === 'cdek';
        if (switchedAway && t.meta.leftHanging) {
          return {
            tone: 'bad',
            promiseResult: 'broken',
            trustDelta: -2,
            tensionDelta: 2,
            newsTag: 'ДОСТАВКА',
            summary: 'Daud молча свернул ночную страховку после того, как ты увёл заказы в чужую службу.',
            speech: 'Я держал ребят наготове. В следующий завал не звони.',
            fx: { loyalty: -5, clearQueue: 0 },
            setFlag: 'courier_strike',
            reveal: 'На дух не переносит, когда за чужие просчёты штрафуют линию доставки.',
            revealEvenSevered: true
          };
        }
        if (s.mopeds > t.snap.mopeds || (s.deliveryQueue === 0 && !t.meta.leftHanging)) {
          return {
            tone: 'good',
            promiseResult: 'kept',
            trustDelta: 2,
            tensionDelta: -1,
            newsTag: 'ДОСТАВКА',
            summary: 'Daud запомнил, что ты не скинул косяки на курьеров, и собрал ночную смену под тебя.',
            speech: 'Своих не бросаешь — значит, возим без лишних слов.',
            fx: { clearQueue: 12, loyalty: 5, dna: { underground: 4 } },
            setFlag: 'courier_alliance',
            reveal: 'В прошлом автомеханик. Перебрал половину мопедов в городе своими руками.'
          };
        }
        return {
          tone: 'mixed',
          trustDelta: 0,
          tensionDelta: 1,
          newsTag: 'ДОСТАВКА',
          summary: 'Очередь выросла, Daud отработал смену скрипя зубами — доверие пока на тонкой грани.',
          speech: 'Вывезли, но ещё один такой завал без подкрепления — ребята устанут.',
          fx: { clearQueue: 6, burnout: 4 }
        };
      }
    },
    havelock_misdirection: {
      ready: (s, t) => (s.dropsCount > t.snap.dropsCount) || (s.hype >= t.snap.hype + 10),
      resolve: (s) => ({
        tone: 'good',
        trustDelta: 0,
        tensionDelta: 1,
        newsTag: 'СЦЕНА',
        summary: 'Ложный след сработал: Havelock скопировал не тот силуэт и промахнулся мимо спроса.',
        speech: 'Ладно, поймал. Выкинул бюджет на пустышку — в этот раз ты оказался хитрее.',
        fx: { hype: 9, loyalty: 4, dna: { avantgarde: 5, underground: 4 } },
        setFlag: 'rival_outplayed',
        reveal: 'Его марка держится на чужих деньгах: один неудачный дроп — и партнёры закроют его кран.'
      })
    },
    havelock_honest_leak: {
      ready: (s, t) => (s.dropsCount > t.snap.dropsCount) || (s.hype >= t.snap.hype + 6),
      resolve: (s) => ({
        tone: 'bad',
        trustDelta: -2,
        respectDelta: -1,
        leverageDelta: 1,
        frictionDelta: 3,
        tensionDelta: 2,
        betrayed: true,
        exposed: true,
        newsTag: 'КЛОН',
        summary: 'Честный разговор обернулся ударом в спину: Havelock успел выкатить дешёвый аналог раньше тебя.',
        speech: 'Не смотри на меня так. У меня инвесторы на горле сидят, а совесть счета не оплачивает. Спасибо за идею, старый друг.',
        fx: { hype: -6, loyalty: -5, dna: { underground: -3 } },
        setFlag: 'trademark_dispute',
        reveal: 'Завидует тому, что о тебе говорят всерьёз, а о нём — только как о «дешёвом аналоге».',
        revealEvenSevered: true
      })
    },
    sokolov_sample_check: {
      ready: (s, t) => (s.dropsCount > t.snap.dropsCount) || (__act(s, 'audit') > t.snap.audits) || (s.factoryId !== t.snap.factoryId),
      resolve: (s, t) => {
        const checked = (__act(s, 'audit') > t.snap.audits) || t.meta.strictControl;
        if (checked) {
          return {
            tone: 'good',
            promiseResult: 'kept',
            trustDelta: 2,
            tensionDelta: -1,
            newsTag: 'ЮГ',
            summary: 'Жёсткая проверка без наивного доверия сработала: Sokolov оставила топ-фурнитуру и открыла прямой цех.',
            speech: 'Теперь вижу, что ты читаешь швы, а не только смету. Даю контакт напрямую, без наценки.',
            fx: { quality: 8, cash: -25000, dna: { craft: 6, avantgarde: 4 } },
            setFlag: 'shenzhen_direct',
            reveal: 'Когда видит серьёзного заказчика, открывает прямой канал к цехам без посредников.'
          };
        }
        return {
          tone: 'bad',
          trustDelta: -2,
          respectDelta: -1,
          leverageDelta: 2,
          frictionDelta: 2,
          tensionDelta: 2,
          betrayed: true,
          exposed: true,
          newsTag: 'ЮГ',
          summary: 'Доверие на слово стоило партии: в середину тиража Sokolov подмешала более дешёвую фурнитуру.',
          speech: 'Ты сам сказал — без контроля. В Шэньчжэне никто не отказывается от лишней маржи, если заказчик не смотрит в коробку.',
          fx: { quality: -7, loyalty: -4 },
          setFlag: 'customs_hold',
          reveal: 'Без жёсткого контроля всегда подмешивает более дешёвую фурнитуру в середину партии.',
          revealEvenSevered: true
        };
      }
    },
    delilah_unannounced_visit: {
      ready: (s, t) => (s.dropsCount > t.snap.dropsCount) || (s.quality >= 78) || (__props(s).corpAccepted > 0),
      resolve: (s, t) => {
        const soldOut = __hasFlag(s, 'took_bank_b2b') || __hasFlag(s, 'retail_sellout');
        const wasHumble = Boolean(t.meta && t.meta.humble);
        if (soldOut || s.quality < (wasHumble ? 64 : 68)) {
          return {
            tone: 'bad',
            trustDelta: -2,
            tensionDelta: 2,
            newsTag: 'АРТ',
            summary: 'Delilah тихо посмотрела на последние шаги бренда и закрыла тему без громкого скандала.',
            speech: wasHumble
              ? 'Я ценила твою честность о поиске формы, но на деле бренд выбрал компромисс. Пока мимо.'
              : 'Мне важна не презентация, а то, чем ты реально кормишь студию. Пока мимо.',
            fx: { hype: -3, loyalty: -3 },
            setFlag: 'gallery_snub',
            reveal: 'Помнит каждое несовпадение слов и сделок: одна фальшь — и двери закрываются надолго.',
            revealEvenSevered: true
          };
        }
        return {
          tone: 'good',
          promiseResult: 'kept',
          trustDelta: 2,
          respectDelta: wasHumble ? 1 : 2,
          tensionDelta: -1,
          newsTag: 'АРТ',
          summary: 'Без лишних обещаний Delilah сама прислала приглашение после того, как увидела живой тираж.',
          speech: wasHumble
            ? 'Ты не боялся признать, что ещё ищешь форму — и вещь это подтвердила. Поставлю её в закрытый зал на просмотр.'
            : 'Ты не пытался продать мне позу. Поставлю одну вещь в закрытый зал на просмотр.',
          fx: { hype: 9, quality: 5, dna: { avantgarde: 8, craft: 5 } },
          setFlag: 'gallery_patron',
          reveal: 'Если вещь действительно цепляет, способна поставить её рядом с лучшими современными художниками.'
        };
      }
    }
  },

  // ── МНОГОШАГОВЫЕ СЕМАНТИЧЕСКИЕ БЕСЕДЫ ("ВСТРЕЧИ") ─────────────────────
  // Без календаря и без рандома: каждый диалог открывается по реальному состоянию студии,
  // ответы не помечаются как правильные/неправильные, честность не всегда лучший ход,
  // а последствия часто приходят позже через отложенные нити (threadResolvers).
  dialogues: [
    {
      id: 'dlg_factory_boss',
      charId: 'factory_boss',
      npc: 'Buzzer',
      role: 'Технолог цеха',
      location: 'Курилка у раскройного стола',
      deferReveal: true,
      priority: 74,
      condition: (s) => s.dropsCount >= 1 || s.crafting || (__st(s).factorySwitches || 0) >= 1 || __act(s, 'audit') >= 1 || s.quality < 78,
      inviteText: '«{nickname}, я Buzzer, технолог в цеху. Посмотрел на твой заказ — есть разговор по швам и ткани. Заскочи, пока смена не разошлась, кофе налью чёрного».',
      refuse: {
        speech: '«Ну, беги, командир. Только помни: у кого нет времени на тыл, того потом фронт и кормит сухарями».',
        summary: 'Ты отложил встречу. Buzzer остался недоволен и не стал беречь приоритет.',
        trustDelta: -1,
        tensionDelta: 1,
        fx: { quality: -2 }
      },
      initMeter: (s) => ({
        trust: (s.quality >= 74 ? 1 : 0) + (__act(s, 'audit') >= 1 ? 1 : 0) - ((__st(s).factorySwitches || 0) >= 1 ? 1 : 0),
        respect: (s.quality >= 76 ? 1 : 0) + (__act(s, 'audit') >= 1 ? 1 : 0),
        tension: s.burnout >= 60 ? 2 : 1,
        leverage: s.cash >= 1300000 ? 1 : 0,
        calm: 0
      }),
      turns: {
        start: {
          npcText: (s) => `Заходи, раз дошёл. Я Buzzer, двадцать лет за этим столом — руки помнят каждую строчку. Кофе чёрный, как совесть у поставщика, сахара не держу. ${s.quality < 70 ? 'Посмотрел твою партию — строчка гуляет, ты и сам видишь.' : 'У меня сейчас три марки в очереди, все орут, что горит.'} || Говори прямо: что ты реально тянешь в этом сезоне, а где надеешься на удачу?`,
          choices: [
            {
              label: 'Сказать без прикрас: назвать слабые места как есть',
              delta: { trust: 2, respect: 1, tension: -1 },
              tag: 'plain_talk',
              next: 't2_roll'
            },
            {
              label: 'Ответить спокойно и с цифрами: «Разберёмся, покажи ткань»',
              delta: { trust: 0, respect: 2, calm: 1, leverage: 1 },
              tag: 'composed',
              next: 't2_roll'
            },
            {
              label: 'Пойти в лоб: «Мне нужны сроки, а не твои лекции»',
              delta: { trust: -2, tension: 2, leverage: 1 },
              tag: 'pressure',
              next: 't2_pressure'
            }
          ]
        },
        t2_roll: {
          npcText: (s, dlg) => `${(dlg.meter?.trust || 0) >= 2 ? 'Вот за это люблю — не виляешь, как новобранец под дождём. Пей, не остыло.' : 'Ладно, хотя бы не пищишь. Посмотрю, что у тебя за душой.'} || В углу лежит остаток плотного футера — соседи уже деньги машут перед носом. Если придержу его под твой бой, как мы договариваемся?`,
          choices: [
            {
              label: 'Дать слово: следующий дроп шьём у тебя, риск делим',
              delta: { trust: 1, respect: 1, calm: 1 },
              tag: 'share_risk',
              next: '__resolve__'
            },
            {
              label: 'Не раздавать обещаний: «Проверь меня по делу, сам подтяну контроль»',
              delta: { trust: 0, respect: 1, calm: 1 },
              tag: 'quiet_fix',
              next: '__resolve__'
            }
          ]
        },
        t2_pressure: {
          npcText: () => 'Ого! Голос прорезался. Я, сынок, и не таких генералов пережил — у всех погоны блестят, пока порохом не пахнет. || Если за тобой реальная сила — клади условия на стол. А если только громкий рот, не дёргай мне смену.',
          choices: [
            {
              label: 'Не отступать: жёстко зафиксировать дедлайн',
              delta: { tension: 2, leverage: 1 },
              tag: 'hard_line',
              next: '__resolve__'
            },
            {
              label: 'Усмехнуться и сбавить тон: «Перегнул, старик. Давай по делу»',
              delta: { trust: 2, respect: 1, tension: -2, calm: 1 },
              tag: 'quiet_fix',
              next: '__resolve__'
            }
          ]
        }
      },
      resolve: (s, dlg) => {
        const tags = dlg.tags || [];
        const m = dlg.meter || {};
        const hasBackbone = (s.cash >= 1000000 || s.hype >= 60 || (m.respect || 0) >= 2);
        if (tags.includes('hard_line')) {
          return {
            tone: hasBackbone ? 'mixed' : 'bad',
            trustDelta: hasBackbone ? -1 : -2,
            respectDelta: hasBackbone ? 1 : -2,
            tensionDelta: hasBackbone ? 1 : 2,
            speech: hasBackbone
              ? 'Хм. Ладно, характер у тебя есть — хоть и дурной. Не буду обещать вслух: посмотрю, как выдержишь следующий запуск.'
              : 'Ну и гонор у тебя без тыла. Пойдём вразрез — я погляжу, долго ли протянешь на одном крике.',
            summary: hasBackbone ? 'Жёсткий разговор оставил уважение, но доверие просело.' : 'Давление без запаса прочности испортило отношения с цехом.',
            choices: [
              {
                label: 'Не звонить лишний раз — пусть всё решит следующий дроп',
                deferredNote: 'Итог проявится, когда сменится работа в цеху.',
                enqueueThread: {
                  id: 'thr_buzzer_pressure',
                  title: 'Срок на грани с Buzzer',
                  kind: 'leverage',
                  resolverId: 'buzzer_pressure_echo',
                  minBeatsAfter: 3,
                  summary: 'Жёсткий тон либо продавит приоритет, либо закроет очередь.'
                }
              }
            ]
          };
        }
        if (tags.includes('quiet_fix')) {
          return {
            tone: (m.trust || 0) >= 2 ? 'good' : 'mixed',
            trustDelta: (m.trust || 0) >= 2 ? 1 : 0,
            respectDelta: 1,
            tensionDelta: -1,
            speech: 'Толково. Без песен и клятв — я старый солдат, мне слова как бумага под дождём. Сделаешь тихо и чисто, я первый это увижу.',
            summary: 'Вы договорились без лишних обещаний: Buzzer ждёт результата по делу.',
            choices: [
              {
                label: 'Молча подтянуть контроль качества',
                deferredNote: 'Buzzer посмотрит на реальную работу, а не на слова.',
                enqueueThread: {
                  id: 'thr_buzzer_quiet',
                  title: 'Тихая проверка Buzzer',
                  kind: 'quiet_deal',
                  resolverId: 'buzzer_quiet_fix',
                  minBeatsAfter: 2,
                  summary: 'Если поднимешь качество или проведёшь аудит — он это заметит.'
                }
              }
            ]
          };
        }
        return {
          tone: (m.trust || 0) >= 2 ? 'good' : 'mixed',
          trustDelta: (m.trust || 0) >= 2 ? 2 : 1,
          respectDelta: 1,
          tensionDelta: 0,
          speech: 'Ладно, бестолковый ты, но вроде не гнилой. Рулон пока придержу за углом — только не вздумай тайком сбежать на юг, у меня нос чуткий.',
          summary: 'Buzzer придержал футер до следующего дропа.',
          choices: [
            {
              label: 'Зафиксировать слово до следующего дропа',
              deferredNote: 'Результат сделки проявится позже.',
              enqueueThread: {
                id: 'thr_buzzer_roll',
                title: 'Рулон у Buzzer под вопросом',
                kind: 'promise',
                resolverId: 'buzzer_roll_promise',
                minBeatsAfter: 3,
                meta: { branch: 'share_risk' },
                summary: 'Buzzer ждёт следующего запуска дропа и следит, не уйдёшь ли ты в Китай.'
              }
            },
            {
              label: 'Оставить задаток сразу (45k ₽)',
              fx: { cash: -45000, dna: { craft: 4 } },
              deferredNote: 'Задаток закреплён за рулоном.',
              enqueueThread: {
                id: 'thr_buzzer_roll_adv',
                title: 'Аванс у Buzzer',
                kind: 'promise',
                resolverId: 'buzzer_roll_promise',
                minBeatsAfter: 2,
                meta: { branch: 'share_risk' },
                summary: 'Задаток закрепляет бронь, но исход ещё впереди.'
              }
            }
          ]
        };
      }
    },

    {
      id: 'dlg_reseller_broker',
      charId: 'reseller_broker',
      npc: 'Slackjaw',
      role: 'Серый байер · Вторичка',
      location: 'Пустая кофейня у метро',
      deferReveal: true,
      priority: 73,
      condition: (s) => s.dropsCount >= 1 || s.hype >= 44 || s.botAttackTicks > 0 || (__drops(s).unsoldDrops || 0) >= 1,
      cause: (s) => s.botAttackTicks > 0 ? 'Боты уже крутятся рядом с дропом' : 'На вторичке начали мелькать твои вещи',
      inviteText: '«{nickname}, это Slackjaw — я работаю по вторичке и ресейлу. Увидел твою вещь в закрытом чате, есть пара цифр по спросу. Давай пересечёмся лично».',
      refuse: {
        speech: '«Ну и ладно. Я не обижаюсь — просто запишу на полях, что с тобой лучше говорить через цифры».',
        summary: 'Ты отложил встречу. Slackjaw остался настороже.',
        trustDelta: -1,
        tensionDelta: 1,
        fx: { hype: 1 }
      },
      initMeter: (s) => ({
        trust: 0,
        tension: s.botAttackTicks > 0 ? 2 : 1,
        leverage: s.loyalty >= 65 ? 1 : 0,
        bluff: 0
      }),
      turns: {
        start: {
          npcText: () => 'Если забыл — я Slackjaw, я держу вторичку и знаю, кто завтра приведёт ботов на твой дроп. Никакой морали: я не твой враг и не твой фанат, просто вижу, где греется кэш. || Колись по-свойски: сколько реально штук готовишь и дёргаешься ли из-за ботов?',
          choices: [
            {
              label: 'Ответить прямо и назвать реальные цифры',
              delta: { trust: 0, tension: 0 },
              tag: 'raw_honesty',
              next: 't2_open'
            },
            {
              label: 'Отшутиться и назвать завышенный объём, держа дистанцию',
              delta: { bluff: 1, leverage: 1 },
              tag: 'cool_bluff',
              next: 't2_open'
            },
            {
              label: 'Ничего не подтверждать — спросить, что ему нужно взамен',
              delta: { trust: 1, bluff: 1 },
              tag: 'quiet_ask',
              next: 't2_open'
            }
          ]
        },
        t2_open: {
          npcText: (s, dlg) => `${(dlg.tags || []).includes('raw_honesty') ? 'Ха, честно выложил. Сразу видно — не из тех, кто носит скрины в кармане. Я, к слову, ношу.' : (dlg.tags || []).includes('cool_bluff') ? 'Цифру загнул красиво, почти поверил. Ладно, люблю тех, кто не мигает.' : 'Правильный вопрос. У кого спрашивают цену раньше товара — с тем можно иметь дело.'} || Расклад простой: либо расходимся и смотрим, кто моргнёт первым, либо держим тихий канал — под остатки или чужие рейды.`,
          choices: [
            {
              label: 'Оставить тихий канал на будущее, без обещаний',
              delta: { trust: 1 },
              tag: 'leave_door',
              next: '__resolve__'
            },
            {
              label: 'Спокойно закрыть тему и не делиться деталями',
              delta: { leverage: 1 },
              tag: 'close_clean',
              next: '__resolve__'
            }
          ]
        }
      },
      resolve: (s, dlg) => {
        const tags = dlg.tags || [];
        const m = dlg.meter || {};
        if (tags.includes('raw_honesty') && tags.includes('close_clean')) {
          return {
            tone: 'mixed',
            quiet: true,
            trustDelta: -1,
            respectDelta: 0,
            leverageDelta: 2,
            tensionDelta: 1,
            speech: 'Сначала выложил реальные цифры, а потом закрыл дверь. Смешно — но я понял, с кем имею дело.',
            summary: 'Slackjaw запомнил сказанное, даже несмотря на закрытый финал разговора.',
            choices: [
              {
                label: 'Разойтись на этой ноте',
                deferredNote: 'Откровенные цифры ещё могут всплыть в чужих чатах.',
                enqueueThread: {
                  id: 'thr_slackjaw_leak',
                  title: 'Слишком откровенный разговор с Slackjaw',
                  kind: 'grudge',
                  resolverId: 'slackjaw_honesty_leak',
                  minBeatsAfter: 2,
                  summary: 'То, что ты выложил напрямую, может всплыть в чужих чатах.'
                }
              }
            ]
          };
        }
        if (tags.includes('raw_honesty')) {
          return {
            tone: 'mixed',
            quiet: true,
            trustDelta: 0,
            respectDelta: -1,
            leverageDelta: 2,
            tensionDelta: 0,
            speech: 'Ладно, спасибо за прямоту — на вторичке такое раз в год встретишь. Не обижайся, если твоя цифра вдруг сама прогуляется по чатам.',
            summary: 'Slackjaw вежливо попрощался, но записал сказанное.',
            choices: [
              {
                label: 'Разойтись на этой ноте',
                deferredNote: 'Честность с Slackjaw ещё даст о себе знать на следующем дропе.',
                enqueueThread: {
                  id: 'thr_slackjaw_leak',
                  title: 'Слишком откровенный разговор с Slackjaw',
                  kind: 'grudge',
                  resolverId: 'slackjaw_honesty_leak',
                  minBeatsAfter: 2,
                  summary: 'То, что ты выложил напрямую, может всплыть в чужих чатах.'
                }
              }
            ]
          };
        }
        if (tags.includes('leave_door')) {
          return {
            tone: 'mixed',
            quiet: true,
            trustDelta: (m.trust || 0) >= 1 ? 1 : 0,
            respectDelta: 1,
            leverageDelta: 1,
            tensionDelta: 0,
            speech: 'Грамотно. Мой номер не свети, но если на складе зависнет хвост или полезут боты — набери. Поторгуемся.',
            summary: 'Вы оставили тихий канал без громких обязательств.',
            choices: [
              {
                label: 'Не форсировать события — пусть сработает по ситуации',
                deferredNote: 'Если прижмёт бюджет или остатки, Slackjaw напомнит о себе.',
                enqueueThread: {
                  id: 'thr_slackjaw_channel',
                  title: 'Тихий канал Slackjaw',
                  kind: 'quiet_deal',
                  resolverId: 'slackjaw_quiet_channel',
                  minBeatsAfter: 3,
                  summary: 'Сделка активируется, если появятся остатки или просадка кэша.'
                }
              }
            ]
          };
        }
        return {
          tone: 'mixed',
          quiet: true,
          trustDelta: (m.leverage || 0) >= 1 ? 1 : 0,
          respectDelta: 2,
          leverageDelta: 0,
          tensionDelta: 0,
          speech: 'Холодно, но по-взрослому. Уважуха — погляжу на твой следующий релиз со стороны.',
          summary: 'Slackjaw не понял, блефуешь ли ты, и решил не спешить.',
          choices: [
            {
              label: 'Закончить разговор с невозмутимым лицом',
              deferredNote: 'Как Slackjaw оценил твой блеф, станет ясно позже.',
              enqueueThread: {
                id: 'thr_slackjaw_bluff',
                title: 'Партия с Slackjaw',
                kind: 'leverage',
                resolverId: 'slackjaw_bluff_deal',
                minBeatsAfter: 2,
                summary: 'Если выдержишь темп — получишь наводку против ботов.'
              }
            }
          ]
        };
      }
    },

    {
      id: 'dlg_zine_editor',
      charId: 'zine_editor',
      npc: 'Billie',
      role: 'Редактор медиа · Независимая пресса',
      location: 'Закрытый двор типографии',
      deferReveal: true,
      priority: 72,
      condition: (s) => s.hype >= 42 || s.dropsCount >= 1 || __act(s, 'teaser') >= 1 || __dna(s, 'media') >= 54,
      cause: (s) => 'О бренде начали шептаться в редакции',
      inviteText: '«{nickname}, это Billie, редактор независимого медиа. О .solutions начали говорить в редакции — если найдёшь десять минут без пресс-релиза, выйди к типографии».',
      refuse: {
        speech: '«Отказываешься говорить — это тоже ответ. Так и запишу».',
        summary: 'Ты отказался. Billie отметила, что ты избегаешь разговора.',
        trustDelta: 0,
        tensionDelta: 1,
        fx: { dna: { underground: 2 } }
      },
      initMeter: (s) => ({
        trust: (__hasFlag(s, 'refused_bank') ? 1 : 0) - (__hasFlag(s, 'took_bank_b2b') ? 1 : 0),
        tension: 1
      }),
      turns: {
        start: {
          npcText: () => 'Чтобы без путаницы: я Billie, редактор независимого медиа. Я бросила глянец, потому что надоело снимать честные тексты ради спонсоров. || Мне плевать на ваши охваты. Скажи прямо: если завтра придёт удобный толстый контракт — прогнёшься или нет?',
          choices: [
            {
              label: 'Произнести красивую речь про независимость и чистый андеграунд',
              delta: { trust: 0, tension: 1 },
              tag: 'manifesto_pitch',
              next: 't2_end'
            },
            {
              label: 'Сказать сухо: «Мы просто шьём и смотрим, что выдержит рынок»',
              delta: { trust: 1, tension: -1 },
              tag: 'dry_fact',
              next: 't2_end'
            },
            {
              label: 'Уйти от ответа и оставить всё без комментариев',
              delta: { trust: 0, tension: 0 },
              tag: 'keep_silent',
              next: 't2_end'
            }
          ]
        },
        t2_end: {
          npcText: (s, dlg) => `${(dlg.tags || []).includes('manifesto_pitch') ? 'Звучит как обложка. Только обложки я сама пишу, и я знаю, как быстро красивые слова тухнут после первого чека.' : (dlg.tags || []).includes('dry_fact') ? 'Вот это уже ближе к правде. Без лозунгов проще проверять факты.' : 'Молчание — редкая роскошь. Либо тебе есть что скрывать, либо ты умнее половины рынка.'} || Текст я сегодня не поставлю: выйдет следующий дроп или сделка — тогда и решу.`,
          choices: [
            {
              label: 'Пожать плечами: «Смотри на вещи, а не на слова»',
              delta: { trust: 1 },
              tag: 'let_work_talk',
              next: '__resolve__'
            },
            {
              label: 'Попросить не торопиться и дать повод позже',
              delta: { trust: 0 },
              tag: 'wait_it_out',
              next: '__resolve__'
            }
          ]
        }
      },
      resolve: (s, dlg) => {
        const tags = dlg.tags || [];
        const m = dlg.meter || {};
        if (tags.includes('keep_silent')) {
          return {
            tone: 'mixed',
            trustDelta: (m.trust || 0) >= 1 ? 1 : 0,
            respectDelta: 1,
            tensionDelta: 0,
            speech: 'Редкое молчание. Ладно — так даже интереснее проверять, что выйдет дальше.',
            summary: 'Billie ушла ни с чем, но осталась наблюдать.',
            choices: [
              {
                label: 'Продолжить работу в тишине',
                deferredNote: 'Billie вернётся к теме после реального инфоповода.',
                enqueueThread: {
                  id: 'thr_billie_silence',
                  title: 'Тишина для Billie',
                  kind: 'quiet_deal',
                  resolverId: 'billie_silence_intrigue',
                  minBeatsAfter: 3,
                  summary: 'Сильный дроп превратит твоё молчание в козырь.'
                }
              }
            ]
          };
        }
        const honestPitch = tags.includes('manifesto_pitch');
        return {
          tone: 'mixed',
          trustDelta: honestPitch ? 0 : Math.max(1, Math.min(2, m.trust || 1)),
          respectDelta: honestPitch ? 0 : 1,
          tensionDelta: honestPitch ? 1 : 0,
          speech: honestPitch
            ? 'Красиво звучит — теперь я это запишу и сравню с твоими следующими сделками.'
            : 'Записала. Посмотрим, совпадёт ли сказанное с тем, что ты сделаешь дальше.',
          summary: 'Текст отложен до следующего реального шага студии.',
          choices: [
            {
              label: 'Пусть выводы делает по следующему дропу',
              deferredNote: 'Billie сверяет твои слова с будущими сделками и качеством.',
              enqueueThread: {
                id: 'thr_billie_watch',
                title: 'Заметка Billie на паузе',
                kind: 'promise',
                resolverId: 'billie_pitch_watch',
                minBeatsAfter: 3,
                meta: { honestPitch },
                summary: 'Она проверит, не противоречит ли реальность твоей речи.'
              }
            }
          ]
        };
      }
    },

    {
      id: 'dlg_lead_designer',
      charId: 'lead_designer',
      npc: 'Piero',
      role: 'Старший дизайнер · Студия',
      location: 'Ночной стол с эскизами',
      deferReveal: true,
      priority: 75,
      condition: (s) => s.burnout >= 28 || s.designers >= 2 || s.dropsCount >= 1 || s.crafting,
      cause: (s) => s.burnout >= 50 ? `Выгорание студии: ${s.burnout}%` : 'Разговор о направлении и нагрузке',
      inviteText: '«{nickname}, я Piero, сижу над твоими лекалами в студии. Не срочно по тиражу — просто хочу впервые спокойно проговорить, куда мы вообще идём».',
      refuse: {
        speech: '«Ладно… выключу лампу и доделаю молча. Только потом не спрашивай, почему стало тихо».',
        summary: 'Ты отмахнулся. Piero замкнулся и выгорел сильнее.',
        trustDelta: -1,
        tensionDelta: 2,
        fx: { burnout: 5 }
      },
      initMeter: (s) => ({
        trust: s.burnout < 55 ? 1 : 0,
        tension: s.burnout >= 55 ? 2 : 1
      }),
      turns: {
        start: {
          npcText: (s) => `Сижу над твоими правками — я же Piero, твой старший дизайнер, я всё ещё перевожу твои голосовые в живые лекала${s.burnout >= 55 ? '. И честно, меня уже кроет от этого темпа' : ''}. || Скажи как есть: тебе здесь нужен я и мои эскизы — или просто руки, которые гонят поток без вопросов?`,
          choices: [
            {
              label: 'Не добивать жёсткостью: мягко поддержать, даже если сейчас не всё идеально',
              delta: { trust: 1, tension: -1 },
              tag: 'shield_tone',
              next: 't2_end'
            },
            {
              label: 'Сказать голую правду: сейчас решает поток и цифры, не авторство',
              delta: { trust: -1, tension: 2 },
              tag: 'raw_truth',
              next: 't2_end'
            },
            {
              label: 'Отшутиться и перенести разговор на после-дропа',
              delta: { trust: 0, tension: 0 },
              tag: 'delay_talk',
              next: 't2_end'
            }
          ]
        },
        t2_end: {
          npcText: (s, dlg) => `${(dlg.tags || []).includes('raw_truth') ? 'Спасибо хоть, что не врёшь. Больно, зато понятно, на каких я правах.' : (dlg.tags || []).includes('shield_tone') ? 'Ладно… ты умеешь снять ком в горле, когда кажется, что всё зря.' : 'Опять отложили. Я так уже полгода свой альбом откладываю.'} || Посмотрим на ближайшем отрезке работы — тогда и пойму, остаюсь я головой или руками.`,
          choices: [
            {
              label: 'Закончить разговор спокойно',
              delta: {},
              next: '__resolve__'
            }
          ]
        }
      },
      resolve: (s, dlg) => {
        const tags = dlg.tags || [];
        if (tags.includes('raw_truth')) {
          return {
            tone: 'mixed',
            trustDelta: -1,
            tensionDelta: 1,
            speech: 'Ладно. Честно — так честно. Пойду собирать то, что нужно по плану.',
            summary: 'Piero принял слова молча — трещина может проявиться позже.',
            choices: [
              {
                label: 'Вернуться к работе и не давить дальше',
                deferredNote: 'Как Piero переварит эту правду, зависит от усталости студии.',
                enqueueThread: {
                  id: 'thr_piero_raw',
                  title: 'Осадок у Piero',
                  kind: 'grudge',
                  resolverId: 'piero_raw_truth_crack',
                  minBeatsAfter: 2,
                  summary: 'При высоком выгорании жёсткая честность обернётся закрытостью.'
                }
              }
            ]
          };
        }
        if (tags.includes('delay_talk')) {
          return {
            tone: 'mixed',
            trustDelta: 0,
            tensionDelta: 1,
            speech: 'Ладно… опять отложили. Я не обижаюсь, просто тяжело работать, когда не знаешь, нужен ли ты вообще.',
            summary: 'Разговор перенесён — Piero остался в подвешенном состоянии.',
            choices: [
              {
                label: 'Вернуться к работе и не обещать лишнего',
                deferredNote: 'Если студия продолжит выгорать, Piero закроется.',
                enqueueThread: {
                  id: 'thr_piero_raw',
                  title: 'Недосказанный разговор с Piero',
                  kind: 'grudge',
                  resolverId: 'piero_raw_truth_crack',
                  minBeatsAfter: 2,
                  summary: 'При высоком выгорании отложенный разговор обернётся закрытостью.'
                }
              }
            ]
          };
        }
        return {
          tone: 'mixed',
          trustDelta: 1,
          tensionDelta: -1,
          speech: 'Хорошо. Погляжу, дашь ли нам передохнуть, когда дойдёт до дела.',
          summary: 'Разговор снял острое напряжение, но не закрыл вопрос.',
          choices: [
            {
              label: 'Закрыть вечер без лишних обещаний',
              deferredNote: 'Результат проявится, когда студия снизит выгорание или запустит дроп.',
              enqueueThread: {
                id: 'thr_piero_shield',
                title: 'Тихий кредит доверия Piero',
                kind: 'promise',
                resolverId: 'piero_protected_arc',
                minBeatsAfter: 2,
                summary: 'Если реально бережёшь темп — он откроется с сильной идеей.'
              }
            }
          ]
        };
      }
    },

    {
      id: 'dlg_angel_shark',
      charId: 'angel_shark',
      npc: 'Pendleton',
      role: 'Партнёр инвест-клуба',
      location: 'Переговорка без вывески',
      deferReveal: true,
      priority: 72,
      condition: (s) => s.cash < 1100000 || s.cash >= 1750000 || s.dropsCount >= 1 || __hasFlag(s, 'invested'),
      cause: (s) => s.cash < 700000 ? 'Запас кэша сжимается' : 'Рост оборота привлёк капитал',
      inviteText: '«{nickname}, меня зовут Pendleton, я партнёр частного инвест-клуба. Посмотрел на динамику .solutions — есть пятнадцать минут без презентаций? Обсудим ваш запас хода».',
      refuse: {
        speech: '«Как угодно. Когда цифры станут жёстче, разговор всё равно состоится — просто на других условиях».',
        summary: 'Ты не пришёл. Pendleton остался наблюдать за кассой.',
        trustDelta: 0,
        tensionDelta: 1
      },
      initMeter: (s) => ({
        trust: s.cash >= 1300000 ? 1 : 0,
        tension: 1
      }),
      turns: {
        start: {
          npcText: () => 'Напомню, зачем я здесь: я Pendleton, партнёр частного инвест-клуба. Я не ношу ваши вещи, я смотрю в таблицы и ищу студии, которым однажды понадобится сильное плечо. || Без слайдов: насколько спокойно вы сейчас сидите по деньгам — и на сколько шагов вам реально хватает запаса?',
          choices: [
            {
              label: 'Не юлить: честно рассказать про слабые места в бюджете',
              delta: { trust: 0, tension: 1 },
              tag: 'honest_weak',
              next: 't2_end'
            },
            {
              label: 'Спокойно показать уверенность, не раскрывая детали кассы',
              delta: { trust: 1, tension: 0 },
              tag: 'cool_bluff',
              next: 't2_end'
            },
            {
              label: 'Спросить, зачем он вообще смотрит на маленькую студию',
              delta: { trust: 0, tension: 1 },
              tag: 'flip_question',
              next: 't2_end'
            }
          ]
        },
        t2_end: {
          npcText: (s, dlg) => `${(dlg.tags || []).includes('honest_weak') ? 'Откровенность — редкий подарок. Особенно для того, кто привык торговаться в тишине.' : (dlg.tags || []).includes('cool_bluff') ? 'Уверенность хороша, когда она сходится с выпиской. Запомним вашу интонацию.' : 'Зачем мне маленькая студия? Потому что большие покупают дорого, а я предпочитаю заходить, когда никто ещё не смотрит.'} || Сегодня мы ничего не подписываем. Я просто понаблюдаю за движением вашего счёта.`,
          choices: [
            {
              label: 'Закончить встречу сухо и без обещаний',
              delta: {},
              next: '__resolve__'
            }
          ]
        }
      },
      resolve: (s, dlg) => {
        const tags = dlg.tags || [];
        const m = dlg.meter || {};
        const honestDesperation = tags.includes('honest_weak');
        const bluffed = tags.includes('cool_bluff') || tags.includes('flip_question');
        return {
          tone: 'mixed',
          trustDelta: bluffed ? 1 : 0,
          respectDelta: bluffed && s.cash >= 1000000 ? 2 : (honestDesperation ? -1 : 0),
          leverageDelta: honestDesperation || s.cash < 700000 ? 2 : 0,
          tensionDelta: honestDesperation ? 1 : 0,
          speech: honestDesperation
            ? 'Благодарю за откровенность. Буду следить за вашей кассой — когда станет тесно, поговорим предметно.'
            : 'Увидимся, когда цифры сдвинутся. В моём мире время всё само расставляет.',
          summary: 'Pendleton ничего не предложил сразу — он ждёт динамики кэша.',
          choices: [
            {
              label: 'Уйти без сделки и сфокусироваться на обороте',
              deferredNote: 'Pendleton оценит разговор по реальному движению твоего бюджета.',
              enqueueThread: {
                id: 'thr_pendleton_watch',
                title: 'Наблюдение Pendleton за кассой',
                kind: 'leverage',
                resolverId: 'pendleton_cash_test',
                minBeatsAfter: 3,
                meta: { bluffed, honestDesperation },
                summary: 'Блеф сработает при росте кэша; откровенная слабость откроет путь кабале.'
              }
            }
          ]
        };
      }
    },

    {
      id: 'dlg_community_voice',
      charId: 'community_voice',
      npc: 'Samuel',
      role: 'Админ фан-чата · Типография',
      location: 'Курилка у ночного чата',
      deferReveal: true,
      priority: 73,
      condition: (s) => s.dropsCount >= 1 || s.loyalty < 70 || s.deliveryQueue >= 12 || __fmt(s, 'preorder') >= 1,
      cause: (s) => s.deliveryQueue >= 15 ? `В очереди висит ${s.deliveryQueue} заказов` : 'В чате обсуждают следующий релиз',
      inviteText: '«{nickname}, это Samuel — я веду фанатский чат .solutions. В чате копятся вопросы по дропам и срокам. Дай пару прямых строк, что людям отвечать».',
      refuse: {
        speech: '«Ладно, выдумывать за тебя не стану. Просто оставлю чат ждать — им это не понравится».',
        summary: 'Ты промолчал. Samuel оставил чат ждать ответа.',
        trustDelta: -1,
        tensionDelta: 1
      },
      initMeter: (s) => ({
        trust: s.loyalty >= 62 ? 1 : 0,
        tension: s.deliveryQueue >= 20 ? 2 : 1
      }),
      turns: {
        start: {
          npcText: () => 'Это Samuel, админ вашего фанатского чата — я ещё с первой партии вашу вещь таскаю. Народ не любит пустые тизеры, но и панику я разводить не хочу. || Мне выйти к ребятам с твёрдым обещанием по срокам или честно сказать, что работаешь без громких дат?',
          choices: [
            {
              label: 'Попросить Samuel пообещать, что всё будет идеально и быстро',
              delta: { trust: 0, tension: 1 },
              tag: 'big_promise',
              next: '__resolve__'
            },
            {
              label: 'Не обещать лишнего: спокойно объяснить, что всё покажет живой дроп',
              delta: { trust: 1, tension: -1 },
              tag: 'steady_tone',
              next: '__resolve__'
            },
            {
              label: 'Попросить пока пригасить тему и не дёргать чат',
              delta: { trust: 0, tension: 0 },
              tag: 'hush',
              next: '__resolve__'
            }
          ]
        }
      },
      resolve: (s, dlg) => {
        const promised = (dlg.tags || []).includes('big_promise');
        return {
          tone: 'mixed',
          trustDelta: promised ? 0 : 1,
          tensionDelta: 0,
          speech: 'Ладно, посмотрю, как реально пойдёт выдача. Фанаты всё равно судят по посылкам, а не по постам.',
          summary: 'Samuel оставил ответ за реальными результатами доставки.',
          choices: [
            {
              label: 'Оставить слово за следующим запуском и доставкой',
              deferredNote: 'Реакция чата придёт позже — по реальной очереди и качеству.',
              enqueueThread: {
                id: 'thr_samuel_watch',
                title: 'Глаза фан-чата (Samuel)',
                kind: promised ? 'promise' : 'quiet_deal',
                resolverId: 'samuel_chat_watch',
                minBeatsAfter: 2,
                meta: { promised },
                summary: 'Если очередь взорвётся — Samuel не станет прикрывать.'
              }
            }
          ]
        };
      }
    },

    {
      id: 'dlg_courier_captain',
      charId: 'courier_captain',
      npc: 'Daud',
      role: 'Старший курьер · Ночная линия',
      location: 'Гараж у развязки',
      deferReveal: true,
      priority: 72,
      condition: (s) => s.deliveryQueue >= 10 || s.mopeds >= 2 || s.dropsCount >= 1 || (__st(s).logisticsSwitches || 0) >= 1,
      cause: (s) => s.deliveryQueue >= 15 ? `Линия перегружена (${s.deliveryQueue} заказов)` : 'Разговор о ночной смене',
      inviteText: '«{nickname}, это Daud, старший курьер на мопедах. Есть пара вопросов по твоим заказам и смене — заезжай на пять минут, пока не начался развоз».',
      refuse: {
        speech: '«Принял. Поехал в ночь сам — только не удивляйся, если ребята потом скажут, что им всё равно».',
        summary: 'Ты не заехал. Daud уехал в ночь без договорённости.',
        trustDelta: -1,
        tensionDelta: 1
      },
      initMeter: (s) => ({
        trust: s.mopeds >= 2 ? 1 : 0,
        tension: s.deliveryQueue >= 20 ? 2 : 1
      }),
      turns: {
        start: {
          npcText: () => 'Я Daud — держу твою ночную линию на мопедах. Мои ребята не ноют под дождём, пока знают, что о них не вытрут ноги. || Вопрос короткий: если пойдёт завал — ты прикроешь нашу линию или сразу перекинешь всё в чужую службу?',
          choices: [
            {
              label: 'Пообещать поддержку линии, когда станет тяжело',
              delta: { trust: 1 },
              tag: 'back_them',
              next: '__resolve__'
            },
            {
              label: 'Ответить жёстко: «Решу по деньгам — если выгоднее, сменю доставку»',
              delta: { trust: -1, tension: 1 },
              tag: 'left_hanging',
              next: '__resolve__'
            }
          ]
        }
      },
      resolve: (s, dlg) => {
        const leftHanging = (dlg.tags || []).includes('left_hanging');
        return {
          tone: 'mixed',
          trustDelta: leftHanging ? -1 : 1,
          tensionDelta: leftHanging ? 1 : 0,
          speech: 'Услышал. Проверять будем не сейчас, а когда реально прижмёт.',
          summary: 'Daud ничего не решил на месте — он ждёт следующего завала или расширения.',
          choices: [
            {
              label: 'Разойтись до следующего пика доставки',
              deferredNote: 'Слово проверится на реальной очереди и выборе логистики.',
              enqueueThread: {
                id: 'thr_daud_favor',
                title: 'Ночная линия Daud',
                kind: leftHanging ? 'grudge' : 'promise',
                resolverId: 'daud_night_favor',
                minBeatsAfter: 2,
                meta: { leftHanging },
                summary: 'Расширишь линию или переведёшь заказы — от этого зависит исход.'
              }
            }
          ]
        };
      }
    },

    {
      id: 'dlg_copycat_rival',
      charId: 'copycat_rival',
      npc: 'Havelock',
      role: 'Бывший однокурсник · Клон-марка',
      location: 'Парковка у шоурума',
      deferReveal: true,
      priority: 72,
      condition: (s) => s.hype >= 48 || s.dropsCount >= 1 || __hasFlag(s, 'patterns_stolen') || __hasFlag(s, 'leaked_chat'),
      cause: () => 'Havelock начал копировать подачу прошлых вещей',
      inviteText: '«{nickname}, это Havelock — учились вместе, если помнишь. Видел, что у тебя пошло .solutions. Без наездов — давай пересечёмся на кофе».',
      refuse: {
        speech: '«Ха, занятой стал. Ну беги — посмотрим, кто первым моргнёт на релизе».',
        summary: 'Ты отказался от встречи. Havelock остался на расстоянии.',
        trustDelta: 0,
        tensionDelta: 1
      },
      initMeter: () => ({ trust: 0, tension: 1 }),
      turns: {
        start: {
          npcText: () => 'Не кривись — да, я Havelock, мы когда-то на кухне спорили о крое до утра, а теперь я делаю марку, которую ты считаешь клоном. Рынок большой, хватит злиться. || Колись: какой силуэт у тебя в фокусе на следующий цикл? Может, просто не будем наступать друг другу на ноги.',
          choices: [
            {
              label: 'По-дружески рассказать реальный план — может, договоримся',
              delta: { trust: 1 },
              tag: 'honest_plan',
              next: '__resolve__'
            },
            {
              label: 'Хладнокровно подкинуть ложный ориентир и увести его в сторону',
              delta: { tension: 1 },
              tag: 'decoy',
              next: '__resolve__'
            }
          ]
        }
      },
      resolve: (s, dlg) => {
        const isDecoy = (dlg.tags || []).includes('decoy');
        return {
          tone: 'mixed',
          quiet: true,
          trustDelta: 0,
          tensionDelta: isDecoy ? 1 : 0,
          speech: isDecoy ? 'Ого, неожиданный ход. Интересно будет посмотреть, как зайдёт.' : 'Круто, что сказал прямо. Не зря пересеклись.',
          summary: 'Встреча с Havelock закончилась спокойно — реальный эффект проявится на следующем дропе.',
          choices: [
            {
              label: 'Попрощаться без лишних эмоций',
              deferredNote: isDecoy ? 'Посмотрим, клюнет ли Havelock на наживку.' : 'Надеемся, старый знакомый не подставит.',
              enqueueThread: {
                id: isDecoy ? 'thr_havelock_decoy' : 'thr_havelock_leak',
                title: isDecoy ? 'Ложный след для Havelock' : 'Разговор с Havelock о планах',
                kind: isDecoy ? 'leverage' : 'grudge',
                resolverId: isDecoy ? 'havelock_misdirection' : 'havelock_honest_leak',
                minBeatsAfter: 2,
                summary: 'Последствия откроются к следующему запуску.'
              }
            }
          ]
        };
      }
    },

    {
      id: 'dlg_shenzhen_agent',
      charId: 'shenzhen_agent',
      npc: 'Sokolov',
      role: 'Агент производств · Шэньчжэнь',
      location: 'Видеозвонок с образцом ткани',
      deferReveal: true,
      priority: 73,
      condition: (s) => s.factoryId === 'china_oem' || __fac(s, 'china_oem') >= 1 || s.dropsCount >= 2 || __hasFlag(s, 'china_ykk_paid') || __hasFlag(s, 'china_cheap_zip'),
      cause: (s) => s.factoryId === 'china_oem' ? 'Южный канал вышел на первый план' : 'Предложение по прямому отшиву',
      inviteText: '«{nickname}, это Sokolov, я агент фабрик в Шэньчжэне. Вижу, тебе могут пригодиться линии на юге — давай коротко созвонимся и обсудим условия контроля».',
      refuse: {
        speech: '«Без проблем. Слот подержать не обещаю — в Китае очередь не ждёт».',
        summary: 'Ты перенёс звонок. Слот у Sokolov остался висеть.',
        trustDelta: 0,
        tensionDelta: 1
      },
      initMeter: (s) => ({
        trust: __hasFlag(s, 'china_ykk_paid') ? 1 : 0,
        tension: 1
      }),
      turns: {
        start: {
          npcText: () => 'Сразу по делу — я Sokolov, агент фабрик в Шэньчжэне, я держу ключи к лучшим линиям юга. Но я всегда разделяю шоурум-образец и реальный поток. || Как работаем: мягко и на доверии, без лишней бюрократии — или под расписку проверяем каждый замок и шов перед отгрузкой?',
          choices: [
            {
              label: 'Довериться на слово, чтобы сэкономить силы и нервы',
              delta: { trust: 1 },
              tag: 'soft_trust',
              next: '__resolve__'
            },
            {
              label: 'Жёстко прописать проверку каждого узла перед отгрузкой',
              delta: { trust: 0, tension: 1 },
              tag: 'strict_control',
              next: '__resolve__'
            }
          ]
        }
      },
      resolve: (s, dlg) => {
        const strict = (dlg.tags || []).includes('strict_control');
        return {
          tone: 'mixed',
          trustDelta: strict ? 0 : 1,
          respectDelta: strict ? 2 : 0,
          leverageDelta: strict ? 0 : 2,
          tensionDelta: strict ? 1 : 0,
          speech: strict ? 'Окей, строгий клиент — тоже хорошо. Главное, держи темп.' : 'Люблю, когда не душнят. Посмотрим на партию.',
          summary: 'Sokolov приняла формат — качество проявится только в следующей партии.',
          choices: [
            {
              label: 'Подтвердить старт и ждать отгрузку',
              deferredNote: 'Реальная проверка качества южного канала случится позже.',
              enqueueThread: {
                id: 'thr_sokolov_check',
                title: 'Партия через Sokolov',
                kind: 'promise',
                resolverId: 'sokolov_sample_check',
                minBeatsAfter: 2,
                meta: { strictControl: strict },
                summary: 'Наивное доверие на юге редко остаётся без цены.'
              }
            }
          ]
        };
      }
    },

    {
      id: 'dlg_gallery_curator',
      charId: 'gallery_curator',
      npc: 'Delilah',
      role: 'Куратор · Закрытая галерея',
      location: 'Пустой зал перед открытием',
      deferReveal: true,
      priority: 74,
      condition: (s) => s.quality >= 72 || (__drops(s).cultPrices || 0) >= 1 || __dna(s, 'avantgarde') >= 54 || __hasFlag(s, 'museum_collab'),
      cause: () => 'Работы студии заметили в арт-среде',
      inviteText: '«{nickname}, я Delilah, куратор закрытой галереи. До нас дошли вещи .solutions — зайдите до открытия зала на один короткий разговор».',
      refuse: {
        speech: '«Я не настаиваю. Но вторые приглашения в этот зал приходят редко».',
        summary: 'Ты не пришёл. Delilah оставила дверь закрытой.',
        trustDelta: 0,
        tensionDelta: 1
      },
      initMeter: (s) => ({
        trust: s.quality >= 76 ? 1 : 0,
        tension: 1
      }),
      turns: {
        start: {
          npcText: () => 'Я Delilah, куратор закрытой галереи. Десять лет я смотрю на людей, которые называют футболку «высказыванием», и почти всегда зеваю. || Не буду просить вашу философию — лучше сама посмотрю, не скатитесь ли вы в дешёвую позу в следующих шагах.',
          choices: [
            {
              label: 'Не пытаться впечатлить — оставить вещи говорить самим за себя',
              delta: { trust: 1 },
              tag: 'stay_calm',
              next: '__resolve__'
            },
            {
              label: 'Сказать, что вы ещё только ищете форму и готовы рисковать',
              delta: { trust: 1 },
              tag: 'humble',
              next: '__resolve__'
            }
          ]
        }
      },
      resolve: (s, dlg) => {
        const tags = dlg.tags || [];
        const humble = tags.includes('humble');
        return {
          tone: 'mixed',
          trustDelta: 1,
          respectDelta: humble ? 1 : 0,
          tensionDelta: humble ? -1 : 0,
          speech: humble
            ? 'Редко кто признаёт, что ещё ищет форму. Мне это ближе, чем готовые лозунги. Если следующий тираж не скатится в позу — я сама напишу.'
            : 'Спокойная уверенность. Хорошо, никаких обещаний сегодня. Если следующий тираж выдержит планку — я сама напишу.',
          summary: humble
            ? 'Delilah оценила честность о поиске формы — она наблюдает за брендом.'
            : 'Delilah запомнила твою сдержанность — она наблюдает за брендом.',
          choices: [
            {
              label: 'Покинуть зал и работать дальше',
              deferredNote: 'Delilah вернётся с решением, когда увидит реальный курс бренда.',
              enqueueThread: {
                id: 'thr_delilah_visit',
                title: 'Тихий присмотр Delilah',
                kind: 'quiet_deal',
                resolverId: 'delilah_unannounced_visit',
                minBeatsAfter: 3,
                meta: { humble, stayCalm: !humble },
                summary: 'Держи качество и не продавайся в дешёвый компромисс.'
              }
            }
          ]
        };
      }
    },

    // ══════════════════════════════════════════════════════════════════════
    // АКТ II: ГЛУБОКОЕ РАСКРЫТИЕ ПЕРСОНАЖЕЙ И ПОСЛЕДСТВИЯ ПРОШЛЫХ РЕШЕНИЙ
    // Открываются семантически по памяти, доверию и времени после Акта I.
    // ══════════════════════════════════════════════════════════════════════
    {
      id: 'dlg_factory_boss_act2',
      charId: 'factory_boss',
      act: 2,
      npc: 'Buzzer',
      role: 'Технолог цеха',
      location: 'Двор цеха после закрытия смены',
      priority: 79,
      condition: (s) => __char(s, 'factory_boss').met && __charBeatsSince(s, 'factory_boss') >= 4 && s.dropsCount >= 2,
      revealText: 'Его дочь учится на конструктора в СПб — поэтому он так болезненно реагирует на халтуру и срывы сроков.',
      inviteText: '«{nickname}, смена ушла, тишина аж звенит. Зайди — налью крепкого, сегодня без штрафов и приказов. Хочу по-человечески поболтать».',
      refuse: {
        speech: '«Ладно. Я старый, привык один кофе допивать. Только потом не удивляйся, если цех станет чужим».',
        summary: 'Вы отложили личный разговор с Buzzer. Доверие стало тоньше.',
        fx: { quality: -3, loyalty: -2, dna: { craft: -4 } }
      },
      initMeter: (s) => ({
        trust: __charTrust(s, 'factory_boss'),
        respect: __charRespect(s, 'factory_boss'),
        tension: __charFriction(s, 'factory_boss'),
        leverage: s.cash >= 1200000 ? 1 : 0
      }),
      turns: {
        start: {
          npcText: (s) => {
            const c = __char(s, 'factory_boss');
            const isAlly = __hasFlag(s, 'factory_ally') || c.trust >= 2;
            const isBad = __hasFlag(s, 'factory_sabotage') || c.lastOutcome === 'bad' || c.trust <= -1;
            if (isAlly) {
              return 'Смотри сюда — видишь этот свёрток за стеллажом? Плотный японский футер, три года берегу. Не для денег, я на похороны себе не коплю. || Моя дочь в Питере на конструктора учится. И вот сижу я, пью эту отраву, и думаю: ради каких людей вообще стоит оставлять ремесло? Ты строишь всерьёз или на один громкий сезон?';
            }
            if (isBad) {
              return 'В прошлый раз мы с тобой, прямо скажем, искры пустили. Я сам не ангел — после чужих кидков сразу штык пристёгиваю и лекала прячу в тетрадь. || Но дочь недавно спросила, почему я всё ещё не снял старые образцы со стены. Скажи мне без дипломатии: у нас ещё есть бой, который стоит вести вместе, или расходимся?';
            }
            return 'Мы с тобой в прошлый раз разошлись без песен и без драки — я такое даже уважаю. Сижу вот, грею руки о кружку и смотрю, как ты идёшь. || У меня дочь в Питере на конструктора учится, а я всё гадаю: останутся ли здесь студии, за которые не стыдно? Ты всерьёз или так, пороху понюхать?';
          },
          choices: [
            {
              label: 'Сказать прямо: строим надолго, готов держать стандарт вместе',
              delta: { trust: 3, respect: 2, tension: -2 },
              tag: 'long_game',
              next: 't2_deep'
            },
            {
              label: 'Отшутиться по-свойски, но оставить дело строго делом',
              delta: { trust: 0, respect: 1, tension: 1 },
              tag: 'cold_biz',
              next: 't2_deep'
            },
            {
              label: 'Признаться, что сам не знаешь, вытянешь ли сезон',
              delta: { trust: 2, respect: 0, tension: -1 },
              tag: 'honest_doubt',
              next: 't2_deep'
            }
          ]
        },
        t2_deep: {
          npcText: (s, dlg) => {
            const tags = dlg.tags || [];
            if (tags.includes('honest_doubt')) {
              return 'Ха! Вот теперь я верю, что ты живой, а не картон из рекламы. У каждого нормального командира перед боем колени дрожат — врут только дураки и генералы. || Я отдам тебе этот японский рулон под честное слово, только не сливай партию в дешёвую распродажу. Идёт?';
            }
            if (tags.includes('long_game')) {
              return 'Хорошо говоришь, чертяка. Давно я не слышал, чтобы про одежду говорили не как про мешок с деньгами. || Бери рулон — денег за «редкость» не возьму. Только пообещай, что не предашь ремесло ради быстрого хайпа. И если нужен толковый стажёр — покажу тебе работы дочери.';
            }
            return 'Ну, сухой ты стал, как сухарь из пайка. Я не прошу тебя в друзья — мне ясных правил хватает: кто шьёт, кто платит, кто отвечает головой. || Если закрываем старые тёрки — верну тебе приоритет. Если нет — скажи сразу, не морочь старика.';
          },
          choices: [
            {
              label: 'Пожать руку: качество — наш главный закон',
              delta: { trust: 2, respect: 2, tension: -1 },
              tag: 'seal_pact',
              next: '__resolve__'
            },
            {
              label: 'Не связывать себя: нам важнее скорость и свобода манёвра',
              delta: { trust: -2, respect: -1, tension: 2 },
              tag: 'break_free',
              next: '__resolve__'
            }
          ]
        }
      },
      resolve: (s, dlg) => {
        const tags = dlg.tags || [];
        const m = dlg.meter || {};
        if (tags.includes('seal_pact') && !tags.includes('cold_biz')) {
          return {
            tone: 'good',
            trustDelta: 2,
            respectDelta: 2,
            tensionDelta: -2,
            speech: 'Ну всё, наливай ещё по половине — за нормальных людей не грех. || Этот рулон твой. Сделаем такую вещь, что через пять лет на архивах будут драться за каждый шов.',
            summary: 'Buzzer открыл личный запас японского футера и встал на сторону .solutions.',
            choices: [
              { label: 'Забрать рулон под культовую партию (−70k ₽)', fx: { cash: -70000, quality: 10, loyalty: 6, dna: { craft: 10 } }, setFlag: 'buzzer_legacy', clearFlag: 'factory_sabotage' },
              { label: 'Позвать Buzzer на разбор лекал в студию', fx: { quality: 7, burnout: -6, loyalty: 5, dna: { craft: 8 } }, setFlag: 'buzzer_legacy', clearFlag: 'factory_sabotage' }
            ]
          };
        }
        if (tags.includes('break_free')) {
          return {
            tone: 'bad',
            trustDelta: -3,
            respectDelta: -1,
            tensionDelta: 3,
            speech: 'Честно — и на том спасибо. Хоть в спину не стреляешь, как некоторые. || Иди, воюй своей скоростью. Но без моей руки этот цех тебе больше не щит.',
            summary: 'Окончательный разрыв с Buzzer: «Аутсорс РФ» работает сухо и без его защиты качества.',
            choices: [
              { label: 'Принять разрыв и искать другой цех', fx: { cash: 40000, quality: -5, loyalty: -2, dna: { craft: -6 } }, setFlag: 'buzzer_split', clearFlag: 'factory_ally' },
              { label: 'Переключиться на «Цех СПб» (−60k ₽)', fx: { cash: -60000, quality: 5, setFactoryId: 'spb_atelier', dna: { craft: 6 } }, setFlag: 'buzzer_split', clearFlag: 'factory_ally' }
            ]
          };
        }
        return {
          tone: 'mixed',
          trustDelta: (m.trust || 0) >= 2 ? 1 : 0,
          respectDelta: 1,
          tensionDelta: 0,
          speech: 'Ладно. Ровный расчёт тоже не грех — без надежд, без обид, как в уставной столовой. || Шьём строго по графику, кофе в следующий раз сам принесёшь.',
          summary: 'Рабочий мир: отношения с Buzzer остались строго деловыми.',
          choices: [
            { label: 'Закрепить стандартный график отшива', fx: { quality: 4, burnout: -3, dna: { craft: 3 } } },
            { label: 'Доплатить за двойную проверку швов (−35k ₽)', fx: { cash: -35000, quality: 7 } }
          ]
        };
      }
    },

    {
      id: 'dlg_reseller_broker_act2',
      charId: 'reseller_broker',
      act: 2,
      npc: 'Slackjaw',
      role: 'Серый байер · Ночной звонок',
      location: 'Парковка у закрытого шоурума',
      priority: 78,
      condition: (s) => __char(s, 'reseller_broker').met && __charBeatsSince(s, 'reseller_broker') >= 4 && s.hype >= 45,
      cause: (s) => __hasFlag(s, 'broker_informant') ? 'Slackjaw нашёл крупную сетку ботов перед сезоном' : 'Slackjaw вернулся с новым предложением и старыми обидами',
      revealText: 'Он тайно коллекционирует ранние вещи маленьких марок, которые сам когда-то пытался скупать.',
      inviteText: '«{nickname}, выйди на воздух на десять минут. Дело про твой следующий тираж — и тех, кто его уже пасёт».',
      refuse: {
        speech: '«Сам напросился. Не выходишь — значит, на рынке каждый снова сам за себя».',
        summary: 'Вы не вышли к Slackjaw. Он воспринял это как объявление войны.',
        fx: { hype: -3, loyalty: 2 },
        setFlag: 'slackjaw_enemy'
      },
      initMeter: (s) => ({
        trust: __charTrust(s, 'reseller_broker'),
        tension: __hasFlag(s, 'leaked_chat') ? 3 : 1
      }),
      turns: {
        start: {
          npcText: (s) => {
            const c = __char(s, 'reseller_broker');
            if (__hasFlag(s, 'broker_informant') || c.trust >= 2) {
              return 'Я сам с себя ржу, {nickname}. Весь город знает меня как серого барыгу Slackjaw, а я вот стою и сдаю тебе чужую сетку ботов. || Кстати, дома у меня до сих пор висят две вещи марок, которые я сам чуть не угробил перекупом. Не хочу, чтобы .solutions стала третьей.';
            }
            if (__hasFlag(s, 'leaked_chat') || c.lastOutcome === 'bad' || c.trust <= -1) {
              return 'Знаю, после прошлого слива ты не горишь желанием пить со мной кофе. Я не ангел, {nickname} — просто рынок такой. || Но сейчас на твой дроп заходит крупный чужой перекуп. Закроем это тихо вместе или продолжаем воевать?';
            }
            return 'Мы с тобой в прошлый раз разошлись без крови — я такое ценю. || На твой следующий дроп целится жирный перекуп-канал. Закроем это тихо или идём в лобовую войну?';
          },
          choices: [
            {
              label: 'Заключить перемирие: честный доступ в открытую очередь без серого слива',
              delta: { trust: 2, tension: -2 },
              tag: 'truce',
              next: 't2_end'
            },
            {
              label: 'Объявить войну всей вторичке и публично назвать их имена',
              delta: { trust: -3, tension: 3 },
              tag: 'war',
              next: 't2_end'
            }
          ]
        },
        t2_end: {
          npcText: (s, dlg) => (dlg.tags || []).includes('truce')
            ? 'Смелый шаг — на этом рынке редко договариваются без ножа за спиной. || Ты точно готов держать слово, когда появятся первые большие деньги?'
            : 'Ну и громко же выйдет. Только помни: у рынка короткая память, а у перекупов — очень длинная. || Точно идёшь до конца?',
          choices: [
            { label: 'Да, я держу слово до конца сезона', delta: { trust: 1 }, tag: 'firm', next: '__resolve__' },
            { label: 'Смягчить позицию и оставить пространство для манёвра', delta: { trust: 0, tension: -1 }, tag: 'soft', next: '__resolve__' }
          ]
        }
      },
      resolve: (s, dlg) => {
        const tags = dlg.tags || [];
        const isFirm = tags.includes('firm');
        if (tags.includes('truce')) {
          return {
            tone: 'good',
            trustDelta: isFirm ? 2 : 1,
            respectDelta: isFirm ? 2 : 1,
            speech: isFirm
              ? 'Договорились намертво. Пусть вещи живут на людях, а не в таблицах перекупов — я передам по чатам, чтобы .solutions не трогали.'
              : 'Ладно, осторожно — тоже по-деловому. Пока не нарушаем границы, я держу своих в стороне.',
            summary: isFirm ? 'Твёрдое перемирие со вторичкой: атаки ботов ослабевают.' : 'Хрупкое перемирие со вторичкой без жёстких обязательств.',
            choices: [
              { label: 'Закрепить договор и отблагодарить за наводку', fx: { cash: -35000, loyalty: 8, hype: 5, dna: { underground: 6 } }, setFlag: 'slackjaw_truce', clearFlag: 'slackjaw_enemy' },
              { label: 'Оставить сухое перемирие без денег', fx: { loyalty: 6, hype: 3 }, setFlag: 'slackjaw_truce', clearFlag: 'slackjaw_enemy' }
            ]
          };
        }
        return {
          tone: 'bad',
          speech: 'Ладно. Красивый пост выйдет — но я не ручаюсь за тех, кто теперь придёт скупать твой дроп из принципа. || Удачи на релизе.',
          summary: 'Открытая война с ресейлом: хайп вырос, но боты станут злее.',
          choices: [
            { label: 'Принять удар и опереться на комьюнити', fx: { hype: 10, loyalty: 7, dna: { underground: 8, media: 5 } }, setFlag: 'slackjaw_enemy', clearFlag: 'slackjaw_truce' },
            { label: 'Экстренно усилить анти-бот защиту', fx: { cash: -85000, loyalty: 6, botShield: true }, setFlag: 'slackjaw_enemy', clearFlag: 'slackjaw_truce' }
          ]
        };
      }
    },

    {
      id: 'dlg_zine_editor_act2',
      charId: 'zine_editor',
      act: 2,
      npc: 'Billie',
      role: 'Редактор независимого медиа · Вторая встреча',
      location: 'Типография после ночной вёрстки',
      priority: 77,
      condition: (s) => __char(s, 'zine_editor').met && __charBeatsSince(s, 'zine_editor') >= 4,
      cause: (s) => __hasFlag(s, 'editor_ally') ? 'Billie пишет большую главу книги о независимых студиях' : 'Billie проверяет, изменился ли бренд после её статьи',
      revealText: 'Ведёт черновик книги про выживание независимых студий — и .solutions уже в её заметках.',
      inviteText: '«{nickname}, я почти дописала главу — свежие оттиски уже на столе. Приезжай глянуть, пока номер не ушёл в печать».',
      refuse: {
        speech: '«Глава уходит в печать без твоего голоса. Не обижайся на то, что выйдет».',
        summary: 'Вы не приехали в типографию. Billie дописала главу без вашего голоса.',
        fx: { hype: -3, dna: { media: -4 } }
      },
      initMeter: (s) => ({
        trust: __charTrust(s, 'zine_editor'),
        tension: __hasFlag(s, 'critical_article') ? 2 : 0
      }),
      turns: {
        start: {
          npcText: (s) => {
            const c = __char(s, 'zine_editor');
            if (__hasFlag(s, 'critical_article') || c.lastOutcome === 'bad' || c.trust <= -1) {
              return 'Не удивляйся, что зову после жёсткой заметки. Я не мщу — я фиксирую факты. || Сейчас я дописываю книгу про независимые студии. Хочешь дать живой ответ со всеми ошибками или так и останемся в контрах?';
            }
            if (__hasFlag(s, 'editor_ally') || c.trust >= 2) {
              return 'Помнишь, я говорила, что ищу честную историю? Ты выдержал проверку — и твоя глава уже почти готова. || Вопрос один: оставляем в ней и брак, и усталость, или просишь пригладить?';
            }
            return 'Помнишь, я говорила, что не верю пресс-релизам? Я год собираю книгу про независимые студии — как выживать и не сгореть за сезон. || Твоя история уже на столе. Вопрос один: ты хочешь быть в ней живым человеком с ошибками и браком или выглаженной легендой?';
          },
          choices: [
            { label: 'Показать реальную изнанку: брак, страх, усталость и победы', delta: { trust: 3, tension: -1 }, tag: 'honest', next: '__resolve__' },
            { label: 'Попросить вырезать неудобные моменты про деньги и сделки', delta: { trust: -2, tension: 2 }, tag: 'polish', next: '__resolve__' }
          ]
        }
      },
      resolve: (s, dlg) => {
        const tags = dlg.tags || [];
        if (tags.includes('honest')) {
          return {
            tone: 'good',
            speech: 'Вот ради таких разговоров я и ушла из глянца. || Глава выйдет без цензуры — и люди поверят в твой бренд ещё сильнее.',
            summary: 'Большой очерк Billie стал главным медиа-активом сезона.',
            choices: [
              { label: 'Опубликовать как манифест сезона', fx: { hype: 9, loyalty: 9, dna: { media: 8, craft: 5 } }, setFlag: 'billie_manifesto', clearFlag: 'critical_article' },
              { label: 'Сделать к очерку тихий лимитированный релиз', fx: { cash: -40000, hype: 7, loyalty: 11, quality: 4, dna: { underground: 6, media: 6 } }, setFlag: 'billie_manifesto', clearFlag: 'critical_article' }
            ]
          };
        }
        return {
          tone: 'mixed',
          speech: 'Хорошо, я уберу острые углы — но тогда это будет просто заметка, а не история. || Иногда честность окупается лучше пиара.',
          summary: 'Осторожная публикация: без скандала, но и без настоящего отклика.',
          choices: [
            { label: 'Обойтись короткой заметкой', fx: { hype: 3, loyalty: -2, dna: { media: 2 } } },
            { label: 'Отказаться от публикации совсем', fx: { hype: -2, loyalty: 3, dna: { underground: 4 } } }
          ]
        };
      }
    },

    {
      id: 'dlg_lead_designer_act2',
      charId: 'lead_designer',
      act: 2,
      npc: 'Piero',
      role: 'Старший дизайнер · Ночной альбом',
      location: 'Студия, свет только от одной лампы',
      priority: 80,
      condition: (s) => __char(s, 'lead_designer').met && __charBeatsSince(s, 'lead_designer') >= 4,
      cause: (s) => s.burnout >= 50 ? 'Усталость студии снова давит на команду' : 'Piero принёс свой тайный ночной скетчбук',
      revealText: 'Ночью рисует отдельный экспериментальный альбом — пока никому не показывал, кроме тебя.',
      inviteText: '«{nickname}, я оставил на столе свой старый скетчбук. Если не спишь — полистай. Потом поговорим честно».',
      refuse: {
        speech: '«Я понял. Заберу альбом обратно — буду рисовать только то, что просят по плану».',
        summary: 'Вы оставили скетчбук нераскрытым. Piero стал работать сухо и на автомате.',
        fx: { burnout: 6, quality: -3 },
        setFlag: 'piero_burnout_scar'
      },
      initMeter: (s) => ({
        trust: __charTrust(s, 'lead_designer'),
        tension: s.burnout >= 65 ? 2 : 0
      }),
      turns: {
        start: {
          npcText: (s) => {
            const c = __char(s, 'lead_designer');
            if (__hasFlag(s, 'patterns_stolen') || c.lastOutcome === 'bad' || c.trust <= -1) {
              return 'Я не думал, что снова открою перед тобой этот альбом, {nickname}. После того как ты сказал, что важнее поток, я держал его в столе. || Но мне надо знать до конца: я для тебя просто руки по ТЗ или мы ещё можем делать настоящее вместе?';
            }
            return `Это не заказ и не дедлайн, {nickname}. Я три месяца ночами рисую это, когда студия уже пустая${s.burnout >= 55 ? ' — и меня всё чаще накрывает, что мы гоним только поток' : ''}. || Мне страшно спрашивать, но скажи как старший партнёр: мы оставляем эти идеи в столе ради продаж или даём им жизнь рядом с твоим именем?`;
          },
          choices: [
            { label: 'Дать ему соавторство: его имя будет стоять рядом с .solutions', delta: { trust: 3, tension: -2 }, tag: 'partner', next: '__resolve__' },
            { label: 'Взять лучшие детали, но оставить бренд только за собой', delta: { trust: -2, tension: 2 }, tag: 'boss', next: '__resolve__' }
          ]
        }
      },
      resolve: (s, dlg) => {
        const tags = dlg.tags || [];
        if (tags.includes('partner')) {
          return {
            tone: 'good',
            speech: 'Я два года делал безликий мерч и думал, что уже выгорел навсегда. || Спасибо, что не забрал у меня право на голос. Теперь эта студия — реально наш дом.',
            summary: 'Piero стал полноценным соавтором бренда: качество и вдохновение взлетели.',
            choices: [
              { label: 'Запустить совместный лимитный релиз из его альбома', fx: { quality: 8, loyalty: 7, burnout: -10, dna: { avantgarde: 8, craft: 6 } }, setFlag: 'piero_partner', clearFlag: 'piero_burnout_scar' },
              { label: 'Дать команде два дня тишины и перезагрузки', fx: { burnout: -18, quality: 6, loyalty: 5, dna: { craft: 6 } }, setFlag: 'piero_partner', clearFlag: 'piero_burnout_scar' }
            ]
          };
        }
        return {
          tone: 'bad',
          speech: 'Я услышал тебя. Я доделаю сезон по твоему ТЗ, но альбом заберу обратно. || В студии стало тише — и это не та тишина, в которой рождаются сильные вещи.',
          summary: 'Шрам выгорания: Piero отстранился, усталость студии теперь копится быстрее.',
          choices: [
            { label: 'Компенсировать премией и не давить дальше', fx: { cash: -65000, burnout: -4, quality: 2 } },
            { label: 'Продолжать гнать план на волевых', fx: { burnout: 8, hype: 4 }, setFlag: 'piero_burnout_scar' }
          ]
        };
      }
    },

    {
      id: 'dlg_angel_shark_act2',
      charId: 'angel_shark',
      act: 2,
      npc: 'Pendleton',
      role: 'Партнёр инвест-клуба · Финальный торг',
      location: 'Переговорная на 42-м этаже',
      priority: 76,
      condition: (s) => __char(s, 'angel_shark').met && __charBeatsSince(s, 'angel_shark') >= 5,
      cause: (s) => __hasFlag(s, 'shark_trap') ? 'Pendleton пришёл затянуть контрактную петлю' : 'У его фонда горят сроки перед пайщиками',
      revealText: 'Его собственный фонд сейчас под давлением пайщиков: ему срочно нужна витринная история успеха.',
      inviteText: '«{nickname}, жду на сорок втором этаже — пятнадцать минут, не больше. У меня срочный вопрос к .solutions».',
      refuse: {
        speech: '«Значит, без нас. Неплохой ход — пока у тебя есть запас на счёте».',
        summary: 'Вы отказались подниматься в Сити. Pendleton остался без витринного актива.',
        fx: { loyalty: 4, hype: 2 },
        setFlag: 'pendleton_neutralized'
      },
      initMeter: (s) => ({
        trust: __charTrust(s, 'angel_shark'),
        leverage: (s.cash >= 1000000 ? 2 : 0) + (s.hype >= 65 ? 1 : 0)
      }),
      turns: {
        start: {
          npcText: (s) => `Без церемоний, {nickname}. Я обещал следить за вашей кассой — и я следил. Мои пайщики ждут отчёт через неделю, а четыре бренда в портфеле я уже закрыл. || ${s.cash >= 900000 ? 'У тебя живой оборот и имя — мне выгодно либо зайти в долю, либо снять старые условия.' : 'Запас денег у тебя тонкий — давай решим это сейчас, пока не стало поздно.'}`,
          choices: [
            { label: 'Поймать его на слабости: потребовать снять все претензии и уйти', delta: { leverage: 2, trust: -1 }, tag: 'push', next: '__resolve__' },
            { label: 'Принять отступной компромисс за тишину и свободу', delta: { trust: 1 }, tag: 'settle', next: '__resolve__' }
          ]
        }
      },
      resolve: (s, dlg) => {
        const tags = dlg.tags || [];
        if (tags.includes('push')) {
          if (dlg.meter.leverage >= 2 || s.loyalty >= 70) {
            return {
              tone: 'good',
              trustDelta: -1,
              respectDelta: 2,
              leverageDelta: -2,
              tensionDelta: -1,
              speech: 'Хватит... Я не готов воевать на глазах у пайщиков. || Ты выиграл этот раунд. Все оговорки сняты — забирай свою свободу.',
              summary: 'Pendleton отступил: кабальные условия и утечки окончательно закрыты.',
              choices: [
                { label: 'Закрыть дверь в Сити навсегда', fx: { loyalty: 8, hype: 6, burnout: -6, dna: { underground: 8 } }, setFlag: 'pendleton_neutralized', clearFlag: ['shark_trap', 'metrics_leaked'] },
                { label: 'Потребовать компенсацию за прошлый ущерб', fx: { cash: 120000, loyalty: 4 }, setFlag: 'pendleton_neutralized', clearFlag: ['shark_trap', 'metrics_leaked'] }
              ]
            };
          }
          return {
            tone: 'bad',
            trustDelta: -2,
            respectDelta: 0,
            leverageDelta: 2,
            frictionDelta: 2,
            speech: 'Блефуешь красиво, но выписка говорит другое. || Пришлось заплатить за выход, раз уж не хватило сил продавить меня.',
            summary: 'Попытка надавить без запаса прочности не сработала — выход обошёлся дорого.',
            choices: [
              { label: 'Выплатить отступные и закрыть риск (−110k ₽)', fx: { cash: -110000, burnout: -3 }, setFlag: 'pendleton_neutralized', clearFlag: ['shark_trap', 'metrics_leaked'] },
              { label: 'Уйти в долг перед фондом и остаться в обойме', fx: { loyalty: -5, hype: -2 }, setFlag: 'shark_trap' }
            ]
          };
        }
        return {
          tone: 'mixed',
          speech: 'Бумага подписана. Больше я не буду дёргать твой бренд до конца сезона. || Береги кассу.',
          summary: 'Дорогой, но чистый выход из истории с инвест-клубом.',
          choices: [
            { label: 'Выплатить отступные и снять риск', fx: { cash: -110000, burnout: -5 }, setFlag: 'pendleton_neutralized', clearFlag: ['shark_trap', 'metrics_leaked'] },
            { label: 'Откупиться долей в корпоративном заказе', fx: { loyalty: -4, hype: -2 }, setFlag: 'pendleton_neutralized', clearFlag: ['shark_trap', 'metrics_leaked'] }
          ]
        };
      }
    },

    {
      id: 'dlg_community_voice_act2',
      charId: 'community_voice',
      act: 2,
      npc: 'Samuel',
      role: 'Лидер фанатского чата · Ночной зин',
      location: 'Двор типографии в центре',
      priority: 76,
      condition: (s) => __char(s, 'community_voice').met && __charBeatsSince(s, 'community_voice') >= 4,
      cause: (s) => __hasFlag(s, 'community_ambassador') ? 'Samuel сверстал фанатский зин про .solutions' : 'Samuel хочет понять, жив ли ещё дух первой партии',
      revealText: 'Работает ночным админом в типографии и давно мечтает сделать фанатский зин про .solutions.',
      inviteText: '«{nickname}, я собрал макет нашего зина в ночной смене. Там все старые дропы и даже наши споры. Глянешь?»',
      refuse: {
        speech: '«Ладно. Я скажу ребятам, что тебе сейчас не до нас».',
        summary: 'Вы не заглянули к Samuel. В чате решили, что основатель вырос и забыл про своих.',
        fx: { loyalty: -6, dna: { underground: -5 } }
      },
      initMeter: (s) => ({
        trust: __charTrust(s, 'community_voice')
      }),
      turns: {
        start: {
          npcText: (s) => {
            const c = __char(s, 'community_voice');
            if (__hasFlag(s, 'community_boycott') || c.lastOutcome === 'bad' || c.trust <= -1) {
              return 'В чате до сих пор гудит после прошлого раза, {nickname}. Я не стал врать людям — я сам эту вещь с первой партии таскаю. || Но я собрал честный макет зина: и победы, и косяки. Поддержишь его открыто или боишься, что все прочитают правду?';
            }
            return 'Я всё ещё таскаю вещь из твоей самой первой партии — ребята в чате меня по ней и знают. || Я собрал макет зина от лица двора: все старые дропы, очереди, даже наши споры. Поддержишь его как есть или побоишься честных отзывов?';
          },
          choices: [
            { label: 'Поддержать печать и оставить в зине даже критику', delta: { trust: 3 }, tag: 'council', next: '__resolve__' },
            { label: 'Выкупить права и сделать глянцевый лукбук под бренд', delta: { trust: -2 }, tag: 'corporate', next: '__resolve__' }
          ]
        }
      },
      resolve: (s, dlg) => {
        if ((dlg.tags || []).includes('council')) {
          return {
            tone: 'good',
            speech: 'Я знал, что ты не сдуешься. || Зин разлетится по дворам за один вечер — а чат станет настоящей стеной за .solutions.',
            summary: 'Совет двора: комьюнити выпустило честный зин и защищает марку.',
            choices: [
              { label: 'Оплатить тираж и раздать постоянным клиентам', fx: { cash: -45000, loyalty: 12, hype: 6, dna: { underground: 10 } }, setFlag: 'samuel_council', clearFlag: 'community_boycott' },
              { label: 'Назначить Samuel хранителем архива бренда', fx: { loyalty: 10, quality: 3, dna: { underground: 8, craft: 4 } }, setFlag: 'samuel_council', clearFlag: 'community_boycott' }
            ]
          };
        }
        return {
          tone: 'bad',
          speech: 'Из архива не делают рекламный буклет, {nickname}. || Зин мы всё равно напечатаем — просто уже без твоего имени на обложке.',
          summary: 'Трещина в ядре: Samuel отстранился от бренда.',
          choices: [
            { label: 'Признать ошибку и отпустить зин в свободное плавание', fx: { loyalty: -4, hype: 3 } },
            { label: 'Настоять на своём и уйти в массовый маркетинг', fx: { cash: 55000, loyalty: -8, dna: { media: 6, underground: -8 } } }
          ]
        };
      }
    },

    {
      id: 'dlg_courier_captain_act2',
      charId: 'courier_captain',
      act: 2,
      npc: 'Daud',
      role: 'Старший курьер · Разговор у мопеда',
      location: 'Гараж на окраине центра',
      priority: 74,
      condition: (s) => __char(s, 'courier_captain').met && __charBeatsSince(s, 'courier_captain') >= 4,
      cause: 'Daud собрал отзывы живых покупателей с ночных доставок',
      revealText: 'Знает в лицо почти каждого постоянного покупателя в центре — и часто передаёт живую обратную связь.',
      inviteText: '«{nickname}, заскочи в гараж на кофе. Я собрал тебе кое-что поважнее графиков — что люди говорят, когда открывают коробку».',
      refuse: {
        speech: '«Окей. Отзывы людей сам потом почитаешь — я своё дело сделал».',
        summary: 'Вы не поехали в гараж. Живая обратная связь с улиц прошла мимо.',
        fx: { loyalty: -3 }
      },
      initMeter: (s) => ({ trust: __charTrust(s, 'courier_captain') }),
      turns: {
        start: {
          npcText: (s) => {
            const c = __char(s, 'courier_captain');
            if (__hasFlag(s, 'courier_strike') || c.lastOutcome === 'bad' || c.trust <= -1) {
              return 'Мы тогда крепко поспорили, {nickname} — но дорогу я не бросил. Просто мои ребята хотят знать заранее, стоит ли им вкладываться. || У меня есть два проверенных парня под ночную линию .solutions. Помиримся делом и берём — или каждый сам за себя?';
            }
            return 'После наших прошлых разговоров я стал слушать людей в дверях — кто что говорит, когда берёт коробку. Радуются качеству, но злятся на задержки. || У меня есть два своих парня, с проверенными мопедами, готовых встать только под .solutions. Берём на линию?';
          },
          choices: [
            { label: 'Взять ребят на постоянную линию и дать честную ставку', delta: { trust: 3 }, tag: 'fleet', next: '__resolve__' },
            { label: 'Оставить как есть, чтобы не раздувать расходы', delta: { trust: -1 }, tag: 'lean', next: '__resolve__' }
          ]
        }
      },
      resolve: (s, dlg) => {
        if ((dlg.tags || []).includes('fleet')) {
          return {
            tone: 'good',
            speech: 'Вот за это тебя и уважают на дороге. || С завтрашнего вечера твои коробки будут лететь по городу быстрее всех.',
            summary: 'Своя ночная линия Daud: очередь тает заметно быстрее.',
            choices: [
              { label: 'Запустить линию и закупить термосумки', fx: { cash: -55000, clearQueue: 15, loyalty: 7, dna: { craft: 4 } }, setFlag: 'daud_fleet', clearFlag: 'courier_strike' },
              { label: 'Записать от них короткий ролик для Telegram', fx: { cash: -35000, hype: 6, loyalty: 8, dna: { media: 5 } }, setFlag: 'daud_fleet', clearFlag: 'courier_strike' }
            ]
          };
        }
        return {
          tone: 'mixed',
          speech: 'Хозяин — барин. Но если очередь снова вырастет, не обижайся на задержки.',
          summary: 'Доставка осталась в прежнем режиме.',
          choices: [
            { label: 'Поблагодарить за честную обратную связь', fx: { loyalty: 3, burnout: -2 } }
          ]
        };
      }
    },

    {
      id: 'dlg_copycat_rival_act2',
      charId: 'copycat_rival',
      act: 2,
      npc: 'Havelock',
      role: 'Бывший однокурсник · Последний разговор',
      location: 'Пустая кухня старого коворкинга',
      priority: 73,
      condition: (s) => __char(s, 'copycat_rival').met && __charBeatsSince(s, 'copycat_rival') >= 5,
      cause: 'У партнёров Havelock закончилось терпение к клон-марке',
      revealText: 'Его марка держится на чужих деньгах: один неудачный дроп — и партнёры закроют его кран.',
      inviteText: '«{nickname}, помнишь, как мы на кухне спорили о крое? Мои инвесторы закрывают проект. Давай без издёвок — поговорим по-человечески».',
      refuse: {
        speech: '«Ну и правильно — зачем старые раны ворошить. Прощай».',
        summary: 'Вы не ответили Havelock. Его марка тихо исчезла без точки в истории.',
        fx: { hype: 2, loyalty: 2 }
      },
      initMeter: (s) => ({ trust: __charTrust(s, 'copycat_rival') }),
      turns: {
        start: {
          npcText: (s) => {
            const c = __char(s, 'copycat_rival');
            if (__hasFlag(s, 'trademark_dispute') || c.lastOutcome === 'bad' || c.trust <= -1) {
              return 'Знаю, я сам всё испортил, когда потянул твои идеи и нарвался на войну. Спонсор всё равно вышел — я проиграл. || У меня остался склад ткани и контакты. Заберёшь с дисконтом и закроем вражду — или просто уйдёшь?';
            }
            return 'Знаю, странно после всего, что я копировал. Я выбрал быстрые деньги — и прогорел, а тебя до сих пор уважают за то, что не свернул. || У меня остался склад хорошей ткани и пара контактов. Можешь забрать с дисконтом и закрыть нашу войну — или уйти, не оглядываясь.';
          },
          choices: [
            { label: 'Закрыть старую обиду и выкупить ткань честно', delta: { trust: 3 }, tag: 'peace', next: '__resolve__' },
            { label: 'Уйти холодно: «Каждый отвечает за свой выбор»', delta: { trust: -1 }, tag: 'cold', next: '__resolve__' }
          ]
        }
      },
      resolve: (s, dlg) => {
        if ((dlg.tags || []).includes('peace')) {
          return {
            tone: 'good',
            speech: 'Спасибо, что не стал добивать. || Ты всегда был сильнее не потому, что громче, а потому, что настоящий.',
            summary: 'Мир с Havelock: конфликт за знак закрыт, склад пополнен хорошей тканью.',
            choices: [
              { label: 'Забрать ткань и закрыть спор за знак', fx: { cash: -45000, quality: 7, loyalty: 6, dna: { craft: 6 } }, setFlag: 'havelock_reconciled', clearFlag: 'trademark_dispute' },
              { label: 'Позвать Havelock на разовую помощь с выкройками', fx: { quality: 5, burnout: -6, loyalty: 4 }, setFlag: 'havelock_reconciled', clearFlag: 'trademark_dispute' }
            ]
          };
        }
        return {
          tone: 'mixed',
          speech: 'Справедливо. Удачи тебе в финале сезона.',
          summary: 'Точка поставлена: ты оставил соперника в прошлом.',
          choices: [
            { label: 'Сосредоточиться только на своём бренде', fx: { hype: 5, loyalty: 3, dna: { underground: 5 } }, clearFlag: 'trademark_dispute' }
          ]
        };
      }
    },

    {
      id: 'dlg_shenzhen_agent_act2',
      charId: 'shenzhen_agent',
      act: 2,
      npc: 'Sokolov',
      role: 'Агент производств · Личный проект',
      location: 'Видеозвонок из ночного ателье в Шэньчжэне',
      priority: 72,
      condition: (s) => __char(s, 'shenzhen_agent').met && __charBeatsSince(s, 'shenzhen_agent') >= 5,
      cause: 'Sokolov запускает собственный архивный проект',
      revealText: 'Сама запускает небольшой архивный проект и ищет в Москве честного партнёра по вкусу.',
      inviteText: '«{nickname}, я сегодня говорю не из склада и не как агент. Есть идея между нами — есть пара минут?»',
      refuse: {
        speech: '«Поняла. Тогда оставим всё строго в цифрах и сроках».',
        summary: 'Вы пропустили звонок. Sokolov оставила отношения строго деловыми.',
        fx: { quality: -1 }
      },
      initMeter: (s) => ({ trust: __charTrust(s, 'shenzhen_agent') }),
      turns: {
        start: {
          npcText: (s) => {
            const c = __char(s, 'shenzhen_agent');
            if (__hasFlag(s, 'customs_hold') || c.lastOutcome === 'bad' || c.trust <= -1) {
              return 'Ладно, без игры: в прошлый раз мы оба обожглись на контроле в Китае. Но сейчас я запускаю не клиентский заказ, а свою маленькую капсулу. || Мне нужен партнёр с вкусом, а не кошелёк. Если поможешь с отбором силуэтов — открою прямой коридор без посредников.';
            }
            return 'Пять лет я таскаю для чужих марок чужие мечты — и устала быть просто удобным агентом в Шэньчжэне. Теперь запускаю свою маленькую капсулу. || Мне нужен партнёр с честным вкусом в Москве. Поможешь с отбором силуэтов — открою тебе прямой коридор мимо посредников.';
          },
          choices: [
            { label: 'Поделиться опытом и закрепить прямой коридор', delta: { trust: 3 }, tag: 'corridor', next: '__resolve__' },
            { label: 'Сказать, что сейчас не до чужих проектов', delta: { trust: -1 }, tag: 'busy', next: '__resolve__' }
          ]
        }
      },
      resolve: (s, dlg) => {
        if ((dlg.tags || []).includes('corridor')) {
          return {
            tone: 'good',
            speech: 'Договорились. Теперь твои партии из Китая пойдут по короткому пути — и без таможенных сюрпризов.',
            summary: 'Прямой коридор Sokolov: быстрее и чище поставки из Шэньчжэня.',
            choices: [
              { label: 'Оформить прямой коридор', fx: { cash: -40000, quality: 6, hype: 5, dna: { craft: 6, avantgarde: 4 } }, setFlag: 'sokolov_corridor', clearFlag: 'customs_hold' },
              { label: 'Обменяться архивными образцами ткани', fx: { quality: 8, loyalty: 4, dna: { craft: 8 } }, setFlag: 'sokolov_corridor', clearFlag: 'customs_hold' }
            ]
          };
        }
        return {
          tone: 'mixed',
          speech: 'Понимаю. Возвращайся к своим срокам — когда освободишься, напиши.',
          summary: 'Деловой нейтралитет сохранён.',
          choices: [
            { label: 'Вернуться к текущему графику', fx: { burnout: -4 } }
          ]
        };
      }
    },

    {
      id: 'dlg_gallery_curator_act2',
      charId: 'gallery_curator',
      act: 2,
      npc: 'Delilah',
      role: 'Куратор арт-галереи · Зимнее биеннале',
      location: 'Закрытый архив галереи',
      priority: 74,
      condition: (s) => __char(s, 'gallery_curator').met && __charBeatsSince(s, 'gallery_curator') >= 5,
      cause: 'Delilah собирает список брендов для зимнего биеннале',
      revealText: 'Ищет для зимнего биеннале независимый бренд, который не боится показать изнанку своей работы.',
      inviteText: '«{nickname}, я спускаюсь в архив на час. Если хочешь увидеть, как мы храним вещи для биеннале — приходи».',
      refuse: {
        speech: '«Хорошо. Место в архиве не пустует — я отдам его другому проекту».',
        summary: 'Вы отказались. Место в архиве биеннале досталось другому проекту.',
        fx: { hype: -2, dna: { avantgarde: -4 } }
      },
      initMeter: (s) => ({ trust: __charTrust(s, 'gallery_curator') }),
      turns: {
        start: {
          npcText: () => 'Для витрины все умеют красиво говорить. Для зимнего биеннале я ищу бренд, который не боится показать черновики, брак и цену своего пути. || Готов передать одну знаковую вещь сезона в постоянный архив галереи — вместе с честными заметками?',
          choices: [
            { label: 'Передать вещь вместе с честными заметками и лекалами', delta: { trust: 3 }, tag: 'archive', next: '__resolve__' },
            { label: 'Отказаться: одежда должна жить на улице, а не под стеклом', delta: { trust: 0 }, tag: 'street', next: '__resolve__' }
          ]
        }
      },
      resolve: (s, dlg) => {
        if ((dlg.tags || []).includes('archive')) {
          return {
            tone: 'good',
            speech: 'Я рада, что мы всё-таки услышали друг друга. || Теперь .solutions останется в истории не только в постах, но и в живом архиве.',
            summary: 'Вещь .solutions принята в постоянный архив Delilah.',
            choices: [
              { label: 'Торжественно закрыть передачу вещи', fx: { loyalty: 9, hype: 7, quality: 5, dna: { avantgarde: 10, craft: 6 } }, setFlag: 'delilah_archive', clearFlag: 'gallery_snub' },
              { label: 'Сделать к архиву камерный тираж для коллекционеров', fx: { cash: 110000, hype: 8, loyalty: 6, dna: { avantgarde: 8 } }, setFlag: 'delilah_archive', clearFlag: 'gallery_snub' }
            ]
          };
        }
        return {
          tone: 'good',
          speech: 'Удивительно, но я уважаю этот ответ. Значит, у тебя действительно есть свой позвоночник.',
          summary: 'Честное расхождение: Delilah уважила твой уличный код.',
          choices: [
            { label: 'Вернуться на улицу с чистой совестью', fx: { loyalty: 8, hype: 5, dna: { underground: 10 } } }
          ]
        };
      }
    },

    // ══════════════════════════════════════════════════════════════════════
    // АКТ 3 — ФИНАЛЫ АРОК ПЕРСОНАЖЕЙ (ПОСЛЕДСТВИЯ ВСЕГО ПУТИ)
    // ══════════════════════════════════════════════════════════════════════
    {
      id: 'dlg_factory_boss_act3',
      charId: 'factory_boss',
      act: 3,
      npc: 'Buzzer',
      role: 'Технолог цеха',
      location: 'Раскройный стол, поздняя смена',
      priority: 82,
      condition: (s) => __char(s, 'factory_boss').met && __charArc(s, 'factory_boss') >= 2 && __charBeatsSince(s, 'factory_boss') >= 6,
      inviteText: '«{nickname}, стол пустой, лампа одна горит. Я сшил один эталон — без твоего слова дальше не сдвинусь. Приезжай».',
      refuse: {
        speech: '«Ну, значит, сам с собой кофе допью. А мастерам скажу, чтобы больше не ждали».',
        summary: 'Вы не приехали на финал цеха. Buzzer закрыл доступ к своим мастерам.',
        fx: { quality: -4, loyalty: -2 },
        setFlag: 'buzzer_blacklisted'
      },
      initMeter: (s) => ({ trust: __charTrust(s, 'factory_boss'), respect: __charRespect(s, 'factory_boss'), tension: __charFriction(s, 'factory_boss') }),
      turns: {
        start: {
          npcText: (s) => {
            const knowsDaughter = __charRevealed(s, 'factory_boss', 'дочь');
            if (__charTrust(s, 'factory_boss') >= 2 || __hasFlag(s, 'buzzer_legacy')) {
              return knowsDaughter
                ? 'Приезжала моя из Питера — покрутила твою вещь, вывернула наизнанку и впервые сказала: «Пап, они не врут». || Знаешь, я старый пёс, мне много не надо. Передаю тебе лучшую линию на весь цикл — подпишем авторский ярлык с цехом?'
                : 'Держи в руках, чувствуешь вес? Двадцать лет я ждал, чтобы кто-то не экономил на нитке, когда никто не смотрит. || Передаю тебе лучшую линию на весь цикл — подпишем авторский ярлык с цехом?';
            }
            return 'Мы оба устали от обходных манёвров. Садись, кофе сегодня крепче обычного. || Скажи прямо, без красивых фраз: ты строишь вещь, которую не стыдно носить, или просто гонишь оборот?';
          },
          choices: [
            { label: 'Подписать авторскую линию и разделить имя с мастерами', delta: { trust: 3, respect: 2, tension: -2 }, tag: 'master', next: '__resolve__' },
            { label: 'Попросить снизить планку ради скорости и тиража', delta: { trust: -3, respect: -2, tension: 3 }, tag: 'rush', next: '__resolve__' }
          ]
        }
      },
      resolve: (s, dlg) => {
        if ((dlg.tags || []).includes('master')) {
          if (!__hasFlag(s, 'buzzer_split')) {
            return {
              tone: 'good',
              trustDelta: 3,
              respectDelta: 2,
              tensionDelta: -2,
              speech: 'Чёрт тебя побери, не зря я тебе нервы трепал. || Двадцать лет ждал услышать это не в интервью, а у моего стола. Всё — теперь .solutions здесь как родная марка.',
              summary: 'Buzzer закрепил авторскую линию .solutions: качество и стабильность цеха выросли навсегда.',
              choices: [
                { label: 'Зафиксировать авторскую линию на все дропы', fx: { quality: 8, loyalty: 6, dna: { craft: 10 } }, setFlag: 'buzzer_master_line', clearFlag: 'buzzer_split' },
                { label: 'Запустить лимитированный эталон в пошив (−60k ₽)', fx: { cash: -60000, quality: 10, hype: 6, dna: { craft: 12 } }, setFlag: 'buzzer_master_line', clearFlag: 'buzzer_split' }
              ]
            };
          }
          return {
            tone: 'mixed',
            trustDelta: 1,
            respectDelta: 1,
            tensionDelta: -1,
            speech: 'Поздно, конечно, но хоть честно пришёл. После нашего разрыва я не могу сразу отдать тебе главный стол — давай начнём с малого и без пафоса.',
            summary: 'После старого разрыва Buzzer не открыл авторскую линию сразу, но дал шанс на мир.',
            choices: [
              { label: 'Оплатить пробную серию и вернуть доверие (−65k ₽)', fx: { cash: -65000, quality: 5, loyalty: 3 }, clearFlag: 'buzzer_split' },
              { label: 'Оставить сухое сотрудничество без обещаний', fx: { quality: 2 }, setFlag: 'buzzer_split' }
            ]
          };
        }
        return {
          tone: 'bad',
          trustDelta: -3,
          respectDelta: -2,
          tensionDelta: 3,
          speech: 'Вот и весь сказ. Убираю твои лекала с главного стола. || В этом городе цеха друг с другом кофе пьют — дальше тебе будет тяжелее.',
          summary: 'Разрыв вышел наружу: цеха РФ стали относиться к бренду жёстче.',
          choices: [
            { label: 'Принять удар и искать другой путь', fx: { quality: -6, cash: 55000, dna: { craft: -6 } }, setFlag: 'buzzer_blacklisted', clearFlag: 'factory_ally' },
            { label: 'Попытаться закрыть обиду премией цеху (−85k ₽)', fx: { cash: -85000, quality: 2 }, setFlag: 'buzzer_split' }
          ]
        };
      }
    },

    {
      id: 'dlg_reseller_broker_act3',
      charId: 'reseller_broker',
      act: 3,
      npc: 'Slackjaw',
      role: 'Серый байер · Точка выхода',
      location: 'Закрытый склад на Бауманской',
      priority: 81,
      condition: (s) => __char(s, 'reseller_broker').met && __charArc(s, 'reseller_broker') >= 2 && __charBeatsSince(s, 'reseller_broker') >= 6,
      cause: 'Slackjaw решает, выйти ли из серого рынка в легальный архив или уйти в войну',
      inviteText: '«{nickname}, нашёл твою первую вещь в вакууме. Последний разговор в этом сезоне — без скриншотов».',
      refuse: {
        speech: '«Ну, значит, остаюсь в серой зоне. Не жалуйся, когда боты снова зайдут на твой дроп».',
        summary: 'Вы проигнорировали финал с Slackjaw. Его сетки усилили давление на ваши дропы.',
        fx: { hype: -3, loyalty: -2 },
        setFlag: 'slackjaw_syndicate'
      },
      initMeter: (s) => ({ trust: __charTrust(s, 'reseller_broker') }),
      turns: {
        start: {
          npcText: (s) => {
            const knowsCollector = __charRevealed(s, 'reseller_broker', 'коллекционирует');
            return knowsCollector
              ? 'Всё, сезон на финише. Ты видел, что я дома храню ранние вещи маленьких марок — я устал жить в серых чатах и хочу чистый архивный проект. || Берёшь меня к себе инсайдером на светлую сторону — или оставим вторичку джунглями?'
              : 'Всё, сезон на финише. Я устал жить в серых чатах со скринами — хочу чистый архивный проект с нормальным именем. || Берёшь меня к себе инсайдером на светлую сторону — или оставим вторичку джунглями, где каждый сам за себя?';
          },
          choices: [
            { label: 'Принять Slackjaw как легального архивного куратора', delta: { trust: 3 }, tag: 'insider', next: '__resolve__' },
            { label: 'Сказать в лицо: серым игрокам в нашем круге нет места', delta: { trust: -3 }, tag: 'war', next: '__resolve__' }
          ]
        }
      },
      resolve: (s, dlg) => {
        if ((dlg.tags || []).includes('insider')) {
          if (__charTrust(s, 'reseller_broker') >= 0) {
            return {
              tone: 'good',
              trustDelta: 3,
              respectDelta: 2,
              leverageDelta: -1,
              tensionDelta: -2,
              speech: 'Думал, не услышу этого от основателя. || С сегодняшнего дня я сливаю тебе координаты всех бот-сеток раньше, чем они выйдут на дроп.',
              summary: 'Slackjaw перешёл на вашу сторону как легальный архивный куратор.',
              choices: [
                { label: 'Закрепить его за защитой дропов и архивом', fx: { hype: 7, loyalty: 4, botShield: true, dna: { underground: 6, media: 4 } }, setFlag: 'slackjaw_insider', clearFlag: 'slackjaw_enemy' },
                { label: 'Выкупить его коллекцию под ресейл-архив', fx: { cash: -75000, hype: 10, loyalty: 6 }, setFlag: 'slackjaw_insider', clearFlag: 'slackjaw_enemy' }
              ]
            };
          }
          return {
            tone: 'mixed',
            trustDelta: 1,
            respectDelta: 1,
            leverageDelta: 1,
            tensionDelta: -1,
            speech: 'Смело зовёшь — после всего, что между нами было. Я не верю в сказки с первого раза, но давай попробуем на испытательный срок.',
            summary: 'Из-за прошлого недоверия Slackjaw согласился лишь на осторожное сотрудничество.',
            choices: [
              { label: 'Дать ему испытательный доступ к защите дропа (−40k ₽)', fx: { cash: -40000, botShield: true, hype: 4 }, clearFlag: 'slackjaw_enemy' },
              { label: 'Не платить авансом — пусть докажет делом', fx: { hype: 2, loyalty: 2 } }
            ]
          };
        }
        return {
          tone: 'bad',
          trustDelta: -3,
          respectDelta: -1,
          leverageDelta: 2,
          frictionDelta: 3,
          betrayed: true,
          exposed: true,
          tensionDelta: 3,
          speech: 'Чистоплюйство всегда дороже прайса. || Тогда смотри на свои следующие дропы внимательно — мои люди знают, когда открывается корзина.',
          summary: 'Slackjaw объявил негласную войну ботами против .solutions.',
          choices: [
            { label: 'Принять вызов — мы не продаёмся перекупам', fx: { loyalty: 8, hype: -2, dna: { underground: 10 } }, setFlag: 'slackjaw_syndicate' },
            { label: 'Экстренно усилить анти-бот контур', fx: { cash: -65000, loyalty: 5, botShield: true } }
          ]
        };
      }
    },

    {
      id: 'dlg_zine_editor_act3',
      charId: 'zine_editor',
      act: 3,
      npc: 'Billie',
      role: 'Редактор медиа · Финальная глава',
      location: 'Типография, ночная вёрстка',
      priority: 81,
      condition: (s) => __char(s, 'zine_editor').met && __charArc(s, 'zine_editor') >= 2 && __charBeatsSince(s, 'zine_editor') >= 6,
      cause: 'Billie сдаёт в печать финальную главу своей книги о независимых студиях',
      inviteText: '«{nickname}, завтра сдача в типографию. Последний шанс решить, какая правда о .solutions уйдёт в печать».',
      refuse: {
        speech: '«Молчание перед печатью — твоё право. Но книга выходит завтра без правок».',
        summary: 'Вы не пришли на вычитку. Billie сдала материал в жёсткой редакции без ваших правок.',
        fx: { hype: -4, loyalty: -4 },
        setFlag: 'billie_expose'
      },
      initMeter: (s) => ({ trust: __charTrust(s, 'zine_editor') }),
      turns: {
        start: {
          npcText: (s) => __hasFlag(s, 'took_bank_b2b') || __hasFlag(s, 'invested')
            ? 'У меня на руках все твои компромиссы этого сезона — не в обиду, это моя работа в независимом медиа. Я не хочу тебя топить, но врать читателям не стану. || Дашь честный комментарий, зачем тебе были чужие деньги?'
            : 'Ты прошёл этот сезон почти без большой лжи — для моей книги про независимые студии это редкость. Хочу отдать .solutions финальную главу. || Разрешишь напечатать и провалы, и бессонные ночи?',
          choices: [
            { label: 'Отдать полную правду — со шрамами, цифрами и выводами', delta: { trust: 3 }, tag: 'truth', next: '__resolve__' },
            { label: 'Потребовать вырезать острые углы и оставить глянец', delta: { trust: -3 }, tag: 'spin', next: '__resolve__' }
          ]
        }
      },
      resolve: (s, dlg) => {
        if ((dlg.tags || []).includes('truth')) {
          return {
            tone: 'good',
            speech: 'Вот ради таких разговоров я и ушла из холдинга. || Эта глава станет ориентиром для тех, кто завтра откроет свою первую студию.',
            summary: 'Финальная глава книги Billie сделала .solutions символом честной сцены.',
            choices: [
              { label: 'Принять выход книги без правок', fx: { hype: 10, loyalty: 10, dna: { media: 10, underground: 6 } }, setFlag: 'billie_book_chapter', clearFlag: 'critical_article' },
              { label: 'Напечатать тираж вместе с архивным дропом', fx: { cash: -45000, hype: 12, loyalty: 8, dna: { media: 12 } }, setFlag: 'billie_book_chapter', clearFlag: 'critical_article' }
            ]
          };
        }
        return {
          tone: 'bad',
          speech: 'Ты только что повторил слова всех тех, от кого я сбежала. || Книга выйдет завтра — и в ней будет именно та правда, которую ты пытался вырезать.',
          summary: 'Вышло жёсткое расследование Billie о компромиссах бренда.',
          choices: [
            { label: 'Промолчать и переждать волну', fx: { hype: -5, loyalty: -6, dna: { media: -8 } }, setFlag: 'billie_expose' },
            { label: 'Ответить честным письмом в своём канале', fx: { loyalty: 2, hype: -2, burnout: 6 } }
          ]
        };
      }
    },

    {
      id: 'dlg_lead_designer_act3',
      charId: 'lead_designer',
      act: 3,
      npc: 'Piero',
      role: 'Старший дизайнер · Разговор на равных',
      location: 'Пустая студия на рассвете',
      priority: 83,
      condition: (s) => __char(s, 'lead_designer').met && __charArc(s, 'lead_designer') >= 2 && __charBeatsSince(s, 'lead_designer') >= 6,
      cause: 'Piero положил на стол свой ночной экспериментальный альбом',
      inviteText: '«{nickname}, я в студии с шести утра. Пора решить честно: мы строим твою студию — или нашу?»',
      refuse: {
        speech: '«Ты не пришёл даже утром. Значит, ответ я уже получил — я ухожу».',
        summary: 'Вы не пришли на рассветный разговор. Piero собрал макеты и ушёл в сольный проект.',
        fx: { quality: -5, burnout: 8 },
        setFlag: 'piero_departed'
      },
      initMeter: (s) => ({ trust: __charTrust(s, 'lead_designer') }),
      turns: {
        start: {
          npcText: (s) => {
            const knowsAlbum = __charRevealed(s, 'lead_designer', 'альбом');
            return knowsAlbum
              ? 'Шесть утра, кофе остыл. Ты уже видел мой ночной альбом — и знаешь, что мне больше не нужны просто премии. || Моё имя стоит рядом с .solutions как соавтора — или я забираю альбом и ухожу строить своё?'
              : 'Шесть утра, кофе остыл. Я весь сезон молча переводил твои голосовые в живой крой — и мне больше не нужны просто премии. || Моё имя стоит рядом с .solutions как соавтора — или я ухожу строить своё?';
          },
          choices: [
            { label: 'Дать Piero равный творческий голос и подпись на ярлыке', delta: { trust: 3 }, tag: 'colead', next: '__resolve__' },
            { label: 'Предложить надбавку, но оставить всё решение за собой', delta: { trust: -3 }, tag: 'boss', next: '__resolve__' }
          ]
        }
      },
      resolve: (s, dlg) => {
        if ((dlg.tags || []).includes('colead')) {
          if (s.burnout < 85) {
            return {
              tone: 'good',
              trustDelta: 3,
              respectDelta: 2,
              frictionDelta: -2,
              tensionDelta: -2,
              speech: 'Я впервые не хочу закрывать блокнот под утро. || Теперь мы делаем силуэт, за который не стыдно будет через десять лет.',
              summary: 'Piero стал творческим со-лидером .solutions: качество и устойчивость команды выросли.',
              choices: [
                { label: 'Подписать творческое соавторство', fx: { quality: 9, burnout: -12, loyalty: 6, dna: { avantgarde: 8, craft: 6 } }, setFlag: 'piero_colead', clearFlag: 'patterns_stolen' },
                { label: 'Сразу пустить его альбом в следующий тираж', fx: { cash: -55000, quality: 10, hype: 7, burnout: -8 }, setFlag: 'piero_colead', clearFlag: 'patterns_stolen' }
              ]
            };
          }
          return {
            tone: 'mixed',
            trustDelta: 1,
            respectDelta: 1,
            frictionDelta: 0,
            tensionDelta: 0,
            speech: 'Я слышу, что ты хочешь дать мне место — правда. Но мы оба выжаты в ноль. Я останусь, если реально сбавим темп, иначе меня просто не хватит.',
            summary: 'Из-за критического выгорания Piero согласился на соавторство лишь условно.',
            choices: [
              { label: 'Срочно разгрузить студию (−35k ₽)', fx: { cash: -35000, burnout: -20, quality: 4 }, clearFlag: 'patterns_stolen' },
              { label: 'Отложить подпись, пока не спадёт завал', fx: { burnout: -6, quality: 1 } }
            ]
          };
        }
        return {
          tone: 'bad',
          trustDelta: -3,
          respectDelta: -2,
          frictionDelta: 3,
          tensionDelta: 3,
          speech: 'Ты так и не понял, зачем я здесь остался. || Я доделаю текущие лекала и заберу свой альбом. Удачи в одного.',
          summary: 'Piero покинул студию: команда потеряла опору, усталость растёт быстрее.',
          choices: [
            { label: 'Отпустить без скандала', fx: { quality: -5, burnout: 10, cash: 30000 }, setFlag: 'piero_departed', clearFlag: 'designer_loyal' },
            { label: 'Нанять нового дизайнера на замену', fx: { cash: -95000, addDesigners: 1, burnout: 5 } }
          ]
        };
      }
    },

    {
      id: 'dlg_angel_shark_act3',
      charId: 'angel_shark',
      act: 3,
      npc: 'Pendleton',
      role: 'Партнёр фонда · Большая ставка',
      location: 'Переговорная, 42-й этаж',
      priority: 80,
      condition: (s) => __char(s, 'angel_shark').met && __charArc(s, 'angel_shark') >= 2 && __charBeatsSince(s, 'angel_shark') >= 7,
      cause: 'Пайщики фонда требуют от Pendleton финального решения по .solutions',
      inviteText: '«{nickname}, завтра совет пайщиков. Мне нужен твой окончательный ответ — в цифрах».',
      refuse: {
        speech: '«Тишина перед советом — самый дорогой ответ. Я предупрежу подрядчиков».',
        summary: 'Вы оставили Pendleton без ответа. Фонд начал давить на ваших подрядчиков.',
        fx: { cash: -40000, hype: -2 },
        setFlag: 'pendleton_burned'
      },
      initMeter: (s) => ({ trust: __charTrust(s, 'angel_shark') }),
      turns: {
        start: {
          npcText: (s) => {
            const knowsPressure = __charRevealed(s, 'angel_shark', 'пайщиков');
            const closedBefore = __hasFlag(s, 'pendleton_neutralized');
            const prefix = closedBefore
              ? 'Ты уже однажды закрыл передо мной дверь — знаю. Но завтра совет пайщиков, и из шести брендов в моём портфеле только твой ещё дышит.'
              : knowsPressure
              ? 'Скажу впервые без позы: ты знаешь, что пайщики давят на фонд, а из шести брендов только твой ещё дышит.'
              : 'Скажу впервые без позы: из шести брендов в моём портфеле только твой ещё дышит. Пайщики ждут финальную строку завтра.';
            return `${prefix} || Возьмёшь большое инвест-плечо на честных условиях — или закрываем дверь навсегда?`;
          },
          choices: [
            { label: 'Подписать партнёрство: масштаб за счёт доли и дисциплины', delta: { trust: 2 }, tag: 'partner', next: '__resolve__' },
            { label: 'Отказаться и остаться полностью независимым брендом', delta: { trust: -2 }, tag: 'solo', next: '__resolve__' }
          ]
        }
      },
      resolve: (s, dlg) => {
        if ((dlg.tags || []).includes('partner')) {
          return {
            tone: 'mixed',
            trustDelta: 2,
            respectDelta: 2,
            leverageDelta: 2,
            tensionDelta: 0,
            speech: 'Я уважаю людей, которые умеют считать, когда горят глаза. || Деньги придут сегодня. Спрос тоже. Но контроль за расходами теперь жёстче.',
            summary: 'Заключён большой альянс с Pendleton: крупный кэш и спрос ценой более высоких расходов.',
            choices: [
              { label: 'Принять транш 260k ₽ и план роста', fx: { cash: 260000, hype: 6, loyalty: -3, dna: { media: 8, underground: -6 } }, setFlag: 'pendleton_partner', clearFlag: ['shark_trap', 'metrics_leaked'] },
              { label: 'Взять умеренную линию 140k ₽ без шума', fx: { cash: 140000, quality: 4, loyalty: 0 }, setFlag: 'pendleton_partner', clearFlag: ['shark_trap', 'metrics_leaked'] }
            ]
          };
        }
        return {
          tone: 'good',
          speech: 'Ты упрямее всех, кого я встречал. || Завидую — честно. Мои двери закрыты, зато твой бренд остаётся только твоим.',
          summary: 'Вы окончательно закрыли тему фонда и сохранили полный суверенитет.',
          choices: [
            { label: 'Закрыть контрактную дверь чисто', fx: { loyalty: 9, hype: 5, dna: { underground: 10 } }, setFlag: 'pendleton_neutralized', clearFlag: ['shark_trap', 'metrics_leaked'] },
            { label: 'Ответить жёстким манифестом независимости', fx: { loyalty: 11, hype: 8, cash: -25000, dna: { underground: 12 } }, setFlag: 'pendleton_neutralized', clearFlag: ['shark_trap', 'metrics_leaked'] }
          ]
        };
      }
    },

    {
      id: 'dlg_community_voice_act3',
      charId: 'community_voice',
      act: 3,
      npc: 'Samuel',
      role: 'Лидер чата · Печать зина',
      location: 'Ночной зал типографии',
      priority: 81,
      condition: (s) => __char(s, 'community_voice').met && __charArc(s, 'community_voice') >= 2 && __charBeatsSince(s, 'community_voice') >= 6,
      cause: 'Samuel сверстал первый фанатский зин про историю .solutions',
      inviteText: '«{nickname}, первый макет зина готов — краска ещё пахнет. Реши, печатаем на всех или закрываем чат?»',
      refuse: {
        speech: '«Понял. Значит, этот зин уже не про нас — а про то, как ты ушёл в сторону».',
        summary: 'Вы не поддержали зин. В фан-чате начался тихий раскол.',
        fx: { loyalty: -7, hype: -3 },
        setFlag: 'samuel_schism'
      },
      initMeter: (s) => ({ trust: __charTrust(s, 'community_voice') }),
      turns: {
        start: {
          npcText: () => 'Я собрал в этом зине сто писем людей из нашего чата — тех, кто реально носит твои вещи каждый день. || Если напечатаем без цензуры, это станет нашей общей историей. Печатаем?',
          choices: [
            { label: 'Оплатить тираж и подписать благодарность каждому автору', delta: { trust: 3 }, tag: 'print', next: '__resolve__' },
            { label: 'Остановить печать: не хотим выносить внутреннюю кухню', delta: { trust: -3 }, tag: 'stop', next: '__resolve__' }
          ]
        }
      },
      resolve: (s, dlg) => {
        if ((dlg.tags || []).includes('print')) {
          return {
            tone: 'good',
            speech: 'Я сейчас чуть не разбил клавиатуру от радости. || Это уже не просто магазин — это живое комьюнити.',
            summary: 'Фанатский зин Samuel ушёл в печать и сплотил аудиторию вокруг бренда.',
            choices: [
              { label: 'Оплатить полный тираж (50k ₽)', fx: { cash: -50000, loyalty: 12, hype: 9, dna: { underground: 10, media: 6 } }, setFlag: 'samuel_zine_press', clearFlag: 'community_boycott' },
              { label: 'Раздать цифровую версию и номерной спецтираж', fx: { cash: -20000, loyalty: 9, hype: 7, dna: { underground: 8 } }, setFlag: 'samuel_zine_press', clearFlag: 'community_boycott' }
            ]
          };
        }
        return {
          tone: 'bad',
          speech: 'Понял. Значит, наши истории нужны только когда надо продать тираж. || Я закреплю это в чате честно.',
          summary: 'В фанатском ядре произошёл раскол: часть постоянных покупателей ушла.',
          choices: [
            { label: 'Пережить раскол и не спорить', fx: { loyalty: -8, hype: -4, dna: { underground: -8 } }, setFlag: 'samuel_schism' },
            { label: 'Запустить открытую сессию вопросов-ответов', fx: { burnout: 8, loyalty: 1 } }
          ]
        };
      }
    },

    {
      id: 'dlg_courier_captain_act3',
      charId: 'courier_captain',
      act: 3,
      npc: 'Daud',
      role: 'Старший курьер · Ночная гильдия',
      location: 'Гараж на Яузе, полночь',
      priority: 79,
      condition: (s) => __char(s, 'courier_captain').met && __charArc(s, 'courier_captain') >= 2 && __charBeatsSince(s, 'courier_captain') >= 6,
      cause: 'Daud предлагает закрепить постоянную ночную линию под .solutions',
      inviteText: '«{nickname}, сезон на излёте. Ребята спрашивают: остаёмся одной семьёй или разъезжаемся по чужим заказам?»',
      refuse: {
        speech: '«Ясно. Ребят я не держу — найдём тех, кто ценит тех, кто возит под дождём».',
        summary: 'Вы отмахнулись. Часть опытных курьеров ушла к конкурентам.',
        fx: { loyalty: -4 },
        setFlag: 'daud_exodus'
      },
      initMeter: (s) => ({ trust: __charTrust(s, 'courier_captain') }),
      turns: {
        start: {
          npcText: () => 'Шесть проверенных парней — не курьеры на один вечер, а люди, которые знают каждый двор и не ноют под дождём. || Даёшь нам понятную ставку и голос по срокам — закроем доставку на весь следующий цикл.',
          choices: [
            { label: 'Создать ночную гильдию доставки .solutions', delta: { trust: 3 }, tag: 'guild', next: '__resolve__' },
            { label: 'Сократить линию и отдать всё на поток сервисам', delta: { trust: -3 }, tag: 'cut', next: '__resolve__' }
          ]
        }
      },
      resolve: (s, dlg) => {
        if ((dlg.tags || []).includes('guild')) {
          return {
            tone: 'good',
            speech: 'Вот за это и стоит возить заказы под дождём. || Пока я на руле — ни один покупатель не останется без пакета.',
            summary: 'Сформирована ночная гильдия Daud: доставка стала быстрее и дешевле.',
            choices: [
              { label: 'Оформить гильдию и добавить мопед', fx: { cash: -65000, addMopeds: 1, loyalty: 7, hype: 4 }, setFlag: 'daud_night_guild', clearFlag: 'courier_strike' },
              { label: 'Подписать твёрдый договор с командой', fx: { cash: -30000, loyalty: 6, clearQueue: 35 }, setFlag: 'daud_night_guild', clearFlag: 'courier_strike' }
            ]
          };
        }
        return {
          tone: 'bad',
          speech: 'Хозяин — барин. Ребят я не брошу, уйдём в другое место. || Удачи с обезличенными коробками.',
          summary: 'Опытные курьеры покинули линию: пропускная способность упала.',
          choices: [
            { label: 'Перейти на дешёвый поток', fx: { cash: 45000, loyalty: -5 }, setFlag: 'daud_exodus' },
            { label: 'Компенсировать смену бонусом', fx: { cash: -40000, loyalty: 1 } }
          ]
        };
      }
    },

    {
      id: 'dlg_copycat_rival_act3',
      charId: 'copycat_rival',
      act: 3,
      npc: 'Havelock',
      role: 'Бывший однокурсник · Последний выбор',
      location: 'Крыша парковки, старый двор',
      priority: 79,
      condition: (s) => __char(s, 'copycat_rival').met && __charArc(s, 'copycat_rival') >= 2 && __charBeatsSince(s, 'copycat_rival') >= 6,
      cause: 'Партнёры Havelock закрывают его проект — он стоит на распутье',
      inviteText: '«{nickname}, мой спонсор выходит. Я больше не хочу воевать. Встретимся там, где спорили на первом курсе?»',
      refuse: {
        speech: '«Не хочешь говорить по-человечески? Тогда поговорим через юристов».',
        summary: 'Вы отказались встречаться. Havelock подал встречный иск из принципа.',
        fx: { cash: -55000, hype: -3 },
        setFlag: 'havelock_court_war'
      },
      initMeter: (s) => ({ trust: __charTrust(s, 'copycat_rival') }),
      turns: {
        start: {
          npcText: () => 'Всё, спонсор ушёл. Я проиграл эту гонку, и мне не стыдно это сказать вслух — стыдно было бы просто копировать тебя дальше. || Забираешь мой опыт и людей в честный альянс — или добьём друг друга в судах?',
          choices: [
            { label: 'Пожать руку и объединить лучшие наработки', delta: { trust: 3 }, tag: 'merge', next: '__resolve__' },
            { label: 'Добить юридически, чтобы закрыть вопрос навсегда', delta: { trust: -3 }, tag: 'sue', next: '__resolve__' }
          ]
        }
      },
      resolve: (s, dlg) => {
        if ((dlg.tags || []).includes('merge')) {
          return {
            tone: 'good',
            speech: 'Странно, но стало впервые легко дышать. || Будем делать своё, как когда-то на кухне.',
            summary: 'Старый конфликт перерос в альянс с Havelock: бренд усилился и в спросе, и в крое.',
            choices: [
              { label: 'Закрыть споры и открыть совместную линию', fx: { quality: 6, hype: 6, loyalty: 5, dna: { craft: 6, underground: 4 } }, setFlag: 'havelock_merged', clearFlag: 'trademark_dispute' },
              { label: 'Помочь ему перезапуститься под вашим крылом', fx: { cash: -40000, quality: 8, hype: 8 }, setFlag: 'havelock_merged', clearFlag: 'trademark_dispute' }
            ]
          };
        }
        return {
          tone: 'bad',
          speech: 'Значит, ты стал ровно тем, против чего мы оба начинали. || Встретимся в бумагах.',
          summary: 'Началась затяжная судебная война за знак: растут расходы и падает спрос.',
          choices: [
            { label: 'Идти в суд до конца', fx: { cash: -70000, hype: -4, loyalty: -3 }, setFlag: 'havelock_court_war' },
            { label: 'Уйти в мировое соглашение со скидкой', fx: { cash: -35000, loyalty: 2 } }
          ]
        };
      }
    },

    {
      id: 'dlg_shenzhen_agent_act3',
      charId: 'shenzhen_agent',
      act: 3,
      npc: 'Sokolov',
      role: 'Агент Шэньчжэня · Прямая капсула',
      location: 'Видеозвонок из шоурума ткани',
      priority: 79,
      condition: (s) => __char(s, 'shenzhen_agent').met && __charArc(s, 'shenzhen_agent') >= 2 && __charBeatsSince(s, 'shenzhen_agent') >= 6,
      cause: 'Sokolov запускает собственный архивный лейбл и зовёт .solutions в партнёры',
      inviteText: '«{nickname}, мой личный проект готов. Я хочу, чтобы первый тираж вышел с вашим кодом».',
      refuse: {
        speech: '«Твой выбор. Я закрываю прямой слот на юге — удачи с локальным пошивом».',
        summary: 'Вы отказались от совместной капсулы. Южный канал закрылся для .solutions.',
        fx: { quality: -3 },
        setFlag: 'sokolov_embargo'
      },
      initMeter: (s) => ({ trust: __charTrust(s, 'shenzhen_agent') }),
      turns: {
        start: {
          npcText: () => 'Я устала быть просто удобным агентом между фабрикой в Шэньчжэне и Москвой. Моя капсула готова. || Запустим совместную вещь с открытыми лекалами — или оставим всё на уровне сухих контрактов?',
          choices: [
            { label: 'Запустить совместную капсулу с Sokolov', delta: { trust: 3 }, tag: 'cobrand', next: '__resolve__' },
            { label: 'Разорвать канал и оставить производство только в РФ', delta: { trust: -2 }, tag: 'embargo', next: '__resolve__' }
          ]
        }
      },
      resolve: (s, dlg) => {
        if ((dlg.tags || []).includes('cobrand')) {
          return {
            tone: 'good',
            trustDelta: 3,
            respectDelta: 2,
            leverageDelta: -1,
            tensionDelta: -2,
            speech: 'Я рада, что поверила в твой вкус. || В Шэньчжэне теперь твоё имя открывает двери, которые обычно закрыты.',
            summary: 'Вышла совместная капсула с Sokolov: качество в Китае и международный интерес выросли.',
            choices: [
              { label: 'Закрепить партнёрство и стандарт YKK', fx: { quality: 7, hype: 8, cash: -55000, dna: { avantgarde: 8, craft: 6 } }, setFlag: 'sokolov_co_brand', clearFlag: 'customs_hold' },
              { label: 'Вывести капсулу ограниченным предзаказом', fx: { cash: 65000, hype: 7, quality: 5 }, setFlag: 'sokolov_co_brand', clearFlag: 'customs_hold' }
            ]
          };
        }
        return {
          tone: 'mixed',
          trustDelta: -2,
          respectDelta: 0,
          frictionDelta: 2,
          tensionDelta: 2,
          speech: 'Понятно. Значит, наши пути расходятся здесь. || Контейнеры в этом сезоне пойдут дольше.',
          summary: 'Южный канал закрылся: Китай стал медленнее, но свой цех дышит свободнее.',
          choices: [
            { label: 'Окончательно сосредоточиться на РФ', fx: { loyalty: 5, quality: 2, dna: { craft: 6 } }, setFlag: 'sokolov_embargo' },
            { label: 'Попробовать пересобрать логистику', fx: { cash: -40000 } }
          ]
        };
      }
    },

    {
      id: 'dlg_gallery_curator_act3',
      charId: 'gallery_curator',
      act: 3,
      npc: 'Delilah',
      role: 'Куратор · Открытие биеннале',
      location: 'Главный зал галереи перед открытием',
      priority: 81,
      condition: (s) => __char(s, 'gallery_curator').met && __charArc(s, 'gallery_curator') >= 2 && __charBeatsSince(s, 'gallery_curator') >= 6,
      cause: 'Delilah защитила заявку .solutions перед попечительским советом биеннале',
      inviteText: '«{nickname}, свет выставлен, зал пустой. Решение за тобой — заходим на биеннале или уходим в тень?»',
      refuse: {
        speech: '«Я рисковала своим именем ради тебя, а ты просто не пришёл. Дверь закрыта».',
        summary: 'Вы не приехали на открытие. Кураторский круг закрыл двери.',
        fx: { hype: -4 },
        setFlag: 'delilah_exile'
      },
      initMeter: (s) => ({ trust: __charTrust(s, 'gallery_curator') }),
      turns: {
        start: {
          npcText: () => 'Совет галереи спорил три часа. Я поставила свою репутацию на то, что .solutions — не поза, а настоящее высказывание. || Готов показать в главном зале не только вещи, но и честную цену этого сезона?',
          choices: [
            { label: 'Принять зал и показать живую изнанку студии', delta: { trust: 3 }, tag: 'biennale', next: '__resolve__' },
            { label: 'Отказаться в последний момент — искусство не для отчётов', delta: { trust: -2 }, tag: 'walk', next: '__resolve__' }
          ]
        }
      },
      resolve: (s, dlg) => {
        if ((dlg.tags || []).includes('biennale')) {
          return {
            tone: 'good',
            speech: 'Я рада, что рискнула именно ради тебя. || Сегодня о .solutions говорят те, кто обычно не замечает уличную одежду.',
            summary: 'Триумф на зимнем биеннале Delilah: бренд получил культурный статус и рост спроса.',
            choices: [
              { label: 'Открыть экспозицию и закрепить статус', fx: { hype: 12, loyalty: 9, quality: 5, dna: { avantgarde: 12, craft: 6 } }, setFlag: 'delilah_biennale', clearFlag: 'gallery_snub' },
              { label: 'Выпустить к открытию архивный релиз', fx: { cash: 125000, hype: 10, loyalty: 7 }, setFlag: 'delilah_biennale', clearFlag: 'gallery_snub' }
            ]
          };
        }
        return {
          tone: 'bad',
          speech: 'Ты только что подставил человека, который открыл тебе главную дверь. || На этом наши дороги закрыты.',
          summary: 'Изгнание из арт-круга: часть культурной аудитории отвернулась.',
          choices: [
            { label: 'Остаться на улице без сожалений', fx: { loyalty: 6, hype: -5, dna: { underground: 10 } }, setFlag: 'delilah_exile' },
            { label: 'Написать личное извинение Delilah', fx: { cash: -20000, hype: -2 } }
          ]
        };
      }
    },

    // ══════════════════════════════════════════════════════════════════════
    // ПЕРЕКРЁСТКИ — СТОЛКНОВЕНИЯ ДВУХ ПЕРСОНАЖЕЙ ИЗ-ЗА ДЕЙСТВИЙ ИГРОКА
    // ══════════════════════════════════════════════════════════════════════
    {
      id: 'dlg_cross_buzzer_sokolov',
      charId: 'factory_boss',
      charId2: 'shenzhen_agent',
      cross: true,
      npc: 'Buzzer × Sokolov',
      role: 'Конфликт производства',
      location: 'Видеомост: цех РФ и Шэньчжэнь',
      priority: 84,
      sides: [
        { id: 'factory_boss', want: 'Оставить главный тираж в своём цеху ради контроля швов.' },
        { id: 'shenzhen_agent', want: 'Увести флагманскую партию в Шэньчжэнь ради объёма и новых тканей.' }
      ],
      condition: (s) => __char(s, 'factory_boss').met && __char(s, 'shenzhen_agent').met
        && !__charSevered(s, 'factory_boss') && !__charSevered(s, 'shenzhen_agent')
        && s.dropsCount >= 2 && (s.factoryId === 'china_oem' || __fac(s, 'china_oem') >= 1 || (__st(s).factorySwitches || 0) >= 1),
      inviteText: '«{nickname}, мы оба на линии. Хватит тянуть одеяло на два фронта — назови главный цех сезона прямо сейчас».',
      refuse: {
        speech: '«Ну и ладно. Не хочешь выбирать — значит, оба подстрахуемся без тебя».',
        summary: 'Вы ушли от ответа. Оба канала охладели к заказам .solutions.',
        fx: { quality: -4 }
      },
      initMeter: () => ({ trust: 0 }),
      turns: {
        start: {
          lines: [
            { speaker: 'factory_boss', text: 'Я двадцать лет кофе пью у раскройного стола и руками отвечаю за каждый миллиметр. Если хочешь вещь, которую не стыдно вывернуть наизнанку — шьём здесь, под моим присмотром.' },
            { speaker: 'shenzhen_agent', text: 'А я тебе говорю по-деловому: твой цех не потянет масштаб и новые ткани, когда дроп выстрелит. Юг Китая даст скорость и сложную фурнитуру. Кому отдаёшь флагман?' }
          ],
          choices: [
            { label: 'Отдать флагман Buzzer и своему цеху', delta: { trust: 3, respect: 2 }, tag: 'ru', next: '__resolve__' },
            { label: 'Сделать ставку на Шэньчжэнь и Sokolov', delta: { trust: -2, respect: 0 }, tag: 'cn', next: '__resolve__' }
          ]
        }
      },
      resolve: (s, dlg) => {
        if ((dlg.tags || []).includes('ru')) {
          return {
            tone: 'good',
            char1Delta: { trust: 3, respect: 2, tension: -1, friction: -1 },
            char1Note: 'получил главный тираж сезона',
            char2Delta: { trust: -2, respect: 0, tension: 2, friction: 2 },
            char2Note: 'уступила главный тираж Buzzer',
            lines: [
              { speaker: 'factory_boss', text: 'Не подведу, сынок. Я ещё не выжил из ума, чтобы ронять того, кто выбрал ремесло. Ставлю лучшую смену.' },
              { speaker: 'shenzhen_agent', text: 'Твоё право. Когда упрёшься в потолок тиража — знаешь мой номер. Только цены тогда будут уже другими.' }
            ],
            summary: 'Вы закрепили ставку на свой цех: качество РФ выросло, Китай стал настороженнее.',
            choices: [
              { label: 'Укрепить линию РФ', fx: { quality: 7, loyalty: 5, setFactoryId: 'ru_outsource', dna: { craft: 8 } }, setFlag: 'cross_supply_ru' }
            ]
          };
        }
        return {
          tone: 'mixed',
          char1Delta: { trust: -2, respect: -1, tension: 2, friction: 2 },
          char1Note: 'уступил главный тираж в Китай',
          char2Delta: { trust: 3, respect: 2, tension: -1, friction: -1 },
          char2Note: 'получила главный тираж сезона',
          lines: [
            { speaker: 'shenzhen_agent', text: 'Разумное решение. Завтра бронирую линию — не пожалеешь о скорости.' },
            { speaker: 'factory_boss', text: 'Ясно. Не буду выть в трубку — я не щенок. Только когда фурнитура полезет посреди партии, не жди, что я брошу всё и спасу.' }
          ],
          summary: 'Флагманский тираж ушёл в Шэньчжэнь: быстрее доставка Китая, но Buzzer обижен.',
          choices: [
            { label: 'Закрепить южный поток', fx: { cash: 45000, hype: 5, setFactoryId: 'china_oem', dna: { avantgarde: 6 } }, setFlag: 'cross_supply_cn' }
          ]
        };
      }
    },

    {
      id: 'dlg_cross_billie_pendleton',
      charId: 'zine_editor',
      charId2: 'angel_shark',
      cross: true,
      npc: 'Billie × Pendleton',
      role: 'Конфликт денег и слова',
      location: 'Закрытая кофейня на Патриарших',
      priority: 84,
      sides: [
        { id: 'zine_editor', want: 'Сохранить независимость и не пускать фонд к управлению брендом.' },
        { id: 'angel_shark', want: 'Поставить дисциплину, цифры и масштаб выше романтики.' }
      ],
      condition: (s) => __char(s, 'zine_editor').met && __char(s, 'angel_shark').met
        && !__charSevered(s, 'zine_editor') && !__charSevered(s, 'angel_shark'),
      inviteText: '«{nickname}, мы случайно оказались за одним столом. Решай без дипломатии: ты строишь независимую марку или управляемый актив?»',
      refuse: {
        speech: '«Значит, ответа нет. А пустоту всегда заполняет тот, кто платит громче».',
        summary: 'Вы не пришли. И пресса, и капитал списали вашу позицию на слабость.',
        fx: { hype: -3, loyalty: -3 }
      },
      initMeter: () => ({ trust: 0 }),
      turns: {
        start: {
          lines: [
            { speaker: 'angel_shark', text: 'Романтика не оплачивает аренду и не закрывает кассовый разрыв. Без капитала и дисциплины твоя марка — красивое хобби на один сезон.' },
            { speaker: 'zine_editor', text: 'А цифры не спасают бренд, когда люди чувствуют, что ты продал право голоса. Если он заберёт руль, я первая об этом напишу — честно и без скидок.' }
          ],
          choices: [
            { label: 'Встать на сторону Billie и независимой прессы', delta: { trust: 3 }, tag: 'press', next: '__resolve__' },
            { label: 'Поддержать прагматику Pendleton и масштаб', delta: { trust: -2 }, tag: 'cap', next: '__resolve__' }
          ]
        }
      },
      resolve: (s, dlg) => {
        if ((dlg.tags || []).includes('press')) {
          return {
            tone: 'good',
            char1Delta: { trust: 3, respect: 2, tension: -1, friction: -1 },
            char1Note: 'защитил независимость от фонда',
            char2Delta: { trust: -2, respect: 0, tension: 2, friction: 2 },
            char2Note: 'проиграл спор о курсе бренда',
            lines: [
              { speaker: 'zine_editor', text: 'Хорошо. Тогда за твой тыл не стыдно вписаться — прикроем правдой, когда начнётся шум.' },
              { speaker: 'angel_shark', text: 'Смело. Посмотрим, хватит ли вам смелости, когда на счёте останется на две недели жизни.' }
            ],
            summary: 'Вы получили щит независимой прессы: сильнее спрос и доверие аудитории.',
            choices: [
              { label: 'Выбрать свободу слова', fx: { hype: 8, loyalty: 9, dna: { underground: 8, media: 6 } }, setFlag: 'cross_press_shield' }
            ]
          };
        }
        return {
          tone: 'mixed',
          char1Delta: { trust: -2, respect: -1, tension: 2, friction: 2 },
          char1Note: 'выбрал деньги фонда вместо свободы',
          char2Delta: { trust: 3, respect: 2, leverage: 2, tension: -1 },
          char2Note: 'получил поддержку основателя в споре',
          lines: [
            { speaker: 'angel_shark', text: 'Разумный выбор. Открываю кредитную линию — теперь ты играешь во взрослую лигу.' },
            { speaker: 'zine_editor', text: 'Поняла. Тогда не жди от меня сказок про «андеграунд» — буду писать о том, что есть.' }
          ],
          summary: 'Заключён пакт с капиталом: приток денег и спроса, но выше постоянные расходы.',
          choices: [
            { label: 'Принять ресурс (+150k ₽)', fx: { cash: 150000, hype: 5, loyalty: -4, dna: { media: 8 } }, setFlag: 'cross_capital_pact' }
          ]
        };
      }
    },

    {
      id: 'dlg_cross_piero_havelock',
      charId: 'lead_designer',
      charId2: 'copycat_rival',
      cross: true,
      npc: 'Piero × Havelock',
      role: 'Конфликт авторства',
      location: 'Шоурум после закрытия',
      priority: 82,
      sides: [
        { id: 'lead_designer', want: 'Закрепить силуэт за студией — он довёл его до жизни.' },
        { id: 'copycat_rival', want: 'Получить признание за первый старый эскиз.' }
      ],
      condition: (s) => __char(s, 'lead_designer').met && __char(s, 'copycat_rival').met
        && !__charSevered(s, 'lead_designer') && !__charSevered(s, 'copycat_rival'),
      inviteText: '«{nickname}, мы оба смотрим на одно и то же лекало и уже готовы перегрызться. Рассуди честно — чья это линия?»',
      refuse: {
        speech: '«Уходишь от ответа? Тогда каждый заберёт то, что успеет унести».',
        summary: 'Вы не вмешались. Оба дизайнера потеряли к вам доверие.',
        fx: { quality: -4, burnout: 6 }
      },
      initMeter: () => ({ trust: 0 }),
      turns: {
        start: {
          lines: [
            { speaker: 'lead_designer', text: 'Мы этот силуэт здесь ночами собирали, пока у меня спина отваливалась. Если отдашь ему имя — я буду знать, что мои руки здесь ничего не значат.' },
            { speaker: 'copycat_rival', text: 'Первая линия родилась ещё у меня на кухне, ты сам это видел! Мне не нужны твои деньги — мне нужно, чтобы меня перестали вычёркивать.' }
          ],
          choices: [
            { label: 'Закрепить право за Piero — он вытянул весь сезон', delta: { trust: 3 }, tag: 'piero', next: '__resolve__' },
            { label: 'Указать оба имени честно и закрыть вражду', delta: { trust: 1 }, tag: 'both', next: '__resolve__' }
          ]
        }
      },
      resolve: (s, dlg) => {
        if ((dlg.tags || []).includes('piero')) {
          return {
            tone: 'good',
            char1Delta: { trust: 3, respect: 2, tension: -1, friction: -1 },
            char1Note: 'получил полную защиту авторства',
            char2Delta: { trust: -2, respect: 0, tension: 2, friction: 2 },
            char2Note: 'лишился упоминания на спорном лекале',
            lines: [
              { speaker: 'lead_designer', text: 'Спасибо. Впервые за долгое время я не чувствую, что просто рисую в пустоту.' },
              { speaker: 'copycat_rival', text: 'Вот как, значит. Старую кухню ты уже забыл. Ладно — увидимся на релизах.' }
            ],
            summary: 'Piero почувствовал полную защиту, но Havelock затаил обиду.',
            choices: [
              { label: 'Оставить силуэт за студией', fx: { quality: 6, burnout: -6, loyalty: 4 }, setFlag: 'designer_loyal' }
            ]
          };
        }
        return {
          tone: 'good',
          char1Delta: { trust: 2, respect: 2, tension: -1 },
          char1Note: 'разделил честное авторство эскиза',
          char2Delta: { trust: 3, respect: 2, tension: -2, friction: -2 },
          char2Note: 'получил честное упоминание в совместном эскизе',
          lines: [
            { speaker: 'copycat_rival', text: 'Не ожидал, если честно. Спасибо, что не стал делать вид, будто нас не было.' },
            { speaker: 'lead_designer', text: 'Хорошо. С таким раскладом я могу спокойно дышать и не прятать альбомы.' }
          ],
          summary: 'Честное признание сняло вражду: вы выиграли и мир, и качество.',
          choices: [
            { label: 'Закрыть конфликт по справедливости', fx: { quality: 7, loyalty: 7, hype: 5, dna: { craft: 8 } }, setFlag: 'havelock_reconciled' }
          ]
        };
      }
    },

    {
      id: 'dlg_cross_samuel_slackjaw',
      charId: 'community_voice',
      charId2: 'reseller_broker',
      cross: true,
      npc: 'Samuel × Slackjaw',
      role: 'Конфликт улицы и ресейла',
      location: 'Двор перед ночным дропом',
      priority: 83,
      sides: [
        { id: 'community_voice', want: 'Выгнать перекупов из чата и оставить честный доступ для своих.' },
        { id: 'reseller_broker', want: 'Удержать контроль над вторичкой и потоком денег.' }
      ],
      condition: (s) => __char(s, 'community_voice').met && __char(s, 'reseller_broker').met
        && !__charSevered(s, 'community_voice') && !__charSevered(s, 'reseller_broker'),
      inviteText: '«{nickname}, мы тут чуть не подрались прямо в фанатском чате. Либо чистим площадку от ресейла, либо объясняешь всем, зачем он нам нужен».',
      refuse: {
        speech: '«Молчишь? Ну тогда чат сам решит, кто тут прав».',
        summary: 'Вы промолчали. Чат вспыхнул спором без вашего участия.',
        fx: { loyalty: -5, hype: -2 }
      },
      initMeter: () => ({ trust: 0 }),
      turns: {
        start: {
          lines: [
            { speaker: 'community_voice', text: 'Ребята не хотят кормить перекупов! Они ждут вещь, чтобы носить, а не чтобы видеть её через пять минут с двойной наценкой.' },
            { speaker: 'reseller_broker', text: 'А я тебе приношу ликвидность и сбиваю чужих ботов. Без вторички у твоего дропа нет цены — только громкий чат.' }
          ],
          choices: [
            { label: 'Поддержать Samuel и чистый доступ для своих', delta: { trust: 3 }, tag: 'street', next: '__resolve__' },
            { label: 'Оставить Slackjaw модератором вторички', delta: { trust: -2 }, tag: 'market', next: '__resolve__' }
          ]
        }
      },
      resolve: (s, dlg) => {
        if ((dlg.tags || []).includes('street')) {
          return {
            tone: 'good',
            char1Delta: { trust: 3, respect: 2, tension: -1, friction: -1 },
            char1Note: 'очистил фанатский чат от перекупов',
            char2Delta: { trust: -2, respect: 0, tension: 2, friction: 2 },
            char2Note: 'удалён из фанатского чата',
            lines: [
              { speaker: 'community_voice', text: 'Вот это по-нашему! Ребята теперь за бренд горой встанут.' },
              { speaker: 'reseller_broker', text: 'Ладно, играй в честность. Только рынок всё равно расставит цены — без меня даже злее.' }
            ],
            summary: 'Уличный союз скреплён: комьюнити получило новый импульс.',
            choices: [
              { label: 'Открыть закрытый доступ для своих', fx: { loyalty: 10, hype: 6, dna: { underground: 10 } }, setFlag: 'cross_street_union' }
            ]
          };
        }
        return {
          tone: 'mixed',
          char1Delta: { trust: -2, respect: -1, tension: 2, friction: 2 },
          char1Note: 'допустил Slackjaw к вторичке бренда',
          char2Delta: { trust: 3, respect: 1, leverage: 2, tension: -1 },
          char2Note: 'закрепился как куратор вторички',
          lines: [
            { speaker: 'reseller_broker', text: 'Сделаю рынок предсказуемым. Цифры тебе понравятся.' },
            { speaker: 'community_voice', text: 'Ну понятно. Значит, я в чате один дурак, который верил, что это для людей.' }
          ],
          summary: 'Вторичка под контролем, но лояльность чата просела.',
          choices: [
            { label: 'Стабилизировать рынок через Slackjaw (+90k ₽)', fx: { cash: 90000, hype: 6, loyalty: -6 }, setFlag: 'slackjaw_truce' }
          ]
        };
      }
    },

    {
      id: 'dlg_cross_delilah_billie',
      charId: 'gallery_curator',
      charId2: 'zine_editor',
      cross: true,
      npc: 'Delilah × Billie',
      role: 'Конфликт мифа и правды',
      location: 'Ночной салон галереи',
      priority: 81,
      sides: [
        { id: 'gallery_curator', want: 'Подать .solutions как закрытый арт-объект и сохранить ауру редкости.' },
        { id: 'zine_editor', want: 'Показать реальную студию, людей и живую уличную изнанку.' }
      ],
      condition: (s) => __char(s, 'gallery_curator').met && __char(s, 'zine_editor').met
        && !__charSevered(s, 'gallery_curator') && !__charSevered(s, 'zine_editor'),
      inviteText: '«{nickname}, завтра у нас общий эфир о .solutions. Как говорим о бренде — как о высоком искусстве или как о живой улице?»',
      refuse: {
        speech: '«Ну, значит, расскажем без тебя. Хотя это всегда хуже».',
        summary: 'Вы отказались от эфира. Обе ушли без большого материала о бренде.',
        fx: { hype: -3 }
      },
      initMeter: () => ({ trust: 0 }),
      turns: {
        start: {
          lines: [
            { speaker: 'gallery_curator', text: 'Редкость рождает миф. Если мы покажем каждую нитку и каждую ссору, магия умрёт в ту же минуту.' },
            { speaker: 'zine_editor', text: 'Миф без правды — просто дорогая обёртка. Люди любят тех, кто не прячет уставшие руки за бархатными шторами.' }
          ],
          choices: [
            { label: 'Соединить оба: закрытый салон с честной изнанкой', delta: { trust: 3 }, tag: 'myth', next: '__resolve__' },
            { label: 'Отказать салону и оставить только уличный репортаж', delta: { trust: -1 }, tag: 'raw', next: '__resolve__' }
          ]
        }
      },
      resolve: (s, dlg) => {
        if ((dlg.tags || []).includes('myth')) {
          return {
            tone: 'good',
            char1Delta: { trust: 2, respect: 2, tension: -1 },
            char1Note: 'открыла ночной салон для .solutions',
            char2Delta: { trust: 2, respect: 2, tension: -1 },
            char2Note: 'согласовала честный репортаж с салона',
            lines: [
              { speaker: 'gallery_curator', text: 'Тонкий баланс. Мне нравится, когда в тишине зала слышен живой пульс.' },
              { speaker: 'zine_editor', text: 'Договорились. Никакого глянца — только настоящая история в красивом свете.' }
            ],
            summary: 'Рождён миф ночного салона .solutions: культ-цены и пресса усилились.',
            choices: [
              { label: 'Открыть ночной салон', fx: { hype: 10, loyalty: 7, dna: { avantgarde: 8, media: 8 } }, setFlag: 'cross_salon_myth' }
            ]
          };
        }
        return {
          tone: 'good',
          char1Delta: { trust: -1, respect: 0, tension: 1 },
          char1Note: 'отказался от салонного формата',
          char2Delta: { trust: 3, respect: 2, tension: -1 },
          char2Note: 'выпустила честный уличный репортаж',
          lines: [
            { speaker: 'zine_editor', text: 'Вот это живой голос. Именно за это я и держусь в этой профессии.' },
            { speaker: 'gallery_curator', text: 'Я принимаю твой выбор. Только двери галереи не всегда открыты дважды.' }
          ],
          summary: 'Репортаж укрепил доверие улицы, но арт-круг стал дальше.',
          choices: [
            { label: 'Остаться верным улице', fx: { loyalty: 9, hype: 6, dna: { underground: 10 } } }
          ]
        };
      }
    },

    {
      id: 'dlg_cross_daud_samuel',
      charId: 'courier_captain',
      charId2: 'community_voice',
      cross: true,
      npc: 'Daud × Samuel',
      role: 'Конфликт доставки и чата',
      location: 'Пункт выдачи, час пик',
      priority: 81,
      sides: [
        { id: 'courier_captain', want: 'Поберечь курьеров и не гнать людей в ночь под риск.' },
        { id: 'community_voice', want: 'Снять недовольство чата и ускорить выдачу заказов.' }
      ],
      condition: (s) => __char(s, 'courier_captain').met && __char(s, 'community_voice').met
        && !__charSevered(s, 'courier_captain') && !__charSevered(s, 'community_voice')
        && (s.deliveryQueue >= 15 || s.dropsSold >= 120),
      inviteText: '«{nickname}, завал на выдаче. Решай: гоним ребят до утра или честно пишем в чат, что будет задержка?»',
      refuse: {
        speech: '«Ну, значит, сами разгребаем. Только людям в чате и на линии это не понравится».',
        summary: 'Вы оставили спор без решения. Завалы и раздражение выросли.',
        fx: { loyalty: -4, burnout: 4 }
      },
      initMeter: () => ({ trust: 0 }),
      turns: {
        start: {
          lines: [
            { speaker: 'community_voice', text: 'Люди в чате уже нервничают и спрашивают, где их посылки. Мне нечем их успокоить!' },
            { speaker: 'courier_captain', text: 'А я не загоню пацанов под фуры в дождь ради одного вечера. Если надо — сам повезу, но ломать линию не дам.' }
          ],
          choices: [
            { label: 'Честно открыть график в чате и поберечь курьеров', delta: { trust: 3 }, tag: 'care', next: '__resolve__' },
            { label: 'Доплатить за ночной рывок, чтобы снять очередь', delta: { trust: 1 }, tag: 'rush', next: '__resolve__' }
          ]
        }
      },
      resolve: (s, dlg) => {
        if ((dlg.tags || []).includes('care')) {
          return {
            tone: 'good',
            char1Delta: { trust: 3, respect: 2, tension: -1, friction: -1 },
            char1Note: 'защитил ночную линию курьеров',
            char2Delta: { trust: 2, respect: 2, tension: -1 },
            char2Note: 'получил честный график для чата',
            lines: [
              { speaker: 'courier_captain', text: 'Спасибо. Ребята такое запоминают — не бросишь их, и они тебя не бросят.' },
              { speaker: 'community_voice', text: 'Честный срок всегда лучше вранья. Сейчас сам напишу в чат, люди поймут.' }
            ],
            summary: 'Укреплён уличный союз между доставкой и комьюнити.',
            choices: [
              { label: 'Закрепить открытый трекер доставки', fx: { loyalty: 9, burnout: -6, clearQueue: 20 }, setFlag: 'cross_street_union' }
            ]
          };
        }
        return {
          tone: 'mixed',
          char1Delta: { trust: 1, respect: 1, tension: 1 },
          char1Note: 'вытащил ночную смену за доплату',
          char2Delta: { trust: 2, respect: 1, tension: 0 },
          char2Note: 'получил разгрузку очереди за ночь',
          lines: [
            { speaker: 'courier_captain', text: 'Ладно, разово вытащим — только не превращай это в привычку.' },
            { speaker: 'community_voice', text: 'Хорошо, я уже обновляю сводку. За ночь закроем большую часть.' }
          ],
          summary: 'Очередь резко разгружена за счёт ночного бюджета.',
          choices: [
            { label: 'Оплатить ночную смену (−45k ₽)', fx: { cash: -45000, clearQueue: 55, loyalty: 5, burnout: 4 } }
          ]
        };
      }
    },

    // ══════════════════════════════════════════════════════════════════════
    // ЖИВЫЕ ОТКЛИКИ МИРА (ПОВТОРЯЕМЫЕ С ДЛИННЫМ КУЛДАУНОМ ДЛЯ 60–90 ДНЕЙ)
    // ══════════════════════════════════════════════════════════════════════
    {
      id: 'dlg_echo_burnout_care',
      charId: 'lead_designer',
      repeatable: true,
      cooldownBeats: 10,
      npc: 'Piero',
      role: 'Живой отклик · Усталость студии',
      location: 'Кухня студии',
      priority: 62,
      condition: (s) => __char(s, 'lead_designer').met && s.burnout >= 58,
      cause: 'В студии накопилась реальная усталость от темпа',
      inviteText: '«{nickname}, видно, что команда на пределе. Остановимся на час перевести дух или дожимаем план?»',
      refuse: {
        speech: '«Ладно, гоним дальше. Только не удивляйся, если завтра все сгорят».',
        summary: 'Вы продолжили гнать темп. Усталость только усилилась.',
        fx: { burnout: 4 }
      },
      initMeter: () => ({ trust: 0 }),
      turns: {
        start: {
          npcText: () => 'Это я, Piero — просто устал смотреть, как все молчат и выжимаются. Если пойдём так ещё неделю, крой и качество посыпятся сами. Выбираем живую голову или красивый график?',
          choices: [
            { label: 'Сбавить темп и дать команде выдохнуть', delta: { trust: 2 }, tag: 'rest', next: '__resolve__' },
            { label: 'Ускориться на кофе и личном ресурсе', delta: { trust: -1 }, tag: 'push', next: '__resolve__' }
          ]
        }
      },
      resolve: (s, dlg) => {
        if ((dlg.tags || []).includes('rest')) {
          return {
            tone: 'good',
            speech: 'Спасибо. Иногда самый сильный ход — просто вовремя выдохнуть.',
            summary: 'Команда перевела дух и вернулась к работе чище.',
            choices: [
              { label: 'Короткий перерыв студии (25k ₽)', fx: { cash: -25000, burnout: -18, quality: 3 } },
              { label: 'Просто перенести правки на завтра', fx: { burnout: -10, loyalty: 2 } }
            ]
          };
        }
        return {
          tone: 'mixed',
          speech: 'Ладно, дожимаем. Только потом не удивляйся трещинам.',
          summary: 'Рывок дал импульс, но цена — усталость.',
          choices: [
            { label: 'Дожать текущую задачу', fx: { hype: 4, burnout: 6, quality: -2 } }
          ]
        };
      }
    },

    {
      id: 'dlg_echo_hype_pulse',
      charId: 'zine_editor',
      repeatable: true,
      cooldownBeats: 11,
      npc: 'Billie',
      role: 'Живой отклик · Шум вокруг бренда',
      location: 'Редакция, короткий звонок',
      priority: 61,
      condition: (s) => __char(s, 'zine_editor').met && s.hype >= 65,
      cause: 'Вокруг .solutions снова вырос сильный медийный шум',
      inviteText: '«{nickname}, о вас снова говорят во всех чатах. Подлить масла в огонь или уйти в тишину?»',
      refuse: {
        speech: '«Окей, оставим волну без твоего голоса — иногда тишина тоже работает».',
        summary: 'Вы оставили волну без комментария.',
        fx: { hype: -1 }
      },
      initMeter: () => ({ trust: 0 }),
      turns: {
        start: {
          npcText: () => 'Billie на линии. Вокруг вас снова большой шум — а шум всегда проверяет вкус. Хочешь короткую честную заметку или придержим тишину под дроп?',
          choices: [
            { label: 'Дать короткое честное интервью', delta: { trust: 2 }, tag: 'speak', next: '__resolve__' },
            { label: 'Держать тишину и кормить культ ожиданием', delta: { trust: 1 }, tag: 'silent', next: '__resolve__' }
          ]
        }
      },
      resolve: (s, dlg) => {
        if ((dlg.tags || []).includes('speak')) {
          return {
            tone: 'good',
            speech: 'Лаконично и без позы. Уже ставлю в утреннюю подборку.',
            summary: 'Короткий комментарий укрепил интерес прессы.',
            choices: [
              { label: 'Выпустить заметку', fx: { hype: 6, loyalty: 4, dna: { media: 4 } } }
            ]
          };
        }
        return {
          tone: 'good',
          speech: 'Умное молчание иногда звучит громче любого пресс-релиза.',
          summary: 'Аудитория заинтригована: выросло уважение ядра.',
          choices: [
            { label: 'Сохранить интригу', fx: { loyalty: 6, hype: 2, dna: { underground: 4 } } }
          ]
        };
      }
    },

    {
      id: 'dlg_echo_cash_pressure',
      charId: 'angel_shark',
      repeatable: true,
      cooldownBeats: 12,
      npc: 'Pendleton',
      role: 'Живой отклик · Проверка кассы',
      location: 'Короткое сообщение в мессенджере',
      priority: 64,
      condition: (s) => __char(s, 'angel_shark').met && s.cash < 520000 && !__hasFlag(s, 'pendleton_neutralized'),
      cause: 'Касса просела — рынок мгновенно это чувствует',
      inviteText: '«{nickname}, вижу напряжение по ликвидности. Нужен короткий мост или выкрутишься сам?»',
      refuse: {
        speech: '«Без ответа — значит, справляешься сам. Посмотрим на цифры».',
        summary: 'Вы закрыли сообщение без ответа.',
        fx: { loyalty: 2 }
      },
      initMeter: () => ({ trust: 0 }),
      turns: {
        start: {
          npcText: () => 'Pendleton. У тебя просела касса, а рынок такое чувствует мгновенно. Короткий бридж закроет дыру сегодня — но за это платят независимостью. Решай с холодной головой.',
          choices: [
            { label: 'Взять короткий бридж 90k ₽ под жёсткий процент', delta: { trust: 1 }, tag: 'bridge', next: '__resolve__' },
            { label: 'Отказаться и урезать лишние расходы сам', delta: { trust: 0 }, tag: 'self', next: '__resolve__' }
          ]
        }
      },
      resolve: (s, dlg) => {
        if ((dlg.tags || []).includes('bridge')) {
          return {
            tone: 'mixed',
            speech: 'Перевод ушёл. Не тяни с оборотом.',
            summary: 'Короткий бридж дал кислород кассе, но немного охладил комьюнити.',
            choices: [
              { label: 'Принять 90k ₽', fx: { cash: 90000, loyalty: -3, burnout: 3 } }
            ]
          };
        }
        return {
          tone: 'good',
          speech: 'Самостоятельность уважаю, даже когда она дорогая.',
          summary: 'Вы устояли без чужих денег и сохранили чистоту курса.',
          choices: [
            { label: 'Держаться на своих', fx: { loyalty: 5, burnout: 2 } }
          ]
        };
      }
    },

    {
      id: 'dlg_echo_quality_check',
      charId: 'factory_boss',
      repeatable: true,
      cooldownBeats: 10,
      npc: 'Buzzer',
      role: 'Технолог цеха',
      location: 'Приёмка ткани в цеху',
      priority: 63,
      condition: (s) => __char(s, 'factory_boss').met && s.dropsCount >= 2,
      cause: 'Новая партия требует проверки швов перед отправкой',
      inviteText: '«{nickname}, глянь фото шва. Я ещё кофе не допил, а рука уже тянется распороть всю смену. Правим сейчас или в бой как есть?»',
      refuse: {
        speech: '«Молчание — тоже приказ. Поедет с кривой строчкой, только потом на меня не кивай».',
        summary: 'Вы не проверили партию. Пара дефектов ушла в заказы.',
        fx: { quality: -3 }
      },
      initMeter: () => ({ trust: 0 }),
      turns: {
        start: {
          npcText: () => 'Снаружи вроде ровно — любой лох проглотит. Но внутри строчка гуляет, как пьяный барабанщик. Твой приказ?',
          choices: [
            { label: 'Стоп: перешить начисто', delta: { trust: 2, respect: 1 }, tag: 'fix', next: '__resolve__' },
            { label: 'Отправляем как есть — сроки дороже', delta: { trust: -2, respect: -1, tension: 1 }, tag: 'ship', next: '__resolve__' }
          ]
        }
      },
      resolve: (s, dlg) => {
        if ((dlg.tags || []).includes('fix')) {
          return {
            tone: 'good',
            trustDelta: 1,
            respectDelta: 1,
            speech: 'Вот за это тебя и люблю, чертяка. Через час будет как по линейке — я сам каждую проверю.',
            summary: 'Партия перешита начисто: выросли качество и уважение.',
            choices: [
              { label: 'Оплатить перешив (−30k ₽)', fx: { cash: -30000, quality: 7, loyalty: 4 } }
            ]
          };
        }
        return {
          tone: 'bad',
          trustDelta: -2,
          respectDelta: -1,
          tensionDelta: 1,
          speech: 'Хозяин — барин. Только помни: покупатель не слепой, он твои огрехи с порога чует.',
          summary: 'Сэкономлены деньги, но качество и доверие просели.',
          choices: [
            { label: 'Отправить партию', fx: { cash: 25000, quality: -5, loyalty: -3 } }
          ]
        };
      }
    },

    {
      id: 'dlg_echo_street_rumor',
      charId: 'community_voice',
      repeatable: true,
      cooldownBeats: 10,
      npc: 'Samuel',
      role: 'Живой отклик · Голос чата',
      location: 'Вечерний чат комьюнити',
      priority: 61,
      condition: (s) => __char(s, 'community_voice').met && s.dropsSold >= 60,
      cause: 'Покупатели активно обсуждают последние вещи бренда',
      inviteText: '«{nickname}, в чате жаркий спор о цене и качестве. Заглянешь на пять минут, пока не разошлись?»',
      refuse: {
        speech: '«Ладно, я не буду их успокаивать за тебя. Слухи сами пойдут гулять».',
        summary: 'Вы не вышли в чат. Слухи пошли гулять сами по себе.',
        fx: { loyalty: -2 }
      },
      initMeter: () => ({ trust: 0 }),
      turns: {
        start: {
          npcText: () => 'Samuel из чата. Ребята любят, когда основатель не прячется за менеджерами — там сейчас спорят о цене и качестве. Как отвечаешь?',
          choices: [
            { label: 'Разобрать честно и поблагодарить за внимательность', delta: { trust: 2 }, tag: 'open', next: '__resolve__' },
            { label: 'Отшутиться и перевести тему на новый дроп', delta: { trust: -1 }, tag: 'joke', next: '__resolve__' }
          ]
        }
      },
      resolve: (s, dlg) => {
        if ((dlg.tags || []).includes('open')) {
          return {
            tone: 'good',
            speech: 'Зашло на ура. Даже самые колючие остыли.',
            summary: 'Открытый диалог усилил лояльность ядра.',
            choices: [
              { label: 'Закрепить пост в чате', fx: { loyalty: 7, hype: 3 } }
            ]
          };
        }
        return {
          tone: 'mixed',
          speech: 'Половина посмеялась, половина запомнила. Ну, как знаешь.',
          summary: 'Хайп слегка подрос, но глубина доверия не изменилась.',
          choices: [
            { label: 'Перевести внимание на релиз', fx: { hype: 5, loyalty: -1 } }
          ]
        };
      }
    },

    {
      id: 'dlg_echo_delivery_pulse',
      charId: 'courier_captain',
      repeatable: true,
      cooldownBeats: 11,
      npc: 'Daud',
      role: 'Живой отклик · Дорожная сводка',
      location: 'Ночная смена у склада',
      priority: 62,
      condition: (s) => __char(s, 'courier_captain').met && s.logisticsId !== 'cdek' && (s.deliveryQueue >= 12 || s.mopeds >= 2),
      cause: 'Город снова стоит в пробках — линия доставки просит решения',
      inviteText: '«{nickname}, центр забит намертво. Делаем ночной круг или сдвигаем выдачу на утро?»',
      refuse: {
        speech: '«Принял. Часть коробок перенесётся на завтра — не теряй нас».',
        summary: 'Вы не ответили. Часть посылок перенеслась на следующий день.',
        fx: { loyalty: -1 }
      },
      initMeter: () => ({ trust: 0 }),
      turns: {
        start: {
          npcText: () => 'Daud на связи. Город стоит намертво, но если выведем пару ночных рейсов — спасём настроение людей на неделю вперёд. Едем?',
          choices: [
            { label: 'Запустить ночной круг и разгрузить склад', delta: { trust: 2 }, tag: 'night', next: '__resolve__' },
            { label: 'Спокойно перенести на утро', delta: { trust: 0 }, tag: 'morning', next: '__resolve__' }
          ]
        }
      },
      resolve: (s, dlg) => {
        if ((dlg.tags || []).includes('night')) {
          return {
            tone: 'good',
            speech: 'Принято. Выезжаем через десять минут.',
            summary: 'Ночной круг разгрузил очередь и порадовал покупателей.',
            choices: [
              { label: 'Оплатить бензин и чай (25k ₽)', fx: { cash: -25000, clearQueue: 35, loyalty: 5 } }
            ]
          };
        }
        return {
          tone: 'good',
          speech: 'Без геройства тоже правильно. Утром заберём всё чисто.',
          summary: 'Ребята выспались, утром доставка пойдёт ровнее.',
          choices: [
            { label: 'Перенести на утро', fx: { burnout: -4, loyalty: 1 } }
          ]
        };
      }
    }
  ]
};
