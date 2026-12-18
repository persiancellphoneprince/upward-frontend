export type ApplicationStatus =
  | "sent"
  | "viewed"
  | "reviewing"
  | "interview"
  | "accepted"
  | "rejected"

export const applicationStatusMeta: Record<
  ApplicationStatus,
  { label: string; badgeClass: string }
> = {
  sent: {
    label: "Отправлен",
    badgeClass: "bg-secondary text-secondary-foreground",
  },
  viewed: {
    label: "Просмотрен",
    badgeClass: "bg-sky-50 text-sky-700 border-sky-200/80",
  },
  reviewing: {
    label: "На рассмотрении",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200/80",
  },
  interview: {
    label: "Приглашение на собеседование",
    badgeClass: "bg-brand text-white",
  },
  accepted: {
    label: "Принят",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
  },
  rejected: {
    label: "Отклонён",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200/80",
  },
}

export const applicationStatuses: ApplicationStatus[] = [
  "sent",
  "viewed",
  "reviewing",
  "interview",
  "accepted",
  "rejected",
]

export interface SeekerApplication {
  id: string
  jobId: string
  jobTitle: string
  companyName: string
  city: string
  salaryText: string
  resumeTitle: string
  appliedAt: string
  status: ApplicationStatus
}

export interface FavoriteItem {
  jobId: string
  collection: string
}

export interface EmployerVacancy {
  id: string
  jobId?: string
  title: string
  city: string
  format: string
  salaryText: string
  active: boolean
  views: number
  applicationsCount: number
  updatedAt: string
}

export type HiringStageId =
  | "applied"
  | "screening"
  | "interview_1"
  | "interview_2"
  | "offer"

export const hiringStages: {
  id: HiringStageId
  label: string
  shortLabel: string
  hint: string
  mappedStatus: ApplicationStatus
}[] = [
  {
    id: "applied",
    label: "Отклик",
    shortLabel: "Отклик",
    hint: "Кандидат откликнулся на вакансию",
    mappedStatus: "sent",
  },
  {
    id: "screening",
    label: "Скрининг",
    shortLabel: "Скрининг",
    hint: "Оценка опыта, портфолио и навыков",
    mappedStatus: "reviewing",
  },
  {
    id: "interview_1",
    label: "Первичное интервью",
    shortLabel: "Первичное интервью",
    hint: "Знакомство с HR / рекрутером",
    mappedStatus: "interview",
  },
  {
    id: "interview_2",
    label: "Техническое интервью",
    shortLabel: "Техническое интервью",
    hint: "Собеседование с командой и тимлидом",
    mappedStatus: "interview",
  },
  {
    id: "offer",
    label: "Оффер",
    shortLabel: "Оффер",
    hint: "Финальное предложение о работе",
    mappedStatus: "accepted",
  },
]

export interface CandidateAppliedVacancy {
  jobId?: string
  title: string
  appliedAt: string
  stageIndex: number
  status: ApplicationStatus
}

export interface CandidateResume {
  title: string
  about: string
  experience: {
    company: string
    role: string
    period: string
    summary: string
  }[]
  education: {
    institution: string
    degree: string
    year: string
  }[]
  languages: {
    name: string
    level: string
  }[]
  links?: {
    label: string
    url: string
  }[]
}

export interface EmployerCandidate {
  id: string
  applicationId?: string
  companyId?: string
  companyName?: string
  name: string
  role: string
  jobId?: string
  vacancyTitle: string
  experience: string
  city: string
  appliedAt: string
  match: number
  status: ApplicationStatus
  stageIndex: number
  stageDates?: Partial<Record<HiringStageId, string>>
  nextEvent?: string
  salaryExpectation?: string
  email?: string
  telegram?: string
  coverLetter?: string
  notes?: string
  resume?: CandidateResume
  otherVacancies?: CandidateAppliedVacancy[]
  skills: string[]
}
