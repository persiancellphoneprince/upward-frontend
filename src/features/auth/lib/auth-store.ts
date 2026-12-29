import { useSyncExternalStore } from "react"

import { ApiError, apiRequest, getErrorMessage } from "@/lib/api-client"

export type AuthRole = "seeker" | "employer" | "admin"

export interface AuthUser {
  id: string
  role: AuthRole
  fullName: string
  firstName?: string
  companyName?: string
  specialty?: string
  email: string
}

export interface RegisterInput {
  role: AuthRole
  fullName: string
  firstName?: string
  companyName?: string
  specialty?: string
  email: string
  password: string
  agree?: boolean
}

export type AuthResult =
  | { ok: true; user: AuthUser }
  | {
      ok: false
      error: string
      field?: "email" | "password" | "companyName" | "fullName" | "agree"
      fields?: Record<string, string>
    }

interface AuthSnapshot {
  user: AuthUser | null
  ready: boolean
  error: string | null
}

let snapshot: AuthSnapshot = {
  user: null,
  ready: false,
  error: null,
}

const listeners = new Set<() => void>()
const authChangeListeners = new Set<(user: AuthUser | null) => void>()

function commit(next: AuthSnapshot, notifyAuthChange = false) {
  const prevUserId = snapshot.user?.id ?? null
  const prevRole = snapshot.user?.role ?? null
  snapshot = next
  listeners.forEach((l) => l())

  const nextUserId = next.user?.id ?? null
  const nextRole = next.user?.role ?? null
  if (notifyAuthChange || prevUserId !== nextUserId || prevRole !== nextRole) {
    authChangeListeners.forEach((cb) => cb(next.user))
  }
}

export function onAuthChange(cb: (user: AuthUser | null) => void): () => void {
  authChangeListeners.add(cb)
  return () => {
    authChangeListeners.delete(cb)
  }
}

export function getCurrentAuthUser(): AuthUser | null {
  return snapshot.user
}

let initPromise: Promise<AuthUser | null> | null = null

export async function refreshAuth(): Promise<AuthUser | null> {
  try {
    const data = await apiRequest<{ user: AuthUser }>("/api/auth/me", {
      method: "GET",
    })
    commit({ user: data.user ?? null, ready: true, error: null }, true)
    return data.user ?? null
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) {
      commit({ user: null, ready: true, error: null }, true)
      return null
    }
    commit(
      {
        user: null,
        ready: true,
        error: getErrorMessage(err, "Не удалось проверить сессию."),
      },
      true
    )
    return null
  }
}

function ensureInitialized() {
  if (!initPromise) {
    initPromise = refreshAuth()
  }
}

function subscribe(listener: () => void) {
  ensureInitialized()
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

const getSnapshot = () => snapshot

export function cabinetPath(role: AuthRole): string {
  if (role === "admin") return "/admin"
  return role === "employer" ? "/employer" : "/dashboard"
}

export function roleLabel(role: AuthRole): string {
  if (role === "admin") return "Администратор"
  return role === "employer" ? "Работодатель" : "Соискатель"
}

export function cabinetLabel(role: AuthRole): string {
  if (role === "admin") return "Админ-панель"
  return role === "employer" ? "Кабинет компании" : "Личный кабинет"
}

export function displayName(user: Pick<AuthUser, "fullName" | "companyName" | "role">): string {
  return user.role === "employer" && user.companyName ? user.companyName : user.fullName
}

const SURNAME_SUFFIX_RE =
  /(ов|ев|ёв|ин|ын|ова|ева|ёва|ина|ына|ский|цкий|ская|цкая|енко|улы|қызы|кызы)$/i

export function getFirstName(user: Pick<AuthUser, "fullName" | "firstName"> | null): string {
  if (!user) return "друг"
  if (user.firstName?.trim()) return user.firstName.trim()
  const parts = user.fullName.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "друг"
  if (parts.length >= 2 && SURNAME_SUFFIX_RE.test(parts[0]) && !SURNAME_SUFFIX_RE.test(parts[1])) {
    return parts[1]
  }
  return parts[0]
}

export function getInitials(user: Pick<AuthUser, "fullName" | "companyName" | "role">): string {
  const source = user.role === "employer" && user.companyName ? user.companyName : user.fullName
  const parts = source.trim().split(/\s+/).filter(Boolean)
  const letters = parts.length > 1 ? parts[0][0] + parts[1][0] : (parts[0] ?? "U").slice(0, 2)
  return letters.toUpperCase()
}

async function register(input: RegisterInput): Promise<AuthResult> {
  try {
    const payload = {
      role: input.role,
      fullName: input.fullName.trim(),
      ...(input.role === "employer" && input.companyName?.trim()
        ? { companyName: input.companyName.trim() }
        : {}),
      ...(input.specialty?.trim() ? { specialty: input.specialty.trim() } : {}),
      email: input.email.trim().toLowerCase(),
      password: input.password,
      agree: input.agree ?? true,
    }
    const data = await apiRequest<{ user: AuthUser }>("/api/auth/register", {
      method: "POST",
      body: payload,
    })
    const user = data?.user ?? (await refreshAuth())
    if (!user) {
      return { ok: false, error: "Не удалось получить данные пользователя после регистрации." }
    }
    commit({ user, ready: true, error: null }, true)
    return { ok: true, user }
  } catch (err) {
    if (err instanceof ApiError) {
      const field =
        err.status === 409
          ? "email"
          : (Object.keys(err.fields ?? {})[0] as
              | "email"
              | "password"
              | "companyName"
              | "fullName"
              | "agree"
              | undefined)
      return {
        ok: false,
        error: err.message,
        field,
        fields: err.fields,
      }
    }
    return { ok: false, error: getErrorMessage(err, "Не удалось зарегистрироваться.") }
  }
}

async function login(emailRaw: string, password: string, remember = true): Promise<AuthResult> {
  try {
    const data = await apiRequest<{ user: AuthUser }>("/api/auth/login", {
      method: "POST",
      body: {
        email: emailRaw.trim().toLowerCase(),
        password,
        remember,
      },
    })
    const user = data?.user ?? (await refreshAuth())
    if (!user) {
      return { ok: false, error: "Не удалось восстановить сессию после входа." }
    }
    commit({ user, ready: true, error: null }, true)
    return { ok: true, user }
  } catch (err) {
    if (err instanceof ApiError) {
      const field =
        err.status === 401
          ? "password"
          : (Object.keys(err.fields ?? {})[0] as "email" | "password" | undefined)
      return {
        ok: false,
        error: err.message,
        field,
        fields: err.fields,
      }
    }
    return { ok: false, error: getErrorMessage(err, "Не удалось выполнить вход.") }
  }
}

async function logout(): Promise<void> {
  try {
    await apiRequest<void>("/api/auth/logout", {
      method: "POST",
      body: {},
    })
  } catch {
    // Even if cookie already expired (401), clear local state
  } finally {
    commit({ user: null, ready: true, error: null }, true)
  }
}

export function useAuth() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
  return {
    user: state.user,
    authReady: state.ready,
    authError: state.error,
    register,
    login,
    logout,
    refreshAuth,
  }
}
