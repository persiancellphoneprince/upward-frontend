import { useState } from "react"
import { ArrowLeft, ArrowRight, CheckCircle2, Download, RotateCcw, Save } from "lucide-react"
import { Link, useSearchParams } from "react-router"

import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { useAuth } from "@/features/auth/lib/auth-store"
import { ResumePreview } from "@/features/resumes/components/resume-preview"
import { ResumeStepFields } from "@/features/resumes/components/resume-step-fields"
import { useResumesStore } from "@/features/resumes/lib/resumes-store"
import { getErrorMessage } from "@/lib/api-client"
import { cn } from "@/lib/utils"
import { defaultResumeDraft, type ResumeDraft, type ResumeTemplate } from "@/types/resume"

const formSections = [
  {
    id: "personal",
    step: 0,
    short: "Контакты",
    title: "Личная информация",
    subtitle: "Основные контакты, чтобы работодатель мог связаться с вами.",
  },
  {
    id: "role",
    step: 1,
    short: "Должность",
    title: "Должность и зарплата",
    subtitle: "Желаемая позиция, ожидания по доходу и формат работы.",
  },
  {
    id: "experience",
    step: 2,
    short: "Опыт",
    title: "Опыт работы",
    subtitle: "Предыдущие места работы, роли и ключевые результаты.",
  },
  {
    id: "education",
    step: 3,
    short: "Образование",
    title: "Образование",
    subtitle: "Вуз, колледж или профильная подготовка.",
  },
  {
    id: "skills",
    step: 4,
    short: "Навыки",
    title: "Навыки",
    subtitle: "Ключевые инструменты, технологии и компетенции.",
  },
  {
    id: "about",
    step: 5,
    short: "О себе",
    title: "О себе",
    subtitle: "Коротко о подходе к задачам и сильных сторонах.",
  },
  {
    id: "languages",
    step: 6,
    short: "Языки",
    title: "Языки",
    subtitle: "Языки, которыми владеете, и уровень.",
  },
  {
    id: "extra",
    step: 7,
    short: "Дополнительно",
    title: "Дополнительно",
    subtitle: "Сертификаты, курсы и ссылки на портфолио.",
  },
]

const templates: { id: ResumeTemplate; label: string; hint: string }[] = [
  { id: "minimal", label: "Minimal", hint: "Чистый минимализм" },
  { id: "modern", label: "Modern", hint: "Акцентный Sky Blue" },
  { id: "classic", label: "Classic", hint: "Строгая классика" },
]

