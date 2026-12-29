import { useEffect, useState } from "react"
import { AlertCircle, ArrowLeft, Check, FileSearch } from "lucide-react"
import { Link, useNavigate, useParams } from "react-router"

import { Button, buttonVariants } from "@/components/ui/button"
import { useApplications } from "@/features/applications/lib/applications-store"
import { useAuth } from "@/features/auth/lib/auth-store"
import { useCompaniesStore } from "@/features/companies/lib/companies-store"
import { useFavorites } from "@/features/favorites/lib/favorites-store"
import { ApplyDialog, type SubmittedApplication } from "@/features/jobs/components/apply-dialog"
import { EmployerCard } from "@/features/jobs/components/employer-card"
import { JobDetailHeader } from "@/features/jobs/components/job-detail-header"
import { JobDetailSections, JobOverviewCard } from "@/features/jobs/components/job-detail-sections"
import { JobLocationMap } from "@/features/jobs/components/job-location-map"
import { SimilarJobs } from "@/features/jobs/components/similar-jobs"
import { useJobsStore } from "@/features/jobs/lib/jobs-store"
import { ApiError, getErrorMessage } from "@/lib/api-client"
import { formatSalary } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { Company, Job } from "@/types/job"

export function JobDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { findJobById, fetchJobDetail, recordJobView } = useJobsStore()
  const cachedJob = findJobById(id)

  const [loading, setLoading] = useState(!cachedJob && Boolean(id))
  const [error, setError] = useState<string | null>(null)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    if (!id) return
    let active = true

    void fetchJobDetail(id)
      .then((bundle) => {
        if (!active) return
        setError(null)
        if (!bundle) {
          setNotFound(true)
        } else {
          setNotFound(false)
          recordJobView(id)
        }
      })
      .catch((err) => {
        if (!active) return
        if (err instanceof ApiError && err.status === 404) {
          setNotFound(true)
        } else {
          setError(getErrorMessage(err, "Не удалось загрузить вакансию."))
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [id, fetchJobDetail, recordJobView])

  const job = findJobById(id)

  if (loading && !job) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="surface p-8 text-center text-sm text-muted-foreground">
          Загружаем вакансию…
        </div>
      </div>
    )
  }

  if (error && !job) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 sm:px-6 sm:py-28">
        <div className="surface flex flex-col items-center rounded-2xl px-6 py-14 text-center sm:px-10">
          <AlertCircle className="size-10 text-rose-500" />
          <h1 className="mt-4 text-2xl font-bold tracking-tight">Не удалось загрузить вакансию</h1>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">{error}</p>
          <Link
            to="/jobs"
            className={cn(buttonVariants({ variant: "brand", size: "lg" }), "mt-6 rounded-xl")}
          >
            <ArrowLeft className="size-4" />
            Все вакансии
          </Link>
        </div>
      </div>
    )
  }

  if (!job || notFound) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 sm:px-6 sm:py-28">
        <div className="surface flex flex-col items-center rounded-2xl px-6 py-14 text-center sm:px-10">
          <span className="grid size-14 place-items-center rounded-2xl bg-brand-soft text-brand-strong">
            <FileSearch className="size-7" />
          </span>
          <h1 className="mt-5 text-2xl font-bold tracking-tight sm:text-3xl">Вакансия не найдена</h1>
          <p className="mt-2 max-w-md text-sm text-muted-foreground sm:text-base">
            Возможно, она уже закрыта или ссылка устарела. Посмотрите другие актуальные предложения в каталоге.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              to="/jobs"
              className={cn(buttonVariants({ variant: "brand", size: "lg" }), "rounded-xl")}
            >
              <ArrowLeft className="size-4" />
              Все вакансии
            </Link>
            <Link
              to="/"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "rounded-xl border-sky-200 bg-white"
              )}
            >
              На главную
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return <JobDetailContent key={job.id} job={job} />
}

