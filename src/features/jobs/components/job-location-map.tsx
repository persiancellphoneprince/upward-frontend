import { useEffect, useRef, useState } from "react"
import {
  ArrowUpRight,
  Building2,
  LocateFixed,
  MapPin,
  Minus,
  Navigation,
  Plus,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import type { OfficeLocation } from "@/data/mock/office-locations"
import { getStoredOfficeLocation } from "@/features/jobs/lib/jobs-store"
import { formatOptions, labelOf } from "@/features/jobs/lib/filter-options"
import { cn } from "@/lib/utils"
import type { Job } from "@/types/job"

const TILE_SIZE = 256
const MIN_ZOOM = 12
const MAX_ZOOM = 18
const DEFAULT_ZOOM = 15

function lonToWorldX(lon: number, zoom: number): number {
  return ((lon + 180) / 360) * TILE_SIZE * Math.pow(2, zoom)
}

function latToWorldY(lat: number, zoom: number): number {
  const rad = (lat * Math.PI) / 180
  return (
    ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) *
    TILE_SIZE *
    Math.pow(2, zoom)
  )
}

function worldXToLon(worldX: number, zoom: number): number {
  return (worldX / (TILE_SIZE * Math.pow(2, zoom))) * 360 - 180
}

function worldYToLat(worldY: number, zoom: number): number {
  const n = Math.PI - (2 * Math.PI * worldY) / (TILE_SIZE * Math.pow(2, zoom))
  return (180 / Math.PI) * Math.atan(Math.sinh(n))
}

interface JobLocationMapProps {
  job: Job
  officeOverride?: OfficeLocation
  editorSlot?: React.ReactNode
  onPickCoordinates?: (lat: number, lon: number) => void
}

