import { useState } from "react"
import { Building2 } from "lucide-react"

import { cn } from "@/lib/utils"
import type { Company } from "@/types/job"

interface CompanyLogoProps {
  company?: Pick<Company, "name" | "logo"> | null
  className?: string
  iconClassName?: string
}

export function CompanyLogo({ company, className, iconClassName }: CompanyLogoProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const logoSrc = company?.logo

  if (logoSrc && failedSrc !== logoSrc) {
    return (
      <span
        className={cn(
          "relative inline-flex shrink-0 overflow-hidden rounded-xl bg-slate-100 ring-1 ring-slate-900/5",
          className
        )}
      >
        <img
          src={logoSrc}
          alt={`Логотип ${company?.name ?? ""}`}
          decoding="async"
          onError={() => setFailedSrc(logoSrc)}
          className="size-full object-cover"
        />
      </span>
    )
  }

  return (
    <span
      aria-hidden
      className={cn(
        "grid shrink-0 place-items-center rounded-xl bg-brand-soft text-brand-strong",
        className
      )}
    >
      <Building2 className={cn("size-1/2", iconClassName)} />
    </span>
  )
}
