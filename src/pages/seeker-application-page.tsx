import { useEffect, useState } from "react"
import {
  ArrowLeft,
  ArrowUpRight,
  Building2,
  CalendarClock,
  CheckCircle2,
  FileSearch,
  FileText,
  MapPin,
  Trash2,
} from "lucide-react"
import { Link, useNavigate, useParams } from "react-router"

import { CompanyLogo } from "@/components/shared/company-logo"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  defaultStageIndexForStatus,
  useApplications,
} from "@/features/applications/lib/applications-store"
import { useCompaniesStore } from "@/features/companies/lib/companies-store"
import { HiringRoadmapTrack } from "@/features/employer/components/hiring-roadmap-track"
import { useJobsStore } from "@/features/jobs/lib/jobs-store"
import { ResumePreview } from "@/features/resumes/components/resume-preview"
import { useResumesStore } from "@/features/resumes/lib/resumes-store"
import { getErrorMessage } from "@/lib/api-client"
import { cn } from "@/lib/utils"
import { applicationStatusMeta, hiringStages, type HiringStageId } from "@/types/dashboard"

const seekerStageAdvice: Record<HiringStageId, string> = {
  applied: "Ваш отклик доставлен работодателю. Как только рекрутер откроет его, статус обновится.",
  screening: "Команда изучает ваше резюме и опыт. Обычно этот этап занимает 1–3 рабочих дня.",
  interview_1: "Вас пригласили на первичное знакомство с рекрутером. Подготовьте короткий рассказ о себе.",
  interview_2: "Техническое интервью с командой или тимлидом — разбор задач, архитектуры и вашего опыта.",
  offer: "Поздравляем! Работодатель готов сделать предложение о работе.",
}

