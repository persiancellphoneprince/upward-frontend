import { useEffect, useRef } from "react"

interface MistPuff {
  x: number
  y: number
  vx: number
  vy: number
  r: number
  maxR: number
  alpha: number
  life: number
  maxLife: number
  curl: number
}

/**
 * Pure white center right behind the Hero text with an ultra-smooth, imperceptible
 * radial transition outward into soft Sky Blue, plus subtle white mist under the cursor.
 */
export function HeroBackdrop() {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    if (!container || !canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reducedMotion) return

    let width = 0
    let height = 0
    let dpr = Math.min(window.devicePixelRatio || 1, 2)
    let rafId = 0
    let running = false
    let lastNow = performance.now()

    const puffs: MistPuff[] = []
    let prevX: number | null = null
    let prevY: number | null = null

    const startLoop = () => {
      if (running) return
      running = true
      lastNow = performance.now()
      rafId = window.requestAnimationFrame(tick)
    }

    const resize = () => {
      const rect = container.getBoundingClientRect()
      width = rect.width
      height = rect.height
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.max(1, Math.floor(width * dpr))
      canvas.height = Math.max(1, Math.floor(height * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(container)

    const spawnPuff = (x: number, y: number, vx: number, vy: number, speed: number) => {
      const baseR = 34 + Math.min(30, speed * 0.55)
      puffs.push({
        x: x + (Math.random() - 0.5) * 10,
        y: y + (Math.random() - 0.5) * 10,
        vx: vx * 0.2 + (Math.random() - 0.5) * 12,
        vy: vy * 0.2 + (Math.random() - 0.5) * 12,
        r: baseR,
        maxR: baseR * (2.5 + Math.random() * 0.6),
        alpha: 0.45 + Math.min(0.2, speed * 0.004),
        life: 0,
        maxLife: 1.15 + Math.random() * 0.45,
        curl: (Math.random() - 0.5) * 1.6,
      })

      if (puffs.length > 50) {
        puffs.splice(0, puffs.length - 50)
      }
      startLoop()
    }

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      const inside = x >= 0 && x <= rect.width && y >= 0 && y <= rect.height

      if (!inside) {
        prevX = null
        prevY = null
        return
      }

      if (prevX === null || prevY === null) {
        spawnPuff(x, y, 0, 0, 10)
        prevX = x
        prevY = y
        return
      }

      const dx = x - prevX
      const dy = y - prevY
      const dist = Math.hypot(dx, dy)
      if (dist < 4) return

      const steps = Math.min(4, Math.max(1, Math.floor(dist / 26)))
      const vx = Math.max(-200, Math.min(200, dx * 5.5))
      const vy = Math.max(-200, Math.min(200, dy * 5.5))

      for (let i = 1; i <= steps; i++) {
        const t = i / steps
        spawnPuff(prevX + dx * t, prevY + dy * t, vx, vy, dist)
      }

      prevX = x
      prevY = y
    }

    const onPointerLeave = () => {
      prevX = null
      prevY = null
    }

    window.addEventListener("pointermove", onPointerMove, { passive: true })
    window.addEventListener("pointerleave", onPointerLeave)

    const tick = (now: number) => {
      const dt = Math.min((now - lastNow) / 1000, 0.05)
      lastNow = now

      ctx.clearRect(0, 0, width, height)

      for (let i = puffs.length - 1; i >= 0; i--) {
        const p = puffs[i]
        p.life += dt
        if (p.life >= p.maxLife) {
          puffs.splice(i, 1)
          continue
        }

        const progress = p.life / p.maxLife
        const angle = p.curl * dt
        const cos = Math.cos(angle)
        const sin = Math.sin(angle)
        const drag = Math.pow(0.92, dt * 60)
        const nvx = p.vx * cos - p.vy * sin
        const nvy = p.vx * sin + p.vy * cos
        p.vx = nvx * drag
        p.vy = nvy * drag

        p.x += p.vx * dt
        p.y += p.vy * dt

        const easeOut = 1 - Math.pow(1 - progress, 2.4)
        const radius = p.r + (p.maxR - p.r) * easeOut
        const fadeIn = Math.min(1, progress * 7)
        const fadeOut = Math.pow(1 - progress, 1.5)
        const a = p.alpha * fadeIn * fadeOut

        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, radius)
        grad.addColorStop(0, `rgba(255, 255, 255, ${a.toFixed(3)})`)
        grad.addColorStop(0.5, `rgba(255, 255, 255, ${(a * 0.45).toFixed(3)})`)
        grad.addColorStop(1, "rgba(255, 255, 255, 0)")

        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2)
        ctx.fill()
      }

      if (puffs.length > 0) {
        rafId = window.requestAnimationFrame(tick)
      } else {
        running = false
        rafId = 0
      }
    }

    return () => {
      running = false
      if (rafId) window.cancelAnimationFrame(rafId)
      ro.disconnect()
      window.removeEventListener("pointermove", onPointerMove)
      window.removeEventListener("pointerleave", onPointerLeave)
    }
  }, [])

  return (
    <div
      ref={containerRef}
      aria-hidden
      className="pointer-events-none absolute inset-x-0 -top-24 bottom-0 -z-10 overflow-hidden"
    >
      {/* Seamless multi-stop radial glow: pure white directly behind the text -> imperceptible fade to Sky Blue */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 56% 52% at 50% 42%, rgba(255, 255, 255, 1) 0%, rgba(255, 255, 255, 0.98) 22%, rgba(248, 252, 255, 0.9) 40%, rgba(232, 245, 255, 0.72) 56%, rgba(204, 234, 254, 0.54) 72%, rgba(165, 221, 253, 0.42) 86%, rgba(125, 211, 252, 0.34) 100%)",
          maskImage: "linear-gradient(to bottom, #000 0%, #000 72%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(to bottom, #000 0%, #000 72%, transparent 100%)",
        }}
      />

      {/* Subtle white mist under the cursor on the blue outer edges */}
      <canvas
        ref={canvasRef}
        className="h-full w-full"
        style={{
          filter: "blur(26px)",
          maskImage: "linear-gradient(to bottom, #000 0%, #000 74%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(to bottom, #000 0%, #000 74%, transparent 100%)",
        }}
      />
    </div>
  )
}
