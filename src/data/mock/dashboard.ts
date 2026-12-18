import type {
  EmployerCandidate,
  EmployerVacancy,
  FavoriteItem,
  SeekerApplication,
} from "@/types/dashboard"

export const initialSeekerApplications: SeekerApplication[] = [
  {
    id: "app-1",
    jobId: "1",
    jobTitle: "Frontend-разработчик (React)",
    companyName: "Skyline Tech",
    city: "Алматы",
    salaryText: "350 000 – 520 000 ₸",
    resumeTitle: "Frontend-разработчик (React / TypeScript)",
    appliedAt: "Сегодня, 11:20",
    status: "interview",
  },
  {
    id: "app-2",
    jobId: "5",
    jobTitle: "Backend-разработчик (Go)",
    companyName: "Cloudberry",
    city: "Санкт-Петербург",
    salaryText: "450 000 – 700 000 ₸",
    resumeTitle: "Frontend-разработчик (React / TypeScript)",
    appliedAt: "Вчера, 16:45",
    status: "reviewing",
  },
  {
    id: "app-3",
    jobId: "2",
    jobTitle: "Product-дизайнер",
    companyName: "Pixel Studio",
    city: "Астана",
    salaryText: "280 000 – 400 000 ₸",
    resumeTitle: "Product / UI-UX дизайнер",
    appliedAt: "3 дня назад",
    status: "viewed",
  },
  {
    id: "app-4",
    jobId: "14",
    jobTitle: "Data Analyst",
    companyName: "Cloudberry",
    city: "Санкт-Петербург",
    salaryText: "260 000 – 380 000 ₸",
    resumeTitle: "Начинающий специалист / Стажёр",
    appliedAt: "5 дней назад",
    status: "sent",
  },
]

export const initialFavoriteCollections = ["Приоритетные", "Удалённая работа", "На будущее"]

export const initialFavorites: FavoriteItem[] = [
  { jobId: "1", collection: "Приоритетные" },
  { jobId: "2", collection: "Удалённая работа" },
  { jobId: "5", collection: "Удалённая работа" },
  { jobId: "12", collection: "На будущее" },
]

export const recommendedJobMatches: { jobId: string; match: number }[] = [
  { jobId: "1", match: 96 },
  { jobId: "12", match: 91 },
  { jobId: "5", match: 88 },
  { jobId: "2", match: 86 },
  { jobId: "14", match: 82 },
  { jobId: "10", match: 79 },
  { jobId: "3", match: 75 },
]

export const initialEmployerVacancies: EmployerVacancy[] = [
  {
    id: "ev-1",
    jobId: "1",
    title: "Frontend-разработчик (React)",
    city: "Алматы",
    format: "Гибрид",
    salaryText: "350 000 – 520 000 ₸",
    active: true,
    views: 412,
    applicationsCount: 24,
    updatedAt: "Обновлено сегодня",
  },
  {
    id: "ev-2",
    jobId: "12",
    title: "Проектный разработчик (Mobile)",
    city: "Алматы",
    format: "Удалённо",
    salaryText: "300 000 – 480 000 ₸",
    active: true,
    views: 268,
    applicationsCount: 15,
    updatedAt: "Обновлено 2 дня назад",
  },
  {
    id: "ev-3",
    title: "QA-инженер (Автоматизация)",
    city: "Алматы",
    format: "Гибрид",
    salaryText: "240 000 – 340 000 ₸",
    active: false,
    views: 154,
    applicationsCount: 9,
    updatedAt: "На паузе · 5 дней назад",
  },
]

