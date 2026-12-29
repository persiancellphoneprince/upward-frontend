import { useState } from "react"
import { ArrowRight, MapPin, Star, Users } from "lucide-react"
import { Link } from "react-router"

import { CompanyLogo } from "@/components/shared/company-logo"
import { Reveal } from "@/components/shared/reveal"
import { SectionHeading } from "@/components/shared/section-heading"
import { buttonVariants } from "@/components/ui/button"
import { useCompaniesStore } from "@/features/companies/lib/companies-store"
import { useJobsStore } from "@/features/jobs/lib/jobs-store"
import { cn } from "@/lib/utils"

export function CompaniesSection() {
  const { approvedCompanies, findCompanyRecord, loading, error } = useCompaniesStore()
  const { allJobs } = useJobsStore()
  const featured = approvedCompanies.slice(0, 6)
  const [activeId, setActiveId] = useState(featured[0]?.id ?? "")
  const active = featured.find((c) => c.id === activeId) ?? featured[0]

  if (error) {
    return (
      <section className="mx-auto max-w-6xl px-4 pt-20 sm:px-6">
        <Reveal>
          <SectionHeading
            title="Популярные компании"
            description="Работодатели, которые активно нанимают."
            href="/companies"
            hrefLabel="Все компании"
          />
        </Reveal>
        <div
          role="alert"
          className="rounded-2xl border border-rose-200 bg-rose-50/70 px-5 py-6 text-center text-sm text-rose-700"
        >
          {error}
        </div>
      </section>
    )
  }

  if (loading && !active) {
    return (
      <section className="mx-auto max-w-6xl px-4 pt-20 sm:px-6">
        <Reveal>
          <SectionHeading
            title="Популярные компании"
            description="Работодатели, которые активно нанимают."
            href="/companies"
            hrefLabel="Все компании"
          />
        </Reveal>
        <div className="surface p-8 text-center text-sm text-muted-foreground">
          Загружаем компании…
        </div>
      </section>
    )
  }

  if (!active) return null

  const activeJobsCount = allJobs.filter(
    (j) =>
      j.companyId === active.id ||
      j.companyName.trim().toLowerCase() === active.name.trim().toLowerCase()
  ).length
  const profile = findCompanyRecord(active.id)?.profile

  return (
    <section className="mx-auto max-w-6xl px-4 pt-20 sm:px-6">
      <Reveal>
        <SectionHeading
          title="Популярные компании"
          description="Работодатели, которые активно нанимают."
          href="/companies"
          hrefLabel="Все компании"
        />
      </Reveal>

      <Reveal delay={60}>
        {/* Logo strip */}
        <div
          role="tablist"
          aria-label="Популярные компании"
          className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6"
        >
          {featured.map((c) => {
            const isActive = c.id === activeId
            return (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveId(c.id)}
                className={cn(
                  "group flex flex-col items-center gap-2.5 rounded-3xl border bg-white px-3 py-5 text-center outline-none transition-colors duration-150 focus-visible:ring-3 focus-visible:ring-brand/30",
                  isActive
                    ? "border-brand shadow-[0_10px_26px_-14px_rgba(2,132,199,0.35)]"
                    : "border-slate-200 hover:border-sky-300"
                )}
              >
                <CompanyLogo company={c} className="size-12 rounded-2xl" />
                <span
                  className={cn(
                    "w-full truncate text-sm transition-colors duration-150",
                    isActive
                      ? "text-foreground"
                      : "text-muted-foreground group-hover:text-foreground"
                  )}
                >
                  {c.name}
                </span>
              </button>
            )
          })}
        </div>

        {/* Details of the selected company */}
        <div key={active.id} role="tabpanel" className="state-morph mt-4">
          <div className="surface p-6 sm:p-8">
            <div className="grid gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-12">
              <div>
                <div className="flex items-center gap-4">
                  <CompanyLogo company={active} className="size-14 rounded-2xl" />
                  <div className="min-w-0">
                    <h3 className="truncate text-2xl font-[550] tracking-tight text-foreground">
                      {active.name}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {active.industry} · {active.description}
                    </p>
                  </div>
                </div>

                <p className="mt-5 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {profile?.tagline}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-2.5">
                  <Link
                    to={`/companies/${active.id}`}
                    className={cn(buttonVariants({ variant: "brand", size: "lg" }), "rounded-xl")}
                  >
                    Профиль компании
                    <ArrowRight className="size-4" />
                  </Link>
                  <Link
                    to={`/jobs?query=${encodeURIComponent(active.name)}`}
                    className={cn(
                      buttonVariants({ variant: "outline", size: "lg" }),
                      "rounded-xl border-slate-200 bg-white"
                    )}
                  >
                    Вакансии ({activeJobsCount})
                  </Link>
                </div>
              </div>

              <dl className="grid grid-cols-2 gap-x-6 gap-y-5 self-center border-t border-slate-100 pt-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
                <div>
                  <dt className="text-xs text-muted-foreground">Рейтинг</dt>
                  <dd className="mt-1 inline-flex items-center gap-1.5 text-lg text-foreground tabular-nums">
                    <Star className="size-4 fill-amber-400 text-amber-400" />
                    {active.rating}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Открытых вакансий</dt>
                  <dd className="mt-1 text-lg text-foreground tabular-nums">{activeJobsCount}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Город</dt>
                  <dd className="mt-1 inline-flex items-center gap-1.5 text-base text-foreground">
                    <MapPin className="size-4 text-brand-strong" />
                    {active.city}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Команда</dt>
                  <dd className="mt-1 inline-flex items-center gap-1.5 text-base text-foreground">
                    <Users className="size-4 text-brand-strong" />
                    {profile?.employees ?? "—"}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  )
}
