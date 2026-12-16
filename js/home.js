(() => {
  const PET_PROFILES = {
    cat: {
      title: 'Кошки и котята',
      text: 'Комплексная вакцинация кошки — 2 400 ₽ (по акции в ноябре −20 %). Котятам первую прививку делают в 8–9 недель, повтор через 3–4 недели, далее раз в год.',
      img: 'img/pet-cat.webp',
      alt: 'Домашняя кошка перед плановым осмотром',
      href: 'vaccines.html#cat',
      cta: 'Рассчитать прививки для кошки',
    },
    dog: {
      title: 'Собаки и щенки',
      text: 'Комплексная вакцинация собаки — 2 900 ₽ (по акции в ноябре −20 %). Щенкам прививки ставят в 8 недель, 12 недель и в 16 недель с бешенством, далее ежегодно.',
      img: 'img/pet-dog.webp',
      alt: 'Щенок золотистого ретривера на прогулке',
      href: 'vaccines.html#dog',
      cta: 'Рассчитать прививки для собаки',
    },
    rabbit: {
      title: 'Кролики',
      text: 'Вакцинация кроликов возможна с 6 недель. На приёме врач проверит общее состояние и составит точный график ревакцинации.',
      img: 'img/pet-rabbit.webp',
      alt: 'Декоративный кролик',
      href: 'vaccines.html#rabbit',
      cta: 'Календарь для кролика',
    },
    other: {
      title: 'Другие виды питомцев',
      text: 'Для хорьков, грызунов, птиц и рептилий схема профилактики подбирается индивидуально. При любых вопросах или симптомах запишитесь на очный первичный приём (1 200 ₽).',
      img: 'img/hero-clinic.webp',
      alt: 'Ветеринарная помощь в клинике ЛапаДок',
      href: 'contacts.html?service=consult',
      cta: 'Записаться на консультацию',
    },
  };

  const buttons = document.querySelectorAll('.pet-btn[data-pet-type]');
  const imgEl = document.getElementById('pet-preview-img');
  const titleEl = document.getElementById('pet-preview-title');
  const textEl = document.getElementById('pet-preview-text');
  const linkEl = document.getElementById('pet-preview-link');
  if (!buttons.length || !imgEl || !titleEl || !textEl || !linkEl) return;

  const selectProfile = (petKey) => {
    const profile = PET_PROFILES[petKey] || PET_PROFILES.cat;
    for (const btn of buttons) {
      btn.setAttribute('aria-pressed', String(btn.dataset.petType === petKey));
    }
    imgEl.src = profile.img;
    imgEl.alt = profile.alt;
    titleEl.textContent = profile.title;
    textEl.textContent = profile.text;
    linkEl.href = profile.href;
    linkEl.textContent = profile.cta;
  };

  for (const btn of buttons) {
    btn.addEventListener('click', () => {
      selectProfile(btn.dataset.petType || 'cat');
    });
  }
})();
