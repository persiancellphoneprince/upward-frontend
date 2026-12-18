import { useEffect, useRef, useState } from "react"
import { Outlet, useLocation } from "react-router"

import {
  animateElementWidth,
  cancelElementWidthAnimation,
  measureLayoutWidth,
} from "@/lib/animate-width"
import { cn } from "@/lib/utils"
import { Footer } from "./footer"
import { Navbar } from "./navbar"
import { SiteBackdrop } from "./site-backdrop"

export function SiteLayout() {
  const { pathname, hash } = useLocation()

  // Route-level skeleton loading state across all pages (initial load + page switches)
  const [loadingPath, setLoadingPath] = useState<string | null>(pathname)
  const isRouteLoading = loadingPath === pathname

  // Persistent live region for screen-reader loading announcements (VoiceOver repeat-safe)
  const lastAnnouncedRef = useRef("")
  const [statusText, setStatusText] = useState("")

  // Trigger skeleton when navigating to a new pathname
  const [prevPath, setPrevPath] = useState(pathname)
  if (prevPath !== pathname) {
    setPrevPath(pathname)
    setLoadingPath(pathname)
  }

  useEffect(() => {
    if (hash) {
      document.querySelector(hash)?.scrollIntoView()
    } else {
      window.scrollTo(0, 0)
    }
  }, [pathname, hash])

  useEffect(() => {
    if (!isRouteLoading) return

    const announceTimer = window.setTimeout(() => {
      let msg = "Загрузка страницы…"
      if (msg === lastAnnouncedRef.current) msg += "\u00A0"
      lastAnnouncedRef.current = msg
      setStatusText(msg)
    }, 80)

    const doneTimer = window.setTimeout(() => {
      setLoadingPath((curr) => (curr === pathname ? null : curr))
      setStatusText("")
    }, 260)

    return () => {
      window.clearTimeout(announceTimer)
      window.clearTimeout(doneTimer)
    }
  }, [isRouteLoading, pathname])

  // Tactile press feedback (scale 1 -> 0.96 -> 1) even on quick clicks/taps
  useEffect(() => {
    const timers = new WeakMap<HTMLElement, number>()

    const onPointerDown = (e: PointerEvent) => {
      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>(
        'button:not(:disabled):not([role="tab"]):not([data-no-press]), [data-slot="button"]:not(:disabled):not([data-no-press]), a[data-pressable="true"], a[class*="group/button"]'
      )
      if (!target) return
      const prevTimer = timers.get(target)
      if (prevTimer) window.clearTimeout(prevTimer)

      target.dataset.pressing = "true"
      const timerId = window.setTimeout(() => {
        delete target.dataset.pressing
        timers.delete(target)
      }, 170)
      timers.set(target, timerId)
    }

    window.addEventListener("pointerdown", onPointerDown, { passive: true })
    return () => window.removeEventListener("pointerdown", onPointerDown)
  }, [])

  // Smooth width transition for native <button> elements (non-Button component) whose size changes on click
  useEffect(() => {
    const onClickCapture = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>(
        'button:not([data-slot="button"]):not(:disabled):not([role="tab"])'
      )
      if (!target || target.closest('[aria-busy="true"]')) return

      const fromWidth = target.dataset.resizing
        ? cancelElementWidthAnimation(target)
        : measureLayoutWidth(target)

      let settled = false
      const runAnimate = () => {
        if (settled) return
        settled = true
        observer.disconnect()
        window.clearTimeout(fallbackTimer)
        const toWidth = measureLayoutWidth(target)
        animateElementWidth(target, fromWidth, toWidth)
      }

      const observer = new MutationObserver(runAnimate)
      observer.observe(target, {
        childList: true,
        subtree: true,
        characterData: true,
      })
      const fallbackTimer = window.setTimeout(() => {
        if (!settled) {
          settled = true
          observer.disconnect()
        }
      }, 140)
    }

    window.addEventListener("click", onClickCapture, true)
    return () => window.removeEventListener("click", onClickCapture, true)
  }, [])

  return (
    <div className="relative isolate flex min-h-svh flex-col overflow-x-clip">
      <SiteBackdrop />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-background focus:px-3 focus:py-2"
      >
        К содержимому
      </a>
      <p role="status" className="sr-only">
        {statusText}
      </p>
      <Navbar />
      <main
        id="main"
        aria-busy={isRouteLoading ? "true" : undefined}
        aria-hidden={isRouteLoading ? "true" : undefined}
        inert={isRouteLoading || undefined}
        className={cn("flex-1", isRouteLoading ? "skeleton" : "state-morph")}
      >
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
