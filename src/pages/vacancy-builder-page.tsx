import { useCallback, useEffect, useRef, useState } from "react"
import {
  ArrowLeft,
  Briefcase,
  Building2,
  CalendarClock,
  Clock,
  Layers,
  Loader2,
  MapPin,
  Plus,
  RotateCcw,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  X,
} from "lucide-react"
import { Link, useNavigate, useParams } from "react-router"

import { CompanyLogo } from "@/components/shared/company-logo"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { categories as fallbackCategories } from "@/data/mock/categories"
import { getOfficeLocation, type OfficeLocation } from "@/data/mock/office-locations"
import { useAuth } from "@/features/auth/lib/auth-store"
import {
  companyModerationMeta,
  useCompaniesStore,
} from "@/features/companies/lib/companies-store"
import { EmployerCard } from "@/features/jobs/components/employer-card"
import { JobLocationMap } from "@/features/jobs/components/job-location-map"
import {
  employmentOptions,
  experienceOptions,
  extraOptions,
  formatOptions,
  levelOptions,
  locationOptions,
  scheduleOptions,
} from "@/features/jobs/lib/filter-options"
import { useJobsStore } from "@/features/jobs/lib/jobs-store"
import { getErrorMessage } from "@/lib/api-client"
import { currencyOptions } from "@/lib/format"
import { cn } from "@/lib/utils"
import type {
  Company,
  Currency,
  EmploymentType,
  Experience,
  ExtraCondition,
  Job,
  PositionLevel,
  Schedule,
  WorkFormat,
} from "@/types/job"

interface VacancyDraft {
  title: string
  categoryId: string
  city: string
  officeAddress: string
  officeBuilding: string
  officeTransit: string
  officeLat?: number
  officeLon?: number
  salaryFrom: string
  salaryTo: string
  currency: Currency
  format: WorkFormat
  employment: EmploymentType
  schedule: Schedule
  experience: Experience
  level: PositionLevel
  extras: ExtraCondition[]
  summary: string
  descriptionText: string
  responsibilities: string[]
  requirements: string[]
  benefits: string[]
  skills: string[]
}

const emptyDraft: VacancyDraft = {
  title: "",
  categoryId: "it",
  city: "Алматы",
  officeAddress: "",
  officeBuilding: "",
  officeTransit: "",
  salaryFrom: "",
  salaryTo: "",
  currency: "KZT",
  format: "hybrid",
  employment: "full",
  schedule: "full-day",
  experience: "3-6",
  level: "middle",
  extras: ["relocation"],
  summary: "",
  descriptionText: "",
  responsibilities: ["", "", ""],
  requirements: ["", "", ""],
  benefits: ["", "", "", ""],
  skills: [],
}

const exampleDraft: VacancyDraft = {
  title: "Product Manager (B2C)",
  categoryId: "it",
  city: "Алматы",
  officeAddress: "пр. Аль-Фараби, 77/7",
  officeBuilding: "БЦ Esentai Tower, 14 этаж",
  officeTransit: "10 мин от ст. м. «Байконур», своя парковка",
  officeLat: 43.2183,
  officeLon: 76.9284,
  salaryFrom: "650000",
  salaryTo: "950000",
  currency: "KZT",
  format: "hybrid",
  employment: "full",
  schedule: "flexible",
  experience: "3-6",
  level: "senior",
  extras: ["relocation", "training"],
  summary:
    "Ищем продакт-менеджера для развития ключевых пользовательских сценариев и роста конверсии в нашем флагманском цифровом продукте.",
  descriptionText:
    "Вы возглавите кросс-функциональную продуктовую команду из 6 инженеров, дизайнера и аналитика. Мы работаем короткими спринтами, проверяем гипотезы на реальных данных и быстро выкатываем релизы.\n\nНам важна самостоятельность, системный подход к метрикам и умение договариваться со стейкхолдерами без лишней бюрократии.",
  responsibilities: [
    "Формирование продуктовой стратегии, roadmap и квартальных OKR.",
    "Проведение пользовательских интервью, анализ воронок и запуск A/B-экспериментов.",
    "Приоритизация бэклога и постановка понятных задач команде разработки и дизайна.",
    "Отслеживание ключевых метрик роста: Activation, Retention, LTV.",
  ],
  requirements: [
    "Опыт работы Product Manager в B2C/SaaS от 3 лет с подтверждённым ростом метрик.",
    "Уверенное понимание продуктовой аналитики, когортного анализа и unit-экономики.",
    "Опыт проведения качественных и количественных исследований.",
    "Сильные коммуникативные навыки и умение аргументировать решения цифрами.",
  ],
  benefits: [
    "Гибридный формат работы и гибкое начало рабочего дня.",
    "Расширенный ДМС со стоматологией с первого месяца работы.",
    "Годовой бюджет 500 000 ₸ на конференции, курсы и профессиональную литературу.",
    "Современная техника Apple или ThinkPad на выбор и пересмотр дохода каждые 6 месяцев.",
  ],
  skills: [
    "Product Management",
    "CustDev",
    "A/B-тестирование",
    "SQL",
    "Unit-экономика",
    "Roadmap",
    "Amplitude",
    "Jira",
  ],
}

const suggestedSkills = [
  "React",
  "TypeScript",
  "Tailwind CSS",
  "Python",
  "SQL",
  "Figma",
  "Product Management",
  "Git",
  "REST API",
  "Docker",
  "Node.js",
  "Английский B2",
]

