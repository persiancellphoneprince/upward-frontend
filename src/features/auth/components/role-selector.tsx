import { ArrowRight, Briefcase, Building2 } from "lucide-react"
import { Link } from "react-router"

export type RegisterRole = "seeker" | "employer"

interface RoleSelectorProps {
  onSelect: (role: RegisterRole) => void
}

const roles: {
  id: RegisterRole
  title: string
  description: string
  badge: string
  icon: typeof Briefcase
}[] = [
  {
    id: "seeker",
    title: "Я ищу работу",
    description: "Создавайте резюме, откликайтесь на вакансии и отслеживайте ответы компаний.",
    badge: "Соискатель",
    icon: Briefcase,
  },
  {
    id: "employer",
    title: "Я ищу сотрудников",
    description: "Публикуйте вакансии, находите подходящих кандидатов и управляйте наймом.",
    badge: "Работодатель",
    icon: Building2,
  },
]

export function RoleSelector({ onSelect }: RoleSelectorProps) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Создать аккаунт</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Выберите, как вы планируете использовать Upward.
        </p>
      </div>

      <div className="space-y-3">
        {roles.map(({ id, title, description, badge, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => onSelect(id)}
            className="group block w-full rounded-2xl text-left outline-none focus-visible:ring-3 focus-visible:ring-brand/35"
          >
            <span className="flex w-full items-start gap-4 rounded-2xl border border-sky-200/80 bg-white p-4 transition-colors duration-150 group-hover:border-brand sm:p-5">
              <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand-strong transition-colors duration-200 group-hover:bg-brand group-hover:text-white">
                <Icon className="size-6" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="inline-block text-xs text-brand-strong">{badge}</span>
                <span className="mt-0.5 block text-base font-[550] text-foreground group-hover:text-brand-strong">
                  {title}
                </span>
                <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">
                  {description}
                </span>
              </span>
              <ArrowRight className="mt-1 size-5 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-brand-strong" />
            </span>
          </button>
        ))}
      </div>

      <p className="border-t border-sky-100 pt-4 text-center text-sm text-muted-foreground">
        Уже есть аккаунт?{" "}
        <Link
          to="/login"
          className="rounded-md text-brand-strong outline-none hover:underline focus-visible:ring-3 focus-visible:ring-brand/30"
        >
          Войти
        </Link>
      </p>
    </div>
  )
}
