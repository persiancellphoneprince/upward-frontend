import { useSyncExternalStore } from "react"

import { initialEmployerCandidates } from "@/data/mock/dashboard"
import { syncApplicationFromCandidate } from "@/features/applications/lib/applications-store"
import type { AuthUser } from "@/features/auth/lib/auth-store"
import type { EmployerCandidate } from "@/types/dashboard"
import type { Job } from "@/types/job"
import type { ResumeDraft } from "@/types/resume"

const STORAGE_KEY = "upward.employer.candidates"

function normalizeSeed(c: EmployerCandidate): EmployerCandidate {
  const fallback = initialEmployerCandidates.find((seed) => seed.id === c.id)
  return {
    ...fallback,
    ...c,
    companyId: c.companyId ?? fallback?.companyId ?? "c1",
    companyName: c.companyName ?? fallback?.companyName ?? "Skyline Tech",
    stageIndex: typeof c.stageIndex === "number" ? c.stageIndex : (fallback?.stageIndex ?? 0),
    resume: c.resume ?? fallback?.resume,
  }
}

function load(): EmployerCandidate[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return initialEmployerCandidates.map(normalizeSeed)
    const parsed = JSON.parse(raw) as EmployerCandidate[]
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return initialEmployerCandidates.map(normalizeSeed)
    }
    return parsed.map(normalizeSeed)
  } catch {
    return initialEmployerCandidates.map(normalizeSeed)
  }
}

let snapshot: EmployerCandidate[] = load()
const listeners = new Set<() => void>()

function commit(next: EmployerCandidate[]) {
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

export function upsertCandidateFromApplication(params: {
  applicationId: string
  job: Job
  user: AuthUser
  resumeTitle: string
  resumeDraft?: ResumeDraft
  coverLetter: string
}) {
  const { applicationId, job, user, resumeTitle, resumeDraft, coverLetter } = params
  const draft = resumeDraft
  const fullName =
    draft && (draft.firstName || draft.lastName)
      ? `${draft.firstName} ${draft.lastName}`.trim()
      : user.fullName

  const candidate: EmployerCandidate = {
    id: `cand-app-${applicationId}`,
    applicationId,
    companyId: job.companyId,
    companyName: job.companyName,
    name: fullName,
    role: draft?.desiredRole || resumeTitle,
    jobId: job.id,
    vacancyTitle: job.title,
    experience: draft?.totalExperience || "Опыт в резюме",
    city: draft?.city || job.city,
    appliedAt: "Сегодня, только что",
    match: 90,
    status: "sent",
    stageIndex: 0,
    stageDates: { applied: "Сегодня" },
    salaryExpectation: draft?.desiredSalary || undefined,
    email: draft?.email || user.email,
    telegram: draft?.telegram || undefined,
    coverLetter: coverLetter.trim() || undefined,
    resume: draft
      ? {
          title: draft.desiredRole || resumeTitle,
          about: draft.about,
          experience: draft.experience.map((e) => ({
            company: e.company,
            role: e.role,
            period: e.period,
            summary: e.description,
          })),
          education: draft.education.map((e) => ({
            institution: e.institution,
            degree: e.degree,
            year: e.year,
          })),
          languages: draft.languages.map((l) => ({
            name: l.name,
            level: l.level,
          })),
          links: draft.extras
            .filter((ex) => ex.link)
            .map((ex) => ({ label: ex.title || ex.type, url: ex.link })),
        }
      : undefined,
    skills: draft?.skills.length ? draft.skills : ["Коммуникации"],
  }

  const next = [candidate, ...snapshot.filter((c) => c.applicationId !== applicationId)]
  commit(next)
}

export function removeCandidateByApplication(match: { applicationId?: string; jobId?: string }) {
  commit(
    snapshot.filter((c) => {
      if (match.applicationId && c.applicationId === match.applicationId) return false
      if (match.jobId && c.applicationId && c.jobId === match.jobId) return false
      return true
    })
  )
}

function updateCandidate(id: string, patch: Partial<EmployerCandidate>) {
  const target = snapshot.find((c) => c.id === id)
  commit(snapshot.map((c) => (c.id === id ? { ...c, ...patch } : c)))
  if (
    target &&
    (patch.status !== undefined ||
      patch.stageIndex !== undefined ||
      patch.stageDates !== undefined ||
      patch.nextEvent !== undefined)
  ) {
    syncApplicationFromCandidate(
      { applicationId: target.applicationId, jobId: target.jobId },
      {
        status: patch.status,
        stageIndex: patch.stageIndex,
        stageDates: patch.stageDates,
        nextEvent: patch.nextEvent,
      }
    )
  }
}

function findCandidateById(id: string | undefined): EmployerCandidate | undefined {
  if (!id) return undefined
  return snapshot.find((c) => c.id === id)
}

export function useCandidatesStore() {
  const candidates = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
  return {
    candidates,
    findCandidateById,
    updateCandidate,
  }
}
