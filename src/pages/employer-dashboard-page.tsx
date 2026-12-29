import { useState } from "react"
import {
  AlertCircle,
  ArrowUpRight,
  Briefcase,
  Building2,
  Eye,
  Pause,
  Pencil,
  Play,
  Plus,
  Trash2,
  UserCheck,
  Users,
} from "lucide-react"
import { Link, useNavigate } from "react-router"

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
import { useAuth } from "@/features/auth/lib/auth-store"
import {
  companyModerationMeta,
  useCompaniesStore,
} from "@/features/companies/lib/companies-store"
import { HiringRoadmapTrack } from "@/features/employer/components/hiring-roadmap-track"
import { useCandidatesStore } from "@/features/employer/lib/candidates-store"
import { SelectField } from "@/features/jobs/components/filter-fields"
import { useJobsStore } from "@/features/jobs/lib/jobs-store"
import { getErrorMessage } from "@/lib/api-client"
import { cn } from "@/lib/utils"
import {
  applicationStatusMeta,
  type ApplicationStatus,
  type EmployerVacancy,
} from "@/types/dashboard"

export function EmployerDashboardPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { getEmployerCompanyRecord, employerError } = useCompaniesStore()
  const {
    getVacanciesForEmployer,
    toggleEmployerVacancy,
    deleteJob,
    error: jobsError,
  } = useJobsStore()
  const { candidates: allCandidates, error: candidatesError } = useCandidatesStore()
  const [statusFilter, setStatusFilter] = useState<"all" | ApplicationStatus>("all")
  const [vacancyFilter, setVacancyFilter] = useState<string>("all")
  const [deleteTarget, setDeleteTarget] = useState<EmployerVacancy | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  const employerCompanyRecord = getEmployerCompanyRecord(user)
  const employerCompanyName =
    employerCompanyRecord?.company.name ?? user?.companyName?.trim() ?? ""

  const vacancies = getVacanciesForEmployer(
    employerCompanyRecord?.company.id,
    employerCompanyName
  )

  const candidates = allCandidates

  const activeVacanciesCount = vacancies.filter((v) => v.active).length
  const totalViews = vacancies.reduce((acc, v) => acc + v.views, 0)
  const totalApps = candidates.length
  const interviewsCount = candidates.filter((c) => c.status === "interview").length

  const vacancyFilterOptions = Array.from(
    new Map(
      candidates.map((c) => {
        const key = c.jobId ?? `title:${c.vacancyTitle}`
        const liveTitle =
          (c.jobId ? vacancies.find((v) => v.jobId === c.jobId)?.title : undefined) ??
          c.vacancyTitle
        return [key, { value: key, label: liveTitle }]
      })
    ).values()
  )

  const filteredCandidates = candidates.filter((c) => {
    if (statusFilter !== "all" && c.status !== statusFilter) return false
    if (vacancyFilter !== "all") {
      const key = c.jobId ?? `title:${c.vacancyTitle}`
      if (key !== vacancyFilter) return false
    }
    return true
  })

  const activeCandidates = filteredCandidates.filter((c) => c.status !== "accepted")
  const completedCandidates = filteredCandidates.filter((c) => c.status === "accepted")

  const companyProfileId = employerCompanyRecord?.company.id ?? "my"
  const companyModMeta = employerCompanyRecord
    ? companyModerationMeta[employerCompanyRecord.moderationStatus]
    : null

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 pb-16 sm:px-6 sm:pt-12">
      {/* Header */}
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs tracking-wider text-muted-foreground uppercase">
              Кабинет работодателя
            </p>
            {companyModMeta ? (
              <Badge className={cn("rounded-lg border", companyModMeta.badgeClass)}>
                {companyModMeta.label}
              </Badge>
            ) : (
              <Badge className="rounded-lg border border-slate-200 bg-slate-100 text-slate-700">
                Профиль не заполнен
              </Badge>
            )}
          </div>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight sm:text-4xl">
            {employerCompanyRecord?.company.name ??
              user?.companyName ??
              user?.fullName ??
              "Ваша компания"}
          </h1>
          <p className="mt-1.5 max-w-xl text-sm text-muted-foreground">
            {user ? `${user.fullName} · ${user.email}` : "Управление вакансиями и откликами кандидатов"}
          </p>
        </div>

        <div className="flex w-full shrink-0 flex-wrap items-center gap-2.5 md:w-auto">
          <Link
            to="/employer/company/builder"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "rounded-xl border-slate-200 bg-white whitespace-nowrap max-sm:flex-1"
            )}
          >
            <Pencil className="size-4" />
            {employerCompanyRecord ? "Редактор профиля" : "Создать профиль"}
          </Link>
          {employerCompanyRecord && (
            <Link
              to={`/companies/${companyProfileId}`}
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "rounded-xl border-slate-200 bg-white whitespace-nowrap max-sm:flex-1"
              )}
            >
              <Building2 className="size-4" />
              Профиль компании
            </Link>
          )}
          <Link
            to="/employer/jobs/new"
            className={cn(
              buttonVariants({ variant: "brand", size: "lg" }),
              "rounded-xl whitespace-nowrap max-sm:w-full"
            )}
          >
            <Plus className="size-4" />
            Создать вакансию
          </Link>
        </div>
      </div>

      {/* Moderation alerts for employer */}
      {(actionError || employerError || jobsError || candidatesError) && (
        <div
          role="alert"
          className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700"
        >
          {actionError || employerError || jobsError || candidatesError}
        </div>
      )}
      {!employerCompanyRecord && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sky-200 bg-sky-50/70 px-5 py-4 text-sm">
          <div>
            <p className="font-[550] text-slate-900">Профиль компании ещё не создан</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Заполните конструктор профиля и отправьте на модерацию, чтобы компания появилась в
              каталоге Upward.
            </p>
          </div>
          <Link
            to="/employer/company/builder"
            className={cn(buttonVariants({ variant: "brand", size: "sm" }), "rounded-xl text-xs")}
          >
            Заполнить профиль
          </Link>
        </div>
      )}

      {employerCompanyRecord?.moderationStatus === "rejected" && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-800">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 size-4 shrink-0 text-rose-600" />
            <div>
              <p className="font-[550]">Профиль компании возвращён модератором на доработку</p>
              {employerCompanyRecord.moderationComment && (
                <p className="mt-0.5 text-xs text-rose-700">
                  {employerCompanyRecord.moderationComment}
                </p>
              )}
            </div>
          </div>
          <Link
            to="/employer/company/builder"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "rounded-xl border-rose-200 bg-white text-xs text-rose-700 hover:bg-rose-100"
            )}
          >
            Исправить в конструкторе
          </Link>
        </div>
      )}

      {/* Stats */}
      <dl className="mt-7 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {[
          { icon: Briefcase, label: "Активные вакансии", value: activeVacanciesCount, accent: false },
          { icon: Users, label: "Отклики", value: totalApps, accent: true },
          { icon: Eye, label: "Просмотры", value: totalViews, accent: false },
          { icon: UserCheck, label: "На собеседовании", value: interviewsCount, accent: false },
        ].map(({ icon: Icon, label, value, accent }) => (
          <div key={label} className="surface rounded-2xl p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <dt className="text-xs text-muted-foreground sm:text-sm">{label}</dt>
              <span className="grid size-8 place-items-center rounded-lg bg-brand-soft text-brand-strong">
                <Icon className="size-4" />
              </span>
            </div>
            <dd
              className={cn(
                "mt-2 text-2xl font-bold tracking-tight sm:text-3xl",
                accent ? "text-brand-strong" : "text-foreground"
              )}
            >
              {value}
            </dd>
          </div>
        ))}
      </dl>

      {/* Stacked full-width sections */}
      <div className="mt-8 space-y-8">
        {/* 1. Large full-width section: Отклики и кандидаты + Roadmap */}
        <section className="surface p-6 sm:p-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs tracking-wider text-muted-foreground uppercase">Воронка найма</p>
              <h2 className="mt-1 text-2xl font-[550] tracking-tight">Отклики и кандидаты</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Откройте карточку кандидата, чтобы посмотреть его резюме и управлять этапами собеседований.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:flex lg:items-end">
              <SelectField
                className="lg:w-48"
                label="Этап"
                value={statusFilter === "all" ? "" : statusFilter}
                onChange={(v) => setStatusFilter((v || "all") as "all" | ApplicationStatus)}
                placeholder="Все этапы"
                options={[
                  { value: "sent", label: "Новые" },
                  { value: "reviewing", label: "Скрининг" },
                  { value: "interview", label: "Интервью" },
                  { value: "accepted", label: "Оффер" },
                  { value: "rejected", label: "Отклонённые" },
                ]}
              />

              <SelectField
                className="lg:w-60"
                label="Вакансия"
                value={vacancyFilter === "all" ? "" : vacancyFilter}
                onChange={(v) => setVacancyFilter(v || "all")}
                placeholder="Все вакансии"
                options={vacancyFilterOptions}
              />
            </div>
          </div>

          {activeCandidates.length > 0 ? (
            <ul className="mt-6 space-y-4">
              {activeCandidates.map((cand) => {
                const meta = applicationStatusMeta[cand.status]
                const isRejected = cand.status === "rejected"

                return (
                  <li
                    key={cand.id}
                    onClick={() => navigate(`/employer/candidates/${cand.id}`)}
                    className="group cursor-pointer rounded-2xl border border-slate-200/80 bg-white p-5 transition-colors hover:border-sky-300 sm:p-6"
                  >
                    {/* Clean top row: Name, specialty & vacancy on left, status badge on top-right */}
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0">
                        <h3 className="text-lg font-[550] tracking-tight text-slate-950 transition-colors group-hover:text-brand-strong">
                          {cand.name}
                        </h3>

                        <p className="mt-0.5 truncate text-sm text-muted-foreground">
                          {cand.resume?.title ?? cand.role}
                        </p>

                        <div className="mt-2.5">
                          <span className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-sky-200/80 bg-sky-50/70 px-2.5 py-1 text-xs text-slate-700">
                            <Briefcase className="size-3.5 shrink-0 text-brand" />
                            <span className="text-slate-500">Вакансия:</span>
                            <span className="truncate font-[550] text-slate-900">
                              {cand.vacancyTitle}
                            </span>
                          </span>
                        </div>
                      </div>

                      <Badge className={cn("shrink-0 self-start rounded-lg border", meta.badgeClass)}>
                        {meta.label}
                      </Badge>
                    </div>

                    {/* Clean Hiring Roadmap strip */}
                    <div className="mt-5 border-t border-slate-100 pt-5">
                      <HiringRoadmapTrack
                        stageIndex={cand.stageIndex}
                        rejected={isRejected}
                        compact
                      />
                    </div>
                  </li>
                )
              })}
            </ul>
          ) : (
            completedCandidates.length === 0 && (
              <p className="mt-6 rounded-2xl border border-dashed py-10 text-center text-sm text-muted-foreground">
                Кандидатов с выбранными фильтрами пока нет.
              </p>
            )
          )}

          {/* Completed / archived applications (read-only) */}
          {completedCandidates.length > 0 && (
            <div className="mt-8 border-t border-slate-200/70 pt-6">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs tracking-wider text-muted-foreground uppercase">Архив</p>
                  <h3 className="mt-0.5 text-lg font-[550] text-slate-700">
                    Завершённые отклики ({completedCandidates.length})
                  </h3>
                </div>
                <span className="text-xs text-muted-foreground">Только просмотр</span>
              </div>

              <ul className="mt-4 space-y-3">
                {completedCandidates.map((cand) => (
                  <li
                    key={cand.id}
                    onClick={() => navigate(`/employer/candidates/${cand.id}`)}
                    className="group flex cursor-pointer flex-col gap-3 rounded-2xl border border-slate-200/70 bg-slate-50/70 p-4 transition-colors hover:border-slate-300 hover:bg-white sm:flex-row sm:items-center sm:justify-between sm:p-5"
                  >
                    <div className="min-w-0">
                      <h4 className="text-base font-[550] text-slate-800 group-hover:text-brand-strong">
                        {cand.name}
                      </h4>
                      <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
                        {cand.resume?.title ?? cand.role}
                        <span className="mx-2 text-slate-300">·</span>
                        <span className="text-slate-500">Вакансия: </span>
                        <span className="font-[550] text-slate-800">{cand.vacancyTitle}</span>
                      </p>
                    </div>

                    <Badge className="shrink-0 self-start rounded-lg border border-emerald-200/80 bg-emerald-50 text-emerald-700 sm:self-center">
                      Завершён · Принят
                    </Badge>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* 2. Full-width section below: Вакансии компании */}
        <section className="surface p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs tracking-wider text-muted-foreground uppercase">Публикации</p>
              <h2 className="mt-1 text-2xl font-[550] tracking-tight">Вакансии компании</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Управление активными и приостановленными позициями
              </p>
            </div>
            <Link
              to="/employer/jobs/new"
              className={cn(
                buttonVariants({ variant: "outline", size: "default" }),
                "rounded-xl border-sky-200 bg-white"
              )}
            >
              <Plus className="size-4" />
              Новая вакансия
            </Link>
          </div>

          {vacancies.length > 0 ? (
            <ul className="mt-6 grid gap-4 md:grid-cols-2">
              {vacancies.map((v) => {
                const realAppsCount = candidates.filter(
                  (c) => (v.jobId && c.jobId === v.jobId) || c.vacancyTitle === v.title
                ).length

                return (
                  <li
                    key={v.id}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 transition-colors hover:border-sky-300"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        {v.jobId ? (
                          <Link
                            to={`/jobs/${v.jobId}`}
                            className="inline-flex items-center gap-1 text-base font-[550] text-foreground hover:text-brand-strong"
                          >
                            <span className="truncate">{v.title}</span>
                            <ArrowUpRight className="size-4 shrink-0 text-muted-foreground" />
                          </Link>
                        ) : (
                          <p className="truncate text-base font-[550] text-foreground">{v.title}</p>
                        )}
                        <p className="mt-1 text-sm text-muted-foreground">
                          {v.city} · {v.format} · {v.salaryText}
                        </p>
                      </div>
                      <Badge
                        key={v.active ? "active" : "paused"}
                        variant={v.active ? "brand" : "outline"}
                        className="inline-morph"
                      >
                        {v.active ? "Активна" : "Пауза"}
                      </Badge>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3.5 text-xs text-muted-foreground">
                      <div className="flex items-center gap-4">
                        <span className="inline-flex items-center gap-1">
                          <Eye className="size-3.5" />
                          {v.views} просмотров
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Users className="size-3.5" />
                          {realAppsCount} откликов
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        {v.jobId && (
                          <>
                            <Link
                              to={`/employer/jobs/${v.jobId}/edit`}
                              className="inline-flex items-center gap-1 text-slate-600 hover:text-brand-strong"
                            >
                              <Pencil className="size-3.5" />
                              Изменить
                            </Link>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(v)}
                              className="inline-flex items-center gap-1 text-slate-500 hover:text-destructive"
                            >
                              <Trash2 className="size-3.5" />
                              Удалить
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={async () => {
                            setActionError(null)
                            try {
                              await toggleEmployerVacancy(v.id, !v.active)
                            } catch (err) {
                              setActionError(getErrorMessage(err, "Не удалось обновить статус вакансии."))
                            }
                          }}
                          className="inline-flex items-center gap-1 text-brand-strong hover:underline"
                        >
                          <span
                            key={v.active ? "pause" : "play"}
                            className="inline-morph inline-flex items-center gap-1"
                          >
                            {v.active ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
                            {v.active ? "На паузу" : "Активировать"}
                          </span>
                        </button>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          ) : (
            <div className="mt-6 rounded-2xl border border-dashed py-10 text-center">
              <p className="text-sm text-muted-foreground">
                У компании пока нет опубликованных вакансий.
              </p>
              <Link
                to="/employer/jobs/new"
                className={cn(buttonVariants({ variant: "brand", size: "default" }), "mt-4 rounded-xl")}
              >
                <Plus className="size-4" />
                Создать первую вакансию
              </Link>
            </div>
          )}
        </section>
      </div>

      {/* Confirm delete vacancy dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null)
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Удалить вакансию?</DialogTitle>
            <DialogDescription>
              Вакансия «{deleteTarget?.title}» будет удалена из каталога и кабинета компании.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="rounded-xl border-slate-200 bg-white"
              onClick={() => setDeleteTarget(null)}
            >
              Отмена
            </Button>
            <Button
              type="button"
              size="lg"
              className="rounded-xl bg-rose-600 text-white hover:bg-rose-700"
              onClick={async () => {
                if (deleteTarget?.jobId) {
                  setActionError(null)
                  try {
                    await deleteJob(deleteTarget.jobId)
                  } catch (err) {
                    setActionError(getErrorMessage(err, "Не удалось удалить вакансию."))
                  }
                }
                setDeleteTarget(null)
              }}
            >
              Удалить
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
