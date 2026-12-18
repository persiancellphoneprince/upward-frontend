import { useSyncExternalStore } from "react"

import coverC1 from "@/assets/companies/covers/cover-c1.jpg"
import coverC2 from "@/assets/companies/covers/cover-c2.jpg"
import coverC3 from "@/assets/companies/covers/cover-c3.jpg"
import coverC4 from "@/assets/companies/covers/cover-c4.jpg"
import coverC5 from "@/assets/companies/covers/cover-c5.jpg"
import coverC6 from "@/assets/companies/covers/cover-c6.jpg"
import { companies as seedCompanies } from "@/data/mock/companies"
import {
  buildCustomCompanyProfile,
  companyProfiles as seedProfiles,
  type CompanyMilestone,
  type CompanyProfile,
} from "@/data/mock/company-profiles"
import type { AuthUser } from "@/features/auth/lib/auth-store"
import type { Company } from "@/types/job"

export type CompanyModerationStatus = "draft" | "pending" | "approved" | "rejected"

export const companyModerationMeta: Record<
  CompanyModerationStatus,
  { label: string; badgeClass: string }
> = {
  draft: {
    label: "Черновик",
    badgeClass: "border-slate-200 bg-slate-100 text-slate-700",
  },
  pending: {
    label: "На модерации",
    badgeClass: "border-amber-200 bg-amber-50 text-amber-800",
  },
  approved: {
    label: "Подтверждена",
    badgeClass: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  rejected: {
    label: "На доработке",
    badgeClass: "border-rose-200 bg-rose-50 text-rose-700",
  },
}

export const coverPresets: { id: string; label: string; url: string }[] = [
  { id: "cover-1", label: "Офис · Панорама", url: coverC1 },
  { id: "cover-2", label: "Опенспейс", url: coverC2 },
  { id: "cover-3", label: "Переговорная", url: coverC3 },
  { id: "cover-4", label: "Дизайн-студия", url: coverC4 },
  { id: "cover-5", label: "Инженерный хаб", url: coverC5 },
  { id: "cover-6", label: "Коворкинг", url: coverC6 },
]

export interface CompanyVerificationInfo {
  bin: string
  contactName: string
  contactEmail: string
}

export interface CompanyRecord {
  company: Company
  profile: CompanyProfile
  verification: CompanyVerificationInfo
  moderationStatus: CompanyModerationStatus
  moderationComment?: string
  ownerUserId?: string
  submittedAt: string
  reviewedAt?: string
}

export interface CompanyBuilderInput {
  name: string
  industry: string
  city: string
  shortDescription: string
  hue: number
  logoUrl?: string
  coverImage: string
  tagline: string
  founded: number
  employeesShort: string
  website: string
  about: string[]
  stack: string[]
  history: CompanyMilestone[]
  benefits: string[]
  values: string[]
  bin: string
  contactName: string
  contactEmail: string
}

const STORAGE_KEY = "upward.companies.v1"

function buildInitialRecords(): CompanyRecord[] {
  const approvedSeeds: CompanyRecord[] = seedCompanies.map((c) => {
    const profile =
      seedProfiles[c.id] ??
      buildCustomCompanyProfile({
        companyName: c.name,
        industry: c.industry,
      })
    return {
      company: c,
      profile,
      verification: {
        bin: `180${c.id.replace(/\D/g, "") || "1"}40021904`,
        contactName: c.id === "c1" ? "Алина Смирнова" : `HR-команда ${c.name}`,
        contactEmail: c.id === "c1" ? "employer@upward.demo" : `hr@${profile.website}`,
      },
      moderationStatus: "approved",
      ownerUserId: c.id === "c1" ? "demo-employer" : undefined,
      submittedAt: "Проверенный партнёр",
      reviewedAt: "Подтверждена модератором",
    }
  })

  const demoPendingId = "c-pending-1"
  const demoPending: CompanyRecord = {
    company: {
      id: demoPendingId,
      name: "Nomad FinCloud",
      industry: "Финтех и облака",
      city: "Алматы",
      openJobs: 0,
      rating: 4.8,
      description: "Облачный процессинг и B2B-платежи для бизнеса в Центральной Азии",
      hue: 205,
    },
    profile: {
      companyId: demoPendingId,
      coverImage: coverC3,
      tagline: "Строим надёжную платёжную и облачную инфраструктуру для растущих компаний",
      founded: 2022,
      employees: "85+ сотрудников",
      employeesShort: "85+",
      website: "nomadfincloud.kz",
      about: [
        "Nomad FinCloud разрабатывает API для приёма платежей, биллинга подписок и автоматической сверки для интернет-магазинов и SaaS-сервисов.",
        "Инженерная команда базируется в Алматы и работает в гибридном формате: микросервисы на Go, фронтенд на React + TypeScript, инфраструктура в Kubernetes.",
      ],
      history: [
        {
          year: "2022",
          title: "Запуск платёжного ядра",
          text: "Собрали команду из 12 инженеров и подключили первых 40 корпоративных клиентов.",
        },
        {
          year: "2025",
          title: "Выход на международный B2B-рынок",
          text: "Масштабировали платформу до 2 млн транзакций в месяц и расширили штат до 85 человек.",
        },
      ],
      stack: ["Go", "React", "TypeScript", "PostgreSQL", "Kafka", "Kubernetes"],
      benefits: [
        "Гибридный график или полная удалёнка по Казахстану",
        "ДМС со стоматологией после испытательного срока",
        "Бюджет 400 000 ₸ в год на профильное обучение и сертификации",
        "Ноутбук MacBook Pro M-серии для работы",
      ],
      values: [
        "Надёжность и безопасность выше спешки",
        "Прямая коммуникация без лишних согласований",
        "Ответственность команды за продукт от кода до продакшена",
      ],
      teamSplit: [
        { label: "Разработка", percent: 60 },
        { label: "Продукт и дизайн", percent: 20 },
        { label: "Инфраструктура и QA", percent: 20 },
      ],
      ratings: [
        { label: "Инженерная культура", score: 4.9 },
        { label: "Условия труда", score: 4.8 },
      ],
    },
    verification: {
      bin: "220440019381",
      contactName: "Данияр Касымов",
      contactEmail: "daniyar@nomadfincloud.kz",
    },
    moderationStatus: "pending",
    submittedAt: "Сегодня, 12:40",
  }

  return [demoPending, ...approvedSeeds]
}

function rehydrateSeedAssets(records: CompanyRecord[]): CompanyRecord[] {
  const freshSeeds = buildInitialRecords()
  const seedById = new Map(freshSeeds.map((r) => [r.company.id, r]))

  return records.map((rec) => {
    const seed = seedById.get(rec.company.id)
    if (!seed) return rec

    const hasCustomLogo = Boolean(rec.company.logo?.startsWith("data:"))
    const hasCustomCover = Boolean(rec.profile.coverImage?.startsWith("data:"))

    return {
      ...rec,
      company: {
        ...rec.company,
        logo: hasCustomLogo ? rec.company.logo : seed.company.logo,
      },
      profile: {
        ...rec.profile,
        coverImage: hasCustomCover ? rec.profile.coverImage : seed.profile.coverImage,
      },
    }
  })
}

function load(): CompanyRecord[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return buildInitialRecords()
    const parsed = JSON.parse(raw) as CompanyRecord[]
    if (!Array.isArray(parsed) || parsed.length === 0) return buildInitialRecords()
    return rehydrateSeedAssets(parsed)
  } catch {
    return buildInitialRecords()
  }
}

