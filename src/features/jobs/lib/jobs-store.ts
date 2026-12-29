import { useSyncExternalStore } from "react"

import { getJobDetails } from "@/data/mock/job-details"
import { getOfficeLocation, type OfficeLocation } from "@/data/mock/office-locations"
import { onAuthChange } from "@/features/auth/lib/auth-store"
import { formatOptions, labelOf } from "@/features/jobs/lib/filter-options"
import { apiRequest, getErrorMessage } from "@/lib/api-client"
import { formatSalary } from "@/lib/format"
import type { EmployerVacancy } from "@/types/dashboard"
import type { Job, JobCategory, JobDetails } from "@/types/job"

export interface CustomJobOffice {
  address?: string
  building?: string
  transit?: string
  lat?: number
  lon?: number
}

export interface ApiJob extends Job {
  active?: boolean
  views?: number
  applicationsCount?: number
  updatedAt?: string
}

export interface JobDetailBundle {
  job: ApiJob
  details: JobDetails
  office?: CustomJobOffice
}

export interface CreateJobPayload {
  job: Omit<Job, "id" | "postedDaysAgo" | "relevance">
  details: JobDetails
  office?: CustomJobOffice
}

interface JobsStoreState {
  jobs: ApiJob[]
  categories: JobCategory[]
  employerOwnedJobs: ApiJob[]
  detailsById: Record<string, JobDetailBundle>
  loading: boolean
  loaded: boolean
  error: string | null
}

let state: JobsStoreState = {
  jobs: [],
  categories: [],
  employerOwnedJobs: [],
  detailsById: {},
  loading: false,
  loaded: false,
  error: null,
}

const listeners = new Set<() => void>()

function emit() {
  listeners.forEach((l) => l())
}

function setState(patch: Partial<JobsStoreState>) {
  state = { ...state, ...patch }
  emit()
}

let catalogPromise: Promise<void> | null = null

export async function refreshJobsCatalog(): Promise<void> {
  setState({ loading: true, error: null })
  try {
    const [jobsRes, catsRes] = await Promise.all([
      apiRequest<{ items: ApiJob[]; total?: number }>("/api/jobs", {
        method: "GET",
        query: { limit: 100 },
      }),
      apiRequest<{ items: JobCategory[] }>("/api/categories", {
        method: "GET",
      }).catch(() => ({ items: [] as JobCategory[] })),
    ])

    const items = Array.isArray(jobsRes?.items) ? jobsRes.items : []
    const categories = Array.isArray(catsRes?.items) ? catsRes.items : []

    setState({
      jobs: items,
      categories,
      loading: false,
      loaded: true,
      error: null,
    })
  } catch (err) {
    setState({
      loading: false,
      loaded: true,
      error: getErrorMessage(err, "Не удалось загрузить каталог вакансий."),
    })
  }
}

function ensureCatalogLoaded() {
  if (!catalogPromise && !state.loaded) {
    catalogPromise = refreshJobsCatalog().finally(() => {
      catalogPromise = null
    })
  }
}

onAuthChange((user) => {
  if (!user || user.role !== "employer") {
    if (state.employerOwnedJobs.length > 0) {
      setState({ employerOwnedJobs: [] })
    }
  }
})

