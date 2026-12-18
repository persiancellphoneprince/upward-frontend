import type { ReactNode } from "react"
import { CheckCircle2 } from "lucide-react"

import logo from "@/assets/upward-logo.png"

interface AuthSplitLayoutProps {
  badge: string
  heading: string
  subtitle: string
  highlights: string[]
  children: ReactNode
}

export function AuthSplitLayout({
  badge,
  heading,
  subtitle,
  highlights,
  children,
}: AuthSplitLayoutProps) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:py-16">
      <div className="grid items-stretch gap-6 lg:grid-cols-[1.02fr_0.98fr] lg:gap-8">
        {/* Left column: brand, slogan & restrained abstract growth graphic */}
        <section className="relative isolate flex flex-col justify-between overflow-hidden rounded-3xl border border-sky-200/70 bg-linear-to-br from-sky-50/90 via-white/80 to-sky-100/60 p-6 shadow-[0_12px_40px_-16px_rgba(2,132,199,0.22)] sm:p-8 lg:p-10">
          {/* Subtle decorative blobs & upward curve */}
          <div
            aria-hidden
            className="pointer-events-none absolute -top-20 -right-20 -z-10 size-72 rounded-full bg-sky-200/45 blur-3xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-24 -left-16 -z-10 size-64 rounded-full bg-sky-100/70 blur-3xl"
          />
          <svg
            aria-hidden
            viewBox="0 0 420 180"
            fill="none"
            className="pointer-events-none absolute right-0 bottom-0 -z-10 hidden w-4/5 max-w-md opacity-70 lg:block"
          >
            <defs>
              <linearGradient id="auth-curve" x1="0" y1="180" x2="420" y2="20" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.08" />
                <stop offset="100%" stopColor="#0284c7" stopOpacity="0.45" />
              </linearGradient>
              <linearGradient id="auth-fill" x1="0" y1="0" x2="0" y2="180" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.14" />
                <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M10 165 C 95 155, 130 115, 200 105 C 270 95, 315 55, 405 18 L 405 180 L 10 180 Z"
              fill="url(#auth-fill)"
            />
            <path
              d="M10 165 C 95 155, 130 115, 200 105 C 270 95, 315 55, 405 18"
              stroke="url(#auth-curve)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle cx="405" cy="18" r="5" fill="#0284c7" />
            <circle cx="405" cy="18" r="11" fill="#0284c7" fillOpacity="0.16" />
          </svg>

          <div>
            <div className="inline-flex items-center gap-2.5">
              <img src={logo} alt="" className="size-8 object-contain" />
              <span className="text-xl font-[550] tracking-tight text-slate-900">Upward.</span>
            </div>

            <div className="mt-6 lg:mt-10">
              <span className="adaptive-pad-sm inline-flex items-center rounded-full bg-white text-xs text-brand-strong ring-1 ring-sky-200/80">
                <span className="size-1.5 rounded-full bg-brand" />
                {badge}
              </span>
              <h1 className="mt-4 text-2xl leading-tight font-bold tracking-tight text-balance text-slate-900 sm:text-3xl lg:text-4xl">
                {heading}
              </h1>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
                {subtitle}
              </p>
            </div>
          </div>

          <ul className="mt-6 hidden space-y-2.5 lg:mt-10 lg:block">
            {highlights.map((item) => (
              <li
                key={item}
                className="flex items-center gap-2.5 text-sm text-foreground/85"
              >
                <CheckCircle2 className="size-4 shrink-0 text-brand" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Right column: Soft Glass form card */}
        <section className="surface flex flex-col justify-center rounded-3xl p-6 sm:p-8 lg:p-10">
          {children}
        </section>
      </div>
    </div>
  )
}
