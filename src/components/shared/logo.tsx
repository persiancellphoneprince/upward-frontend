import { Link } from "react-router"

import logo from "@/assets/upward-logo.png"
import { cn } from "@/lib/utils"

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      to="/"
      aria-label="Upward. — на главную"
      className={cn(
        "inline-flex items-center gap-2 rounded-md text-lg font-[550] tracking-tight text-slate-900 outline-none focus-visible:ring-3 focus-visible:ring-brand/30",
        className
      )}
    >
      <img src={logo} alt="" className="size-8 object-contain" />
      Upward.
    </Link>
  )
}
