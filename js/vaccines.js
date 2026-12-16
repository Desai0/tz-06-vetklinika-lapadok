((globalScope) => {
  const PET_LABELS = {
    cat: 'Кошка / котёнок',
    dog: 'Собака / щенок',
    rabbit: 'Кролик',
    other: 'Другой вид',
  };

  const RU_DATE = new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const resolveBasePlainDate = (baseDate) => {
    if (baseDate && typeof baseDate.year === 'number' && typeof baseDate.month === 'number') {
      return baseDate;
    }
    if ('Temporal' in globalScope && globalScope.Temporal?.Now) {
      const today = globalScope.Temporal.Now.plainDateISO();
      return { year: today.year, month: today.month, day: today.day };
    }
    const now = baseDate instanceof Date ? baseDate : new Date();
    return { year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() };
  };

  const addCalendarDays = (plain, days) => {
    const dt = new Date(plain.year, plain.month - 1, plain.day + days);
    return { year: dt.getFullYear(), month: dt.getMonth() + 1, day: dt.getDate() };
  };

  const addCalendarYears = (plain, years) => {
    const dt = new Date(plain.year + years, plain.month - 1, plain.day);
    return { year: dt.getFullYear(), month: dt.getMonth() + 1, day: dt.getDate() };
  };

  const formatRuDate = (plain) =>
    RU_DATE.format(new Date(plain.year, plain.month - 1, plain.day));

  const formatOffsetLabel = (weeksOffset) => {
    if (weeksOffset === 0) return 'сегодня';
    if (weeksOffset === 1) return 'через 1 неделю';
    if (weeksOffset >= 2 && weeksOffset <= 4) return `через ${weeksOffset} недели`;
    return `через ${weeksOffset} недель`;
  };

  const buildDogSchedule = (ageWeeks, base) => {
    const items = [];
    if (ageWeeks <= 8) {
      const startOffset = 8 - ageWeeks;
      items.push({ stage: '8 недель — первая комплексная прививка', weeksOffset: startOffset });
      items.push({ stage: '12 недель — повторная комплексная прививка', weeksOffset: startOffset + 4 });
      items.push({ stage: '16 недель — комплексная прививка с бешенством', weeksOffset: startOffset + 8 });
      const annualBase = addCalendarDays(base, (startOffset + 8) * 7);
      items.push({ stage: 'Ежегодная ревакцинация', timingText: `через 1 год (${formatRuDate(addCalendarYears(annualBase, 1))})` });
    } else if (ageWeeks <= 12) {
      const w12 = 12 - ageWeeks;
      items.push({ stage: '12 недель — комплексная прививка', weeksOffset: w12 });
      items.push({ stage: '16 недель — комплексная прививка с бешенством', weeksOffset: w12 + 4 });
      const annualBase = addCalendarDays(base, (w12 + 4) * 7);
      items.push({ stage: 'Ежегодная ревакцинация', timingText: `через 1 год (${formatRuDate(addCalendarYears(annualBase, 1))})` });
    } else if (ageWeeks <= 16) {
      const w16 = 16 - ageWeeks;
      items.push({ stage: '16 недель — комплексная прививка с бешенством', weeksOffset: w16 });
      const annualBase = addCalendarDays(base, w16 * 7);
      items.push({ stage: 'Ежегодная ревакцинация', timingText: `через 1 год (${formatRuDate(addCalendarYears(annualBase, 1))})` });
    } else {
      items.push({ stage: 'Плановая ревакцинация', weeksOffset: 0 });
      items.push({ stage: 'Следующая ежегодная прививка', timingText: `через 1 год (${formatRuDate(addCalendarYears(base, 1))})` });
    }

    return items.map((entry) => {
      if (entry.timingText) return entry;
      const target = addCalendarDays(base, entry.weeksOffset * 7);
      return {
        stage: entry.stage,
        timingText: `${formatOffsetLabel(entry.weeksOffset)} (${formatRuDate(target)})`,
      };
    });
  };

  const buildCatSchedule = (ageWeeks, base) => {
    if (ageWeeks <= 9) {
      const firstOffset = Math.max(0, 8 - ageWeeks);
      const firstDate = addCalendarDays(base, firstOffset * 7);
      const repeatFrom = addCalendarDays(firstDate, 21);
      const repeatTo = addCalendarDays(firstDate, 28);
      return [
        {
          stage: '8–9 недель — первая комплексная вакцинация кошки',
          timingText: `${formatOffsetLabel(firstOffset)} (${formatRuDate(firstDate)})`,
        },
        {
          stage: 'Повторная вакцинация через 3–4 недели',
          timingText: `с ${formatRuDate(repeatFrom)} по ${formatRuDate(repeatTo)}`,
        },
        {
          stage: 'Ежегодная ревакцинация',
          timingText: `раз в год (ориентир: ${formatRuDate(addCalendarYears(repeatTo, 1))})`,
        },
      ];
    }
    return [
      {
        stage: 'Плановая комплексная вакцинация кошки',
        timingText: `можно записаться сегодня (${formatRuDate(base)})`,
      },
      {
        stage: 'Повтор при первичной схеме (если ранее не прививали)',
        timingText: `через 3–4 недели (${formatRuDate(addCalendarDays(base, 21))} – ${formatRuDate(addCalendarDays(base, 28))})`,
      },
      {
        stage: 'Ежегодная ревакцинация',
        timingText: `раз в год (${formatRuDate(addCalendarYears(base, 1))})`,
      },
    ];
  };

  const buildRabbitSchedule = (ageWeeks, base) => {
    const startOffset = Math.max(0, 6 - ageWeeks);
    const startDate = addCalendarDays(base, startOffset * 7);
    return [
      {
        stage: 'Вакцинация кролика (с 6 недель)',
        timingText:
          startOffset === 0
            ? `можно начать уже сегодня (${formatRuDate(startDate)})`
            : `${formatOffsetLabel(startOffset)} (${formatRuDate(startDate)})`,
      },
      {
        stage: 'Дальнейший график',
        timingText: `раз в год после очного осмотра (ориентир: ${formatRuDate(addCalendarYears(startDate, 1))})`,
      },
    ];
  };

  const calculateVaccineSchedule = (petType, rawAgeWeeks, baseDate) => {
    const cleanPet = PET_LABELS[petType] ? petType : 'other';
    const ageWeeks = Math.max(0, Math.min(520, Number.parseInt(String(rawAgeWeeks ?? '8'), 10) || 0));
    const base = resolveBasePlainDate(baseDate);

    if (cleanPet === 'other') {
      return {
        petType: 'other',
        petLabel: PET_LABELS.other,
        ageWeeks,
        consultationOnly: true,
        summary: 'Для экзотических и редких видов животных единого шаблона нет — рекомендуем записаться на очную консультацию ветеринарного врача.',
        items: [],
      };
    }

    const builders = {
      dog: buildDogSchedule,
      cat: buildCatSchedule,
      rabbit: buildRabbitSchedule,
    };

    const items = builders[cleanPet](ageWeeks, base);
    return {
      petType: cleanPet,
      petLabel: PET_LABELS[cleanPet],
      ageWeeks,
      consultationOnly: false,
      summary: `Предварительный календарь от ${formatRuDate(base)} (${PET_LABELS[cleanPet]}, возраст: ${ageWeeks} нед.). Итоговую дату и допуск подтверждает врач на осмотре.`,
      items,
    };
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { calculateVaccineSchedule };
    return;
  }

  const form = document.getElementById('vaccine-form');
  const petSelect = document.getElementById('vaccine-pet-type');
  const ageInput = document.getElementById('vaccine-age-weeks');
  const summaryEl = document.getElementById('vaccine-summary');
  const listEl = document.getElementById('vaccine-list');
  const ctaLink = document.getElementById('vaccine-book-cta');
  if (!form || !petSelect || !ageInput || !summaryEl || !listEl || !ctaLink) return;

  const renderResult = (track) => {
    const result = calculateVaccineSchedule(petSelect.value, ageInput.value);
    summaryEl.textContent = result.summary;
    const nodes = result.items.map((item) => {
      const li = document.createElement('li');
      const strong = document.createElement('strong');
      strong.textContent = `${item.stage}: `;
      li.append(strong, document.createTextNode(item.timingText));
      return li;
    });
    listEl.replaceChildren(...nodes);
    const service = result.consultationOnly ? 'consult' : 'vaccine';
    ctaLink.href = `contacts.html?service=${encodeURIComponent(service)}&pet_type=${encodeURIComponent(result.petType)}`;
    if (track) {
      globalScope.LapaDokAnalytics?.trackEvent('vaccine_calc', {
        pet_type: result.petType,
        age_weeks: result.ageWeeks,
      });
    }
  };

  const hashPet = globalScope.location.hash.replace('#', '').trim();
  if (PET_LABELS[hashPet]) {
    petSelect.value = hashPet;
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    renderResult(true);
  });

  renderResult(false);
})(typeof window !== 'undefined' ? window : globalThis);
