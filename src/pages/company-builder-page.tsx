import { useRef, useState } from "react"
import {
  AlertCircle,
  ArrowLeft,
  Clock,
  Globe,
  ImagePlus,
  MapPin,
  Plus,
  Save,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from "lucide-react"
import { Link, useNavigate } from "react-router"

import { CompanyLogo } from "@/components/shared/company-logo"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { CompanyMilestone } from "@/data/mock/company-profiles"
import { useAuth } from "@/features/auth/lib/auth-store"
import {
  companyModerationMeta,
  coverPresets,
  useCompaniesStore,
  type CompanyBuilderInput,
  type CompanyRecord,
} from "@/features/companies/lib/companies-store"
import { locationOptions } from "@/features/jobs/lib/filter-options"
import { getErrorMessage } from "@/lib/api-client"
import { cn } from "@/lib/utils"

const suggestedStack = [
  "React",
  "TypeScript",
  "Go",
  "Python",
  "PostgreSQL",
  "Kubernetes",
  "Docker",
  "Kotlin",
  "Swift",
  "Node.js",
  "Figma",
  "ML / Data",
]

interface DraftState {
  name: string
  industry: string
  city: string
  hue: number
  logoUrl: string
  coverImage: string
  tagline: string
  founded: string
  employeesShort: string
  website: string
  aboutText: string
  stack: string[]
  history: CompanyMilestone[]
  benefits: string[]
  values: string[]
  bin: string
  contactName: string
  contactEmail: string
}

const exampleCompanyDraft: Omit<DraftState, "contactName" | "contactEmail"> = {
  name: "Steppe AI Labs",
  industry: "Искусственный интеллект и SaaS",
  city: "Алматы",
  hue: 215,
  logoUrl: "",
  coverImage: coverPresets[1].url,
  tagline: "Разрабатываем прикладные AI-сервисы и аналитические продукты для бизнеса",
  founded: "2021",
  employeesShort: "65+",
  website: "steppeai.kz",
  aboutText:
    "Steppe AI Labs — продуктовая технологическая компания из Алматы. Мы строим облачные B2B-инструменты автоматизации поддержки, документооборота и речевой аналитики.\n\nВнутри компании небольшие автономные команды: инженеры, ML-исследователи и дизайнеры вместе ведут продукт от идеи до продакшена.",
  stack: ["Python", "TypeScript", "React", "Go", "PostgreSQL", "Kubernetes", "Docker"],
  history: [
    {
      year: "2021",
      title: "Основание лаборатории",
      text: "Запустили первый голосовой ассистент для локальных банков и телеком-операторов.",
    },
    {
      year: "2024",
      title: "Выход на рынок SaaS",
      text: "Открыли self-service платформу аналитики диалогов, превысили 150 корпоративных клиентов.",
    },
    {
      year: "2026",
      title: "Расширение R&D команды",
      text: "Выросли до 65+ специалистов в Алматы и Астане, развиваем 3 собственных продукта.",
    },
  ],
  benefits: [
    "Гибридный формат в офисе в Алматы или полная удалёнка",
    "Расширенный ДМС со стоматологией с первого месяца",
    "Годовой бюджет 450 000 ₸ на курсы, книги и профильные конференции",
    "Техника Apple MacBook Pro для каждого сотрудника",
  ],
  values: [
    "Инженерная культура и открытые продуктовые метрики",
    "Минимум бюрократии и уважение к фокусу команды",
    "Решения на основе данных и обратной связи пользователей",
  ],
  bin: "210840031729",
}

function recordToDraft(existing: CompanyRecord): DraftState {
  return {
    name: existing.company.name,
    industry: existing.company.industry,
    city: existing.company.city,
    hue: existing.company.hue,
    logoUrl: existing.company.logo ?? "",
    coverImage: existing.profile.coverImage || coverPresets[0].url,
    tagline: existing.profile.tagline,
    founded: String(existing.profile.founded),
    employeesShort: existing.profile.employeesShort,
    website: existing.profile.website,
    aboutText: existing.profile.about.join("\n\n"),
    stack: existing.profile.stack,
    history:
      existing.profile.history.length > 0
        ? existing.profile.history
        : [{ year: "2023", title: "", text: "" }],
    benefits: existing.profile.benefits.length > 0 ? existing.profile.benefits : ["", "", ""],
    values: existing.profile.values.length > 0 ? existing.profile.values : ["", "", ""],
    bin: existing.verification.bin,
    contactName: existing.verification.contactName,
    contactEmail: existing.verification.contactEmail,
  }
}

function loadLocalDraft(key: string): DraftState | null {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<DraftState>
    if (!parsed || typeof parsed !== "object") return null
    return {
      name: parsed.name ?? "",
      industry: parsed.industry ?? "Разработка ПО",
      city: parsed.city ?? "Алматы",
      hue: typeof parsed.hue === "number" ? parsed.hue : 215,
      logoUrl: parsed.logoUrl ?? "",
      coverImage: parsed.coverImage || coverPresets[0].url,
      tagline: parsed.tagline ?? "",
      founded: parsed.founded ?? "2023",
      employeesShort: parsed.employeesShort ?? "25+",
      website: parsed.website ?? "",
      aboutText: parsed.aboutText ?? "",
      stack: Array.isArray(parsed.stack) ? parsed.stack : ["React", "TypeScript"],
      history:
        Array.isArray(parsed.history) && parsed.history.length > 0
          ? parsed.history
          : [{ year: "2023", title: "", text: "" }],
      benefits:
        Array.isArray(parsed.benefits) && parsed.benefits.length > 0
          ? parsed.benefits
          : ["", "", ""],
      values:
        Array.isArray(parsed.values) && parsed.values.length > 0
          ? parsed.values
          : ["", "", ""],
      bin: parsed.bin ?? "",
      contactName: parsed.contactName ?? "",
      contactEmail: parsed.contactEmail ?? "",
    }
  } catch {
    return null
  }
}

