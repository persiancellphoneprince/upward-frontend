import type { JobCategory } from "@/types/job"

export const categories: JobCategory[] = [
  { id: "it", name: "IT и разработка", icon: "code", openJobs: 1240 },
  { id: "design", name: "Дизайн и креатив", icon: "palette", openJobs: 386 },
  { id: "marketing", name: "Маркетинг и PR", icon: "megaphone", openJobs: 512 },
  { id: "analytics", name: "Аналитика и данные", icon: "chart", openJobs: 298 },
  { id: "sales", name: "Продажи", icon: "bag", openJobs: 874 },
  { id: "support", name: "Поддержка клиентов", icon: "headset", openJobs: 421 },
  { id: "finance", name: "Финансы и бухгалтерия", icon: "wallet", openJobs: 267 },
  { id: "education", name: "Образование", icon: "graduation", openJobs: 195 },
  { id: "logistics", name: "Логистика", icon: "truck", openJobs: 330 },
]
