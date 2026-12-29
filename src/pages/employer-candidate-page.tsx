import { useEffect, useState } from "react"
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  FileText,
  Lock,
  MapPin,
  MessageSquare,
  Sparkles,
  UserSearch,
} from "lucide-react"
import { Link, useParams } from "react-router"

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
import { Input } from "@/components/ui/input"
import { HiringRoadmapTrack } from "@/features/employer/components/hiring-roadmap-track"
import { useCandidatesStore } from "@/features/employer/lib/candidates-store"
import { useJobsStore } from "@/features/jobs/lib/jobs-store"
import { ResumePreview } from "@/features/resumes/components/resume-preview"
import { getErrorMessage } from "@/lib/api-client"
import { cn } from "@/lib/utils"
import {
  applicationStatusMeta,
  hiringStages,
  type EmployerCandidate,
} from "@/types/dashboard"
import type { ResumeDraft } from "@/types/resume"

function toResumeDraft(candidate: EmployerCandidate): ResumeDraft {
  const [firstName = "", ...rest] = candidate.name.trim().split(/\s+/)
  const lastName = rest.join(" ")
  const r = candidate.resume

  return {
    firstName,
    lastName,
    city: candidate.city,
    email: candidate.email ?? "",
    phone: "+7 (777) 000-00-00",
    telegram: candidate.telegram ?? "",
    desiredRole: r?.title ?? candidate.role,
    desiredSalary: candidate.salaryExpectation ?? "",
    totalExperience: candidate.experience,
    workFormat: candidate.city === "Удалённо" ? "Удалённо" : "Гибрид или удалённо",
    employment: "Полная занятость",
    about: r?.about ?? `${candidate.role} · ${candidate.experience}.`,
    skills: candidate.skills,
    experience:
      r?.experience.map((exp, idx) => ({
        id: `exp-${idx}`,
        company: exp.company,
        role: exp.role,
        period: exp.period,
        description: exp.summary,
      })) ?? [],
    education:
      r?.education.map((edu, idx) => ({
        id: `edu-${idx}`,
        institution: edu.institution,
        degree: edu.degree,
        year: edu.year,
      })) ?? [],
    languages:
      r?.languages.map((lang, idx) => ({
        id: `lang-${idx}`,
        name: lang.name,
        level: lang.level,
      })) ?? [],
    extras:
      r?.links?.map((link, idx) => ({
        id: `ext-${idx}`,
        type: "Портфолио" as const,
        title: link.label,
        link: link.url,
      })) ?? [],
  }
}

function pluralRu(n: number, one: string, few: string, many: string): string {
  const m10 = n % 10
  const m100 = n % 100
  if (m10 === 1 && m100 !== 11) return `${n} ${one}`
  if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return `${n} ${few}`
  return `${n} ${many}`
}

function computeExperienceLabel(draft: ResumeDraft, fallback: string): string {
  // 1. Prefer explicit experience chosen by the candidate in their resume
  const explicit = draft.totalExperience?.trim()
  if (explicit) return explicit

  // 2. Otherwise sum merged non-overlapping intervals (handles career gaps & parallel jobs)
  if (draft.experience.length === 0) return "Без опыта"

  const now = new Date()
  const nowMonths = now.getFullYear() * 12 + now.getMonth()
  const intervals: [number, number][] = []

  for (const exp of draft.experience) {
    const years = exp.period.match(/\d{4}/g)?.map(Number) ?? []
    if (years.length === 0) continue
    const startMonth = years[0] * 12
    const endMonth =
      years.length >= 2
        ? years[1] * 12
        : /настоящее|сейчас|н\.в\./i.test(exp.period)
          ? nowMonths
          : startMonth + 12
    if (endMonth > startMonth) {
      intervals.push([startMonth, endMonth])
    }
  }

  if (intervals.length === 0) return fallback

  // Merge overlapping intervals so gaps aren't counted and parallel jobs aren't double-counted
  intervals.sort((a, b) => a[0] - b[0])
  const merged: [number, number][] = [intervals[0]]
  for (let i = 1; i < intervals.length; i++) {
    const prev = merged[merged.length - 1]
    const curr = intervals[i]
    if (curr[0] <= prev[1]) {
      prev[1] = Math.max(prev[1], curr[1])
    } else {
      merged.push(curr)
    }
  }

  const totalMonths = merged.reduce((sum, [s, e]) => sum + (e - s), 0)
  if (totalMonths < 12) {
    return totalMonths <= 0 ? "Менее 1 года" : `${totalMonths} мес.`
  }
  const years = Math.floor(totalMonths / 12)
  const remMonths = totalMonths % 12
  const yearsLabel = pluralRu(years, "год", "года", "лет")
  return remMonths >= 2 ? `${yearsLabel} ${remMonths} мес.` : yearsLabel
}

