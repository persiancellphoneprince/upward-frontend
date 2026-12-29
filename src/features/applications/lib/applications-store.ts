import { useSyncExternalStore } from "react"

import { getCurrentAuthUser, onAuthChange } from "@/features/auth/lib/auth-store"
import { ApiError, apiRequest, getErrorMessage } from "@/lib/api-client"
import type { ApplicationStatus, HiringStageId, SeekerApplication } from "@/types/dashboard"
import type { Job } from "@/types/job"
import type { ResumeDraft } from "@/types/resume"

export interface StoredApplication extends SeekerApplication {
  resumeId?: string
  coverLetter?: string
  resumeDraft?: ResumeDraft
  stageIndex?: number
  stageDates?: Partial<Record<HiringStageId, string>>
  nextEvent?: string
}

interface ApplicationsState {
  applications: StoredApplication[]
  loading: boolean
  loaded: boolean
  error: string | null
}

let state: ApplicationsState = {
  applications: [],
  loading: false,
  loaded: false,
  error: null,
}

const listeners = new Set<() => void>()

function setState(patch: Partial<ApplicationsState>) {
  state = { ...state, ...patch }
  listeners.forEach((l) => l())
}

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

function normalizeApplication(a: StoredApplication): StoredApplication {
  return {
    ...a,
    stageIndex:
      typeof a.stageIndex === "number" ? a.stageIndex : defaultStageIndexForStatus(a.status),
    stageDates: a.stageDates ?? { applied: a.appliedAt },
  }
}

export async function refreshApplications(): Promise<StoredApplication[]> {
  const user = getCurrentAuthUser()
  if (!user || user.role !== "seeker") {
    setState({ applications: [], loading: false, loaded: false, error: null })
    return []
  }

  setState({ loading: true, error: null })
  try {
    const res = await apiRequest<{ items: StoredApplication[]; total?: number }>(
      "/api/me/applications",
      { method: "GET", query: { limit: 100 } }
    )
    const items = Array.isArray(res?.items) ? res.items.map(normalizeApplication) : []
    setState({ applications: items, loading: false, loaded: true, error: null })
    return items
  } catch (err) {
    if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
      setState({ applications: [], loading: false, loaded: true, error: null })
      return []
    }
    setState({
      loading: false,
      loaded: true,
      error: getErrorMessage(err, "Не удалось загрузить отклики."),
    })
    return []
  }
}

export async function fetchApplicationById(id: string): Promise<StoredApplication | null> {
  try {
    const res = await apiRequest<{ application: StoredApplication }>(
      `/api/me/applications/${encodeURIComponent(id)}`,
      { method: "GET" }
    )
    if (!res?.application) return null
    const normalized = normalizeApplication(res.application)
    const exists = state.applications.some((a) => a.id === normalized.id)
    setState({
      applications: exists
        ? state.applications.map((a) => (a.id === normalized.id ? normalized : a))
        : [normalized, ...state.applications],
    })
    return normalized
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null
    throw err
  }
}

onAuthChange((user) => {
  if (user?.role === "seeker") {
    void refreshApplications()
  } else {
    setState({ applications: [], loading: false, loaded: false, error: null })
  }
})

function ensureLoaded() {
  const user = getCurrentAuthUser()
  if (user?.role === "seeker" && !state.loaded && !state.loading) {
    void refreshApplications()
  }
}

function subscribe(listener: () => void) {
  ensureLoaded()
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

const getSnapshot = () => state

export async function submitApplication(
  job: Job,
  payload: {
    resumeId?: string
    resumeTitle: string
    resumeDraft?: ResumeDraft
    coverLetter: string
    submittedAt: string
  }
): Promise<StoredApplication> {
  const res = await apiRequest<{ application: StoredApplication }>(
    `/api/jobs/${encodeURIComponent(job.id)}/applications`,
    {
      method: "POST",
      body: {
        ...(payload.resumeId ? { resumeId: payload.resumeId } : {}),
        ...(payload.coverLetter.trim() ? { coverLetter: payload.coverLetter.trim() } : {}),
      },
    }
  )
  const entry = normalizeApplication(res.application)
  const next = [entry, ...state.applications.filter((a) => a.id !== entry.id && a.jobId !== job.id)]
  setState({ applications: next, loaded: true })
  return entry
}

async function withdrawById(id: string): Promise<void> {
  await apiRequest<void>(`/api/me/applications/${encodeURIComponent(id)}`, {
    method: "DELETE",
  })
  setState({ applications: state.applications.filter((a) => a.id !== id) })
}

async function withdrawByJobId(jobId: string): Promise<void> {
  const existing = state.applications.find((a) => a.jobId === jobId)
  if (!existing) return
  await withdrawById(existing.id)
}

export function useApplications() {
  const s = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
  const getApplicationByJobId = (jobId: string) =>
    s.applications.find((a) => a.jobId === jobId) ?? null
  const getApplicationById = (id: string | undefined) =>
    id ? (s.applications.find((a) => a.id === id) ?? null) : null

  return {
    applications: s.applications,
    loading: s.loading,
    loaded: s.loaded,
    error: s.error,
    refreshApplications,
    fetchApplicationById,
    getApplicationByJobId,
    getApplicationById,
    submitApplication,
    withdrawById,
    withdrawByJobId,
  }
}
