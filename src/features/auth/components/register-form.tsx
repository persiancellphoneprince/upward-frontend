import { useState } from "react"
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2, UserPlus } from "lucide-react"
import { Link } from "react-router"

import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { AuthField, PasswordInput, validateEmail, validatePassword } from "@/features/auth/components/auth-fields"
import type { RegisterRole } from "@/features/auth/components/role-selector"
import { useAuth } from "@/features/auth/lib/auth-store"
import { cn } from "@/lib/utils"

interface RegisterFormProps {
  role: RegisterRole
  onBack: () => void
}

interface FormValues {
  fullName: string
  companyName: string
  specialty: string
  email: string
  password: string
  confirmPassword: string
  agree: boolean
}

type FormErrors = Partial<Record<keyof FormValues | "form", string>>

const initialValues: FormValues = {
  fullName: "",
  companyName: "",
  specialty: "",
  email: "",
  password: "",
  confirmPassword: "",
  agree: true,
}

export function RegisterForm({ role, onBack }: RegisterFormProps) {
  const isEmployer = role === "employer"
  const { register } = useAuth()
  const [values, setValues] = useState<FormValues>(initialValues)
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitting, setSubmitting] = useState(false)
  const [created, setCreated] = useState(false)

  const setField = <K extends keyof FormValues>(key: K, value: FormValues[K]) => {
    setValues((prev) => ({ ...prev, [key]: value }))
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const nextErrors: FormErrors = {}

    if (isEmployer && !values.companyName.trim()) {
      nextErrors.companyName = "Укажите название компании"
    }
    if (!values.fullName.trim()) {
      nextErrors.fullName = isEmployer ? "Укажите контактное лицо" : "Введите имя и фамилию"
    }

    const emailErr = validateEmail(values.email)
    if (emailErr) nextErrors.email = emailErr

    const passErr = validatePassword(values.password)
    if (passErr) nextErrors.password = passErr

    if (!values.confirmPassword) {
      nextErrors.confirmPassword = "Повторите пароль"
    } else if (values.confirmPassword !== values.password) {
      nextErrors.confirmPassword = "Пароли не совпадают"
    }

    if (!values.agree) {
      nextErrors.agree = "Необходимо согласие с условиями использования"
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setErrors({})
    setSubmitting(true)
    const result = await register({
      role,
      fullName: values.fullName,
      companyName: isEmployer ? values.companyName : undefined,
      specialty: values.specialty,
      email: values.email,
      password: values.password,
      agree: values.agree,
    })
    setSubmitting(false)

    if (!result.ok) {
      if (result.fields && Object.keys(result.fields).length > 0) {
        setErrors({ ...result.fields })
      } else if (result.field) {
        setErrors({ [result.field]: result.error })
      } else {
        setErrors({ form: result.error })
      }
      return
    }
    setCreated(true)
  }

  if (created) {
    return (
      <div className="space-y-5 py-4 text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70">
          <CheckCircle2 className="size-7" />
        </span>
        <div>
          <Badge variant="brand">
            {isEmployer ? "Работодатель · Демо-режим" : "Соискатель · Демо-режим"}
          </Badge>
          <h2 className="mt-3 text-2xl font-bold tracking-tight">Аккаунт создан</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {isEmployer
              ? `Профиль компании «${values.companyName.trim()}» (${values.email.trim()}) успешно создан.`
              : `Профиль «${values.fullName.trim()}» (${values.email.trim()}) успешно создан.`}
          </p>
        </div>

        <div className="flex flex-col gap-2.5 pt-2 sm:flex-row sm:justify-center">
          <Link
            to={isEmployer ? "/employer" : "/dashboard"}
            className={cn(buttonVariants({ variant: "brand", size: "lg" }), "rounded-xl")}
          >
            {isEmployer ? "Открыть кабинет компании" : "Открыть личный кабинет"}
            <ArrowRight className="size-4" />
          </Link>
          <Link
            to="/jobs"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "rounded-xl border-sky-200 bg-white"
            )}
          >
            Смотреть вакансии
          </Link>
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-md text-sm text-brand-strong outline-none hover:underline focus-visible:ring-3 focus-visible:ring-brand/30"
        >
          <ArrowLeft className="size-4" />
          Сменить роль
        </button>
        <Badge variant="brand">{isEmployer ? "Работодатель" : "Соискатель"}</Badge>
      </div>

      <div>
        <h2 className="text-2xl font-bold tracking-tight">
          {isEmployer ? "Регистрация компании" : "Регистрация соискателя"}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {isEmployer
            ? "Заполните данные компании, чтобы начать публикацию вакансий."
            : "Заполните профиль, чтобы откликаться на вакансии и сохранять резюме."}
        </p>
      </div>

      <div className="space-y-3.5">
        {isEmployer && (
          <AuthField id="reg-company" label="Название компании" error={errors.companyName}>
            <Input
              id="reg-company"
              autoComplete="organization"
              placeholder="Например, Skyline Tech"
              value={values.companyName}
              aria-invalid={Boolean(errors.companyName) || undefined}
              aria-describedby={errors.companyName ? "reg-company-error" : undefined}
              className="h-10 rounded-xl bg-white"
              onChange={(e) => setField("companyName", e.target.value)}
            />
          </AuthField>
        )}

        <AuthField
          id="reg-name"
          label={isEmployer ? "Контактное лицо" : "Имя и фамилия"}
          error={errors.fullName}
        >
          <Input
            id="reg-name"
            autoComplete="name"
            placeholder={isEmployer ? "Алина Смирнова" : "Иван Петров"}
            value={values.fullName}
            aria-invalid={Boolean(errors.fullName) || undefined}
            aria-describedby={errors.fullName ? "reg-name-error" : undefined}
            className="h-10 rounded-xl bg-white"
            onChange={(e) => setField("fullName", e.target.value)}
          />
        </AuthField>

        <AuthField
          id="reg-specialty"
          label={isEmployer ? "Сфера деятельности" : "Желаемая должность"}
          optional
        >
          <Input
            id="reg-specialty"
            placeholder={isEmployer ? "Разработка ПО, Финтех, Дизайн…" : "Frontend-разработчик, Дизайнер…"}
            value={values.specialty}
            className="h-10 rounded-xl bg-white"
            onChange={(e) => setField("specialty", e.target.value)}
          />
        </AuthField>

        <AuthField id="reg-email" label={isEmployer ? "Рабочий email" : "Email"} error={errors.email}>
          <Input
            id="reg-email"
            type="email"
            autoComplete="email"
            placeholder={isEmployer ? "hr@company.com" : "you@example.com"}
            value={values.email}
            aria-invalid={Boolean(errors.email) || undefined}
            aria-describedby={errors.email ? "reg-email-error" : undefined}
            className="h-10 rounded-xl bg-white"
            onChange={(e) => setField("email", e.target.value)}
          />
        </AuthField>

        <div className="grid gap-3.5 sm:grid-cols-2">
          <AuthField id="reg-password" label="Пароль" error={errors.password}>
            <PasswordInput
              id="reg-password"
              autoComplete="new-password"
              placeholder="Минимум 6 символов"
              value={values.password}
              hasError={Boolean(errors.password)}
              aria-describedby={errors.password ? "reg-password-error" : undefined}
              onChange={(e) => setField("password", e.target.value)}
            />
          </AuthField>

          <AuthField id="reg-confirm" label="Повторите пароль" error={errors.confirmPassword}>
            <PasswordInput
              id="reg-confirm"
              autoComplete="new-password"
              placeholder="Ещё раз"
              value={values.confirmPassword}
              hasError={Boolean(errors.confirmPassword)}
              aria-describedby={errors.confirmPassword ? "reg-confirm-error" : undefined}
              onChange={(e) => setField("confirmPassword", e.target.value)}
            />
          </AuthField>
        </div>

        <div className="space-y-1 pt-1">
          <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-muted-foreground">
            <input
              type="checkbox"
              checked={values.agree}
              onChange={(e) => setField("agree", e.target.checked)}
              className="mt-0.5 size-4 shrink-0 rounded border-sky-300 accent-sky-600"
            />
            <span>Я соглашаюсь с условиями использования платформы и политикой конфиденциальности.</span>
          </label>
          {errors.agree && (
            <p role="alert" className="text-xs text-destructive">
              {errors.agree}
            </p>
          )}
        </div>
      </div>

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
        className="h-11 w-full rounded-xl text-sm"
      >
        {submitting ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            Создаём аккаунт…
          </>
        ) : (
          <>
            <UserPlus className="size-4" />
            Зарегистрироваться
          </>
        )}
      </Button>

      <p className="border-t border-sky-100 pt-4 text-center text-sm text-muted-foreground">
        Уже есть аккаунт?{" "}
        <Link
          to="/login"
          className="rounded-md text-brand-strong outline-none hover:underline focus-visible:ring-3 focus-visible:ring-brand/30"
        >
          Войти
        </Link>
      </p>
    </form>
  )
}
