import { useSyncExternalStore } from "react"

import { initialSeekerApplications } from "@/data/mock/dashboard"
import { formatSalary } from "@/lib/format"
import type { ApplicationStatus, HiringStageId, SeekerApplication } from "@/types/dashboard"
import type { Job } from "@/types/job"
import type { ResumeDraft } from "@/types/resume"

export interface StoredApplication extends SeekerApplication {
  coverLetter?: string
  resumeDraft?: ResumeDraft
  stageIndex?: number
  stageDates?: Partial<Record<HiringStageId, string>>
  nextEvent?: string
}

const STORAGE_KEY = "upward.applications"

export function defaultStageIndexForStatus(status: ApplicationStatus): number {
  switch (status) {
    case "sent":
    case "viewed":
      return 0
    case "reviewing":
      return 1
    case "interview":
      return 2
    case "accepted":
      return 4
    case "rejected":
      return 1
  }
}

function enrichSeed(app: SeekerApplication): StoredApplication {
  const stageIndex = defaultStageIndexForStatus(app.status)
  const stageDates: Partial<Record<HiringStageId, string>> = {
    applied: app.appliedAt,
    ...(stageIndex >= 1 ? { screening: "Пройден" } : {}),
    ...(stageIndex >= 2 ? { interview_1: "Назначено" } : {}),
  }
  return {
    ...app,
    stageIndex,
    stageDates,
    ...(app.id === "app-1" ? { nextEvent: "Первичное интервью · завтра, 14:00" } : {}),
  }
}

function load(): StoredApplication[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return initialSeekerApplications.map(enrichSeed)
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return initialSeekerApplications.map(enrichSeed)
    return (parsed as StoredApplication[]).map((a) => ({
      ...a,
      stageIndex:
        typeof a.stageIndex === "number" ? a.stageIndex : defaultStageIndexForStatus(a.status),
      stageDates: a.stageDates ?? { applied: a.appliedAt },
    }))
  } catch {
    return initialSeekerApplications.map(enrichSeed)
  }
}

let snapshot: StoredApplication[] = load()
const listeners = new Set<() => void>()

function commit(next: StoredApplication[]) {
  snapshot = next
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // ignore storage errors
  }
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      snapshot = load()
      listener()
    }
  }
  window.addEventListener("storage", onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener("storage", onStorage)
  }
}

const getSnapshot = () => snapshot

export function submitApplication(
  job: Job,
  payload: {
    resumeTitle: string
    resumeDraft?: ResumeDraft
    coverLetter: string
    submittedAt: string
  }
): StoredApplication {
  const cleanCover = payload.coverLetter.trim() || undefined
  const existing = snapshot.find((a) => a.jobId === job.id)

  const entry: StoredApplication = {
    id: existing?.id ?? `app-${Date.now().toString(36)}`,
    jobId: job.id,
    jobTitle: job.title,
    companyName: job.companyName,
    city: job.city,
    salaryText: formatSalary(job.salaryFrom, job.salaryTo, job.currency),
    resumeTitle: payload.resumeTitle,
    resumeDraft: payload.resumeDraft,
    appliedAt: `Сегодня, ${payload.submittedAt.toLowerCase()}`,
    status: "sent",
    stageIndex: 0,
    stageDates: { applied: "Сегодня" },
    coverLetter: cleanCover,
  }

  const next = existing
    ? [entry, ...snapshot.filter((a) => a.jobId !== job.id)]
    : [entry, ...snapshot]

  commit(next)
  return entry
}

export function syncApplicationFromCandidate(
  match: { applicationId?: string; jobId?: string },
  patch: {
    status?: ApplicationStatus
    stageIndex?: number
    stageDates?: Partial<Record<HiringStageId, string>>
    nextEvent?: string
  }
) {
  if (!match.applicationId) return
  const matches = (a: StoredApplication) => a.id === match.applicationId

  if (!snapshot.some(matches)) return

  commit(
    snapshot.map((a) => {
      if (!matches(a)) return a
      return {
        ...a,
        ...(patch.status !== undefined ? { status: patch.status } : {}),
        ...(patch.stageIndex !== undefined ? { stageIndex: patch.stageIndex } : {}),
        ...(patch.stageDates !== undefined ? { stageDates: patch.stageDates } : {}),
        ...(patch.nextEvent !== undefined ? { nextEvent: patch.nextEvent } : {}),
      }
    })
  )
}

function withdrawById(id: string) {
  commit(snapshot.filter((a) => a.id !== id))
}

function withdrawByJobId(jobId: string) {
  commit(snapshot.filter((a) => a.jobId !== jobId))
}

export function useApplications() {
  const applications = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
  const getApplicationByJobId = (jobId: string) =>
    applications.find((a) => a.jobId === jobId) ?? null
  const getApplicationById = (id: string | undefined) =>
    id ? (applications.find((a) => a.id === id) ?? null) : null

  return {
    applications,
    getApplicationByJobId,
    getApplicationById,
    submitApplication,
    withdrawById,
    withdrawByJobId,
  }
}
