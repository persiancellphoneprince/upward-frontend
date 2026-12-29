import { useSyncExternalStore } from "react"

import { getCurrentAuthUser, onAuthChange } from "@/features/auth/lib/auth-store"
import { ApiError, apiRequest, getErrorMessage } from "@/lib/api-client"
import type { EmployerCandidate } from "@/types/dashboard"

interface CandidatesState {
  candidates: EmployerCandidate[]
  loading: boolean
  loaded: boolean
  error: string | null
}

let state: CandidatesState = {
  candidates: [],
  loading: false,
  loaded: false,
  error: null,
}

const listeners = new Set<() => void>()

function setState(patch: Partial<CandidatesState>) {
  state = { ...state, ...patch }
  listeners.forEach((l) => l())
}

export async function refreshCandidates(): Promise<EmployerCandidate[]> {
  const user = getCurrentAuthUser()
  if (!user || user.role !== "employer") {
    setState({ candidates: [], loading: false, loaded: false, error: null })
    return []
  }

  setState({ loading: true, error: null })
  try {
    const res = await apiRequest<{ items: EmployerCandidate[]; total?: number }>(
      "/api/employer/candidates",
      { method: "GET", query: { limit: 100 } }
    )
    const items = Array.isArray(res?.items) ? res.items : []
    setState({ candidates: items, loading: false, loaded: true, error: null })
    return items
  } catch (err) {
    if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
      setState({ candidates: [], loading: false, loaded: true, error: null })
      return []
    }
    setState({
      loading: false,
      loaded: true,
      error: getErrorMessage(err, "Не удалось загрузить отклики кандидатов."),
    })
    return []
  }
}

export async function fetchCandidateById(id: string): Promise<EmployerCandidate | null> {
  try {
    const res = await apiRequest<{ candidate: EmployerCandidate }>(
      `/api/employer/candidates/${encodeURIComponent(id)}`,
      { method: "GET" }
    )
    if (!res?.candidate) return null
    const cand = res.candidate
    const exists = state.candidates.some((c) => c.id === cand.id)
    setState({
      candidates: exists
        ? state.candidates.map((c) => (c.id === cand.id ? cand : c))
        : [cand, ...state.candidates],
    })
    return cand
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null
    throw err
  }
}

onAuthChange((user) => {
  if (user?.role === "employer") {
    void refreshCandidates()
  } else {
    setState({ candidates: [], loading: false, loaded: false, error: null })
  }
})

function ensureLoaded() {
  const user = getCurrentAuthUser()
  if (user?.role === "employer" && !state.loaded && !state.loading) {
    void refreshCandidates()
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

async function updateCandidate(
  id: string,
  patch: Partial<EmployerCandidate>
): Promise<void> {
  const target = state.candidates.find((c) => c.id === id)
  if (!target) return
  const appId = target.applicationId ?? target.id

  const hasStagePatch =
    patch.status !== undefined ||
    patch.stageIndex !== undefined ||
    patch.stageDates !== undefined ||
    patch.nextEvent !== undefined

  if (hasStagePatch) {
    await apiRequest(`/api/employer/applications/${encodeURIComponent(appId)}/stage`, {
      method: "PATCH",
      body: {
        stageIndex: patch.stageIndex ?? target.stageIndex,
        status: patch.status ?? target.status,
        ...(patch.stageDates !== undefined ? { stageDates: patch.stageDates } : {}),
        ...(patch.nextEvent !== undefined ? { nextEvent: patch.nextEvent } : {}),
      },
    })
  }

  if (patch.notes !== undefined) {
    await apiRequest(`/api/employer/applications/${encodeURIComponent(appId)}/notes`, {
      method: "PATCH",
      body: { notes: patch.notes },
    })
  }

  setState({
    candidates: state.candidates.map((c) => (c.id === id ? { ...c, ...patch } : c)),
  })
}

function findCandidateById(id: string | undefined): EmployerCandidate | undefined {
  if (!id) return undefined
  return state.candidates.find((c) => c.id === id)
}

export function useCandidatesStore() {
  const s = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
  return {
    candidates: s.candidates,
    loading: s.loading,
    loaded: s.loaded,
    error: s.error,
    refreshCandidates,
    fetchCandidateById,
    findCandidateById,
    updateCandidate,
  }
}
