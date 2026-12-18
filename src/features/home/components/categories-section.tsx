import { Link } from "react-router"

import { Reveal } from "@/components/shared/reveal"
import { SectionHeading } from "@/components/shared/section-heading"
import { categories } from "@/data/mock/categories"
import { useJobsStore } from "@/features/jobs/lib/jobs-store"
import { CategoryIcon } from "./category-icon"

const categoryHints: Record<string, string> = {
  it: "Frontend, Backend, Mobile, QA",
  design: "Product, UI/UX, Графика, Motion",
  marketing: "Performance, SMM, Бренд, PR",
  analytics: "Data, Product, BI, SQL",
  sales: "B2B, Account, Развитие бизнеса",
  support: "Customer Success, Техподдержка",
  finance: "Финмодели, Аудит, Бухгалтерия",
  education: "Методика, Наставничество, EdTech",
}

// Even count (8 categories = 4 balanced rows of 2)
const featuredCategories = categories.slice(0, 8)

export function CategoriesSection() {
  const { allJobs } = useJobsStore()

  return (
    <section className="mx-auto max-w-6xl px-4 pt-20 sm:px-6">
      <Reveal>
        <SectionHeading
          title="Популярные категории"
          description="Выбери направление и посмотри актуальные вакансии."
          href="/jobs"
          hrefLabel="Все вакансии"
        />
      </Reveal>

      <Reveal delay={60}>
        <ul className="grid grid-cols-1 border-t border-slate-200/70 sm:grid-cols-2 sm:gap-x-10">
          {featuredCategories.map((c) => (
            <li key={c.id} className="border-b border-slate-200/70">
              <Link
                to={`/jobs?category=${c.id}`}
                className="group flex items-center gap-4 py-5 outline-none focus-visible:ring-3 focus-visible:ring-brand/30"
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand-strong transition-colors duration-150 group-hover:bg-brand group-hover:text-white">
                  <CategoryIcon name={c.icon} className="size-5" />
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block truncate text-base font-[550] text-foreground transition-colors duration-150 group-hover:text-brand-strong">
                    {c.name}
                  </span>
                  <span className="mt-0.5 block truncate text-xs text-muted-foreground sm:text-sm">
                    {categoryHints[c.id] ?? "Актуальные предложения"}
                  </span>
                </span>

                <span className="adaptive-pad-xs shrink-0 rounded-full bg-slate-100/80 text-xs text-slate-600 tabular-nums transition-colors duration-150 group-hover:bg-sky-100 group-hover:text-brand-strong">
                  {allJobs.filter((j) => j.categoryId === c.id).length}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  )
}
