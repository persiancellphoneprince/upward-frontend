import { Check, XCircle } from "lucide-react"

import { cn } from "@/lib/utils"
import { hiringStages, type EmployerCandidate } from "@/types/dashboard"

interface HiringRoadmapTrackProps {
  stageIndex: number
  rejected?: boolean
  stageDates?: EmployerCandidate["stageDates"]
  compact?: boolean
  onSelectStage?: (index: number) => void
}

export function HiringRoadmapTrack({
  stageIndex,
  rejected = false,
  stageDates,
  compact = false,
  onSelectStage,
}: HiringRoadmapTrackProps) {
  const clamped = Math.max(0, Math.min(hiringStages.length - 1, stageIndex))
  const progressRatio = clamped / (hiringStages.length - 1)
  const isAcceptedFinal = !rejected && clamped === hiringStages.length - 1
  const currentStage = hiringStages[clamped] ?? hiringStages[0]

  const renderBadgeCircle = (idx: number, small: boolean) => {
    const isCompleted = idx < clamped
    const isCurrent = idx === clamped
    const isFinalOfferReached = isCurrent && isAcceptedFinal
    const interactive = Boolean(onSelectStage) && idx !== clamped

    return (
      <span
        className={cn(
          "relative z-10 grid shrink-0 place-items-center rounded-full border-[1.5px] text-[11px] font-[550] tabular-nums transition-colors duration-150",
          small ? "size-6" : "size-8",
          isCompleted &&
            (rejected
              ? "border-rose-500 bg-rose-500 text-white"
              : isAcceptedFinal
                ? "border-emerald-400 bg-emerald-100 text-emerald-700"
                : "border-brand bg-brand text-white"),
          isCurrent &&
            (rejected
              ? "border-rose-500 bg-white text-rose-600"
              : isFinalOfferReached
                ? "border-emerald-400 bg-emerald-100 text-emerald-700"
                : "border-brand bg-white text-brand-strong"),
          !isCompleted &&
            !isCurrent &&
            cn(
              "border-slate-300 bg-white text-slate-400",
              interactive &&
                "group-hover/stage:border-brand group-hover/stage:text-brand-strong"
            )
        )}
      >
        {isCompleted || isFinalOfferReached ? (
          <Check className={small ? "size-3" : "size-3.5"} strokeWidth={2.5} />
        ) : isCurrent && rejected ? (
          <XCircle className={small ? "size-3" : "size-4"} />
        ) : (
          String(idx + 1).padStart(2, "0")
        )}
      </span>
    )
  }

  return (
    <div className="w-full">
      {/* Mobile layout (< sm): compact dot-bar for cards, or vertical timeline for detail views */}
      <div className="sm:hidden">
        {compact ? (
          <div>
            <div className="relative">
              <div
                aria-hidden
                className="pointer-events-none absolute top-3 right-[10%] left-[10%] h-[2px] bg-slate-200"
              />
              <div
                aria-hidden
                data-skeleton-track="true"
                className={cn(
                  "pointer-events-none absolute top-3 left-[10%] h-[2px] transition-all duration-300",
                  rejected ? "bg-rose-500" : isAcceptedFinal ? "bg-emerald-400" : "bg-brand"
                )}
                style={{ width: `${progressRatio * 80}%` }}
              />
              <ol className="relative grid grid-cols-5">
                {hiringStages.map((stage, idx) => {
                  const interactive = Boolean(onSelectStage) && idx !== clamped
                  return (
                    <li key={stage.id} className="flex justify-center">
                      {interactive ? (
                        <button
                          type="button"
                          data-skeleton-container="true"
                          onClick={() => onSelectStage?.(idx)}
                          aria-label={`Перевести на этап «${stage.label}»`}
                          className="group/stage flex cursor-pointer items-center justify-center bg-transparent p-1 outline-none focus-visible:ring-2 focus-visible:ring-brand/30"
                        >
                          {renderBadgeCircle(idx, true)}
                        </button>
                      ) : (
                        <div className="flex items-center justify-center p-1">
                          {renderBadgeCircle(idx, true)}
                        </div>
                      )}
                    </li>
                  )
                })}
              </ol>
            </div>
            <p className="mt-2.5 flex items-center justify-between gap-2 text-xs">
              <span
                className={cn(
                  "truncate font-[550]",
                  rejected
                    ? "text-rose-700"
                    : isAcceptedFinal
                      ? "text-emerald-700"
                      : "text-brand-strong"
                )}
              >
                {currentStage.label}
              </span>
              <span className="shrink-0 text-muted-foreground tabular-nums">
                Этап {clamped + 1} из {hiringStages.length}
              </span>
            </p>
          </div>
        ) : (
          <ol className="relative space-y-1">
            {hiringStages.map((stage, idx) => {
              const isCompleted = idx < clamped
              const isCurrent = idx === clamped
              const isFinalOfferReached = isCurrent && isAcceptedFinal
              const dateLabel = stageDates?.[stage.id]
              const interactive = Boolean(onSelectStage) && idx !== clamped
              const isLast = idx === hiringStages.length - 1

              const row = (
                <div className="flex w-full items-start gap-3.5 py-2 text-left">
                  <div className="relative flex flex-col items-center">
                    {renderBadgeCircle(idx, false)}
                    {!isLast && (
                      <span
                        aria-hidden
                        data-skeleton-track="true"
                        className={cn(
                          "mt-1 h-7 w-[2px] rounded-full",
                          idx < clamped
                            ? rejected
                              ? "bg-rose-500"
                              : isAcceptedFinal
                                ? "bg-emerald-400"
                                : "bg-brand"
                            : "bg-slate-200"
                        )}
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1 pt-1">
                    <p
                      className={cn(
                        "text-sm font-[550] leading-snug",
                        isCurrent
                          ? rejected
                            ? "text-rose-700"
                            : isFinalOfferReached
                              ? "text-emerald-700"
                              : "text-brand-strong"
                          : isCompleted
                            ? "text-slate-900"
                            : "text-slate-500"
                      )}
                    >
                      {stage.label}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                      {dateLabel ?? (isCurrent ? "Текущий этап" : "Ожидается")}
                    </p>
                  </div>
                </div>
              )

              return (
                <li key={stage.id}>
                  {interactive ? (
                    <button
                      type="button"
                      data-skeleton-container="true"
                      onClick={() => onSelectStage?.(idx)}
                      className="group/stage w-full cursor-pointer rounded-xl bg-transparent px-2 transition-colors outline-none hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-brand/30"
                    >
                      {row}
                    </button>
                  ) : (
                    <div className="px-2">{row}</div>
                  )}
                </li>
              )
            })}
          </ol>
        )}
      </div>

      {/* Desktop & tablet layout (sm+): horizontal 5-column track */}
      <div className="relative hidden sm:block">
        {/* Track line strictly between center of 1st node (10%) and center of 5th node (90%) */}
        <div
          aria-hidden
          className={cn(
            "pointer-events-none absolute right-[10%] left-[10%] h-[2px] bg-slate-200",
            compact ? "top-3" : "top-4"
          )}
        />
        {/* Active progress line */}
        <div
          aria-hidden
          data-skeleton-track="true"
          className={cn(
            "pointer-events-none absolute left-[10%] h-[2px] transition-all duration-300",
            compact ? "top-3" : "top-4",
            rejected ? "bg-rose-500" : isAcceptedFinal ? "bg-emerald-400" : "bg-brand"
          )}
          style={{ width: `${progressRatio * 80}%` }}
        />

        {/* Stage nodes */}
        <ol className="relative grid grid-cols-5">
          {hiringStages.map((stage, idx) => {
            const isCompleted = idx < clamped
            const isCurrent = idx === clamped
            const isFinalOfferReached = isCurrent && isAcceptedFinal
            const dateLabel = stageDates?.[stage.id]
            const interactive = Boolean(onSelectStage) && idx !== clamped

            const nodeContent = (
              <>
                {renderBadgeCircle(idx, compact)}

                <span
                  className={cn(
                    "mt-2.5 px-1 text-center leading-snug transition-colors duration-150",
                    compact ? "text-[11px]" : "text-xs font-[550]",
                    isCurrent
                      ? rejected
                        ? "text-rose-700"
                        : isFinalOfferReached
                          ? "text-emerald-700"
                          : "text-brand-strong"
                      : isCompleted
                        ? "text-slate-900"
                        : cn("text-slate-400", interactive && "group-hover/stage:text-brand-strong")
                  )}
                >
                  {compact ? stage.shortLabel : stage.label}
                </span>

                {!compact && (
                  <span className="mt-0.5 text-center text-[11px] text-slate-400 tabular-nums">
                    {dateLabel ?? (isCurrent ? "Текущий этап" : "—")}
                  </span>
                )}
              </>
            )

            return (
              <li key={stage.id} className="flex flex-col items-center">
                {interactive ? (
                  <button
                    type="button"
                    data-skeleton-container="true"
                    onClick={() => onSelectStage?.(idx)}
                    title={`Перевести на этап «${stage.label}»`}
                    className="group/stage flex w-full cursor-pointer flex-col items-center bg-transparent outline-none focus-visible:ring-2 focus-visible:ring-brand/30"
                  >
                    {nodeContent}
                  </button>
                ) : (
                  <div className="flex w-full flex-col items-center">{nodeContent}</div>
                )}
              </li>
            )
          })}
        </ol>
      </div>
    </div>
  )
}
