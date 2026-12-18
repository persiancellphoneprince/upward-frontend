import { useState } from "react"
import {
  ArrowRight,
  Briefcase,
  Building2,
  CheckCircle2,
  ChevronDown,
  Compass,
  HeartHandshake,
  Search,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  UserPlus,
  Zap,
} from "lucide-react"
import { Link } from "react-router"

import heroIllustration from "@/assets/hero-illustration.png"
import { Reveal } from "@/components/shared/reveal"
import { SectionHeading } from "@/components/shared/section-heading"
import { buttonVariants } from "@/components/ui/button"
import { useAuth } from "@/features/auth/lib/auth-store"
import { cn } from "@/lib/utils"

const stats = [
  { value: "1 200+", label: "Актуальных вакансий" },
  { value: "320+", label: "Проверенных компаний" },
  { value: "24 ч", label: "Среднее время первого ответа" },
  { value: "100%", label: "Прозрачные условия и фильтры" },
]

const principles = [
  {
    icon: ShieldCheck,
    title: "Прозрачность на каждом шаге",
    description: "Понятные зарплатные вилки, честный формат работы и открытые статусы откликов вместо тишины.",
  },
  {
    icon: SlidersHorizontal,
    title: "Точный поиск без шума",
    description: "Гибкие фильтры по опыту, графику, уровню и условиям позволяют быстро отсеять лишнее.",
  },
  {
    icon: Zap,
    title: "Скорость и удобство",
    description: "Минимум лишних кликов: отклик в пару действий, быстрые переходы и чистый адаптивный интерфейс.",
  },
  {
    icon: HeartHandshake,
    title: "Уважение к обеим сторонам",
    description: "Платформа одинаково заботится о комфорте соискателей и эффективности HR-команд.",
  },
  {
    icon: Compass,
    title: "Фокус на росте",
    description: "Помогаем не просто закрыть позицию, а найти команду и задачи, в которых хочется развиваться.",
  },
  {
    icon: Sparkles,
    title: "Современный опыт",
    description: "Лёгкий дизайн Soft Modern Glass поддерживает чтение и поиск, а не отвлекает от главного.",
  },
]

const faqs = [
  {
    q: "Платформа бесплатна для соискателей?",
    a: "Да, поиск вакансий, создание резюме, сохранение в избранное и отправка откликов полностью бесплатны для соискателей.",
  },
  {
    q: "Можно ли откликнуться на вакансию без опыта или без резюме?",
    a: "Да. В каталоге вакансий есть фильтры «Без опыта», «Резюме не требуется» и «Оплачиваемая стажировка» — они сразу покажут подходящие предложения.",
  },
  {
    q: "Как работодателю начать публикацию вакансий?",
    a: "Достаточно выбрать роль «Я ищу сотрудников» при регистрации и заполнить базовый профиль компании. После этого открывается публикация вакансий и работа с откликами.",
  },
  {
    q: "Как отслеживать статус своего отклика?",
    a: "Каждый отклик проходит понятные этапы: Отправлен, Просмотрен, На рассмотрении, Приглашение на собеседование, Принят или Отклонён.",
  },
]

