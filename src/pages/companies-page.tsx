import { useMemo, useState } from "react"
import { AlertCircle, ArrowUpRight, MapPin, Search, SearchX, Star, X } from "lucide-react"
import { Link } from "react-router"

import { CompanyLogo } from "@/components/shared/company-logo"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useCompaniesStore } from "@/features/companies/lib/companies-store"
import { useJobsStore } from "@/features/jobs/lib/jobs-store"
import { pluralVacancies } from "@/lib/format"
import { cn } from "@/lib/utils"

type CompanySort = "rating" | "jobs"

export function CompaniesPage() {
  const { approvedCompanies, loading, error, refreshCompanies } = useCompaniesStore()
  const { allJobs } = useJobsStore()
  const [query, setQuery] = useState("")
  const [industry, setIndustry] = useState("Все")
  const [sort, setSort] = useState<CompanySort>("rating")

  const industries = useMemo(
    () => ["Все", ...Array.from(new Set(approvedCompanies.map((c) => c.industry)))],
    [approvedCompanies]
  )

  const companiesWithCounts = useMemo(() => {
    return approvedCompanies.map((c) => {
      const count = allJobs.filter(
        (j) =>
          j.companyId === c.id || j.companyName.trim().toLowerCase() === c.name.trim().toLowerCase()
      ).length
      return { ...c, openJobs: count }
    })
  }, [approvedCompanies, allJobs])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return companiesWithCounts
      .filter((c) => {
        if (industry !== "Все" && c.industry !== industry) return false
        if (!q) return true
        return (
          c.name.toLowerCase().includes(q) ||
          c.industry.toLowerCase().includes(q) ||
          c.city.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q)
        )
      })
      .sort((a, b) => (sort === "rating" ? b.rating - a.rating : b.openJobs - a.openJobs))
  }, [companiesWithCounts, query, industry, sort])

  const reset = () => {
    setQuery("")
    setIndustry("Все")
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pt-10 pb-8 sm:px-6 sm:pt-14">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Компании</h1>
      <p className="mt-2 mb-6 text-muted-foreground">
        Изучай работодателей, сравнивай рейтинги и переходи к их открытым вакансиям.
      </p>

      {/* Search & filters */}
      <div className="surface rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Название компании, город или сфера…"
              aria-label="Поиск компаний"
              className="h-10 rounded-xl bg-white pr-9 pl-10"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Очистить поиск"
                className="absolute top-1/2 right-2.5 grid size-6 -translate-y-1/2 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-sky-50 hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          <div className="grid w-full shrink-0 grid-cols-2 rounded-xl border border-sky-200/80 bg-white p-1 text-sm sm:inline-flex sm:w-auto">
            <button
              type="button"
              onClick={() => setSort("rating")}
              className={cn(
                "adaptive-pad-sm rounded-lg transition-colors",
                sort === "rating" ? "bg-brand text-white" : "text-muted-foreground hover:text-foreground"
              )}
            >
              По рейтингу
            </button>
            <button
              type="button"
              onClick={() => setSort("jobs")}
              className={cn(
                "adaptive-pad-sm rounded-lg transition-colors",
                sort === "jobs" ? "bg-brand text-white" : "text-muted-foreground hover:text-foreground"
              )}
            >
              По вакансиям
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {industries.map((item) => {
            const active = industry === item
            return (
              <button
                key={item}
                type="button"
                onClick={() => setIndustry(item)}
                className={cn(
                  "adaptive-pad-sm rounded-full border text-sm transition-colors outline-none focus-visible:ring-3 focus-visible:ring-brand/30",
                  active
                    ? "border-brand bg-brand-soft text-brand-strong"
                    : "border-sky-200/70 bg-white text-muted-foreground hover:border-sky-300 hover:text-foreground"
                )}
              >
                {item}
              </button>
            )
          })}
        </div>
      </div>

      {/* Results count */}
      <p className="mt-5 text-sm text-muted-foreground" aria-live="polite">
        Показано компаний: <span className="text-foreground">{filtered.length}</span>
      </p>

      {/* Grid or empty state */}
      {error ? (
        <div
          role="alert"
          className="mt-6 flex flex-col items-center rounded-2xl border border-rose-200 bg-rose-50/70 px-6 py-12 text-center"
        >
          <AlertCircle className="size-10 text-rose-500" />
          <h2 className="mt-3 text-lg font-[550] text-rose-900">Ошибка загрузки компаний</h2>
          <p className="mt-1 max-w-md text-sm text-rose-700">{error}</p>
          <Button
            variant="brand"
            size="lg"
            className="mt-5 rounded-xl"
            onClick={() => void refreshCompanies()}
          >
            Повторить
          </Button>
        </div>
      ) : loading && approvedCompanies.length === 0 ? (
        <div className="surface mt-6 p-10 text-center text-sm text-muted-foreground">
          Загружаем компании…
        </div>
      ) : filtered.length > 0 ? (
        <ul className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2">
          {filtered.map((c) => {
            return (
              <li key={c.id}>
                <Link
                  to={`/companies/${c.id}`}
                  className="group block h-full rounded-[32px] outline-none focus-visible:ring-3 focus-visible:ring-brand/40"
                >
                  <div className="surface flex h-full flex-col rounded-2xl p-6 transition-colors duration-150 group-hover:border-sky-300">
                    <div className="flex items-center gap-3.5">
                      <CompanyLogo company={c} className="size-12 rounded-xl" />
                      <div className="min-w-0 flex-1">
                        <h2 className="truncate text-base font-[550] text-foreground group-hover:text-brand-strong">
                          {c.name}
                        </h2>
                        <p className="text-sm text-muted-foreground">{c.industry}</p>
                      </div>
                      <ArrowUpRight className="size-4 shrink-0 text-muted-foreground opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
                    </div>

                    <p className="mt-4 flex-1 text-sm leading-relaxed text-muted-foreground">{c.description}</p>

                    <div className="mt-4 flex items-center justify-between border-t border-sky-100 pt-4 text-sm">
                      <span className="inline-flex items-center gap-1 text-muted-foreground">
                        <MapPin className="size-3.5" />
                        {c.city}
                      </span>
                      <span className="inline-flex items-center gap-1 text-foreground">
                        <Star className="size-3.5 fill-amber-400 text-amber-400" />
                        {c.rating}
                      </span>
                      <span className="text-brand-strong">{pluralVacancies(c.openJobs)}</span>
                    </div>
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      ) : (
        <div className="mt-6 flex flex-col items-center rounded-2xl border border-dashed bg-white px-6 py-16 text-center">
          <SearchX className="size-10 text-muted-foreground" />
          <h2 className="mt-4 text-lg font-[550]">Компании не найдены</h2>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            Попробуйте изменить поисковый запрос или выбрать другую сферу.
          </p>
          <Button variant="brand" size="lg" className="mt-5 rounded-xl" onClick={reset}>
            Сбросить фильтры
          </Button>
        </div>
      )}
    </div>
  )
}
