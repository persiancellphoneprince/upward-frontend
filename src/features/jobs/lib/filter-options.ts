import type {
  EmploymentType,
  Experience,
  ExtraCondition,
  PositionLevel,
  PostedPeriod,
  Schedule,
  WorkFormat,
} from "@/types/job"

export interface Option<T extends string = string> {
  value: T
  label: string
}

export const formatOptions: Option<WorkFormat>[] = [
  { value: "office", label: "Офис" },
  { value: "remote", label: "Удалённо" },
  { value: "hybrid", label: "Гибрид" },
]

export const experienceOptions: Option<Experience>[] = [
  { value: "none", label: "Без опыта" },
  { value: "1-3", label: "1–3 года" },
  { value: "3-6", label: "3–6 лет" },
  { value: "6+", label: "Более 6 лет" },
]

export const employmentOptions: Option<EmploymentType>[] = [
  { value: "full", label: "Полная занятость" },
  { value: "part", label: "Частичная" },
  { value: "project", label: "Проектная работа" },
  { value: "internship", label: "Стажировка" },
]

export const scheduleOptions: Option<Schedule>[] = [
  { value: "full-day", label: "Полный день" },
  { value: "flexible", label: "Гибкий график" },
  { value: "shift", label: "Сменный" },
  { value: "rotation", label: "Вахта" },
]

export const postedOptions: Option<PostedPeriod>[] = [
  { value: "1", label: "За сутки" },
  { value: "3", label: "За 3 дня" },
  { value: "7", label: "За неделю" },
  { value: "30", label: "За месяц" },
]

export const extraOptions: Option<ExtraCondition>[] = [
  { value: "no-resume", label: "Резюме не требуется" },
  { value: "no-experience", label: "Без опыта" },
  { value: "training", label: "Обучение" },
  { value: "relocation", label: "Релокация" },
  { value: "paid-internship", label: "Оплачиваемая стажировка" },
]

export const levelOptions: Option<PositionLevel>[] = [
  { value: "intern", label: "Intern" },
  { value: "junior", label: "Junior" },
  { value: "middle", label: "Middle" },
  { value: "senior", label: "Senior" },
  { value: "lead", label: "Lead" },
]

export const locationOptions: Option[] = [
  "Алматы",
  "Астана",
  "Москва",
  "Санкт-Петербург",
  "Новосибирск",
  "Удалённо",
].map((c) => ({ value: c, label: c }))

export type SortKey = "new" | "relevance" | "salary"

export const sortOptions: Option<SortKey>[] = [
  { value: "new", label: "Сначала новые" },
  { value: "relevance", label: "По релевантности" },
  { value: "salary", label: "Сначала с высокой зарплатой" },
]

export const labelOf = <T extends string>(opts: Option<T>[], v: T) =>
  opts.find((o) => o.value === v)?.label ?? v
