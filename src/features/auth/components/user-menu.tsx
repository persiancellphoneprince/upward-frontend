import { useEffect, useRef, useState } from "react"
import { ChevronDown, LayoutDashboard, LogOut } from "lucide-react"
import { Link, useNavigate } from "react-router"

import {
  cabinetLabel,
  cabinetPath,
  displayName,
  getInitials,
  roleLabel,
  useAuth,
} from "@/features/auth/lib/auth-store"
import { cn } from "@/lib/utils"

export function UserMenu() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false)
    }
    window.addEventListener("pointerdown", onPointerDown)
    window.addEventListener("keydown", onKeyDown)
    return () => {
      window.removeEventListener("pointerdown", onPointerDown)
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [open])

  if (!user) return null

  const name = displayName(user)

  return (
    <div ref={rootRef} className="relative hidden lg:block">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pr-3 pl-1 text-sm font-semibold transition-colors outline-none hover:border-slate-300 hover:bg-white focus-visible:ring-3 focus-visible:ring-brand/30"
      >
        <span className="grid size-7 place-items-center rounded-full bg-brand text-[11px] text-white">
          {getInitials(user)}
        </span>
        <span className="max-w-32 truncate">{name}</span>
        <ChevronDown className={cn("size-3.5 text-muted-foreground transition-transform", open && "rotate-180")} />
      </button>

      {open && (
        <div
          role="menu"
          className="animate-in absolute right-0 z-50 mt-2 w-64 rounded-[20px] border border-slate-200 bg-white p-1.5 shadow-xl shadow-slate-900/10 duration-150 fade-in zoom-in-95"
        >
          <div className="px-3 py-2">
            <p className="truncate text-sm text-foreground">{name}</p>
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
            <p className="mt-1 text-[11px] text-brand-strong">
              {roleLabel(user.role)}
            </p>
          </div>
          <div className="my-1 h-px bg-slate-100" />
          <Link
            to={cabinetPath(user.role)}
            role="menuitem"
            onClick={() => setOpen(false)}
            className="adaptive-pad-sm flex items-center rounded-[14px] text-sm transition-colors hover:bg-sky-50 hover:text-brand-strong"
          >
            <LayoutDashboard className="size-4" />
            {cabinetLabel(user.role)}
          </Link>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false)
              logout()
              navigate("/")
            }}
            className="adaptive-pad-sm flex w-full items-center rounded-[14px] text-left text-sm text-muted-foreground transition-colors hover:bg-rose-50 hover:text-destructive"
          >
            <LogOut className="size-4" />
            Выйти
          </button>
        </div>
      )}
    </div>
  )
}
