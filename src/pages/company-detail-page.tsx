import { useEffect, useState } from "react"
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  Globe,
  MapPin,
  Pencil,
  ShieldCheck,
  Star,
} from "lucide-react"
import { Link, useParams } from "react-router"

import { CompanyLogo } from "@/components/shared/company-logo"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { useAuth } from "@/features/auth/lib/auth-store"
import {
  companyModerationMeta,
  useCompaniesStore,
} from "@/features/companies/lib/companies-store"
import { JobCard } from "@/features/jobs/components/job-card"
import { useJobsStore } from "@/features/jobs/lib/jobs-store"
import { getErrorMessage } from "@/lib/api-client"
import { cn } from "@/lib/utils"

export function CompanyDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuth()
  const { allJobs } = useJobsStore()
  const { findCompanyRecord, fetchCompanyDetail, approveCompany } = useCompaniesStore()

  const cachedRecord = findCompanyRecord(id, user)
  const [loading, setLoading] = useState(!cachedRecord && Boolean(id) && id !== "my")
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!id || id === "my") return
    let active = true
    void fetchCompanyDetail(id)
      .then(() => {
        if (active) setError(null)
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, "Не удалось загрузить профиль компании."))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [id, fetchCompanyDetail])

  const record = findCompanyRecord(id, user)

  if (loading && !record) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
        <div className="surface p-8 text-center text-sm text-muted-foreground">
          Загружаем профиль компании…
        </div>
      </div>
    )
  }

  if (error && !record) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center sm:px-6">
        <div className="surface mx-auto max-w-md p-8">
          <AlertCircle className="mx-auto size-10 text-rose-500" />
          <h1 className="mt-4 text-2xl font-bold tracking-tight">Ошибка загрузки</h1>
          <p className="mt-2 text-sm text-muted-foreground">{error}</p>
          <Link
            to="/companies"
            className={cn(buttonVariants({ variant: "brand", size: "lg" }), "mt-6 rounded-xl")}
          >
            Все компании
          </Link>
        </div>
      </div>
    )
  }

  const isAdmin = user?.role === "admin"
  const isOwnCompany = Boolean(
    record &&
      user?.role === "employer" &&
      (id === "my" ||
        record.ownerUserId === user.id ||
        (user.companyName &&
          user.companyName.trim().toLowerCase() === record.company.name.toLowerCase()))
  )

  if (!record || (record.moderationStatus !== "approved" && !isOwnCompany && !isAdmin)) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center sm:px-6">
        <div className="surface mx-auto max-w-md p-8">
          <Building2 className="mx-auto size-10 text-muted-foreground" />
          <h1 className="mt-4 text-2xl font-bold tracking-tight">
            {record ? "Профиль на модерации" : "Компания не найдена"}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {record
              ? "Компания проходит проверку модератором и скоро появится в публичном каталоге."
              : "Возможно, ссылка устарела или компания ещё не опубликовала свой профиль."}
          </p>
          <Link
            to={user?.role === "employer" && id === "my" ? "/employer/company/builder" : "/companies"}
            className={cn(buttonVariants({ variant: "brand", size: "lg" }), "mt-6 rounded-xl")}
          >
            {user?.role === "employer" && id === "my" ? "Создать профиль компании" : "Все компании"}
          </Link>
        </div>
      </div>
    )
  }

  const { company, profile } = record
  const modMeta = companyModerationMeta[record.moderationStatus]

  const companyJobs = allJobs.filter(
    (j) =>
      j.companyId === company.id ||
      j.companyName.trim().toLowerCase() === company.name.trim().toLowerCase()
  )

  const vacanciesCount = companyJobs.length

  return (
    <div className="mx-auto max-w-5xl px-4 pt-8 pb-20 sm:px-6 sm:pt-10">
      {/* Top navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to={isAdmin ? "/admin" : isOwnCompany ? "/employer" : "/companies"}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          {isAdmin ? "Админ-панель" : isOwnCompany ? "Кабинет компании" : "Все компании"}
        </Link>

        {isOwnCompany && (
          <Link
            to="/companies"
            className="text-sm text-muted-foreground transition-colors hover:text-brand-strong"
          >
            Каталог компаний
          </Link>
        )}
      </div>

      {/* Moderation bar for Owner or Admin */}
      {(isOwnCompany || isAdmin) && record.moderationStatus !== "approved" && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <div className="flex items-center gap-2.5">
            <Clock className="size-4 shrink-0 text-amber-600" />
            <span>
              Статус профиля: <strong>{modMeta.label}</strong>
              {isAdmin && record.verification.bin ? ` · БИН: ${record.verification.bin}` : ""}
              {record.moderationComment ? ` · Комментарий: ${record.moderationComment}` : ""}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {isOwnCompany && (
              <Link
                to="/employer/company/builder"
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" }),
                  "rounded-xl border-amber-300 bg-white text-xs"
                )}
              >
                <Pencil className="size-3.5" />
                Редактировать
              </Link>
            )}
            {isAdmin && (
              <Button
                type="button"
                variant="brand"
                size="sm"
                className="rounded-xl text-xs"
                onClick={() => void approveCompany(company.id)}
              >
                <CheckCircle2 className="size-3.5" />
                Подтвердить компанию
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Hero card with real photographic cover + integrated metrics strip */}
      <section className="surface relative mt-5 overflow-hidden">
        <div className="relative h-44 overflow-hidden bg-slate-100 sm:h-56">
          <img
            src={profile.coverImage}
            alt={`Офис ${company.name}`}
            className="h-full w-full object-cover"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-linear-to-t from-slate-950/20 via-transparent to-slate-950/10"
          />
          <div className="adaptive-pad-sm absolute top-4 right-5 z-20 inline-flex items-center rounded-full border border-white/80 bg-white/95 text-xs text-foreground shadow-sm">
            <Star className="size-3.5 fill-amber-400 text-amber-400" />
            <span className="tabular-nums">{company.rating}</span>
            <span className="text-muted-foreground">/ 5.0</span>
          </div>
        </div>

        {/* Identity & actions (z-10 so the overlapping emblem sits cleanly above the cover) */}
        <div className="relative z-10 px-6 pb-6 sm:px-8 sm:pb-7">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <div className="-mt-8 mb-3 flex items-end gap-4 sm:-mt-9">
                <CompanyLogo
                  company={company}
                  className="size-16 rounded-2xl border-4 border-white bg-white shadow-md sm:size-[76px]"
                />
                <span className="flex h-8 items-center text-xs tracking-wider text-muted-foreground uppercase sm:h-10">
                  {company.industry}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                  {company.name}
                </h1>
                {record.moderationStatus === "approved" && (
                  <span
                    title="Компания проверена модератором Upward."
                    className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-xs text-brand-strong"
                  >
                    <ShieldCheck className="size-3.5" />
                    Проверена
                  </span>
                )}
              </div>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                {profile.tagline}
              </p>
            </div>

            <div className="flex w-full shrink-0 flex-wrap items-center gap-2.5 sm:w-auto">
              <a
                href="#company-vacancies"
                className={cn(
                  buttonVariants({ variant: "brand", size: "lg" }),
                  "rounded-xl whitespace-nowrap max-sm:flex-1"
                )}
              >
                <Briefcase className="size-4" />
                Вакансии ({vacanciesCount})
              </a>
              {isOwnCompany && (
                <Link
                  to="/employer/company/builder"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "rounded-xl border-slate-200 bg-white whitespace-nowrap max-sm:flex-1"
                  )}
                >
                  <Pencil className="size-4" />
                  Изменить
                </Link>
              )}
            </div>
          </div>

          {/* Clean architectural key metrics strip */}
          <dl className="mt-7 grid grid-cols-2 gap-y-4 border-t border-slate-100 pt-6 sm:grid-cols-4 sm:gap-y-0 sm:divide-x sm:divide-slate-100">
            <div className="sm:pr-5">
              <dt className="text-xs text-muted-foreground">Команда</dt>
              <dd className="mt-1 text-lg font-bold tracking-tight text-foreground tabular-nums">
                {profile.employeesShort}
              </dd>
            </div>
            <div className="sm:px-5">
              <dt className="text-xs text-muted-foreground">На рынке с</dt>
              <dd className="mt-1 text-lg font-bold tracking-tight text-foreground tabular-nums">
                {profile.founded}
              </dd>
            </div>
            <div className="sm:px-5">
              <dt className="text-xs text-muted-foreground">Главный офис</dt>
              <dd className="mt-1 inline-flex items-center gap-1 text-base text-foreground">
                <MapPin className="size-3.5 text-brand-strong" />
                {company.city}
              </dd>
            </div>
            <div className="sm:pl-5">
              <dt className="text-xs text-muted-foreground">Сайт</dt>
              <dd className="mt-1 inline-flex items-center gap-1 text-base text-brand-strong">
                <Globe className="size-3.5 shrink-0" />
                <span className="truncate">{profile.website}</span>
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* About (full width) */}
      <section className="surface mt-6 p-6 sm:p-8">
        <p className="text-xs tracking-wider text-muted-foreground uppercase">О компании</p>
        <h2 className="mt-1.5 text-xl font-[550] tracking-tight">Чем мы занимаемся</h2>
        <div className="mt-4 space-y-3.5 text-sm leading-relaxed text-muted-foreground sm:text-base">
          {profile.about.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>

        <div className="mt-6 border-t border-slate-100 pt-5">
          <p className="text-xs tracking-wider text-muted-foreground uppercase">Стек и направления</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {profile.stack.map((tech) => (
              <Badge key={tech} variant="outline" className="bg-white text-xs">
                {tech}
              </Badge>
            ))}
          </div>
        </div>
      </section>

      {/* History: clean editorial timeline */}
      <section className="surface mt-6 p-6 sm:p-8">
        <p className="text-xs tracking-wider text-muted-foreground uppercase">Путь</p>
        <h2 className="mt-1 text-xl font-[550] tracking-tight">История компании</h2>

        <ol className="mt-6 divide-y divide-slate-100">
          {profile.history.map((item) => (
            <li
              key={item.year}
              className="grid gap-1.5 py-5 first:pt-0 last:pb-0 sm:grid-cols-[88px_1fr] sm:items-center sm:gap-6"
            >
              <span className="text-2xl leading-none font-bold tracking-tight text-brand-strong tabular-nums">
                {item.year}
              </span>
              <div>
                <h3 className="text-base font-[550] text-foreground">{item.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Benefits & Culture: single unified 2-column block, no icon clutter */}
      <section className="surface mt-6 p-6 sm:p-8">
        <div className="grid gap-8 md:grid-cols-2 md:gap-0 md:divide-x md:divide-slate-100">
          <div className="md:pr-6">
            <p className="text-xs tracking-wider text-muted-foreground uppercase">Условия</p>
            <h2 className="mt-1 text-xl font-[550] tracking-tight">Что даём команде</h2>
            <ol className="mt-5 space-y-3">
              {profile.benefits.map((benefit, idx) => (
                <li key={benefit} className="flex items-baseline gap-3 text-sm leading-relaxed">
                  <span className="w-5 shrink-0 text-xs text-brand-strong tabular-nums">
                    0{idx + 1}
                  </span>
                  <span className="text-muted-foreground">{benefit}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="md:pl-6">
            <p className="text-xs tracking-wider text-muted-foreground uppercase">Культура</p>
            <h2 className="mt-1 text-xl font-[550] tracking-tight">Как мы работаем</h2>
            <ul className="mt-5 space-y-4">
              {profile.values.map((value) => (
                <li
                  key={value}
                  className="border-l-2 border-sky-200 pl-3 text-sm leading-relaxed text-muted-foreground"
                >
                  {value}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Open vacancies — using the same JobCard as /jobs */}
      <section id="company-vacancies" className="mt-8 scroll-mt-24">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs tracking-wider text-muted-foreground uppercase">Карьера</p>
            <h2 className="mt-1 text-xl font-[550] tracking-tight">Открытые вакансии</h2>
          </div>
          {companyJobs.length > 0 && (
            <Link
              to={`/jobs?query=${encodeURIComponent(company.name)}`}
              className="inline-flex items-center gap-1 text-sm text-brand-strong hover:underline"
            >
              Все в поиске
              <ArrowUpRight className="size-4" />
            </Link>
          )}
        </div>

        {companyJobs.length > 0 ? (
          <ul className="mt-4 flex flex-col gap-3">
            {companyJobs.map((job) => (
              <li key={job.id}>
                <JobCard job={job} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="surface mt-4 py-8 text-center text-sm text-muted-foreground">
            Сейчас открытых вакансий в каталоге нет.
          </p>
        )}
      </section>
    </div>
  )
}
