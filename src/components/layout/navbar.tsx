import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import { LayoutDashboard, LogIn, LogOut, Menu, Search, UserPlus, X } from "lucide-react"
import { Link, NavLink, useLocation, useNavigate } from "react-router"

import { Logo } from "@/components/shared/logo"
import { buttonVariants } from "@/components/ui/button"
import { UserMenu } from "@/features/auth/components/user-menu"
import { cabinetLabel, cabinetPath, displayName, useAuth } from "@/features/auth/lib/auth-store"
import { cn } from "@/lib/utils"

const links = [
  { to: "/jobs", label: "Найти работу" },
  { to: "/companies", label: "Компании" },
  { to: "/career-test", label: "Профориентация" },
  { to: "/articles", label: "Статьи" },
  { to: "/employers", label: "Работодателям" },
  { to: "/about", label: "О платформе" },
]

interface PillMetrics {
  left: number
  width: number
  height: number
  visible: boolean
}

const hiddenPill: PillMetrics = { left: 0, width: 0, height: 0, visible: false }

function applyPillStyle(el: HTMLSpanElement | null, metrics: PillMetrics, animate: boolean) {
  if (!el) return
  el.style.transition = animate
    ? "translate 320ms cubic-bezier(0.22, 1, 0.36, 1), width 320ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease"
    : "opacity 180ms ease"
  el.style.translate = `${metrics.left}px -50%`
  el.style.width = `${metrics.width}px`
  el.style.height = `${metrics.height}px`
  el.style.opacity = metrics.visible ? "1" : "0"
}

function isRouteActive(pathname: string, to: string): boolean {
  return pathname === to || pathname.startsWith(`${to}/`)
}

