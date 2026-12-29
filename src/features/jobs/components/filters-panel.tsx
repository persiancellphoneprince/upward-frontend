import {
  employmentOptions,
  experienceOptions,
  extraOptions,
  formatOptions,
  levelOptions,
  locationOptions,
  postedOptions,
  scheduleOptions,
} from "../lib/filter-options"
import type { FilterKey, JobFilters } from "../lib/filters"
import { useJobsStore } from "../lib/jobs-store"
import { MultiSelectField, SalaryField, SelectField } from "./filter-fields"


export function FiltersPanel({
  filters,
  onChange,
  fields,
}: {
  filters: JobFilters
  onChange: (f: JobFilters) => void
  fields: FilterKey[]
}) {
  const { categories } = useJobsStore()
  const set = (patch: Partial<JobFilters>) => onChange({ ...filters, ...patch })

  const render = (key: FilterKey) => {
    switch (key) {
      case "salary":
        return <SalaryField key={key} from={filters.salaryFrom} to={filters.salaryTo} onChange={(a, b) => set({ salaryFrom: a, salaryTo: b })} />
      case "location":
        return <SelectField key={key} label="Город или регион" value={filters.location} onChange={(v) => set({ location: v })} options={locationOptions} />
      case "experience":
        return <SelectField key={key} label="Опыт" value={filters.experience} onChange={(v) => set({ experience: v as JobFilters["experience"] })} options={experienceOptions} />
      case "posted":
        return <SelectField key={key} label="Дата публикации" value={filters.posted} onChange={(v) => set({ posted: v as JobFilters["posted"] })} options={postedOptions} />
      case "category":
        return <SelectField key={key} label="Сфера деятельности" value={filters.category} onChange={(v) => set({ category: v })} options={categories.map((c) => ({ value: c.id, label: c.name }))} />
      case "format":
        return <MultiSelectField key={key} label="Формат работы" options={formatOptions} value={filters.formats} onChange={(v) => set({ formats: v })} />
      case "employment":
        return <MultiSelectField key={key} label="Тип занятости" options={employmentOptions} value={filters.employment} onChange={(v) => set({ employment: v })} />
      case "schedule":
        return <MultiSelectField key={key} label="График работы" options={scheduleOptions} value={filters.schedules} onChange={(v) => set({ schedules: v })} />
      case "extras":
        return <MultiSelectField key={key} label="Дополнительные условия" options={extraOptions} value={filters.extras} onChange={(v) => set({ extras: v })} />
      case "level":
        return <MultiSelectField key={key} label="Уровень позиции" options={levelOptions} value={filters.levels} onChange={(v) => set({ levels: v })} />
    }
  }

  // Every filter is a uniform dropdown/field, so a plain grid stays even.
  // If the last row is incomplete, the final field stretches to fill it.
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:[&>*:last-child:nth-child(3n+1)]:col-span-3 lg:[&>*:last-child:nth-child(3n+2)]:col-span-2">
      {fields.map(render)}
    </div>
  )
}