function parsePositiveInt(raw: string): number | undefined {
  const digits = raw.replace(/\s+/g, "")
  if (!digits) return undefined
  const num = Number(digits)
  return Number.isFinite(num) && num > 0 ? Math.round(num) : undefined
}

function Eyebrow({ children }: { children: string }) {
  return <p className="text-xs tracking-wider text-muted-foreground uppercase">{children}</p>
}

export function VacancyBuilderPage() {
  const { id: editId } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { createJob, updateJob, findJobDetailBundle, fetchJobDetail, categories: apiCategories } =
    useJobsStore()
  const availableCategories = apiCategories.length > 0 ? apiCategories : fallbackCategories
  const { getEmployerCompanyRecord, approvedCompanies } = useCompaniesStore()
  const existingRecord = findJobDetailBundle(editId)
  const isEditing = Boolean(editId)

  const [draft, setDraft] = useState<VacancyDraft>(() => {
    if (!existingRecord) return emptyDraft
    const { job, details, office } = existingRecord
    return {
      title: job.title,
      categoryId: job.categoryId,
      city: job.city,
      officeAddress: office?.address ?? "",
      officeBuilding: office?.building ?? "",
      officeTransit: office?.transit ?? "",
      officeLat: office?.lat,
      officeLon: office?.lon,
      salaryFrom: job.salaryFrom ? String(job.salaryFrom) : "",
      salaryTo: job.salaryTo ? String(job.salaryTo) : "",
      currency: job.currency ?? "KZT",
      format: job.format,
      employment: job.employment,
      schedule: job.schedule,
      experience: job.experience,
      level: job.level,
      extras: job.extras,
      summary: details.summary,
      descriptionText: details.description.join("\n\n"),
      responsibilities: details.responsibilities.length ? details.responsibilities : [""],
      requirements: details.requirements.length ? details.requirements : [""],
      benefits: details.benefits.length ? details.benefits : [""],
      skills: job.skills,
    }
  })

  useEffect(() => {
    if (!editId || existingRecord) return
    void fetchJobDetail(editId).then((bundle) => {
      if (!bundle) return
      const { job, details, office } = bundle
      setDraft({
        title: job.title,
        categoryId: job.categoryId,
        city: job.city,
        officeAddress: office?.address ?? "",
        officeBuilding: office?.building ?? "",
        officeTransit: office?.transit ?? "",
        officeLat: office?.lat,
        officeLon: office?.lon,
        salaryFrom: job.salaryFrom ? String(job.salaryFrom) : "",
        salaryTo: job.salaryTo ? String(job.salaryTo) : "",
        currency: job.currency ?? "KZT",
        format: job.format,
        employment: job.employment,
        schedule: job.schedule,
        experience: job.experience,
        level: job.level,
        extras: job.extras,
        summary: details.summary,
        descriptionText: details.description.join("\n\n"),
        responsibilities: details.responsibilities.length ? details.responsibilities : [""],
        requirements: details.requirements.length ? details.requirements : [""],
        benefits: details.benefits.length ? details.benefits : [""],
        skills: job.skills,
      })
    })
  }, [editId, existingRecord, fetchJobDetail])
  const [skillInput, setSkillInput] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [geoStatus, setGeoStatus] = useState<"idle" | "loading" | "found" | "not-found">("idle")
  const [geoMatches, setGeoMatches] = useState<
    { displayName: string; lat: number; lon: number }[]
  >([])
  const skipNextAutoGeocodeRef = useRef(false)

  const employerRecord = getEmployerCompanyRecord(user)
  const matchedCompany =
    employerRecord?.company ??
    (user?.companyName
      ? approvedCompanies.find(
          (c) => c.name.toLowerCase() === user.companyName?.trim().toLowerCase()
        )
      : approvedCompanies[0])

  const companyId = matchedCompany?.id ?? "my"
  const companyName = matchedCompany?.name ?? user?.companyName ?? user?.fullName ?? "Ваша компания"

  const companyForCard: Company = matchedCompany ?? {
    id: "my",
    name: companyName,
    industry: user?.specialty || "Технологии",
    city: draft.city || "Алматы",
    openJobs: 1,
    rating: 4.8,
    description: `Профиль компании ${companyName}.`,
    hue: 215,
  }

  const patch = <K extends keyof VacancyDraft>(key: K, value: VacancyDraft[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }))
    if (error) setError(null)
  }

  const toggleExtra = (extra: ExtraCondition) => {
    setDraft((prev) => ({
      ...prev,
      extras: prev.extras.includes(extra)
        ? prev.extras.filter((e) => e !== extra)
        : [...prev.extras, extra],
    }))
  }

  const addSkill = (raw: string) => {
    const clean = raw.trim()
    if (!clean || draft.skills.includes(clean)) return
    patch("skills", [...draft.skills, clean])
    setSkillInput("")
  }

  const updateListItem = (
    key: "responsibilities" | "requirements" | "benefits",
    idx: number,
    value: string
  ) => {
    setDraft((prev) => ({
      ...prev,
      [key]: prev[key].map((item, i) => (i === idx ? value : item)),
    }))
  }

  const addListItem = (key: "responsibilities" | "requirements" | "benefits") => {
    setDraft((prev) => ({ ...prev, [key]: [...prev[key], ""] }))
  }

  const removeListItem = (key: "responsibilities" | "requirements" | "benefits", idx: number) => {
    setDraft((prev) => {
      const next = prev[key].filter((_, i) => i !== idx)
      return { ...prev, [key]: next.length > 0 ? next : [""] }
    })
  }

  const geocodeAddress = useCallback(
    async (city: string, address: string, signal?: AbortSignal) => {
      const q = [city.trim(), address.trim()].filter(Boolean).join(", ")
      if (q.length < 3) return
      setGeoStatus("loading")
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&limit=4&accept-language=ru&q=${encodeURIComponent(q)}`,
          { signal }
        )
        if (!res.ok) throw new Error("Geocode failed")
        const data = (await res.json()) as {
          display_name: string
          lat: string
          lon: string
        }[]
        if (signal?.aborted) return
        if (data.length > 0) {
          const parsed = data.map((item) => ({
            displayName: item.display_name,
            lat: Number(item.lat),
            lon: Number(item.lon),
          }))
          setGeoMatches(parsed)
          setDraft((prev) => ({
            ...prev,
            officeLat: parsed[0].lat,
            officeLon: parsed[0].lon,
          }))
          setGeoStatus("found")
        } else {
          setGeoMatches([])
          setGeoStatus("not-found")
        }
      } catch (err) {
        if ((err as Error).name === "AbortError") return
        setGeoStatus("not-found")
      }
    },
    []
  )

  useEffect(() => {
    const addr = draft.officeAddress.trim()
    if (addr.length < 3) {
      return
    }
    if (skipNextAutoGeocodeRef.current) {
      skipNextAutoGeocodeRef.current = false
      return
    }
    const controller = new AbortController()
    const timer = window.setTimeout(() => {
      void geocodeAddress(draft.city, addr, controller.signal)
    }, 700)
    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [draft.city, draft.officeAddress, geocodeAddress])

  const handlePickCoordinates = async (lat: number, lon: number) => {
    setDraft((prev) => ({ ...prev, officeLat: lat, officeLon: lon }))
    setGeoMatches([])
    setGeoStatus("found")
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&accept-language=ru`
      )
      if (!res.ok) return
      const data = (await res.json()) as {
        address?: {
          road?: string
          house_number?: string
          pedestrian?: string
          suburb?: string
        }
      }
      const road = data.address?.road ?? data.address?.pedestrian ?? data.address?.suburb
      const house = data.address?.house_number
      const formatted = [road, house].filter(Boolean).join(", ")
      if (formatted) {
        skipNextAutoGeocodeRef.current = true
        setDraft((prev) => ({ ...prev, officeAddress: formatted }))
      }
    } catch {
      // keep picked coordinates even if reverse geocode fails
    }
  }

  const baseOffice = getOfficeLocation(companyId, draft.city.trim() || "Алматы")
  const liveOffice: OfficeLocation = {
    ...baseOffice,
    city: draft.city.trim() || baseOffice.city,
    address: draft.officeAddress.trim() || baseOffice.address,
    building: draft.officeBuilding.trim() || baseOffice.building,
    transit: draft.officeTransit.trim() || baseOffice.transit,
    lat: draft.officeLat ?? baseOffice.lat,
    lon: draft.officeLon ?? baseOffice.lon,
  }

  const liveJob: Job = {
    id: "draft",
    title: draft.title.trim() || "Новая вакансия",
    companyId,
    companyName,
    salaryFrom: parsePositiveInt(draft.salaryFrom),
    salaryTo: parsePositiveInt(draft.salaryTo),
    currency: draft.currency,
    city: draft.city.trim() || "Алматы",
    format: draft.format,
    employment: draft.employment,
    schedule: draft.schedule,
    experience: draft.experience,
    level: draft.level,
    categoryId: draft.categoryId,
    postedDaysAgo: 0,
    extras: draft.extras,
    relevance: 100,
    skills: draft.skills,
  }

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault()

    const title = draft.title.trim()
    if (!title) {
      setError("Укажите название вакансии в шапке страницы.")
      window.scrollTo({ top: 0, behavior: "smooth" })
      return
    }

    const paragraphs = draft.descriptionText
      .split(/\n+/)
      .map((p) => p.trim())
      .filter(Boolean)
    const responsibilities = draft.responsibilities.map((r) => r.trim()).filter(Boolean)
    const requirements = draft.requirements.map((r) => r.trim()).filter(Boolean)
    const benefits = draft.benefits.map((b) => b.trim()).filter(Boolean)

    const payload = {
      job: {
        title,
        companyId,
        companyName,
        salaryFrom: parsePositiveInt(draft.salaryFrom),
        salaryTo: parsePositiveInt(draft.salaryTo),
        currency: draft.currency,
        city: draft.city.trim() || "Алматы",
        format: draft.format,
        employment: draft.employment,
        schedule: draft.schedule,
        experience: draft.experience,
        level: draft.level,
        categoryId: draft.categoryId,
        extras: draft.extras,
        skills: draft.skills.length > 0 ? draft.skills : ["Коммуникация", "Командная работа"],
      },
      details: {
        summary: draft.summary.trim() || `Открыта позиция «${title}» в компании ${companyName}.`,
        description:
          paragraphs.length > 0
            ? paragraphs
            : [`Присоединяйтесь к команде ${companyName} для работы над ключевыми задачами направления.`],
        responsibilities:
          responsibilities.length > 0
            ? responsibilities
            : ["Выполнение профильных задач в рамках выбранного направления."],
        requirements:
          requirements.length > 0
            ? requirements
            : ["Релевантный опыт и готовность работать в команде."],
        benefits:
          benefits.length > 0
            ? benefits
            : ["Конкурентные условия и прозрачные процессы в команде."],
      },
      office:
        draft.officeAddress.trim() ||
        draft.officeBuilding.trim() ||
        draft.officeTransit.trim() ||
        draft.officeLat != null
          ? {
              address: draft.officeAddress.trim() || undefined,
              building: draft.officeBuilding.trim() || undefined,
              transit: draft.officeTransit.trim() || undefined,
              lat: draft.officeLat,
              lon: draft.officeLon,
            }
          : undefined,
    }

    try {
      const result =
        isEditing && editId
          ? await updateJob(editId, payload)
          : await createJob(payload)

      navigate(`/jobs/${result.id}`)
    } catch (err) {
      setError(getErrorMessage(err, "Не удалось сохранить вакансию."))
      window.scrollTo({ top: 0, behavior: "smooth" })
    }
  }

  const isEditingOwnRecord = Boolean(
    existingRecord &&
      (existingRecord.job.companyId === employerRecord?.company.id ||
        existingRecord.job.companyName.trim().toLowerCase() ===
          (employerRecord?.company.name ?? user?.companyName ?? "").trim().toLowerCase())
  )

  if (isEditing && existingRecord && !isEditingOwnRecord) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="surface flex flex-col items-center p-8 text-center sm:p-10">
          <span className="grid size-14 place-items-center rounded-2xl bg-rose-50 text-rose-600">
            <ShieldCheck className="size-7" />
          </span>
          <h1 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
            Нет доступа к редактированию
          </h1>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
            Редактировать можно только вакансии своей компании.
          </p>
          <Link
            to="/employer"
            className={cn(buttonVariants({ variant: "brand", size: "lg" }), "mt-7 rounded-xl")}
          >
            <ArrowLeft className="size-4" />
            В кабинет компании
          </Link>
        </div>
      </div>
    )
  }

  const canPublishForCompany =
    isEditing || employerRecord?.moderationStatus === "approved"

  if (!canPublishForCompany) {
    const modMeta = employerRecord
      ? companyModerationMeta[employerRecord.moderationStatus]
      : null
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="surface flex flex-col items-center p-8 text-center sm:p-10">
          <span className="grid size-14 place-items-center rounded-2xl bg-brand-soft text-brand-strong">
            {employerRecord ? <ShieldCheck className="size-7" /> : <Building2 className="size-7" />}
          </span>

          {modMeta && (
            <Badge className={cn("mt-4 rounded-lg border", modMeta.badgeClass)}>
              {modMeta.label}
            </Badge>
          )}

          <h1 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
            {employerRecord
              ? "Публикация откроется после модерации"
              : "Сначала создайте профиль компании"}
          </h1>

          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
            {employerRecord?.moderationStatus === "pending"
              ? "Ваш профиль компании уже отправлен на проверку администратору. Как только компания будет подтверждена, вы сможете публиковать вакансии в каталоге."
              : employerRecord?.moderationStatus === "rejected"
                ? employerRecord.moderationComment ||
                  "Профиль компании возвращён на доработку. Исправьте замечания модератора и отправьте заявку повторно."
                : "Чтобы соискатели видели проверенного работодателя, заполните профиль компании и отправьте его на модерацию."}
          </p>

          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              to="/employer/company/builder"
              className={cn(buttonVariants({ variant: "brand", size: "lg" }), "rounded-xl")}
            >
              {employerRecord ? "Открыть редактор профиля" : "Создать профиль компании"}
            </Link>
            <Link
              to="/employer"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "rounded-xl border-slate-200 bg-white"
              )}
            >
              <ArrowLeft className="size-4" />
              В кабинет компании
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 pb-20 sm:px-6 sm:pt-12">
      <form onSubmit={handlePublish}>
        {/* Breadcrumbs & top navigation — same as JobDetailPage */}
        <nav
          aria-label="Навигация"
          className="mb-5 flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground"
        >
          <div className="flex flex-wrap items-center gap-2">
            <Link to="/employer" className="transition-colors hover:text-foreground">
              Кабинет компании
            </Link>
            <span aria-hidden>/</span>
            <span className="text-foreground">
              {isEditing ? "Редактирование вакансии" : "Создание вакансии"}
            </span>
          </div>

          <Link
            to="/employer"
            className="inline-flex items-center gap-1.5 rounded-md text-brand-strong transition-colors outline-none hover:underline focus-visible:ring-3 focus-visible:ring-brand/30"
          >
            <ArrowLeft className="size-4" />
            В кабинет компании
          </Link>
        </nav>

        {error && (
          <div
            role="alert"
            className="mb-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          >
            {error}
          </div>
        )}

        {/* 1. Full-width main job header — exact layout of JobDetailHeader */}
        <header className="surface p-6 sm:p-8">
          {/* Inline Title */}
          <div>
            <input
              type="text"
              required
              aria-label="Название вакансии"
              value={draft.title}
              onChange={(e) => patch("title", e.target.value)}
              placeholder="Название вакансии, например: Frontend-разработчик (React)"
              className="w-full rounded-xl border border-transparent bg-slate-50/70 px-3 py-2 text-2xl leading-[1.15] font-bold tracking-[-0.025em] text-slate-950 transition-colors outline-none placeholder:font-normal placeholder:text-slate-400 hover:border-slate-200 focus:border-brand focus:bg-white focus:ring-3 focus:ring-brand/20 sm:text-3xl lg:text-[2.35rem]"
            />
          </div>

          {/* Inline Salary */}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <input
              type="text"
              inputMode="numeric"
              aria-label="Зарплата от"
              value={draft.salaryFrom}
              onChange={(e) => patch("salaryFrom", e.target.value.replace(/[^\d\s]/g, ""))}
              placeholder="350 000"
              className="w-36 rounded-xl border border-transparent bg-slate-50/70 px-3 py-1.5 text-xl tracking-[-0.02em] text-slate-900 tabular-nums transition-colors outline-none placeholder:text-slate-400 hover:border-slate-200 focus:border-brand focus:bg-white focus:ring-3 focus:ring-brand/20 sm:w-44 sm:text-[1.6rem]"
            />
            <span className="text-xl text-slate-400">–</span>
            <input
              type="text"
              inputMode="numeric"
              aria-label="Зарплата до"
              value={draft.salaryTo}
              onChange={(e) => patch("salaryTo", e.target.value.replace(/[^\d\s]/g, ""))}
              placeholder="520 000"
              className="w-36 rounded-xl border border-transparent bg-slate-50/70 px-3 py-1.5 text-xl tracking-[-0.02em] text-slate-900 tabular-nums transition-colors outline-none placeholder:text-slate-400 hover:border-slate-200 focus:border-brand focus:bg-white focus:ring-3 focus:ring-brand/20 sm:w-44 sm:text-[1.6rem]"
            />
            <select
              aria-label="Валюта зарплаты"
              value={draft.currency}
              onChange={(e) => patch("currency", e.target.value as Currency)}
              className="h-10 cursor-pointer rounded-xl border border-slate-200 bg-white px-3 text-base font-[550] text-slate-900 outline-none transition-colors hover:border-slate-300 focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-brand/20"
            >
              {currencyOptions.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
            <span className="text-sm text-slate-400">
              {draft.salaryFrom || draft.salaryTo ? "в месяц" : "или оставьте пустым — «По договорённости»"}
            </span>
          </div>

          {/* Company chip & category */}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-white py-1.5 pr-3 pl-2 text-sm">
              <CompanyLogo company={matchedCompany} className="size-7 rounded-lg" />
              <span className="font-[550] text-slate-900">{companyName}</span>
              <span aria-hidden className="text-slate-300">
                ·
              </span>
              <span className="inline-flex items-center gap-1 text-xs text-slate-600 tabular-nums">
                <Star className="size-3.5 fill-amber-400 text-amber-400" />
                {companyForCard.rating}
              </span>
            </span>

            <label className="inline-flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white py-1.5 pr-2.5 pl-3 text-sm">
              <span className="text-xs text-slate-400">Категория:</span>
              <select
                aria-label="Категория вакансии"
                value={
                  availableCategories.some((c) => c.id === draft.categoryId)
                    ? draft.categoryId
                    : (availableCategories[0]?.id ?? draft.categoryId)
                }
                onChange={(e) => patch("categoryId", e.target.value)}
                className="cursor-pointer bg-transparent text-sm font-[550] text-slate-800 outline-none"
              >
                {availableCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* 3x2 parameters grid with horizontal lines only (top, middle, bottom) */}
          <dl className="mt-6 grid grid-cols-2 border-t border-slate-200/70 sm:grid-cols-3">
            <div className="border-b border-slate-200/70 py-4 pr-4 sm:pr-6">
              <dt className="flex items-center gap-1.5 text-[11px] tracking-wider text-slate-400 uppercase">
                <MapPin className="size-3.5 shrink-0 text-brand/80" />
                <span>Город</span>
              </dt>
              <dd className="mt-1">
                <input
                  list="vacancy-cities"
                  value={draft.city}
                  onChange={(e) => patch("city", e.target.value)}
                  placeholder="Алматы"
                  className="w-full rounded-lg border border-transparent bg-transparent py-0.5 text-[15px] font-[550] text-slate-900 transition-colors outline-none hover:border-slate-200 focus:border-brand focus:bg-white focus:px-2"
                />
                <datalist id="vacancy-cities">
                  {locationOptions.map((loc) => (
                    <option key={loc.value} value={loc.value} />
                  ))}
                </datalist>
              </dd>
            </div>

            <div className="border-b border-slate-200/70 py-4 pr-4 sm:pr-6">
              <dt className="flex items-center gap-1.5 text-[11px] tracking-wider text-slate-400 uppercase">
                <Briefcase className="size-3.5 shrink-0 text-brand/80" />
                <span>Формат</span>
              </dt>
              <dd className="mt-1">
                <select
                  aria-label="Формат работы"
                  value={draft.format}
                  onChange={(e) => patch("format", e.target.value as WorkFormat)}
                  className="w-full cursor-pointer rounded-lg border border-transparent bg-transparent py-0.5 text-[15px] font-[550] text-slate-900 transition-colors outline-none hover:border-slate-200 focus:border-brand focus:bg-white"
                >
                  {formatOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </dd>
            </div>

            <div className="border-b border-slate-200/70 py-4 pr-4 sm:pr-6">
              <dt className="flex items-center gap-1.5 text-[11px] tracking-wider text-slate-400 uppercase">
                <Clock className="size-3.5 shrink-0 text-brand/80" />
                <span>Занятость</span>
              </dt>
              <dd className="mt-1">
                <select
                  aria-label="Тип занятости"
                  value={draft.employment}
                  onChange={(e) => patch("employment", e.target.value as EmploymentType)}
                  className="w-full cursor-pointer rounded-lg border border-transparent bg-transparent py-0.5 text-[15px] font-[550] text-slate-900 transition-colors outline-none hover:border-slate-200 focus:border-brand focus:bg-white"
                >
                  {employmentOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </dd>
            </div>

            <div className="border-b border-slate-200/70 py-4 pr-4 sm:pr-6">
              <dt className="flex items-center gap-1.5 text-[11px] tracking-wider text-slate-400 uppercase">
                <CalendarClock className="size-3.5 shrink-0 text-brand/80" />
                <span>График</span>
              </dt>
              <dd className="mt-1">
                <select
                  aria-label="График работы"
                  value={draft.schedule}
                  onChange={(e) => patch("schedule", e.target.value as Schedule)}
                  className="w-full cursor-pointer rounded-lg border border-transparent bg-transparent py-0.5 text-[15px] font-[550] text-slate-900 transition-colors outline-none hover:border-slate-200 focus:border-brand focus:bg-white"
                >
                  {scheduleOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </dd>
            </div>

            <div className="border-b border-slate-200/70 py-4 pr-4 sm:pr-6">
              <dt className="flex items-center gap-1.5 text-[11px] tracking-wider text-slate-400 uppercase">
                <Sparkles className="size-3.5 shrink-0 text-brand/80" />
                <span>Опыт</span>
              </dt>
              <dd className="mt-1">
                <select
                  aria-label="Требуемый опыт"
                  value={draft.experience}
                  onChange={(e) => patch("experience", e.target.value as Experience)}
                  className="w-full cursor-pointer rounded-lg border border-transparent bg-transparent py-0.5 text-[15px] font-[550] text-slate-900 transition-colors outline-none hover:border-slate-200 focus:border-brand focus:bg-white"
                >
                  {experienceOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </dd>
            </div>

            <div className="border-b border-slate-200/70 py-4 pr-4 sm:pr-6">
              <dt className="flex items-center gap-1.5 text-[11px] tracking-wider text-slate-400 uppercase">
                <Layers className="size-3.5 shrink-0 text-brand/80" />
                <span>Уровень</span>
              </dt>
              <dd className="mt-1">
                <select
                  aria-label="Уровень позиции"
                  value={draft.level}
                  onChange={(e) => patch("level", e.target.value as PositionLevel)}
                  className="w-full cursor-pointer rounded-lg border border-transparent bg-transparent py-0.5 text-[15px] font-[550] text-slate-900 transition-colors outline-none hover:border-slate-200 focus:border-brand focus:bg-white"
                >
                  {levelOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </dd>
            </div>
          </dl>

          {/* Optional search filter conditions (without cluttering public header) */}
          <div className="mt-5 border-b border-slate-200/70 pb-5">
            <p className="text-[11px] tracking-wider text-slate-400 uppercase">
              Дополнительные условия для фильтров поиска
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {extraOptions.map((opt) => {
                const active = draft.extras.includes(opt.value)
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleExtra(opt.value)}
                    className={cn(
                      "adaptive-pad-xs rounded-lg border text-xs transition-colors",
                      active
                        ? "border-brand bg-brand-soft text-brand-strong"
                        : "border-slate-200 bg-white text-slate-600 hover:border-sky-300 hover:text-slate-900"
                    )}
                  >
                    {active ? `✓ ${opt.label}` : `+ ${opt.label}`}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Bottom action bar inside header */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-2.5 max-sm:w-full">
              <Button
                type="submit"
                variant="brand"
                size="lg"
                className="rounded-xl text-sm max-sm:flex-1"
              >
                <Send className="size-4" />
                {isEditing ? "Сохранить изменения" : "Опубликовать вакансию"}
              </Button>

              <Button
                type="button"
                variant="outline"
                size="lg"
                className="rounded-xl border-slate-200 bg-white text-sm"
                onClick={() => {
                  setDraft(exampleDraft)
                  setError(null)
                }}
              >
                <Sparkles className="size-4 text-brand" />
                Заполнить пример
              </Button>

              <Button
                type="button"
                variant="ghost"
                size="lg"
                className="rounded-xl text-sm text-muted-foreground"
                onClick={() => {
                  setDraft(emptyDraft)
                  setError(null)
                }}
              >
                <RotateCcw className="size-4" />
                Очистить
              </Button>
            </div>

            <p className="hidden text-xs text-slate-400 md:block">
              Заполняйте поля прямо в макете будущей вакансии
            </p>
          </div>
        </header>

        {/* 2. Side-by-side: "О вакансии" (left) + "О компании" (right) — exact match */}
        <div className="mt-6 grid items-stretch gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8">
          <section className="surface flex h-full flex-col p-6 sm:p-8">
            <Eyebrow>О вакансии</Eyebrow>
            <h2 className="mt-1.5 text-xl font-[550] tracking-tight">Описание</h2>

            <textarea
              rows={3}
              maxLength={350}
              aria-label="Краткое описание вакансии"
              value={draft.summary}
              onChange={(e) => patch("summary", e.target.value)}
              placeholder="Короткий лид (1–2 предложения): кого вы ищете и над каким продуктом предстоит работать…"
              className="mt-4 w-full resize-none rounded-xl border border-transparent bg-slate-50/70 p-3 text-base leading-relaxed text-foreground transition-colors outline-none placeholder:text-slate-400 hover:border-slate-200 focus:border-brand focus:bg-white focus:ring-3 focus:ring-brand/20"
            />

            <textarea
              rows={5}
              maxLength={2000}
              aria-label="Подробное описание вакансии"
              value={draft.descriptionText}
              onChange={(e) => patch("descriptionText", e.target.value)}
              placeholder="Подробное описание команды, проекта, процессов и задач. Разделяйте абзацы переносом строки…"
              className="mt-3 w-full flex-1 resize-none rounded-xl border border-transparent bg-slate-50/70 p-3 text-sm leading-relaxed text-muted-foreground transition-colors outline-none placeholder:text-slate-400 hover:border-slate-200 focus:border-brand focus:bg-white focus:text-foreground focus:ring-3 focus:ring-brand/20 sm:text-base"
            />
          </section>

          <EmployerCard company={companyForCard} />
        </div>

        {/* 3. Full-width duties, requirements, benefits & skills — exact match of JobDetailSections */}
        <div className="surface mt-6 space-y-8 p-6 sm:p-8">
          {/* Обязанности */}
          <section>
            <Eyebrow>Задачи</Eyebrow>
            <h2 className="mt-1.5 text-xl font-[550] tracking-tight">Обязанности</h2>
            <ul className="mt-5 divide-y divide-slate-100 text-sm leading-relaxed text-foreground/90 sm:text-base">
              {draft.responsibilities.map((item, i) => (
                <li key={i} className="flex items-center gap-4 py-2.5 first:pt-0 last:pb-0">
                  <span className="w-5 shrink-0 text-xs text-brand-strong tabular-nums">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <input
                    type="text"
                    value={item}
                    onChange={(e) => updateListItem("responsibilities", i, e.target.value)}
                    placeholder="Опишите обязанность…"
                    className="w-full rounded-lg border border-transparent bg-slate-50/60 px-3 py-1.5 text-sm text-foreground transition-colors outline-none placeholder:text-slate-400 hover:border-slate-200 focus:border-brand focus:bg-white sm:text-base"
                  />
                  <button
                    type="button"
                    aria-label="Удалить обязанность"
                    onClick={() => removeListItem("responsibilities", i)}
                    className="grid size-8 shrink-0 place-items-center rounded-lg text-slate-400 transition-colors hover:bg-rose-50 hover:text-destructive"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </li>
              ))}
            </ul>
            <div className="mt-4 pl-9">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-xl border-slate-200 bg-white text-xs"
                onClick={() => addListItem("responsibilities")}
              >
                <Plus className="size-3.5" />
                Добавить обязанность
              </Button>
            </div>
          </section>

          {/* Требования */}
          <section className="border-t border-slate-100 pt-8">
            <Eyebrow>Кого ищем</Eyebrow>
            <h2 className="mt-1.5 text-xl font-[550] tracking-tight">Требования</h2>
            <ul className="mt-5 divide-y divide-slate-100 text-sm leading-relaxed text-foreground/90 sm:text-base">
              {draft.requirements.map((item, i) => (
                <li key={i} className="flex items-center gap-4 py-2.5 first:pt-0 last:pb-0">
                  <span className="w-5 shrink-0 text-xs text-brand-strong tabular-nums">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <input
                    type="text"
                    value={item}
                    onChange={(e) => updateListItem("requirements", i, e.target.value)}
                    placeholder="Опишите требование к кандидату…"
                    className="w-full rounded-lg border border-transparent bg-slate-50/60 px-3 py-1.5 text-sm text-foreground transition-colors outline-none placeholder:text-slate-400 hover:border-slate-200 focus:border-brand focus:bg-white sm:text-base"
                  />
                  <button
                    type="button"
                    aria-label="Удалить требование"
                    onClick={() => removeListItem("requirements", i)}
                    className="grid size-8 shrink-0 place-items-center rounded-lg text-slate-400 transition-colors hover:bg-rose-50 hover:text-destructive"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </li>
              ))}
            </ul>
            <div className="mt-4 pl-9">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-xl border-slate-200 bg-white text-xs"
                onClick={() => addListItem("requirements")}
              >
                <Plus className="size-3.5" />
                Добавить требование
              </Button>
            </div>
          </section>

          {/* Условия и преимущества — 2-column numbered grid */}
          <section className="border-t border-slate-100 pt-8">
            <Eyebrow>Что предлагаем</Eyebrow>
            <h2 className="mt-1.5 text-xl font-[550] tracking-tight">Условия и преимущества</h2>
            <ol className="mt-5 grid gap-x-8 gap-y-3 text-sm leading-relaxed text-foreground/90 sm:grid-cols-2 sm:text-base">
              {draft.benefits.map((item, i) => (
                <li key={i} className="flex items-center gap-3">
                  <span className="w-5 shrink-0 text-xs text-brand-strong tabular-nums">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <input
                    type="text"
                    value={item}
                    onChange={(e) => updateListItem("benefits", i, e.target.value)}
                    placeholder="Условие или преимущество…"
                    className="w-full rounded-lg border border-transparent bg-slate-50/60 px-3 py-1.5 text-sm text-foreground transition-colors outline-none placeholder:text-slate-400 hover:border-slate-200 focus:border-brand focus:bg-white sm:text-base"
                  />
                  <button
                    type="button"
                    aria-label="Удалить условие"
                    onClick={() => removeListItem("benefits", i)}
                    className="grid size-8 shrink-0 place-items-center rounded-lg text-slate-400 transition-colors hover:bg-rose-50 hover:text-destructive"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </li>
              ))}
            </ol>
            <div className="mt-4 pl-8">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-xl border-slate-200 bg-white text-xs"
                onClick={() => addListItem("benefits")}
              >
                <Plus className="size-3.5" />
                Добавить условие
              </Button>
            </div>
          </section>

          {/* Ключевые навыки */}
          <section className="border-t border-slate-100 pt-8">
            <Eyebrow>Стек</Eyebrow>
            <h2 className="mt-1.5 text-xl font-[550] tracking-tight">Ключевые навыки</h2>

            {draft.skills.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {draft.skills.map((skill) => (
                  <Badge
                    key={skill}
                    variant="brand"
                    className="inline-flex items-center gap-1.5 rounded-lg text-sm"
                  >
                    <span>{skill}</span>
                    <button
                      type="button"
                      aria-label={`Удалить ${skill}`}
                      onClick={() =>
                        patch(
                          "skills",
                          draft.skills.filter((s) => s !== skill)
                        )
                      }
                      className="rounded-full p-0.5 transition-colors hover:bg-sky-200/70"
                    >
                      <X className="size-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}

            <div className="mt-4 flex max-w-md gap-2">
              <Input
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault()
                    addSkill(skillInput)
                  }
                }}
                placeholder="Добавить навык и нажать Enter…"
                className="h-9 rounded-xl bg-white text-sm"
              />
              <Button
                type="button"
                variant="outline"
                size="default"
                className="shrink-0 rounded-xl border-slate-200 bg-white text-xs"
                onClick={() => addSkill(skillInput)}
              >
                <Plus className="size-3.5" />
                Добавить
              </Button>
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {suggestedSkills
                .filter((s) => !draft.skills.includes(s))
                .map((skill) => (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => addSkill(skill)}
                    className="adaptive-pad-xs rounded-lg border border-slate-200/90 bg-white text-xs text-muted-foreground transition-colors hover:border-brand hover:text-brand-strong"
                  >
                    + {skill}
                  </button>
                ))}
            </div>
          </section>
        </div>

        {/* 4. Office location on interactive map — exact JobLocationMap with inline address fields */}
        <JobLocationMap
          job={liveJob}
          officeOverride={liveOffice}
          onPickCoordinates={(lat, lon) => void handlePickCoordinates(lat, lon)}
          editorSlot={
            <div className="space-y-2.5">
              <div className="grid gap-3 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)]">
                <div className="flex gap-2">
                  <Input
                    value={draft.officeAddress}
                    onChange={(e) => {
                      patch("officeAddress", e.target.value)
                      if (!e.target.value.trim()) {
                        setGeoStatus("idle")
                        setGeoMatches([])
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault()
                        void geocodeAddress(draft.city, draft.officeAddress)
                      }
                    }}
                    placeholder={`Адрес (${baseOffice.address})`}
                    className="h-9 rounded-xl bg-slate-50/70 text-xs sm:text-sm"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-9 shrink-0 rounded-xl border-slate-200 bg-white text-xs"
                    disabled={geoStatus === "loading" || draft.officeAddress.trim().length < 2}
                    onClick={() => void geocodeAddress(draft.city, draft.officeAddress)}
                  >
                    {geoStatus === "loading" ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Search className="size-3.5" />
                    )}
                    <span className="hidden sm:inline">Найти</span>
                  </Button>
                </div>
                <Input
                  value={draft.officeBuilding}
                  onChange={(e) => patch("officeBuilding", e.target.value)}
                  placeholder={`БЦ / этаж (${baseOffice.building})`}
                  className="h-9 rounded-xl bg-slate-50/70 text-xs sm:text-sm"
                />
                <Input
                  value={draft.officeTransit}
                  onChange={(e) => patch("officeTransit", e.target.value)}
                  placeholder={`Ориентир (${baseOffice.transit})`}
                  className="h-9 rounded-xl bg-slate-50/70 text-xs sm:text-sm"
                />
              </div>

              {geoStatus === "found" && geoMatches.length > 1 && (
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  <span className="text-muted-foreground">Уточнить адрес:</span>
                  {geoMatches.slice(0, 3).map((m) => (
                    <button
                      key={`${m.lat}-${m.lon}`}
                      type="button"
                      onClick={() => {
                        setDraft((prev) => ({ ...prev, officeLat: m.lat, officeLon: m.lon }))
                        setGeoMatches([])
                      }}
                      className="max-w-[260px] truncate rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-left text-slate-700 transition-colors hover:border-brand hover:text-brand-strong"
                      title={m.displayName}
                    >
                      {m.displayName}
                    </button>
                  ))}
                </div>
              )}

              {geoStatus === "not-found" && (
                <p className="text-xs text-muted-foreground">
                  Точный адрес не найден автоматически — вы можете кликнуть прямо по карте, чтобы
                  поставить точку вручную.
                </p>
              )}
            </div>
          }
        />

        {/* Bottom publish bar */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-muted-foreground">
            После публикации вакансия сразу появится в поиске, в профиле компании и в кабинете{" "}
            <span className="text-foreground">{companyName}</span>.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/employer"
              className="adaptive-pad-sm rounded-xl text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Отмена
            </Link>
            <Button type="submit" variant="brand" size="lg" className="rounded-xl">
              <Send className="size-4" />
              Опубликовать вакансию
            </Button>
          </div>
        </div>
      </form>
    </div>
  )
}