export const initialEmployerCandidates: EmployerCandidate[] = [
  {
    id: "cand-1",
    name: "Алина Смирнова",
    role: "Senior Frontend-разработчик",
    jobId: "1",
    vacancyTitle: "Frontend-разработчик (React)",
    experience: "4 года опыта",
    city: "Алматы",
    appliedAt: "Сегодня, 10:15",
    match: 95,
    status: "interview",
    stageIndex: 3,
    stageDates: {
      applied: "10 дек, 10:15",
      screening: "10 дек, 11:30",
      interview_1: "11 дек, 14:00",
      interview_2: "Завтра, 16:00",
    },
    nextEvent: "Техническое интервью · завтра, 16:00",
    salaryExpectation: "480 000 ₸",
    email: "alina.smirnova@example.com",
    telegram: "@alina_front",
    coverLetter:
      "Здравствуйте! Последние 4 года разрабатываю высоконагруженные интерфейсы на React и TypeScript, строила дизайн-систему и оптимизировала Core Web Vitals. Буду рада обсудить задачи команды Skyline Tech.",
    notes: "Отлично прошла HR-знакомство, сильный опыт с React 19 и архитектурой. Назначено тех. интервью с тимлидом.",
    resume: {
      title: "Senior Frontend-разработчик (React / TypeScript)",
      about:
        "Продуктовый фронтенд-инженер с фокусом на архитектуру, производительность и доступность интерфейсов. Умею выстраивать UI-библиотеки с нуля и работать в плотной связке с дизайнерами и бэкендом.",
      experience: [
        {
          company: "Kolesa Digital",
          role: "Senior Frontend-разработчик",
          period: "2023 — настоящее время",
          summary:
            "Перевела ключевые разделы на React 19 и TypeScript, ускорила LCP на 34%, собрала внутреннюю библиотеку из 45+ переиспользуемых компонентов.",
        },
        {
          company: "Nomad FinTech",
          role: "Frontend-разработчик",
          period: "2021 — 2023",
          summary:
            "Разрабатывала личный кабинет для B2B-клиентов, внедрила автотесты на Vitest и Playwright, сократила количество UI-багов в продакшене вдвое.",
        },
      ],
      education: [
        {
          institution: "Казахстанско-Британский Технический Университет (КБТУ)",
          degree: "Информационные системы, бакалавриат",
          year: "2021",
        },
      ],
      languages: [
        { name: "Русский", level: "Родной" },
        { name: "Английский", level: "C1 — Продвинутый" },
        { name: "Казахский", level: "B1 — Средний" },
      ],
      links: [
        { label: "GitHub", url: "https://github.com/alina-front" },
        { label: "Портфолио", url: "https://alinasmirnova.dev" },
      ],
    },
    skills: ["React", "TypeScript", "Tailwind CSS", "Vite", "REST API", "Testing"],
  },
  {
    id: "cand-2",
    name: "Дмитрий Морозов",
    role: "Middle React-разработчик",
    jobId: "1",
    vacancyTitle: "Frontend-разработчик (React)",
    experience: "3 года опыта",
    city: "Удалённо",
    appliedAt: "Вчера, 18:40",
    match: 89,
    status: "interview",
    stageIndex: 2,
    stageDates: {
      applied: "Вчера, 18:40",
      screening: "Сегодня, 09:20",
      interview_1: "Пт, 12:30",
    },
    nextEvent: "Первичное интервью · Пт, 12:30",
    salaryExpectation: "400 000 ₸",
    email: "d.morozov@example.com",
    telegram: "@dmorozov_dev",
    coverLetter:
      "Привет! Работаю с React + TypeScript 3 года, веду SPA-приложение для B2B-аналитики. Ищу продуктовую команду с сильной инженерной культурой.",
    notes: "Хороший пет-проект и чистый код на GitHub. Назначен созвон с рекрутером.",
    resume: {
      title: "Frontend-разработчик (React / Vite)",
      about:
        "Разрабатываю сложные веб-приложения с таблицами, фильтрами и аналитическими дашбордами. Ценю чистый типизированный код и понятный UX.",
      experience: [
        {
          company: "DataPulse",
          role: "Frontend-разработчик",
          period: "2022 — настоящее время",
          summary:
            "Развитие клиентской части аналитической платформы (React, TypeScript, TanStack Query), настройка сборки на Vite.",
        },
      ],
      education: [
        {
          institution: "НГУ",
          degree: "Прикладная математика и информатика",
          year: "2022",
        },
      ],
      languages: [
        { name: "Русский", level: "Родной" },
        { name: "Английский", level: "B2 — Выше среднего" },
      ],
      links: [{ label: "GitHub", url: "https://github.com/dmorozov-dev" }],
    },
    skills: ["React", "TypeScript", "Vite", "Redux", "CSS"],
  },
  {
    id: "cand-3",
    name: "Тимур Садыков",
    role: "Mobile Developer (Kotlin / Swift)",
    jobId: "12",
    vacancyTitle: "Проектный разработчик (Mobile)",
    experience: "5 лет опыта",
    city: "Астана",
    appliedAt: "2 дня назад",
    match: 92,
    status: "reviewing",
    stageIndex: 1,
    stageDates: {
      applied: "2 дня назад",
      screening: "Сегодня, 13:00",
    },
    nextEvent: "Проверка портфолио и кейсов",
    salaryExpectation: "450 000 ₸",
    email: "timur.sadykov@example.com",
    telegram: "@tsadykov",
    coverLetter:
      "Добрый день! Запустил 4 мобильных приложения в App Store и Google Play, пишу нативно на Kotlin и Swift. Готов подключиться к проектной разработке удалённо.",
    notes: "Резюме передано мобильному лиду на ревью.",
    resume: {
      title: "Senior Mobile Developer (Android / iOS)",
      about:
        "Полный цикл разработки мобильных приложений: от проектирования архитектуры и офлайн-кэширования до публикации и мониторинга крашей.",
      experience: [
        {
          company: "Astana Mobility",
          role: "Lead Mobile Developer",
          period: "2022 — настоящее время",
          summary:
            "Запустил клиентское приложение доставки (120K+ MAU, рейтинг 4.8 в App Store и Google Play).",
        },
        {
          company: "Steppe Apps",
          role: "Android-разработчик",
          period: "2020 — 2022",
          summary:
            "Разработка финтех-приложения на Kotlin, интеграция платёжных SDK и биометрии.",
        },
      ],
      education: [
        {
          institution: "Назарбаев Университет",
          degree: "Computer Science",
          year: "2020",
        },
      ],
      languages: [
        { name: "Казахский", level: "Родной" },
        { name: "Русский", level: "Свободно" },
        { name: "Английский", level: "C1 — Продвинутый" },
      ],
    },
    skills: ["Kotlin", "Swift", "REST API", "GraphQL", "CI/CD"],
  },
  {
    id: "cand-4",
    name: "Елена Волкова",
    role: "QA Automation Engineer",
    vacancyTitle: "QA-инженер (Автоматизация)",
    experience: "2 года опыта",
    city: "Алматы",
    appliedAt: "4 дня назад",
    match: 84,
    status: "sent",
    stageIndex: 0,
    stageDates: {
      applied: "4 дня назад",
    },
    salaryExpectation: "320 000 ₸",
    email: "elena.volkova@example.com",
    telegram: "@elena_qa",
    coverLetter:
      "Здравствуйте! Автоматизирую E2E и API тесты на Playwright и TypeScript, настраиваю прогоны в GitHub Actions. Готова выполнить тестовое задание.",
    resume: {
      title: "QA Automation Engineer (Playwright / TypeScript)",
      about:
        "Выстраиваю стабильное автотестирование веб-приложений и REST API, интегрирую отчёты Allure в CI/CD пайплайны.",
      experience: [
        {
          company: "CloudRetail",
          role: "QA Automation Engineer",
          period: "2023 — настоящее время",
          summary:
            "Покрыла 70% критичных сценариев чекаута E2E-тестами на Playwright, сократила время регресса с 2 дней до 35 минут.",
        },
      ],
      education: [
        {
          institution: "МУИТ (IITU)",
          degree: "Программная инженерия",
          year: "2023",
        },
      ],
      languages: [
        { name: "Русский", level: "Родной" },
        { name: "Английский", level: "B1 — Средний" },
      ],
    },
    skills: ["Playwright", "TypeScript", "CI/CD", "Postman", "SQL"],
  },
]