export function AboutPage() {
  const { user } = useAuth()
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  return (
    <div className="pb-10">
      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 pt-12 pb-8 sm:px-6 sm:pt-16 lg:pt-20">
        <div className="grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10">
          <div className="min-w-0">
            <span className="adaptive-pad-sm inline-flex items-center rounded-full bg-brand-soft text-sm text-brand-strong">
              <span className="size-1.5 rounded-full bg-brand" /> О платформе Upward.
            </span>
            <h1 className="mt-5 text-4xl leading-[1.08] font-bold tracking-tight text-balance sm:text-5xl lg:text-6xl">
              Современная платформа для{" "}
              <span className="text-brand">карьерного роста</span>{" "}
              и найма.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Upward. объединяет специалистов и компании, которым важны прозрачность, скорость и качественное совпадение по задачам и культуре. Мы делаем поиск работы и найм спокойным, понятным и результативным.
            </p>
          </div>

          <div
            className="relative isolate mx-auto flex w-full max-w-[340px] items-center justify-center sm:max-w-[390px] lg:max-w-none"
            aria-hidden
          >
            <div className="pointer-events-none absolute inset-6 -z-10 rounded-full bg-radial from-sky-200/55 via-sky-100/25 to-transparent blur-3xl" />
            <img
              src={heroIllustration}
              alt=""
              fetchPriority="high"
              decoding="async"
              className="w-full max-w-[380px] select-none object-contain drop-shadow-[0_24px_32px_rgba(2,132,199,0.16)]"
            />
          </div>
        </div>

        {/* Stats */}
        <dl className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {stats.map((item, i) => (
            <Reveal key={item.label} delay={i * 60}>
              <div className="surface rounded-2xl p-5">
                <dt className="text-xs text-muted-foreground sm:text-sm">{item.label}</dt>
                <dd className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  {item.value}
                </dd>
              </div>
            </Reveal>
          ))}
        </dl>
      </section>

      {/* Value for Seekers & Employers */}
      <section className="mx-auto max-w-6xl px-4 pt-14 sm:px-6 sm:pt-18">
        <Reveal>
          <SectionHeading
            title="Ценность для каждой стороны"
            description="Два продуманных сценария внутри одной платформы."
          />
        </Reveal>

        <div className="grid gap-5 lg:grid-cols-2">
          <Reveal>
            <div className="flex h-full flex-col rounded-3xl border bg-white p-6 shadow-xs sm:p-8">
              <span className="grid size-12 place-items-center rounded-xl bg-brand-soft text-brand-strong">
                <Briefcase className="size-6" />
              </span>
              <h3 className="mt-5 text-2xl font-[550] tracking-tight">Для соискателей</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
                Всё, чтобы спокойно выбирать лучшие предложения и видеть реальный прогресс по каждому отклику.
              </p>
              <ul className="mt-5 flex-1 space-y-2.5 text-sm text-foreground/90">
                {[
                  "Умный поиск по 10+ параметрам: зарплата, формат, опыт, график",
                  "Подробные карточки вакансий и открытые профили компаний",
                  "Отклики с прикреплением резюме и сопроводительного письма",
                  "Сохранение интересных позиций и понятные статусы рассмотрения",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-brand" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-7 flex flex-wrap gap-2.5">
                <Link
                  to="/jobs"
                  className={cn(buttonVariants({ variant: "brand", size: "lg" }), "rounded-xl")}
                >
                  Найти работу
                  <ArrowRight className="size-4" />
                </Link>
                {!user && (
                  <Link
                    to="/register?role=seeker"
                    className={cn(
                      buttonVariants({ variant: "outline", size: "lg" }),
                      "rounded-xl border-sky-200 bg-white"
                    )}
                  >
                    Создать профиль
                  </Link>
                )}
              </div>
            </div>
          </Reveal>

          <Reveal delay={80}>
            <div className="flex h-full flex-col rounded-3xl border bg-white p-6 shadow-xs sm:p-8">
              <span className="grid size-12 place-items-center rounded-xl bg-brand-soft text-brand-strong">
                <Building2 className="size-6" />
              </span>
              <h3 className="mt-5 text-2xl font-[550] tracking-tight">Для работодателей</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
                Инструменты для быстрого запуска вакансий, отбора релевантных кандидатов и развития HR-бренда.
              </p>
              <ul className="mt-5 flex-1 space-y-2.5 text-sm text-foreground/90">
                {[
                  "Структурированная публикация вакансий за несколько минут",
                  "Витрина компании с рейтингом, сферой и списком открытых ролей",
                  "Единая воронка откликов и удобное управление статусами",
                  "Прямой диалог с заинтересовавшими кандидатами",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-brand" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-7 flex flex-wrap gap-2.5">
                <Link
                  to="/employers"
                  className={cn(buttonVariants({ variant: "brand", size: "lg" }), "rounded-xl")}
                >
                  Подробнее для компаний
                  <ArrowRight className="size-4" />
                </Link>
                {!user && (
                  <Link
                    to="/register?role=employer"
                    className={cn(
                      buttonVariants({ variant: "outline", size: "lg" }),
                      "rounded-xl border-sky-200 bg-white"
                    )}
                  >
                    Зарегистрироваться
                  </Link>
                )}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Principles */}
      <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-6 sm:pt-20">
        <Reveal>
          <SectionHeading
            title="Принципы Upward."
            description="На чём строится продукт и пользовательский опыт."
          />
        </Reveal>
        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {principles.map(({ icon: Icon, title, description }, i) => (
            <li key={title}>
              <Reveal delay={(i % 2) * 60} className="h-full">
                <div className="flex h-full flex-col rounded-2xl border bg-white p-6 shadow-xs">
                  <span className="grid size-10 place-items-center rounded-xl bg-brand-soft text-brand-strong">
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

      {/* FAQ */}
      <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-6 sm:pt-20">
        <Reveal>
          <SectionHeading
            title="Частые вопросы"
            description="Коротко о том, как устроена работа с платформой."
          />
        </Reveal>

        <div className="space-y-3">
          {faqs.map((item, idx) => {
            const isOpen = openFaq === idx
            return (
              <div
                key={item.q}
                className="overflow-hidden rounded-2xl border bg-white shadow-xs transition-colors hover:border-sky-200"
              >
                <button
                  type="button"
                  data-no-press="true"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-base text-foreground transition-colors outline-none hover:bg-slate-50/70 focus-visible:ring-3 focus-visible:ring-brand/30 sm:px-6"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={cn(
                      "size-5 shrink-0 text-muted-foreground transition-transform duration-200",
                      isOpen && "rotate-180 text-brand-strong"
                    )}
                  />
                </button>
                <div
                  className={cn(
                    "grid transition-[grid-template-rows,opacity] duration-200 ease-out",
                    isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                  )}
                >
                  <div className="overflow-hidden">
                    <div className="border-t border-sky-100 px-5 py-4 text-sm leading-relaxed text-muted-foreground sm:px-6">
                      {item.a}
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-6 sm:pt-20">
        <Reveal>
          <div className="surface relative isolate overflow-hidden p-6 sm:p-8 lg:p-10">
            {/* subtle decorative rings */}
            <svg
              aria-hidden
              viewBox="0 0 600 600"
              className="pointer-events-none absolute -top-40 -right-32 -z-10 size-[32rem] text-sky-200"
              fill="none"
            >
              {[110, 170, 230, 290].map((r, i) => (
                <circle key={r} cx="300" cy="300" r={r} stroke="currentColor" strokeWidth="1" opacity={0.5 - i * 0.1} />
              ))}
            </svg>

            <div className="grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10">
              <div>
                <span className="adaptive-pad-sm inline-flex items-center rounded-full bg-brand-soft text-xs text-brand-strong">
                  <Sparkles className="size-3.5" />
                  Начните сегодня
                </span>
                <h2 className="mt-4 text-2xl leading-[1.12] font-bold tracking-tight text-balance text-foreground sm:text-3xl">
                  Сделайте следующий шаг с Upward<span className="text-brand">.</span>
                </h2>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
                  Изучите открытые вакансии прямо сейчас или создайте аккаунт за минуту.
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <Link
                    to="/jobs"
                    className={cn(
                      buttonVariants({ variant: "brand", size: "lg" }),
                      "rounded-xl text-sm"
                    )}
                  >
                    Открыть вакансии
                    <ArrowRight className="size-4" />
                  </Link>
                  {!user && (
                    <Link
                      to="/register"
                      className={cn(
                        buttonVariants({ variant: "outline", size: "lg" }),
                        "rounded-xl border-slate-200 bg-white text-sm hover:border-slate-300 hover:bg-slate-50"
                      )}
                    >
                      Зарегистрироваться
                    </Link>
                  )}
                </div>

                <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-muted-foreground sm:text-sm">
                  {["Бесплатно для соискателей", "Без спама", "Ответ в среднем за 24 ч"].map((item) => (
                    <li key={item} className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="size-4 shrink-0 text-brand" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              {/* How it goes: 3 simple steps */}
              <ol className="relative space-y-2">
                <span
                  aria-hidden
                  className="absolute top-6 bottom-6 left-[1.85rem] w-px bg-slate-200"
                />
                {[
                  { icon: UserPlus, title: "Создайте профиль", text: "Аккаунт и резюме за пару минут" },
                  { icon: Search, title: "Найдите вакансию", text: "Фильтры по зарплате и формату" },
                  { icon: Send, title: "Откликнитесь", text: "Статус виден в личном кабинете" },
                ].map(({ icon: Icon, title, text }, i) => (
                  <li
                    key={title}
                    className="relative flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3 text-foreground"
                  >
                    <span className="relative grid size-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand-strong">
                      <Icon className="size-4.5" />
                      <span className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-brand text-[10px] text-white">
                        {i + 1}
                      </span>
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm text-foreground">{title}</span>
                      <span className="block text-xs text-muted-foreground">{text}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  )
}
