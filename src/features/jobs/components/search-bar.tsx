import type { ReactNode } from "react"
import { Search, SlidersHorizontal } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { JobFilters } from "../lib/filters"

export function SearchBar({
  filters,
  onChange,
  onSubmit,
  filtersOpen,
  onToggleFilters,
  activeCount = 0,
  panelId,
  className,
}: {
  filters: JobFilters
  onChange: (f: JobFilters) => void
  onSubmit: () => void
  /** When provided, shows the sliders button that toggles the filters panel */
  onToggleFilters?: () => void
  filtersOpen?: boolean
  activeCount?: number
  panelId?: string
  className?: string
}): ReactNode {
  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit()
      }}
      className={cn(
        "flex items-center gap-1.5 rounded-[26px] border border-slate-200/90 bg-white p-1.5 shadow-[0_14px_38px_-14px_rgba(15,23,42,0.16),0_2px_6px_-2px_rgba(15,23,42,0.05)] [corner-shape:squircle] sm:gap-2 sm:rounded-[32px] sm:p-2",
        className
      )}
    >
      <label className="flex min-w-0 flex-1 items-center gap-2.5 pl-2.5 sm:gap-3 sm:pl-4">
        <Search className="size-4 shrink-0 text-muted-foreground sm:size-5" aria-hidden />
        <span className="sr-only">Должность или ключевые слова</span>
        <input
          value={filters.query}
          onChange={(e) => onChange({ ...filters, query: e.target.value })}
          placeholder="Должность или ключевые слова"
          className="h-11 w-full min-w-0 bg-transparent text-base outline-none placeholder:text-muted-foreground sm:h-12"
        />
      </label>
      {onToggleFilters && (
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Фильтры"
          aria-expanded={filtersOpen}
          aria-controls={panelId}
          onClick={onToggleFilters}
          className="relative size-11 rounded-[20px] sm:size-12 sm:rounded-[24px]"
        >
          <SlidersHorizontal className="size-4 sm:size-5" />
          {activeCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-brand text-[11px] font-semibold text-white">
              {activeCount}
            </span>
          )}
        </Button>
      )}
      <Button
        type="submit"
        variant="brand"
        size="lg"
        className="rounded-[20px] px-4 text-sm sm:rounded-[24px] sm:px-5 sm:text-base"
      >
        Найти
      </Button>
    </form>
  )
}
