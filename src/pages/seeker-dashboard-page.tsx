import { useMemo, useState } from "react"
import {
  ArrowUpRight,
  Bookmark,
  Briefcase,
  Copy,
  Eye,
  EyeOff,
  FileText,
  FolderPlus,
  Heart,
  MapPin,
  Plus,
  Send,
  Sparkles,
  StickyNote,
  Trash2,
} from "lucide-react"
import { Link, useNavigate, useSearchParams } from "react-router"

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
import {
  defaultStageIndexForStatus,
  useApplications,
} from "@/features/applications/lib/applications-store"
import { getFirstName, useAuth } from "@/features/auth/lib/auth-store"
import { HiringRoadmapTrack } from "@/features/employer/components/hiring-roadmap-track"
import { useFavorites } from "@/features/favorites/lib/favorites-store"
import { SelectDropdown } from "@/features/jobs/components/filter-fields"
import { employmentOptions, formatOptions, labelOf } from "@/features/jobs/lib/filter-options"
import { useJobsStore } from "@/features/jobs/lib/jobs-store"
import { useResumesStore } from "@/features/resumes/lib/resumes-store"
import { getErrorMessage } from "@/lib/api-client"
import { formatSalary } from "@/lib/format"
import { cn } from "@/lib/utils"
import {
  applicationStatusMeta,
  type ApplicationStatus,
  type SeekerApplication,
} from "@/types/dashboard"

type DashboardTab = "applications" | "favorites" | "resumes" | "recommendations"

function parseTab(raw: string | null): DashboardTab {
  if (raw === "favorites" || raw === "resumes" || raw === "recommendations") return raw
  return "applications"
}

