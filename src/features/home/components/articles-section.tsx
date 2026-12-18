import { ArrowRight, Clock } from "lucide-react"
import { Link } from "react-router"

import { Reveal } from "@/components/shared/reveal"
import { SectionHeading } from "@/components/shared/section-heading"
import { Badge } from "@/components/ui/badge"
import { articles } from "@/data/mock/articles"

export function ArticlesSection() {
  const featured = articles.slice(0, 3)

  return (
    <section id="articles" className="mx-auto max-w-6xl scroll-mt-24 px-4 pt-20 sm:px-6">
      <Reveal>
        <SectionHeading
          title="Статьи и советы по карьере"
          description="Практические материалы для роста и поиска работы."
          href="/articles"
          hrefLabel="Все статьи"
        />
      </Reveal>
      <ul className="grid gap-5 md:grid-cols-2">
        {featured.map((a, i) => (
          <li key={a.id} className={i === 0 ? "md:col-span-2" : undefined}>
            <Reveal delay={i * 80} className="h-full">
              <Link
                to={`/articles?open=${a.id}`}
                className="group block h-full rounded-[32px] outline-none focus-visible:ring-3 focus-visible:ring-brand/40"
              >
                <div
                  className={
                    i === 0
                      ? "surface flex h-full flex-col overflow-hidden transition-colors duration-150 group-hover:border-sky-300 md:flex-row"
                      : "surface flex h-full flex-col overflow-hidden transition-colors duration-150 group-hover:border-sky-300"
                  }
                >
                  <div
                    className={
                      i === 0
                        ? "h-52 shrink-0 overflow-hidden bg-sky-50 md:h-auto md:w-5/12"
                        : "h-48 overflow-hidden bg-sky-50"
                    }
                  >
                    <img
                      src={a.image}
                      alt={a.imageAlt}
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-6 sm:p-7">
                    <div className="flex items-center gap-3">
                      <Badge variant="brand">{a.tag}</Badge>
                      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="size-3" />
                        {a.readMinutes} мин
                      </span>
                    </div>
                    <h3 className="mt-3 text-lg leading-snug font-semibold group-hover:text-brand-strong sm:text-xl">
                      {a.title}
                    </h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                      {a.excerpt}
                    </p>
                    <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-brand-strong">
                      Читать{" "}
                      <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </div>
              </Link>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  )
}
