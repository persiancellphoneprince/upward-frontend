export type Currency = "KZT" | "RUB" | "USD" | "EUR"
export type WorkFormat = "office" | "remote" | "hybrid"
export type EmploymentType = "full" | "part" | "project" | "internship"
export type Schedule = "full-day" | "flexible" | "shift" | "rotation"
export type Experience = "none" | "1-3" | "3-6" | "6+"
export type PositionLevel = "intern" | "junior" | "middle" | "senior" | "lead"
export type PostedPeriod = "1" | "3" | "7" | "30"
export type ExtraCondition =
  | "no-resume"
  | "no-experience"
  | "training"
  | "relocation"
  | "paid-internship"

export interface Company {
  id: string
  name: string
  industry: string
  city: string
  openJobs: number
  rating: number
  description: string
  hue: number
  logo?: string
}

export interface Job {
  id: string
  title: string
  companyId: string
  companyName: string
  salaryFrom?: number
  salaryTo?: number
  currency?: Currency
  city: string
  format: WorkFormat
  employment: EmploymentType
  schedule: Schedule
  experience: Experience
  level: PositionLevel
  categoryId: string
  postedDaysAgo: number
  extras: ExtraCondition[]
  /** Demo relevance score used for "По релевантности" sorting */
  relevance: number
  skills: string[]
}

export interface JobDetails {
  summary: string
  description: string[]
  responsibilities: string[]
  requirements: string[]
  benefits: string[]
}

export interface MockResume {
  id: string
  title: string
  updatedAt: string
  experience: string
  skills: string[]
}

export interface JobCategory {
  id: string
  name: string
  icon: string
  openJobs: number
}

export interface Article {
  id: string
  title: string
  excerpt: string
  tag: string
  readMinutes: number
}
