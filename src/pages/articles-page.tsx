import { useEffect, useMemo, useRef, useState } from "react"
import { ArrowRight, ChevronDown, Clock } from "lucide-react"
import { Link, useParams, useSearchParams } from "react-router"

import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { articles } from "@/data/mock/articles"
import { cn } from "@/lib/utils"

const tags = ["Все", ...Array.from(new Set(articles.map((a) => a.tag)))]

export function ArticlesPage() {
  const { id: paramId } = useParams<{ id?: string }>()
  const [searchParams, setSearchParams] = useSearchParams()
  const initialOpen = paramId ?? searchParams.get("open")

  const [activeTag, setActiveTag] = useState("Все")
  const [openIds, setOpenIds] = useState<Set<string>>(() =>
    initialOpen && articles.some((a) => a.id === initialOpen) ? new Set([initialOpen]) : new Set()
  )

  const itemRefs = useRef<Record<string, HTMLLIElement | null>>({})

  const [prevTarget, setPrevTarget] = useState(initialOpen)
  if (initialOpen !== prevTarget) {
    setPrevTarget(initialOpen)
    if (initialOpen && articles.some((a) => a.id === initialOpen)) {
      setActiveTag("Все")
      setOpenIds((prev) => {
        const next = new Set(prev)
        next.add(initialOpen)
        return next
      })
    }
  }

  useEffect(() => {
    if (!initialOpen) return
    const el = itemRefs.current[initialOpen]
    if (!el) return
    const id = window.setTimeout(() => {
      el.scrollIntoView({ behavior: "smooth", block: "start" })
    }, 80)
    return () => window.clearTimeout(id)
  }, [initialOpen])

  const filtered = useMemo(() => {
    if (activeTag === "Все") return articles
    return articles.filter((a) => a.tag === activeTag)
  }, [activeTag])

  const toggleArticle = (id: string) => {
    setOpenIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
        if (searchParams.get("open") === id) {
          setSearchParams({}, { replace: true })
        }
      } else {
        next.add(id)
      }
      return next
    })
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pt-10 pb-20 sm:px-6 sm:pt-14">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs tracking-wider text-muted-foreground uppercase">Журнал Upward.</p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight sm:text-4xl">
            Статьи и советы по карьере
          </h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            Нажмите на любую статью, чтобы развернуть её прямо на этой странице.
          </p>
        </div>

        {/* Tag filters */}
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => {
            const active = activeTag === tag
            return (
              <button
                key={tag}
                type="button"
                onClick={() => setActiveTag(tag)}
                className={cn(
                  "adaptive-pad-sm rounded-lg border text-sm transition-colors outline-none focus-visible:ring-3 focus-visible:ring-brand/30",
                  active
                    ? "border-brand bg-brand-soft text-brand-strong"
                    : "border-slate-200 bg-white text-muted-foreground hover:border-sky-300 hover:text-foreground"
                )}
              >
                {tag}
              </button>
            )
          })}
        </div>
      </div>

      {/* Expandable wide article cards */}
      <ul className="mt-8 space-y-5">
        {filtered.map((article) => {
          const isOpen = openIds.has(article.id)
          const panelId = `article-panel-${article.id}`

          return (
            <li
              key={article.id}
              ref={(el) => {
                itemRefs.current[article.id] = el
              }}
              className="scroll-mt-24"
            >
              <article
                className={cn(
                  "surface overflow-hidden transition-colors duration-150",
                  isOpen ? "border-sky-300/90" : "hover:border-sky-300"
                )}
              >
                {/* Clickable summary header */}
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggleArticle(article.id)}
                  className="group flex w-full flex-col gap-5 p-5 text-left outline-none focus-visible:ring-3 focus-visible:ring-brand/30 sm:flex-row sm:items-center sm:justify-between sm:p-7"
                >
                  {!isOpen && (
                    <div className="h-44 w-full shrink-0 overflow-hidden rounded-2xl bg-sky-50 sm:h-32 sm:w-52">
                      <img
                        src={article.image}
                        alt={article.imageAlt}
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                      <Badge variant="brand" className="rounded-lg">
                        {article.tag}
                      </Badge>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="size-3.5" />
                        {article.readMinutes} мин чтения
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{article.publishedAt}</span>
                    </div>

                    <h2
                      className={cn(
                        "mt-2.5 text-xl leading-snug font-bold tracking-tight transition-colors duration-150 sm:text-2xl",
                        isOpen
                          ? "text-brand-strong"
                          : "text-slate-950 group-hover:text-brand-strong"
                      )}
                    >
                      {article.title}
                    </h2>

                    <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                      {article.excerpt}
                    </p>
                  </div>

                  <span className="adaptive-pad-sm inline-flex shrink-0 self-start items-center rounded-xl border border-slate-200/90 bg-slate-50 text-xs font-[550] text-slate-700 transition-colors duration-150 group-hover:border-sky-200 group-hover:bg-brand-soft group-hover:text-brand-strong sm:self-center sm:text-sm">
                    <span>{isOpen ? "Свернуть" : "Читать"}</span>
                    <ChevronDown
                      className={cn(
                        "size-4 transition-transform duration-250",
                        isOpen && "rotate-180 text-brand-strong"
                      )}
                    />
                  </span>
                </button>

                {/* Smooth unfolding article content */}
                <div
                  id={panelId}
                  role="region"
                  aria-hidden={!isOpen}
                  className={cn(
                    "grid transition-[grid-template-rows] duration-300 ease-out",
                    isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                  )}
                >
                  <div className="overflow-hidden">
                    <div className="border-t border-slate-100 px-5 pt-6 pb-7 sm:px-8 sm:pt-7 sm:pb-9">
                      {/* Full-width editorial cover photo inside the expanded article */}
                      <div className="h-56 w-full overflow-hidden rounded-2xl bg-sky-50 sm:h-80">
                        <img
                          src={article.image}
                          alt={article.imageAlt}
                          decoding="async"
                          className="h-full w-full object-cover"
                        />
                      </div>

                      {/* Lead paragraph */}
                      <p className="mt-6 rounded-2xl bg-slate-50/80 p-5 text-base leading-relaxed text-slate-700 sm:p-6 sm:text-lg">
                        {article.lead}
                      </p>

                      {/* Article body sections */}
                      <div className="mt-7 space-y-7">
                        {article.sections.map((sec) => (
                          <section key={sec.heading}>
                            <h3 className="text-lg font-[550] tracking-tight text-slate-950 sm:text-xl">
                              {sec.heading}
                            </h3>
                            <div className="mt-2.5 max-w-4xl space-y-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                              {sec.paragraphs.map((p, idx) => (
                                <p key={idx}>{p}</p>
                              ))}
                            </div>

                            {sec.bullets && sec.bullets.length > 0 && (
                              <ul className="mt-4 divide-y divide-slate-100 border-y border-slate-100 text-sm leading-relaxed text-slate-700 sm:text-[15px]">
                                {sec.bullets.map((b, idx) => (
                                  <li key={idx} className="flex items-baseline gap-4 py-3">
                                    <span className="w-5 shrink-0 text-xs text-brand-strong tabular-nums">
                                      {String(idx + 1).padStart(2, "0")}
                                    </span>
                                    <span className="max-w-4xl">{b}</span>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </section>
                        ))}
                      </div>

                      {/* Bottom row: Takeaway + Action tool CTA side-by-side */}
                      <div className="mt-8 grid gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
                        <div className="rounded-2xl border border-sky-200/80 bg-sky-50/70 p-5 sm:p-6">
                          <p className="text-xs tracking-wider text-brand-strong uppercase">
                            Главное коротко
                          </p>
                          <p className="mt-2 text-sm leading-relaxed text-slate-800 sm:text-base">
                            {article.takeaway}
                          </p>
                        </div>

                        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6">
                          <div>
                            <p className="text-base font-[550] text-foreground">
                              {article.cta.label}
                            </p>
                            <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                              {article.cta.description}
                            </p>
                          </div>
                          <div>
                            <Link
                              to={article.cta.to}
                              className={cn(
                                buttonVariants({ variant: "brand", size: "lg" }),
                                "rounded-xl text-sm"
                              )}
                            >
                              Перейти
                              <ArrowRight className="size-4" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
