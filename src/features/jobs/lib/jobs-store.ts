import { useSyncExternalStore } from "react"

import { initialEmployerVacancies } from "@/data/mock/dashboard"
import { getJobDetails } from "@/data/mock/job-details"
import { jobs as mockJobs } from "@/data/mock/jobs"
import { getOfficeLocation, type OfficeLocation } from "@/data/mock/office-locations"
import { formatOptions, labelOf } from "@/features/jobs/lib/filter-options"
import { formatSalary } from "@/lib/format"
import type { EmployerVacancy } from "@/types/dashboard"
import type { Job, JobDetails } from "@/types/job"

export interface CustomJobOffice {
  address?: string
  building?: string
  transit?: string
  lat?: number
  lon?: number
}

export interface CustomJobRecord {
  job: Job
  details: JobDetails
  office?: CustomJobOffice
  active: boolean
  views: number
  applicationsCount: number
  updatedAt: string
}

interface JobsStoreState {
  customJobs: CustomJobRecord[]
  mockVacancyStatus: Record<string, { active: boolean; updatedAt: string }>
}

const STORAGE_KEY = "upward.employer.jobs"

function load(): JobsStoreState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return { customJobs: [], mockVacancyStatus: {} }
    const parsed = JSON.parse(raw) as Partial<JobsStoreState>
    return {
      customJobs: Array.isArray(parsed.customJobs) ? parsed.customJobs : [],
      mockVacancyStatus:
        parsed.mockVacancyStatus && typeof parsed.mockVacancyStatus === "object"
          ? parsed.mockVacancyStatus
          : {},
    }
  } catch {
    return { customJobs: [], mockVacancyStatus: {} }
  }
}

let state: JobsStoreState = load()
let cachedAllJobs: Job[] = computeAllJobs(state)
let cachedEmployerVacancies: EmployerVacancy[] = computeEmployerVacancies(state)
const listeners = new Set<() => void>()

function isMockJobPaused(s: JobsStoreState, jobId: string): boolean {
  const mockVac = initialEmployerVacancies.find((v) => v.jobId === jobId)
  if (!mockVac) return false
  const override = s.mockVacancyStatus[mockVac.id]
  return override ? !override.active : !mockVac.active
}

function computeAllJobs(s: JobsStoreState): Job[] {
  const activeCustom = s.customJobs.filter((r) => r.active).map((r) => r.job)
  const activeMock = mockJobs.filter((j) => !isMockJobPaused(s, j.id))
  return [...activeCustom, ...activeMock]
}

function recordToEmployerVacancy(r: CustomJobRecord): EmployerVacancy {
  return {
    id: `ev-${r.job.id}`,
    jobId: r.job.id,
    title: r.job.title,
    city: r.job.city,
    format: labelOf(formatOptions, r.job.format),
    salaryText: formatSalary(r.job.salaryFrom, r.job.salaryTo, r.job.currency),
    active: r.active,
    views: r.views,
    applicationsCount: r.applicationsCount,
    updatedAt: r.updatedAt,
  }
}

function computeEmployerVacancies(s: JobsStoreState): EmployerVacancy[] {
  const customList: EmployerVacancy[] = s.customJobs.map(recordToEmployerVacancy)

  const mockList: EmployerVacancy[] = initialEmployerVacancies.map((v) => {
    const override = s.mockVacancyStatus[v.id]
    return override ? { ...v, active: override.active, updatedAt: override.updatedAt } : v
  })

  return [...customList, ...mockList]
}

function commit(next: JobsStoreState) {
  state = next
  cachedAllJobs = computeAllJobs(next)
  cachedEmployerVacancies = computeEmployerVacancies(next)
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
      state = load()
      cachedAllJobs = computeAllJobs(state)
      cachedEmployerVacancies = computeEmployerVacancies(state)
      listener()
    }
  }
  window.addEventListener("storage", onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener("storage", onStorage)
  }
}

const getSnapshot = () => state

export interface CreateJobPayload {
  job: Omit<Job, "id" | "postedDaysAgo" | "relevance">
  details: JobDetails
  office?: CustomJobOffice
}

function createJob(payload: CreateJobPayload): Job {
  const id = `custom-${Date.now().toString(36)}`
  const job: Job = {
    ...payload.job,
    id,
    postedDaysAgo: 0,
    relevance: 100,
  }
  const record: CustomJobRecord = {
    job,
    details: payload.details,
    office: payload.office,
    active: true,
    views: 1,
    applicationsCount: 0,
    updatedAt: "Опубликовано только что",
  }
  commit({
    ...state,
    customJobs: [record, ...state.customJobs],
  })
  return job
}

