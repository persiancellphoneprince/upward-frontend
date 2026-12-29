import { useMemo, useState } from "react"
import { AlertCircle, SearchX } from "lucide-react"
import { useSearchParams } from "react-router"

import { Button } from "@/components/ui/button"
import { useJobsStore } from "@/features/jobs/lib/jobs-store"
import { ActiveTags } from "@/features/jobs/components/active-tags"
import { Expandable } from "@/features/jobs/components/expandable"
import { FiltersPanel } from "@/features/jobs/components/filters-panel"
import { JobCard } from "@/features/jobs/components/job-card"
import { SelectDropdown } from "@/features/jobs/components/filter-fields"
import { QuickFilters } from "@/features/jobs/components/quick-filters"
import { SearchBar } from "@/features/jobs/components/search-bar"
import { sortOptions, type SortKey } from "@/features/jobs/lib/filter-options"
import { applyFilters, emptyFilters, filtersToParams, getActiveTags, paramsToFilters, type FilterKey, type JobFilters } from "@/features/jobs/lib/filters"

const extraFields: FilterKey[] = ["employment", "schedule", "posted", "category", "level", "extras"]
const hiddenTagPrefixes = ["employment", "schedules", "posted", "category", "levels", "extras"]

function plural(n: number) {
  const m10 = n % 10
  const m100 = n % 100
  if (m10 === 1 && m100 !== 11) return "вакансия"
  if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return "вакансии"
  return "вакансий"
}

export function JobsPage() {
  const [params, setParams] = useSearchParams()
  const [open, setOpen] = useState(false)

  const filters = useMemo(() => paramsToFilters(params), [params])
  const sort = (params.get("sort") as SortKey) || "relevance"

  const update = (f: JobFilters, s: SortKey = sort) => {
    const p = filtersToParams(f)
    if (s !== "relevance") p.set("sort", s)
    setParams(p, { replace: true })
  }

  const { allJobs, loading, error, refreshJobsCatalog } = useJobsStore()
  const results = useMemo(() => applyFilters(allJobs, filters, sort), [allJobs, filters, sort])
  const tags = getActiveTags(filters)
  const hiddenActive = tags.filter((t) => hiddenTagPrefixes.some((p) => t.id.startsWith(p))).length

  return (
    <div className="mx-auto max-w-6xl px-4 pt-10 sm:px-6 sm:pt-14">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Найти работу</h1>
      <p className="mt-2 mb-6 text-muted-foreground">Ищи вакансии по должности, зарплате, формату и опыту.</p>

      <SearchBar filters={filters} onChange={(f) => update(f)} onSubmit={() => undefined} />

      <div className="mt-4 rounded-[24px] border border-sky-200 bg-white p-3 shadow-lg shadow-sky-500/10 sm:p-3.5">
        <QuickFilters filters={filters} onChange={(f) => update(f)} open={open} onToggle={() => setOpen((v) => !v)} hiddenActiveCount={hiddenActive} panelId="all-filters" />
        <Expandable open={open} id="all-filters">
          <div className="mt-5 border-t pt-5">
            <FiltersPanel filters={filters} onChange={(f) => update(f)} fields={extraFields} />
          </div>
        </Expandable>
      </div>

      <div className="mt-5 flex flex-col gap-4">
        <ActiveTags tags={tags} filters={filters} onChange={(f) => update(f)} onReset={() => update(emptyFilters)} />
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground" aria-live="polite">
            Найдено <span className="font-semibold text-foreground">{results.length}</span> {plural(results.length)}
          </p>
          <div className="flex w-full items-center gap-2 text-sm sm:w-auto">
            <span className="shrink-0 text-muted-foreground">Сортировка:</span>
            <div className="min-w-0 flex-1 sm:w-60 sm:flex-none">
              <SelectDropdown
                label="Сортировка"
                value={sort}
                onChange={(v) => update(filters, (v || "relevance") as SortKey)}
                options={sortOptions}
                placeholder="По релевантности"
              />
            </div>
          </div>
        </div>
      </div>

      {error ? (
        <div
          role="alert"
          className="mt-6 flex flex-col items-center rounded-2xl border border-rose-200 bg-rose-50/70 px-6 py-12 text-center"
        >
          <AlertCircle className="size-10 text-rose-500" />
          <h2 className="mt-3 text-lg font-semibold text-rose-900">Ошибка загрузки вакансий</h2>
          <p className="mt-1 max-w-md text-sm text-rose-700">{error}</p>
          <Button
            variant="brand"
            size="lg"
            className="mt-5 rounded-xl"
            onClick={() => void refreshJobsCatalog()}
          >
            Повторить
          </Button>
        </div>
      ) : loading && allJobs.length === 0 ? (
        <div className="surface mt-6 p-10 text-center text-sm text-muted-foreground">
          Загружаем вакансии…
        </div>
      ) : results.length ? (
        <ul className="mt-4 flex flex-col gap-3">
          {results.map((j) => (
            <li key={j.id}><JobCard job={j} /></li>
          ))}
        </ul>
      ) : (
        <div className="mt-6 flex flex-col items-center rounded-2xl border border-dashed bg-white px-6 py-16 text-center">
          <SearchX className="size-10 text-muted-foreground" />
          <h2 className="mt-4 text-lg font-semibold">Ничего не найдено</h2>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">Попробуйте изменить запрос или убрать часть фильтров.</p>
          <Button variant="brand" size="lg" className="mt-5" onClick={() => update(emptyFilters)}>Сбросить фильтры</Button>
        </div>
      )}
    </div>
  )
}