export function SeekerApplicationPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { getApplicationById, fetchApplicationById, withdrawById } = useApplications()
  const { approvedCompanies, findCompanyRecord } = useCompaniesStore()
  const { findJobById } = useJobsStore()
  const { resumes } = useResumesStore()
  const [withdrawOpen, setWithdrawOpen] = useState(false)
  const [loading, setLoading] = useState(() => !getApplicationById(id) && Boolean(id))
  const [actionError, setActionError] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    let active = true
    void fetchApplicationById(id)
      .catch((err) => {
        if (active) setActionError(getErrorMessage(err, "Не удалось загрузить отклик."))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [id, fetchApplicationById])

  const app = getApplicationById(id)

  if (loading && !app) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
        <div className="surface p-8 text-center text-sm text-muted-foreground">
          Загружаем отклик…
        </div>
      </div>
    )
  }

  if (!app) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 sm:px-6 sm:py-28">
        <div className="surface flex flex-col items-center p-8 text-center sm:p-12">
          <span className="grid size-14 place-items-center rounded-2xl bg-brand-soft text-brand-strong">
            <FileSearch className="size-7" />
          </span>
          <h1 className="mt-5 text-2xl font-bold tracking-tight sm:text-3xl">Отклик не найден</h1>
          <p className="mt-2 max-w-md text-sm text-muted-foreground sm:text-base">
            Возможно, вы уже отозвали этот отклик или ссылка устарела.
          </p>
          <Link
            to="/dashboard"
            className={cn(buttonVariants({ variant: "brand", size: "lg" }), "mt-7 rounded-xl")}
          >
            <ArrowLeft className="size-4" />
            К моим откликам
          </Link>
        </div>
      </div>
    )
  }

  const job = findJobById(app.jobId)
  const company =
    findCompanyRecord(job?.companyId)?.company ??
    approvedCompanies.find(
      (c) => c.name.trim().toLowerCase() === app.companyName.trim().toLowerCase()
    )

  const isRejected = app.status === "rejected"
  const isAccepted = app.status === "accepted"
  const meta = applicationStatusMeta[app.status]
  const stageIndex =
    typeof app.stageIndex === "number" ? app.stageIndex : defaultStageIndexForStatus(app.status)
  const currentStage = hiringStages[stageIndex] ?? hiringStages[0]

  const matchedResume =
    app.resumeDraft ??
    resumes.find((r) => r.title === app.resumeTitle)?.draft ??
    resumes[0]?.draft

  const handleConfirmWithdraw = async () => {
    setActionError(null)
    try {
      await withdrawById(app.id)
      setWithdrawOpen(false)
      navigate("/dashboard")
    } catch (err) {
      setActionError(getErrorMessage(err, "Не удалось отозвать отклик."))
      setWithdrawOpen(false)
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 pb-20 sm:px-6 sm:pt-12">
      {/* Breadcrumbs & back link */}
      <nav
        aria-label="Навигация"
        className="mb-5 flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground"
      >
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/dashboard" className="transition-colors hover:text-foreground">
            Личный кабинет
          </Link>
          <span aria-hidden>/</span>
          <Link to="/dashboard" className="transition-colors hover:text-foreground">
            Мои отклики
          </Link>
          <span aria-hidden>/</span>
          <span className="max-w-[240px] truncate text-foreground">{app.jobTitle}</span>
        </div>

        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 rounded-md text-brand-strong transition-colors outline-none hover:underline focus-visible:ring-3 focus-visible:ring-brand/30"
        >
          <ArrowLeft className="size-4" />
          К моим откликам
        </Link>
      </nav>

      {/* 1. Application Header */}
      {actionError && (
        <div
          role="alert"
          className="mb-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {actionError}
        </div>
      )}
      <header className="surface p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <Badge className={cn("rounded-lg border", meta.badgeClass)}>{meta.label}</Badge>
          {isAccepted && (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-[550] text-emerald-700">
              <CheckCircle2 className="size-3.5" />
              Оффер получен
            </span>
          )}
        </div>

        <div className="mt-5 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            <CompanyLogo company={company} className="size-14 shrink-0 rounded-2xl" />
            <div className="min-w-0">
              <h1 className="truncate text-2xl font-bold tracking-[-0.025em] text-slate-950 sm:text-3xl">
                {app.jobTitle}
              </h1>
              <p className="mt-0.5 text-sm text-muted-foreground sm:text-base">{app.companyName}</p>
              <p className="mt-1 text-xs text-slate-400">Отклик отправлен · {app.appliedAt}</p>
            </div>
          </div>

          <div className="flex w-full shrink-0 flex-wrap items-center gap-2.5 lg:w-auto">
            <Link
              to={`/jobs/${app.jobId}`}
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "rounded-xl border-slate-200 bg-white max-sm:flex-1"
              )}
            >
              Открыть вакансию
              <ArrowUpRight className="size-4" />
            </Link>
            {!isAccepted && (
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="rounded-xl border-rose-200 bg-white text-rose-600 hover:bg-rose-50 hover:text-rose-700 max-sm:flex-1"
                onClick={() => setWithdrawOpen(true)}
              >
                <Trash2 className="size-4" />
                Отозвать отклик
              </Button>
            )}
          </div>
        </div>

        {/* Clean 4-column facts strip */}
        <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-slate-200/70 pt-5 sm:grid-cols-4">
          <div>
            <dt className="text-[11px] tracking-wider text-slate-400 uppercase">Компания</dt>
            <dd className="mt-1 text-[15px] font-[550] text-slate-900">
              {company ? (
                <Link
                  to={`/companies/${company.id}`}
                  className="inline-flex items-center gap-1 hover:text-brand-strong"
                >
                  <Building2 className="size-3.5 shrink-0 text-brand/80" />
                  <span className="truncate">{app.companyName}</span>
                </Link>
              ) : (
                app.companyName
              )}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] tracking-wider text-slate-400 uppercase">Город</dt>
            <dd className="mt-1 inline-flex items-center gap-1 text-[15px] font-[550] text-slate-900">
              <MapPin className="size-3.5 shrink-0 text-brand/80" />
              <span>{app.city}</span>
            </dd>
          </div>
          <div>
            <dt className="text-[11px] tracking-wider text-slate-400 uppercase">Зарплата</dt>
            <dd className="mt-1 text-[15px] font-[550] text-slate-900 tabular-nums">
              {app.salaryText}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] tracking-wider text-slate-400 uppercase">Резюме</dt>
            <dd className="mt-1 truncate text-[15px] font-[550] text-slate-900" title={app.resumeTitle}>
              {app.resumeTitle}
            </dd>
          </div>
        </dl>
      </header>

      {/* 2. Read-only Hiring Roadmap */}
      <section className="surface mt-6 p-6 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs tracking-wider text-muted-foreground uppercase">
              Роадмап вашего отклика
            </p>
            <h2 className="mt-1 text-xl font-[550] tracking-tight sm:text-2xl">
              {isRejected ? "Отклик отклонён" : currentStage.label}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {isRejected
                ? "К сожалению, компания решила продолжить с другими кандидатами. Не останавливайтесь — в каталоге много подходящих ролей."
                : seekerStageAdvice[currentStage.id]}
            </p>
          </div>
        </div>

        <div className="mt-7 rounded-2xl border border-slate-200/80 bg-white px-4 py-7 sm:px-8">
          <HiringRoadmapTrack
            stageIndex={stageIndex}
            rejected={isRejected}
            stageDates={app.stageDates}
          />
        </div>

        {app.nextEvent && !isRejected && !isAccepted && (
          <div className="mt-5 flex items-center gap-3 rounded-2xl border border-sky-200/80 bg-sky-50/70 px-4 py-3.5 text-sm">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white text-brand shadow-2xs">
              <CalendarClock className="size-4" />
            </span>
            <div>
              <p className="text-xs text-muted-foreground">Ближайшее событие от работодателя</p>
              <p className="font-[550] text-slate-900">{app.nextEvent}</p>
            </div>
          </div>
        )}
      </section>

      {/* 3. Cover letter (if sent) */}
      {app.coverLetter && (
        <section className="surface mt-6 p-6 sm:p-8">
          <p className="text-xs tracking-wider text-muted-foreground uppercase">Ваш отклик</p>
          <h2 className="mt-1 text-xl font-[550] tracking-tight">Сопроводительное письмо</h2>
          <p className="mt-3 text-sm leading-relaxed wrap-anywhere whitespace-pre-line text-foreground/90 sm:text-base">
            {app.coverLetter}
          </p>
        </section>
      )}

      {/* 4. Sent resume */}
      {matchedResume && (
        <section className="surface mt-6 p-6 sm:p-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs tracking-wider text-muted-foreground uppercase">Документ</p>
              <h2 className="mt-1 text-xl font-[550] tracking-tight">Отправленное резюме</h2>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-1.5 text-xs text-slate-600">
              <FileText className="size-3.5 text-brand" />
              {app.resumeTitle}
            </span>
          </div>

          <ResumePreview draft={matchedResume} template="modern" />
        </section>
      )}

      {/* Withdraw confirmation dialog */}
      <Dialog open={withdrawOpen} onOpenChange={setWithdrawOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Отозвать отклик?</DialogTitle>
            <DialogDescription>
              Вы уверены, что хотите отозвать отклик на вакансию «{app.jobTitle}» в{" "}
              {app.companyName}?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="rounded-xl border-slate-200 bg-white"
              onClick={() => setWithdrawOpen(false)}
            >
              Отмена
            </Button>
            <Button
              type="button"
              size="lg"
              className="rounded-xl bg-rose-600 text-white hover:bg-rose-700"
              onClick={handleConfirmWithdraw}
            >
              Отозвать
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
