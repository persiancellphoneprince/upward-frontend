import { X } from "lucide-react"

import type { ActiveTag, JobFilters } from "../lib/filters"

export function ActiveTags({
  tags,
  filters,
  onChange,
  onReset,
}: {
  tags: ActiveTag[]
  filters: JobFilters
  onChange: (f: JobFilters) => void
  onReset: () => void
}) {
  if (!tags.length) return null
  return (
    <ul className="flex flex-wrap items-center gap-2" aria-label="Активные фильтры">
      {tags.map((t) => (
        <li key={t.id}>
          <button
            type="button"
            onClick={() => onChange(t.clear(filters))}
            aria-label={`Убрать фильтр: ${t.label}`}
            className="adaptive-pad-sm inline-flex items-center rounded-full bg-brand-soft text-sm font-medium text-brand-strong outline-none transition-colors hover:bg-sky-100 focus-visible:ring-3 focus-visible:ring-brand/30"
          >
            {t.label}
            <X className="size-3.5" />
          </button>
        </li>
      ))}
      <li>
        <button type="button" onClick={onReset} className="rounded-md px-2 text-sm text-muted-foreground underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-3 focus-visible:ring-brand/30">
          Сбросить всё
        </button>
      </li>
    </ul>
  )
}
