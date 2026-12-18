import { useEffect, useState, type CSSProperties } from "react"
import { Link, useNavigate } from "react-router"

import { Button } from "@/components/ui/button"
import { ActiveTags } from "@/features/jobs/components/active-tags"
import { Expandable } from "@/features/jobs/components/expandable"
import { FiltersPanel } from "@/features/jobs/components/filters-panel"
import { SearchBar } from "@/features/jobs/components/search-bar"
import { emptyFilters, filtersToParams, getActiveTags, type FilterKey, type JobFilters } from "@/features/jobs/lib/filters"
import { HeroBackdrop } from "./hero-backdrop"

const allFields: FilterKey[] = [
  "location",
  "salary",
  "experience",
  "posted",
  "category",
  "employment",
  "format",
  "schedule",
  "level",
  "extras",
]

const popularSearches = [
  { label: "Аналитика", to: "/jobs?category=analytics" },
  { label: "Гибрид", to: "/jobs?formats=hybrid" },
  { label: "Разработка", to: "/jobs?category=it" },
  { label: "Маркетинг", to: "/jobs?category=marketing" },
  { label: "Релокация", to: "/jobs?extras=relocation" },
]

const delay = (ms: number): CSSProperties => ({ "--hero-delay": `${ms}ms` }) as CSSProperties

const rotatingEndings = [
  "возможностей.",
  "сильной команды.",
  "нового шага.",
  "верного выбора.",
  "интересного проекта.",
  "первого отклика.",
  "движения вверх.",
]

export function HeroSection() {
  const navigate = useNavigate()
  const [filters, setFilters] = useState<JobFilters>(emptyFilters)
  const [open, setOpen] = useState(false)
  const [wordIndex, setWordIndex] = useState(0)
  const [charCount, setCharCount] = useState(rotatingEndings[0].length)
  const [phase, setPhase] = useState<"pause" | "erasing" | "typing">("pause")
  const tags = getActiveTags({ ...filters, query: "" })

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const current = rotatingEndings[wordIndex]

    if (phase === "pause") {
      const id = window.setTimeout(() => setPhase("erasing"), 2400)
      return () => window.clearTimeout(id)
    }

    if (phase === "erasing") {
      if (charCount > 0) {
        const id = window.setTimeout(() => setCharCount((c) => c - 1), 36)
        return () => window.clearTimeout(id)
      }
      const id = window.setTimeout(() => {
        setWordIndex((prev) => (prev + 1) % rotatingEndings.length)
        setPhase("typing")
      }, 240)
      return () => window.clearTimeout(id)
    }

    // phase === "typing"
    if (charCount < current.length) {
      const nextCh = current[charCount]
      const ms = nextCh === " " ? 95 : 62 + ((charCount * 13) % 24)
      const id = window.setTimeout(() => setCharCount((c) => c + 1), ms)
      return () => window.clearTimeout(id)
    }

    const id = window.setTimeout(() => setPhase("pause"), 0)
    return () => window.clearTimeout(id)
  }, [phase, charCount, wordIndex])

  const displayed = rotatingEndings[wordIndex].slice(0, charCount)
  const hasPeriod = displayed.endsWith(".")
  const mainText = hasPeriod ? displayed.slice(0, -1) : displayed

  const submit = () => navigate(`/jobs?${filtersToParams(filters).toString()}`)

  return (
    <section className="relative isolate">
      <HeroBackdrop />
      <div className="mx-auto flex max-w-5xl flex-col items-center px-4 pt-14 pb-10 text-center sm:px-6 sm:pt-20 sm:pb-12 lg:pt-24">
        {/* Stationary top line + smooth type & erase on the second line */}
        <h1
          style={delay(0)}
          className="hero-enter mt-6 max-w-4xl text-[2rem] leading-[1.12] font-bold tracking-[-0.03em] text-slate-950 sm:mt-10 sm:text-5xl lg:text-[3.75rem]"
        >
          <span className="block">Твоё будущее начинается</span>
          <span
            className="mt-0.5 inline-flex min-h-[1.15em] max-w-full flex-wrap items-baseline justify-center sm:flex-nowrap sm:whitespace-nowrap"
            aria-live="polite"
          >
            <span>
              с{"\u00A0"}
              {mainText}
              {hasPeriod && <span className="text-brand">.</span>}
            </span>
            <span
              aria-hidden
              className={`ml-1 inline-block h-[0.84em] w-[3px] translate-y-[0.06em] rounded-full bg-brand shadow-[0_0_10px_rgba(2,132,199,0.4)] align-baseline ${
                phase === "pause" ? "caret-blink" : "opacity-100"
              }`}
            />
          </span>
        </h1>

        <p
          style={delay(80)}
          className="hero-enter mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg"
        >
          Соединяем талантливых специалистов и компании, которые ищут именно тебя.
        </p>

        {/* Primary functional search */}
        <div
          style={delay(150)}
          className="hero-enter mt-9 w-full max-w-3xl text-left sm:mt-10"
        >
          <SearchBar
            filters={filters}
            onChange={setFilters}
            onSubmit={submit}
            filtersOpen={open}
            onToggleFilters={() => setOpen((v) => !v)}
            activeCount={tags.length}
            panelId="home-filters"
            className="transition-shadow duration-300 focus-within:ring-2 focus-within:ring-sky-300/60"
          />

          <Expandable open={open} id="home-filters">
            <div className="surface mt-3 p-5 sm:p-6">
              <FiltersPanel filters={filters} onChange={setFilters} fields={allFields} />
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <ActiveTags
                  tags={tags}
                  filters={filters}
                  onChange={setFilters}
                  onReset={() => setFilters({ ...emptyFilters, query: filters.query })}
                />
                <div className="ml-auto flex gap-2">
                  <Button
                    variant="ghost"
                    size="lg"
                    onClick={() => setFilters({ ...emptyFilters, query: filters.query })}
                  >
                    Сбросить
                  </Button>
                  <Button variant="brand" size="lg" onClick={submit}>
                    Применить
                  </Button>
                </div>
              </div>
            </div>
          </Expandable>

          {/* Subtle quick queries */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-sm">
            <span className="text-slate-400">Часто ищут:</span>
            {popularSearches.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                className="rounded-md px-1 py-0.5 text-slate-500 transition-colors duration-150 outline-none hover:text-slate-950 focus-visible:ring-3 focus-visible:ring-brand/30"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
