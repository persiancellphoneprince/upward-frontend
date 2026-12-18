import { useSyncExternalStore } from "react"

import { mockResumes } from "@/data/mock/resumes"
import { defaultResumeDraft, type ResumeDraft, type ResumeTemplate } from "@/types/resume"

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

const STORAGE_KEY = "upward.resumes.v1"

function seedResumes(): StoredResume[] {
  return mockResumes.map((r, idx) => ({
    id: r.id,
    title: r.title,
    updatedAt: r.updatedAt,
    experience: r.experience,
    skills: r.skills,
    visible: true,
    template: "modern",
    draft:
      idx === 0
        ? {
            ...defaultResumeDraft,
            desiredRole: r.title,
            totalExperience: r.experience,
            skills: r.skills,
          }
        : {
            ...defaultResumeDraft,
            desiredRole: r.title,
            totalExperience: r.experience,
            skills: r.skills,
            experience: [
              {
                id: `exp-${r.id}`,
                company: idx === 1 ? "Pixel Craft" : "Стажировка и пет-проекты",
                role: r.title,
                period: idx === 1 ? "2023 — настоящее время" : "2024 — настоящее время",
                description:
                  idx === 1
                    ? "Проектирование интерфейсов, дизайн-систем и интерактивных прототипов в Figma."
                    : "Учебные и коммерческие задачи, работа с данными и командная разработка.",
              },
            ],
            about: `Специализируюсь на направлении «${r.title}». Открыт к новым задачам и росту в продуктовой команде.`,
          },
  }))
}

function load(): StoredResume[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return seedResumes()
    const parsed = JSON.parse(raw) as StoredResume[]
    if (!Array.isArray(parsed) || parsed.length === 0) return seedResumes()
    return parsed
  } catch {
    return seedResumes()
  }
}

let snapshot: StoredResume[] = load()
const listeners = new Set<() => void>()

function commit(next: StoredResume[]) {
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

function findResumeById(id: string | null | undefined): StoredResume | undefined {
  if (!id) return undefined
  return snapshot.find((r) => r.id === id)
}

function saveResume(payload: {
  id?: string
  draft: ResumeDraft
  template: ResumeTemplate
}): StoredResume {
  const title = payload.draft.desiredRole.trim() || "Новое резюме"
  const experience = payload.draft.totalExperience?.trim() || "Опыт в резюме"
  const existing = payload.id ? snapshot.find((r) => r.id === payload.id) : undefined

  const record: StoredResume = {
    id: existing?.id ?? `res-${Date.now().toString(36)}`,
    title,
    updatedAt: "Обновлено только что",
    experience,
    skills: payload.draft.skills.length > 0 ? payload.draft.skills : ["Коммуникации"],
    visible: existing?.visible ?? true,
    template: payload.template,
    draft: payload.draft,
  }

  const next = existing
    ? snapshot.map((r) => (r.id === existing.id ? record : r))
    : [record, ...snapshot]

  commit(next)
  return record
}

function toggleResumeVisibility(id: string) {
  commit(snapshot.map((r) => (r.id === id ? { ...r, visible: !r.visible } : r)))
}

function duplicateResume(id: string) {
  const target = snapshot.find((r) => r.id === id)
  if (!target) return
  const copy: StoredResume = {
    ...target,
    id: `res-${Date.now().toString(36)}`,
    title: `${target.title} (копия)`,
    updatedAt: "Создано только что",
    draft: {
      ...target.draft,
      desiredRole: `${target.draft.desiredRole} (копия)`,
    },
  }
  commit([copy, ...snapshot])
}

function deleteResume(id: string) {
  commit(snapshot.filter((r) => r.id !== id))
}

export function useResumesStore() {
  const resumes = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
  return {
    resumes,
    findResumeById,
    saveResume,
    toggleResumeVisibility,
    duplicateResume,
    deleteResume,
  }
}
