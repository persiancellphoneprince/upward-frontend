import { useState } from "react"
import { Plus, Trash2, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { ExtraItem, ResumeDraft } from "@/types/resume"

interface StepFieldsProps {
  step: number
  draft: ResumeDraft
  onChange: (next: ResumeDraft) => void
}

const suggestedSkills = [
  "React",
  "TypeScript",
  "Tailwind CSS",
  "Node.js",
  "Python",
  "SQL",
  "Figma",
  "Git",
  "Product Management",
  "Английский B2",
]

const languageLevels = [
  "Родной",
  "A1 — Начальный",
  "A2 — Элементарный",
  "B1 — Средний",
  "B2 — Выше среднего",
  "C1 — Продвинутый",
  "C2 — В совершенстве",
]

export function ResumeStepFields({ step, draft, onChange }: StepFieldsProps) {
  const [skillInput, setSkillInput] = useState("")

  const patch = <K extends keyof ResumeDraft>(key: K, value: ResumeDraft[K]) => {
    onChange({ ...draft, [key]: value })
  }

  const addSkill = (raw: string) => {
    const clean = raw.trim()
    if (!clean || draft.skills.includes(clean)) return
    patch("skills", [...draft.skills, clean])
    setSkillInput("")
  }

  // Step 1: Личная информация
  if (step === 0) {
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Имя">
          <Input
            value={draft.firstName}
            onChange={(e) => patch("firstName", e.target.value)}
            placeholder="Иван"
            className="h-10 rounded-xl bg-white"
          />
        </Field>
        <Field label="Фамилия">
          <Input
            value={draft.lastName}
            onChange={(e) => patch("lastName", e.target.value)}
            placeholder="Петров"
            className="h-10 rounded-xl bg-white"
          />
        </Field>
        <Field label="Город">
          <Input
            value={draft.city}
            onChange={(e) => patch("city", e.target.value)}
            placeholder="Алматы"
            className="h-10 rounded-xl bg-white"
          />
        </Field>
        <Field label="Email">
          <Input
            type="email"
            value={draft.email}
            onChange={(e) => patch("email", e.target.value)}
            placeholder="you@example.com"
            className="h-10 rounded-xl bg-white"
          />
        </Field>
        <Field label="Телефон">
          <Input
            value={draft.phone}
            onChange={(e) => patch("phone", e.target.value)}
            placeholder="+7 (777) 000-00-00"
            className="h-10 rounded-xl bg-white"
          />
        </Field>
        <Field label="Telegram или сайт">
          <Input
            value={draft.telegram}
            onChange={(e) => patch("telegram", e.target.value)}
            placeholder="@username"
            className="h-10 rounded-xl bg-white"
          />
        </Field>
      </div>
    )
  }

  // Step 2: Желаемая должность и зарплата
  if (step === 1) {
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Field label="Желаемая должность">
            <Input
              value={draft.desiredRole}
              onChange={(e) => patch("desiredRole", e.target.value)}
              placeholder="Frontend-разработчик (React / TypeScript)"
              className="h-10 rounded-xl bg-white"
            />
          </Field>
        </div>
        <Field label="Желаемая зарплата">
          <Input
            value={draft.desiredSalary}
            onChange={(e) => patch("desiredSalary", e.target.value)}
            placeholder="400 000 ₸"
            className="h-10 rounded-xl bg-white"
          />
        </Field>
        <Field label="Формат работы">
          <select
            value={draft.workFormat}
            onChange={(e) => patch("workFormat", e.target.value)}
            className="h-10 w-full rounded-xl border border-input bg-white px-3 text-sm outline-none focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-brand/25"
          >
            <option value="Удалённо">Удалённо</option>
            <option value="Гибрид">Гибрид</option>
            <option value="Гибрид или удалённо">Гибрид или удалённо</option>
            <option value="Офис">Офис</option>
          </select>
        </Field>
        <Field label="Тип занятости">
          <select
            value={draft.employment}
            onChange={(e) => patch("employment", e.target.value)}
            className="h-10 w-full rounded-xl border border-input bg-white px-3 text-sm outline-none focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-brand/25"
          >
            <option value="Полная занятость">Полная занятость</option>
            <option value="Частичная занятость">Частичная занятость</option>
            <option value="Проектная работа">Проектная работа</option>
            <option value="Стажировка">Стажировка</option>
          </select>
        </Field>
        <Field label="Общий опыт работы">
          <select
            value={draft.totalExperience ?? ""}
            onChange={(e) => patch("totalExperience", e.target.value)}
            className="h-10 w-full rounded-xl border border-input bg-white px-3 text-sm outline-none focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-brand/25"
          >
            <option value="">Посчитать автоматически из мест работы</option>
            <option value="Без опыта">Без опыта</option>
            <option value="Менее 1 года">Менее 1 года</option>
            <option value="1 год">1 год</option>
            <option value="2 года">2 года</option>
            <option value="3 года">3 года</option>
            <option value="4 года">4 года</option>
            <option value="5 лет">5 лет</option>
            <option value="6–8 лет">6–8 лет</option>
            <option value="Более 8 лет">Более 8 лет</option>
          </select>
        </Field>
      </div>
    )
  }

  // Step 3: Опыт работы
  if (step === 2) {
    return (
      <div className="space-y-4">
        {draft.experience.map((exp, idx) => (
          <div key={exp.id} className="space-y-3 rounded-2xl border border-sky-100 bg-white p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Место работы #{idx + 1}</span>
              <button
                type="button"
                onClick={() =>
                  patch(
                    "experience",
                    draft.experience.filter((item) => item.id !== exp.id)
                  )
                }
                className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="size-3.5" />
                Удалить
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Компания">
                <Input
                  value={exp.company}
                  onChange={(e) =>
                    patch(
                      "experience",
                      draft.experience.map((item) =>
                        item.id === exp.id ? { ...item, company: e.target.value } : item
                      )
                    )
                  }
                  placeholder="Название компании"
                  className="h-9 rounded-xl bg-white"
                />
              </Field>
              <Field label="Должность">
                <Input
                  value={exp.role}
                  onChange={(e) =>
                    patch(
                      "experience",
                      draft.experience.map((item) =>
                        item.id === exp.id ? { ...item, role: e.target.value } : item
                      )
                    )
                  }
                  placeholder="Frontend-разработчик"
                  className="h-9 rounded-xl bg-white"
                />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Период работы">
                  <Input
                    value={exp.period}
                    onChange={(e) =>
                      patch(
                        "experience",
                        draft.experience.map((item) =>
                          item.id === exp.id ? { ...item, period: e.target.value } : item
                        )
                      )
                    }
                    placeholder="2023 — настоящее время"
                    className="h-9 rounded-xl bg-white"
                  />
                </Field>
              </div>
              <div className="sm:col-span-2">
                <Field label="Основные задачи и достижения">
                  <textarea
                    rows={3}
                    value={exp.description}
                    onChange={(e) =>
                      patch(
                        "experience",
                        draft.experience.map((item) =>
                          item.id === exp.id ? { ...item, description: e.target.value } : item
                        )
                      )
                    }
                    placeholder="Опишите ключевые результаты и технологии..."
                    className="w-full resize-none rounded-xl border border-input bg-white px-3 py-2 text-sm outline-none focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-brand/25"
                  />
                </Field>
              </div>
            </div>
          </div>
        ))}

        <Button
          type="button"
          variant="outline"
          size="lg"
          className="h-10 rounded-xl border-sky-200 bg-white"
          onClick={() =>
            patch("experience", [
              ...draft.experience,
              {
                id: `exp-${Date.now()}`,
                company: "",
                role: "",
                period: "",
                description: "",
              },
            ])
          }
        >
          <Plus className="size-4" />
          Добавить место работы
        </Button>
      </div>
    )
  }

  // Step 4: Образование
  if (step === 3) {
    return (
      <div className="space-y-4">
        {draft.education.map((edu, idx) => (
          <div key={edu.id} className="space-y-3 rounded-2xl border border-sky-100 bg-white p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Образование #{idx + 1}</span>
              <button
                type="button"
                onClick={() =>
                  patch(
                    "education",
                    draft.education.filter((item) => item.id !== edu.id)
                  )
                }
                className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="size-3.5" />
                Удалить
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Field label="Учебное заведение">
                  <Input
                    value={edu.institution}
                    onChange={(e) =>
                      patch(
                        "education",
                        draft.education.map((item) =>
                          item.id === edu.id ? { ...item, institution: e.target.value } : item
                        )
                      )
                    }
                    placeholder="Университет или колледж"
                    className="h-9 rounded-xl bg-white"
                  />
                </Field>
              </div>
              <Field label="Специальность / степень">
                <Input
                  value={edu.degree}
                  onChange={(e) =>
                    patch(
                      "education",
                      draft.education.map((item) =>
                        item.id === edu.id ? { ...item, degree: e.target.value } : item
                      )
                    )
                  }
                  placeholder="Информационные системы"
                  className="h-9 rounded-xl bg-white"
                />
              </Field>
              <Field label="Год окончания">
                <Input
                  value={edu.year}
                  onChange={(e) =>
                    patch(
                      "education",
                      draft.education.map((item) =>
                        item.id === edu.id ? { ...item, year: e.target.value } : item
                      )
                    )
                  }
                  placeholder="2024"
                  className="h-9 rounded-xl bg-white"
                />
              </Field>
            </div>
          </div>
        ))}

        <Button
          type="button"
          variant="outline"
          size="lg"
          className="h-10 rounded-xl border-sky-200 bg-white"
          onClick={() =>
            patch("education", [
              ...draft.education,
              { id: `edu-${Date.now()}`, institution: "", degree: "", year: "" },
            ])
          }
        >
          <Plus className="size-4" />
          Добавить образование
        </Button>
      </div>
    )
  }

  // Step 5: Навыки
  if (step === 4) {
    return (
      <div className="space-y-5">
        <div className="flex gap-2">
          <Input
            value={skillInput}
            onChange={(e) => setSkillInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault()
                addSkill(skillInput)
              }
            }}
            placeholder="Введите навык и нажмите Enter…"
            className="h-10 rounded-xl bg-white"
          />
          <Button
            type="button"
            variant="brand"
            size="lg"
            className="shrink-0 rounded-xl"
            onClick={() => addSkill(skillInput)}
          >
            Добавить
          </Button>
        </div>

        <div>
          <p className="text-xs text-muted-foreground">Выбранные навыки ({draft.skills.length})</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {draft.skills.map((skill) => (
              <span
                key={skill}
                className="adaptive-pad-xs inline-flex items-center rounded-full bg-brand-soft text-sm text-brand-strong"
              >
                {skill}
                <button
                  type="button"
                  aria-label={`Удалить ${skill}`}
                  onClick={() =>
                    patch(
                      "skills",
                      draft.skills.filter((s) => s !== skill)
                    )
                  }
                  className="rounded-full p-0.5 hover:bg-sky-200/70"
                >
                  <X className="size-3" />
                </button>
              </span>
            ))}
          </div>
        </div>

        <div>
          <p className="text-xs text-muted-foreground">Быстрые подсказки</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {suggestedSkills
              .filter((s) => !draft.skills.includes(s))
              .map((skill) => (
                <button
                  key={skill}
                  type="button"
                  onClick={() => addSkill(skill)}
                  className="adaptive-pad-xs rounded-full border border-sky-200/80 bg-white text-xs text-muted-foreground transition-colors hover:border-brand hover:text-brand-strong"
                >
                  + {skill}
                </button>
              ))}
          </div>
        </div>
      </div>
    )
  }

  // Step 6: О себе
  if (step === 5) {
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <label htmlFor="resume-about" className="text-foreground">
            Коротко о себе и сильных сторонах
          </label>
          <span className="text-xs text-muted-foreground">{draft.about.length}/600</span>
        </div>
        <textarea
          id="resume-about"
          rows={6}
          maxLength={600}
          value={draft.about}
          onChange={(e) => patch("about", e.target.value)}
          placeholder="Расскажите о своём подходе к работе, ключевых достижениях и целях…"
          className="w-full resize-none rounded-2xl border border-input bg-white px-4 py-3 text-sm leading-relaxed outline-none focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-brand/25"
        />
      </div>
    )
  }

  // Step 7: Языки
  if (step === 6) {
    return (
      <div className="space-y-3">
        {draft.languages.map((lang) => (
          <div
            key={lang.id}
            className="grid items-center gap-3 rounded-2xl border border-sky-100 bg-white p-4 sm:grid-cols-[1fr_1fr_auto]"
          >
            <Input
              value={lang.name}
              onChange={(e) =>
                patch(
                  "languages",
                  draft.languages.map((l) => (l.id === lang.id ? { ...l, name: e.target.value } : l))
                )
              }
              placeholder="Язык"
              className="h-9 rounded-xl bg-white"
            />
            <select
              value={lang.level}
              onChange={(e) =>
                patch(
                  "languages",
                  draft.languages.map((l) => (l.id === lang.id ? { ...l, level: e.target.value } : l))
                )
              }
              className="h-9 rounded-xl border border-input bg-white px-3 text-sm outline-none focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-brand/25"
            >
              {languageLevels.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
            <button
              type="button"
              aria-label="Удалить язык"
              onClick={() =>
                patch(
                  "languages",
                  draft.languages.filter((l) => l.id !== lang.id)
                )
              }
              className="grid size-9 place-items-center rounded-xl text-muted-foreground hover:bg-rose-50 hover:text-destructive"
            >
              <Trash2 className="size-4" />
            </button>
          </div>
        ))}

        <Button
          type="button"
          variant="outline"
          size="lg"
          className="h-10 rounded-xl border-sky-200 bg-white"
          onClick={() =>
            patch("languages", [
              ...draft.languages,
              { id: `lang-${Date.now()}`, name: "", level: "B1 — Средний" },
            ])
          }
        >
          <Plus className="size-4" />
          Добавить язык
        </Button>
      </div>
    )
  }

  // Step 8: Сертификаты, курсы, портфолио
  return (
    <div className="space-y-3">
      {draft.extras.map((ex) => (
        <div
          key={ex.id}
          className="space-y-3 rounded-2xl border border-sky-100 bg-white p-4"
        >
          <div className="flex items-center justify-between gap-2">
            <select
              value={ex.type}
              onChange={(e) =>
                patch(
                  "extras",
                  draft.extras.map((item) =>
                    item.id === ex.id
                      ? { ...item, type: e.target.value as ExtraItem["type"] }
                      : item
                  )
                )
              }
              className="h-8 rounded-lg border border-sky-200 bg-white px-2.5 text-xs outline-none focus-visible:ring-2 focus-visible:ring-brand/30"
            >
              <option value="Сертификат">Сертификат</option>
              <option value="Курс">Курс</option>
              <option value="Портфолио">Портфолио</option>
            </select>
            <button
              type="button"
              onClick={() =>
                patch(
                  "extras",
                  draft.extras.filter((item) => item.id !== ex.id)
                )
              }
              className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive"
            >
              <Trash2 className="size-3.5" />
              Удалить
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Название">
              <Input
                value={ex.title}
                onChange={(e) =>
                  patch(
                    "extras",
                    draft.extras.map((item) =>
                      item.id === ex.id ? { ...item, title: e.target.value } : item
                    )
                  )
                }
                placeholder="Название курса или проекта"
                className="h-9 rounded-xl bg-white"
              />
            </Field>
            <Field label="Ссылка (необязательно)">
              <Input
                value={ex.link}
                onChange={(e) =>
                  patch(
                    "extras",
                    draft.extras.map((item) =>
                      item.id === ex.id ? { ...item, link: e.target.value } : item
                    )
                  )
                }
                placeholder="https://..."
                className="h-9 rounded-xl bg-white"
              />
            </Field>
          </div>
        </div>
      ))}

      <Button
        type="button"
        variant="outline"
        size="lg"
        className="h-10 rounded-xl border-sky-200 bg-white"
        onClick={() =>
          patch("extras", [
            ...draft.extras,
            { id: `ext-${Date.now()}`, type: "Сертификат", title: "", link: "" },
          ])
        }
      >
        <Plus className="size-4" />
        Добавить запись
      </Button>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="block text-xs text-muted-foreground">{label}</span>
      {children}
    </label>
  )
}
