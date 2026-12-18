import { useEffect, useRef, useState, type ReactNode } from "react"

import { cn } from "@/lib/utils"

interface SkeletonRegionProps {
  loading: boolean
  label?: string
  as?: "div" | "section"
  className?: string
  children: ReactNode
}

/**
 * Reusable semantic skeleton wrapper (ready for async API queries).
 * Announces loading once via a persistent live region and styles real semantic DOM in place.
 */
export function SkeletonRegion({
  loading,
  label = "Загрузка данных…",
  as: Tag = "div",
  className,
  children,
}: SkeletonRegionProps) {
  const lastAnnouncementRef = useRef("")
  const [statusText, setStatusText] = useState("")

  useEffect(() => {
    if (!loading) {
      const clearTimer = window.setTimeout(() => setStatusText(""), 0)
      return () => window.clearTimeout(clearTimer)
    }

    const timer = window.setTimeout(() => {
      let msg = label
      if (msg === lastAnnouncementRef.current) {
        msg += "\u00A0"
      }
      lastAnnouncementRef.current = msg
      setStatusText(msg)
    }, 80)

    return () => window.clearTimeout(timer)
  }, [loading, label])

  return (
    <>
      <p role="status" className="sr-only">
        {statusText}
      </p>
      <Tag
        aria-busy={loading ? "true" : undefined}
        aria-hidden={loading ? "true" : undefined}
        inert={loading || undefined}
        className={cn(loading ? "skeleton" : "state-morph", className)}
      >
        {children}
      </Tag>
    </>
  )
}