let snapshot: CompanyRecord[] = load()
let cachedApproved: Company[] = computeApproved(snapshot)
const listeners = new Set<() => void>()

function computeApproved(records: CompanyRecord[]): Company[] {
  return records
    .filter((r) => r.moderationStatus === "approved")
    .map((r) => r.company)
}

function commit(next: CompanyRecord[]) {
  snapshot = next
  cachedApproved = computeApproved(next)
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // ignore storage errors
  }
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      snapshot = load()
      cachedApproved = computeApproved(snapshot)
      listener()
    }
  }
  window.addEventListener("storage", onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener("storage", onStorage)
  }
}

const getSnapshot = () => snapshot

export function getEmployerCompanyRecord(user: AuthUser | null): CompanyRecord | undefined {
  if (!user || user.role !== "employer") return undefined
  const byOwner = snapshot.find((r) => r.ownerUserId === user.id)
  if (byOwner) return byOwner
  if (user.companyName) {
    const norm = user.companyName.trim().toLowerCase()
    return snapshot.find((r) => r.company.name.trim().toLowerCase() === norm)
  }
  return undefined
}

export function findCompanyRecord(
  id: string | undefined,
  currentUser?: AuthUser | null
): CompanyRecord | undefined {
  if (!id) return undefined
  if (id === "my") {
    return getEmployerCompanyRecord(currentUser ?? null)
  }
  return snapshot.find((r) => r.company.id === id)
}

