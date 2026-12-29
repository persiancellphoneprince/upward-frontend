import { useState } from "react"
import { ArrowRight, CheckCircle2, Loader2, LogIn } from "lucide-react"
import { Link, useNavigate, useSearchParams } from "react-router"

import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { AuthField, PasswordInput, validateEmail, validatePassword } from "@/features/auth/components/auth-fields"
import { AuthSplitLayout } from "@/features/auth/components/auth-split-layout"
import {
  cabinetLabel,
  cabinetPath,
  displayName,
  roleLabel,
  useAuth,
} from "@/features/auth/lib/auth-store"
import { cn } from "@/lib/utils"

interface LoginErrors {
  email?: string
  password?: string
  form?: string
}

export function LoginPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const { user, login, logout } = useAuth()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [remember, setRemember] = useState(true)
  const [errors, setErrors] = useState<LoginErrors>({})
  const [submitting, setSubmitting] = useState(false)
  const [resetHint, setResetHint] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const nextErrors: LoginErrors = {
      email: validateEmail(email),
      password: validatePassword(password),
    }

    if (nextErrors.email || nextErrors.password) {
      setErrors(nextErrors)
      return
    }

    setErrors({})
    setSubmitting(true)
    const result = await login(email, password, remember)
    setSubmitting(false)

    if (!result.ok) {
      if (result.fields) {
        setErrors({
          email: result.fields.email,
          password: result.fields.password,
          form: !result.fields.email && !result.fields.password ? result.error : undefined,
        })
      } else if (result.field === "email" || result.field === "password") {
        setErrors({ [result.field]: result.error })
      } else {
        setErrors({ form: result.error })
      }
      return
    }

    // only follow same-site paths from ?next=
    const next = params.get("next")
    const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : null
    navigate(safeNext ?? cabinetPath(result.user.role), { replace: true })
  }

  return (
    <AuthSplitLayout
      badge="Единый вход в платформу"
      heading="С возвращением в Upward."
      subtitle="Войдите в свой аккаунт, чтобы продолжить поиск вакансий, отслеживать отклики или управлять подбором кандидатов."
      highlights={[
        "Доступ к резюме, откликам и избранным вакансиям",
        "Прозрачные статусы рассмотрения в одном месте",
        "Единый вход для соискателей и работодателей",
      ]}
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
              Аккаунт <span className="text-foreground">{displayName(user)}</span> ({user.email}) активен на этом устройстве.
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
              onClick={() => {
                void logout()
                setPassword("")
              }}
            >
              Выйти
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Вход в аккаунт</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Введите email и пароль, указанные при регистрации.
            </p>
          </div>

          <div className="space-y-4">
            <AuthField id="login-email" label="Email" error={errors.email}>
              <Input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                aria-invalid={Boolean(errors.email) || undefined}
                aria-describedby={errors.email ? "login-email-error" : undefined}
                className="h-10 rounded-xl bg-white"
                onChange={(e) => {
                  setEmail(e.target.value)
                  if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }))
                }}
              />
            </AuthField>

            <AuthField id="login-password" label="Пароль" error={errors.password}>
              <PasswordInput
                id="login-password"
                autoComplete="current-password"
                placeholder="Введите пароль"
                value={password}
                hasError={Boolean(errors.password)}
                aria-describedby={errors.password ? "login-password-error" : undefined}
                onChange={(e) => {
                  setPassword(e.target.value)
                  if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }))
                }}
              />
            </AuthField>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <label className="inline-flex cursor-pointer items-center gap-2 text-muted-foreground">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="size-4 rounded border-sky-300 accent-sky-600"
              />
              Запомнить меня
            </label>
            <button
              type="button"
              onClick={() => setResetHint((v) => !v)}
              className="rounded-md text-brand-strong outline-none hover:underline focus-visible:ring-3 focus-visible:ring-brand/30"
            >
              Забыли пароль?
            </button>
          </div>

          {resetHint && (
            <p className="rounded-xl border border-sky-200/80 bg-sky-50 px-3.5 py-2.5 text-xs leading-relaxed text-brand-strong">
              Восстановление пароля появится после подключения backend.
            </p>
          )}

          {errors.form && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700"
            >
              {errors.form}
            </div>
          )}

          <Button
            type="submit"
            variant="brand"
            size="lg"
            disabled={submitting}
            className="w-full rounded-xl text-sm"
          >
            {submitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Выполняем вход…
              </>
            ) : (
              <>
                <LogIn className="size-4" />
                Войти
              </>
            )}
          </Button>

          <div className="rounded-xl border border-dashed border-sky-200 bg-sky-50 px-3.5 py-3 text-xs leading-relaxed text-muted-foreground">
            <p className="text-foreground">Демо-аккаунты (пароль: demo123)</p>
            <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1">
              <button
                type="button"
                className="text-brand-strong hover:underline"
                onClick={() => {
                  setEmail("seeker@upward.demo")
                  setPassword("demo123")
                  setErrors({})
                }}
              >
                Соискатель
              </button>
              <button
                type="button"
                className="text-brand-strong hover:underline"
                onClick={() => {
                  setEmail("employer@upward.demo")
                  setPassword("demo123")
                  setErrors({})
                }}
              >
                Работодатель
              </button>
              <button
                type="button"
                className="text-brand-strong hover:underline"
                onClick={() => {
                  setEmail("admin@upward.demo")
                  setPassword("demo123")
                  setErrors({})
                }}
              >
                Администратор
              </button>
            </div>
          </div>

          <p className="border-t border-sky-100 pt-4 text-center text-sm text-muted-foreground">
            Ещё нет аккаунта?{" "}
            <Link
              to="/register"
              className="rounded-md text-brand-strong outline-none hover:underline focus-visible:ring-3 focus-visible:ring-brand/30"
            >
              Зарегистрироваться
            </Link>
          </p>
        </form>
      )}
    </AuthSplitLayout>
  )
}