export function ResumeBuilderPage() {
  const { user } = useAuth()
  const [params, setParams] = useSearchParams()
  const { findResumeById, saveResume } = useResumesStore()
  const editId = params.get("id") ?? undefined
  const existingResume = findResumeById(editId)

  const buildUserResetDraft = (): ResumeDraft => {
    const [firstName = "", ...rest] = (user?.fullName ?? "").split(" ")
    return {
      ...defaultResumeDraft,
      ...(user
        ? {
            firstName,
            lastName: rest.join(" "),
            email: user.email,
            ...(user.specialty?.trim() ? { desiredRole: user.specialty.trim() } : {}),
          }
        : {}),
    }
  }

  const [activeResumeId, setActiveResumeId] = useState<string | undefined>(existingResume?.id)
  const [draft, setDraft] = useState<ResumeDraft>(() =>
    existingResume ? existingResume.draft : buildUserResetDraft()
  )
  const [template, setTemplate] = useState<ResumeTemplate>(existingResume?.template ?? "modern")
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  const handleChange = (next: ResumeDraft) => {
    setDraft(next)
    if (saved) setSaved(false)
    if (saveError) setSaveError(null)
  }

  const handleSave = async () => {
    setSaving(true)
    setSaveError(null)
    try {
      const savedRecord = await saveResume({ id: activeResumeId, draft, template })
      if (savedRecord.id !== activeResumeId) {
        setActiveResumeId(savedRecord.id)
        setParams({ id: savedRecord.id }, { replace: true })
      }
      setSaved(true)
    } catch (err) {
      setSaveError(getErrorMessage(err, "Не удалось сохранить резюме."))
    } finally {
      setSaving(false)
    }
  }

  const handlePrintPdf = () => {
    window.print()
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 pb-20 sm:px-6 sm:pt-12">
      {/* Top header & global actions */}
      <div className="no-print flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 text-sm text-brand-strong hover:underline"
          >
            <ArrowLeft className="size-4" />
            В личный кабинет
          </Link>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Конструктор резюме</h1>
          <p className="mt-1.5 text-sm text-muted-foreground sm:text-base">
            Заполните нужные блоки — предпросмотр внизу обновляется в реальном времени.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="default"
            className="rounded-xl text-muted-foreground"
            onClick={() => {
              setDraft(buildUserResetDraft())
              setSaved(false)
            }}
          >
            <RotateCcw className="size-4" />
            Сбросить
          </Button>
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="rounded-xl border-slate-200 bg-white"
            onClick={handlePrintPdf}
          >
            <Download className="size-4" />
            Скачать PDF
          </Button>
          <Button
            type="button"
            variant="brand"
            size="lg"
            disabled={saving}
            className="rounded-xl"
            onClick={() => void handleSave()}
          >
            <span
              key={saved ? "saved" : "save"}
              className="inline-morph inline-flex items-center gap-[inherit]"
            >
              <Save className="size-4" />
              {saved ? "Сохранено" : "Сохранить резюме"}
            </span>
          </Button>
        </div>
      </div>

      {saveError && (
        <div
          role="alert"
          className="no-print mt-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {saveError}
        </div>
      )}

      {saved && (
        <div className="no-print mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/90 px-4 py-3 text-sm text-emerald-800">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="size-4 text-emerald-600" />
            Резюме сохранено (шаблон {templates.find((t) => t.id === template)?.label}).
          </span>
          <div className="flex items-center gap-2">
            <Badge variant="brand">Готово к откликам</Badge>
            <Link
              to="/dashboard"
              className={cn(buttonVariants({ variant: "outline", size: "sm" }), "rounded-lg bg-white")}
            >
              В кабинет
            </Link>
          </div>
        </div>
      )}

      {/* Distinct separate surface cards for each section */}
      <div className="no-print mt-6 space-y-6">
        {formSections.map((sec, idx) => (
          <section
            key={sec.id}
            id={`resume-${sec.id}`}
            className="surface scroll-mt-24 p-6 sm:p-8"
          >
            <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-10">
              <div className="lg:border-r lg:border-slate-100 lg:pr-8">
                <span className="text-xs font-[550] tracking-wider text-brand-strong tabular-nums">
                  РАЗДЕЛ 0{idx + 1}
                </span>
                <h2 className="mt-1.5 text-xl font-[550] tracking-tight text-slate-950">
                  {sec.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {sec.subtitle}
                </p>
              </div>

              <div className="min-w-0">
                <ResumeStepFields step={sec.step} draft={draft} onChange={handleChange} />
              </div>
            </div>
          </section>
        ))}
      </div>

      {/* Live preview & template selector */}
      <section id="resume-preview" className="surface mt-8 scroll-mt-24 p-6 sm:p-8">
        <div className="no-print mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs tracking-wider text-brand-strong uppercase">Предпросмотр</p>
            <h2 className="mt-1 text-xl font-[550] tracking-tight sm:text-2xl">
              Как резюме увидит работодатель
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {templates.map((t) => {
              const active = template === t.id
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTemplate(t.id)}
                  className={cn(
                    "adaptive-pad-sm rounded-xl border text-left text-xs transition-colors outline-none focus-visible:ring-3 focus-visible:ring-brand/30",
                    active
                      ? "border-brand bg-brand-soft text-brand-strong ring-2 ring-brand/20"
                      : "border-slate-200 bg-white text-foreground hover:border-sky-300"
                  )}
                >
                  <span className="block text-sm font-[550]">{t.label}</span>
                  <span className="text-muted-foreground">{t.hint}</span>
                </button>
              )
            })}
          </div>
        </div>

        <ResumePreview draft={draft} template={template} />

        <div className="no-print mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-6">
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="rounded-xl border-slate-200 bg-white"
              onClick={handlePrintPdf}
            >
              <Download className="size-4" />
              Скачать PDF
            </Button>
            <Button
              type="button"
              variant="brand"
              size="lg"
              disabled={saving}
              className="rounded-xl"
              onClick={() => void handleSave()}
            >
              <Save className="size-4" />
              {saved ? "Сохранено" : "Сохранить резюме"}
            </Button>
          </div>

          <Link
            to="/jobs"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "rounded-xl border-slate-200 bg-white"
            )}
          >
            Перейти к вакансиям
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>
    </div>
  )
}
