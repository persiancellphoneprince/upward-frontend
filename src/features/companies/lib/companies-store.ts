import { useSyncExternalStore } from "react"

import coverC1 from "@/assets/companies/covers/cover-c1.jpg"
import coverC2 from "@/assets/companies/covers/cover-c2.jpg"
import coverC3 from "@/assets/companies/covers/cover-c3.jpg"
import coverC4 from "@/assets/companies/covers/cover-c4.jpg"
import coverC5 from "@/assets/companies/covers/cover-c5.jpg"
import coverC6 from "@/assets/companies/covers/cover-c6.jpg"
import type { CompanyMilestone, CompanyProfile } from "@/data/mock/company-profiles"
import { getCurrentAuthUser, onAuthChange, type AuthUser } from "@/features/auth/lib/auth-store"
import { ApiError, apiRequest, getErrorMessage } from "@/lib/api-client"
import type { Company } from "@/types/job"

export type CompanyModerationStatus = "draft" | "pending" | "approved" | "rejected"

export const companyModerationMeta: Record<
  CompanyModerationStatus,
  { label: string; badgeClass: string }
> = {
  draft: {
    label: "Черновик",
    badgeClass: "border-slate-200 bg-slate-100 text-slate-700",
  },
  pending: {
    label: "На модерации",
    badgeClass: "border-amber-200 bg-amber-50 text-amber-800",
  },
  approved: {
    label: "Подтверждена",
    badgeClass: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  rejected: {
    label: "На доработке",
    badgeClass: "border-rose-200 bg-rose-50 text-rose-700",
  },
}

export const coverPresets: { id: string; label: string; url: string }[] = [
  { id: "cover-1", label: "Офис · Панорама", url: coverC1 },
  { id: "cover-2", label: "Опенспейс", url: coverC2 },
  { id: "cover-3", label: "Переговорная", url: coverC3 },
  { id: "cover-4", label: "Дизайн-студия", url: coverC4 },
  { id: "cover-5", label: "Инженерный хаб", url: coverC5 },
  { id: "cover-6", label: "Коворкинг", url: coverC6 },
]

export interface CompanyVerificationInfo {
  bin: string
  contactName: string
  contactEmail: string
}

export interface CompanyRecord {
  company: Company
  profile: CompanyProfile
  verification: CompanyVerificationInfo
  moderationStatus: CompanyModerationStatus
  moderationComment?: string
  ownerUserId?: string
  submittedAt: string
  reviewedAt?: string
}

export interface CompanyBuilderInput {
  name: string
  industry: string
  city: string
  shortDescription: string
  hue: number
  logoUrl?: string
  coverImage: string
  tagline: string
  founded: number
  employeesShort: string
  website: string
  about: string[]
  stack: string[]
  history: CompanyMilestone[]
  benefits: string[]
  values: string[]
  bin: string
  contactName: string
  contactEmail: string
}

interface CompaniesStoreState {
  approvedCompanies: Company[]
  publicProfilesById: Record<string, { company: Company; profile: CompanyProfile }>
  employerRecord: CompanyRecord | null
  employerLoaded: boolean
  employerLoading: boolean
  employerError: string | null
  adminRecords: CompanyRecord[]
  adminLoaded: boolean
  adminLoading: boolean
  adminError: string | null
  loading: boolean
  loaded: boolean
  error: string | null
}

let state: CompaniesStoreState = {
  approvedCompanies: [],
  publicProfilesById: {},
  employerRecord: null,
  employerLoaded: false,
  employerLoading: false,
  employerError: null,
  adminRecords: [],
  adminLoaded: false,
  adminLoading: false,
  adminError: null,
  loading: false,
  loaded: false,
  error: null,
}

const listeners = new Set<() => void>()

function emit() {
  listeners.forEach((l) => l())
}

function setState(patch: Partial<CompaniesStoreState>) {
  state = { ...state, ...patch }
  emit()
}

let publicPromise: Promise<void> | null = null

export async function refreshCompanies(): Promise<void> {
  setState({ loading: true, error: null })
  try {
    const res = await apiRequest<{ items: Company[]; total?: number }>("/api/companies", {
      method: "GET",
      query: { limit: 100 },
    })
    setState({
      approvedCompanies: Array.isArray(res?.items) ? res.items : [],
      loading: false,
      loaded: true,
      error: null,
    })
  } catch (err) {
    setState({
      loading: false,
      loaded: true,
      error: getErrorMessage(err, "Не удалось загрузить каталог компаний."),
    })
  }
}

export async function fetchCompanyDetail(
  id: string
): Promise<{ company: Company; profile: CompanyProfile } | null> {
  try {
    const res = await apiRequest<{ company: Company; profile: CompanyProfile }>(
      `/api/companies/${encodeURIComponent(id)}`,
      { method: "GET" }
    )
    if (!res?.company || !res?.profile) return null
    setState({
      publicProfilesById: {
        ...state.publicProfilesById,
        [id]: res,
      },
    })
    return res
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null
    throw err
  }
}

export async function fetchEmployerCompany(): Promise<CompanyRecord | null> {
  setState({ employerLoading: true, employerError: null })
  try {
    const res = await apiRequest<{ record: CompanyRecord | null }>("/api/employer/company", {
      method: "GET",
    })
    const record = res?.record ?? null
    setState({
      employerRecord: record,
      employerLoaded: true,
      employerLoading: false,
      employerError: null,
    })
    return record
  } catch (err) {
    if (err instanceof ApiError && (err.status === 401 || err.status === 403 || err.status === 404)) {
      setState({
        employerRecord: null,
        employerLoaded: true,
        employerLoading: false,
        employerError: null,
      })
      return null
    }
    setState({
      employerLoaded: true,
      employerLoading: false,
      employerError: getErrorMessage(err, "Не удалось загрузить профиль компании."),
    })
    return null
  }
}

export async function fetchAdminCompanies(
  status: "all" | CompanyModerationStatus = "all"
): Promise<CompanyRecord[]> {
  setState({ adminLoading: true, adminError: null })
  try {
    const res = await apiRequest<{ items: CompanyRecord[]; total?: number }>(
      "/api/admin/companies",
      {
        method: "GET",
        query: { status, limit: 100 },
      }
    )
    const items = Array.isArray(res?.items) ? res.items : []
    setState({
      adminRecords: items,
      adminLoaded: true,
      adminLoading: false,
      adminError: null,
    })
    return items
  } catch (err) {
    setState({
      adminLoaded: true,
      adminLoading: false,
      adminError: getErrorMessage(err, "Не удалось загрузить заявки компаний."),
    })
    return []
  }
}

onAuthChange((user) => {
  if (!user) {
    setState({
      employerRecord: null,
      employerLoaded: false,
      employerError: null,
      adminRecords: [],
      adminLoaded: false,
      adminError: null,
    })
    return
  }
  if (user.role === "employer") {
    void fetchEmployerCompany()
  } else {
    setState({ employerRecord: null, employerLoaded: false, employerError: null })
  }
  if (user.role === "admin") {
    void fetchAdminCompanies("all")
  } else {
    setState({ adminRecords: [], adminLoaded: false, adminError: null })
  }
})

function ensureLoaded() {
  if (!publicPromise && !state.loaded) {
    publicPromise = refreshCompanies().finally(() => {
      publicPromise = null
    })
  }
  const user = getCurrentAuthUser()
  if (user?.role === "employer" && !state.employerLoaded && !state.employerLoading) {
    void fetchEmployerCompany()
  }
  if (user?.role === "admin" && !state.adminLoaded && !state.adminLoading) {
    void fetchAdminCompanies("all")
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

export function getEmployerCompanyRecord(user: AuthUser | null): CompanyRecord | undefined {
  if (!user || user.role !== "employer") return undefined
  return state.employerRecord ?? undefined
}

export function findCompanyRecord(
  id: string | undefined,
  currentUser?: AuthUser | null
): CompanyRecord | undefined {
  if (!id) return undefined
  if (id === "my") {
    return getEmployerCompanyRecord(currentUser ?? getCurrentAuthUser())
  }
  if (state.employerRecord?.company.id === id) {
    return state.employerRecord
  }
  const fromAdmin = state.adminRecords.find((r) => r.company.id === id)
  if (fromAdmin) return fromAdmin

  const pub = state.publicProfilesById[id]
  if (pub) {
    return {
      company: pub.company,
      profile: pub.profile,
      verification: { bin: "", contactName: "", contactEmail: "" },
      moderationStatus: "approved",
      submittedAt: "",
    }
  }
  return undefined
}

export async function upsertEmployerCompany(
  _user: AuthUser,
  input: CompanyBuilderInput,
  mode: "draft" | "submit"
): Promise<CompanyRecord> {
  const endpoint = mode === "submit" ? "/api/employer/company/submit" : "/api/employer/company"
  const method = mode === "submit" ? "POST" : "PUT"
  const res = await apiRequest<{ record: CompanyRecord }>(endpoint, {
    method,
    body: input,
  })
  const record = res.record
  const nextApproved =
    record.moderationStatus === "approved"
      ? state.approvedCompanies.some((c) => c.id === record.company.id)
        ? state.approvedCompanies.map((c) =>
            c.id === record.company.id ? record.company : c
          )
        : [record.company, ...state.approvedCompanies]
      : state.approvedCompanies

  setState({
    employerRecord: record,
    employerLoaded: true,
    approvedCompanies: nextApproved,
    publicProfilesById: {
      ...state.publicProfilesById,
      [record.company.id]: { company: record.company, profile: record.profile },
    },
  })
  return record
}

export async function approveCompany(companyId: string): Promise<CompanyRecord> {
  const res = await apiRequest<{ record: CompanyRecord }>(
    `/api/admin/companies/${encodeURIComponent(companyId)}/approve`,
    { method: "POST", body: {} }
  )
  const record = res.record
  setState({
    adminRecords: state.adminRecords.map((r) => (r.company.id === companyId ? record : r)),
    approvedCompanies: state.approvedCompanies.some((c) => c.id === companyId)
      ? state.approvedCompanies.map((c) => (c.id === companyId ? record.company : c))
      : [record.company, ...state.approvedCompanies],
  })
  return record
}

export async function rejectCompany(companyId: string, comment: string): Promise<CompanyRecord> {
  const res = await apiRequest<{ record: CompanyRecord }>(
    `/api/admin/companies/${encodeURIComponent(companyId)}/reject`,
    { method: "POST", body: { comment: comment.trim() } }
  )
  const record = res.record
  setState({
    adminRecords: state.adminRecords.map((r) => (r.company.id === companyId ? record : r)),
    approvedCompanies: state.approvedCompanies.filter((c) => c.id !== companyId),
  })
  return record
}

export function useCompaniesStore() {
  const s = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
  return {
    allRecords: s.adminRecords,
    approvedCompanies: s.approvedCompanies,
    employerRecord: s.employerRecord,
    loading: s.loading,
    loaded: s.loaded,
    error: s.error,
    employerLoading: s.employerLoading,
    employerError: s.employerError,
    adminLoading: s.adminLoading,
    adminError: s.adminError,
    refreshCompanies,
    fetchCompanyDetail,
    fetchEmployerCompany,
    fetchAdminCompanies,
    findCompanyRecord,
    getEmployerCompanyRecord,
    upsertEmployerCompany,
    approveCompany,
    rejectCompany,
  }
}
