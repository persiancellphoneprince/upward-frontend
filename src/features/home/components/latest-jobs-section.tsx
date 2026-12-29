import { Clock, MapPin } from "lucide-react"
import { Link } from "react-router"

import { Reveal } from "@/components/shared/reveal"
import { SectionHeading } from "@/components/shared/section-heading"
import { Badge } from "@/components/ui/badge"
import { employmentOptions, formatOptions, labelOf } from "@/features/jobs/lib/filter-options"
import { useJobsStore } from "@/features/jobs/lib/jobs-store"
import { formatPosted, formatSalary } from "@/lib/format"

export function LatestJobsSection() {
  const { allJobs, loading, error } = useJobsStore()
  const latest = [...allJobs].sort((a, b) => a.postedDaysAgo - b.postedDaysAgo).slice(0, 5)

  return (
    <section className="mx-auto max-w-6xl px-4 pt-20 sm:px-6">
      <Reveal>
        <SectionHeading
          title="Актуальные вакансии"
          description="Свежие предложения от проверенных компаний."
          href="/jobs"
        />
      </Reveal>

      <Reveal delay={60}>
        {error ? (
          <div
            role="alert"
            className="rounded-2xl border border-rose-200 bg-rose-50/70 px-5 py-6 text-center text-sm text-rose-700"
          >
            {error}
          </div>
        ) : loading && latest.length === 0 ? (
          <div className="surface p-8 text-center text-sm text-muted-foreground">
            Загружаем актуальные вакансии…
          </div>
        ) : latest.length === 0 ? (
          <div className="surface p-8 text-center text-sm text-muted-foreground">
            Актуальных вакансий пока нет.
          </div>
        ) : (
          <>
            <div className="mx-4 h-px bg-slate-200/70" aria-hidden />
            <ul>
          {latest.map((job, idx) => (
            <li key={job.id}>
              {idx > 0 && <div className="mx-4 h-px bg-slate-200/70" aria-hidden />}
              <Link
                to={`/jobs/${job.id}`}
                className="group relative flex flex-col gap-3 rounded-2xl px-4 py-5 outline-none focus-visible:ring-3 focus-visible:ring-brand/30 sm:flex-row sm:items-center sm:justify-between"
              >
                <span
                  aria-hidden
                  className="pointer-events-none absolute -inset-x-10 inset-y-0 opacity-0 transition-opacity duration-200 ease-out group-hover:opacity-100"
                  style={{
                    background:
                      "linear-gradient(to right, rgba(255, 255, 255, 0) 0%, rgba(255, 255, 255, 1) 12%, rgba(255, 255, 255, 1) 88%, rgba(255, 255, 255, 0) 100%)",
                  }}
                />
                <div className="relative z-10 min-w-0">
                  <h3 className="truncate text-lg leading-snug font-semibold text-foreground transition-colors duration-200 group-hover:text-brand-strong">
                    {job.title}
                  </h3>
                  <p className="mt-0.5 text-sm text-muted-foreground">{job.companyName}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {job.postedDaysAgo <= 1 && <Badge variant="solid">Новая</Badge>}
                    <Badge variant="brand">{labelOf(formatOptions, job.format)}</Badge>
                    <Badge>{labelOf(employmentOptions, job.employment)}</Badge>
                  </div>
                </div>

                <div className="relative z-10 flex shrink-0 flex-col items-start gap-1.5 sm:items-end">
                  <p className="text-lg font-normal whitespace-nowrap text-foreground tabular-nums">
                    {formatSalary(job.salaryFrom, job.salaryTo, job.currency)}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground sm:justify-end sm:text-sm">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="size-3.5" />
                      {job.city}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="size-3.5" />
                      {formatPosted(job.postedDaysAgo)}
                    </span>
                  </div>
                </div>
              </Link>
            </li>
          ))}
            </ul>
            <div className="mx-4 h-px bg-slate-200/70" aria-hidden />
          </>
        )}
      </Reveal>
    </section>
  )
}
