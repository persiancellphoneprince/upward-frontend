import { useState } from "react"
import {
  ArrowRight,
  Briefcase,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  FilePlus2,
  MessageSquare,
  RotateCcw,
  Sparkles,
  Star,
  TrendingUp,
  UserCheck,
  Users,
} from "lucide-react"
import { Link } from "react-router"

import { CompanyLogo } from "@/components/shared/company-logo"
import { Reveal } from "@/components/shared/reveal"
import { SectionHeading } from "@/components/shared/section-heading"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { companies } from "@/data/mock/companies"
import { useAuth } from "@/features/auth/lib/auth-store"
import { HiringRoadmapTrack } from "@/features/employer/components/hiring-roadmap-track"
import { cn } from "@/lib/utils"
import { applicationStatusMeta, hiringStages } from "@/types/dashboard"

const advantages = [
  {
    icon: Sparkles,
    title: "Релевантные кандидаты",
    description: "Умные фильтры по навыкам, опыту и формату работы помогают быстрее находить подходящих специалистов.",
  },
  {
    icon: ClipboardCheck,
    title: "Прозрачная воронка найма",
    description: "Все отклики и статусы собраны в одном месте — от первого просмотра до приглашения на интервью.",
  },
  {
    icon: MessageSquare,
    title: "Прямое общение",
    description: "Открывайте диалог с заинтересовавшими кандидатами без лишних посредников и потерянных писем.",
  },
  {
    icon: TrendingUp,
    title: "Сильный бренд работодателя",
    description: "Аккуратная страница компании с рейтингом, описанием и открытыми ролями повышает доверие соискателей.",
  },
]

type FeatureId = "publish" | "company" | "pipeline"

const features: {
  id: FeatureId
  icon: typeof FilePlus2
  label: string
  title: string
  description: string
  points: string[]
}[] = [
  {
    id: "publish",
    icon: FilePlus2,
    label: "Конструктор вакансий",
    title: "Заполняйте вакансию прямо в её итоговом макете",
    description:
      "Визуальный конструктор повторяет страницу вакансии соискателя: сразу видно, как будут выглядеть условия, задачи, стек и точка офиса на карте.",
    points: [
      "Зарплатная вилка в ₸, ₽, $ или €, формат работы, график и уровень позиции",
      "Списки обязанностей, требований, преимуществ и теги ключевых навыков",
      "Интерактивная карта с автопоиском адреса и мгновенная публикация в каталоге",
    ],
  },
  {
    id: "company",
    icon: Building2,
    label: "Профиль компании",
    title: "Покажите команду, культуру и открытые позиции",
    description:
      "Отдельная страница компании помогает кандидатам заранее познакомиться с продуктами, историей и условиями работы ещё до отклика.",
    points: [
      "Описание компании, ключевые направления и технологический стек",
      "История развития по годам, условия работы и ценности команды",
      "Все открытые вакансии компании собраны на одной странице",
    ],
  },
  {
    id: "pipeline",
    icon: Users,
    label: "Управление откликами",
    title: "Ведите кандидата по этапам найма до оффера",
    description:
      "У каждого отклика — отдельная страница с прикреплённым резюме, сопроводительным письмом, заметками рекрутера и интерактивным роадмапом.",
    points: [
      "5 понятных этапов: Отклик, Скрининг, Первичное интервью, Техническое интервью, Оффер",
      "Подтверждение перевода на этап, дата следующего события и архив завершённых наймов",
      "Фильтрация кандидатов по вакансии и текущему этапу в кабинете компании",
    ],
  },
]

const steps = [
  {
    number: "01",
    title: "Создайте профиль компании",
    description: "Зарегистрируйтесь как работодатель и заполните карточку компании: сферу, город и описание.",
  },
  {
    number: "02",
    title: "Опубликуйте вакансию",
    description: "Укажите должность, вилку, требования и условия — вакансия сразу появится в каталоге.",
  },
  {
    number: "03",
    title: "Работайте с откликами",
    description: "Просматривайте резюме, обновляйте статусы и выделяйте лучших кандидатов.",
  },
  {
    number: "04",
    title: "Проводите интервью и нанимайте",
    description: "Связывайтесь с подходящими специалистами и закрывайте позиции быстрее.",
  },
]