function JobDetailContent({ job }: { job: Job }) {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { collections, getFavorite, saveFavorite, removeFavorite } = useFavorites()
  const { getApplicationByJobId, submitApplication, withdrawByJobId } = useApplications()
  const { getJobDetails, isJobActive, allJobs } = useJobsStore()
  const { findCompanyRecord, approvedCompanies, getEmployerCompanyRecord } = useCompaniesStore()

  const isEmployerViewer = user?.role === "employer"
  const isAdminViewer = user?.role === "admin"
  const isNonSeekerViewer = isEmployerViewer || isAdminViewer
  const paused = !isJobActive(job.id)
  const employerRecord = getEmployerCompanyRecord(user)
  const canEdit = Boolean(
    isEmployerViewer &&
      employerRecord &&
      (job.companyId === employerRecord.company.id ||
        job.companyName.trim().toLowerCase() === employerRecord.company.name.trim().toLowerCase())
  )

  const existingFavorite = getFavorite(job.id)
  const saved = Boolean(existingFavorite)
  const storedApp = getApplicationByJobId(job.id)
  const application: SubmittedApplication | null = storedApp
    ? {
        resumeId: storedApp.resumeId,
        resumeTitle: storedApp.resumeTitle,
        coverLetter: storedApp.coverLetter ?? "",
        submittedAt: storedApp.appliedAt,
      }
    : null

  const [applyOpen, setApplyOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)

  const details = getJobDetails(job)
  const companyJobsCount = allJobs.filter(
    (j) =>
      j.companyId === job.companyId ||
      j.companyName.trim().toLowerCase() === job.companyName.trim().toLowerCase()
  ).length
  const matchedCompany =
    findCompanyRecord(job.companyId)?.company ??
    approvedCompanies.find((c) => c.id === job.companyId)
  const company: Company = matchedCompany
    ? { ...matchedCompany, openJobs: companyJobsCount || matchedCompany.openJobs }
    : {
        id: job.companyId,
        name: job.companyName,
        industry: "Технологии и разработка",
        city: job.city,
        openJobs: companyJobsCount || 1,
        rating: 4.8,
        description: `Компания ${job.companyName} — открытые позиции и подробности о команде в профиле работодателя.`,
        hue: 215,
      }

  const handleOpenApply = () => {
    if (!user) {
      navigate(`/login?next=${encodeURIComponent(`/jobs/${job.id}`)}`)
      return
    }
    if (isNonSeekerViewer || paused) return
    setActionError(null)
    setApplyOpen(true)
  }

  const handleToggleFavorite = async () => {
    if (!user) {
      navigate(`/login?next=${encodeURIComponent(`/jobs/${job.id}`)}`)
      return
    }
    if (isNonSeekerViewer) return
    setActionError(null)
    try {
      if (saved) {
        await removeFavorite(job.id)
      } else {
        await saveFavorite(job.id, collections[0] ?? "Приоритетные", "")
      }
    } catch (err) {
      setActionError(getErrorMessage(err, "Не удалось обновить избранное."))
    }
  }

  const handleShare = () => {
    const url = window.location.href
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(url).catch(() => undefined)
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2000)
  }

  const handleSubmitApplication = async (app: SubmittedApplication) => {
    await submitApplication(job, app)
  }

  const handleWithdrawApplication = async () => {
    setActionError(null)
    try {
      await withdrawByJobId(job.id)
    } catch (err) {
      setActionError(getErrorMessage(err, "Не удалось отозвать отклик."))
    }
  }

  const applied = Boolean(application)

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 pb-24 sm:px-6 sm:pt-12 lg:pb-8">
      {/* Breadcrumbs & back link */}
      <nav
        aria-label="Навигация"
        className="mb-5 flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground"
      >
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/" className="transition-colors hover:text-foreground">
            Главная
          </Link>
          <span aria-hidden>/</span>
          <Link to="/jobs" className="transition-colors hover:text-foreground">
            Вакансии
          </Link>
          <span aria-hidden>/</span>
          <span className="max-w-[220px] truncate text-foreground sm:max-w-xs">{job.title}</span>
        </div>

        <Link
          to="/jobs"
          className="inline-flex items-center gap-1.5 rounded-md text-brand-strong transition-colors outline-none hover:underline focus-visible:ring-3 focus-visible:ring-brand/30"
        >
          <ArrowLeft className="size-4" />
          К списку вакансий
        </Link>
      </nav>

      {actionError && (
        <div
          role="alert"
          className="mb-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {actionError}
        </div>
      )}

      {/* 1. Full-width main job header (with actions inside) */}
      <JobDetailHeader
        job={job}
        applied={applied}
        saved={saved}
        copied={copied}
        paused={paused}
        isEmployerViewer={isEmployerViewer}
        isAdminViewer={isAdminViewer}
        canEdit={canEdit}
        onApply={handleOpenApply}
        onToggleSave={() => void handleToggleFavorite()}
        onShare={handleShare}
      />

      {/* 2. Side-by-side: About Job ("О вакансии") on the left, About Company ("О компании") on the right */}
      <div
        className={cn(
          "mt-6 grid items-stretch gap-6 lg:gap-8",
          company && "lg:grid-cols-[minmax(0,1fr)_360px]"
        )}
      >
        <JobOverviewCard details={details} />
        {company && <EmployerCard company={company} />}
      </div>

      {/* 3. Full-width duties, requirements, benefits & skills */}
      <div className="mt-6">
        <JobDetailSections job={job} details={details} />
      </div>

      {/* 4. Office location on interactive map */}
      <JobLocationMap job={job} />

      {/* Similar jobs */}
      <SimilarJobs job={job} />

      {/* Mobile sticky bottom CTA bar */}
      {!isNonSeekerViewer && !paused && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-sky-200/80 bg-white/92 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-[0_-8px_24px_-12px_rgba(2,132,199,0.2)] backdrop-blur-xl lg:hidden">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-sm text-foreground">
                {formatSalary(job.salaryFrom, job.salaryTo, job.currency)}
              </p>
              <p className="truncate text-xs text-muted-foreground">{job.companyName}</p>
            </div>
            <Button
              variant={applied ? "secondary" : "brand"}
              size="lg"
              className="shrink-0 rounded-xl"
              onClick={handleOpenApply}
            >
              {applied ? (
                <>
                  <Check className="size-4 text-emerald-600" />
                  Отклик отправлен
                </>
              ) : (
                "Откликнуться"
              )}
            </Button>
          </div>
        </div>
      )}

      {/* Apply modal dialog */}
      <ApplyDialog
        job={job}
        open={applyOpen}
        onOpenChange={setApplyOpen}
        application={application}
        onSubmit={handleSubmitApplication}
        onWithdraw={handleWithdrawApplication}
      />
    </div>
  )
}
