import { Clock, MapPin } from "lucide-react"
import { Link } from "react-router"

import { Badge } from "@/components/ui/badge"
import { formatPosted, formatSalary } from "@/lib/format"
import type { Job } from "@/types/job"
import { employmentOptions, formatOptions, labelOf } from "../lib/filter-options"

export function JobCard({ job }: { job: Job }) {
  return (
    <Link
      to={`/jobs/${job.id}`}
      className="group block rounded-[32px] outline-none focus-visible:ring-3 focus-visible:ring-brand/40"
    >
      <div className="surface flex flex-col gap-4 rounded-2xl p-5 transition-colors duration-150 group-hover:border-sky-300 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h3 className="truncate text-lg leading-snug font-semibold group-hover:text-brand-strong">{job.title}</h3>
          <p className="text-sm text-muted-foreground">{job.companyName}</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {job.postedDaysAgo <= 1 && <Badge variant="solid">Новая</Badge>}
            <Badge variant="brand">{labelOf(formatOptions, job.format)}</Badge>
            <Badge>{labelOf(employmentOptions, job.employment)}</Badge>
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-start gap-1.5 sm:items-end">
          <p className="text-lg font-normal whitespace-nowrap text-foreground tabular-nums">
            {formatSalary(job.salaryFrom, job.salaryTo, job.currency)}
          </p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground sm:flex-col sm:items-end sm:gap-0.5 sm:text-sm">
            <span className="inline-flex items-center gap-1"><MapPin className="size-3.5" />{job.city}</span>
            <span className="inline-flex items-center gap-1"><Clock className="size-3.5" />{formatPosted(job.postedDaysAgo)}</span>
          </div>
        </div>
      </div>
    </Link>
  )
}
