import type { ReactNode } from "react"
import { ArrowRight } from "lucide-react"
import { Link } from "react-router"

export function SectionHeading({
  title,
  description,
  href,
  hrefLabel = "Смотреть все",
}: {
  title: string
  description?: ReactNode
  href?: string
  hrefLabel?: string
}) {
  return (
    <div className="mb-8 flex items-end justify-between gap-4">
      <div>
        <h2 className="text-2xl font-[550] tracking-tight sm:text-3xl">{title}</h2>
        {description && <p className="mt-2 max-w-xl text-muted-foreground">{description}</p>}
      </div>
      {href && (
        <Link
          to={href}
          className="hidden shrink-0 items-center gap-1 rounded-md text-sm font-medium text-brand-strong outline-none hover:underline focus-visible:ring-3 focus-visible:ring-brand/30 sm:inline-flex"
        >
          {hrefLabel} <ArrowRight className="size-4" />
        </Link>
      )}
    </div>
  )
}
