import { useSyncExternalStore } from "react"

export type AuthRole = "seeker" | "employer" | "admin"

export interface AuthUser {
  id: string
  role: AuthRole
  fullName: string
  firstName?: string
  companyName?: string
  specialty?: string
  email: string
  /** Demo only: stored in plain text in localStorage because there is no backend yet. */
  password: string
}

export interface RegisterInput {
  role: AuthRole
  fullName: string
  firstName?: string
  companyName?: string
  specialty?: string
  email: string
  password: string
}

type AuthResult = { ok: true; user: AuthUser } | { ok: false; error: string; field?: "email" | "password" }

interface AuthSnapshot {
  users: AuthUser[]
  currentId: string | null
}

const USERS_KEY = "upward.users"
const SESSION_KEY = "upward.session"

const seedUsers: AuthUser[] = [
  {
    id: "demo-seeker",
    role: "seeker",
    fullName: "Иван Петров",
    specialty: "Frontend-разработчик",
    email: "seeker@upward.demo",
    password: "demo123",
  },
  {
    id: "demo-employer",
    role: "employer",
    fullName: "Алина Смирнова",
    companyName: "Skyline Tech",
    specialty: "Разработка ПО",
    email: "employer@upward.demo",
    password: "demo123",
  },
  {
    id: "demo-admin",
    role: "admin",
    fullName: "Модератор Upward",
    email: "admin@upward.demo",
    password: "demo123",
  },
]

const normalizeEmail = (email: string) => email.trim().toLowerCase()

function load(): AuthSnapshot {
  try {
    const rawUsers = window.localStorage.getItem(USERS_KEY)
    const parsed = rawUsers ? (JSON.parse(rawUsers) as AuthUser[]) : null
    const baseUsers = Array.isArray(parsed) && parsed.length > 0 ? parsed : seedUsers
    // Ensure new seed accounts (e.g. demo-admin) exist even if localStorage was initialized earlier
    const missingSeeds = seedUsers.filter((seed) => !baseUsers.some((u) => u.email === seed.email))
    const users = missingSeeds.length > 0 ? [...baseUsers, ...missingSeeds] : baseUsers
    const sessionId =
      window.localStorage.getItem(SESSION_KEY) ?? window.sessionStorage.getItem(SESSION_KEY)
    const currentId = users.some((u) => u.id === sessionId) ? sessionId : null
    return { users, currentId }
  } catch {
    return { users: seedUsers, currentId: null }
  }
}

let snapshot: AuthSnapshot = load()
const listeners = new Set<() => void>()

function commit(next: AuthSnapshot, remember = true) {
  snapshot = next
  try {
    window.localStorage.setItem(USERS_KEY, JSON.stringify(next.users))
    if (next.currentId) {
      if (remember) {
        window.localStorage.setItem(SESSION_KEY, next.currentId)
        window.sessionStorage.removeItem(SESSION_KEY)
      } else {
        window.sessionStorage.setItem(SESSION_KEY, next.currentId)
        window.localStorage.removeItem(SESSION_KEY)
      }
    } else {
      window.localStorage.removeItem(SESSION_KEY)
      window.sessionStorage.removeItem(SESSION_KEY)
    }
  } catch {
    // storage may be unavailable (private mode) — state still works for this tab
  }
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)

  // keep several tabs in sync
  const onStorage = (e: StorageEvent) => {
    if (e.key === USERS_KEY || e.key === SESSION_KEY) {
      snapshot = load()
      listener()
    }
  }
  window.addEventListener("storage", onStorage)

  return () => {
    listeners.delete(listener)
    window.removeEventListener("storage", onStorage)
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

const SURNAME_SUFFIX_RE = /(ов|ев|ёв|ин|ын|ова|ева|ёва|ина|ына|ский|цкий|ская|цкая|енко|улы|қызы|кызы)$/i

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

function register(input: RegisterInput): AuthResult {
  const email = normalizeEmail(input.email)
  if (snapshot.users.some((u) => u.email === email)) {
    return { ok: false, field: "email", error: "Аккаунт с таким email уже существует" }
  }

  const user: AuthUser = {
    id: `u-${Date.now().toString(36)}`,
    role: input.role,
    fullName: input.fullName.trim(),
    firstName: input.firstName?.trim() || undefined,
    companyName: input.companyName?.trim() || undefined,
    specialty: input.specialty?.trim() || undefined,
    email,
    password: input.password,
  }

  commit({ users: [...snapshot.users, user], currentId: user.id })
  return { ok: true, user }
}

function login(emailRaw: string, password: string, remember = true): AuthResult {
  const email = normalizeEmail(emailRaw)
  const user = snapshot.users.find((u) => u.email === email)

  if (!user) {
    return { ok: false, field: "email", error: "Аккаунт с таким email не найден" }
  }
  if (user.password !== password) {
    return { ok: false, field: "password", error: "Неверный пароль" }
  }

  commit({ ...snapshot, currentId: user.id }, remember)
  return { ok: true, user }
}

function logout() {
  commit({ ...snapshot, currentId: null })
}

export function useAuth() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
  const user = state.users.find((u) => u.id === state.currentId) ?? null
  return { user, register, login, logout }
}
