import { categories } from "@/data/mock/categories"
import { toKzt } from "@/lib/format"
import type {
  EmploymentType,
  Experience,
  ExtraCondition,
  Job,
  PositionLevel,
  PostedPeriod,
  Schedule,
  WorkFormat,
} from "@/types/job"
import {
  employmentOptions,
  experienceOptions,
  extraOptions,
  formatOptions,
  labelOf,
  levelOptions,
  postedOptions,
  scheduleOptions,
  type SortKey,
} from "./filter-options"

export interface JobFilters {
  query: string
  location: string
  salaryFrom: string
  salaryTo: string
  formats: WorkFormat[]
  experience: Experience | ""
  employment: EmploymentType[]
  schedules: Schedule[]
  posted: PostedPeriod | ""
  extras: ExtraCondition[]
  levels: PositionLevel[]
  category: string
}

export type FilterKey =
  | "salary"
  | "location"
  | "format"
  | "experience"
  | "employment"
  | "schedule"
  | "posted"
  | "extras"
  | "level"
  | "category"

export const emptyFilters: JobFilters = {
  query: "",
  location: "",
  salaryFrom: "",
  salaryTo: "",
  formats: [],
  experience: "",
  employment: [],
  schedules: [],
  posted: "",
  extras: [],
  levels: [],
  category: "",
}

const listKeys = ["formats", "employment", "schedules", "extras", "levels"] as const

export function filtersToParams(f: JobFilters): URLSearchParams {
  const p = new URLSearchParams()
  for (const [k, v] of Object.entries(f)) {
    if (Array.isArray(v)) {
      if (v.length) p.set(k, v.join(","))
    } else if (v) p.set(k, v)
  }
  return p
}

export function paramsToFilters(p: URLSearchParams): JobFilters {
  const f: JobFilters = { ...emptyFilters }
  for (const k of Object.keys(emptyFilters) as (keyof JobFilters)[]) {
    const raw = p.get(k)
    if (!raw) continue
    if ((listKeys as readonly string[]).includes(k)) {
      ;(f[k] as string[]) = raw.split(",").filter(Boolean)
    } else {
      ;(f[k] as string) = raw
    }
  }
  return f
}

export function applyFilters(list: Job[], f: JobFilters, sort: SortKey): Job[] {
  const q = f.query.trim().toLowerCase()
  const from = Number(f.salaryFrom) || 0
  const to = Number(f.salaryTo) || 0
  const maxDays = f.posted ? Number(f.posted) : Infinity

  const result = list.filter((j) => {
    if (q) {
      const hay = `${j.title} ${j.companyName} ${j.skills.join(" ")}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    if (f.location && j.city !== f.location) return false
    const jobFromKzt = j.salaryFrom ? toKzt(j.salaryFrom, j.currency) : undefined
    const jobToKzt = j.salaryTo ? toKzt(j.salaryTo, j.currency) : undefined
    if (from && (jobToKzt ?? jobFromKzt ?? 0) < from) return false
    if (to) {
      const minSalary = jobFromKzt ?? jobToKzt
      if (minSalary === undefined || minSalary > to) return false
    }
    if (f.formats.length && !f.formats.includes(j.format)) return false
    if (f.experience && j.experience !== f.experience) return false
    if (f.employment.length && !f.employment.includes(j.employment)) return false
    if (f.schedules.length && !f.schedules.includes(j.schedule)) return false
    if (j.postedDaysAgo > maxDays) return false
    if (f.extras.length && !f.extras.every((e) => j.extras.includes(e))) return false
    if (f.levels.length && !f.levels.includes(j.level)) return false
    if (f.category && j.categoryId !== f.category) return false
    return true
  })

  return result.sort((a, b) => {
    if (sort === "new") return a.postedDaysAgo - b.postedDaysAgo
    if (sort === "salary") {
      const aMax = toKzt(a.salaryTo ?? a.salaryFrom ?? 0, a.currency)
      const bMax = toKzt(b.salaryTo ?? b.salaryFrom ?? 0, b.currency)
      return bMax - aMax
    }
    return b.relevance - a.relevance
  })
}

export interface ActiveTag {
  id: string
  label: string
  clear: (f: JobFilters) => JobFilters
}

export function getActiveTags(f: JobFilters): ActiveTag[] {
  const tags: ActiveTag[] = []
  if (f.query.trim())
    tags.push({ id: "query", label: `«${f.query.trim()}»`, clear: (x) => ({ ...x, query: "" }) })
  if (f.location)
    tags.push({ id: "location", label: f.location, clear: (x) => ({ ...x, location: "" }) })
  if (f.salaryFrom || f.salaryTo) {
    const label = `Зарплата ${f.salaryFrom ? `от ${Number(f.salaryFrom).toLocaleString("ru-RU")}` : ""}${f.salaryTo ? ` до ${Number(f.salaryTo).toLocaleString("ru-RU")}` : ""}`
    tags.push({ id: "salary", label, clear: (x) => ({ ...x, salaryFrom: "", salaryTo: "" }) })
  }
  if (f.experience)
    tags.push({
      id: "experience",
      label: `Опыт: ${labelOf(experienceOptions, f.experience)}`,
      clear: (x) => ({ ...x, experience: "" }),
    })
  if (f.posted)
    tags.push({
      id: "posted",
      label: labelOf(postedOptions, f.posted),
      clear: (x) => ({ ...x, posted: "" }),
    })
  if (f.category)
    tags.push({
      id: "category",
      label: categories.find((c) => c.id === f.category)?.name ?? f.category,
      clear: (x) => ({ ...x, category: "" }),
    })

  const lists: [typeof listKeys[number], typeof formatOptions | typeof employmentOptions | typeof scheduleOptions | typeof extraOptions | typeof levelOptions][] = [
    ["formats", formatOptions],
    ["employment", employmentOptions],
    ["schedules", scheduleOptions],
    ["extras", extraOptions],
    ["levels", levelOptions],
  ]
  for (const [key, opts] of lists) {
    for (const v of f[key] as string[]) {
      tags.push({
        id: `${key}:${v}`,
        label: (opts as { value: string; label: string }[]).find((o) => o.value === v)?.label ?? v,
        clear: (x) => ({ ...x, [key]: (x[key] as string[]).filter((i) => i !== v) }),
      })
    }
  }
  return tags
}
