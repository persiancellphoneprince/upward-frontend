const blobs = [
  // [top %, side, offset, size(rem), colour]
  { top: "4%", side: "right", offset: "-8rem", size: 34, color: "bg-sky-200/45" },
  { top: "16%", side: "left", offset: "-10rem", size: 30, color: "bg-cyan-100/70" },
  { top: "30%", side: "right", offset: "-6rem", size: 32, color: "bg-sky-100/80" },
  { top: "44%", side: "left", offset: "-8rem", size: 36, color: "bg-sky-200/35" },
  { top: "58%", side: "right", offset: "-10rem", size: 32, color: "bg-indigo-100/60" },
  { top: "72%", side: "left", offset: "-6rem", size: 30, color: "bg-cyan-100/70" },
  { top: "9%", side: "left", offset: "18%", size: 18, color: "bg-sky-300/30" },
  { top: "22%", side: "right", offset: "20%", size: 16, color: "bg-cyan-200/45" },
  { top: "37%", side: "left", offset: "30%", size: 18, color: "bg-sky-200/35" },
  { top: "64%", side: "right", offset: "28%", size: 16, color: "bg-indigo-100/50" },
  { top: "86%", side: "right", offset: "-8rem", size: 34, color: "bg-sky-100/80" },
] as const

const dotPatches = [
  { top: "24%", side: "left", offset: "2%" },
  { top: "52%", side: "right", offset: "3%" },
  { top: "78%", side: "left", offset: "4%" },
  { top: "12%", side: "right", offset: "2%" },
  { top: "40%", side: "left", offset: "1%" },
  { top: "66%", side: "right", offset: "1%" },
] as const

const sparkles = [
  { top: "8%", left: "8%" }, { top: "19%", left: "92%" }, { top: "27%", left: "5%" },
  { top: "35%", left: "88%" }, { top: "47%", left: "10%" }, { top: "56%", left: "94%" },
  { top: "69%", left: "7%" }, { top: "81%", left: "90%" },
] as const

const rings = [
  { top: "38%", side: "right", offset: "-14rem" },
  { top: "66%", side: "left", offset: "-16rem" },
  { top: "10%", side: "left", offset: "-18rem" },
  { top: "84%", side: "right", offset: "-16rem" },
] as const

/**
 * Site-wide decorative layer. Overlapping, heavily blurred shapes alternate
 * left/right down the whole page so backgrounds melt into each other.
 */
export function SiteBackdrop() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      style={{ contain: "strict", transform: "translateZ(0)" }}
    >
      {blobs.map((b, i) => (
        <div
          key={i}
          className={`absolute rounded-full blur-3xl ${b.color}`}
          style={{ top: b.top, [b.side]: b.offset, width: `${b.size}rem`, height: `${b.size}rem` }}
        />
      ))}

      {dotPatches.map((d, i) => (
        <div
          key={i}
          className="absolute hidden h-80 w-[26rem] opacity-50 sm:block"
          style={{
            top: d.top,
            [d.side]: d.offset,
            backgroundImage: "radial-gradient(circle, var(--color-sky-300) 1.2px, transparent 1.3px)",
            backgroundSize: "26px 26px",
            maskImage: "radial-gradient(ellipse at center, #000 0%, transparent 70%)",
            WebkitMaskImage: "radial-gradient(ellipse at center, #000 0%, transparent 70%)",
          }}
        />
      ))}

      {rings.map((r, i) => (
        <svg
          key={i}
          viewBox="0 0 500 500"
          className="absolute hidden size-[36rem] text-sky-200 md:block"
          style={{ top: r.top, [r.side]: r.offset }}
          fill="none"
        >
          {[110, 170, 230].map((rad, j) => (
            <circle key={rad} cx="250" cy="250" r={rad} stroke="currentColor" strokeWidth="1" opacity={0.7 - j * 0.15} />
          ))}
        </svg>
      ))}

      {sparkles.map((p, i) => (
        <svg key={i} viewBox="0 0 24 24" className="absolute hidden size-5 text-sky-400/60 sm:block" style={p} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M12 3v18M3 12h18" />
        </svg>
      ))}

      {/* long, gentle line that weaves down the entire page */}
      <svg viewBox="0 0 1440 3000" preserveAspectRatio="none" className="absolute inset-0 hidden h-full w-full md:block">
        <defs>
          <linearGradient id="site-flow" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="var(--color-sky-300)" stopOpacity="0" />
            <stop offset="0.15" stopColor="var(--color-sky-300)" stopOpacity="0.5" />
            <stop offset="0.85" stopColor="var(--color-sky-300)" stopOpacity="0.5" />
            <stop offset="1" stopColor="var(--color-sky-300)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M1250 0 C 1500 450, 1100 700, 800 1000 S 100 1500, 300 1900 S 1200 2400, 1000 3000"
          stroke="url(#site-flow)"
          strokeWidth="1.5"
          strokeDasharray="2 10"
          strokeLinecap="round"
          fill="none"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  )
}
