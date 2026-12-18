import { SlidersHorizontal } from "lucide-react"

import { Button } from "@/components/ui/button"
import { MultiSelectField, SalaryField, SelectField } from "./filter-fields"
import { experienceOptions, formatOptions, locationOptions } from "../lib/filter-options"
import type { JobFilters } from "../lib/filters"

/** Horizontal area with the 4 primary filters + "Все фильтры" toggle. */
export function QuickFilters({
  filters,
  onChange,
  open,
  onToggle,
  hiddenActiveCount,
  panelId,
}: {
  filters: JobFilters
  onChange: (f: JobFilters) => void
  open: boolean
  onToggle: () => void
  hiddenActiveCount: number
  panelId: string
}) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
      <SalaryField className="lg:w-60" from={filters.salaryFrom} to={filters.salaryTo} onChange={(a, b) => onChange({ ...filters, salaryFrom: a, salaryTo: b })} />
      <SelectField className="lg:w-48" label="Локация" value={filters.location} onChange={(v) => onChange({ ...filters, location: v })} options={locationOptions} />
      <MultiSelectField className="lg:flex-1" label="Формат работы" options={formatOptions} value={filters.formats} onChange={(v) => onChange({ ...filters, formats: v })} />
      <SelectField className="lg:w-44" label="Опыт" value={filters.experience} onChange={(v) => onChange({ ...filters, experience: v as JobFilters["experience"] })} options={experienceOptions} />
      <Button type="button" variant="outline" aria-expanded={open} aria-controls={panelId} onClick={onToggle} className="shrink-0">
        <SlidersHorizontal className="size-4" />
        Все фильтры
        {hiddenActiveCount > 0 && <span className="grid size-5 place-items-center rounded-full bg-brand text-[11px] text-white">{hiddenActiveCount}</span>}
      </Button>
    </div>
  )
}
