export type ResumeTemplate = "minimal" | "modern" | "classic"

export interface WorkExperienceItem {
  id: string
  company: string
  role: string
  period: string
  description: string
}

export interface EducationItem {
  id: string
  institution: string
  degree: string
  year: string
}

export interface LanguageItem {
  id: string
  name: string
  level: string
}

export interface ExtraItem {
  id: string
  type: "Сертификат" | "Курс" | "Портфолио"
  title: string
  link: string
}

export interface ResumeDraft {
  firstName: string
  lastName: string
  city: string
  email: string
  phone: string
  telegram: string
  desiredRole: string
  desiredSalary: string
  totalExperience?: string
  workFormat: string
  employment: string
  experience: WorkExperienceItem[]
  education: EducationItem[]
  skills: string[]
  about: string
  languages: LanguageItem[]
  extras: ExtraItem[]
}

export const defaultResumeDraft: ResumeDraft = {
  firstName: "Иван",
  lastName: "Петров",
  city: "Алматы",
  email: "ivan.petrov@example.com",
  phone: "+7 (777) 123-45-67",
  telegram: "@ivan_dev",
  desiredRole: "Frontend-разработчик (React / TypeScript)",
  desiredSalary: "420 000 ₸",
  totalExperience: "3 года",
  workFormat: "Гибрид или удалённо",
  employment: "Полная занятость",
  experience: [
    {
      id: "exp-1",
      company: "Skyline Digital",
      role: "Frontend-разработчик",
      period: "2024 — настоящее время",
      description:
        "Разработка клиентской части веб-платформы на React 19 и TypeScript, поддержка дизайн-системы и оптимизация скорости загрузки страниц.",
    },
    {
      id: "exp-2",
      company: "Nova Studio",
      role: "Junior Frontend-разработчик",
      period: "2022 — 2024",
      description:
        "Вёрстка адаптивных интерфейсов на Tailwind CSS, интеграция REST API и участие в рефакторинге личного кабинета.",
    },
  ],
  education: [
    {
      id: "edu-1",
      institution: "Казахстанско-Британский Технический Университет",
      degree: "Информационные системы, бакалавриат",
      year: "2023",
    },
  ],
  skills: ["React", "TypeScript", "Tailwind CSS", "Vite", "Git", "REST API", "Figma"],
  about:
    "Уделяю большое внимание чистоте архитектуры, скорости интерфейса и удобству пользователей. Люблю работать в тесной связке с дизайнерами и доводить продуктовые фичи до идеала.",
  languages: [
    { id: "lang-1", name: "Русский", level: "Родной" },
    { id: "lang-2", name: "Английский", level: "B2 — Upper-Intermediate" },
  ],
  extras: [
    {
      id: "ext-1",
      type: "Портфолио",
      title: "GitHub с пет-проектами и UI-компонентами",
      link: "https://github.com/ivan-petrov",
    },
    {
      id: "ext-2",
      type: "Сертификат",
      title: "Frontend Architecture & Performance",
      link: "",
    },
  ],
}
