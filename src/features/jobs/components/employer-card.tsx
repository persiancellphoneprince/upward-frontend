import { ArrowUpRight, MapPin, Star } from "lucide-react"
import { Link } from "react-router"

import { CompanyLogo } from "@/components/shared/company-logo"
import { buttonVariants } from "@/components/ui/button"
import { useCompaniesStore } from "@/features/companies/lib/companies-store"
import { pluralVacancies } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { Company } from "@/types/job"

function truncateExcerpt(text: string, maxLen = 210): string {
  const clean = text.trim()
  if (clean.length <= maxLen) return `${clean}...`
  const sliced = clean.slice(0, maxLen)
  const lastSpace = sliced.lastIndexOf(" ")
  const base = (lastSpace > 120 ? sliced.slice(0, lastSpace) : sliced).replace(/[.,;:!\s-]+$/, "")
  return `${base}...`
}

export function EmployerCard({ company }: { company: Company }) {
  const { findCompanyRecord } = useCompaniesStore()
  const profile = findCompanyRecord(company.id)?.profile
  const fullAbout = profile ? profile.about.join(" ") : company.description
  const excerpt = truncateExcerpt(fullAbout)

  return (
    <section className="surface flex h-full min-w-0 flex-col justify-between overflow-hidden p-6 sm:p-7">
      <div className="min-w-0">
        <p className="text-xs tracking-wider text-muted-foreground uppercase">О компании</p>

        <div className="mt-4 flex items-center gap-3.5">
          <CompanyLogo company={company} className="size-12 rounded-xl" />
          <div className="min-w-0">
            <h3 className="truncate text-lg font-[550] text-foreground">{company.name}</h3>
            <p className="truncate text-sm text-muted-foreground">{company.industry}</p>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed wrap-anywhere text-muted-foreground">
          {excerpt}
        </p>
      </div>

      <div className="mt-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 text-sm">
          <span className="inline-flex items-center gap-1 text-muted-foreground">
            <MapPin className="size-3.5" />
            {company.city}
          </span>
          <span className="inline-flex items-center gap-1 text-foreground tabular-nums">
            <Star className="size-3.5 fill-amber-400 text-amber-400" />
            {company.rating}
          </span>
          <span className="text-brand-strong">{pluralVacancies(company.openJobs)}</span>
        </div>

        <Link
          to={`/companies/${company.id}`}
          className={cn(
            buttonVariants({ variant: "outline", size: "lg" }),
            "mt-4 w-full rounded-xl border-slate-200 bg-white text-foreground hover:border-sky-300 hover:bg-sky-50 hover:text-brand-strong"
          )}
        >
          Профиль компании
          <ArrowUpRight className="size-4" />
        </Link>
      </div>
    </section>
  )
}
