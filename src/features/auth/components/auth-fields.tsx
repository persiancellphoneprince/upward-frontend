import { useState, type ReactNode } from "react"
import { Eye, EyeOff } from "lucide-react"

import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

interface AuthFieldProps {
  id: string
  label: string
  optional?: boolean
  error?: string
  children: ReactNode
}

export function AuthField({ id, label, optional, error, children }: AuthFieldProps) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm text-foreground">
        {label}
        {optional && <span className="ml-1 text-xs text-muted-foreground">(необязательно)</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}

interface PasswordInputProps extends Omit<React.ComponentProps<"input">, "type"> {
  hasError?: boolean
}

export function PasswordInput({ className, hasError, ...props }: PasswordInputProps) {
  const [visible, setVisible] = useState(false)

  return (
    <div className="relative">
      <Input
        type={visible ? "text" : "password"}
        aria-invalid={hasError || undefined}
        className={cn("h-10 rounded-xl bg-white pr-10", className)}
        {...props}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "Скрыть пароль" : "Показать пароль"}
        className="absolute top-1/2 right-2 grid size-7 -translate-y-1/2 place-items-center rounded-lg text-muted-foreground transition-colors outline-none hover:bg-sky-50 hover:text-foreground focus-visible:ring-3 focus-visible:ring-brand/30"
      >
        {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  )
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateEmail(value: string): string | undefined {
  const trimmed = value.trim()
  if (!trimmed) return "Введите email"
  if (!EMAIL_RE.test(trimmed)) return "Введите корректный email"
  return undefined
}

export function validatePassword(value: string): string | undefined {
  if (!value) return "Введите пароль"
  if (value.length < 6) return "Пароль должен содержать минимум 6 символов"
  return undefined
}
