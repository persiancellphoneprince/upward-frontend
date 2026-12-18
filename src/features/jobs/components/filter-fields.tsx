import { Popover } from "@base-ui/react/popover"
import { Check, ChevronDown } from "lucide-react"
import { useState, type ReactNode } from "react"

import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import type { Option } from "../lib/filter-options"

export function FilterField({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      {children}
    </div>
  )
}

export function SelectDropdown({
  label,
  value,
  onChange,
  options,
  placeholder = "Любой",
  className,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  options: Option[]
  placeholder?: string
  className?: string
}) {
  const [open, setOpen] = useState(false)
  const current = options.find((o) => o.value === value)
  const all: Option[] = [{ value: "", label: placeholder }, ...options]

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        aria-label={label}
        className={cn(
          "adaptive-pad group flex w-full items-center justify-between rounded-lg border border-input bg-background text-left text-sm outline-none transition-colors hover:border-sky-300 focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-brand/25 data-[popup-open]:border-brand data-[popup-open]:ring-3 data-[popup-open]:ring-brand/25",
          !current && "text-muted-foreground",
          className
        )}
      >
        <span className="truncate">{current?.label ?? placeholder}</span>
        <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-data-[popup-open]:rotate-180" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner side="bottom" sideOffset={6} align="start" collisionAvoidance={{ side: "none", align: "shift" }} className="z-50">
          <Popover.Popup className="max-h-72 w-[var(--anchor-width)] max-w-[calc(100vw-2rem)] min-w-44 origin-[var(--transform-origin)] overflow-auto rounded-xl border border-sky-200 bg-white p-1.5 shadow-xl shadow-sky-500/15 outline-none transition-[opacity,transform] duration-150 data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0">
            <div role="listbox" aria-label={label} className="flex flex-col">
              {all.map((o) => {
                const active = o.value === value
                return (
                  <button
                    key={o.value || "__any"}
                    type="button"
                    role="option"
                    aria-selected={active}
                    onClick={() => {
                      onChange(o.value)
                      setOpen(false)
                    }}
                    className={cn(
                      "adaptive-pad-sm flex items-center justify-between rounded-lg text-left text-sm outline-none transition-colors hover:bg-sky-50 focus-visible:bg-sky-50",
                      active && "font-medium text-brand-strong",
                      !o.value && !active && "text-muted-foreground"
                    )}
                  >
                    {o.label}
                    {active && <Check className="size-4" strokeWidth={2.5} />}
                  </button>
                )
              })}
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}

export function SelectField({
  label,
  className,
  ...rest
}: {
  label: string
  value: string
  onChange: (v: string) => void
  options: Option[]
  placeholder?: string
  className?: string
}) {
  return (
    <FilterField label={label} className={className}>
      <SelectDropdown label={label} {...rest} />
    </FilterField>
  )
}

export function SalaryField({
  from,
  to,
  onChange,
  className,
}: {
  from: string
  to: string
  onChange: (from: string, to: string) => void
  className?: string
}) {
  const clean = (v: string) => v.replace(/\D/g, "")
  return (
    <FilterField label="Зарплата, ₸" className={className}>
      <div className="flex items-center gap-2">
        <Input inputMode="numeric" aria-label="Зарплата от" placeholder="от" value={from} onChange={(e) => onChange(clean(e.target.value), to)} />
        <span className="text-muted-foreground">–</span>
        <Input inputMode="numeric" aria-label="Зарплата до" placeholder="до" value={to} onChange={(e) => onChange(from, clean(e.target.value))} />
      </div>
    </FilterField>
  )
}

export function ChipGroup<T extends string>({
  label,
  options,
  value,
  onChange,
  className,
}: {
  label: string
  options: Option<T>[]
  value: T[]
  onChange: (v: T[]) => void
  className?: string
}) {
  const toggle = (v: T) => onChange(value.includes(v) ? value.filter((i) => i !== v) : [...value, v])
  return (
    <FilterField label={label} className={className}>
      <div role="group" aria-label={label} className="flex flex-wrap gap-2">
        {options.map((o) => {
          const active = value.includes(o.value)
          return (
            <button
              key={o.value}
              type="button"
              aria-pressed={active}
              onClick={() => toggle(o.value)}
              className={cn(
                "adaptive-pad-sm rounded-lg border text-sm outline-none transition-colors focus-visible:ring-3 focus-visible:ring-brand/30",
                active
                  ? "border-brand bg-brand-soft font-medium text-brand-strong"
                  : "border-input bg-background text-foreground/80 hover:border-sky-300 hover:bg-sky-50"
              )}
            >
              {o.label}
            </button>
          )
        })}
      </div>
    </FilterField>
  )
}

export function MultiSelectField<T extends string>({
  label,
  options,
  value,
  onChange,
  placeholder = "Любой",
  className,
}: {
  label: string
  options: Option<T>[]
  value: T[]
  onChange: (v: T[]) => void
  placeholder?: string
  className?: string
}) {
  const toggle = (v: T) => onChange(value.includes(v) ? value.filter((i) => i !== v) : [...value, v])
  const first = options.find((o) => o.value === value[0])?.label
  const summary = value.length === 0 ? placeholder : value.length === 1 ? first : `${first} +${value.length - 1}`

  return (
    <FilterField label={label} className={className}>
      <Popover.Root>
        <Popover.Trigger
          aria-label={label}
          className={cn(
            "adaptive-pad group flex w-full items-center justify-between rounded-lg border border-input bg-background text-left text-sm outline-none transition-colors hover:border-sky-300 focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-brand/25 data-[popup-open]:border-brand data-[popup-open]:ring-3 data-[popup-open]:ring-brand/25",
            value.length === 0 && "text-muted-foreground"
          )}
        >
          <span className="truncate">{summary}</span>
          <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-data-[popup-open]:rotate-180" />
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Positioner side="bottom" sideOffset={6} align="start" collisionAvoidance={{ side: "none", align: "shift" }} className="z-50">
            <Popover.Popup className="max-h-72 w-[var(--anchor-width)] max-w-[calc(100vw-2rem)] min-w-44 origin-[var(--transform-origin)] overflow-auto rounded-xl border border-sky-200 bg-white p-1.5 shadow-xl shadow-sky-500/15 outline-none transition-[opacity,transform] duration-150 data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0">
              <div role="group" aria-label={label} className="flex flex-col">
                {options.map((o) => {
                  const active = value.includes(o.value)
                  return (
                    <button
                      key={o.value}
                      type="button"
                      role="checkbox"
                      aria-checked={active}
                      onClick={() => toggle(o.value)}
                      className={cn(
                        "adaptive-pad-sm flex items-center rounded-lg text-left text-sm outline-none transition-colors hover:bg-sky-50 focus-visible:bg-sky-50",
                        active && "font-medium text-brand-strong"
                      )}
                    >
                      <span
                        className={cn(
                          "grid size-4 shrink-0 place-items-center rounded border transition-colors",
                          active ? "border-brand bg-brand text-white" : "border-input bg-white"
                        )}
                      >
                        {active && <Check className="size-3" strokeWidth={3} />}
                      </span>
                      {o.label}
                    </button>
                  )
                })}
              </div>
              {value.length > 0 && (
                <button
                  type="button"
                  onClick={() => onChange([])}
                  className="mt-1 w-full rounded-lg border-t px-2.5 pt-2 pb-1.5 text-left text-xs text-muted-foreground outline-none hover:text-foreground"
                >
                  Сбросить
                </button>
              )}
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
    </FilterField>
  )
}
