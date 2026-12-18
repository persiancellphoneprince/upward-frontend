import { Link } from "react-router"

import { Badge } from "@/components/ui/badge"
import type { Job, JobDetails } from "@/types/job"

function Eyebrow({ children }: { children: string }) {
  return <p className="text-xs tracking-wider text-muted-foreground uppercase">{children}</p>
}

export function JobOverviewCard({ details }: { details: JobDetails }) {
  return (
    <section className="surface flex h-full min-w-0 flex-col p-6 sm:p-8">
      <Eyebrow>О вакансии</Eyebrow>
      <h2 className="mt-1.5 text-xl font-[550] tracking-tight">Описание</h2>
      <p className="mt-4 text-base leading-relaxed wrap-anywhere whitespace-pre-line text-foreground">
        {details.summary}
      </p>
      <div className="mt-3 space-y-3 text-sm leading-relaxed wrap-anywhere text-muted-foreground sm:text-base">
        {details.description.map((paragraph, i) => (
          <p key={i} className="whitespace-pre-line">
            {paragraph}
          </p>
        ))}
      </div>
    </section>
  )
}

interface JobDetailSectionsProps {
  job: Job
  details: JobDetails
}

export function JobDetailSections({ job, details }: JobDetailSectionsProps) {
  return (
    <div className="surface min-w-0 space-y-8 p-6 sm:p-8">
      {/* Обязанности */}
      <section>
        <Eyebrow>Задачи</Eyebrow>
        <h2 className="mt-1.5 text-xl font-[550] tracking-tight">Обязанности</h2>
        <ul className="mt-5 divide-y divide-slate-100 text-sm leading-relaxed text-foreground/90 sm:text-base">
          {details.responsibilities.map((item, i) => (
            <li key={i} className="flex items-baseline gap-4 py-3 first:pt-0 last:pb-0">
              <span className="w-5 shrink-0 text-xs text-brand-strong tabular-nums">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="min-w-0 flex-1 wrap-anywhere">{item}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Требования */}
      <section className="border-t border-slate-100 pt-8">
        <Eyebrow>Кого ищем</Eyebrow>
        <h2 className="mt-1.5 text-xl font-[550] tracking-tight">Требования</h2>
        <ul className="mt-5 divide-y divide-slate-100 text-sm leading-relaxed text-foreground/90 sm:text-base">
          {details.requirements.map((item, i) => (
            <li key={i} className="flex items-baseline gap-4 py-3 first:pt-0 last:pb-0">
              <span className="w-5 shrink-0 text-xs text-brand-strong tabular-nums">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="min-w-0 flex-1 wrap-anywhere">{item}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Условия и преимущества */}
      <section className="border-t border-slate-100 pt-8">
        <Eyebrow>Что предлагаем</Eyebrow>
        <h2 className="mt-1.5 text-xl font-[550] tracking-tight">Условия и преимущества</h2>
        <ol className="mt-5 grid gap-x-10 gap-y-3 text-sm leading-relaxed text-foreground/90 sm:grid-cols-2 sm:text-base">
          {details.benefits.map((item, i) => (
            <li key={i} className="flex items-baseline gap-3">
              <span className="w-5 shrink-0 text-xs text-brand-strong tabular-nums">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="min-w-0 flex-1 wrap-anywhere">{item}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* Ключевые навыки */}
      {job.skills.length > 0 && (
        <section className="border-t border-slate-100 pt-8">
          <Eyebrow>Стек</Eyebrow>
          <h2 className="mt-1.5 text-xl font-[550] tracking-tight">Ключевые навыки</h2>
          <div className="mt-5 flex flex-wrap gap-2">
            {job.skills.map((skill) => (
              <Link
                key={skill}
                to={`/jobs?query=${encodeURIComponent(skill)}`}
                className="rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-brand/30"
              >
                <Badge
                  variant="brand"
                  className="rounded-lg text-sm transition-colors hover:bg-brand hover:text-white"
                >
                  {skill}
                </Badge>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
