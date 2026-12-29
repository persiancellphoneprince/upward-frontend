import type { ReactNode } from "react"
import { Navigate, useLocation } from "react-router"

import { cabinetPath, useAuth, type AuthRole } from "@/features/auth/lib/auth-store"

/** Opens a cabinet only for a signed-in user with the matching role. */
export function RequireAuth({ role, children }: { role: AuthRole; children: ReactNode }) {
  const { user, authReady } = useAuth()
  const { pathname } = useLocation()

  if (!authReady) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
        <div className="surface p-8 text-center text-sm text-muted-foreground">
          Проверяем сессию…
        </div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to={`/login?next=${encodeURIComponent(pathname)}`} replace />
  }
  if (user.role !== role) {
    return <Navigate to={cabinetPath(user.role)} replace />
  }
  return <>{children}</>
}