export function EmployersPage() {
  const { user } = useAuth()
  const [activeFeature, setActiveFeature] = useState<FeatureId>("publish")
  const [demoStageIndex, setDemoStageIndex] = useState(2)
  const current = features.find((f) => f.id === activeFeature) ?? features[0]
  const demoStage = hiringStages[demoStageIndex] ?? hiringStages[0]
  const demoMeta = applicationStatusMeta[demoStage.mappedStatus]
  const isDemoAccepted = demoStageIndex === hiringStages.length - 1

  return (
    <div className="pb-10">
      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 pt-12 pb-8 sm:px-6 sm:pt-16 lg:pt-20">
        <div className="grid items-center gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">
          <div className="min-w-0">
            <h1 className="text-4xl leading-[1.08] font-bold tracking-tight text-balance sm:text-5xl lg:text-6xl">
              Найти{" "}
              <span className="text-brand">сотрудников</span>{" "}
              без лишнего шума.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Публикуйте вакансии, находите сильных специалистов и управляйте всеми откликами в одном аккуратном интерфейсе Upward.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                to={user?.role === "employer" ? "/employer" : "/register?role=employer"}
                className={cn(buttonVariants({ variant: "brand", size: "lg" }), "rounded-xl text-sm")}
              >
                {user?.role === "employer" ? "Перейти в кабинет компании" : "Зарегистрировать компанию"}
                <ArrowRight className="size-4" />
              </Link>
              <a
                href="#how-it-works"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "rounded-xl border-sky-200 bg-white text-sm hover:border-sky-300 hover:bg-sky-50 hover:text-brand-strong"
                )}
              >
                Как это работает
              </a>
            </div>
          </div>

          {/* Interactive hiring roadmap preview */}
          <div className="min-w-0">
            <div className="surface p-6 sm:p-7">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-lg font-[550] tracking-tight text-slate-950">Алина Смирнова</p>
                  <p className="mt-0.5 truncate text-sm text-muted-foreground">
                    Senior Frontend-разработчик (React)
                  </p>
                  <div className="mt-2.5">
                    <span className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-sky-200/80 bg-sky-50/70 px-2.5 py-1 text-xs text-slate-700">
                      <Briefcase className="size-3.5 shrink-0 text-brand" />
                      <span className="text-slate-500">Вакансия:</span>
                      <span className="truncate font-[550] text-slate-900">
                        Frontend-разработчик
                      </span>
                    </span>
                  </div>
                </div>

                <Badge
                  key={demoMeta.label}
                  className={cn("inline-morph shrink-0 rounded-lg border", demoMeta.badgeClass)}
                >
                  {demoMeta.label}
                </Badge>
              </div>

              {/* Interactive 5-stage roadmap */}
              <div className="mt-6 border-t border-slate-100 pt-6">
                <div className="mb-4 flex items-center justify-between gap-2">
                  <p className="text-xs tracking-wider text-muted-foreground uppercase">
                    Роадмап найма
                  </p>
                  <span className="text-xs text-slate-400">Нажмите на любой этап</span>
                </div>

                <HiringRoadmapTrack
                  stageIndex={demoStageIndex}
                  compact
                  onSelectStage={setDemoStageIndex}
                />
              </div>

              {/* Dynamic stage footer & action */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <div key={demoStage.id} className="state-morph min-w-0">
                  <p className="text-sm font-[550] text-slate-900">{demoStage.label}</p>
                  <p className="text-xs text-muted-foreground">{demoStage.hint}</p>
                </div>

                {isDemoAccepted ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="shrink-0 rounded-xl border-slate-200 bg-white text-xs"
                    onClick={() => setDemoStageIndex(0)}
                  >
                    <RotateCcw className="size-3.5" />
                    Сначала
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="brand"
                    size="sm"
                    className="shrink-0 rounded-xl text-xs"
                    onClick={() =>
                      setDemoStageIndex((prev) => Math.min(hiringStages.length - 1, prev + 1))
                    }
                  >
                    Далее: {hiringStages[demoStageIndex + 1].shortLabel}
                    <ArrowRight className="size-3.5" />
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Advantages */}
      <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-6 sm:pt-20">
        <Reveal>
          <SectionHeading
            title="Почему компании выбирают Upward."
            description="Инструменты, которые экономят время HR-команды и делают процесс найма понятным."
          />
        </Reveal>
        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {advantages.map(({ icon: Icon, title, description }, i) => (
            <li key={title} className="group">
              <Reveal delay={i * 60} className="h-full">
                <div className="flex h-full flex-col rounded-2xl border bg-white p-5 shadow-xs transition-colors duration-150 group-hover:border-sky-300">
                  <span className="grid size-11 place-items-center rounded-xl bg-brand-soft text-brand-strong">
                    <Icon className="size-5" />
                  </span>
                  <h3 className="mt-4 text-base font-[550] text-foreground">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </section>

      {/* Interactive Capabilities */}
      <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-6 sm:pt-20">
        <Reveal>
          <SectionHeading
            title="Возможности платформы"
            description="Всё необходимое для полного цикла подбора — от публикации до оффера."
          />
        </Reveal>

        <div className="surface rounded-3xl p-5 sm:p-8">
          <div role="tablist" aria-label="Возможности для работодателей" className="flex flex-wrap gap-2">
            {features.map(({ id, icon: Icon, label }) => {
              const active = id === activeFeature
              return (
                <button
                  key={id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setActiveFeature(id)}
                  className={cn(
                    "adaptive-pad-sm inline-flex items-center rounded-full border text-sm transition-colors outline-none focus-visible:ring-3 focus-visible:ring-brand/30",
                    active
                      ? "border-brand bg-brand text-white shadow-sm shadow-sky-600/20"
                      : "border-sky-200/80 bg-white text-muted-foreground hover:border-sky-300 hover:text-foreground"
                  )}
                >
                  <Icon className="size-4" />
                  {label}
                </button>
              )
            })}
          </div>

          <div
            key={activeFeature}
            className="state-morph mt-6 grid items-center gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:gap-8"
          >
            <div>
              <h3 className="text-2xl font-[550] tracking-tight text-foreground">{current.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                {current.description}
              </p>
              <ul className="mt-5 space-y-2.5 text-sm text-foreground/90">
                {current.points.map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-brand" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contextual mini visual for active tab */}
            <div className="rounded-2xl border border-sky-200/70 bg-white p-5 shadow-xs">
              {activeFeature === "publish" && (
                <div className="space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Конструктор вакансии</span>
                    <Badge variant="brand">Живой макет</Badge>
                  </div>
                  <div className="rounded-xl bg-sky-50 p-3">
                    <p className="font-[550] text-foreground">Frontend-разработчик (React)</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      450 000 – 650 000 ₸ · Гибрид · Алматы
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <Badge variant="brand">React</Badge>
                    <Badge variant="brand">TypeScript</Badge>
                    <Badge>Полная занятость</Badge>
                    <Badge variant="outline">Карта офиса</Badge>
                  </div>
                  <div className="flex items-center justify-between border-t border-sky-100 pt-3 text-xs text-muted-foreground">
                    <span>Сразу появится в поиске и профиле</span>
                    <span className="text-brand-strong">Опубликовать →</span>
                  </div>
                </div>
              )}

              {activeFeature === "company" && (
                <div className="space-y-3 text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <CompanyLogo company={companies[0]} className="size-10 rounded-xl" />
                      <div className="min-w-0">
                        <p className="truncate font-[550] text-foreground">{companies[0].name}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {companies[0].industry} · {companies[0].city}
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-slate-50 px-2 py-1 text-xs text-slate-700 tabular-nums">
                      <Star className="size-3.5 fill-amber-400 text-amber-400" />
                      {companies[0].rating}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {companies[0].description}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {["React", "TypeScript", "Go", "PostgreSQL"].map((tech) => (
                      <Badge key={tech} variant="default" className="text-[11px]">
                        {tech}
                      </Badge>
                    ))}
                  </div>
                  <div className="flex items-center justify-between border-t border-sky-100 pt-3 text-xs text-muted-foreground">
                    <span>Открытые вакансии: {companies[0].openJobs}</span>
                    <span className="text-brand-strong">Страница компании →</span>
                  </div>
                </div>
              )}

              {activeFeature === "pipeline" && (
                <div className="space-y-3 text-sm">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Воронка по вакансии</span>
                    <span className="inline-flex items-center gap-1 text-brand-strong">
                      <UserCheck className="size-3.5" /> 14 откликов
                    </span>
                  </div>
                  {[
                    { stage: "Отклик и скрининг", count: 8, width: "w-full" },
                    { stage: "Первичное интервью", count: 4, width: "w-3/5" },
                    { stage: "Техническое интервью", count: 2, width: "w-1/3" },
                  ].map((row) => (
                    <div key={row.stage} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-foreground">{row.stage}</span>
                        <span className="text-muted-foreground">{row.count}</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-sky-100">
                        <div className={cn("h-full rounded-full bg-brand", row.width)} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="mx-auto max-w-6xl scroll-mt-24 px-4 pt-16 sm:px-6 sm:pt-20">
        <Reveal>
          <SectionHeading
            title="Как это работает"
            description="Четыре понятных шага от регистрации до первого найма."
          />
        </Reveal>
        <ol className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {steps.map((step, i) => (
            <li key={step.number}>
              <Reveal delay={i * 60} className="h-full">
                <div className="flex h-full flex-col rounded-2xl border bg-white p-5 shadow-xs">
                  <span className="text-2xl font-bold tracking-tight text-brand">{step.number}</span>
                  <h3 className="mt-3 text-base font-[550] text-foreground">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.description}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </section>

      {/* Final CTA — hidden when already signed in */}
      {!user && (
        <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-6 sm:pt-20">
          <Reveal>
            <div className="surface relative isolate overflow-hidden rounded-3xl p-7 text-center sm:p-12">
              <div
                aria-hidden
                className="pointer-events-none absolute -top-24 left-1/2 -z-10 size-80 -translate-x-1/2 rounded-full bg-sky-200/45 blur-3xl"
              />
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Готовы усилить команду?
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                Создайте аккаунт работодателя в Upward. и опубликуйте первую вакансию уже сегодня.
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <Link
                  to="/register?role=employer"
                  className={cn(buttonVariants({ variant: "brand", size: "lg" }), "rounded-xl text-sm")}
                >
                  Создать аккаунт работодателя
                  <ArrowRight className="size-4" />
                </Link>
                <Link
                  to="/login"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "rounded-xl border-sky-200 bg-white text-sm hover:border-sky-300 hover:bg-sky-50"
                  )}
                >
                  Уже есть аккаунт
                </Link>
              </div>
            </div>
          </Reveal>
        </section>
      )}
    </div>
  )
}
