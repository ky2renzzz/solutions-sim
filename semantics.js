/* ==========================================================================
   .solutions // DEEP SEMANTIC CHARACTER & RELATIONSHIP ENGINE (v1)
   --------------------------------------------------------------------------
   No brittle flag switches. Every character carries:
     - psychology (facade, core, wound, blindSpot, moneyMeaning)
     - voiceProfile (atmosphere, voice, lexicon, topics, taboos)
     - 6D beliefs vector: { warmth, respect, integrity, leverage, resentment, curiosity }
     - worldview actLenses: how THEY personally interpret each semantic act
     - contradictionPairs: word vs. deed hypocrisy triggers
     - episodic memory: weighted, context-aware memories with personal phrasing
     - semantic attractors: 6 unique relationship trajectories per character
       with hysteresis, betrayal spiral, and hidden-motive masking
   ========================================================================== */

(function (global) {
  'use strict';

  const clampNum = (v, min, max) => Math.max(min, Math.min(max, v));

  // ── 1. ЕДИНЫЙ СЛОВАРЬ СЕМАНТИЧЕСКИХ ПОСТУПКОВ ───────────────────────────
  const SEMANTIC_ACTS = {
    radical_honesty: { label: 'прямая позиция без сглаживания', domain: 'trust', polarity: 1 },
    keep_word: { label: 'сдержанное слово', domain: 'trust', polarity: 1 },
    break_word: { label: 'нарушенное слово', domain: 'trust', polarity: -1 },
    half_truth: { label: 'выборочная подача', domain: 'trust', polarity: -1 },
    admit_mistake: { label: 'признание ошибки', domain: 'trust', polarity: 1 },
    hide_defect: { label: 'скрытый брак', domain: 'craft', polarity: -1 },
    defer_blame: { label: 'перевод стрелок', domain: 'people', polarity: -1 },
    shield_people: { label: 'защита своих людей', domain: 'people', polarity: 1 },
    use_people_as_tool: { label: 'отношение к людям как к ресурсу', domain: 'people', polarity: -1 },
    share_credit: { label: 'разделённое авторство', domain: 'people', polarity: 1 },
    hog_credit: { label: 'присвоенная заслуга', domain: 'people', polarity: -1 },
    listen_deeply: { label: 'живое участие', domain: 'people', polarity: 1 },
    dismiss_voice: { label: 'отмахнулся от мнения', domain: 'people', polarity: -1 },
    hold_line: { label: 'удержал свою линию', domain: 'will', polarity: 1 },
    cave_to_pressure: { label: 'прогнулся под давление', domain: 'will', polarity: -1 },
    sacrifice_margin_for_craft: { label: 'пожертвовал маржой ради вещи', domain: 'craft', polarity: 1 },
    cut_corners_for_cash: { label: 'срезал качество ради денег', domain: 'craft', polarity: -1 },
    buy_silence: { label: 'попытался откупиться', domain: 'money', polarity: -1 },
    pay_fair_for_labor: { label: 'честно оплатил труд', domain: 'money', polarity: 1 },
    refuse_dirty_money: { label: 'отказался от грязных денег', domain: 'money', polarity: 1 },
    take_corp_money: { label: 'взял корпоративный чек', domain: 'money', polarity: 0 },
    bluff_strength: { label: 'жёсткая переговорная позиция', domain: 'will', polarity: 0 },
    show_vulnerability: { label: 'показал слабость без маски', domain: 'trust', polarity: 0 },
    stay_underground: { label: 'верность узкому кругу', domain: 'culture', polarity: 1 },
    chase_mainstream: { label: 'погоня за охватами', domain: 'culture', polarity: 0 },
    protect_archive: { label: 'бережное отношение к архиву', domain: 'culture', polarity: 1 },
    sell_out_aesthetic: { label: 'компромисс со вкусом', domain: 'culture', polarity: -1 },
    respect_craft: { label: 'уважение к ремеслу', domain: 'craft', polarity: 1 },
    treat_as_merch: { label: 'отношение к вещи как к мерчу', domain: 'craft', polarity: -1 }
  };

  // ── 1b. ГЛАГОЛЬНЫЕ ФРАЗЫ ПАМЯТИ (2-е лицо, прошедшее время) ─────────────
  // Используются, если у персонажа нет личной формулировки в actLenses,
  // чтобы в реплике никогда не возникало корявых существительных вроде «отношение к людям как к ресурсу».
  const ACT_MEMORY_PHRASES = {
    radical_honesty: 'обозначил позицию прямо, без сглаживания',
    keep_word: 'сдержал слово в трудный момент',
    break_word: 'нарушил данное слово',
    half_truth: 'убрал часть неудобных деталей из разговора',
    admit_mistake: 'прямо признал свою ошибку',
    hide_defect: 'скрыл брак и пустил его в продажу',
    defer_blame: 'перевёл стрелки на других',
    shield_people: 'прикрыл своих людей',
    use_people_as_tool: 'выжал команду как расходный ресурс',
    share_credit: 'честно разделил заслугу',
    hog_credit: 'забрал всю заслугу себе',
    listen_deeply: 'выслушал по-настоящему',
    dismiss_voice: 'отмахнулся от разговора',
    hold_line: 'удержал свою линию под давлением',
    cave_to_pressure: 'прогнулся под давление',
    sacrifice_margin_for_craft: 'пожертвовал маржой ради качества вещи',
    cut_corners_for_cash: 'срезал качество ради быстрых денег',
    buy_silence: 'попытался закрыть вопрос деньгами',
    pay_fair_for_labor: 'честно оплатил чужой труд',
    refuse_dirty_money: 'отказался от сомнительных денег',
    take_corp_money: 'взял корпоративный чек',
    bluff_strength: 'сыграл жёстко с позиции силы',
    show_vulnerability: 'показал усталость без маски',
    stay_underground: 'остался верен узкому кругу',
    chase_mainstream: 'погнался за массовыми охватами',
    protect_archive: 'сберёг архив и смысл вещей',
    sell_out_aesthetic: 'пошёл на компромисс со вкусом',
    respect_craft: 'уважил ремесло и материал',
    treat_as_merch: 'отнёсся к вещи как к обычному мерчу'
  };

  // Формальные («вы») глагольные фразы памяти для Pendleton и Delilah
  const ACT_MEMORY_PHRASES_FORMAL = {
    radical_honesty: 'вы обозначили позицию прямо',
    keep_word: 'вы сдержали слово',
    break_word: 'вы нарушили данное слово',
    half_truth: 'вы оставили часть деталей за скобками',
    admit_mistake: 'вы прямо признали свою ошибку',
    hide_defect: 'вы скрыли брак в партии',
    defer_blame: 'вы перевели ответственность на других',
    shield_people: 'вы прикрыли своих людей',
    use_people_as_tool: 'вы отнеслись к команде как к ресурсу',
    share_credit: 'вы честно разделили заслугу',
    hog_credit: 'вы забрали всю заслугу себе',
    listen_deeply: 'вы выслушали по-настоящему',
    dismiss_voice: 'вы отмахнулись от разговора',
    hold_line: 'вы удержали свою линию под давлением',
    cave_to_pressure: 'вы уступили под давлением',
    sacrifice_margin_for_craft: 'вы пожертвовали маржой ради качества',
    cut_corners_for_cash: 'вы срезали качество ради денег',
    buy_silence: 'вы попытались закрыть вопрос деньгами',
    pay_fair_for_labor: 'вы честно оплатили труд',
    refuse_dirty_money: 'вы отказались от сомнительных денег',
    take_corp_money: 'вы взяли корпоративный чек',
    bluff_strength: 'вы заняли жёсткую позицию на переговорах',
    show_vulnerability: 'вы показали усталость без маски',
    stay_underground: 'вы остались верны узкому кругу',
    chase_mainstream: 'вы сделали ставку на массовые охваты',
    protect_archive: 'вы сберегли архив и смысл вещей',
    sell_out_aesthetic: 'вы пошли на компромисс со вкусом',
    respect_craft: 'вы уважили ремесло и материал',
    treat_as_merch: 'вы отнеслись к вещи как к обычному мерчу'
  };

  // ── 2. УНИВЕРСАЛЬНАЯ БАЗА ИНТЕРПРЕТАЦИИ (перекрывается линзой героя) ───
  const BASE_ACT_EFFECTS = {
    radical_honesty: { warmth: 0.4, respect: 0.6, integrity: 1.4, leverage: -0.6, resentment: 0.2, curiosity: 0.3 },
    keep_word: { warmth: 0.9, respect: 1.2, integrity: 1.5, leverage: -0.2, resentment: -0.9, curiosity: 0.3 },
    break_word: { warmth: -1.3, respect: -1.4, integrity: -2.0, leverage: 0.7, resentment: 1.8, curiosity: -0.4 },
    half_truth: { warmth: -0.2, respect: 0.1, integrity: -0.9, leverage: 0.5, resentment: 0.4, curiosity: -0.2 },
    admit_mistake: { warmth: 0.8, respect: 0.4, integrity: 1.3, leverage: 0.3, resentment: -0.8, curiosity: 0.2 },
    hide_defect: { warmth: -1.0, respect: -1.2, integrity: -2.1, leverage: 0.5, resentment: 1.6, curiosity: -0.6 },
    defer_blame: { warmth: -1.2, respect: -1.4, integrity: -1.6, leverage: 0.4, resentment: 1.7, curiosity: -0.5 },
    shield_people: { warmth: 1.4, respect: 0.8, integrity: 1.0, leverage: -0.4, resentment: -1.0, curiosity: 0.2 },
    use_people_as_tool: { warmth: -1.4, respect: -0.3, integrity: -0.9, leverage: 0.8, resentment: 1.5, curiosity: -0.3 },
    share_credit: { warmth: 1.3, respect: 0.8, integrity: 1.0, leverage: -0.4, resentment: -1.0, curiosity: 0.4 },
    hog_credit: { warmth: -1.1, respect: -0.3, integrity: -0.9, leverage: 0.6, resentment: 1.3, curiosity: -0.2 },
    listen_deeply: { warmth: 1.1, respect: 0.5, integrity: 0.5, leverage: -0.3, resentment: -0.7, curiosity: 0.5 },
    dismiss_voice: { warmth: -1.0, respect: -0.4, integrity: -0.5, leverage: 0.4, resentment: 1.1, curiosity: -0.4 },
    hold_line: { warmth: 0.2, respect: 1.4, integrity: 0.9, leverage: -0.7, resentment: 0.1, curiosity: 0.5 },
    cave_to_pressure: { warmth: -0.2, respect: -1.4, integrity: -0.9, leverage: 1.1, resentment: 0.5, curiosity: -0.4 },
    sacrifice_margin_for_craft: { warmth: 0.7, respect: 1.1, integrity: 1.2, leverage: -0.2, resentment: -0.6, curiosity: 0.5 },
    cut_corners_for_cash: { warmth: -0.6, respect: -0.4, integrity: -0.9, leverage: 0.6, resentment: 0.8, curiosity: -0.2 },
    buy_silence: { warmth: -0.8, respect: -0.3, integrity: -1.2, leverage: 0.8, resentment: 0.9, curiosity: -0.3 },
    pay_fair_for_labor: { warmth: 1.1, respect: 1.0, integrity: 0.9, leverage: -0.3, resentment: -0.9, curiosity: 0.1 },
    refuse_dirty_money: { warmth: 0.5, respect: 0.9, integrity: 1.3, leverage: -0.5, resentment: -0.2, curiosity: 0.5 },
    take_corp_money: { warmth: -0.1, respect: 0.5, integrity: -0.4, leverage: 0.4, resentment: 0.1, curiosity: 0.2 },
    bluff_strength: { warmth: -0.1, respect: 0.9, integrity: -0.4, leverage: -0.5, resentment: 0.1, curiosity: 0.6 },
    show_vulnerability: { warmth: 0.8, respect: -0.5, integrity: 0.7, leverage: 0.7, resentment: -0.3, curiosity: 0.3 },
    stay_underground: { warmth: 0.6, respect: 0.2, integrity: 0.5, leverage: -0.1, resentment: -0.1, curiosity: 0.3 },
    chase_mainstream: { warmth: -0.1, respect: 0.5, integrity: -0.2, leverage: 0.2, resentment: 0.1, curiosity: 0.5 },
    protect_archive: { warmth: 0.6, respect: 1.0, integrity: 0.9, leverage: -0.1, resentment: -0.3, curiosity: 0.7 },
    sell_out_aesthetic: { warmth: -0.5, respect: -0.7, integrity: -1.1, leverage: 0.4, resentment: 0.7, curiosity: -0.5 },
    respect_craft: { warmth: 0.8, respect: 1.1, integrity: 0.9, leverage: -0.2, resentment: -0.5, curiosity: 0.5 },
    treat_as_merch: { warmth: -0.3, respect: -0.2, integrity: -0.5, leverage: 0.4, resentment: 0.4, curiosity: -0.2 }
  };

  // ── 3. ГЛУБОКИЕ СЕМАНТИЧЕСКИЕ ПРОФИЛИ ВСЕХ 10 ПЕРСОНАЖЕЙ ────────────────
  // Каждый проработан на ОДИНАКОВУЮ глубину.
  const CHARACTER_SEMANTICS = {
    factory_boss: {
      psychology: {
        facade: 'Резкий и ворчливый технолог за раскройным столом.',
        core: 'Внимательный старик, который следит за каждым швом и переживает, чтобы смена получила деньги вовремя.',
        wound: 'Прошлый бренд закрылся и оставил смену без расчёта. Дочь учится на конструктора в СПб.',
        blindSpot: 'Иногда принимает вынужденную экономию в кризис за халтуру и вспылит раньше, чем дослушает.',
        moneyMeaning: 'Деньги — это оплата чужой работы в срок.'
      },
      voiceProfile: {
        atmosphere: 'Кофе без сахара, мел на пальцах, старые ножницы, короткие шутки и байки со службы.',
        voice: 'Прямой, резкий, с сухим юмором и заботой в мелких вопросах.',
        lexicon: ['строчка гуляет', 'сахар не ищи', 'кофе остыл', 'по линейке', 'куртку повесь'],
        topics: ['ткань и вес футера', 'сроки смены', 'прошлые бренды', 'учёба дочери'],
        taboos: ['офисный жаргон', '«и так сойдёт»', 'лесть без дела']
      },
      beliefWeights: { warmth: 1.0, respect: 1.25, integrity: 1.35, leverage: 0.4, resentment: 1.15, curiosity: 0.5 },
      actLenses: {
        sacrifice_margin_for_craft: { warmth: 1.8, respect: 2.2, integrity: 2.2, resentment: -1.4, note: 'не пожалел денег и перешил кривую строчку' },
        admit_mistake: { warmth: 1.2, respect: 1.3, integrity: 1.9, resentment: -1.0, note: 'прямо признал ошибку без отмазок' },
        radical_honesty: { warmth: 1.3, respect: 1.0, integrity: 2.1, resentment: -0.9, note: 'сказал как есть, без сказок' },
        show_vulnerability: { warmth: 1.4, respect: 0.1, integrity: 1.1, leverage: 0.0, note: 'не стал выдумывать несуществующие деньги' },
        shield_people: { warmth: 1.9, respect: 1.2, integrity: 1.3, resentment: -1.2, note: 'прикрыл смену и не свалил на людей' },
        pay_fair_for_labor: { warmth: 1.5, respect: 1.4, integrity: 1.2, resentment: -1.1, note: 'заплатил за работу в срок' },
        cut_corners_for_cash: { warmth: -1.4, respect: -1.8, integrity: -2.2, resentment: 2.1, note: 'сэкономил на пошиве ради быстрых денег' },
        hide_defect: { warmth: -1.8, respect: -2.1, integrity: -2.7, resentment: 2.5, note: 'отправил партию с браком и не сказал об этом' },
        buy_silence: { warmth: -1.7, respect: -1.5, integrity: -2.3, resentment: 2.0, note: 'попытался закрыть стыд деньгами' },
        take_corp_money: { warmth: -0.2, respect: -0.3, integrity: -0.8, resentment: 0.4, note: 'взял корпоративный чек' },
        bluff_strength: { warmth: 0.2, respect: 0.4, integrity: -0.9, resentment: 0.3, note: 'поиграл в генерала без доказательств' },
        defer_blame: { warmth: -1.6, respect: -1.9, integrity: -2.0, resentment: 2.2, note: 'свалил свой просчёт на чужие плечи' },
        treat_as_merch: { warmth: -1.0, respect: -1.4, integrity: -1.5, resentment: 1.3, note: 'посмотрел на ткань как на дешёвый расходник для ленты' }
      },
      contradictions: [
        { a: ['respect_craft', 'sacrifice_margin_for_craft', 'stay_underground'], b: ['cut_corners_for_cash', 'hide_defect', 'treat_as_merch'], label: 'слова о ремесле разошлись с экономией на шве', hit: { integrity: -2.0, resentment: 1.8, warmth: -1.0 } },
        { a: ['shield_people', 'pay_fair_for_labor'], b: ['use_people_as_tool', 'defer_blame'], label: 'говорил про уважение, а потом прикрылся сменой', hit: { integrity: -1.8, resentment: 2.0, respect: -1.2 } }
      ],
      attractors: [
        {
          id: 'friend', label: 'Свой парень · преемник', visibleLabel: 'Свой человек', cls: 'fx-good', tone: 'warm',
          target: { warmth: 7, respect: 6, integrity: 7, leverage: 0, resentment: 0, curiosity: 5 },
          imageOfYou: 'упрямый человек, которому можно оставить старый рулон',
          openings: [
            'Турка уже кипит. Стакан бери чистый, не тот, где мел плавает. Сядь на табурет, у тебя лицо как у человека, который опять забыл пообедать.',
            'А, явился. Куртку на гвоздь, только не на ножницы — я ими ещё три года резать собираюсь. Рассказывай, где сегодня горит.'
          ]
        },
        {
          id: 'mentor', label: 'Старый наставник за кофе', visibleLabel: 'Наставник', cls: 'fx-good', tone: 'respectful',
          target: { warmth: 4, respect: 5, integrity: 5, leverage: 1, resentment: 1, curiosity: 4 },
          imageOfYou: 'способный, но ещё торопливый — надо приглядывать за строчкой',
          openings: [
            'Сахар не ищи, его тут с 2004-го нет. Руки покажи — опять в клею и телефоне? Ладно, вытирай и давай по раскрою.',
            'Я тебе одну историю про старую казарму потом расскажу. Сейчас тихо: смотри на срез, видишь, куда нитка тянет?'
          ]
        },
        {
          id: 'partner', label: 'Уважаемый заказчик (ровно)', visibleLabel: 'Рабочий расчёт', cls: '', tone: 'sharp',
          target: { warmth: 0, respect: 3, integrity: 2, leverage: 1, resentment: 2, curiosity: 1 },
          imageOfYou: 'ровный заказчик — платишь вовремя, лишнего не спрашиваешь',
          openings: [
            'Бланк на столе, рулон у стены. Называй тираж и дату — кофе сегодня не ставил.',
            'Оплата прошла, смена на месте. Скажи по существу, что кроим и какой замок ставим.'
          ]
        },
        {
          id: 'wary', label: 'Копится осадок (тетрадь наготове)', visibleLabel: 'Настороже', cls: 'fx-bad', tone: 'wary',
          target: { warmth: -2, respect: -2, integrity: -3, leverage: 3, resentment: 5, curiosity: -1 },
          imageOfYou: 'начинаешь петлять и экономить не там — нужна страховка',
          openings: [
            'Не улыбайся, я не на свадьбу шью. На прошлом заказе резинка села — мне это кто объяснять будет, ты или святой дух?',
            'Коротко. У меня четверо людей ждут зарплату в пятницу, а не твои планы на квартал.'
          ]
        },
        {
          id: 'traitor', label: 'Двойная страховка (дублирует лекала)', visibleLabel: 'Ведёт двойную игру', cls: 'fx-bad', tone: 'bitter',
          target: { warmth: -5, respect: -4, integrity: -6, leverage: 5, resentment: 8, curiosity: -3 },
          imageOfYou: 'кинешь цех при первой возможности',
          openings: [
            'Я в своей тетради каждый миллиметр дублирую. Не смотри так — привычка, когда один раз остаёшься без расчёта.',
            'Да, я пересчитал партию сам. Не понравилось — ищи, кто считает с закрытыми глазами.'
          ]
        },
        {
          id: 'severed', label: 'Горький разрыв и чёрный список', visibleLabel: 'Разрыв', cls: 'fx-bad', tone: 'cold',
          target: { warmth: -8, respect: -6, integrity: -8, leverage: 2, resentment: 9, curiosity: -6 },
          imageOfYou: 'чужой человек',
          openings: [
            'Обрезки в углу, забери сегодня. Стол с утра занят.',
            'Не звони в цех. Номер дочери моей — тем более забудь.'
          ]
        }
      ],
      memoryEcho: {
        pos: (ep) => `Помню, как ты ${ep.interpretation}. За это чайник и держу тёплым.`,
        neg: (ep) => `А в тетради у меня дата стоит: ${ep.interpretation}. Не вырывай страницу.`
      }
    },

    reseller_broker: {
      psychology: {
        facade: 'Быстрый, насмешливый серый байер, у которого всегда включён калькулятор и открыта папка со скриншотами.',
        core: 'Устал быть тенью спекулянтов и втайне коллекционирует редкие ранние вещи, мечтая однажды стать легальным архивным куратором.',
        wound: 'Начинал у метро в 2016-м и слишком рано понял, что в серой зоне дружба заканчивается там, где появляется лишняя сотня тысяч.',
        blindSpot: 'Ищет двойное дно даже в чистой искренности — ему трудно поверить, что человек не держит козырь в рукаве.',
        moneyMeaning: 'Деньги — это очки за столом покера и способ не оказаться лохом. Кто откупается со страхом — добыча; кто держит цену — равный.'
      },
      voiceProfile: {
        atmosphere: 'Ночные чаты, синий свет телефона, скрины в «Избранном», запах холодной колы и дым у подъезда.',
        voice: 'Быстрый, ироничный, рубленые фразы с ухмылкой и встречной проверкой.',
        lexicon: ['греется кэш', 'не мигать', 'скрин', 'мой процент', 'вторичка', 'кто первый моргнёт', 'по-свойски'],
        topics: ['боты и рейды', 'настоящая цена хайпа', 'редкий архив', 'чужие слабости'],
        taboos: ['моральные лекции', '«мы выше денег»', 'наивная доверчивость']
      },
      beliefWeights: { warmth: 0.65, respect: 1.25, integrity: 0.9, leverage: 1.3, resentment: 0.95, curiosity: 1.0 },
      actLenses: {
        hold_line: { respect: 1.9, integrity: 1.0, leverage: -1.1, curiosity: 1.3, note: 'не моргнул, когда на тебя давили' },
        bluff_strength: { respect: 1.2, integrity: -0.2, leverage: -0.6, curiosity: 1.1, note: 'красиво загнул цифру — я такое уважаю' },
        radical_honesty: { warmth: 1.1, respect: 0.9, integrity: 1.5, curiosity: 1.0, note: 'выложил всё напрямую, без увёрток' },
        refuse_dirty_money: { respect: 1.5, integrity: 1.3, leverage: -0.9, curiosity: 1.2, note: 'отказался от лёгких денег' },
        protect_archive: { warmth: 1.0, respect: 1.4, integrity: 0.9, curiosity: 1.6, note: 'берёг ранние вещи, а не сливал их перекупам' },
        buy_silence: { warmth: -0.4, respect: -1.0, integrity: -1.0, leverage: 1.9, resentment: 0.4, note: 'откупился со страху вместо честного торга' },
        show_vulnerability: { warmth: 0.3, respect: -0.6, leverage: 1.6, curiosity: 0.5, note: 'дал слабину, когда дрожали руки' },
        cave_to_pressure: { respect: -1.8, leverage: 2.1, resentment: 0.2, curiosity: -0.6, note: 'сдался под первым давлением' },
        break_word: { warmth: -1.1, respect: -1.2, integrity: -1.8, leverage: 1.2, resentment: 1.8, note: 'кинул по договорённости' },
        cut_corners_for_cash: { respect: 0.2, integrity: -0.8, leverage: 0.8, curiosity: -0.3, note: 'срезал углы ради быстрых денег' }
      },
      contradictions: [
        { a: ['stay_underground', 'radical_honesty'], b: ['buy_silence', 'half_truth'], label: 'играл в чистого андеграундного, а сам откупался втихую', hit: { integrity: -1.5, leverage: 1.5, curiosity: 0.4 } },
        { a: ['bluff_strength'], b: ['show_vulnerability', 'cave_to_pressure'], label: 'хвастался силой, а на деле горит касса', hit: { respect: -1.8, leverage: 1.8 } }
      ],
      attractors: [
        {
          id: 'friend', label: 'Инсайдер · выход в белую', visibleLabel: 'Свой человек', cls: 'fx-good', tone: 'playful',
          target: { warmth: 6, respect: 7, integrity: 5, leverage: 0, resentment: 0, curiosity: 7 },
          imageOfYou: 'игрок, с которым можно вылезти из серого оборота',
          openings: [
            'Бот-сетка сдохла ещё в три ночи, у меня остался лог. Бери колу, покажу, кто тебя палил.',
            'У меня тут три коробки с первой волны 2019-го лежат. Не на продажу — просто хочу понять, как ты их шил.'
          ]
        },
        {
          id: 'ally', label: 'Тихий канал и архив', visibleLabel: 'Союзник', cls: 'fx-good', tone: 'sharp',
          target: { warmth: 3, respect: 4, integrity: 3, leverage: 1, resentment: 1, curiosity: 5 },
          imageOfYou: 'умный партнёр без лишних просьб',
          openings: [
            'Два админа из чатов готовы слить инфу раньше старта. Возьмёмся или сам отобьёшься?',
            'Скинул тебе цену с Авито, посмотри динамику. Твои размеры за ночь уходят в плюс.'
          ]
        },
        {
          id: 'partner', label: 'Ровный серый обмен', visibleLabel: 'Рабочий расчёт', cls: '', tone: 'calculating',
          target: { warmth: 0, respect: 2, integrity: 1, leverage: 2, resentment: 2, curiosity: 2 },
          imageOfYou: 'контрагент, пока сходится процент',
          openings: [
            'Цифру называй. Сколько остатков, какой срок, какой мой кусок.',
            'Скрины включил, кофе не нужен. Чего хотел?'
          ]
        },
        {
          id: 'using_you', label: 'Тянет ресурс и держит на проценте', visibleLabel: 'Улыбается с расчётом', cls: 'fx-bad', tone: 'calculating',
          target: { warmth: -1, respect: -2, integrity: -1, leverage: 6, resentment: 3, curiosity: -1 },
          imageOfYou: 'удобный бренд, который боится шума',
          openings: [
            'Процент теперь на три пункта выше. Не обижайся — сервера дорогие, а парни в чате нервные.',
            'Я придержал пару постов, чтобы не раздували. Потом сочтёмся.'
          ]
        },
        {
          id: 'traitor', label: 'Скрины на продажу · двойная игра', visibleLabel: 'Ведёт двойную игру', cls: 'fx-bad', tone: 'bitter',
          target: { warmth: -4, respect: -4, integrity: -5, leverage: 7, resentment: 7, curiosity: -3 },
          imageOfYou: 'цель, которую выгодно сдать',
          openings: [
            'Смешное голосовое от тебя нашёл в архиве. Как думаешь, сколько за него дадут в соседнем канале?',
            'Два покупателя уже спрашивали твой прайс на остатки. Пока не отвечал.'
          ]
        },
        {
          id: 'severed', label: 'Кровник ресейла', visibleLabel: 'Разрыв', cls: 'fx-bad', tone: 'cold',
          target: { warmth: -7, respect: -5, integrity: -6, leverage: 3, resentment: 8, curiosity: -5 },
          imageOfYou: 'враг на следующем дропе',
          openings: [
            'Забей. На следующем запуске сам увидишь, как скриншоты работают.',
            'Не пиши сюда.'
          ]
        }
      ],
      memoryEcho: {
        pos: (ep) => `Зафиксировал ещё тогда: ${ep.interpretation}. Редкий ход.`,
        neg: (ep) => `Папка «Избранное» помнит: ${ep.interpretation}.`
      }
    },

    zine_editor: {
      psychology: {
        facade: 'Прямой редактор с блокнотом и короткими вопросами.',
        core: 'Собирает реальные истории про работу маленьких брендов и пишет книгу.',
        wound: 'Ушла из коммерческого журнала после того, как редакция сняла её разбор ради спонсорской интеграции.',
        blindSpot: 'Иногда судит вынужденную экономию маленькой студии слишком жёстко, не видя кассовых разрывов.',
        moneyMeaning: 'Если рядом с текстом появляются деньги заказчика — это уже не редакционный материал, а договорная публикация.'
      },
      voiceProfile: {
        atmosphere: 'Вёрстка, типография, блокнот с пометками, остывший чай.',
        voice: 'Сухой, точный, без лишних эпитетов.',
        lexicon: ['проверим по фактам', 'пресс-релиз', 'даты и суммы', 'черновик книги'],
        topics: ['экономика студии', 'условия сделок', 'ошибки запусков'],
        taboos: ['PR-штампы', 'лозунги без цифр', 'попытка оплатить хороший текст']
      },
      beliefWeights: { warmth: 0.75, respect: 1.2, integrity: 1.5, leverage: 0.4, resentment: 1.0, curiosity: 1.15 },
      actLenses: {
        radical_honesty: { warmth: 1.4, respect: 1.5, integrity: 2.3, curiosity: 1.4, resentment: -1.0, note: 'ответил по существу, не пряча цифры и риски' },
        keep_word: { warmth: 1.1, respect: 1.4, integrity: 2.1, resentment: -0.9, curiosity: 0.9, note: 'решения совпали с тем, что говорил в сложный момент' },
        refuse_dirty_money: { warmth: 1.0, respect: 1.6, integrity: 2.2, curiosity: 1.3, note: 'отказался от удобных денег, чтобы сохранить редакционную свободу' },
        admit_mistake: { warmth: 1.0, respect: 1.1, integrity: 1.8, resentment: -0.8, note: 'публично разобрал ошибку без отговорок' },
        buy_silence: { warmth: -1.9, respect: -1.8, integrity: -2.8, resentment: 2.4, curiosity: -1.0, note: 'попытался снять вопрос деньгами' },
        take_corp_money: { warmth: -0.8, respect: -0.8, integrity: -1.6, resentment: 1.1, curiosity: -0.4, note: 'принял деньги, которые ограничивают свободу решений' },
        half_truth: { warmth: -0.9, respect: -0.9, integrity: -2.0, resentment: 1.2, curiosity: -0.8, note: 'оставил за скобками неудобные цифры' },
        sell_out_aesthetic: { warmth: -1.0, respect: -1.3, integrity: -1.9, resentment: 1.2, curiosity: -1.1, note: 'подменил живую работу витриной ради охватов' },
        stay_underground: { warmth: 0.8, respect: 0.8, integrity: 1.2, curiosity: 0.9, note: 'сохранил фокус на ядре и не разменял голос на шум' },
        shield_people: { warmth: 1.1, respect: 0.9, integrity: 1.2, note: 'не списал ошибку на команду ради красивого отчёта' }
      },
      contradictions: [
        { a: ['stay_underground', 'refuse_dirty_money', 'radical_honesty'], b: ['take_corp_money', 'buy_silence', 'sell_out_aesthetic'], label: 'громкий андеграунд-манифест против реальной сделки', hit: { integrity: -2.4, resentment: 2.0, curiosity: 0.5 } },
        { a: ['keep_word'], b: ['half_truth', 'break_word'], label: 'обещал прозрачность, а потом спрятал детали', hit: { integrity: -2.0, resentment: 1.7 } }
      ],
      attractors: [
        {
          id: 'friend', label: 'Летописец · глава книги', visibleLabel: 'Свой человек', cls: 'fx-good', tone: 'warm',
          target: { warmth: 6, respect: 7, integrity: 8, leverage: 0, resentment: 0, curiosity: 8 },
          imageOfYou: 'живая история для финала книги',
          openings: [
            'Диктофон выключила. Чай остыл, зато макет сдали. Расскажи, как ты вообще спишь после этой недели.',
            'В четвёртую главу нужен живой диалог про цех, не про маркетинг. Есть пять минут?'
          ]
        },
        {
          id: 'mentor', label: 'Медиа-щит сцены', visibleLabel: 'Союзник', cls: 'fx-good', tone: 'respectful',
          target: { warmth: 3, respect: 5, integrity: 6, leverage: 0, resentment: 1, curiosity: 5 },
          imageOfYou: 'независимый голос, который стоит защищать',
          openings: [
            'Мне скинули слух про твои возвраты. Дай реальную цифру — поставлю до того, как это раздуют.',
            'Номер уходит в типографию в четверг. Успеешь дать комментарий на два абзаца?'
          ]
        },
        {
          id: 'partner', label: 'Честный скептик', visibleLabel: 'Присматривается', cls: '', tone: 'sharp',
          target: { warmth: 0, respect: 2, integrity: 2, leverage: 0, resentment: 2, curiosity: 3 },
          imageOfYou: 'проект под вопросом',
          openings: [
            'Даты, суммы, тираж. Остальное оставь для сторис.',
            'Три вопроса, пять минут. Без прилагательных.'
          ]
        },
        {
          id: 'wary', label: 'Усталый критик', visibleLabel: 'Настороже', cls: 'fx-bad', tone: 'wary',
          target: { warmth: -2, respect: -2, integrity: -4, leverage: 1, resentment: 5, curiosity: -1 },
          imageOfYou: 'слова расходятся со сделками',
          openings: [
            'В марте ты говорил одно, в выписке за эту неделю другое. Какую версию ставим в номер?',
            'У меня нет времени на формулировки юристов. Да или нет?'
          ]
        },
        {
          id: 'traitor', label: 'Разоблачитель (копит факты)', visibleLabel: 'Ведёт двойную игру', cls: 'fx-bad', tone: 'bitter',
          target: { warmth: -5, respect: -4, integrity: -7, leverage: 3, resentment: 8, curiosity: 1 },
          imageOfYou: 'фактура для жёсткой колонки',
          openings: [
            'Колонка уже вёрстается. Я уточняю два факта, чтобы потом не было претензий к редакции.',
            'Подписи и даты сошлись. Заголовок тебе не понравится.'
          ]
        },
        {
          id: 'severed', label: 'Информационный бан', visibleLabel: 'Разрыв', cls: 'fx-bad', tone: 'cold',
          target: { warmth: -7, respect: -6, integrity: -8, leverage: 1, resentment: 8, curiosity: -6 },
          imageOfYou: 'закрытая тема',
          openings: [
            'Мы сняли твой блок из номера. По всем вопросам — на почту редакции.',
            'Комментарий больше не требуется.'
          ]
        }
      ],
      memoryEcho: {
        pos: (ep) => `В черновике это помечено звездой: ${ep.interpretation}.`,
        neg: (ep) => `На полях до сих пор записано: ${ep.interpretation}.`
      }
    },

    lead_designer: {
      psychology: {
        facade: 'Тихий, погружённый в кальки старший дизайнер, который редко спорит сразу и молча переводит твои голосовые в силуэты.',
        core: 'Упрямый, ранимый творец: для него `.solutions` — первый шанс подписать собственное имя под живой вещью.',
        wound: 'Два года делал безликий корпоративный мерч и чуть не ушёл из профессии; боится снова стать «невидимыми руками».',
        blindSpot: 'Воспринимает спешку и жёсткий тон в аврале как личное обесценивание, долго нося обиду внутри.',
        moneyMeaning: 'Деньги — это подтверждение ценности его труда и право на паузу. Экономия на команде ради хайпа ранит сильнее, чем общее безденежье.'
      },
      voiceProfile: {
        atmosphere: 'Поздний вечер в студии, гул настольной лампы, мятые кальки, голосовые по три минуты и банка энергетика у ножниц.',
        voice: 'Мягкий, образный, чуть усталый, с паузами. Говорит через форму, вес, дыхание ткани и честность линии.',
        lexicon: ['силуэт не дышит', 'не сувенир', 'моё имя рядом', 'в стол', 'кроет от темпа', 'живой крой'],
        topics: ['экспериментальный альбом', 'усталость команды', 'гордость за форму', 'граница между искусством и штамповкой'],
        taboos: ['«и так схавают»', '«просто сделай быстрее»', 'присвоение чужой идеи']
      },
      beliefWeights: { warmth: 1.35, respect: 1.15, integrity: 1.15, leverage: 0.45, resentment: 1.3, curiosity: 0.8 },
      actLenses: {
        share_credit: { warmth: 2.2, respect: 1.8, integrity: 1.7, resentment: -1.8, curiosity: 1.1, note: 'не спрятал моё имя за логотипом' },
        shield_people: { warmth: 2.0, respect: 1.4, integrity: 1.4, resentment: -1.5, note: 'сбавил темп, чтобы мы не сгорели в ноль' },
        listen_deeply: { warmth: 1.7, respect: 1.2, integrity: 1.0, resentment: -1.2, note: 'услышал, что я пытался сказать про форму' },
        sacrifice_margin_for_craft: { warmth: 1.4, respect: 1.8, integrity: 1.6, resentment: -1.0, note: 'защитил идею, даже когда было дорого' },
        pay_fair_for_labor: { warmth: 1.4, respect: 1.1, integrity: 1.1, resentment: -1.1, note: 'не отмахнулся от нашей усталости' },
        hog_credit: { warmth: -2.1, respect: -1.5, integrity: -1.8, resentment: 2.5, note: 'присвоил мою работу и оставил без имени' },
        use_people_as_tool: { warmth: -2.3, respect: -1.4, integrity: -1.6, resentment: 2.6, note: 'выжимал нас без пауз, пока горел хайп' },
        dismiss_voice: { warmth: -1.6, respect: -1.1, integrity: -0.9, resentment: 1.9, note: 'просто перелистнул эскиз, не дослушав' },
        treat_as_merch: { warmth: -1.2, respect: -1.4, integrity: -1.3, resentment: 1.4, note: 'отнёсся к вещи как к обычному мерчу' },
        cut_corners_for_cash: { warmth: -1.0, respect: -1.3, integrity: -1.2, resentment: 1.3, note: 'обрезал вещь прямо по живому' }
      },
      contradictions: [
        { a: ['shield_people', 'share_credit', 'listen_deeply'], b: ['use_people_as_tool', 'hog_credit', 'dismiss_voice'], label: 'звал семьёй, а потом оставил без голоса и сна', hit: { warmth: -2.0, resentment: 2.3, integrity: -1.8 } },
        { a: ['respect_craft', 'sacrifice_margin_for_craft'], b: ['treat_as_merch', 'cut_corners_for_cash'], label: 'обещал настоящую вещь, а гонит штамповку', hit: { respect: -1.8, resentment: 1.8 } }
      ],
      attractors: [
        {
          id: 'friend', label: 'Соавтор и равное имя', visibleLabel: 'Свой человек', cls: 'fx-good', tone: 'warm',
          target: { warmth: 8, respect: 7, integrity: 6, leverage: 0, resentment: 0, curiosity: 6 },
          imageOfYou: 'соавтор, которому хочется показать ночной альбом',
          openings: [
            'Потрогай рукав — я переделал пройму, теперь не тянет, когда поднимаешь руку. И да, альбом с собой.',
            'Лампу не выключай, я две новые выкройки разложил. Надо решить, куда ставить внутренний карман.'
          ]
        },
        {
          id: 'ally', label: 'Верное плечо студии', visibleLabel: 'Союзник', cls: 'fx-good', tone: 'warm',
          target: { warmth: 5, respect: 4, integrity: 4, leverage: 0, resentment: 1, curiosity: 4 },
          imageOfYou: 'партнёр, который слышит и людей, и крой',
          openings: [
            'Вытачку перенёс на полтора сантиметра. Глянешь сейчас, пока мел не стёрся?',
            'Спать надо, но мне нравится, как села спинка. Заварим ещё?'
          ]
        },
        {
          id: 'partner', label: 'Тихий исполнитель (искра ушла)', visibleLabel: 'Рабочий расчёт', cls: '', tone: 'neutral',
          target: { warmth: 0, respect: 2, integrity: 1, leverage: 1, resentment: 3, curiosity: 0 },
          imageOfYou: 'заказчик с ТЗ',
          openings: [
            'Поправил по твоему голосовому. Файл в общей папке.',
            'Срок завтра к шести, успею. Без лишних изменений, ладно?'
          ]
        },
        {
          id: 'wary', label: 'Обиженный творец (рисует в стол)', visibleLabel: 'Настороже', cls: 'fx-bad', tone: 'wary',
          target: { warmth: -3, respect: -2, integrity: -3, leverage: 2, resentment: 6, curiosity: -1 },
          imageOfYou: 'вспоминаешь, только когда горит эскиз',
          openings: [
            'Шея деревянная, третья ночь подряд. Можно хотя бы один день без «срочно к утру»?',
            'Я не спорю с ценой. Просто скажи: на бирке вообще будет чья-то фамилия или только логотип?'
          ]
        },
        {
          id: 'traitor', label: 'Тайный раскол (уводит лекала)', visibleLabel: 'Ведёт двойную игру', cls: 'fx-bad', tone: 'bitter',
          target: { warmth: -6, respect: -4, integrity: -6, leverage: 4, resentment: 8, curiosity: -2 },
          imageOfYou: 'основатель, который забывает имена',
          openings: [
            'Исходники у меня на личном диске. Не потому что ворую — просто хочу, чтобы они не пропали.',
            'Мне звонили из соседней студии. Пока не ответил.'
          ]
        },
        {
          id: 'severed', label: 'Уход и пустая студия', visibleLabel: 'Разрыв', cls: 'fx-bad', tone: 'cold',
          target: { warmth: -8, respect: -6, integrity: -7, leverage: 2, resentment: 9, curiosity: -6 },
          imageOfYou: 'пустой стол',
          openings: [
            'Ключи под ковриком, кальки забрал. Ножницы твои не трогал.',
            'Удачи с новым человеком.'
          ]
        }
      ],
      memoryEcho: {
        pos: (ep) => `А я помню: ${ep.interpretation}.`,
        neg: (ep) => `Помню, как ты ${ep.interpretation}. Вот с тех пор и сижу молча.`
      }
    },

    angel_shark: {
      formal: true,
      psychology: {
        facade: 'Спокойный переговорщик на «вы», считает маржу и возвраты.',
        core: 'Пайщики фонда ждут успешный проект — впервые хочет довести бренд до прибыли, а не просто закрыть его.',
        wound: 'Четыре из шести прошлых брендов пришлось ликвидировать.',
        blindSpot: 'Считает, что любое решение упирается в цену и запас на счёте.',
        moneyMeaning: 'Пока нет финансовой подушки, у студии слабая позиция на переговорах.'
      },
      voiceProfile: {
        atmosphere: 'Переговорная, вода на столе, таблицы на экране.',
        voice: 'Негромкий, ровный, вежливый, на «вы».',
        lexicon: ['ликвидность', 'выписка', 'пункт договора', 'возвраты', 'условия'],
        topics: ['маржа', 'контроль расходов', 'сделки', 'масштабирование'],
        taboos: ['сленг', 'истерики', 'цифры без подтверждения']
      },
      beliefWeights: { warmth: 0.3, respect: 1.4, integrity: 0.85, leverage: 1.5, resentment: 0.8, curiosity: 0.75 },
      actLenses: {
        hold_line: { respect: 2.0, integrity: 1.1, leverage: -1.3, curiosity: 1.2, note: 'вы удержали позицию без истерики и с цифрами' },
        keep_word: { respect: 1.7, integrity: 1.4, leverage: -0.7, note: 'вы исполнили договор в срок' },
        refuse_dirty_money: { respect: 1.3, integrity: 1.2, leverage: -0.8, curiosity: 1.3, note: 'вы отказались от кэша, даже находясь на грани' },
        sacrifice_margin_for_craft: { respect: 0.6, integrity: 0.9, leverage: 0.2, curiosity: 0.6, note: 'вы сделали дорогой жест ради качества' },
        show_vulnerability: { warmth: 0.1, respect: -0.9, leverage: 2.0, curiosity: 0.3, note: 'вы показали усталость и тонкий запас' },
        cave_to_pressure: { respect: -2.0, leverage: 2.3, note: 'вы сдались до начала реального торга' },
        bluff_strength: { respect: -0.4, integrity: -1.0, leverage: 0.9, note: 'вы держали уверенный тон, хотя выписка говорила иное' },
        break_word: { respect: -2.0, integrity: -2.1, leverage: 1.4, resentment: 2.2, note: 'вы нарушили условие договора' },
        take_corp_money: { respect: 0.5, integrity: -0.2, leverage: 0.9, note: 'вы приняли язык денег' },
        buy_silence: { respect: -0.6, integrity: -0.9, leverage: 1.5, note: 'вы решили заплатить за тишину' }
      },
      contradictions: [
        { a: ['hold_line', 'bluff_strength'], b: ['show_vulnerability', 'cave_to_pressure'], label: 'говорил о силе, а в кассе пусто', hit: { respect: -2.0, leverage: 2.0 } },
        { a: ['refuse_dirty_money'], b: ['take_corp_money', 'buy_silence'], label: 'декларировал свободу, а сам взял дорогой поводок', hit: { integrity: -1.5, leverage: 1.4 } }
      ],
      attractors: [
        {
          id: 'partner', label: 'Равное инвест-плечо', visibleLabel: 'Равный партнёр', cls: 'fx-good', tone: 'respectful',
          target: { warmth: 2, respect: 7, integrity: 5, leverage: 0, resentment: 0, curiosity: 5 },
          imageOfYou: 'основатель с твёрдыми цифрами',
          openings: [
            'Вода на столе, кондиционер убавил. Прошёл по вашей выписке за квартал — готов обсуждать условия без дисконта.',
            'Пайщики впервые за год не задавали лишних вопросов по вашему блоку. Есть предложение на следующий транш.'
          ]
        },
        {
          id: 'rival', label: 'Уважительный противник', visibleLabel: 'Соперник', cls: '', tone: 'sharp',
          target: { warmth: 0, respect: 5, integrity: 3, leverage: 2, resentment: 3, curiosity: 4 },
          imageOfYou: 'сильный игрок, который не отдаёт контроль',
          openings: [
            'Отказ зафиксировал. Остаточный спрос по вашей нише всё равно интересен — вернёмся после релиза.',
            'У вас дорогая себестоимость, но упрямства хватает. Посмотрим, кто первым устанет.'
          ]
        },
        {
          id: 'wary', label: 'Холодный расчёт', visibleLabel: 'Присматривается', cls: '', tone: 'cold',
          target: { warmth: 0, respect: 1, integrity: 1, leverage: 3, resentment: 2, curiosity: 2 },
          imageOfYou: 'актив под наблюдением',
          openings: [
            'Выписка, остатки на складе, процент возвратов. Про посты в Telegram я уже прочитал.',
            'Десять минут между встречами. Называйте цифры.'
          ]
        },
        {
          id: 'using_you', label: 'Скрытая удавка · кабальная оговорка', visibleLabel: 'Улыбается с расчётом', cls: 'fx-bad', tone: 'calculating',
          target: { warmth: -1, respect: -2, integrity: -1, leverage: 7, resentment: 3, curiosity: -1 },
          imageOfYou: 'держитесь за мой бридж',
          openings: [
            'Пункт 4.2 просто уточняет лимит расходов при задержке поставки. Обычная формальность — подпишите к вечеру.',
            'Могу закрыть кассовый разрыв сегодня. Условия в письме, страница третья.'
          ]
        },
        {
          id: 'traitor', label: 'Рейдер · ждёт кассового разрыва', visibleLabel: 'Ведёт двойную игру', cls: 'fx-bad', tone: 'cold',
          target: { warmth: -4, respect: -4, integrity: -5, leverage: 8, resentment: 6, curiosity: -2 },
          imageOfYou: 'актив под выкуп',
          openings: [
            'Ваши подрядчики уже звонили по поводу отсрочки. Странно, как быстро обновляется таблица.',
            'Фонд готов выкупить остатки и имя. Предложение действует до пятницы.'
          ]
        },
        {
          id: 'severed', label: 'Холодная война с фондом', visibleLabel: 'Разрыв', cls: 'fx-bad', tone: 'cold',
          target: { warmth: -6, respect: -5, integrity: -5, leverage: 4, resentment: 8, curiosity: -5 },
          imageOfYou: 'закрытая строка',
          openings: [
            'Кредитная линия отозвана. Договор закрыт в одностороннем порядке.',
            'Всего доброго.'
          ]
        }
      ],
      memoryEcho: {
        pos: (ep) => `В протоколе отмечено: ${ep.interpretation}.`,
        neg: (ep) => `В расчёте риска это учтено: ${ep.interpretation}.`
      }
    },

    community_voice: {
      psychology: {
        facade: 'Живой, открытый, слегка шумный лидер фанатского чата — свой парень с двора и ночной типографии.',
        core: 'Для него `.solutions` — единственное место в городе, где его слово реально слышат. Мечтает выпустить фанатский зин.',
        wound: 'Боится оказаться «бесплатным модератором-щитом», которого зовут тушить пожары и забывают, когда приходят деньги.',
        blindSpot: 'Склонен принимать твою занятость и тишину за высокомерие, если не объяснить прямо.',
        moneyMeaning: 'Деньги не чинят обиду очереди. Честный разговор и признание брака сильнее дорогой рекламы и подачек.'
      },
      voiceProfile: {
        atmosphere: 'Ночная типография, скрины Telegram, мёрзнущая очередь у точки, бирки в руках и живой смех.',
        voice: 'Тёплый, быстрый, чуть сбивчивый, без манерности и корпоративных формул.',
        lexicon: ['ребята в чате', 'не прячься', 'бирка кривая', 'за тебя вписался', 'вывезем', 'честный разбор'],
        topics: ['очереди и доставка', 'старая первая партия', 'фанатский зин', 'уважение к покупателю'],
        taboos: ['сухой PR-ответ', '«так получилось»', 'высокомерное молчание']
      },
      beliefWeights: { warmth: 1.35, respect: 0.95, integrity: 1.35, leverage: 0.35, resentment: 1.25, curiosity: 0.7 },
      actLenses: {
        radical_honesty: { warmth: 1.8, respect: 1.2, integrity: 2.1, resentment: -1.5, note: 'не спрятался за менеджерами и вышел в чат сам' },
        admit_mistake: { warmth: 1.6, respect: 1.0, integrity: 1.8, resentment: -1.3, note: 'честно извинился перед ребятами — даже злые остыли' },
        listen_deeply: { warmth: 1.7, respect: 0.9, integrity: 1.1, resentment: -1.2, note: 'услышал двор, а не только графики' },
        stay_underground: { warmth: 1.4, respect: 1.0, integrity: 1.2, note: 'не забыл, с кого всё начиналось' },
        shield_people: { warmth: 1.6, respect: 1.1, integrity: 1.2, note: 'не бросил своих, когда завалило' },
        sacrifice_margin_for_craft: { warmth: 1.4, respect: 1.2, integrity: 1.4, note: 'не сунул брак людям ради быстрого чека' },
        buy_silence: { warmth: -1.8, respect: -1.2, integrity: -2.0, resentment: 2.2, note: 'кинул скидку как кость вместо живого ответа' },
        defer_blame: { warmth: -1.7, respect: -1.3, integrity: -1.9, resentment: 2.3, note: 'перевёл стрелки на людей, которые за тебя стояли' },
        dismiss_voice: { warmth: -1.6, respect: -0.9, integrity: -1.2, resentment: 2.0, note: 'отмахнулся от чата' },
        take_corp_money: { warmth: -0.9, respect: -0.5, integrity: -1.2, resentment: 1.2, note: 'взял корпоративный чек, и чат сразу зашумел' },
        hide_defect: { warmth: -1.8, respect: -1.4, integrity: -2.2, resentment: 2.4, note: 'продал кривой товар своим и промолчал' }
      },
      contradictions: [
        { a: ['stay_underground', 'radical_honesty'], b: ['buy_silence', 'dismiss_voice', 'take_corp_money'], label: 'звал чат «своими», а потом пропал за деньгами', hit: { warmth: -2.0, integrity: -2.1, resentment: 2.1 } },
        { a: ['shield_people'], b: ['defer_blame', 'hide_defect'], label: 'обещал честность, но спрятал брак от людей', hit: { integrity: -2.2, resentment: 2.2 } }
      ],
      attractors: [
        {
          id: 'friend', label: 'Брат двора · совет комьюнити', visibleLabel: 'Свой человек', cls: 'fx-good', tone: 'warm',
          target: { warmth: 8, respect: 6, integrity: 7, leverage: 0, resentment: 0, curiosity: 5 },
          imageOfYou: 'свой основатель',
          openings: [
            'В типографии обрезки остались, я на них первый разворот зина напечатал. Смотри, криво, зато по-живому.',
            'В чате сегодня тихо, только двое спорят, какой размер лучше на рост 178. Закинь строчку, если есть минута.'
          ]
        },
        {
          id: 'ally', label: 'Голос бренда', visibleLabel: 'Союзник', cls: 'fx-good', tone: 'warm',
          target: { warmth: 5, respect: 4, integrity: 4, leverage: 0, resentment: 1, curiosity: 4 },
          imageOfYou: 'можно помогать тушить шум',
          openings: [
            'Пять человек спросили про срок отправки. Скажи дату — я закреплю в шапке и все успокоятся.',
            'Бирка на XL уехала вправо на паре вещей. Напишу, что поменяем, окей?'
          ]
        },
        {
          id: 'partner', label: 'Честный критик', visibleLabel: 'Присматривается', cls: '', tone: 'neutral',
          target: { warmth: 0, respect: 2, integrity: 2, leverage: 0, resentment: 2, curiosity: 2 },
          imageOfYou: 'не прикрываю вслепую',
          openings: [
            'Я просто пересылаю скрины из лички. Выводы делай сам.',
            'К прошлой партии вопросов не было. По этой уже есть.'
          ]
        },
        {
          id: 'wary', label: 'Уставший фанат', visibleLabel: 'Настороже', cls: 'fx-bad', tone: 'wary',
          target: { warmth: -3, respect: -2, integrity: -3, leverage: 1, resentment: 5, curiosity: -1 },
          imageOfYou: 'забываешь первых людей',
          openings: [
            'Я не менеджер поддержки, чтобы отдуваться за задержку в две недели. Ответь им сам.',
            'Половина старых ушла в соседний чат. Остались только перекупы.'
          ]
        },
        {
          id: 'traitor', label: 'Бунтовщик поневоле (пишет разбор)', visibleLabel: 'Ведёт двойную игру', cls: 'fx-bad', tone: 'bitter',
          target: { warmth: -5, respect: -4, integrity: -6, leverage: 3, resentment: 8, curiosity: -1 },
          imageOfYou: 'надо рассказать людям факты',
          openings: [
            'Собрал все фото брака и переписки в один пост. Даю тебе час ответить до публикации.',
            'Не пиши мне про «закрытую историю». Я уже нажал «Сохранить черновик».'
          ]
        },
        {
          id: 'severed', label: 'Раскол ядра и тихий бойкот', visibleLabel: 'Разрыв', cls: 'fx-bad', tone: 'cold',
          target: { warmth: -8, respect: -6, integrity: -7, leverage: 2, resentment: 9, curiosity: -6 },
          imageOfYou: 'чужой бренд',
          openings: [
            'Админку передал. Меня там больше нет.',
            'Сами разгребайте.'
          ]
        }
      ],
      memoryEcho: {
        pos: (ep) => `В чате до сих пор помнят: ${ep.interpretation}.`,
        neg: (ep) => `Люди это в закреп не забыли: ${ep.interpretation}.`
      }
    },

    courier_captain: {
      psychology: {
        facade: 'Суровый, немногословный старший курьер на мопеде, всегда в движении и под дождём.',
        core: 'В прошлом автомеханик; несёт личную ответственность за каждого парня на линии и устал видеть, как хорошие команды сдаются при первом завале.',
        wound: 'На прошлых работах за чужие ошибки всегда штрафовали доставку — это его личная красная линия.',
        blindSpot: 'Любой перевод заказов в стороннюю службу воспринимает как недоверие к себе и своим людям.',
        moneyMeaning: 'Оплата ночного рейса и чая — это знак, что ты не считаешь курьеров расходным материалом.'
      },
      voiceProfile: {
        atmosphere: 'Мокрый асфальт, шум мопеда в трубке, термос горячего чая у склада, запах бензина и ночи.',
        voice: 'Короткий, ветреный, прикладной, только глаголы действия и ноль воды.',
        lexicon: ['принял', 'встали в центре', 'люди не расходник', 'вывезем', 'ночной круг', 'на чести'],
        topics: ['дорога и погода', 'усталость ребят', 'лица постоянных клиентов', 'перегрузка склада'],
        taboos: ['длинная философия', 'штрафы за чужой просчёт', 'пафос']
      },
      beliefWeights: { warmth: 1.15, respect: 1.2, integrity: 1.25, leverage: 0.45, resentment: 1.3, curiosity: 0.35 },
      actLenses: {
        shield_people: { warmth: 2.0, respect: 1.6, integrity: 1.5, resentment: -1.6, note: 'прикрыл линию, когда город встал' },
        pay_fair_for_labor: { warmth: 1.8, respect: 1.5, integrity: 1.4, resentment: -1.4, note: 'оплатил ночь и чай честно, не зажал' },
        keep_word: { warmth: 1.3, respect: 1.5, integrity: 1.8, resentment: -1.2, note: 'сказал «приеду» — значит, сделал' },
        admit_mistake: { warmth: 1.0, respect: 1.1, integrity: 1.5, resentment: -1.0, note: 'не свалил завал склада на дорогу' },
        use_people_as_tool: { warmth: -2.2, respect: -1.6, integrity: -1.6, resentment: 2.6, note: 'посмотрел на ребят как на колёса — менять, когда сотрутся' },
        defer_blame: { warmth: -2.0, respect: -1.8, integrity: -2.0, resentment: 2.5, note: 'переложил косяки офиса на тех, кто на дороге' },
        cut_corners_for_cash: { warmth: -1.3, respect: -1.4, integrity: -1.5, resentment: 1.8, note: 'урезал бюджет линии, когда мы и так на пределе' },
        break_word: { warmth: -1.4, respect: -1.6, integrity: -2.0, resentment: 2.0, note: 'обещал закрыть окно и пропал' }
      },
      contradictions: [
        { a: ['shield_people', 'pay_fair_for_labor'], b: ['use_people_as_tool', 'defer_blame'], label: 'говорил «моя команда», а подставил линию под штраф', hit: { warmth: -2.1, resentment: 2.4, integrity: -1.8 } }
      ],
      attractors: [
        {
          id: 'friend', label: 'Ночная гильдия Daud', visibleLabel: 'Свой человек', cls: 'fx-good', tone: 'warm',
          target: { warmth: 7, respect: 7, integrity: 6, leverage: 0, resentment: 0, curiosity: 3 },
          imageOfYou: 'командир, за которого ребята выедут и в ливень, и в ночь',
          openings: [
            'Бак полный, в термосе мята. Если завал — пиши, парни заберут центр до шести утра.',
            'Тормоза на четвёртом мопеде перебрал, шуршит как новый. Сколько коробок на вечер?'
          ]
        },
        {
          id: 'ally', label: 'Надёжное плечо линии', visibleLabel: 'Союзник', cls: 'fx-good', tone: 'respectful',
          target: { warmth: 4, respect: 5, integrity: 4, leverage: 0, resentment: 1, curiosity: 2 },
          imageOfYou: 'уважаешь дорогу',
          openings: [
            'Пакеты сухие, скотч взял с запасом. Давай список адресов.',
            'Вчера парень с Чистых сам вышел встречать под дождём — сказал спасибо за прошлый раз.'
          ]
        },
        {
          id: 'partner', label: 'Сухой подряд по графику', visibleLabel: 'Рабочий расчёт', cls: '', tone: 'neutral',
          target: { warmth: 0, respect: 2, integrity: 1, leverage: 1, resentment: 2, curiosity: 0 },
          imageOfYou: 'клиент по графику',
          openings: [
            'Коробки у двери, лист с адресами в чате. Довезём.',
            'Если до девяти не отдашь, переносим на утро.'
          ]
        },
        {
          id: 'wary', label: 'Обида за линию', visibleLabel: 'Настороже', cls: 'fx-bad', tone: 'wary',
          target: { warmth: -3, respect: -2, integrity: -3, leverage: 2, resentment: 5, curiosity: -1 },
          imageOfYou: 'экономишь на ребятах',
          openings: [
            'Парни четвёртый час мокнут из-за того, что на складе перепутали этикетки. Кто им это закроет?',
            'Колёса не казённые. Предупреждай заранее.'
          ]
        },
        {
          id: 'traitor', label: 'Тихий саботаж · забастовка', visibleLabel: 'Ведёт двойную игру', cls: 'fx-bad', tone: 'bitter',
          target: { warmth: -6, respect: -5, integrity: -6, leverage: 5, resentment: 8, curiosity: -3 },
          imageOfYou: 'терпение кончается',
          openings: [
            'Сегодня двое не вышли на смену. Я их не заставлял.',
            'Ещё один штраф за чужой косяк — поставим мопеды к забору.'
          ]
        },
        {
          id: 'severed', label: 'Уход всей линии', visibleLabel: 'Разрыв', cls: 'fx-bad', tone: 'cold',
          target: { warmth: -8, respect: -6, integrity: -7, leverage: 2, resentment: 9, curiosity: -5 },
          imageOfYou: 'чужая команда',
          openings: [
            'Ключи от бокса оставили на вахте. Мы ушли в другой парк.',
            'Не звони.'
          ]
        }
      ],
      memoryEcho: {
        pos: (ep) => `Ребята запомнили: ${ep.interpretation}.`,
        neg: (ep) => `На линии это не забыли: ${ep.interpretation}.`
      }
    },

    copycat_rival: {
      psychology: {
        facade: 'Обаятельный бывший однокурсник, который любит подкалывать при встрече.',
        core: 'Боится, что его бренд закроют инвесторы, если следующий дроп провалится.',
        wound: 'Когда вы начинали, он выбрал быстрые деньги и с тех пор злится, когда его сравнивают с .solutions.',
        blindSpot: 'Путает рабочее уважение с соревнованием и иногда кусается не вовремя.',
        moneyMeaning: 'Деньги партнёров дают скорость, но не оставляют права на ошибку.'
      },
      voiceProfile: {
        atmosphere: 'Шоурум, звонки между встречами, старая привычка спорить.',
        voice: 'Лёгкий, быстрый, с подколками.',
        lexicon: ['рынок большой', 'чего дуешься', 'быстрее запустили', 'инвесторы ждут'],
        topics: ['прошлые запуски', 'сроки у подрядчиков', 'чужое финансирование'],
        taboos: ['признавать вторичность', 'нравоучения в лоб']
      },
      beliefWeights: { warmth: 0.9, respect: 1.35, integrity: 0.75, leverage: 0.9, resentment: 1.25, curiosity: 1.0 },
      actLenses: {
        share_credit: { warmth: 1.9, respect: 1.4, integrity: 1.3, resentment: -1.6, curiosity: 1.0, note: 'не стал топтать старую кухню, признал общее прошлое' },
        hold_line: { warmth: 0.2, respect: 2.0, integrity: 1.0, leverage: -0.9, curiosity: 1.2, note: 'не повёлся на подколы и удержал свой крой' },
        radical_honesty: { warmth: 1.1, respect: 1.1, integrity: 1.3, resentment: -0.9, note: 'сказал всё прямо, без жёлчи — аж сбил с толку' },
        dismiss_voice: { warmth: -1.5, respect: -0.8, integrity: -0.6, resentment: 2.0, note: 'посмотрел на меня сверху вниз, как на копию' },
        hog_credit: { warmth: -1.6, respect: -1.0, integrity: -1.1, resentment: 2.1, note: 'забрал всё себе, будто меня и не было на той кухне' },
        show_vulnerability: { warmth: 0.6, respect: -0.5, leverage: 1.2, curiosity: 0.7, note: 'впервые показал усталость без маски' },
        chase_mainstream: { warmth: -0.2, respect: -0.8, integrity: -0.9, resentment: 0.6, curiosity: 0.4, note: 'побежал за быстрой волной и охватами' },
        break_word: { warmth: -1.4, respect: -1.5, integrity: -1.9, resentment: 2.2, note: 'нарушил данное слово' }
      },
      contradictions: [
        { a: ['stay_underground', 'respect_craft'], b: ['chase_mainstream', 'treat_as_merch'], label: 'читал лекции про чистоту, а сам погнался за тиражом', hit: { respect: -1.7, integrity: -1.5, resentment: 0.6 } },
        { a: ['share_credit'], b: ['hog_credit', 'dismiss_voice'], label: 'предложил мир, а потом снова унизил', hit: { warmth: -2.0, resentment: 2.4 } }
      ],
      attractors: [
        {
          id: 'friend', label: 'Возвращённый старый друг', visibleLabel: 'Свой человек', cls: 'fx-good', tone: 'warm',
          target: { warmth: 6, respect: 6, integrity: 5, leverage: 0, resentment: 0, curiosity: 6 },
          imageOfYou: 'не нужно притворяться',
          openings: [
            'Помнишь ту кривую куртку на кухне, где мы молнию кверху ногами вшили? Я её до сих пор на даче держу.',
            'У меня инвесторы опять требуют +30% к тиражу, а я сижу и думаю: может, просто кофе выпьем?'
          ]
        },
        {
          id: 'rival', label: 'Зеркальный соперник', visibleLabel: 'Соперник', cls: '', tone: 'playful',
          target: { warmth: 1, respect: 6, integrity: 3, leverage: 1, resentment: 3, curiosity: 6 },
          imageOfYou: 'достойный соперник',
          openings: [
            'Шов у тебя вышел ровнее, признаю. Но мой сайт всё равно быстрее открывается.',
            'На этот раз ты забрал волну. В следующем месяце посмотрим.'
          ]
        },
        {
          id: 'partner', label: 'Хрупкий альянс', visibleLabel: 'Рабочий расчёт', cls: '', tone: 'sharp',
          target: { warmth: 0, respect: 3, integrity: 2, leverage: 1, resentment: 2, curiosity: 3 },
          imageOfYou: 'выгодный сосед',
          openings: [
            'У меня свободный слот у подрядчика на неделю, у тебя — лишняя ткань. Не будем мешать друг другу.',
            'Давай без подколов: кто забирает площадку в субботу?'
          ]
        },
        {
          id: 'wary', label: 'Язвительная тень', visibleLabel: 'Настороже', cls: 'fx-bad', tone: 'wary',
          target: { warmth: -2, respect: -1, integrity: -2, leverage: 2, resentment: 5, curiosity: 1 },
          imageOfYou: 'мешаешься в кадре',
          openings: [
            'Смотрел твою новую вещь. Симпатично — примерно как мой прошлый релиз, только дороже.',
            'Партнёры спрашивают, когда мы тебя обгоним. Мне тоже интересно.'
          ]
        },
        {
          id: 'traitor', label: 'Копир-удар (суд и кража)', visibleLabel: 'Ведёт двойную игру', cls: 'fx-bad', tone: 'bitter',
          target: { warmth: -5, respect: -3, integrity: -5, leverage: 5, resentment: 8, curiosity: -1 },
          imageOfYou: 'цель под удар',
          openings: [
            'Юристы уже сверили даты регистрации шрифта. Лучше сам посмотри на сроки.',
            'Перестань звонить моим подрядчикам.'
          ]
        },
        {
          id: 'severed', label: 'Личная вендетта', visibleLabel: 'Разрыв', cls: 'fx-bad', tone: 'cold',
          target: { warmth: -8, respect: -5, integrity: -6, leverage: 3, resentment: 9, curiosity: -4 },
          imageOfYou: 'закрытая дверь',
          openings: [
            'Увидимся в ленте. Номер удалил.',
            'Поговорим через адвокатов.'
          ]
        }
      ],
      memoryEcho: {
        pos: (ep) => `Даже я молчу: ${ep.interpretation}.`,
        neg: (ep) => `Ты сам тогда ${ep.interpretation} — не забывай.`
      }
    },

    shenzhen_agent: {
      psychology: {
        facade: 'Быстрая, жёсткая, вечно между складами и рейсами агент, которая не верит никому на слово.',
        core: 'Выросла у текстильной фабрики матери; устала быть «удобной прокладкой» и ищет честный бренд для собственной архивной капсулы.',
        wound: 'Десятки заказчиков обещали «долгосрочное партнёрство», а потом исчезали после первой дешёвой партии.',
        blindSpot: 'Считает тёплую привязанность к старому цеху или людям наивной слабостью.',
        moneyMeaning: 'Деньги — это стандарт контроля. Если экономишь на проверке и YKK, значит сам просишь, чтобы тебе подмешали дешёвку.'
      },
      voiceProfile: {
        atmosphere: 'Разница +5 часов, гул швейных цехов, голосовые из аэропорта, звон молний YKK и стикеры на коробках.',
        voice: 'Телеграфный, деловой, быстрый, с жёсткой сухой иронией.',
        lexicon: ['образец — одно, поток — другое', 'под расписку', 'окно закрывается', 'по факту', 'замок YKK', 'не тяни'],
        topics: ['фурнитура и приёмка', 'таможня', 'маржа без иллюзий', 'совместная капсула'],
        taboos: ['«авось прокатит»', 'слепое доверие без бумаги', 'долгие колебания']
      },
      beliefWeights: { warmth: 0.55, respect: 1.35, integrity: 1.05, leverage: 1.25, resentment: 0.9, curiosity: 0.9 },
      actLenses: {
        keep_word: { respect: 1.8, integrity: 1.6, leverage: -0.7, resentment: -0.9, note: 'закрыл расчёты точно по окну' },
        pay_fair_for_labor: { respect: 1.5, integrity: 1.2, leverage: -0.6, curiosity: 0.8, note: 'заплатил за настоящую фурнитуру, не пожадничал' },
        hold_line: { respect: 1.9, integrity: 1.1, leverage: -1.0, curiosity: 1.1, note: 'жёстко принял партию' },
        respect_craft: { warmth: 0.8, respect: 1.4, integrity: 1.1, curiosity: 1.1, note: 'показал, что разбираешься в ткани, не только в ценнике' },
        admit_mistake: { warmth: 0.5, respect: 1.0, integrity: 1.4, note: 'признал сбой без паники' },
        cut_corners_for_cash: { respect: -1.2, integrity: -1.1, leverage: 1.8, note: 'попросил дешевле и принял риск попроще' },
        half_truth: { respect: -1.0, integrity: -1.4, leverage: 1.3, resentment: 1.0, note: 'сгладил реальную картину по объёмам' },
        cave_to_pressure: { respect: -1.6, leverage: 1.9, note: 'не стал торговаться и согласился на первый поток' },
        break_word: { warmth: -1.2, respect: -1.8, integrity: -2.0, leverage: 1.2, resentment: 2.2, note: 'сорвал срок на южной линии' }
      },
      contradictions: [
        { a: ['respect_craft', 'sacrifice_margin_for_craft'], b: ['cut_corners_for_cash'], label: 'просил уровень ателье, а заплатил за поток', hit: { respect: -1.6, leverage: 1.6, integrity: -1.2 } }
      ],
      attractors: [
        {
          id: 'friend', label: 'Соавтор капсулы · южный союз', visibleLabel: 'Свой человек', cls: 'fx-good', tone: 'respectful',
          target: { warmth: 5, respect: 7, integrity: 6, leverage: 0, resentment: 0, curiosity: 7 },
          imageOfYou: 'партнёр, за которого ставлю своё имя',
          openings: [
            'Через сорок минут гейт, но образцы уже в багаже. Бегунки YKK проверила сама — все из одной коробки.',
            'У мамы в старом цеху освободился один ряд машин. Сделаем малую серию напрямую, без наценки.'
          ]
        },
        {
          id: 'ally', label: 'Прямой коридор к цехам', visibleLabel: 'Союзник', cls: 'fx-good', tone: 'sharp',
          target: { warmth: 2, respect: 5, integrity: 4, leverage: 1, resentment: 1, curiosity: 4 },
          imageOfYou: 'серьёзный заказчик',
          openings: [
            'Окно на таможне открыто до среды. Подтверди вес — отправлю инвойс.',
            'С середины партии сняли шесть бракованных молний. Всё остальное чистое.'
          ]
        },
        {
          id: 'partner', label: 'Железный контракт', visibleLabel: 'Рабочий расчёт', cls: '', tone: 'sharp',
          target: { warmth: 0, respect: 2, integrity: 2, leverage: 2, resentment: 2, curiosity: 2 },
          imageOfYou: 'клиент по бумаге',
          openings: [
            'MOQ, предоплата, спецификация. У нас +5 часов, не тяни.',
            'На складе завал. Назови количество и тип замка.'
          ]
        },
        {
          id: 'using_you', label: 'Маржинальная подмена', visibleLabel: 'Улыбается с расчётом', cls: 'fx-bad', tone: 'calculating',
          target: { warmth: -1, respect: -2, integrity: -2, leverage: 6, resentment: 2, curiosity: -1 },
          imageOfYou: 'не проверяешь середину партии',
          openings: [
            'Образец на фото ровный. Если хочешь дешевле — поставлю молнию попроще в середину паллеты, никто не заметит.',
            'Доплата за проверку срежет маржу. Тебе решать.'
          ]
        },
        {
          id: 'traitor', label: 'Таможенная подстава', visibleLabel: 'Ведёт двойную игру', cls: 'fx-bad', tone: 'cold',
          target: { warmth: -4, respect: -4, integrity: -5, leverage: 7, resentment: 7, curiosity: -2 },
          imageOfYou: 'придержать на границе',
          openings: [
            'Инвойс встал на досмотр. Ускорение стоит денег — цифры скинула.',
            'Контейнер стоит в очереди. Пока не закроем старый вопрос, не двинется.'
          ]
        },
        {
          id: 'severed', label: 'Эмбарго южного канала', visibleLabel: 'Разрыв', cls: 'fx-bad', tone: 'cold',
          target: { warmth: -7, respect: -5, integrity: -6, leverage: 3, resentment: 8, curiosity: -5 },
          imageOfYou: 'закрытый контакт',
          openings: [
            'Линии закрыты. Ищи другого агента.',
            'Мы закончили.'
          ]
        }
      ],
      memoryEcho: {
        pos: (ep) => `В таблице отмечено: ${ep.interpretation}.`,
        neg: (ep) => `Я помню: ${ep.interpretation}. Теперь только по расписке.`
      }
    },

    gallery_curator: {
      formal: true,
      psychology: {
        facade: 'Тихая и требовательная кураторка, на «вы».',
        core: 'Собирает зимнюю выставку про современные мастерские и ручной пошив.',
        wound: 'Устала от спонсорских интеграций под видом выставок.',
        blindSpot: 'Не всегда учитывает, что маленькой студии приходится зарабатывать на коммерческих тиражах.',
        moneyMeaning: 'Бюджет площадки её волнует только с точки зрения сохранности работ и сроков монтажа.'
      },
      voiceProfile: {
        atmosphere: 'Белый зал, трековый свет, образцы на столе, список монтажа.',
        voice: 'Тихий, спокойный, точный.',
        lexicon: ['дневной свет', 'срок монтажа', 'каталог', 'страховка образцов'],
        topics: ['программа выставки', 'качество тканей', 'график сдачи'],
        taboos: ['спешка', 'спонсорские плакаты', 'разговор только про продажи']
      },
      beliefWeights: { warmth: 0.7, respect: 1.35, integrity: 1.5, leverage: 0.25, resentment: 0.9, curiosity: 1.45 },
      actLenses: {
        protect_archive: { warmth: 1.2, respect: 1.8, integrity: 1.6, curiosity: 2.0, note: 'вы бережно сохранили след времени, а не товар' },
        sacrifice_margin_for_craft: { warmth: 1.0, respect: 1.7, integrity: 1.7, curiosity: 1.5, note: 'вы отказались от выгоды ради точности жеста' },
        stay_underground: { warmth: 0.8, respect: 1.1, integrity: 1.3, curiosity: 1.3, note: 'вы не стали кричать о себе' },
        radical_honesty: { warmth: 1.0, respect: 1.2, integrity: 1.9, curiosity: 1.2, note: 'вы вышли без позы, живым голосом' },
        respect_craft: { warmth: 0.8, respect: 1.3, integrity: 1.2, curiosity: 1.2, note: 'вы почувствовали вес материала и не упростили форму' },
        sell_out_aesthetic: { warmth: -1.3, respect: -1.9, integrity: -2.2, resentment: 1.4, curiosity: -2.0, note: 'вы превратили жест в рекламный постер' },
        chase_mainstream: { warmth: -0.7, respect: -1.0, integrity: -1.1, curiosity: -1.3, note: 'вы выбрали шум вместо тишины формы' },
        treat_as_merch: { warmth: -0.9, respect: -1.4, integrity: -1.4, curiosity: -1.5, note: 'вы свели вещь к обычной коммерции' },
        buy_silence: { warmth: -1.2, respect: -1.3, integrity: -1.9, resentment: 1.3, curiosity: -1.5, note: 'вы попытались закрыть неловкость деньгами' },
        bluff_strength: { warmth: -0.6, respect: -0.9, integrity: -1.3, curiosity: -0.9, note: 'вы обозначили масштаб шире, чем подтверждают образцы' }
      },
      contradictions: [
        { a: ['protect_archive', 'stay_underground', 'respect_craft'], b: ['sell_out_aesthetic', 'chase_mainstream', 'treat_as_merch'], label: 'говорил о высказывании, а ушёл в шумную витрину', hit: { integrity: -2.2, curiosity: -2.0, respect: -1.6 } }
      ],
      attractors: [
        {
          id: 'friend', label: 'Биеннале · муза-патрон', visibleLabel: 'Свой человек', cls: 'fx-good', tone: 'warm',
          target: { warmth: 5, respect: 8, integrity: 8, leverage: 0, resentment: 0, curiosity: 9 },
          imageOfYou: 'проект, ради которого стоит рискнуть залом',
          openings: [
            'Второй зал освобождается в ноябре. Трековый свет уже перенастроили — принесите два образца вживую.',
            'Сделайте список, кто из команды будет на монтаже. Бирки на стене печатаем в пятницу.'
          ]
        },
        {
          id: 'mentor', label: 'Покровитель в арт-круге', visibleLabel: 'Наставник', cls: 'fx-good', tone: 'respectful',
          target: { warmth: 2, respect: 6, integrity: 6, leverage: 0, resentment: 0, curiosity: 6 },
          imageOfYou: 'голос с дисциплиной формы',
          openings: [
            'На стене три свободных метра. Один объект, без логотипов и QR-кодов — договорились?',
            'Привезите ткань при дневном свете, фотографии врут по оттенку.'
          ]
        },
        {
          id: 'partner', label: 'Внимательный экзаменатор', visibleLabel: 'Присматривается', cls: '', tone: 'cold',
          target: { warmth: 0, respect: 3, integrity: 3, leverage: 0, resentment: 1, curiosity: 4 },
          imageOfYou: 'автор под наблюдением',
          openings: [
            'Смета, даты монтажа, страховка образцов. Посмотрим, что вы реально готовы привезти.',
            'Сначала покажите вещь без упаковки. Разговаривать будем потом.'
          ]
        },
        {
          id: 'wary', label: 'Скепсис и дистанция', visibleLabel: 'Настороже', cls: 'fx-bad', tone: 'wary',
          target: { warmth: -2, respect: -2, integrity: -3, leverage: 0, resentment: 4, curiosity: -2 },
          imageOfYou: 'путаете маркетинг с выставкой',
          openings: [
            'Спонсорские плакаты на входе я не согласую. Если это обязательное условие — снимаем тему.',
            'Сроки вы снова сдвинули. Зал ждать не будет.'
          ]
        },
        {
          id: 'traitor', label: 'Холодный приговор вкусу', visibleLabel: 'Ведёт двойную игру', cls: 'fx-bad', tone: 'cold',
          target: { warmth: -4, respect: -5, integrity: -6, leverage: 1, resentment: 7, curiosity: -4 },
          imageOfYou: 'несостоявшийся проект',
          openings: [
            'Я сняла ваш лот из каталога. В понедельник уходит в типографию.',
            'Пояснительная записка не сходится с тем, что привезли курьеры.'
          ]
        },
        {
          id: 'severed', label: 'Изгнание из арт-круга', visibleLabel: 'Разрыв', cls: 'fx-bad', tone: 'cold',
          target: { warmth: -7, respect: -6, integrity: -8, leverage: 0, resentment: 8, curiosity: -7 },
          imageOfYou: 'закрытая тема',
          openings: [
            'Зал отдан другому автору. Секретарь вернёт ваши эскизы до конца недели.',
            'Мы закончили.'
          ]
        }
      ],
      memoryEcho: {
        pos: (ep) => `Я это отметила в каталоге: ${ep.interpretation}.`,
        neg: (ep) => `Но дата остаётся в памяти: ${ep.interpretation}.`
      }
    }
  };

  // ── 4. СОЦИАЛЬНОЕ РАСПРОСТРАНЕНИЕ (СЛУХ → СОБСТВЕННАЯ ИНТЕРПРЕТАЦИЯ) ───
  // Не плоский dTrust: -1, а сила передачи события от источника к слушателю!
  const SOCIAL_CHANNELS = {
    factory_boss: { lead_designer: 0.55, shenzhen_agent: 0.45, community_voice: 0.25 },
    reseller_broker: { community_voice: 0.55, courier_captain: 0.4, angel_shark: 0.35, copycat_rival: 0.3 },
    zine_editor: { gallery_curator: 0.55, community_voice: 0.45, angel_shark: 0.35, copycat_rival: 0.3 },
    lead_designer: { factory_boss: 0.55, community_voice: 0.4, copycat_rival: 0.35 },
    angel_shark: { zine_editor: 0.5, community_voice: 0.4, shenzhen_agent: 0.3 },
    community_voice: { courier_captain: 0.55, zine_editor: 0.45, factory_boss: 0.25 },
    courier_captain: { community_voice: 0.6, factory_boss: 0.3, angel_shark: 0.25 },
    copycat_rival: { lead_designer: 0.45, zine_editor: 0.4, gallery_curator: 0.35 },
    shenzhen_agent: { factory_boss: 0.5, angel_shark: 0.35, lead_designer: 0.25 },
    gallery_curator: { zine_editor: 0.55, copycat_rival: 0.35, community_voice: 0.25 }
  };

  // ── 5. ИНИЦИАЛИЗАЦИЯ И МИГРАЦИЯ СЕМАНТИЧЕСКОГО СОСТОЯНИЯ ───────────────
  function ensureSemanticState(c, charId) {
    if (!c) return null;
    if (!c.beliefs || typeof c.beliefs !== 'object') {
      const baseT = typeof c.trust === 'number' ? c.trust : 0;
      const baseR = typeof c.respect === 'number' ? c.respect : Math.round(baseT * 0.7);
      const baseL = typeof c.leverage === 'number' ? c.leverage : 0;
      const baseF = typeof c.friction === 'number' ? c.friction : (c.tension || 0);
      c.beliefs = {
        warmth: clampNum(baseT * 0.9, -10, 10),
        respect: clampNum(baseR, -10, 10),
        integrity: clampNum(baseT * 0.75, -10, 10),
        leverage: clampNum(baseL, 0, 10),
        resentment: clampNum(baseF, 0, 10),
        curiosity: clampNum(c.met ? Math.max(1, 2 + baseR * 0.4) : 0, -10, 10)
      };
    }
    ['warmth', 'respect', 'integrity', 'curiosity'].forEach((k) => {
      if (typeof c.beliefs[k] !== 'number') c.beliefs[k] = 0;
    });
    ['leverage', 'resentment'].forEach((k) => {
      if (typeof c.beliefs[k] !== 'number') c.beliefs[k] = 0;
    });
    if (!Array.isArray(c.episodes)) c.episodes = [];
    if (!Array.isArray(c.contradictions)) c.contradictions = [];
    if (typeof c.spiralStage !== 'number') c.spiralStage = 0;
    if (typeof c.attractorId !== 'string') c.attractorId = c.met ? 'partner' : 'unknown';
    if (charId && CHARACTER_SEMANTICS[charId]) {
      // Мягко сохраняем совместимость
      if (!c.revealed) c.revealed = [];
      if (!c.memory) c.memory = [];
    }
    return c;
  }

  function syncLegacyFromBeliefs(c) {
    if (!c || !c.beliefs) return;
    const b = c.beliefs;
    c.trust = Math.round(clampNum((b.warmth * 0.42 + b.integrity * 0.42 + b.respect * 0.16) - b.resentment * 0.25, -10, 10));
    c.respect = Math.round(clampNum(b.respect, -10, 10));
    c.leverage = Math.round(clampNum(b.leverage, 0, 10));
    c.friction = Math.round(clampNum(b.resentment, 0, 10));
    c.tension = Math.round(clampNum(typeof c.tension === 'number' ? (c.tension * 0.45 + b.resentment * 0.55) : b.resentment, 0, 10));
    if (c.trust <= -5 || (c.friction >= 8 && c.trust <= -2)) {
      c.severed = true;
    } else if (c.severed && c.trust >= -1 && c.friction <= 5) {
      c.severed = false;
    }
  }

  // ── 6. АВТОМАТИЧЕСКОЕ ИЗВЛЕЧЕНИЕ СМЫСЛОВ ИЗ ВЫБОРОВ И СОБЫТИЙ ───────────
  const TAG_TO_ACTS = {
    honest: ['radical_honesty'],
    raw_honesty: ['radical_honesty'],
    raw_truth: ['radical_honesty'],
    plain_talk: ['radical_honesty'],
    honest_weak: ['radical_honesty', 'show_vulnerability'],
    honest_doubt: ['radical_honesty', 'show_vulnerability'],
    honest_plan: ['radical_honesty', 'share_credit'],
    open: ['radical_honesty', 'listen_deeply'],
    dry_fact: ['radical_honesty'],
    truth: ['radical_honesty', 'hold_line'],
    composed: ['hold_line', 'respect_craft'],
    stay_calm: ['hold_line'],
    steady_tone: ['keep_word', 'listen_deeply'],
    humble: ['show_vulnerability', 'admit_mistake'],
    bluff: ['bluff_strength'],
    cool_bluff: ['bluff_strength'],
    decoy: ['bluff_strength'],
    flip_question: ['hold_line', 'bluff_strength'],
    quiet_ask: ['hold_line'],
    fix: ['sacrifice_margin_for_craft', 'respect_craft'],
    quiet_fix: ['respect_craft', 'hold_line'],
    strict_control: ['respect_craft', 'hold_line'],
    ship: ['cut_corners_for_cash'],
    cut: ['use_people_as_tool', 'cut_corners_for_cash'],
    rush: ['cut_corners_for_cash', 'use_people_as_tool'],
    rest: ['shield_people', 'pay_fair_for_labor'],
    care: ['shield_people', 'radical_honesty'],
    shield_tone: ['shield_people', 'listen_deeply'],
    back_them: ['shield_people', 'keep_word'],
    push: ['use_people_as_tool'],
    pressure: ['use_people_as_tool', 'bluff_strength'],
    hard_line: ['hold_line', 'bluff_strength'],
    left_hanging: ['use_people_as_tool', 'dismiss_voice'],
    night: ['shield_people', 'pay_fair_for_labor'],
    morning: ['listen_deeply'],
    bridge: ['take_corp_money', 'show_vulnerability'],
    corporate: ['take_corp_money', 'sell_out_aesthetic'],
    cap: ['take_corp_money', 'chase_mainstream'],
    partner: ['share_credit', 'respect_craft'],
    colead: ['share_credit', 'respect_craft'],
    master: ['share_credit', 'respect_craft'],
    merge: ['share_credit', 'keep_word'],
    cobrand: ['share_credit', 'respect_craft'],
    piero: ['shield_people', 'share_credit'],
    both: ['share_credit', 'keep_word'],
    boss: ['hog_credit', 'dismiss_voice'],
    self: ['hold_line', 'refuse_dirty_money'],
    solo: ['hold_line', 'refuse_dirty_money'],
    stay_distant: ['hold_line'],
    break_free: ['break_word', 'hold_line'],
    speak: ['radical_honesty'],
    silent: ['stay_underground'],
    keep_silent: ['stay_underground', 'dismiss_voice'],
    hush: ['half_truth', 'dismiss_voice'],
    delay_talk: ['defer_blame', 'dismiss_voice'],
    busy: ['dismiss_voice'],
    wait_it_out: ['stay_underground'],
    leave_door: ['listen_deeply'],
    open_door: ['listen_deeply'],
    close_clean: ['hold_line'],
    let_work_talk: ['respect_craft', 'hold_line'],
    truce: ['share_credit', 'keep_word'],
    peace: ['share_credit', 'shield_people'],
    insider: ['share_credit', 'keep_word'],
    council: ['shield_people', 'stay_underground'],
    print: ['protect_archive', 'stay_underground'],
    archive: ['protect_archive', 'respect_craft'],
    biennale: ['protect_archive', 'radical_honesty'],
    myth: ['protect_archive', 'radical_honesty'],
    raw: ['stay_underground', 'radical_honesty'],
    street: ['stay_underground', 'hold_line'],
    press: ['stay_underground', 'refuse_dirty_money'],
    fleet: ['pay_fair_for_labor', 'shield_people'],
    guild: ['pay_fair_for_labor', 'shield_people'],
    lean: ['cut_corners_for_cash'],
    corridor: ['respect_craft', 'keep_word'],
    long_game: ['respect_craft', 'keep_word'],
    seal_pact: ['keep_word', 'respect_craft'],
    share_risk: ['keep_word', 'share_credit'],
    soft_trust: ['keep_word'],
    soft: ['listen_deeply'],
    firm: ['hold_line', 'keep_word'],
    cold_biz: ['treat_as_merch'],
    cold: ['dismiss_voice'],
    attack: ['hold_line'],
    war: ['hold_line'],
    sue: ['use_people_as_tool'],
    embargo: ['hold_line', 'break_word'],
    stop: ['dismiss_voice', 'sell_out_aesthetic'],
    walk: ['break_word', 'stay_underground'],
    spin: ['half_truth', 'sell_out_aesthetic'],
    polish: ['half_truth', 'sell_out_aesthetic'],
    big_promise: ['bluff_strength'],
    manifesto_pitch: ['stay_underground'],
    settle: ['buy_silence'],
    market: ['chase_mainstream', 'treat_as_merch'],
    ru: ['respect_craft', 'stay_underground'],
    cn: ['chase_mainstream'],
    joke: ['half_truth', 'dismiss_voice'],
    trust: ['radical_honesty'],
    strict: ['hold_line', 'respect_craft'],
    pay: ['pay_fair_for_labor'],
    refuse: ['hold_line'],
    deal: ['take_corp_money'],
    protect: ['shield_people'],
    credit: ['share_credit'],
    blame: ['defer_blame']
  };

  function inferActsFromChoice(def, dlg, res, fin, refused) {
    const acts = new Set();
    if (refused) {
      acts.add('dismiss_voice');
      return Array.from(acts);
    }
    const tags = (dlg && dlg.tags) || [];
    tags.forEach((t) => {
      const mapped = TAG_TO_ACTS[t];
      if (mapped) mapped.forEach((a) => acts.add(a));
    });
    // Явно указанные в данных семантические акты (приоритетнее)
    if (Array.isArray(def?.semanticActs)) def.semanticActs.forEach((a) => acts.add(a));
    if (Array.isArray(res?.semanticActs)) res.semanticActs.forEach((a) => acts.add(a));
    if (Array.isArray(fin?.semanticActs)) fin.semanticActs.forEach((a) => acts.add(a));

    const fx = (fin && fin.fx) || {};
    const label = String((fin && fin.label) || '').toLowerCase();
    if (fx.cash < 0 && fx.quality > 0) acts.add('sacrifice_margin_for_craft');
    if (fx.cash > 0 && fx.quality < 0) acts.add('cut_corners_for_cash');
    if (fx.cash < 0 && fx.burnout < 0) acts.add('shield_people');
    if (fx.cash > 0 && fx.loyalty < 0) acts.add('take_corp_money');
    if (fx.burnout >= 5 && fx.hype > 0) acts.add('use_people_as_tool');
    if (/перешив|аудит|качество|ykk|фурнитур/.test(label)) acts.add('respect_craft');
    if (/заплат.*тиш|откуп|купить.*тиш/.test(label)) acts.add('buy_silence');
    if (/честн|призн|открыт/.test(label)) acts.add('radical_honesty');
    if (/совмест|подпис|соавтор|имя/.test(label)) acts.add('share_credit');
    if (/чай|ночн|отпуск|команд|ребят/.test(label)) acts.add('pay_fair_for_labor');
    if (/отказ|держаться|сво[ихй]/.test(label)) acts.add('hold_line');
    if (/прям.*спрос|извин/.test(label)) acts.add('admit_mistake');

    // Если совсем ничего не определилось — честно берём по тону
    if (acts.size === 0 && res) {
      if (res.tone === 'good') acts.add('keep_word');
      else if (res.tone === 'bad') acts.add('break_word');
    }
    return Array.from(acts).filter((a) => SEMANTIC_ACTS[a]);
  }

  function inferActsFromFx(fx, setFlag) {
    const acts = [];
    if (!fx && !setFlag) return acts;
    const f = fx || {};
    if (f.setFactoryId === 'spb_atelier') acts.push('respect_craft', 'sacrifice_margin_for_craft');
    if (f.setFactoryId === 'china_oem') acts.push('cut_corners_for_cash');
    if (f.setStrategyId === 'mass_streetwear') acts.push('chase_mainstream');
    if (f.setStrategyId === 'underground_cult') acts.push('stay_underground');
    if (f.setStrategyId === 'archive_luxury') acts.push('protect_archive');
    if (setFlag === 'took_bank_b2b' || setFlag === 'ihavefabrics_prop') acts.push('take_corp_money');
    if (setFlag === 'refused_bank') acts.push('refuse_dirty_money', 'hold_line');
    if (setFlag === 'china_ykk_paid') acts.push('pay_fair_for_labor', 'respect_craft');
    if (setFlag === 'china_cheap_zip') acts.push('cut_corners_for_cash');
    if (setFlag === 'silent_defect') acts.push('hide_defect');
    if (setFlag === 'museum_collab' || setFlag === 'atelier_signed') acts.push('protect_archive');
    if (setFlag === 'retail_sellout') acts.push('sell_out_aesthetic', 'chase_mainstream');
    if (setFlag === 'preorder_diary' || setFlag === 'open_qa') acts.push('radical_honesty');
    return Array.from(new Set(acts)).filter((a) => SEMANTIC_ACTS[a]);
  }

  // ── 7. ПРИМЕНЕНИЕ СЕМАНТИЧЕСКОГО АКТА ЧЕРЕЗ ЛИНЗУ ПЕРСОНАЖА ─────────────
  function computeStakes(state) {
    if (!state) return 1.0;
    let m = 1.0;
    if ((state.cash || 0) < 500000) m += 0.35;
    if ((state.cash || 0) < 250000) m += 0.25;
    if ((state.burnout || 0) >= 65) m += 0.2;
    if ((state.quality || 0) < 65) m += 0.2;
    if ((state.loyalty || 0) < 50) m += 0.2;
    return clampNum(m, 0.85, 1.75);
  }

  function applyActToCharacter(charId, c, actId, ctx, state, mult = 1.0) {
    const profile = CHARACTER_SEMANTICS[charId];
    if (!profile || !c) return null;
    ensureSemanticState(c, charId);

    const base = BASE_ACT_EFFECTS[actId] || {};
    const lens = (profile.actLenses && profile.actLenses[actId]) || null;
    const stakes = typeof ctx.stakes === 'number' ? ctx.stakes : computeStakes(state);
    const scale = mult * stakes * 0.65;

    const axes = ['warmth', 'respect', 'integrity', 'leverage', 'resentment', 'curiosity'];
    let anyChanged = false;
    axes.forEach((ax) => {
      const raw = lens && typeof lens[ax] === 'number' ? lens[ax] : (base[ax] || 0);
      if (raw === 0) return;
      anyChanged = true;
      const delta = raw * scale;
      if (ax === 'leverage' || ax === 'resentment') {
        c.beliefs[ax] = clampNum(c.beliefs[ax] + delta, 0, 10);
      } else {
        c.beliefs[ax] = clampNum(c.beliefs[ax] + delta, -10, 10);
      }
    });

    if (!anyChanged) return null;

    // Записываем значимый эпизод (только если это не мелкий фоновый шум)
    const fallbackPhrases = profile.formal ? ACT_MEMORY_PHRASES_FORMAL : ACT_MEMORY_PHRASES;
    const interpretation = (lens && lens.note) || fallbackPhrases[actId] || ctx.summary || (SEMANTIC_ACTS[actId] && SEMANTIC_ACTS[actId].label) || actId;
    const isPositive = ((lens && typeof lens.warmth === 'number' ? lens.warmth : (base.warmth || 0))
      + (lens && typeof lens.integrity === 'number' ? lens.integrity : (base.integrity || 0))
      + (lens && typeof lens.respect === 'number' ? lens.respect : (base.respect || 0))) >= 0;
    const epWeight = Number((mult * stakes).toFixed(2));
    if ((epWeight >= 0.45 || ctx.isDirect) && c.met) {
      // Устаревание старых эпизодов (мягкое затухание, high-stakes остаются как шрам)
      c.episodes.forEach((e) => {
        const floor = e.stakes === 'high' ? 0.45 : 0.15;
        e.weight = Math.max(floor, Number((e.weight * 0.92).toFixed(2)));
      });
      c.episodes.unshift({
        act: actId,
        domain: (SEMANTIC_ACTS[actId] && SEMANTIC_ACTS[actId].domain) || 'general',
        interpretation,
        positive: isPositive,
        stakes: stakes >= 1.3 ? 'high' : stakes >= 1.05 ? 'medium' : 'low',
        via: ctx.via || 'direct',
        weight: epWeight,
        day: (state && state.day) || 1
      });
      if (c.episodes.length > 10) {
        c.episodes.sort((a, b) => (b.weight - a.weight) || (b.day - a.day));
        c.episodes.length = 10;
      }
    }

    // Проверка противоречий (слово ≠ дело) только при значимом (прямом) эпизоде,
    // чтобы далёкий слух не «сжигал» одноразовое противоречие без эффекта на убеждения.
    if (mult >= 0.7 || ctx.isDirect) {
      const contrs = checkContradictions(charId, c);
      if (contrs.length > 0) {
        contrs.forEach((hit) => {
          Object.entries(hit.hit || {}).forEach(([ax, d]) => {
            if (ax === 'leverage' || ax === 'resentment') c.beliefs[ax] = clampNum(c.beliefs[ax] + d * 0.55, 0, 10);
            else c.beliefs[ax] = clampNum(c.beliefs[ax] + d * 0.55, -10, 10);
          });
        });
        if (ctx.preserveDirectStats) {
          c.trust = clampNum(c.trust - 1, -10, 10);
          c.friction = clampNum((c.friction || 0) + 1, 0, 10);
          c.tension = clampNum((c.tension || 0) + 1, 0, 10);
        }
      }
    }

    if (!ctx.preserveDirectStats) {
      syncLegacyFromBeliefs(c);
    } else if (c.trust <= -5 || (c.friction >= 8 && c.trust <= -2)) {
      c.severed = true;
    } else if (c.severed && c.trust >= -1 && c.friction <= 5) {
      c.severed = false;
    }
    resolveCharacterAttractor(charId, c, state);
    return { interpretation, isPositive, weight: epWeight };
  }

  function checkContradictions(charId, c) {
    const profile = CHARACTER_SEMANTICS[charId];
    if (!profile || !c || !Array.isArray(profile.contradictions)) return [];
    const eps = c.episodes || [];
    const triggered = [];
    profile.contradictions.forEach((pair) => {
      const hasA = eps.some((e) => pair.a.includes(e.act) && e.weight >= 0.35);
      const hasB = eps.some((e) => pair.b.includes(e.act) && e.weight >= 0.35);
      const already = c.contradictions.some((x) => x.label === pair.label);
      if (hasA && hasB && !already) {
        c.contradictions.unshift({ label: pair.label, day: (eps[0] && eps[0].day) || 1 });
        if (c.contradictions.length > 4) c.contradictions.length = 4;
        triggered.push(pair);
      }
    });
    return triggered;
  }

  function registerSemanticAct(state, actId, ctx = {}, primaryCharId = null) {
    if (!state || !SEMANTIC_ACTS[actId] || !state.characters) return [];
    const results = [];
    const chars = state.characters;
    const stakes = typeof ctx.stakes === 'number' ? ctx.stakes : computeStakes(state);

    if (primaryCharId && chars[primaryCharId]) {
      const directMult = ctx.preserveDirectStats ? 0.35 : 1.0;
      const r = applyActToCharacter(primaryCharId, chars[primaryCharId], actId, { ...ctx, stakes, via: 'direct', isDirect: true }, state, directMult);
      if (r) results.push({ charId: primaryCharId, ...r });
      // Социальное распространение: другие встреченные герои сами интерпретируют слух
      if (!ctx.skipSocial) {
        const exclude = Array.isArray(ctx.excludeCharIds) ? ctx.excludeCharIds : [];
        const channels = SOCIAL_CHANNELS[primaryCharId] || {};
        Object.entries(channels).forEach(([targetId, strength]) => {
          if (exclude.includes(targetId)) return;
          const tc = chars[targetId];
          if (!tc || !tc.met) return;
          const r2 = applyActToCharacter(targetId, tc, actId, { ...ctx, preserveDirectStats: false, stakes, via: primaryCharId }, state, strength * 0.55);
          if (r2) results.push({ charId: targetId, ...r2 });
        });
      }
    } else {
      // Широкий поступок бренда (например, смена фабрики, B2B, стратегия) — слышат все встреченные герои
      Object.keys(CHARACTER_SEMANTICS).forEach((cid) => {
        const tc = chars[cid];
        if (!tc || !tc.met) return;
        const r = applyActToCharacter(cid, tc, actId, { ...ctx, stakes, via: 'brand' }, state, 0.52);
        if (r) results.push({ charId: cid, ...r });
      });
    }
    return results;
  }

  // ── 8. ПРИТЯЖЕНИЕ К СМЫСЛОВОМУ АТТРАКТОРУ (С ИНЕРЦИЕЙ) ──────────────────
  function resolveCharacterAttractor(charId, c, state) {
    if (!c || !c.met) return { id: 'unknown', label: 'Незнакомы', visibleLabel: 'Незнакомы', cls: '', tone: 'neutral', imageOfYou: '' };
    const profile = CHARACTER_SEMANTICS[charId];
    if (!profile || !Array.isArray(profile.attractors)) {
      return { id: 'partner', label: 'Рабочий расчёт', visibleLabel: 'Рабочий расчёт', cls: '', tone: 'neutral', imageOfYou: '' };
    }
    ensureSemanticState(c, charId);
    const b = c.beliefs;
    const w = profile.beliefWeights || { warmth: 1, respect: 1, integrity: 1, leverage: 1, resentment: 1, curiosity: 1 };

    let best = null;
    let bestScore = -999999;

    profile.attractors.forEach((att) => {
      const t = att.target;
      let dist = 0;
      dist += w.warmth * Math.pow((b.warmth - (t.warmth || 0)), 2);
      dist += w.respect * Math.pow((b.respect - (t.respect || 0)), 2);
      dist += w.integrity * Math.pow((b.integrity - (t.integrity || 0)), 2);
      dist += w.leverage * Math.pow((b.leverage - (t.leverage || 0)), 2);
      dist += w.resentment * Math.pow((b.resentment - (t.resentment || 0)), 2);
      dist += w.curiosity * Math.pow((b.curiosity - (t.curiosity || 0)), 2);

      // Инерция (гистерезис): отношения не скачут туда-сюда от одного мелкого события
      let score = -Math.sqrt(dist);
      if (c.attractorId === att.id) score += 0.9;
      if (att.id === 'traitor' && c.betrayed) score += 3.5;
      if (att.id === 'severed' && c.severed) score += 4.0;
      // Предательство/использование усиливается, когда касса слабая
      if ((att.id === 'using_you' || att.id === 'traitor') && state && (state.cash || 0) < 480000) score += 0.55;

      if (score > bestScore) {
        bestScore = score;
        best = att;
      }
    });

    if (!best) best = profile.attractors[0];
    c.attractorId = best.id;
    c.attractorScore = Number(bestScore.toFixed(2));
    // Скрываем предательство/использование до раскрытия (сохраняя интригу)
    const revealedEnough = Boolean(c.exposed || c.betrayed || (c.revealed && c.revealed.length >= 3));
    const vis = (best.id === 'traitor' || best.id === 'using_you') && !revealedEnough
      ? best.visibleLabel
      : best.label;

    // Стадия спирали (для нарастающего напряжения)
    c.spiralStage = best.id === 'severed' ? 4
      : best.id === 'traitor' ? 3
      : best.id === 'using_you' ? 2
      : best.id === 'wary' ? 1
      : 0;

    return {
      id: best.id,
      label: best.label,
      visibleLabel: vis,
      cls: best.cls || '',
      tone: best.tone || 'neutral',
      imageOfYou: best.imageOfYou || '',
      openings: best.openings || []
    };
  }

  // ── 9. ЖИВОЙ ГОЛОС, ОБРАЗ ИГРОКА И ОТСЫЛКА К ПАМЯТИ ─────────────────────
  function pickTopEpisode(c, preferPositive = null) {
    if (!c || !Array.isArray(c.episodes) || c.episodes.length === 0) return null;
    const filtered = preferPositive === null
      ? c.episodes
      : c.episodes.filter((e) => e.positive === preferPositive);
    const pool = filtered.length > 0 ? filtered : c.episodes;
    return pool.slice().sort((a, b) => (b.weight - a.weight) || (b.day - a.day))[0];
  }

  function composeSemanticEcho(charId, c, state) {
    const profile = CHARACTER_SEMANTICS[charId];
    if (!profile || !c || !c.met || !profile.memoryEcho) return '';
    const att = resolveCharacterAttractor(charId, c, state);
    const isWarm = att.id === 'friend' || att.id === 'mentor' || att.id === 'ally';
    const isHard = att.id === 'wary' || att.id === 'traitor' || att.id === 'severed' || att.id === 'using_you';
    const ep = pickTopEpisode(c, isWarm ? true : isHard ? false : null);
    if (!ep || ep.weight < 0.65) return '';
    return ep.positive ? profile.memoryEcho.pos(ep) : profile.memoryEcho.neg(ep);
  }

  function composeSemanticOpening(charId, c, state, fallbackText) {
    const profile = CHARACTER_SEMANTICS[charId];
    if (!profile || !c || !c.met) return fallbackText;
    const att = resolveCharacterAttractor(charId, c, state);
    const ops = att.openings || [];
    if (!ops.length) return fallbackText;
    // Детерминированный выбор без рандома и календаря
    const idx = (c.talkedCount || 0) + (c.episodes ? c.episodes.length : 0) + (c.revealStage || 0);
    let line = ops[idx % ops.length];
    const echo = composeSemanticEcho(charId, c, state);
    if (echo) line = `${line} ${echo}`;
    return line;
  }

  function getCharacterPerceptionSummary(charId, c, state) {
    const profile = CHARACTER_SEMANTICS[charId];
    if (!profile || !c || !c.met) return null;
    const att = resolveCharacterAttractor(charId, c, state);
    const topEp = pickTopEpisode(c, null);
    const contr = (c.contradictions && c.contradictions[0]) || null;
    return {
      attractor: att,
      atmosphere: profile.voiceProfile.atmosphere,
      wound: profile.psychology.wound,
      imageOfYou: att.imageOfYou,
      topEpisode: topEp,
      contradiction: contr,
      beliefs: { ...c.beliefs }
    };
  }

  function resolveSemanticRole(charId, c, state, fallbackRole = '') {
    const flags = new Set((state && Array.isArray(state.flags)) ? state.flags : []);
    if (!c || !c.met) return fallbackRole || 'Контакт';
    const b = c.beliefs || {};
    const warmth = typeof b.warmth === 'number' ? b.warmth : (c.trust || 0);
    const respect = typeof b.respect === 'number' ? b.respect : (c.respect || 0);
    const leverage = typeof b.leverage === 'number' ? b.leverage : (c.leverage || 0);
    const friction = typeof c.friction === 'number' ? c.friction : (c.tension || 0);
    const resentment = typeof b.resentment === 'number' ? b.resentment : 0;
    const integrity = typeof b.integrity === 'number' ? b.integrity : 0;
    const att = resolveCharacterAttractor(charId, c, state);
    const arc = c.arc || 0;
    const deep = arc >= 2 || (c.talkedCount || 0) >= 2;
    const cashLow = Boolean(state && (state.cash || 0) < 600000);
    const qualityHigh = Boolean(state && (state.quality || 0) >= 82);

    if (charId === 'factory_boss') {
      if (flags.has('buzzer_blacklisted') || c.severed) return 'Бывший цех · закрыт';
      if (flags.has('buzzer_master_line')) return 'Мастер авторской линии';
      if (flags.has('buzzer_split')) return 'Отколовшийся технолог';
      if (flags.has('buzzer_legacy') && warmth >= 2) return 'Наставник и хранитель рулона';
      if (att.id === 'friend' || (warmth >= 4 && respect >= 3)) return 'Старший по цеху · свой человек';
      if (att.id === 'mentor' || (deep && respect >= 2 && warmth >= 1)) return 'Наставник у раскроя';
      if (friction >= 5 || resentment >= 4) return 'Жёсткий подрядчик';
      return fallbackRole || 'Технолог цеха';
    }
    if (charId === 'reseller_broker') {
      if (c.severed || flags.has('slackjaw_enemy')) return 'Враждебный перекуп';
      if (flags.has('slackjaw_syndicate')) return 'Союзник по вторичке';
      if (att.id === 'using_you' || (leverage >= 3 && warmth < 1)) return 'Делец с рычагом';
      if (warmth >= 3 && respect >= 2) return 'Куратор вторичного рынка';
      if (friction >= 4 || resentment >= 3) return 'Опасный спекулянт';
      if (cashLow && leverage >= 2) return 'Ростовщик из чатов';
      return fallbackRole || 'Серый байер';
    }
    if (charId === 'media_editor') {
      if (c.severed) return 'Закрытый критик';
      if (flags.has('editor_ally') && warmth >= 2) return 'Свой человек в прессе';
      if (att.id === 'friend' || (warmth >= 4 && integrity >= 2)) return 'Летописец бренда';
      if (friction >= 5 || resentment >= 3) return 'Недружелюбный критик';
      if (respect >= 3 && warmth <= 0) return 'Принципиальный обозреватель';
      if (deep && warmth >= 1) return 'Редактор-союзник';
      return fallbackRole || 'Редактор медиа';
    }
    if (charId === 'lead_designer') {
      if (flags.has('piero_departed') || c.severed) return 'Бывший дизайнер студии';
      if (flags.has('piero_colead')) return 'Соавтор · совладелец идеи';
      if (flags.has('piero_partner') || (deep && warmth >= 3 && respect >= 2)) return 'Соавтор силуэта';
      if (flags.has('piero_burnout_scar') || friction >= 5) return 'Выгоревший дизайнер';
      if (att.id === 'friend') return 'Правая рука в студии';
      if (qualityHigh && warmth >= 1) return 'Ведущий мастер кроя';
      return fallbackRole || 'Старший дизайнер';
    }
    if (charId === 'angel_shark') {
      if (c.severed) return 'Отклонённый инвестор';
      if (flags.has('invested') && leverage >= 4) return 'Контролирующий кредитор';
      if (flags.has('invested') && warmth >= 2) return 'Финансовый партнёр';
      if (flags.has('invested')) return 'Инвестор с долей';
      if (att.id === 'using_you' || leverage >= 3) return 'Хищный переговорщик';
      if (respect >= 3 && warmth >= 1) return 'Стратегический покровитель';
      return fallbackRole || 'Инвест-партнёр';
    }
    if (charId === 'community_admin') {
      if (c.severed) return 'Лидер отвернувшегося чата';
      if (warmth >= 4 && respect >= 2) return 'Опора комьюнити';
      if (att.id === 'friend' || (integrity >= 3 && warmth >= 2)) return 'Хранитель ядра';
      if (friction >= 5 || resentment >= 3) return 'Скептичный модератор';
      if (deep && warmth >= 1) return 'Связной с аудиторией';
      return fallbackRole || 'Голос чата';
    }
    if (charId === 'courier_captain') {
      if (c.severed) return 'Бывший старший курьер';
      if (warmth >= 4 && respect >= 2) return 'Свой на дороге';
      if (friction >= 5 || resentment >= 3) return 'Уставший логист';
      if (deep && integrity >= 2) return 'Проверенный тыл доставки';
      return fallbackRole || 'Старший курьер';
    }
    if (charId === 'copycat_rival') {
      if (c.severed || c.betrayed) return 'Старый враг по цеху';
      if (flags.has('copycat_war')) return 'Личный конкурент';
      if (flags.has('rival_outplayed')) return 'Обыгранный конкурент';
      if (warmth >= 4 && respect >= 2) return 'Бывший соперник · свой';
      if (warmth >= 2 && respect >= 1) return 'Партнёр из прошлого';
      if (respect >= 2 && warmth <= 0) return 'Зеркальный соперник';
      if (friction >= 4 || resentment >= 3) return 'Охотник за эскизами';
      return fallbackRole || 'Конкурент из прошлого';
    }
    if (charId === 'shenzhen_agent') {
      if (c.severed) return 'Закрытый канал в Китае';
      if (att.id === 'using_you' || leverage >= 3) return 'Дорогой посредник';
      if (warmth >= 3 && respect >= 2) return 'Надёжный мост в Шэньчжэнь';
      if (friction >= 4) return 'Рискованный агент OEM';
      if (state && state.factoryId === 'china_oem' && warmth >= 1) return 'Рабочий агент фабрики';
      return fallbackRole || 'Агент · Китай';
    }
    if (charId === 'gallery_curator') {
      if (c.severed) return 'Закрытая дверь галереи';
      if (warmth >= 4 && respect >= 3) return 'Покровитель экспозиции';
      if (respect >= 3 && warmth >= 1) return 'Куратор твоей линии';
      if (friction >= 4 || resentment >= 3) return 'Холодный арбитр вкуса';
      if (att.id === 'mentor') return 'Наставник по форме';
      return fallbackRole || 'Куратор галереи';
    }
    return fallbackRole || 'Контакт';
  }

  function resolveSemanticStanceLabel(charId, c, state, baseStance) {
    if (!c || !c.met || !baseStance) return baseStance;
    const b = c.beliefs || {};
    const warmth = typeof b.warmth === 'number' ? b.warmth : (c.trust || 0);
    const respect = typeof b.respect === 'number' ? b.respect : (c.respect || 0);
    const friction = typeof c.friction === 'number' ? c.friction : (c.tension || 0);
    const leverage = typeof b.leverage === 'number' ? b.leverage : (c.leverage || 0);
    const broken = c.promisesBroken || 0;
    const kept = c.promisesKept || 0;
    const hasContr = Array.isArray(c.contradictions) && c.contradictions.length > 0;
    const topNeg = pickTopEpisode(c, false);
    const profile = CHARACTER_SEMANTICS[charId];
    const nature = (profile && profile.nature) || '';

    let visibleLabel = baseStance.visibleLabel;
    if (baseStance.id === 'severed') {
      visibleLabel = c.betrayed ? 'Разрыв после удара' : 'Разрыв';
    } else if (baseStance.id === 'traitor') {
      visibleLabel = c.exposed || c.betrayed ? 'Удар в спину' : 'Ведёт двойную игру';
    } else if (baseStance.id === 'using_you') {
      visibleLabel = c.exposed || (c.revealed || []).length >= 2
        ? 'Держит на крючке'
        : (leverage >= 4 ? 'Тянет выгоду' : 'Улыбается с расчётом');
    } else if (baseStance.id === 'friend') {
      visibleLabel = kept >= 2 ? 'Проверенный тыл' : 'Свой человек';
    } else if (baseStance.id === 'mentor') {
      visibleLabel = respect >= 4 ? 'Старший наставник' : 'Ведёт по ремеслу';
    } else if (baseStance.id === 'rival') {
      visibleLabel = friction >= 5 ? 'Жёсткий визави' : (nature === 'rival_mirror' ? 'Холодный конкурент' : 'Честный оппонент');
    } else if (baseStance.id === 'ally') {
      if (hasContr) visibleLabel = 'Союзник с вопросами';
      else if (kept >= 2) visibleLabel = 'Надёжный партнёр';
      else if (warmth >= 4) visibleLabel = 'Тёплый союзник';
      else visibleLabel = 'Тихий сторонник';
    } else if (baseStance.id === 'wary') {
      if (broken > kept && broken >= 1) visibleLabel = 'После сорванного слова';
      else if (hasContr) visibleLabel = 'Сомневается в тебе';
      else if (topNeg && topNeg.weight >= 1.1) visibleLabel = 'Запомнил обиду';
      else if (friction >= 5) visibleLabel = 'На грани разрыва';
      else if ((c.talkedCount || 0) <= 1 && friction <= 1 && warmth >= -1) visibleLabel = 'Присматривается';
      else visibleLabel = 'Держит дистанцию';
    } else if (baseStance.id === 'partner') {
      visibleLabel = respect >= 3 ? 'Деловой расчёт' : 'Ровный нейтралитет';
    }

    return { ...baseStance, label: visibleLabel, visibleLabel };
  }

  global.SOLUTIONS_SEMANTICS = {
    SEMANTIC_ACTS,
    CHARACTER_SEMANTICS,
    SOCIAL_CHANNELS,
    ensureSemanticState,
    syncLegacyFromBeliefs,
    inferActsFromChoice,
    inferActsFromFx,
    registerSemanticAct,
    resolveCharacterAttractor,
    composeSemanticEcho,
    composeSemanticOpening,
    getCharacterPerceptionSummary,
    checkContradictions,
    resolveSemanticRole,
    resolveSemanticStanceLabel
  };
})(typeof window !== 'undefined' ? window : globalThis);