export function JobLocationMap({
  job,
  officeOverride,
  editorSlot,
  onPickCoordinates,
}: JobLocationMapProps) {
  const office = officeOverride ?? getStoredOfficeLocation(job)
  const isRemote = job.format === "remote" || job.city === "Удалённо"

  const viewportRef = useRef<HTMLDivElement | null>(null)
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(
    null
  )

  const [size, setSize] = useState({ width: 960, height: 320 })
  const [zoom, setZoom] = useState(DEFAULT_ZOOM)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [dragging, setDragging] = useState(false)

  // Reset pan & zoom when switching to a different job
  const locationKey = `${office.lat},${office.lon}`
  const [prevKey, setPrevKey] = useState(locationKey)
  if (prevKey !== locationKey) {
    setPrevKey(locationKey)
    setZoom(DEFAULT_ZOOM)
    setPan({ x: 0, y: 0 })
  }

  useEffect(() => {
    const el = viewportRef.current
    if (!el) return
    const update = () => {
      const rect = el.getBoundingClientRect()
      if (rect.width > 0 && rect.height > 0) {
        setSize({ width: rect.width, height: rect.height })
      }
    }
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const changeZoom = (delta: number) => {
    setZoom((prev) => {
      const next = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, prev + delta))
      if (next === prev) return prev
      const factor = Math.pow(2, next - prev)
      setPan((p) => ({ x: p.x * factor, y: p.y * factor }))
      return next
    })
  }

  const resetView = () => {
    setZoom(DEFAULT_ZOOM)
    setPan({ x: 0, y: 0 })
  }

  const maxTile = Math.pow(2, zoom)
  const officeX = lonToWorldX(office.lon, zoom)
  const officeY = latToWorldY(office.lat, zoom)
  const centerX = officeX - pan.x
  const centerY = officeY - pan.y

  const minTileX = Math.floor((centerX - size.width / 2) / TILE_SIZE)
  const maxTileX = Math.floor((centerX + size.width / 2) / TILE_SIZE)
  const minTileY = Math.max(0, Math.floor((centerY - size.height / 2) / TILE_SIZE))
  const maxTileY = Math.min(maxTile - 1, Math.floor((centerY + size.height / 2) / TILE_SIZE))

  const tiles: { key: string; primaryUrl: string; fallbackUrl: string; left: number; top: number }[] =
    []
  for (let tx = minTileX; tx <= maxTileX; tx++) {
    const wrappedX = ((tx % maxTile) + maxTile) % maxTile
    for (let ty = minTileY; ty <= maxTileY; ty++) {
      tiles.push({
        key: `${zoom}-${tx}-${ty}`,
        primaryUrl: `https://tile2.maps.2gis.com/tiles?x=${wrappedX}&y=${ty}&z=${zoom}&v=1`,
        fallbackUrl: `https://tile.openstreetmap.org/${zoom}/${wrappedX}/${ty}.png`,
        left: Math.round(tx * TILE_SIZE - centerX + size.width / 2),
        top: Math.round(ty * TILE_SIZE - centerY + size.height / 2),
      })
    }
  }

  const pinLeft = size.width / 2 + pan.x
  const pinTop = size.height / 2 + pan.y

  const yandexExternalUrl = `https://yandex.ru/maps/?pt=${office.lon},${office.lat}&z=16&l=map`
  const twoGisUrl = `https://2gis.kz/search/${encodeURIComponent(`${office.city}, ${office.address}`)}`

  return (
    <section className="surface mt-6 p-6 sm:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs tracking-wider text-muted-foreground uppercase">Локация</p>
          <div className="mt-1.5 flex flex-wrap items-center gap-2.5">
            <h2 className="text-xl font-[550] tracking-tight">Расположение офиса</h2>
            <Badge className="rounded-lg">{labelOf(formatOptions, job.format)}</Badge>
          </div>
          <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-foreground sm:text-base">
            <span className="inline-flex items-center gap-1.5 font-[550]">
              <MapPin className="size-4 shrink-0 text-brand" />
              {office.city}, {office.address}
            </span>
            <span aria-hidden className="text-slate-300">
              ·
            </span>
            <span className="text-muted-foreground">{office.building}</span>
          </p>
          <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-muted-foreground sm:text-sm">
            <Building2 className="size-3.5 shrink-0 text-slate-400" />
            {isRemote && office.note ? office.note : office.transit}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <a
            href={yandexExternalUrl}
            target="_blank"
            rel="noreferrer"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "rounded-xl border-slate-200 bg-white text-xs"
            )}
          >
            <Navigation className="size-3.5 text-brand" />
            Яндекс Карты
            <ArrowUpRight className="size-3.5 text-muted-foreground" />
          </a>
          <a
            href={twoGisUrl}
            target="_blank"
            rel="noreferrer"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "rounded-xl border-slate-200 bg-white text-xs"
            )}
          >
            2ГИС
            <ArrowUpRight className="size-3.5 text-muted-foreground" />
          </a>
        </div>
      </div>

      {editorSlot && <div className="mt-4">{editorSlot}</div>}

      {/* Ad-free custom white & sky-blue interactive tile map */}
      <div
        ref={viewportRef}
        role="region"
        aria-label={`Интерактивная карта офиса ${job.companyName}: ${office.city}, ${office.address}`}
        onDoubleClick={() => changeZoom(1)}
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest("button")) return
          e.currentTarget.setPointerCapture(e.pointerId)
          dragRef.current = {
            startX: e.clientX,
            startY: e.clientY,
            origX: pan.x,
            origY: pan.y,
          }
          setDragging(true)
        }}
        onPointerMove={(e) => {
          if (!dragRef.current) return
          const dx = e.clientX - dragRef.current.startX
          const dy = e.clientY - dragRef.current.startY
          setPan({
            x: dragRef.current.origX + dx,
            y: dragRef.current.origY + dy,
          })
        }}
        onPointerUp={(e) => {
          if (!dragRef.current) return
          const dx = e.clientX - dragRef.current.startX
          const dy = e.clientY - dragRef.current.startY
          const moved = Math.hypot(dx, dy)
          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId)
          }
          dragRef.current = null
          setDragging(false)

          if (onPickCoordinates && moved < 5 && viewportRef.current) {
            const rect = viewportRef.current.getBoundingClientRect()
            const clickX = e.clientX - rect.left
            const clickY = e.clientY - rect.top
            const worldX = centerX - size.width / 2 + clickX
            const worldY = centerY - size.height / 2 + clickY
            const lat = Number(worldYToLat(worldY, zoom).toFixed(6))
            const lon = Number(worldXToLon(worldX, zoom).toFixed(6))
            onPickCoordinates(lat, lon)
          }
        }}
        onPointerCancel={() => {
          dragRef.current = null
          setDragging(false)
        }}
        className={cn(
          "relative isolate mt-5 h-64 w-full touch-none overflow-hidden rounded-[20px] border border-sky-200/80 bg-white select-none sm:h-80",
          dragging ? "cursor-grabbing" : "cursor-grab"
        )}
      >
        {/* Map tiles converted to crisp monochrome white & grey */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{ filter: "grayscale(1) contrast(0.92) brightness(1.06)" }}
        >
          {tiles.map((t) => (
            <img
              key={t.key}
              src={t.primaryUrl}
              onError={(e) => {
                const img = e.currentTarget
                if (img.src !== t.fallbackUrl) {
                  img.src = t.fallbackUrl
                }
              }}
              alt=""
              draggable={false}
              width={TILE_SIZE}
              height={TILE_SIZE}
              className="absolute max-w-none select-none"
              style={{
                left: `${t.left}px`,
                top: `${t.top}px`,
                width: `${TILE_SIZE}px`,
                height: `${TILE_SIZE}px`,
              }}
            />
          ))}
        </div>

        {/* Soft white & sky-blue color grading */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundColor: "rgba(14, 165, 233, 0.36)",
            mixBlendMode: "color",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundColor: "rgba(240, 249, 255, 0.16)",
            mixBlendMode: "screen",
          }}
        />

        {/* Office pin anchored to exact coordinates */}
        <div
          aria-hidden
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full"
          style={{ left: `${pinLeft}px`, top: `${pinTop}px` }}
        >
          <div className="relative flex flex-col items-center">
            <span className="grid size-9 place-items-center rounded-full border-2 border-white bg-brand text-white shadow-md shadow-sky-600/30">
              <MapPin className="size-4" />
            </span>
            <span className="-mt-1 size-2.5 rotate-45 bg-brand" />
            <span className="mt-1 size-2 rounded-full bg-sky-600/35 blur-[1px]" />
          </div>
        </div>

        {/* Top-left address pill (concentric: 20px outer - 10px inset = 10px) */}
        <div className="pointer-events-none absolute top-2.5 left-2.5 z-20 inline-flex max-w-[calc(100%-5rem)] items-center gap-2 rounded-[10px] border border-sky-200/90 bg-white/95 px-3 py-1.5 text-xs text-slate-800 shadow-xs">
          <span aria-hidden className="size-2 shrink-0 rounded-full bg-brand ring-4 ring-sky-100" />
          <span className="truncate font-[550]">{job.companyName}</span>
          <span className="text-slate-300">·</span>
          <span className="truncate text-muted-foreground">{office.address}</span>
        </div>

        {onPickCoordinates && (
          <div className="pointer-events-none absolute right-2.5 bottom-2.5 left-2.5 z-20 max-w-fit rounded-[10px] border border-sky-200/90 bg-white/95 px-3 py-1.5 text-xs text-slate-600 shadow-xs">
            Кликните по карте, чтобы указать точную точку офиса
          </div>
        )}

        {/* Top-right zoom & recenter controls (concentric: 20px outer - 10px inset = 10px) */}
        <div className="absolute top-2.5 right-2.5 z-20 flex flex-col gap-1.5">
          <div className="flex flex-col overflow-hidden rounded-[10px] border border-sky-200/90 bg-white/95 shadow-xs">
            <button
              type="button"
              aria-label="Приблизить карту"
              disabled={zoom >= MAX_ZOOM}
              onClick={() => changeZoom(1)}
              className="grid size-8 place-items-center text-slate-700 transition-colors hover:bg-sky-50 hover:text-brand-strong disabled:opacity-40"
            >
              <Plus className="size-4" />
            </button>
            <div className="h-px bg-slate-100" />
            <button
              type="button"
              aria-label="Отдалить карту"
              disabled={zoom <= MIN_ZOOM}
              onClick={() => changeZoom(-1)}
              className="grid size-8 place-items-center text-slate-700 transition-colors hover:bg-sky-50 hover:text-brand-strong disabled:opacity-40"
            >
              <Minus className="size-4" />
            </button>
          </div>

          {(pan.x !== 0 || pan.y !== 0 || zoom !== DEFAULT_ZOOM) && (
            <button
              type="button"
              aria-label="Вернуться к офису"
              title="Вернуться к офису"
              onClick={resetView}
              className="grid size-8 place-items-center rounded-[10px] border border-sky-200/90 bg-white/95 text-brand-strong shadow-xs transition-colors hover:bg-sky-50"
            >
              <LocateFixed className="size-4" />
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