export function SeekerDashboardPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { allJobs } = useJobsStore()
  const [params, setParams] = useSearchParams()
  const activeTab = parseTab(params.get("tab"))

  const { applications, error: applicationsError, withdrawById } = useApplications()
  const [statusFilter, setStatusFilter] = useState<"all" | ApplicationStatus>("all")
  const [withdrawTarget, setWithdrawTarget] = useState<SeekerApplication | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  const {
    resumes,
    error: resumesError,
    toggleResumeVisibility,
    duplicateResume,
    deleteResume,
  } = useResumesStore()

  const {
    favorites,
    collections,
    error: favoritesError,
    getFavorite,
    saveFavorite,
    updateNote,
    removeFavorite,
    addCollection,
  } = useFavorites()
  const [activeCollection, setActiveCollection] = useState<string>("Все")
  const [noteJobId, setNoteJobId] = useState<string | null>(null)
  const [noteDraft, setNoteDraft] = useState("")
  const [newCollectionName, setNewCollectionName] = useState("")
  const [addingCollection, setAddingCollection] = useState(false)

  const setTab = (tab: DashboardTab) => {
    setParams(tab === "applications" ? {} : { tab }, { replace: true })
  }

  const filteredApplications = useMemo(() => {
    if (statusFilter === "all") return applications
    return applications.filter((a) => a.status === statusFilter)
  }, [applications, statusFilter])

  const filteredFavorites = useMemo(() => {
    return favorites
      .filter((f) => activeCollection === "Все" || f.collection === activeCollection)
      .map((f) => {
        const job = allJobs.find((j) => j.id === f.jobId)
        return job ? { ...f, job } : null
      })
      .filter((x): x is NonNullable<typeof x> => x !== null)
  }, [allJobs, favorites, activeCollection])

  const recommended = useMemo(() => {
    const seekerSkills = new Set(
      resumes.flatMap((r) => r.skills.map((s) => s.trim().toLowerCase())).filter(Boolean)
    )
    if (allJobs.length === 0) return []
    return allJobs
      .map((job) => {
        if (seekerSkills.size === 0 || job.skills.length === 0) {
          return { job, match: 70 }
        }
        const matched = job.skills.filter((js) => {
          const t = js.trim().toLowerCase()
          return Array.from(seekerSkills).some((s) => s.includes(t) || t.includes(s))
        }).length
        const match = Math.min(99, Math.max(40, Math.round((matched / job.skills.length) * 100)))
        return { job, match }
      })
      .sort((a, b) => b.match - a.match)
      .slice(0, 7)
  }, [allJobs, resumes])

  const validFavoritesCount = useMemo(
    () => favorites.filter((f) => allJobs.some((j) => j.id === f.jobId)).length,
    [allJobs, favorites]
  )

  const tabs: { id: DashboardTab; label: string; count: number; icon: typeof Send }[] = [
    { id: "applications", label: "Отклики", count: applications.length, icon: Send },
    { id: "favorites", label: "Избранное", count: validFavoritesCount, icon: Heart },
    { id: "resumes", label: "Резюме", count: resumes.length, icon: FileText },
    { id: "recommendations", label: "Для вас", count: recommended.length, icon: Sparkles },
  ]

  const noteJob = noteJobId ? allJobs.find((j) => j.id === noteJobId) : null
  const noteFavorite = noteJobId ? getFavorite(noteJobId) : null

  const handleConfirmWithdraw = async () => {
    if (!withdrawTarget) return
    setActionError(null)
    try {
      await withdrawById(withdrawTarget.id)
      setWithdrawTarget(null)
    } catch (err) {
      setActionError(getErrorMessage(err, "Не удалось отозвать отклик."))
    }
  }

  const handleOpenNote = (jobId: string) => {
    setNoteJobId(jobId)
    setNoteDraft(getFavorite(jobId)?.note ?? "")
  }

  const handleSaveNote = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!noteJobId) return
    setActionError(null)
    try {
      await updateNote(noteJobId, noteDraft)
      setNoteJobId(null)
    } catch (err) {
      setActionError(getErrorMessage(err, "Не удалось сохранить заметку."))
    }
  }

  const handleToggleResumeVisibility = async (id: string) => {
    setActionError(null)
    try {
      await toggleResumeVisibility(id)
    } catch (err) {
      setActionError(getErrorMessage(err, "Не удалось изменить видимость резюме."))
    }
  }

  const handleDuplicateResume = async (id: string) => {
    setActionError(null)
    try {
      await duplicateResume(id)
    } catch (err) {
      setActionError(getErrorMessage(err, "Не удалось дублировать резюме."))
    }
  }

  const handleDeleteResume = async (id: string) => {
    setActionError(null)
    try {
      await deleteResume(id)
    } catch (err) {
      setActionError(getErrorMessage(err, "Не удалось удалить резюме."))
    }
  }

  const handleRemoveFavorite = async (jobId: string) => {
    setActionError(null)
    try {
      await removeFavorite(jobId)
    } catch (err) {
      setActionError(getErrorMessage(err, "Не удалось удалить из избранного."))
    }
  }

  const handleAddCollection = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = newCollectionName.trim()
    if (!trimmed) return
    setActionError(null)
    try {
      await addCollection(trimmed)
      setActiveCollection(trimmed)
      setNewCollectionName("")
      setAddingCollection(false)
    } catch (err) {
      setActionError(getErrorMessage(err, "Не удалось создать подборку."))
    }
  }

  const topError = actionError || applicationsError || resumesError || favoritesError

  return (
    <div className="mx-auto max-w-5xl px-4 pt-8 pb-16 sm:px-6 sm:pt-12">
      {/* Compact Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs tracking-wider text-muted-foreground uppercase">Личный кабинет</p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight sm:text-4xl">
            Привет, {getFirstName(user)}
          </h1>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
          <Link
            to="/resume/builder"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "rounded-xl border-slate-200 bg-white max-sm:px-3 max-sm:text-xs"
            )}
          >
            <Plus className="size-4" />
            Создать резюме
          </Link>
          <Link
            to="/jobs"
            className={cn(
              buttonVariants({ variant: "brand", size: "lg" }),
              "rounded-xl max-sm:px-3 max-sm:text-xs"
            )}
          >
            Найти вакансии
            <ArrowUpRight className="size-4" />
          </Link>
        </div>
      </div>

      {/* Section tabs */}
      <div
        role="tablist"
        aria-label="Разделы кабинета"
        className="mt-7 flex gap-1 overflow-x-auto border-b border-slate-200"
      >
        {tabs.map(({ id, label, count, icon: Icon }) => {
          const active = activeTab === id
          return (
            <button
              key={id}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => setTab(id)}
              className={cn(
                "inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand/30",
                active
                  ? "border-brand text-brand-strong"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="size-4" />
              <span>{label}</span>
              <span
                className={cn(
                  "grid min-w-5 place-items-center rounded-full border px-1.5 py-0.5 text-xs tabular-nums transition-colors",
                  active
                    ? "border-brand bg-brand text-white"
                    : "border-sky-300/90 bg-brand-soft text-brand-strong"
                )}
              >
                {count}
              </span>
            </button>
          )
        })}
      </div>

      {/* Active section content */}
      {topError && (
        <div
          role="alert"
          className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {topError}
        </div>
      )}

      <div key={activeTab} className="state-morph mt-6">
        {/* 1. Applications */}
        {activeTab === "applications" && (
          <section className="surface p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-[550] tracking-tight">Мои отклики</h2>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: "all", label: "Все" },
                    { id: "sent", label: "Отправлены" },
                    { id: "reviewing", label: "На рассмотрении" },
                    { id: "interview", label: "Интервью" },
                    { id: "accepted", label: "Оффер" },
                    { id: "rejected", label: "Отклонённые" },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setStatusFilter(tab.id)}
                    className={cn(
                      "adaptive-pad-xs rounded-full border text-xs transition-colors",
                      statusFilter === tab.id
                        ? "border-brand bg-brand-soft text-brand-strong"
                        : "border-slate-200 bg-white text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredApplications.length > 0 ? (
              <ul className="mt-5 space-y-4">
                {filteredApplications.map((app) => {
                  const meta = applicationStatusMeta[app.status]
                  const stageIndex =
                    typeof app.stageIndex === "number"
                      ? app.stageIndex
                      : defaultStageIndexForStatus(app.status)
                  const isRejected = app.status === "rejected"
                  const isAccepted = app.status === "accepted"

                  return (
                    <li
                      key={app.id}
                      onClick={() => navigate(`/dashboard/applications/${app.id}`)}
                      className="group cursor-pointer rounded-2xl border border-slate-200/80 bg-white p-5 transition-colors hover:border-sky-300"
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                          <h3 className="truncate text-base font-[550] text-foreground transition-colors group-hover:text-brand-strong">
                            {app.jobTitle}
                          </h3>
                          <p className="mt-0.5 text-sm text-muted-foreground">
                            {app.companyName} · {app.city} · {app.salaryText}
                          </p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {app.resumeTitle} · {app.appliedAt}
                          </p>
                        </div>

                        <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-col sm:items-end">
                          <Badge className={cn("rounded-lg border", meta.badgeClass)}>
                            {meta.label}
                          </Badge>
                          {!isAccepted && (
                            <Button
                              type="button"
                              variant="destructive"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation()
                                setWithdrawTarget(app)
                              }}
                              className="rounded-lg border border-rose-200 bg-rose-50 text-xs text-rose-600 hover:bg-rose-100 hover:text-rose-700"
                            >
                              Отозвать
                            </Button>
                          )}
                        </div>
                      </div>

                      <div className="mt-5 border-t border-slate-100 pt-5">
                        <HiringRoadmapTrack
                          stageIndex={stageIndex}
                          rejected={isRejected}
                          compact
                        />
                      </div>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <p className="mt-5 rounded-xl border border-dashed py-10 text-center text-sm text-muted-foreground">
                Откликов с таким статусом пока нет.
              </p>
            )}
          </section>
        )}

        {/* 2. Favorites */}
        {activeTab === "favorites" && (
          <section className="surface p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-[550] tracking-tight">Избранные вакансии</h2>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-full border-slate-200 bg-white"
                onClick={() => setAddingCollection((v) => !v)}
              >
                <FolderPlus className="size-3.5" />
                Новая подборка
              </Button>
            </div>

            {addingCollection && (
              <form onSubmit={handleAddCollection} className="mt-4 flex gap-2">
                <Input
                  value={newCollectionName}
                  onChange={(e) => setNewCollectionName(e.target.value)}
                  placeholder="Название подборки, например «Стажировки»"
                  className="h-9 rounded-xl bg-white"
                />
                <Button type="submit" variant="brand" size="default" className="rounded-xl">
                  Создать
                </Button>
              </form>
            )}

            <div className="mt-4 flex flex-wrap gap-1.5">
              {["Все", ...collections].map((col) => {
                const active = activeCollection === col
                return (
                  <button
                    key={col}
                    type="button"
                    onClick={() => setActiveCollection(col)}
                    className={cn(
                      "adaptive-pad-xs inline-flex items-center rounded-full border text-xs transition-colors",
                      active
                        ? "border-brand bg-brand-soft text-brand-strong"
                        : "border-slate-200 bg-white text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <Bookmark className="size-3" />
                    {col}
                  </button>
                )
              })}
            </div>

            {filteredFavorites.length > 0 ? (
              <ul className="mt-5 divide-y divide-slate-100">
                {filteredFavorites.map(({ job, collection, note }) => {
                  return (
                    <li
                      key={job.id}
                      className="flex flex-col gap-3 py-4 first:pt-1 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <Link
                          to={`/jobs/${job.id}`}
                          className="inline-flex items-center gap-1 text-base text-foreground transition-colors hover:text-brand-strong"
                        >
                          <span className="truncate">{job.title}</span>
                          <ArrowUpRight className="size-4 shrink-0 text-muted-foreground" />
                        </Link>
                        <p className="mt-0.5 text-sm text-muted-foreground">
                          {job.companyName} · {job.city} · {formatSalary(job.salaryFrom, job.salaryTo, job.currency)}
                        </p>
                        {note && (
                          <p className="adaptive-pad-sm mt-2 inline-flex items-start rounded-lg border border-sky-200/80 bg-sky-50 text-xs text-brand-strong">
                            <StickyNote className="mt-0.5 size-3.5 shrink-0" />
                            <span>{note}</span>
                          </p>
                        )}
                      </div>
                      <div className="flex w-full shrink-0 flex-wrap items-center gap-2 sm:w-auto">
                        <div className="min-w-0 flex-1 sm:w-44 sm:flex-none">
                          <SelectDropdown
                            label={`Подборка для ${job.title}`}
                            value={collection}
                            onChange={(nextCol) => {
                              if (nextCol) saveFavorite(job.id, nextCol, note ?? "")
                            }}
                            options={collections.map((col) => ({ value: col, label: col }))}
                            placeholder="Подборка"
                            className="h-8 text-xs"
                          />
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => handleOpenNote(job.id)}
                          className="rounded-lg border-slate-200 bg-white text-xs hover:border-sky-300 hover:bg-sky-50 hover:text-brand-strong"
                        >
                          <StickyNote className="size-3.5" />
                          {note ? "Изменить заметку" : "Добавить заметку"}
                        </Button>
                        <button
                          type="button"
                          aria-label="Удалить из избранного"
                          onClick={() => handleRemoveFavorite(job.id)}
                          className="grid size-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <p className="mt-5 rounded-xl border border-dashed py-10 text-center text-sm text-muted-foreground">
                В этой подборке пока нет вакансий.
              </p>
            )}
          </section>
        )}

        {/* 3. Resumes */}
        {activeTab === "resumes" && (
          <section className="surface p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-[550] tracking-tight">Мои резюме</h2>
              <Link
                to="/resume/builder"
                className={cn(buttonVariants({ variant: "brand", size: "sm" }), "rounded-xl")}
              >
                <Plus className="size-3.5" />
                Новое резюме
              </Link>
            </div>

            <ul className="mt-5 grid gap-4 sm:grid-cols-2">
              {resumes.map((r) => (
                <li
                  key={r.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-base text-foreground">{r.title}</p>
                      <Badge
                        key={r.visible ? "visible" : "hidden"}
                        variant={r.visible ? "brand" : "outline"}
                        className="inline-morph"
                      >
                        {r.visible ? "Видно" : "Скрыто"}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {r.experience} · {r.updatedAt}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {r.skills.map((s) => (
                        <Badge key={s} variant="default" className="bg-white text-[11px]">
                          {s}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-slate-200/80 pt-3 text-xs">
                    <Link
                      to={`/resume/builder?id=${r.id}`}
                      className="inline-flex items-center gap-1 text-brand-strong hover:underline"
                    >
                      Редактировать
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleToggleResumeVisibility(r.id)}
                      className="inline-flex items-center gap-1 text-muted-foreground transition-colors hover:text-brand-strong"
                    >
                      {r.visible ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                      {r.visible ? "Скрыть" : "Показать"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDuplicateResume(r.id)}
                      className="inline-flex items-center gap-1 text-muted-foreground transition-colors hover:text-brand-strong"
                    >
                      <Copy className="size-3.5" />
                      Дублировать
                    </button>
                    {resumes.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleDeleteResume(r.id)}
                        className="ml-auto inline-flex items-center gap-1 text-muted-foreground transition-colors hover:text-destructive"
                      >
                        <Trash2 className="size-3.5" />
                        Удалить
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* 4. Recommendations (expanded) */}
        {activeTab === "recommendations" && (
          <section className="surface p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-[550] tracking-tight">Вакансии для вас</h2>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  Персональная подборка на основе навыков вашего резюме
                </p>
              </div>
              <Link
                to="/jobs"
                className="inline-flex items-center gap-1.5 text-sm text-brand-strong hover:underline"
              >
                <Briefcase className="size-4" />
                Все вакансии
              </Link>
            </div>

            <ul className="mt-5 divide-y divide-slate-100">
              {recommended.map(({ job, match }) => (
                <li key={job.id} className="py-5 first:pt-2 last:pb-0">
                  <Link
                    to={`/jobs/${job.id}`}
                    className="group flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="truncate text-lg text-foreground transition-colors group-hover:text-brand-strong">
                          {job.title}
                        </span>
                        <Badge variant="brand">Совпадение {match}%</Badge>
                      </div>
                      <p className="mt-1 inline-flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm text-muted-foreground">
                        <span>{job.companyName}</span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="size-3.5" />
                          {job.city}
                        </span>
                      </p>
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        <Badge variant="brand">{labelOf(formatOptions, job.format)}</Badge>
                        <Badge>{labelOf(employmentOptions, job.employment)}</Badge>
                        {job.skills.slice(0, 5).map((skill) => (
                          <Badge key={skill} variant="outline" className="bg-white">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2 sm:flex-col sm:items-end">
                      <span className="text-lg text-foreground">
                        {formatSalary(job.salaryFrom, job.salaryTo, job.currency)}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-brand-strong opacity-80 group-hover:opacity-100">
                        Открыть
                        <ArrowUpRight className="size-3.5" />
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      {/* Withdraw confirmation dialog */}
      <Dialog open={Boolean(withdrawTarget)} onOpenChange={(open) => !open && setWithdrawTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Отозвать отклик?</DialogTitle>
            <DialogDescription>
              {withdrawTarget
                ? `Вы уверены, что хотите отозвать отклик на вакансию «${withdrawTarget.jobTitle}» в ${withdrawTarget.companyName}?`
                : ""}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="rounded-xl border-slate-200 bg-white"
              onClick={() => setWithdrawTarget(null)}
            >
              Отмена
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="lg"
              className="rounded-xl bg-rose-600 text-white hover:bg-rose-700"
              onClick={handleConfirmWithdraw}
            >
              Да, отозвать
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Favorite note dialog */}
      <Dialog open={Boolean(noteJobId)} onOpenChange={(open) => !open && setNoteJobId(null)}>
        <DialogContent>
          <form onSubmit={handleSaveNote} className="space-y-4">
            <DialogHeader>
              <DialogTitle>Заметка к вакансии</DialogTitle>
              <DialogDescription>
                {noteJob ? `${noteJob.title} · ${noteJob.companyName}` : ""}
              </DialogDescription>
            </DialogHeader>

            <textarea
              rows={4}
              maxLength={300}
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              placeholder="Например: уточнить график, подготовить вопросы по стеку или напомнить себе откликнуться в понедельник..."
              className="w-full resize-none rounded-xl border border-input bg-white px-3.5 py-2.5 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-brand/25"
            />

            <DialogFooter>
              {noteJobId && noteFavorite?.note && (
                <Button
                  type="button"
                  variant="ghost"
                  size="lg"
                  className="mr-auto rounded-xl text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                  onClick={() => {
                    updateNote(noteJobId, "")
                    setNoteJobId(null)
                  }}
                >
                  Удалить
                </Button>
              )}
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="rounded-xl border-slate-200 bg-white"
                onClick={() => setNoteJobId(null)}
              >
                Отмена
              </Button>
              <Button type="submit" variant="brand" size="lg" className="rounded-xl">
                Сохранить
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
