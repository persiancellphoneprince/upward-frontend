import { useMemo, useState } from "react"
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  FileText,
  RotateCcw,
  Sparkles,
} from "lucide-react"
import { Link } from "react-router"

import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  calculateCareerResults,
  careerTracks,
  quizQuestions,
} from "@/data/mock/career-test"
import { useAuth } from "@/features/auth/lib/auth-store"
import { JobCard } from "@/features/jobs/components/job-card"
import { useJobsStore } from "@/features/jobs/lib/jobs-store"
import { cn } from "@/lib/utils"

type Stage = "intro" | "quiz" | "result"

const trackList = Object.values(careerTracks)

const howItWorks = [
  {
    num: "01",
    title: "Реальные рабочие ситуации",
    text: "Спрашиваем про задачи, ритм и способ принятия решений — без абстрактных вопросов.",
  },
  {
    num: "02",
    title: "Топ-3 направления",
    text: "Покажем главный профиль и два смежных варианта с процентом совпадения.",
  },
  {
    num: "03",
    title: "Сразу к открытым вакансиям",
    text: "Подберём подходящие роли, ориентир по зарплате и ключевые навыки для старта.",
  },
]

export function CareerTestPage() {
  const { user } = useAuth()
  const { allJobs } = useJobsStore()
  const [stage, setStage] = useState<Stage>("intro")
  const [currentIdx, setCurrentIdx] = useState(0)
  const [answers, setAnswers] = useState<Record<string, number>>({})

  const total = quizQuestions.length
  const question = quizQuestions[currentIdx]
  const progress = Math.round(((currentIdx + 1) / total) * 100)

  const results = useMemo(() => calculateCareerResults(answers), [answers])
  const topResult = results[0]
  const topThree = results.slice(0, 3)

  const matchingJobs = useMemo(() => {
    if (!topResult) return []
    const byCategory = allJobs.filter((j) => j.categoryId === topResult.track.categoryId)
    if (byCategory.length >= 2) return byCategory.slice(0, 3)
    const secondaryId = results[1]?.track.categoryId
    const extras = allJobs.filter(
      (j) => j.categoryId === secondaryId && !byCategory.some((b) => b.id === j.id)
    )
    return [...byCategory, ...extras].slice(0, 3)
  }, [allJobs, topResult, results])

  const handleSelectOption = (optionIdx: number) => {
    const nextAnswers = { ...answers, [question.id]: optionIdx }
    setAnswers(nextAnswers)

    if (currentIdx < total - 1) {
      setCurrentIdx((i) => i + 1)
    } else {
      setStage("result")
    }
  }

  const handleRestart = () => {
    setAnswers({})
    setCurrentIdx(0)
    setStage("quiz")
  }

  return (
    <div
      className={cn(
        "mx-auto px-4 pt-10 pb-16 sm:px-6 sm:pt-14",
        stage === "intro" ? "max-w-6xl" : "max-w-4xl"
      )}
    >
      {/* Editorial Intro screen */}
      {stage === "intro" && (
        <div key="intro" className="state-morph space-y-10 sm:space-y-12">
          <section className="surface p-5 sm:p-10 lg:p-12">
            <div className="grid items-start gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-14">
              {/* Left editorial column */}
              <div className="flex min-w-0 flex-col justify-between">
                <p className="text-xs tracking-widest text-slate-500 uppercase">
                  Профориентация · {total} вопросов · около 5 минут
                </p>

                <h1 className="mt-4 text-[1.9rem] leading-[1.1] font-bold tracking-[-0.03em] text-balance text-slate-950 sm:mt-5 sm:text-5xl lg:text-[3.35rem]">
                  Узнайте, какая профессия подходит именно вам<span className="text-brand">.</span>
                </h1>

                <p className="mt-4 max-w-lg text-sm leading-relaxed text-slate-600 sm:mt-5 sm:text-lg">
                  Короткий тест на основе реальных рабочих задач. Поможет выбрать направление, увидеть востребованные навыки и сразу перейти к подходящим вакансиям.
                </p>

                <div className="mt-6 flex flex-col items-stretch gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
                  <Button
                    type="button"
                    variant="brand"
                    size="lg"
                    className="rounded-xl text-base max-sm:w-full"
                    onClick={() => setStage("quiz")}
                  >
                    Пройти тест
                    <ArrowRight className="size-4" />
                  </Button>
                  <Link
                    to="/jobs"
                    className="inline-flex items-center justify-center gap-1.5 py-1 text-sm text-slate-600 transition-colors hover:text-slate-950 sm:justify-start"
                  >
                    Или открыть все вакансии
                    <ArrowUpRight className="size-4" />
                  </Link>
                </div>
              </div>

              {/* Right column: structured index of all tracks */}
              <div className="min-w-0 rounded-2xl border border-slate-200/90 bg-slate-50/70 p-4 sm:p-6">
                <div className="flex items-center justify-between gap-2 border-b border-slate-200/80 pb-3">
                  <span className="text-xs tracking-wider text-slate-500 uppercase">
                    Направления в тесте
                  </span>
                  <span className="shrink-0 text-xs text-muted-foreground">{trackList.length} профилей</span>
                </div>

                <ul className="max-h-[380px] divide-y divide-slate-200/75 overflow-y-auto pr-1">
                  {trackList.map((track, idx) => (
                    <li key={track.id}>
                      <Link
                        to={`/jobs?category=${track.categoryId}`}
                        className="group flex flex-col gap-1.5 py-3.5 transition-colors sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
                      >
                        <div className="flex min-w-0 items-baseline gap-2.5 sm:gap-3">
                          <span className="shrink-0 text-xs tabular-nums text-slate-400">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <div className="min-w-0 flex-1 space-y-1">
                            <span className="block text-sm font-[550] text-slate-900 transition-colors group-hover:text-brand-strong sm:truncate sm:text-base sm:font-normal">
                              {track.title}
                            </span>
                            <span className="block truncate text-xs text-slate-500">
                              {track.roles.slice(0, 2).join(" · ")}
                            </span>
                          </div>
                        </div>
                        <span className="shrink-0 pl-6 text-xs font-[550] whitespace-nowrap tabular-nums text-brand-strong sm:pl-0 sm:font-normal sm:text-slate-500 sm:group-hover:text-slate-900">
                          {track.salaryRange}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* Clean 3-column editorial breakdown */}
          <ol className="grid gap-6 border-t border-slate-200/80 pt-8 sm:grid-cols-3 sm:gap-8">
            {howItWorks.map((item) => (
              <li key={item.num} className="space-y-2">
                <span className="text-xs tabular-nums tracking-wider text-brand-strong">
                  {item.num}
                </span>
                <h2 className="text-base font-[550] text-slate-950">{item.title}</h2>
                <p className="text-sm leading-relaxed text-slate-600">{item.text}</p>
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* Active quiz question */}
      {stage === "quiz" && question && (
        <section className="space-y-6">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs text-muted-foreground sm:text-sm">
              <span>
                Вопрос <span className="text-foreground">{currentIdx + 1}</span> из {total}
              </span>
              <span>{progress}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-sky-100">
              <div
                className="h-full rounded-full bg-brand transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <div key={question.id} className="surface state-morph p-6 sm:p-8">
            <h1 className="text-xl leading-snug font-bold tracking-tight text-balance sm:text-2xl">
              {question.question}
            </h1>

            <div className="mt-6 space-y-3">
              {question.options.map((opt, idx) => {
                const selected = answers[question.id] === idx
                const letter = String.fromCharCode(65 + idx)
                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => handleSelectOption(idx)}
                    className={cn(
                      "group flex w-full items-start gap-3.5 rounded-2xl border p-4 text-left transition-colors outline-none focus-visible:ring-3 focus-visible:ring-brand/30",
                      selected
                        ? "border-brand bg-brand-soft ring-2 ring-brand/20"
                        : "border-slate-200 bg-white hover:border-sky-300 hover:bg-sky-50"
                    )}
                  >
                    <span
                      className={cn(
                        "grid size-8 shrink-0 place-items-center rounded-xl text-xs transition-colors",
                        selected
                          ? "bg-brand text-white"
                          : "bg-slate-100 text-slate-600 group-hover:bg-brand group-hover:text-white"
                      )}
                    >
                      {letter}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm text-foreground sm:text-base">{opt.label}</span>
                      <span className="mt-0.5 block text-xs text-muted-foreground">{opt.hint}</span>
                    </span>
                    <ArrowRight className="mt-1.5 size-4 shrink-0 text-muted-foreground opacity-0 transition-opacity duration-150 group-hover:text-brand-strong group-hover:opacity-100" />
                  </button>
                )
              })}
            </div>

            <div className="mt-7 flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="rounded-xl border-slate-200 bg-white max-sm:w-full"
                onClick={() => {
                  if (currentIdx === 0) setStage("intro")
                  else setCurrentIdx((i) => i - 1)
                }}
              >
                <ArrowLeft className="size-4" />
                Назад
              </Button>
              <span className="text-center text-xs text-muted-foreground sm:text-right">
                Выберите наиболее близкий вариант
              </span>
            </div>
          </div>
        </section>
      )}

      {/* Results screen */}
      {stage === "result" && topResult && (
        <div className="animate-in space-y-8 duration-500 fade-in slide-in-from-bottom-2">
          {/* Top matched profession card */}
          <section className="surface p-6 sm:p-8 lg:p-10">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="adaptive-pad-sm inline-flex items-center rounded-full bg-brand-soft text-xs text-brand-strong">
                <Sparkles className="size-3.5" />
                Ваш результат · совпадение {topResult.percent}%
              </span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="rounded-xl text-muted-foreground"
                onClick={handleRestart}
              >
                <RotateCcw className="size-3.5" />
                Пройти заново
              </Button>
            </div>

            <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              {topResult.track.title}
            </h1>
            <p className="mt-1.5 text-base text-brand-strong">{topResult.track.tagline}</p>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              {topResult.track.description}
            </p>

            {/* Roles, skills, salary */}
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200/80 bg-slate-50 p-4">
                <p className="text-xs text-muted-foreground uppercase">Подходящие профессии</p>
                <ul className="mt-2.5 space-y-1.5 text-sm text-foreground">
                  {topResult.track.roles.map((role) => (
                    <li key={role} className="flex items-center gap-2">
                      <CheckCircle2 className="size-4 shrink-0 text-brand" />
                      {role}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-slate-50 p-4">
                <div>
                  <p className="text-xs text-muted-foreground uppercase">Ключевые навыки</p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {topResult.track.skills.map((skill) => (
                      <Badge key={skill} variant="brand">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div className="border-t border-slate-200/80 pt-3">
                  <p className="text-xs text-muted-foreground">Ориентир по зарплате</p>
                  <p className="mt-0.5 text-lg text-foreground">{topResult.track.salaryRange}</p>
                </div>
              </div>
            </div>

            {/* Top 3 tracks comparison */}
            <div className="mt-6 border-t border-slate-100 pt-6">
              <p className="text-xs text-muted-foreground uppercase">Топ-3 направления по вашим ответам</p>
              <div className="mt-3 space-y-3">
                {topThree.map((item, idx) => (
                  <div key={item.track.id} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className={idx === 0 ? "text-foreground" : "text-muted-foreground"}>
                        {idx + 1}. {item.track.title}
                      </span>
                      <span className={idx === 0 ? "text-brand-strong" : "text-muted-foreground"}>
                        {item.percent}%
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all duration-500",
                          idx === 0 ? "bg-brand" : "bg-sky-300"
                        )}
                        style={{ width: `${item.percent}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:gap-3">
              <Link
                to={`/jobs?category=${topResult.track.categoryId}`}
                className={cn(
                  buttonVariants({ variant: "brand", size: "lg" }),
                  "rounded-xl text-sm max-sm:w-full"
                )}
              >
                Смотреть вакансии в направлении
                <ArrowRight className="size-4" />
              </Link>
              {(!user || user.role === "seeker") && (
                <Link
                  to="/resume/builder"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "rounded-xl border-slate-200 bg-white text-sm max-sm:w-full"
                  )}
                >
                  <FileText className="size-4" />
                  Создать резюме
                </Link>
              )}
            </div>
          </section>

          {/* Matching live jobs */}
          {matchingJobs.length > 0 && (
            <section className="space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <h2 className="text-2xl font-[550] tracking-tight">Подходящие вакансии</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Актуальные предложения в направлении «{topResult.track.title}».
                  </p>
                </div>
                <Link
                  to={`/jobs?category=${topResult.track.categoryId}`}
                  className="text-sm text-brand-strong hover:underline"
                >
                  Все в категории →
                </Link>
              </div>
              <ul className="flex flex-col gap-3">
                {matchingJobs.map((job) => (
                  <li key={job.id}>
                    <JobCard job={job} />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </div>
  )
}
