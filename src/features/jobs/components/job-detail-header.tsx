import {
  ArrowUpRight,
  Briefcase,
  CalendarClock,
  Check,
  Clock,
  Heart,
  Layers,
  MapPin,
  PauseCircle,
  Pencil,
  Send,
  Share2,
  Sparkles,
  Star,
} from "lucide-react"
import { Link } from "react-router"

import { CompanyLogo } from "@/components/shared/company-logo"
import { Button, buttonVariants } from "@/components/ui/button"
import { useCompaniesStore } from "@/features/companies/lib/companies-store"
import {
  employmentOptions,
  experienceOptions,
  formatOptions,
  labelOf,
  levelOptions,
  scheduleOptions,
} from "@/features/jobs/lib/filter-options"
import { formatPosted, formatSalary } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { Job } from "@/types/job"

interface JobDetailHeaderProps {
  job: Job
  applied: boolean
  saved: boolean
  copied: boolean
  paused?: boolean
  isEmployerViewer?: boolean
  isAdminViewer?: boolean
  canEdit?: boolean
  onApply: () => void
  onToggleSave: () => void
  onShare: () => void
}

export function JobDetailHeader({
  job,
  applied,
  saved,
  copied,
  paused = false,
  isEmployerViewer = false,
  isAdminViewer = false,
  canEdit = false,
  onApply,
  onToggleSave,
  onShare,
}: JobDetailHeaderProps) {
  const { findCompanyRecord } = useCompaniesStore()
  const company = findCompanyRecord(job.companyId)?.company

  const metaItems = [
    { icon: MapPin, label: "Город", value: job.city },
    { icon: Briefcase, label: "Формат", value: labelOf(formatOptions, job.format) },
    { icon: Clock, label: "Занятость", value: labelOf(employmentOptions, job.employment) },
    { icon: CalendarClock, label: "График", value: labelOf(scheduleOptions, job.schedule) },
    { icon: Sparkles, label: "Опыт", value: labelOf(experienceOptions, job.experience) },
    { icon: Layers, label: "Уровень", value: labelOf(levelOptions, job.level) },
  ]

  return (
    <header className="surface p-6 sm:p-8">
      <div>
        {/* Title & timestamp */}
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h1 className="text-2xl leading-[1.15] font-bold tracking-[-0.025em] text-balance wrap-anywhere text-slate-950 sm:text-3xl lg:text-[2.35rem]">
            {job.title}
          </h1>
          <span className="shrink-0 text-xs text-muted-foreground">
            Опубликовано · {formatPosted(job.postedDaysAgo).toLowerCase()}
          </span>
        </div>

        <p className="mt-3 flex flex-wrap items-baseline gap-2 text-2xl tracking-[-0.02em] text-slate-900 tabular-nums sm:text-[1.75rem]">
          <span>{formatSalary(job.salaryFrom, job.salaryTo, job.currency)}</span>
          {(job.salaryFrom || job.salaryTo) && (
            <span className="text-sm tracking-normal text-slate-400">в месяц</span>
          )}
        </p>

        {/* Styled company row */}
        <div className="mt-4">
          <Link
            to={`/companies/${job.companyId}`}
            className="group inline-flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-white py-1.5 pr-3 pl-2 text-sm transition-colors duration-150 outline-none hover:border-sky-300 focus-visible:ring-3 focus-visible:ring-brand/30"
          >
            <CompanyLogo company={company} className="size-7 rounded-lg" />
            <span className="font-[550] text-slate-900 transition-colors duration-150 group-hover:text-brand-strong">
              {job.companyName}
            </span>
            {company && (
              <>
                <span aria-hidden className="text-slate-300">
                  ·
                </span>
                <span className="inline-flex items-center gap-1 text-xs text-slate-600 tabular-nums">
                  <Star className="size-3.5 fill-amber-400 text-amber-400" />
                  {company.rating}
                </span>
              </>
            )}
            <ArrowUpRight className="size-3.5 text-slate-400 transition-colors duration-150 group-hover:text-brand-strong" />
          </Link>
        </div>

        {/* 3x2 parameters grid with horizontal lines only (top, middle, bottom) */}
        <dl className="mt-6 grid grid-cols-2 border-t border-slate-200/70 sm:grid-cols-3">
          {metaItems.map(({ icon: Icon, label, value }) => (
            <div key={label} className="border-b border-slate-200/70 py-3.5 pr-3 sm:py-4 sm:pr-6">
              <dt className="flex items-center gap-1.5 text-[11px] tracking-wider text-slate-400 uppercase">
                <Icon className="size-3.5 shrink-0 text-brand/80" />
                <span>{label}</span>
              </dt>
              <dd className="mt-1 text-sm font-[550] text-slate-900 sm:text-[15px]">{value}</dd>
            </div>
          ))}
        </dl>

        {/* Bottom action bar */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2.5 max-sm:w-full">
            {paused && (
              <span className="inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-sm text-amber-800">
                <PauseCircle className="size-4 shrink-0" />
                Вакансия на паузе
              </span>
            )}

            {isEmployerViewer || isAdminViewer ? (
              canEdit ? (
                <Link
                  to={`/employer/jobs/${job.id}/edit`}
                  className={cn(buttonVariants({ variant: "brand", size: "lg" }), "rounded-xl text-sm")}
                >
                  <Pencil className="size-4" />
                  Редактировать вакансию
                </Link>
              ) : (
                <span className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-muted-foreground">
                  {isAdminViewer ? "Вы вошли как администратор" : "Вы вошли как работодатель"}
                </span>
              )
            ) : (
              <>
                {!paused && (
                  <Button
                    variant={applied ? "secondary" : "brand"}
                    size="lg"
                    className="rounded-xl text-sm max-sm:flex-1"
                    onClick={onApply}
                  >
                    <span
                      key={applied ? "applied" : "apply"}
                      className="inline-morph inline-flex items-center gap-[inherit]"
                    >
                      {applied ? (
                        <>
                          <Check className="size-4 text-emerald-600" />
                          Вы откликнулись
                        </>
                      ) : (
                        <>
                          <Send className="size-4" />
                          Откликнуться
                        </>
                      )}
                    </span>
                  </Button>
                )}

                <Button
                  variant="outline"
                  size="lg"
                  className={cn(
                    "rounded-xl border-slate-200 bg-white text-sm",
                    saved &&
                      "border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 hover:text-rose-700"
                  )}
                  aria-pressed={saved}
                  onClick={onToggleSave}
                >
                  <span
                    key={saved ? "saved" : "save"}
                    className="inline-flex items-center gap-[inherit]"
                  >
                    <span className="relative inline-flex items-center justify-center">
                      {saved && (
                        <span
                          aria-hidden
                          className="heart-ring pointer-events-none absolute inset-0 rounded-full border-2 border-rose-400"
                        />
                      )}
                      <Heart
                        className={cn(
                          "size-4 transition-colors",
                          saved && "heart-pop fill-current text-rose-600"
                        )}
                      />
                    </span>
                    <span className="inline-morph">{saved ? "В избранном" : "Сохранить"}</span>
                  </span>
                </Button>
              </>
            )}

            <Button
              variant="outline"
              size="lg"
              className="rounded-xl border-slate-200 bg-white text-sm"
              aria-label="Поделиться вакансией"
              onClick={onShare}
            >
              <span
                key={copied ? "copied" : "share"}
                className="inline-morph inline-flex items-center gap-[inherit]"
              >
                {copied ? (
                  <Check className="size-4 text-emerald-600" />
                ) : (
                  <Share2 className="size-4" />
                )}
                <span className="max-sm:sr-only">{copied ? "Скопировано" : "Поделиться"}</span>
              </span>
            </Button>
          </div>

          <p className="hidden text-xs text-slate-400 md:block">
            {paused
              ? "Отклики временно приостановлены работодателем"
              : "Прямой отклик работодателю · ответ в среднем за 24 ч"}
          </p>
        </div>
      </div>
    </header>
  )
}