export function Navbar() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  // Mobile menu is tied to the path it was opened on, closing automatically on navigation
  const [openAt, setOpenAt] = useState<string | null>(null)
  const open = openAt === pathname
  const setOpen = (fn: (v: boolean) => boolean) => setOpenAt(fn(open) ? pathname : null)

  const listRef = useRef<HTMLUListElement | null>(null)
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({})
  const activePillRef = useRef<HTMLSpanElement | null>(null)
  const hoverPillRef = useRef<HTMLSpanElement | null>(null)
  const wasActiveVisibleRef = useRef(false)
  const wasHoverVisibleRef = useRef(false)

  const measureElement = useCallback((el: HTMLElement | null): PillMetrics => {
    const list = listRef.current
    if (!el || !list) return hiddenPill
    const listRect = list.getBoundingClientRect()
    const rect = el.getBoundingClientRect()
    if (rect.width === 0) return hiddenPill
    return {
      left: rect.left - listRect.left,
      width: rect.width,
      height: rect.height,
      visible: true,
    }
  }, [])

  const syncActivePill = useCallback(() => {
    const matched = links.find((l) => isRouteActive(pathname, l.to))
    if (!matched) {
      if (activePillRef.current) {
        activePillRef.current.style.opacity = "0"
      }
      wasActiveVisibleRef.current = false
      return
    }
    const el = linkRefs.current[matched.to] ?? null
    const next = measureElement(el)
    applyPillStyle(activePillRef.current, next, wasActiveVisibleRef.current && next.visible)
    wasActiveVisibleRef.current = next.visible
  }, [pathname, measureElement])

  useLayoutEffect(() => {
    syncActivePill()
  }, [syncActivePill])

  useEffect(() => {
    const onResize = () => syncActivePill()
    window.addEventListener("resize", onResize)
    return () => window.removeEventListener("resize", onResize)
  }, [syncActivePill])

  const handleItemEnter = (to: string) => {
    const el = linkRefs.current[to] ?? null
    const next = measureElement(el)
    if (hoverPillRef.current) {
      hoverPillRef.current.style.transition = wasHoverVisibleRef.current
        ? "translate 240ms cubic-bezier(0.22, 1, 0.36, 1), width 240ms cubic-bezier(0.22, 1, 0.36, 1), opacity 150ms ease"
        : "opacity 150ms ease"
      hoverPillRef.current.style.translate = `${next.left}px -50%`
      hoverPillRef.current.style.width = `${next.width}px`
      hoverPillRef.current.style.height = `${next.height}px`
      hoverPillRef.current.style.opacity = next.visible ? "1" : "0"
    }
    wasHoverVisibleRef.current = next.visible
  }

  const handleListLeave = () => {
    if (hoverPillRef.current) {
      hoverPillRef.current.style.opacity = "0"
    }
    wasHoverVisibleRef.current = false
  }

  const desktopLinkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      "adaptive-pad-sm relative z-10 inline-flex items-center rounded-full text-sm font-semibold outline-none transition-colors duration-200 focus-visible:ring-3 focus-visible:ring-brand/30",
      isActive ? "text-brand-strong" : "text-foreground/85 hover:text-brand-strong"
    )

  // Concentric mobile radius: outer 28px - drawer p-3 (12px) = 16px
  const mobileLinkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      "adaptive-pad-sm flex w-full items-center rounded-[16px] text-sm font-semibold outline-none transition-colors duration-200 focus-visible:ring-3 focus-visible:ring-brand/30",
      isActive
        ? "bg-sky-100 text-brand-strong shadow-inner shadow-sky-200/60"
        : "text-foreground/85 hover:bg-sky-50/70 hover:text-brand-strong"
    )

  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-6">
      <div className="mx-auto max-w-6xl rounded-[28px] border border-slate-200/80 bg-white shadow-[0_10px_32px_-12px_rgba(15,23,42,0.12),0_2px_6px_-2px_rgba(15,23,42,0.05)] [corner-shape:squircle]">
        <nav
          aria-label="Основная навигация"
          className="flex h-14 items-center justify-between px-3.5 sm:px-4"
        >
          <Logo />

          <ul
            ref={listRef}
            onPointerLeave={handleListLeave}
            className="relative hidden items-center gap-0.5 lg:flex"
          >
            {/* Sliding hover indicator */}
            <span
              ref={hoverPillRef}
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-0 rounded-full bg-slate-100/90 opacity-0"
            />

            {/* Sliding active route indicator */}
            <span
              ref={activePillRef}
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-0 rounded-full bg-sky-100 opacity-0 shadow-inner shadow-sky-200/60"
            />

            {links.map((l) => (
              <li key={l.to}>
                <NavLink
                  to={l.to}
                  ref={(el) => {
                    linkRefs.current[l.to] = el
                  }}
                  onPointerEnter={() => handleItemEnter(l.to)}
                  className={desktopLinkClass}
                >
                  {l.to === "/jobs" && <Search className="size-3.5" aria-hidden />}
                  {l.label}
                </NavLink>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            {user ? (
              <UserMenu />
            ) : (
              <>
                <Link
                  to="/login"
                  data-pressable="true"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "default" }),
                    "hidden rounded-full border-slate-200 bg-white font-semibold hover:border-slate-300 hover:bg-white hover:text-brand-strong lg:inline-flex"
                  )}
                >
                  <LogIn className="size-4" />
                  Войти
                </Link>
                <Link
                  to="/register"
                  data-pressable="true"
                  className={cn(
                    buttonVariants({ variant: "brand", size: "default" }),
                    "hidden rounded-full font-semibold lg:inline-flex"
                  )}
                >
                  <UserPlus className="size-4" />
                  Регистрация
                </Link>
              </>
            )}
            <button
              type="button"
              aria-label={open ? "Закрыть меню" : "Открыть меню"}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((v) => !v)}
              className="grid size-10 place-items-center rounded-[14px] transition-colors outline-none hover:bg-sky-50 focus-visible:ring-3 focus-visible:ring-brand/30 lg:hidden"
            >
              <span key={open ? "close" : "menu"} className="inline-morph grid place-items-center">
                {open ? <X className="size-5" /> : <Menu className="size-5" />}
              </span>
            </button>
          </div>
        </nav>

        {open && (
          <div
            id="mobile-menu"
            className="animate-in border-t border-sky-100 p-3 duration-200 fade-in slide-in-from-top-2 lg:hidden"
          >
            <ul className="flex flex-col gap-1">
              {links.map((l) => (
                <li key={l.to}>
                  <NavLink to={l.to} className={mobileLinkClass}>
                    {l.to === "/jobs" && <Search className="size-3.5" aria-hidden />}
                    {l.label}
                  </NavLink>
                </li>
              ))}
            </ul>
            {user ? (
              <div className="mt-3 space-y-2">
                <p className="px-1 text-xs text-muted-foreground">
                  {displayName(user)} · {user.email}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to={cabinetPath(user.role)}
                    data-pressable="true"
                    className={cn(
                      buttonVariants({ variant: "brand", size: "lg" }),
                      "rounded-[16px] font-semibold"
                    )}
                  >
                    <LayoutDashboard className="size-4" />
                    {cabinetLabel(user.role)}
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      logout()
                      navigate("/")
                    }}
                    className={cn(
                      buttonVariants({ variant: "outline", size: "lg" }),
                      "rounded-[16px] border-slate-200 font-semibold"
                    )}
                  >
                    <LogOut className="size-4" />
                    Выйти
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  data-pressable="true"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "rounded-[16px] border-slate-200 font-semibold"
                  )}
                >
                  Войти
                </Link>
                <Link
                  to="/register"
                  data-pressable="true"
                  className={cn(
                    buttonVariants({ variant: "brand", size: "lg" }),
                    "rounded-[16px] font-semibold"
                  )}
                >
                  Регистрация
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  )
}
