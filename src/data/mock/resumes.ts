import type { MockResume } from "@/types/job"

export const mockResumes: MockResume[] = [
  {
    id: "r1",
    title: "Frontend-разработчик (React / TypeScript)",
    updatedAt: "Обновлено 2 дня назад",
    experience: "3 года опыта",
    skills: ["React", "TypeScript", "Tailwind CSS", "Vite"],
  },
  {
    id: "r2",
    title: "Product / UI-UX дизайнер",
    updatedAt: "Обновлено 1 неделю назад",
    experience: "2 года опыта",
    skills: ["Figma", "Design Systems", "Prototyping"],
  },
  {
    id: "r3",
    title: "Начинающий специалист / Стажёр",
    updatedAt: "Обновлено 2 недели назад",
    experience: "Пет-проекты и стажировка",
    skills: ["SQL", "Python", "Коммуникации"],
  },
]
