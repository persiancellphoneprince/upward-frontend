import { Globe, Mail, MapPin, Phone, Send } from "lucide-react"

import { cn } from "@/lib/utils"
import type { ResumeDraft, ResumeTemplate } from "@/types/resume"

interface ResumePreviewProps {
  draft: ResumeDraft
  template: ResumeTemplate
}

export function ResumePreview({ draft, template }: ResumePreviewProps) {
  const fullName = `${draft.firstName} ${draft.lastName}`.trim() || "Имя Фамилия"

  if (template === "modern") {
    return (
      <article className="resume-print-area overflow-hidden rounded-2xl border border-sky-200/80 bg-white shadow-sm">
        {/* Accent top banner */}
        <div className="bg-linear-to-r from-sky-600 to-sky-500 px-6 py-7 text-white sm:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{fullName}</h2>
              <p className="mt-1 text-base text-sky-100">{draft.desiredRole || "Желаемая должность"}</p>
            </div>
            {draft.desiredSalary && (
              <div className="text-left sm:text-right">
                <p className="text-xs text-sky-100/90">Ожидания</p>
                <p className="text-lg font-[550]">{draft.desiredSalary}</p>
              </div>
            )}
          </div>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-sky-50/95">
            {draft.city && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-3.5" />
                {draft.city}
              </span>
            )}
            {draft.email && (
              <span className="inline-flex items-center gap-1.5">
                <Mail className="size-3.5" />
                {draft.email}
              </span>
            )}
            {draft.phone && (
              <span className="inline-flex items-center gap-1.5">
                <Phone className="size-3.5" />
                {draft.phone}
              </span>
            )}
            {draft.telegram && (
              <span className="inline-flex items-center gap-1.5">
                <Send className="size-3.5" />
                {draft.telegram}
              </span>
            )}
          </div>
        </div>

        <div className="grid gap-6 p-6 sm:p-8 md:grid-cols-[1.45fr_0.85fr]">
          <div className="space-y-6">
            {draft.about && (
              <section>
                <h3 className="text-xs tracking-wider text-brand-strong uppercase">О себе</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">{draft.about}</p>
              </section>
            )}

            {draft.experience.length > 0 && (
              <section>
                <h3 className="text-xs tracking-wider text-brand-strong uppercase">Опыт работы</h3>
                <div className="mt-3 space-y-4">
                  {draft.experience.map((exp) => (
                    <div key={exp.id} className="border-l-2 border-sky-200 pl-3.5">
                      <p className="text-sm font-[550] text-slate-900">{exp.role || "Должность"}</p>
                      <p className="text-xs text-slate-500">
                        {exp.company} {exp.period ? `· ${exp.period}` : ""}
                      </p>
                      {exp.description && (
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{exp.description}</p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {draft.education.length > 0 && (
              <section>
                <h3 className="text-xs tracking-wider text-brand-strong uppercase">Образование</h3>
                <div className="mt-3 space-y-2.5">
                  {draft.education.map((edu) => (
                    <div key={edu.id}>
                      <p className="text-sm text-slate-900">{edu.institution}</p>
                      <p className="text-xs text-slate-500">
                        {edu.degree} {edu.year ? `· ${edu.year}` : ""}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          <div className="space-y-6 rounded-2xl bg-sky-50 p-4">
            <section>
              <h3 className="text-xs tracking-wider text-brand-strong uppercase">Условия</h3>
              <p className="mt-1.5 text-xs text-slate-700">{draft.workFormat}</p>
              <p className="mt-0.5 text-xs text-slate-500">{draft.employment}</p>
            </section>

            {draft.skills.length > 0 && (
              <section>
                <h3 className="text-xs tracking-wider text-brand-strong uppercase">Навыки</h3>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {draft.skills.map((skill) => (
                    <span
                      key={skill}
                      className="adaptive-pad-xs rounded-full bg-white text-xs text-slate-800 ring-1 ring-sky-200/80"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </section>
            )}

            {draft.languages.length > 0 && (
              <section>
                <h3 className="text-xs tracking-wider text-brand-strong uppercase">Языки</h3>
                <ul className="mt-2 space-y-1 text-xs">
                  {draft.languages.map((lang) => (
                    <li key={lang.id} className="flex justify-between gap-2 text-slate-700">
                      <span>{lang.name}</span>
                      <span className="text-slate-500">{lang.level}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {draft.extras.length > 0 && (
              <section>
                <h3 className="text-xs tracking-wider text-brand-strong uppercase">Дополнительно</h3>
                <ul className="mt-2 space-y-2 text-xs">
                  {draft.extras.map((ex) => (
                    <li key={ex.id}>
                      <span className="text-brand-strong">{ex.type}: </span>
                      <span className="text-slate-700">{ex.title}</span>
                      {ex.link && (
                        <span className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-500">
                          <Globe className="size-3 shrink-0" />
                          <span className="truncate">{ex.link}</span>
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>
      </article>
    )
  }

  const isClassic = template === "classic"

  return (
    <article
      className={cn(
        "resume-print-area rounded-2xl border bg-white p-6 shadow-sm sm:p-9",
        isClassic ? "border-slate-300 font-serif" : "border-slate-200"
      )}
    >
      {/* Header */}
      <header
        className={cn(
          "pb-5",
          isClassic ? "border-b-2 border-slate-900 text-center" : "border-b border-slate-200"
        )}
      >
        <h2 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">{fullName}</h2>
        <p className="mt-1 text-base text-slate-600">
          {draft.desiredRole || "Желаемая должность"}
          {draft.desiredSalary ? ` · ${draft.desiredSalary}` : ""}
        </p>
        <div
          className={cn(
            "mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500",
            isClassic && "justify-center"
          )}
        >
          {draft.city && <span>{draft.city}</span>}
          {draft.email && <span>{draft.email}</span>}
          {draft.phone && <span>{draft.phone}</span>}
          {draft.telegram && <span>{draft.telegram}</span>}
          {draft.workFormat && <span>{draft.workFormat}</span>}
        </div>
      </header>

      <div className="mt-6 space-y-6">
        {draft.about && (
          <section>
            <h3
              className={cn(
                "text-xs tracking-wider uppercase",
                isClassic ? "border-b border-slate-200 pb-1 text-slate-900" : "text-slate-400"
              )}
            >
              О себе
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">{draft.about}</p>
          </section>
        )}

        {draft.experience.length > 0 && (
          <section>
            <h3
              className={cn(
                "text-xs tracking-wider uppercase",
                isClassic ? "border-b border-slate-200 pb-1 text-slate-900" : "text-slate-400"
              )}
            >
              Опыт работы
            </h3>
            <div className="mt-3 space-y-4">
              {draft.experience.map((exp) => (
                <div key={exp.id}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-sm font-[550] text-slate-900">
                      {exp.role} {exp.company ? `— ${exp.company}` : ""}
                    </p>
                    <span className="text-xs text-slate-500">{exp.period}</span>
                  </div>
                  {exp.description && (
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">{exp.description}</p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {draft.education.length > 0 && (
          <section>
            <h3
              className={cn(
                "text-xs tracking-wider uppercase",
                isClassic ? "border-b border-slate-200 pb-1 text-slate-900" : "text-slate-400"
              )}
            >
              Образование
            </h3>
            <div className="mt-3 space-y-2">
              {draft.education.map((edu) => (
                <div key={edu.id} className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <p className="text-sm text-slate-900">{edu.institution}</p>
                    <p className="text-xs text-slate-600">{edu.degree}</p>
                  </div>
                  <span className="text-xs text-slate-500">{edu.year}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {draft.skills.length > 0 && (
          <section>
            <h3
              className={cn(
                "text-xs tracking-wider uppercase",
                isClassic ? "border-b border-slate-200 pb-1 text-slate-900" : "text-slate-400"
              )}
            >
              Навыки
            </h3>
            <p className="mt-2 text-sm text-slate-700">{draft.skills.join(" · ")}</p>
          </section>
        )}

        {draft.languages.length > 0 && (
          <section>
            <h3
              className={cn(
                "text-xs tracking-wider uppercase",
                isClassic ? "border-b border-slate-200 pb-1 text-slate-900" : "text-slate-400"
              )}
            >
              Языки
            </h3>
            <p className="mt-2 text-sm text-slate-700">
              {draft.languages.map((l) => `${l.name} (${l.level})`).join(" · ")}
            </p>
          </section>
        )}

        {draft.extras.length > 0 && (
          <section>
            <h3
              className={cn(
                "text-xs tracking-wider uppercase",
                isClassic ? "border-b border-slate-200 pb-1 text-slate-900" : "text-slate-400"
              )}
            >
              Дополнительная информация
            </h3>
            <ul className="mt-2 space-y-1.5 text-sm text-slate-700">
              {draft.extras.map((ex) => (
                <li key={ex.id}>
                  <span className="text-slate-500">{ex.type}:</span> {ex.title}
                  {ex.link && <span className="ml-1.5 text-xs text-brand-strong">({ex.link})</span>}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </article>
  )
}