function saveLocalDraft(key: string, next: DraftState) {
  try {
    window.localStorage.setItem(key, JSON.stringify(next))
  } catch {
    try {
      const fallback: DraftState = {
        ...next,
        logoUrl: next.logoUrl.startsWith("data:") ? "" : next.logoUrl,
        coverImage: next.coverImage.startsWith("data:") ? coverPresets[0].url : next.coverImage,
      }
      window.localStorage.setItem(key, JSON.stringify(fallback))
    } catch {
      // Ignore storage quota errors
    }
  }
}

function clearLocalDraft(key: string) {
  try {
    window.localStorage.removeItem(key)
  } catch {
    // Ignore
  }
}

export function CompanyBuilderPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { getEmployerCompanyRecord, upsertEmployerCompany } = useCompaniesStore()
  const existing = getEmployerCompanyRecord(user)

  const logoInputRef = useRef<HTMLInputElement | null>(null)
  const coverInputRef = useRef<HTMLInputElement | null>(null)
  const storageKey = `upward.company-builder-draft.${user?.id ?? "guest"}`

  const [draftOverride, setDraftOverride] = useState<DraftState | null>(() =>
    loadLocalDraft(storageKey)
  )

  const draft: DraftState =
    draftOverride ??
    (existing
      ? recordToDraft(existing)
      : {
          name: user?.companyName ?? "",
          industry: user?.specialty ?? "Разработка ПО",
          city: "Алматы",
          hue: 215,
          logoUrl: "",
          coverImage: coverPresets[0].url,
          tagline: "",
          founded: "2023",
          employeesShort: "25+",
          website: "",
          aboutText: "",
          stack: ["React", "TypeScript"],
          history: [
            { year: "2023", title: "", text: "" },
            { year: "2026", title: "", text: "" },
          ],
          benefits: ["", "", ""],
          values: ["", "", ""],
          bin: "",
          contactName: user?.fullName ?? "",
          contactEmail: user?.email ?? "",
        })

  const [techInput, setTechInput] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [savedNotice, setSavedNotice] = useState<string | null>(null)

  const updateDraft = (updater: (prev: DraftState) => DraftState) => {
    const next = updater(draft)
    setDraftOverride(next)
    saveLocalDraft(storageKey, next)
  }

  const patch = <K extends keyof DraftState>(key: K, value: DraftState[K]) => {
    updateDraft((prev) => ({ ...prev, [key]: value }))
    if (error) setError(null)
    if (savedNotice) setSavedNotice(null)
  }

  const handleImageUpload = (file: File | undefined, targetKey: "logoUrl" | "coverImage") => {
    if (!file) return
    if (file.size > 2.5 * 1024 * 1024) {
      setError("Размер изображения не должен превышать 2.5 МБ.")
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === "string") {
        patch(targetKey, reader.result)
      }
    }
    reader.readAsDataURL(file)
  }

  const addTech = (raw: string) => {
    const clean = raw.trim()
    if (!clean || draft.stack.includes(clean)) return
    patch("stack", [...draft.stack, clean])
    setTechInput("")
  }

  const buildPayload = (): CompanyBuilderInput => {
    const about = draft.aboutText
      .split(/\n+/)
      .map((p) => p.trim())
      .filter(Boolean)
    const history = draft.history
      .map((h) => ({
        year: h.year.trim() || "2024",
        title: h.title.trim(),
        text: h.text.trim(),
      }))
      .filter((h) => h.title || h.text)
    const benefits = draft.benefits.map((b) => b.trim()).filter(Boolean)
    const values = draft.values.map((v) => v.trim()).filter(Boolean)

    return {
      name: draft.name,
      industry: draft.industry,
      city: draft.city,
      shortDescription: draft.tagline,
      hue: draft.hue,
      logoUrl: draft.logoUrl.trim() || "",
      coverImage: draft.coverImage.trim() || coverPresets[0].url,
      tagline: draft.tagline,
      founded: Number(draft.founded) || 2023,
      employeesShort: draft.employeesShort,
      website: draft.website,
      about,
      stack: draft.stack,
      history,
      benefits,
      values,
      bin: draft.bin,
      contactName: draft.contactName,
      contactEmail: draft.contactEmail,
    }
  }

  const handleSaveDraft = async () => {
    if (!user) return
    if (!draft.name.trim()) {
      setError("Укажите название компании в шапке профиля.")
      window.scrollTo({ top: 0, behavior: "smooth" })
      return
    }
    setError(null)
    try {
      await upsertEmployerCompany(user, buildPayload(), "draft")
      clearLocalDraft(storageKey)
      setDraftOverride(null)
      setSavedNotice("Черновик профиля сохранён.")
    } catch (err) {
      setError(getErrorMessage(err, "Не удалось сохранить черновик."))
      window.scrollTo({ top: 0, behavior: "smooth" })
    }
  }

  const handleSubmitModeration = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return

    if (!draft.name.trim()) {
      setError("Укажите название компании.")
      window.scrollTo({ top: 0, behavior: "smooth" })
      return
    }
    if (!draft.bin.trim() || draft.bin.replace(/\D/g, "").length < 8) {
      setError("Укажите корректный БИН / регистрационный номер компании для модерации.")
      window.scrollTo({ top: 0, behavior: "smooth" })
      return
    }
    if (!draft.website.trim()) {
      setError("Укажите официальный сайт или страницу компании.")
      window.scrollTo({ top: 0, behavior: "smooth" })
      return
    }

    setError(null)
    try {
      const saved = await upsertEmployerCompany(user, buildPayload(), "submit")
      clearLocalDraft(storageKey)
      setDraftOverride(null)
      navigate(`/companies/${saved.company.id}`)
    } catch (err) {
      setError(getErrorMessage(err, "Не удалось отправить профиль на модерацию."))
      window.scrollTo({ top: 0, behavior: "smooth" })
    }
  }

  const previewCompany = {
    id: existing?.company.id ?? "draft",
    name: draft.name.trim() || "Название компании",
    industry: draft.industry.trim() || "Разработка ПО",
    city: draft.city.trim() || "Алматы",
    openJobs: existing?.company.openJobs ?? 0,
    rating: existing?.company.rating ?? 4.8,
    description: draft.tagline.trim() || "Описание компании",
    hue: draft.hue,
    logo: draft.logoUrl || undefined,
  }

  const modMeta = existing ? companyModerationMeta[existing.moderationStatus] : null

  return (
    <div className="mx-auto max-w-5xl px-4 pt-8 pb-20 sm:px-6 sm:pt-10">
      <form onSubmit={handleSubmitModeration}>
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/employer"
            className="inline-flex items-center gap-1.5 text-sm text-brand-strong hover:underline"
          >
            <ArrowLeft className="size-4" />
            В кабинет компании
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            {modMeta && (
              <Badge className={cn("rounded-lg border", modMeta.badgeClass)}>{modMeta.label}</Badge>
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-xl border-slate-200 bg-white text-xs"
              onClick={() => {
                updateDraft((prev) => ({
                  ...prev,
                  ...exampleCompanyDraft,
                }))
                setError(null)
              }}
            >
              <Sparkles className="size-3.5 text-brand" />
              Заполнить пример
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-xl border-slate-200 bg-white text-xs"
              onClick={handleSaveDraft}
            >
              <Save className="size-3.5" />
              Черновик
            </Button>
            <Button type="submit" variant="brand" size="sm" className="rounded-xl text-xs">
              <Send className="size-3.5" />
              Отправить на модерацию
            </Button>
          </div>
        </div>

        {/* Rejection comment from moderator */}
        {existing?.moderationStatus === "rejected" && existing.moderationComment && (
          <div className="mt-5 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-sm text-rose-800">
            <AlertCircle className="mt-0.5 size-4 shrink-0 text-rose-600" />
            <div>
              <p className="font-[550]">Профиль возвращён модератором на доработку</p>
              <p className="mt-0.5 text-rose-700">{existing.moderationComment}</p>
            </div>
          </div>
        )}

        {existing?.moderationStatus === "pending" && (
          <div className="mt-5 flex items-center gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            <Clock className="size-4 shrink-0 text-amber-600" />
            <span>
              Профиль находится на проверке у администратора. После одобрения компания появится в
              каталоге <strong>/companies</strong>.
            </span>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          >
            {error}
          </div>
        )}

        {savedNotice && (
          <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            {savedNotice}
          </div>
        )}

        {/* 1. Hero card — exact 1-to-1 layout of CompanyDetailPage */}
        <section className="surface relative mt-5 overflow-hidden">
          <div className="relative h-48 overflow-hidden bg-slate-100 sm:h-56">
            <img
              src={draft.coverImage}
              alt="Обложка компании"
              className="h-full w-full object-cover"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-linear-to-t from-slate-950/35 via-transparent to-slate-950/15"
            />

            {/* Custom cover photo upload */}
            <div className="absolute right-4 bottom-3 z-20">
              <input
                ref={coverInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleImageUpload(e.target.files?.[0], "coverImage")}
              />
              <button
                type="button"
                onClick={() => coverInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/70 bg-white/95 px-3 py-1.5 text-xs font-[550] text-slate-800 shadow-xs transition-colors hover:bg-white"
              >
                <ImagePlus className="size-3.5 text-brand" />
                Загрузить обложку
              </button>
            </div>
          </div>

          {/* Identity & inline metrics */}
          <div className="relative z-10 px-6 pb-6 sm:px-8 sm:pb-7">
            <div className="-mt-10 mb-3.5 flex flex-wrap items-end gap-4">
              <div className="group relative">
                <CompanyLogo
                  company={previewCompany}
                  className="size-16 rounded-2xl border-4 border-white bg-white shadow-md sm:size-[76px]"
                />
                <input
                  ref={logoInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleImageUpload(e.target.files?.[0], "logoUrl")}
                />
                <button
                  type="button"
                  onClick={() => logoInputRef.current?.click()}
                  title="Загрузить логотип"
                  className="absolute -right-1.5 -bottom-1.5 grid size-7 place-items-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-xs transition-colors hover:border-brand hover:text-brand-strong"
                >
                  <ImagePlus className="size-3.5" />
                </button>
              </div>

              <input
                type="text"
                aria-label="Сфера деятельности"
                value={draft.industry}
                onChange={(e) => patch("industry", e.target.value)}
                placeholder="Сфера (например, Разработка ПО)"
                className="mb-0.5 w-64 rounded-lg border border-transparent bg-slate-50/80 px-2.5 py-1 text-xs tracking-wider text-muted-foreground uppercase transition-colors outline-none hover:border-slate-200 focus:border-brand focus:bg-white"
              />
            </div>

            <input
              type="text"
              required
              aria-label="Название компании"
              value={draft.name}
              onChange={(e) => patch("name", e.target.value)}
              placeholder="Название компании *"
              className="w-full rounded-xl border border-transparent bg-slate-50/70 px-3 py-1.5 text-2xl font-bold tracking-tight text-foreground transition-colors outline-none placeholder:font-normal placeholder:text-slate-400 hover:border-slate-200 focus:border-brand focus:bg-white sm:text-4xl"
            />

            <input
              type="text"
              aria-label="Короткий слоган компании"
              value={draft.tagline}
              onChange={(e) => patch("tagline", e.target.value)}
              placeholder="Короткий слоган: чем известна компания и для кого создаёт продукты…"
              className="mt-2.5 w-full rounded-xl border border-transparent bg-slate-50/70 px-3 py-1.5 text-sm leading-relaxed text-muted-foreground transition-colors outline-none placeholder:text-slate-400 hover:border-slate-200 focus:border-brand focus:bg-white focus:text-foreground sm:text-base"
            />

            {/* 4-column architectural metrics strip */}
            <dl className="mt-6 grid grid-cols-2 gap-y-4 border-t border-slate-100 pt-5 sm:grid-cols-4 sm:gap-y-0 sm:divide-x sm:divide-slate-100">
              <div className="sm:pr-5">
                <dt className="text-xs text-muted-foreground">Команда</dt>
                <dd className="mt-1">
                  <input
                    type="text"
                    value={draft.employeesShort}
                    onChange={(e) => patch("employeesShort", e.target.value)}
                    placeholder="45+"
                    className="w-full rounded-lg border border-transparent bg-slate-50/70 px-2 py-0.5 text-lg font-bold tracking-tight text-foreground tabular-nums outline-none hover:border-slate-200 focus:border-brand focus:bg-white"
                  />
                </dd>
              </div>

              <div className="sm:px-5">
                <dt className="text-xs text-muted-foreground">На рынке с</dt>
                <dd className="mt-1">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    value={draft.founded}
                    onChange={(e) => patch("founded", e.target.value.replace(/\D/g, ""))}
                    placeholder="2021"
                    className="w-full rounded-lg border border-transparent bg-slate-50/70 px-2 py-0.5 text-lg font-bold tracking-tight text-foreground tabular-nums outline-none hover:border-slate-200 focus:border-brand focus:bg-white"
                  />
                </dd>
              </div>

              <div className="sm:px-5">
                <dt className="text-xs text-muted-foreground">Главный офис</dt>
                <dd className="mt-1 flex items-center gap-1">
                  <MapPin className="size-3.5 shrink-0 text-brand-strong" />
                  <input
                    type="text"
                    list="company-cities"
                    value={draft.city}
                    onChange={(e) => patch("city", e.target.value)}
                    placeholder="Алматы"
                    className="w-full rounded-lg border border-transparent bg-slate-50/70 px-2 py-0.5 text-base text-foreground outline-none hover:border-slate-200 focus:border-brand focus:bg-white"
                  />
                  <datalist id="company-cities">
                    {locationOptions.map((loc) => (
                      <option key={loc.value} value={loc.value} />
                    ))}
                  </datalist>
                </dd>
              </div>

              <div className="sm:pl-5">
                <dt className="text-xs text-muted-foreground">Сайт *</dt>
                <dd className="mt-1 flex items-center gap-1">
                  <Globe className="size-3.5 shrink-0 text-brand-strong" />
                  <input
                    type="text"
                    value={draft.website}
                    onChange={(e) => patch("website", e.target.value)}
                    placeholder="company.kz"
                    className="w-full rounded-lg border border-transparent bg-slate-50/70 px-2 py-0.5 text-base text-brand-strong outline-none hover:border-slate-200 focus:border-brand focus:bg-white"
                  />
                </dd>
              </div>
            </dl>
          </div>
        </section>

        {/* 2. Verification block for Admin Moderation (private, not shown to seekers) */}
        <section className="surface mt-6 p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs tracking-wider text-brand-strong uppercase">
                <ShieldCheck className="size-3.5" />
                Верификация работодателя
              </p>
              <h2 className="mt-1 text-lg font-[550] tracking-tight">
                Данные для проверки модератором
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Видны только администратору платформы при подтверждении компании (не публикуются в
                каталоге).
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <label className="block space-y-1">
              <span className="text-xs text-muted-foreground">БИН / рег. номер компании *</span>
              <Input
                required
                value={draft.bin}
                onChange={(e) => patch("bin", e.target.value)}
                placeholder="12 цифр БИН"
                className="h-10 rounded-xl bg-white"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs text-muted-foreground">Контактное лицо</span>
              <Input
                value={draft.contactName}
                onChange={(e) => patch("contactName", e.target.value)}
                placeholder="Имя и должность"
                className="h-10 rounded-xl bg-white"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs text-muted-foreground">Корпоративный email</span>
              <Input
                type="email"
                value={draft.contactEmail}
                onChange={(e) => patch("contactEmail", e.target.value)}
                placeholder="hr@company.kz"
                className="h-10 rounded-xl bg-white"
              />
            </label>
          </div>
        </section>

        {/* 3. About & Stack — exact match of CompanyDetailPage */}
        <section className="surface mt-6 p-6 sm:p-8">
          <p className="text-xs tracking-wider text-muted-foreground uppercase">О компании</p>
          <h2 className="mt-1.5 text-xl font-[550] tracking-tight">Чем мы занимаемся</h2>

          <textarea
            rows={5}
            maxLength={2500}
            aria-label="Описание компании"
            value={draft.aboutText}
            onChange={(e) => patch("aboutText", e.target.value)}
            placeholder="Расскажите о продуктах компании, инженерных процессах и команде. Разделяйте абзацы пустой строкой…"
            className="mt-4 w-full resize-none rounded-xl border border-transparent bg-slate-50/70 p-3.5 text-sm leading-relaxed text-foreground transition-colors outline-none placeholder:text-slate-400 hover:border-slate-200 focus:border-brand focus:bg-white focus:ring-3 focus:ring-brand/20 sm:text-base"
          />

          <div className="mt-6 border-t border-slate-100 pt-5">
            <p className="text-xs tracking-wider text-muted-foreground uppercase">
              Стек и направления
            </p>

            {draft.stack.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {draft.stack.map((tech) => (
                  <Badge
                    key={tech}
                    variant="outline"
                    className="inline-flex items-center gap-1.5 bg-white text-xs"
                  >
                    <span>{tech}</span>
                    <button
                      type="button"
                      aria-label={`Удалить ${tech}`}
                      onClick={() =>
                        patch(
                          "stack",
                          draft.stack.filter((t) => t !== tech)
                        )
                      }
                      className="rounded-full p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                    >
                      <X className="size-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}

            <div className="mt-3 flex max-w-md gap-2">
              <Input
                value={techInput}
                onChange={(e) => setTechInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault()
                    addTech(techInput)
                  }
                }}
                placeholder="Добавить технологию или направление…"
                className="h-9 rounded-xl bg-white text-sm"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-9 shrink-0 rounded-xl border-slate-200 bg-white text-xs"
                onClick={() => addTech(techInput)}
              >
                <Plus className="size-3.5" />
                Добавить
              </Button>
            </div>

            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {suggestedStack
                .filter((s) => !draft.stack.includes(s))
                .map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => addTech(s)}
                    className="adaptive-pad-xs rounded-lg border border-slate-200/90 bg-white text-xs text-muted-foreground transition-colors hover:border-brand hover:text-brand-strong"
                  >
                    + {s}
                  </button>
                ))}
            </div>
          </div>
        </section>

        {/* 4. History timeline — exact match of CompanyDetailPage */}
        <section className="surface mt-6 p-6 sm:p-8">
          <p className="text-xs tracking-wider text-muted-foreground uppercase">Путь</p>
          <h2 className="mt-1 text-xl font-[550] tracking-tight">История компании</h2>

          <ol className="mt-6 divide-y divide-slate-100">
            {draft.history.map((item, idx) => (
              <li
                key={idx}
                className="grid gap-3 py-4 first:pt-0 last:pb-0 sm:grid-cols-[88px_1fr_auto] sm:items-center sm:gap-5"
              >
                <input
                  type="text"
                  maxLength={4}
                  value={item.year}
                  onChange={(e) =>
                    patch(
                      "history",
                      draft.history.map((h, i) => (i === idx ? { ...h, year: e.target.value } : h))
                    )
                  }
                  placeholder="2023"
                  className="w-20 rounded-lg border border-transparent bg-slate-50/70 px-2 py-1 text-2xl leading-none font-bold tracking-tight text-brand-strong tabular-nums outline-none hover:border-slate-200 focus:border-brand focus:bg-white"
                />

                <div className="space-y-1.5">
                  <input
                    type="text"
                    value={item.title}
                    onChange={(e) =>
                      patch(
                        "history",
                        draft.history.map((h, i) =>
                          i === idx ? { ...h, title: e.target.value } : h
                        )
                      )
                    }
                    placeholder="Ключевое событие (например, Запуск продукта)"
                    className="w-full rounded-lg border border-transparent bg-slate-50/70 px-3 py-1.5 text-base font-[550] text-foreground outline-none hover:border-slate-200 focus:border-brand focus:bg-white"
                  />
                  <input
                    type="text"
                    value={item.text}
                    onChange={(e) =>
                      patch(
                        "history",
                        draft.history.map((h, i) =>
                          i === idx ? { ...h, text: e.target.value } : h
                        )
                      )
                    }
                    placeholder="Короткое описание достижений этого этапа…"
                    className="w-full rounded-lg border border-transparent bg-slate-50/70 px-3 py-1.5 text-sm text-muted-foreground outline-none hover:border-slate-200 focus:border-brand focus:bg-white focus:text-foreground"
                  />
                </div>

                <button
                  type="button"
                  aria-label="Удалить этап истории"
                  onClick={() => {
                    const next = draft.history.filter((_, i) => i !== idx)
                    patch("history", next.length > 0 ? next : [{ year: "2024", title: "", text: "" }])
                  }}
                  className="grid size-8 place-items-center self-start rounded-lg text-slate-400 transition-colors hover:bg-rose-50 hover:text-destructive sm:self-center"
                >
                  <Trash2 className="size-4" />
                </button>
              </li>
            ))}
          </ol>

          <div className="mt-4">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-xl border-slate-200 bg-white text-xs"
              onClick={() =>
                patch("history", [...draft.history, { year: "2026", title: "", text: "" }])
              }
            >
              <Plus className="size-3.5" />
              Добавить веху истории
            </Button>
          </div>
        </section>

        {/* 5. Benefits & Culture — exact unified 2-column block */}
        <section className="surface mt-6 p-6 sm:p-8">
          <div className="grid gap-8 md:grid-cols-2 md:gap-0 md:divide-x md:divide-slate-100">
            <div className="md:pr-6">
              <p className="text-xs tracking-wider text-muted-foreground uppercase">Условия</p>
              <h2 className="mt-1 text-xl font-[550] tracking-tight">Что даём команде</h2>

              <ol className="mt-5 space-y-2.5">
                {draft.benefits.map((b, idx) => (
                  <li key={idx} className="flex items-center gap-2.5">
                    <span className="w-5 shrink-0 text-xs text-brand-strong tabular-nums">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <input
                      type="text"
                      value={b}
                      onChange={(e) =>
                        patch(
                          "benefits",
                          draft.benefits.map((item, i) => (i === idx ? e.target.value : item))
                        )
                      }
                      placeholder="Условие или бенефит…"
                      className="w-full rounded-lg border border-transparent bg-slate-50/70 px-3 py-1.5 text-sm text-foreground outline-none hover:border-slate-200 focus:border-brand focus:bg-white"
                    />
                    <button
                      type="button"
                      aria-label="Удалить условие"
                      onClick={() => {
                        const next = draft.benefits.filter((_, i) => i !== idx)
                        patch("benefits", next.length > 0 ? next : [""])
                      }}
                      className="grid size-8 shrink-0 place-items-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-destructive"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </li>
                ))}
              </ol>

              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-3 rounded-xl border-slate-200 bg-white text-xs"
                onClick={() => patch("benefits", [...draft.benefits, ""])}
              >
                <Plus className="size-3.5" />
                Добавить условие
              </Button>
            </div>

            <div className="md:pl-6">
              <p className="text-xs tracking-wider text-muted-foreground uppercase">Культура</p>
              <h2 className="mt-1 text-xl font-[550] tracking-tight">Как мы работаем</h2>

              <ul className="mt-5 space-y-3">
                {draft.values.map((val, idx) => (
                  <li key={idx} className="flex items-center gap-2 border-l-2 border-sky-200 pl-3">
                    <input
                      type="text"
                      value={val}
                      onChange={(e) =>
                        patch(
                          "values",
                          draft.values.map((item, i) => (i === idx ? e.target.value : item))
                        )
                      }
                      placeholder="Ценность или принцип работы…"
                      className="w-full rounded-lg border border-transparent bg-slate-50/70 px-3 py-1.5 text-sm text-foreground outline-none hover:border-slate-200 focus:border-brand focus:bg-white"
                    />
                    <button
                      type="button"
                      aria-label="Удалить ценность"
                      onClick={() => {
                        const next = draft.values.filter((_, i) => i !== idx)
                        patch("values", next.length > 0 ? next : [""])
                      }}
                      className="grid size-8 shrink-0 place-items-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-destructive"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </li>
                ))}
              </ul>

              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-3 rounded-xl border-slate-200 bg-white text-xs"
                onClick={() => patch("values", [...draft.values, ""])}
              >
                <Plus className="size-3.5" />
                Добавить принцип
              </Button>
            </div>
          </div>
        </section>

        {/* Bottom submit bar */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-muted-foreground">
            После отправки администратор проверит реквизиты и опубликует компанию в каталоге.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="rounded-xl border-slate-200 bg-white"
              onClick={handleSaveDraft}
            >
              <Save className="size-4" />
              Сохранить черновик
            </Button>
            <Button type="submit" variant="brand" size="lg" className="rounded-xl">
              <Send className="size-4" />
              Отправить на модерацию
            </Button>
          </div>
        </div>
      </form>
    </div>
  )
}