function updateJob(id: string, payload: CreateJobPayload): Job | null {
  const existing = state.customJobs.find((r) => r.job.id === id)
  if (!existing) return null
  const updatedJob: Job = {
    ...payload.job,
    id: existing.job.id,
    postedDaysAgo: existing.job.postedDaysAgo,
    relevance: existing.job.relevance,
  }
  commit({
    ...state,
    customJobs: state.customJobs.map((r) =>
      r.job.id === id
        ? {
            ...r,
            job: updatedJob,
            details: payload.details,
            office: payload.office,
            updatedAt: "Обновлено только что",
          }
        : r
    ),
  })
  return updatedJob
}

function deleteJob(jobId: string) {
  commit({
    ...state,
    customJobs: state.customJobs.filter((r) => r.job.id !== jobId),
  })
}

function toggleEmployerVacancy(vacancyId: string) {
  const customIdx = state.customJobs.findIndex((r) => `ev-${r.job.id}` === vacancyId)
  if (customIdx !== -1) {
    const nextCustom = state.customJobs.map((r, idx) =>
      idx === customIdx
        ? {
            ...r,
            active: !r.active,
            updatedAt: !r.active ? "Активна · только что" : "На паузе · только что",
          }
        : r
    )
    commit({ ...state, customJobs: nextCustom })
    return
  }

  const base = initialEmployerVacancies.find((v) => v.id === vacancyId)
  if (!base) return
  const currentActive = state.mockVacancyStatus[vacancyId]?.active ?? base.active
  const nextActive = !currentActive
  commit({
    ...state,
    mockVacancyStatus: {
      ...state.mockVacancyStatus,
      [vacancyId]: {
        active: nextActive,
        updatedAt: nextActive ? "Активна · только что" : "На паузе · только что",
      },
    },
  })
}

export function findJobById(id: string | undefined): Job | undefined {
  if (!id) return undefined
  const custom = state.customJobs.find((r) => r.job.id === id)
  if (custom) return custom.job
  return mockJobs.find((j) => j.id === id)
}

export function findCustomJobRecord(id: string | undefined): CustomJobRecord | undefined {
  if (!id) return undefined
  return state.customJobs.find((r) => r.job.id === id)
}

export function isJobActive(jobId: string): boolean {
  const custom = state.customJobs.find((r) => r.job.id === jobId)
  if (custom) return custom.active
  return !isMockJobPaused(state, jobId)
}

export function getStoredJobDetails(job: Job): JobDetails {
  const custom = state.customJobs.find((r) => r.job.id === job.id)
  if (custom) return custom.details
  return getJobDetails(job)
}

export function getStoredOfficeLocation(job: Job): OfficeLocation {
  const base = getOfficeLocation(job.companyId, job.city)
  const custom = state.customJobs.find((r) => r.job.id === job.id)
  if (!custom?.office) return base
  const { address, building, transit, lat, lon } = custom.office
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

export function getVacanciesForEmployer(companyName?: string): EmployerVacancy[] {
  const normalized = companyName?.trim().toLowerCase()
  const isSkyline = !normalized || normalized === "skyline tech"

  const matchingCustom = state.customJobs
    .filter((r) =>
      isSkyline
        ? r.job.companyId === "c1" || r.job.companyName.trim().toLowerCase() === "skyline tech"
        : r.job.companyName.trim().toLowerCase() === normalized || r.job.companyId === "my"
    )
    .map(recordToEmployerVacancy)

  if (!isSkyline) return matchingCustom

  const mockList: EmployerVacancy[] = initialEmployerVacancies.map((v) => {
    const override = state.mockVacancyStatus[v.id]
    return override ? { ...v, active: override.active, updatedAt: override.updatedAt } : v
  })

  return [...matchingCustom, ...mockList]
}

export function useJobsStore() {
  useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
  return {
    allJobs: cachedAllJobs,
    employerVacancies: cachedEmployerVacancies,
    createJob,
    updateJob,
    deleteJob,
    toggleEmployerVacancy,
    findJobById,
    findCustomJobRecord,
    isJobActive,
    getJobDetails: getStoredJobDetails,
    getOfficeLocation: getStoredOfficeLocation,
    getVacanciesForEmployer,
  }
}
