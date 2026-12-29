import { useSyncExternalStore } from "react"

import { getCurrentAuthUser, onAuthChange } from "@/features/auth/lib/auth-store"
import { ApiError, apiRequest, getErrorMessage } from "@/lib/api-client"
import type { ResumeDraft, ResumeTemplate } from "@/types/resume"

export interface StoredResume {
  id: string
  title: string
  updatedAt: string
  experience: string
  skills: string[]
  visible: boolean
  template: ResumeTemplate
  draft: ResumeDraft
}

interface ResumesState {
  resumes: StoredResume[]
  loading: boolean
  loaded: boolean
  error: string | null
}

let state: ResumesState = {
  resumes: [],
  loading: false,
  loaded: false,
  error: null,
}

const listeners = new Set<() => void>()

function setState(patch: Partial<ResumesState>) {
  state = { ...state, ...patch }
  listeners.forEach((l) => l())
}

export async function refreshResumes(): Promise<StoredResume[]> {
  const user = getCurrentAuthUser()
  if (!user || user.role !== "seeker") {
    setState({ resumes: [], loading: false, loaded: false, error: null })
    return []
  }

  setState({ loading: true, error: null })
  try {
    const res = await apiRequest<{ items: StoredResume[] }>("/api/me/resumes", {
      method: "GET",
    })
    const items = Array.isArray(res?.items) ? res.items : []
    setState({ resumes: items, loading: false, loaded: true, error: null })
    return items
  } catch (err) {
    if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
      setState({ resumes: [], loading: false, loaded: true, error: null })
      return []
    }
    setState({
      loading: false,
      loaded: true,
      error: getErrorMessage(err, "Не удалось загрузить резюме."),
    })
    return []
  }
}

onAuthChange((user) => {
  if (user?.role === "seeker") {
    void refreshResumes()
  } else {
    setState({ resumes: [], loading: false, loaded: false, error: null })
  }
})

function ensureLoaded() {
  const user = getCurrentAuthUser()
  if (user?.role === "seeker" && !state.loaded && !state.loading) {
    void refreshResumes()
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

function findResumeById(id: string | null | undefined): StoredResume | undefined {
  if (!id) return undefined
  return state.resumes.find((r) => r.id === id)
}

async function saveResume(payload: {
  id?: string
  draft: ResumeDraft
  template: ResumeTemplate
  visible?: boolean
}): Promise<StoredResume> {
  const isUpdate = Boolean(payload.id)
  const path = isUpdate
    ? `/api/me/resumes/${encodeURIComponent(payload.id!)}`
    : "/api/me/resumes"
  const method = isUpdate ? "PUT" : "POST"

  const res = await apiRequest<{ resume: StoredResume }>(path, {
    method,
    body: {
      draft: payload.draft,
      template: payload.template,
      ...(payload.visible !== undefined ? { visible: payload.visible } : {}),
    },
  })
  const record = res.resume
  const next = state.resumes.some((r) => r.id === record.id)
    ? state.resumes.map((r) => (r.id === record.id ? record : r))
    : [record, ...state.resumes]

  setState({ resumes: next, loaded: true })
  return record
}

async function toggleResumeVisibility(id: string): Promise<void> {
  const target = state.resumes.find((r) => r.id === id)
  if (!target) return
  const nextVisible = !target.visible
  const res = await apiRequest<{ resume: StoredResume }>(
    `/api/me/resumes/${encodeURIComponent(id)}/visibility`,
    {
      method: "PATCH",
      body: { visible: nextVisible },
    }
  )
  const updated = res?.resume ?? { ...target, visible: nextVisible }
  setState({
    resumes: state.resumes.map((r) => (r.id === id ? updated : r)),
  })
}

async function duplicateResume(id: string): Promise<StoredResume | null> {
  const res = await apiRequest<{ resume: StoredResume }>(
    `/api/me/resumes/${encodeURIComponent(id)}/duplicate`,
    { method: "POST", body: {} }
  )
  if (!res?.resume) return null
  setState({ resumes: [res.resume, ...state.resumes] })
  return res.resume
}

async function deleteResume(id: string): Promise<void> {
  await apiRequest<void>(`/api/me/resumes/${encodeURIComponent(id)}`, {
    method: "DELETE",
  })
  setState({ resumes: state.resumes.filter((r) => r.id !== id) })
}

export function useResumesStore() {
  const s = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
  return {
    resumes: s.resumes,
    loading: s.loading,
    loaded: s.loaded,
    error: s.error,
    refreshResumes,
    findResumeById,
    saveResume,
    toggleResumeVisibility,
    duplicateResume,
    deleteResume,
  }
}
