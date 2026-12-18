import cloudberryLogo from "@/assets/companies/cloudberry.svg"
import edusparkLogo from "@/assets/companies/eduspark.jpg"
import greenlogicLogo from "@/assets/companies/greenlogic.svg"
import nordicPayLogo from "@/assets/companies/nordic-pay.svg"
import pixelStudioLogo from "@/assets/companies/pixel-studio.jpg"
import skylineTechLogo from "@/assets/companies/skyline-tech.svg"
import type { Company } from "@/types/job"

export const companies: Company[] = [
  { id: "c1", name: "Skyline Tech", industry: "Разработка ПО", city: "Алматы", openJobs: 24, rating: 4.8, description: "Продуктовая IT-компания", hue: 230, logo: skylineTechLogo },
  { id: "c2", name: "Nordic Pay", industry: "Финтех", city: "Москва", openJobs: 18, rating: 4.6, description: "Платёжные сервисы", hue: 215, logo: nordicPayLogo },
  { id: "c3", name: "Cloudberry", industry: "Облачные сервисы", city: "Санкт-Петербург", openJobs: 31, rating: 4.7, description: "Облачная инфраструктура", hue: 200, logo: cloudberryLogo },
  { id: "c4", name: "Pixel Studio", industry: "Дизайн", city: "Астана", openJobs: 9, rating: 4.9, description: "Дизайн-студия полного цикла", hue: 250, logo: pixelStudioLogo },
  { id: "c5", name: "GreenLogic", industry: "Логистика", city: "Новосибирск", openJobs: 15, rating: 4.4, description: "Умная логистика", hue: 185, logo: greenlogicLogo },
  { id: "c6", name: "EduSpark", industry: "EdTech", city: "Удалённо", openJobs: 12, rating: 4.5, description: "Онлайн-образование", hue: 220, logo: edusparkLogo },
]