function subscribe(listener: () => void) {
  ensureCatalogLoaded()
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

const getSnapshot = () => state

export async function fetchJobDetail(id: string): Promise<JobDetailBundle | null> {
  const data = await apiRequest<{
    job: ApiJob
    details: JobDetails
    office?: CustomJobOffice | null
  }>(`/api/jobs/${encodeURIComponent(id)}`, { method: "GET" })

  if (!data?.job) return null
  const bundle: JobDetailBundle = {
    job: data.job,
    details: data.details,
    office: data.office ?? undefined,
  }
  const inJobs = state.jobs.some((j) => j.id === data.job.id)
  setState({
    detailsById: { ...state.detailsById, [id]: bundle },
    jobs: inJobs
      ? state.jobs.map((j) => (j.id === data.job.id ? data.job : j))
      : state.jobs,
  })
  return bundle
}

export function recordJobView(id: string): void {
  void apiRequest<void>(`/api/jobs/${encodeURIComponent(id)}/view`, {
    method: "POST",
  }).catch(() => undefined)
}

async function createJob(payload: CreateJobPayload): Promise<ApiJob> {
  const res = await apiRequest<{ job: ApiJob }>("/api/jobs", {
    method: "POST",
    body: {
      job: payload.job,
      details: payload.details,
      ...(payload.office ? { office: payload.office } : {}),
    },
  })
  const created = { active: true, views: 0, applicationsCount: 0, ...res.job }
  const bundle: JobDetailBundle = {
    job: created,
    details: payload.details,
    office: payload.office,
  }
  setState({
    jobs: [created, ...state.jobs.filter((j) => j.id !== created.id)],
    employerOwnedJobs: [created, ...state.employerOwnedJobs.filter((j) => j.id !== created.id)],
    detailsById: { ...state.detailsById, [created.id]: bundle },
  })
  return created
}

async function updateJob(id: string, payload: CreateJobPayload): Promise<ApiJob> {
  const res = await apiRequest<{ job: ApiJob }>(`/api/jobs/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: {
      job: payload.job,
      details: payload.details,
      ...(payload.office ? { office: payload.office } : {}),
    },
  })
  const updated = res.job
  const bundle: JobDetailBundle = {
    job: updated,
    details: payload.details,
    office: payload.office,
  }
  setState({
    jobs: state.jobs.some((j) => j.id === id)
      ? state.jobs.map((j) => (j.id === id ? updated : j))
      : updated.active !== false
        ? [updated, ...state.jobs]
        : state.jobs,
    employerOwnedJobs: state.employerOwnedJobs.some((j) => j.id === id)
      ? state.employerOwnedJobs.map((j) => (j.id === id ? updated : j))
      : [updated, ...state.employerOwnedJobs],
    detailsById: { ...state.detailsById, [id]: bundle },
  })
  return updated
}

async function deleteJob(jobId: string): Promise<void> {
  await apiRequest<void>(`/api/jobs/${encodeURIComponent(jobId)}`, {
    method: "DELETE",
  })
  const nextDetails = { ...state.detailsById }
  delete nextDetails[jobId]
  setState({
    jobs: state.jobs.filter((j) => j.id !== jobId),
    employerOwnedJobs: state.employerOwnedJobs.filter((j) => j.id !== jobId),
    detailsById: nextDetails,
  })
}

async function toggleEmployerVacancy(jobId: string, nextActive?: boolean): Promise<void> {
  const current =
    state.employerOwnedJobs.find((j) => j.id === jobId) ??
    state.jobs.find((j) => j.id === jobId)
  const targetActive = nextActive ?? !(current?.active ?? true)

  const res = await apiRequest<{ job: ApiJob }>(
    `/api/jobs/${encodeURIComponent(jobId)}/status`,
    {
      method: "PATCH",
      body: { active: targetActive },
    }
  )
  const updated: ApiJob = { ...current, ...res.job, active: targetActive }
  const nextEmployer = state.employerOwnedJobs.some((j) => j.id === jobId)
    ? state.employerOwnedJobs.map((j) => (j.id === jobId ? updated : j))
    : [updated, ...state.employerOwnedJobs]
  const nextPublic = targetActive
    ? state.jobs.some((j) => j.id === jobId)
      ? state.jobs.map((j) => (j.id === jobId ? updated : j))
      : [updated, ...state.jobs]
    : state.jobs.filter((j) => j.id !== jobId)

  const existingBundle = state.detailsById[jobId]
  setState({
    jobs: nextPublic,
    employerOwnedJobs: nextEmployer,
    ...(existingBundle
      ? {
          detailsById: {
            ...state.detailsById,
            [jobId]: { ...existingBundle, job: updated },
          },
        }
      : {}),
  })
}

export function findJobById(id: string | undefined): ApiJob | undefined {
  if (!id) return undefined
  return (
    state.detailsById[id]?.job ??
    state.jobs.find((j) => j.id === id) ??
    state.employerOwnedJobs.find((j) => j.id === id)
  )
}

export function findJobDetailBundle(id: string | undefined): JobDetailBundle | undefined {
  if (!id) return undefined
  return state.detailsById[id]
}

export function isJobActive(jobId: string): boolean {
  const job = findJobById(jobId)
  if (!job) return false
  return job.active !== false
}

export function getStoredJobDetails(job: Job): JobDetails {
  const bundle = state.detailsById[job.id]
  if (bundle?.details) return bundle.details
  return getJobDetails(job)
}

export function getStoredOfficeLocation(job: Job): OfficeLocation {
  const base = getOfficeLocation(job.companyId, job.city)
  const office = state.detailsById[job.id]?.office
  if (!office) return base
  const { address, building, transit, lat, lon } = office
  if (!address && !building && !transit && lat == null && lon == null) return base
  return {
    ...base,
    city: job.city || base.city,
    address: address?.trim() || base.address,
    building: building?.trim() || base.building,
    transit: transit?.trim() || base.transit,
    lat: typeof lat === "number" ? lat : base.lat,
    lon: typeof lon === "number" ? lon : base.lon,
  }
}

function apiJobToEmployerVacancy(j: ApiJob): EmployerVacancy {
  return {
    id: j.id,
    jobId: j.id,
    title: j.title,
    city: j.city,
    format: labelOf(formatOptions, j.format),
    salaryText: formatSalary(j.salaryFrom, j.salaryTo, j.currency),
    active: j.active !== false,
    views: j.views ?? 0,
    applicationsCount: j.applicationsCount ?? 0,
    updatedAt: j.updatedAt ?? "Опубликована",
  }
}

export function getVacanciesForEmployer(
  companyId?: string,
  companyName?: string
): EmployerVacancy[] {
  const norm = companyName?.trim().toLowerCase()
  const merged = new Map<string, ApiJob>()
  for (const j of state.employerOwnedJobs) merged.set(j.id, j)
  for (const j of state.jobs) {
    if (!merged.has(j.id)) merged.set(j.id, j)
  }

  const matched = Array.from(merged.values()).filter((j) => {
    if (companyId && j.companyId === companyId) return true
    if (norm && j.companyName.trim().toLowerCase() === norm) return true
    return false
  })

  return matched.map(apiJobToEmployerVacancy)
}

export function useJobsStore() {
  const s = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
  return {
    allJobs: s.jobs.filter((j) => j.active !== false),
    categories: s.categories,
    loading: s.loading,
    loaded: s.loaded,
    error: s.error,
    refreshJobsCatalog,
    fetchJobDetail,
    recordJobView,
    createJob,
    updateJob,
    deleteJob,
    toggleEmployerVacancy,
    findJobById,
    findJobDetailBundle,
    isJobActive,
    getJobDetails: getStoredJobDetails,
    getOfficeLocation: getStoredOfficeLocation,
    getVacanciesForEmployer,
  }
}