export function upsertEmployerCompany(
  user: AuthUser,
  input: CompanyBuilderInput,
  mode: "draft" | "submit"
): CompanyRecord {
  const existing = getEmployerCompanyRecord(user)
  const companyId = existing?.company.id ?? `comp-${Date.now().toString(36)}`

  const company: Company = {
    id: companyId,
    name: input.name.trim() || user.companyName || "Новая компания",
    industry: input.industry.trim() || "IT и разработка",
    city: input.city.trim() || "Алматы",
    openJobs: existing?.company.openJobs ?? 0,
    rating: existing?.company.rating ?? 4.8,
    description:
      input.shortDescription.trim() ||
      input.tagline.trim() ||
      `Компания ${input.name.trim() || "работодателя"}`,
    hue: input.hue,
    logo: input.logoUrl?.trim() || existing?.company.logo,
  }

  const profile: CompanyProfile = {
    companyId,
    coverImage: input.coverImage || coverC1,
    tagline: input.tagline.trim() || company.description,
    founded: Number.isFinite(input.founded) && input.founded > 1900 ? input.founded : 2023,
    employees: `${input.employeesShort.trim() || "15+"} сотрудников`,
    employeesShort: input.employeesShort.trim() || "15+",
    website: input.website.trim().replace(/^https?:\/\//, "") || "company.kz",
    about:
      input.about.length > 0
        ? input.about
        : [`${company.name} развивает цифровые продукты в сфере «${company.industry}».`],
    history:
      input.history.length > 0
        ? input.history
        : [
            {
              year: String(input.founded || 2023),
              title: "Основание компании",
              text: `Запуск команды ${company.name} и первых проектов направления.`,
            },
          ],
    stack: input.stack.length > 0 ? input.stack : ["Технологии", "Продукт"],
    benefits:
      input.benefits.length > 0
        ? input.benefits
        : ["Гибкий график и современное рабочее окружение"],
    values:
      input.values.length > 0
        ? input.values
        : ["Ответственность за результат и уважение к команде"],
    teamSplit: existing?.profile.teamSplit ?? [
      { label: "Разработка", percent: 60 },
      { label: "Продукт и дизайн", percent: 25 },
      { label: "Операции", percent: 15 },
    ],
    ratings: existing?.profile.ratings ?? [
      { label: "Культура", score: 4.8 },
      { label: "Условия", score: 4.8 },
    ],
  }

  const nextStatus: CompanyModerationStatus =
    mode === "submit"
      ? "pending"
      : existing?.moderationStatus === "approved"
        ? "approved"
        : "draft"

  const record: CompanyRecord = {
    company,
    profile,
    verification: {
      bin: input.bin.trim(),
      contactName: input.contactName.trim() || user.fullName,
      contactEmail: input.contactEmail.trim() || user.email,
    },
    moderationStatus: nextStatus,
    moderationComment: mode === "submit" ? undefined : existing?.moderationComment,
    ownerUserId: user.id,
    submittedAt: mode === "submit" ? "Только что" : existing?.submittedAt ?? "Черновик",
    reviewedAt: mode === "submit" ? undefined : existing?.reviewedAt,
  }

  const next = existing
    ? snapshot.map((r) => (r.company.id === companyId ? record : r))
    : [record, ...snapshot]

  commit(next)
  return record
}

export function approveCompany(companyId: string) {
  commit(
    snapshot.map((r) =>
      r.company.id === companyId
        ? {
            ...r,
            moderationStatus: "approved",
            moderationComment: undefined,
            reviewedAt: "Одобрена только что",
          }
        : r
    )
  )
}

export function rejectCompany(companyId: string, comment: string) {
  commit(
    snapshot.map((r) =>
      r.company.id === companyId
        ? {
            ...r,
            moderationStatus: "rejected",
            moderationComment: comment.trim() || "Уточните описание компании и реквизиты.",
            reviewedAt: "Возвращена на доработку",
          }
        : r
    )
  )
}

export function useCompaniesStore() {
  const allRecords = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
  return {
    allRecords,
    approvedCompanies: cachedApproved,
    findCompanyRecord,
    getEmployerCompanyRecord,
    upsertEmployerCompany,
    approveCompany,
    rejectCompany,
  }
}
