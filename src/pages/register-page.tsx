import { ArrowRight, CheckCircle2 } from "lucide-react"
import { Link, useSearchParams } from "react-router"

import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { AuthSplitLayout } from "@/features/auth/components/auth-split-layout"
import { RegisterForm } from "@/features/auth/components/register-form"
import { RoleSelector, type RegisterRole } from "@/features/auth/components/role-selector"
import {
  cabinetLabel,
  cabinetPath,
  displayName,
  roleLabel,
  useAuth,
} from "@/features/auth/lib/auth-store"
import { cn } from "@/lib/utils"

function parseRole(raw: string | null): RegisterRole | null {
  if (raw === "seeker" || raw === "employer") return raw
  return null
}

const copyByRole = {
  default: {
    badge: "Регистрация за 1 минуту",
    heading: "Начните движение вверх с Upward.",
    subtitle:
      "Выберите свою роль — мы настроим личный кабинет под поиск работы или найм сильных специалистов.",
    highlights: [
      "Отдельные инструменты для соискателей и работодателей",
      "Умные фильтры, конструктор резюме и быстрые отклики",
      "Чистый интерфейс без лишнего шума и спама",
    ],
  },
  seeker: {
    badge: "Кабинет соискателя",
    heading: "Найдите работу, которая двигает вас вперёд.",
    subtitle:
      "Соберите резюме, сохраняйте интересные вакансии в подборки и отслеживайте каждый отклик.",
    highlights: [
      "Актуальные вакансии с прозрачными зарплатными вилками",
      "Отклики в пару кликов с прикреплением резюме",
      "Персональные рекомендации по вашим навыкам",
    ],
  },
  employer: {
    badge: "Кабинет работодателя",
    heading: "Находите сильных специалистов быстрее.",
    subtitle:
      "Публикуйте вакансии, получайте релевантные отклики и выстраивайте удобный процесс найма.",
    highlights: [
      "Понятная воронка откликов и статусов кандидатов",
      "Профиль компании для привлечения лучших специалистов",
      "Прямое общение с заинтересованными кандидатами",
    ],
  },
} as const

export function RegisterPage() {
  const { user, logout } = useAuth()
  const [params, setParams] = useSearchParams()
  const role = parseRole(params.get("role"))
  const copy = role ? copyByRole[role] : copyByRole.default

  const selectRole = (next: RegisterRole) => {
    setParams({ role: next })
  }

  const clearRole = () => {
    setParams({})
  }

  return (
    <AuthSplitLayout
      badge={copy.badge}
      heading={copy.heading}
      subtitle={copy.subtitle}
      highlights={[...copy.highlights]}
    >
      {user ? (
        <div className="space-y-5 py-4 text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70">
            <CheckCircle2 className="size-7" />
          </span>
          <div>
            <Badge variant="brand">{roleLabel(user.role)}</Badge>
            <h2 className="mt-3 text-2xl font-bold tracking-tight">Вы уже вошли</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Аккаунт <span className="text-foreground">{displayName(user)}</span> ({user.email}) уже активен. Выйдите, чтобы создать новый.
            </p>
          </div>
          <div className="flex flex-col gap-2.5 pt-2 sm:flex-row sm:justify-center">
            <Link
              to={cabinetPath(user.role)}
              className={cn(buttonVariants({ variant: "brand", size: "lg" }), "rounded-xl")}
            >
              Открыть: {cabinetLabel(user.role)}
              <ArrowRight className="size-4" />
            </Link>
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="rounded-xl border-sky-200 bg-white"
              onClick={logout}
            >
              Выйти
            </Button>
          </div>
        </div>
      ) : role ? (
        <RegisterForm key={role} role={role} onBack={clearRole} />
      ) : (
        <RoleSelector onSelect={selectRole} />
      )}
    </AuthSplitLayout>
  )
}