function computeSkillMatch(
  resumeSkills: string[],
  jobSkills: string[] | undefined,
  fallbackPct: number
): { pct: number; detail: string } {
  if (!jobSkills || jobSkills.length === 0) {
    return { pct: fallbackPct, detail: `${fallbackPct}% по навыкам` }
  }
  const normalizedResume = resumeSkills.map((s) => s.toLowerCase())
  const matched = jobSkills.filter((js) => {
    const target = js.toLowerCase()
    return normalizedResume.some((rs) => rs.includes(target) || target.includes(rs))
  }).length
  const pct = Math.round((matched / jobSkills.length) * 100)
  return {
    pct,
    detail: `${pct}% (${matched} из ${jobSkills.length} навыков)`,
  }
}

export function EmployerCandidatePage() {
  const { id } = useParams<{ id: string }>()
  const { findCandidateById, fetchCandidateById, updateCandidate } = useCandidatesStore()
  const { findJobById } = useJobsStore()
  const [pendingStageIndex, setPendingStageIndex] = useState<number | null>(null)
  const [loading, setLoading] = useState(() => !findCandidateById(id) && Boolean(id))
  const [actionError, setActionError] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    let active = true
    void fetchCandidateById(id)
      .catch((err) => {
        if (active) setActionError(getErrorMessage(err, "Не удалось загрузить кандидата."))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [id, fetchCandidateById])

  const candidate = findCandidateById(id)
  const [nextEventDraft, setNextEventDraft] = useState<string | null>(null)
  const [notesDraft, setNotesDraft] = useState<string | null>(null)
  const nextEventValue = nextEventDraft ?? candidate?.nextEvent ?? ""
  const notesValue = notesDraft ?? candidate?.notes ?? ""

  if (loading && !candidate) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
        <div className="surface p-8 text-center text-sm text-muted-foreground">
          Загружаем карточку кандидата…
        </div>
      </div>
    )
  }

  if (!candidate) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 sm:px-6 sm:py-28">
        <div className="surface flex flex-col items-center p-8 text-center sm:p-12">
          <span className="grid size-14 place-items-center rounded-2xl bg-brand-soft text-brand-strong">
            <UserSearch className="size-7" />
          </span>
          <h1 className="mt-5 text-2xl font-bold tracking-tight sm:text-3xl">Отклик не найден</h1>
          <p className="mt-2 max-w-md text-sm text-muted-foreground sm:text-base">
            Возможно, карточка кандидата была удалена или ссылка устарела.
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

  const isRejected = candidate.status === "rejected"
  const isCompleted = candidate.status === "accepted"
  const meta = applicationStatusMeta[candidate.status]
  const currentStage = hiringStages[candidate.stageIndex] ?? hiringStages[0]
  const canAdvance = !isRejected && !isCompleted && candidate.stageIndex < hiringStages.length - 1

  const requestStageChange = (nextIndex: number) => {
    if (isCompleted) return
    if (nextIndex === candidate.stageIndex && !isRejected) return
    setPendingStageIndex(nextIndex)
  }

  const confirmStageChange = async () => {
    if (pendingStageIndex === null) return
    const stage = hiringStages[pendingStageIndex]
    if (!stage) return
    setActionError(null)
    try {
      await updateCandidate(candidate.id, {
        stageIndex: pendingStageIndex,
        status: stage.mappedStatus,
        stageDates: {
          ...candidate.stageDates,
          [stage.id]: candidate.stageDates?.[stage.id] ?? "Сегодня",
        },
      })
      setPendingStageIndex(null)
    } catch (err) {
      setActionError(getErrorMessage(err, "Не удалось обновить этап кандидата."))
      setPendingStageIndex(null)
    }
  }

  const pendingStage =
    pendingStageIndex !== null ? hiringStages[pendingStageIndex] ?? null : null

  const handleToggleReject = async () => {
    setActionError(null)
    try {
      if (isRejected) {
        const stage = hiringStages[candidate.stageIndex] ?? hiringStages[0]
        await updateCandidate(candidate.id, { status: stage.mappedStatus })
      } else {
        await updateCandidate(candidate.id, { status: "rejected" })
      }
    } catch (err) {
      setActionError(getErrorMessage(err, "Не удалось обновить статус кандидата."))
    }
  }

  const handleSaveNotesField = async (patch: { nextEvent?: string; notes?: string }) => {
    setActionError(null)
    try {
      await updateCandidate(candidate.id, patch)
    } catch (err) {
      setActionError(getErrorMessage(err, "Не удалось сохранить изменения."))
    }
  }

  const initials = candidate.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("")

  const resumeDraft = toResumeDraft(candidate)
  const targetJob = findJobById(candidate.jobId)
  const computedExperience = computeExperienceLabel(resumeDraft, candidate.experience)
  const skillMatch = computeSkillMatch(resumeDraft.skills, targetJob?.skills, candidate.match)

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 pb-20 sm:px-6 sm:pt-12">
      {/* Breadcrumbs & back link */}
      <nav
        aria-label="Навигация"
        className="mb-5 flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground"
      >
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/employer" className="transition-colors hover:text-foreground">
            Кабинет компании
          </Link>
          <span aria-hidden>/</span>
          <Link to="/employer" className="transition-colors hover:text-foreground">
            Отклики и кандидаты
          </Link>
          <span aria-hidden>/</span>
          <span className="text-foreground">{candidate.name}</span>
        </div>

        <Link
          to="/employer"
          className="inline-flex items-center gap-1.5 rounded-md text-brand-strong transition-colors outline-none hover:underline focus-visible:ring-3 focus-visible:ring-brand/30"
        >
          <ArrowLeft className="size-4" />
          К списку откликов
        </Link>
      </nav>

      {/* 1. Candidate Header */}
      {actionError && (
        <div
          role="alert"
          className="mb-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {actionError}
        </div>
      )}
      <header className="surface p-6 sm:p-8">
        {/* Top meta row */}
        <div className="flex flex-wrap items-center gap-2">
          <Badge
            key={candidate.status}
            className={cn("inline-morph rounded-lg border", meta.badgeClass)}
          >
            {meta.label}
          </Badge>
        </div>

        {/* Identity & actions */}
        <div className="mt-5 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            <span
              aria-hidden
              className="grid size-14 shrink-0 place-items-center rounded-2xl bg-brand-soft text-lg font-semibold tracking-tight text-brand-strong"
            >
              {initials}
            </span>
            <div className="min-w-0">
              <h1 className="truncate text-2xl font-bold tracking-[-0.025em] text-slate-950 sm:text-3xl">
                {candidate.name}
              </h1>
              {candidate.jobId ? (
                <Link
                  to={`/jobs/${candidate.jobId}`}
                  className="group mt-1 inline-flex max-w-full items-center gap-1.5 text-xl font-bold tracking-[-0.02em] text-slate-900 transition-colors outline-none hover:text-brand-strong sm:text-2xl"
                >
                  <span className="truncate">{candidate.vacancyTitle}</span>
                  <ArrowUpRight className="size-5 shrink-0 text-slate-400 transition-colors group-hover:text-brand-strong" />
                </Link>
              ) : (
                <p className="mt-1 truncate text-xl font-bold tracking-[-0.02em] text-slate-900 sm:text-2xl">
                  {candidate.vacancyTitle}
                </p>
              )}
              <p className="mt-1 text-xs text-slate-400">Отклик · {candidate.appliedAt}</p>
            </div>
          </div>

          <div className="flex w-full shrink-0 flex-wrap items-center gap-2.5 lg:w-auto">
            {isCompleted ? (
              <span className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-sm font-[550] text-emerald-700">
                <CheckCircle2 className="size-4" />
                Отклик завершён · Принят
              </span>
            ) : (
              <>
                {canAdvance && (
                  <Button
                    type="button"
                    variant="brand"
                    size="lg"
                    className="rounded-xl max-sm:flex-1"
                    onClick={() => requestStageChange(candidate.stageIndex + 1)}
                  >
                    Перевести: {hiringStages[candidate.stageIndex + 1].shortLabel}
                    <ArrowRight className="size-4" />
                  </Button>
                )}
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  className={cn(
                    "rounded-xl bg-white max-sm:flex-1",
                    isRejected
                      ? "border-sky-200 text-brand-strong"
                      : "border-rose-200 text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                  )}
                  onClick={handleToggleReject}
                >
                  {isRejected ? "Вернуть в воронку" : "Отклонить"}
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Clean 4-column facts strip (derived from attached resume & vacancy) */}
        <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-slate-200/70 pt-5 sm:grid-cols-4">
          <div>
            <dt className="text-[11px] tracking-wider text-slate-400 uppercase">Опыт</dt>
            <dd className="mt-1 text-[15px] font-[550] text-slate-900">{computedExperience}</dd>
          </div>
          <div>
            <dt className="text-[11px] tracking-wider text-slate-400 uppercase">Город</dt>
            <dd className="mt-1 inline-flex items-center gap-1 text-[15px] font-[550] text-slate-900">
              <MapPin className="size-3.5 shrink-0 text-brand/80" />
              <span>{resumeDraft.city}</span>
            </dd>
          </div>
          <div>
            <dt className="text-[11px] tracking-wider text-slate-400 uppercase">Ожидания</dt>
            <dd className="mt-1 text-[15px] font-[550] text-slate-900 tabular-nums">
              {resumeDraft.desiredSalary || "По договорённости"}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] tracking-wider text-slate-400 uppercase">Совпадение</dt>
            <dd className="mt-1 inline-flex items-center gap-1 text-[15px] font-[550] text-brand-strong tabular-nums">
              <Sparkles className="size-3.5 shrink-0" />
              <span>{skillMatch.detail}</span>
            </dd>
          </div>
        </dl>
      </header>

      {/* 2. Interactive Hiring Roadmap */}
      <section className="surface mt-6 p-6 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs tracking-wider text-muted-foreground uppercase">
              Роадмап вакансии
            </p>
            <h2
              key={`${currentStage.id}-${candidate.status}`}
              className="state-morph mt-1 text-xl font-[550] tracking-tight sm:text-2xl"
            >
              {isRejected ? "Кандидат отклонён" : currentStage.label}
            </h2>
          </div>
          {isCompleted ? (
            <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <Lock className="size-3.5" />
              Отклик завершён — редактирование закрыто
            </span>
          ) : (
            <p className="text-xs text-muted-foreground">
              Нажмите на любой этап, чтобы перевести кандидата
            </p>
          )}
        </div>

        <div className="mt-7 rounded-2xl border border-slate-200/80 bg-white px-4 py-7 sm:px-8">
          <HiringRoadmapTrack
            stageIndex={candidate.stageIndex}
            rejected={isRejected}
            stageDates={candidate.stageDates}
            onSelectStage={isCompleted ? undefined : requestStageChange}
          />
        </div>

        {/* Next interview / event & recruiter notes */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <label className="block space-y-1.5">
            <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <CalendarClock className="size-3.5 text-brand" />
              Ближайшее событие / дата этапа
            </span>
            <Input
              value={nextEventValue}
              disabled={isCompleted}
              onChange={(e) => setNextEventDraft(e.target.value)}
              onBlur={() => {
                if (nextEventDraft !== null && nextEventDraft !== (candidate.nextEvent ?? "")) {
                  void handleSaveNotesField({ nextEvent: nextEventDraft }).finally(() =>
                    setNextEventDraft(null)
                  )
                } else {
                  setNextEventDraft(null)
                }
              }}
              placeholder={isCompleted ? "Не указано" : "Например, 2-е интервью · Чт, 15:00"}
              className="h-10 rounded-xl bg-white disabled:cursor-default disabled:bg-slate-50 disabled:opacity-80"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <MessageSquare className="size-3.5 text-brand" />
              Заметка рекрутера
            </span>
            <Input
              value={notesValue}
              disabled={isCompleted}
              onChange={(e) => setNotesDraft(e.target.value)}
              onBlur={() => {
                if (notesDraft !== null && notesDraft !== (candidate.notes ?? "")) {
                  void handleSaveNotesField({ notes: notesDraft }).finally(() =>
                    setNotesDraft(null)
                  )
                } else {
                  setNotesDraft(null)
                }
              }}
              placeholder={isCompleted ? "Заметок нет" : "Комментарий по итогам этапа…"}
              className="h-10 rounded-xl bg-white disabled:cursor-default disabled:bg-slate-50 disabled:opacity-80"
            />
          </label>
        </div>
      </section>

      {/* 3. Cover letter (if provided) */}
      {candidate.coverLetter && (
        <section className="surface mt-6 p-6 sm:p-8">
          <p className="text-xs tracking-wider text-muted-foreground uppercase">К отклику</p>
          <h2 className="mt-1 text-xl font-[550] tracking-tight">Сопроводительное письмо</h2>
          <p className="mt-3 text-sm leading-relaxed wrap-anywhere whitespace-pre-line text-foreground/90 sm:text-base">
            {candidate.coverLetter}
          </p>
        </section>
      )}

      {/* 4. Attached resume — exact same ResumePreview component as Resume Builder */}
      <section className="surface mt-6 p-6 sm:p-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs tracking-wider text-muted-foreground uppercase">Документ</p>
            <h2 className="mt-1 text-xl font-[550] tracking-tight">Прикреплённое резюме</h2>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-1.5 text-xs text-slate-600">
            <FileText className="size-3.5 text-brand" />
            {resumeDraft.desiredRole}
          </span>
        </div>

        <ResumePreview draft={resumeDraft} template="modern" />
      </section>

      {/* Stage transition confirmation dialog */}
      <Dialog
        open={pendingStage !== null}
        onOpenChange={(open) => {
          if (!open) setPendingStageIndex(null)
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Перевести кандидата на другой этап?</DialogTitle>
            <DialogDescription>
              Вы уверены, что хотите перевести{" "}
              <span className="font-[550] text-foreground">{candidate.name}</span> на этап{" "}
              <span className="font-[550] text-foreground">«{pendingStage?.label}»</span>?
            </DialogDescription>
          </DialogHeader>

          {pendingStage && (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white px-4 py-3 text-xs">
              <span className="text-muted-foreground">{currentStage.label}</span>
              <ArrowRight className="size-4 shrink-0 text-brand" />
              <span className="font-[550] text-slate-900">{pendingStage.label}</span>
            </div>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="rounded-xl border-slate-200 bg-white"
              onClick={() => setPendingStageIndex(null)}
            >
              Отмена
            </Button>
            <Button
              type="button"
              variant="brand"
              size="lg"
              className="rounded-xl"
              onClick={confirmStageChange}
            >
              Перевести
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
